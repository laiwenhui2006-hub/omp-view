import { execFile } from "node:child_process";
import { realpath } from "node:fs/promises";
import { basename, dirname, isAbsolute, join, relative, resolve, sep } from "node:path";
import { vcsDiscover } from "@oh-my-pi/pi-natives";

export type ChangeKind = "modified" | "added" | "deleted" | "renamed" | "untracked" | "conflicted";

export interface ChangedFile {
  path: string;
  relative: string;
  previous?: string;
  kind: ChangeKind;
  staged: boolean;
  unstaged: boolean;
}

export interface ChangeSet {
  root: string;
  files: ChangedFile[];
}

const MAX_BYTES = 2 * 1024 * 1024;
const CONFLICTS = ["DD", "AU", "UD", "UA", "DU", "AA", "UU"];

function changeKind(xy: string): ChangeKind {
  if (CONFLICTS.includes(xy)) return "conflicted";
  if (xy === "??") return "untracked";
  if (xy.includes("D")) return "deleted";
  if (xy.includes("R")) return "renamed";
  if (xy.includes("A") || xy.includes("C")) return "added";
  return "modified";
}

function parseStatus(status: string): { xy: string; relative: string; previous?: string }[] {
  const records = status.split("\0");
  const entries: { xy: string; relative: string; previous?: string }[] = [];
  for (let i = 0; i < records.length - 1; i++) {
    const xy = records[i].slice(0, 2);
    const relative = records[i].slice(3);
    // Porcelain -z puts the destination first, followed by a separate source record.
    entries.push(/[RC]/.test(xy) ? { xy, relative, previous: records[++i] } : { xy, relative });
  }
  return entries;
}

/** `directory` as a path below `root`, also when a symlink leads into the repository. */
async function below(root: string, directory: string): Promise<string> {
  const local = relative(root, directory);
  return local === ".." || local.startsWith(`..${sep}`) || isAbsolute(local) ? relative(root, await realpath(directory)) : local;
}

/** Changes of the whole repository around the directory `path`, with paths spelled the way `path` is. */
export async function listChanges(path: string, signal?: AbortSignal): Promise<ChangeSet | undefined> {
  signal?.throwIfAborted();
  const directory = resolve(path);
  const repo = vcsDiscover(directory);
  if (!repo) return undefined;
  const root = repo.root();
  const jj = repo.asJj();
  const base = await below(root, directory);
  // Like `jj status`, record the working copy first; its changes are only known through a snapshot.
  if (jj) await jj.changedFiles([], true, signal);
  const status = await repo.statusPorcelain({ untracked: "all", nulTerminated: true }, signal);
  const files = parseStatus(status).map(({ xy, relative: name, previous }): ChangedFile => {
    const kind = changeKind(xy);
    // The two letters of a conflict describe its sides, not index and worktree.
    const staged = !jj && kind !== "conflicted" && xy[0] !== " " && xy[0] !== "?";
    return {
      path: join(directory, relative(base, name)), relative: name, kind, staged,
      unstaged: !!jj || kind === "conflicted" || xy[1] !== " ", ...(previous !== undefined && { previous }),
    };
  });
  files.sort((a, b) => a.relative < b.relative ? -1 : a.relative > b.relative ? 1 : 0);
  return { root, files };
}

// The native Git diff stores unstaged contents as objects in the repository and
// the native jj diff rejects byte limits, so patches come from a bounded subprocess.
function cliDiff(cwd: string, command: string, args: string[], signal?: AbortSignal): Promise<string> {
  const { promise, resolve, reject } = Promise.withResolvers<string>();
  execFile(command, args, { cwd, signal, maxBuffer: MAX_BYTES, encoding: "buffer" }, (error, stdout) => {
    if (error?.code === "ERR_CHILD_PROCESS_STDIO_MAXBUFFER") {
      reject(new Error("Diff exceeds the 2 MiB preview limit"));
    } else if (error && !(error.code === 1 && args.includes("--no-index"))) {
      reject(error);
    } else {
      resolve(stdout.toString("utf8"));
    }
  });
  return promise;
}

export async function fileDiff(file: string, signal?: AbortSignal): Promise<string> {
  signal?.throwIfAborted();
  const repo = vcsDiscover(dirname(file));
  if (!repo) return "";
  const root = repo.root();
  const name = join(await below(root, dirname(file)), basename(file)).split(sep).join("/");
  let patch: string;
  if (repo.asJj()) {
    patch = await cliDiff(root, "jj", ["diff", "--git", "--color=never", "--", `root-file:${JSON.stringify(name)}`], signal);
  } else {
    const files = [`:(literal)${name}`];
    const status = await repo.statusPorcelain({ untracked: "all", nulTerminated: true, pathspecs: files }, signal);
    if (!status) return "";
    const xy = status.slice(0, 2);
    let args: string[];
    if (xy === "??" || !(await repo.headId(signal))) {
      if (xy[1] === "D") return "";
      args = ["--no-index", "--", "/dev/null", name === "-" ? "./-" : name];
    } else {
      if (changeKind(xy) === "added") {
        // Asked about one path, status reports a rename as an addition.
        const all = parseStatus(await repo.statusPorcelain({ untracked: "no", nulTerminated: true }, signal));
        const previous = all.find(entry => entry.relative === name)?.previous;
        if (previous !== undefined) files.push(`:(literal)${previous}`);
      }
      args = ["--find-renames", "HEAD", "--", ...files];
    }
    patch = await cliDiff(root, "git", ["-c", "diff.autoRefreshIndex=false", "--no-optional-locks",
      "diff", "--no-color", "--no-ext-diff", "--no-textconv", ...args], signal);
  }
  return patch.match(/^Binary files .* differ$/m)?.[0] ?? patch;
}
