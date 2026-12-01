import { execFile } from "node:child_process";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);

/** Start a right-hand PTY without suspending or taking input from the viewer. */
export async function splitShell(pane: string, cwd: string, viewPath: string | undefined, columns: number): Promise<void> {
  const shell = process.env.SHELL || "/bin/sh";
  const args = ["split-window", "-h", "-l", String(columns), "-t", pane, "--", "/usr/bin/env",
    ...(viewPath === undefined ? ["-u", "VIEW_PATH"] : [`VIEW_PATH=${viewPath}`]),
    `SHELL=${shell}`, shell, "-i"];
  // tmux parses a trailing ';' even in separate argv. Its command client's cwd
  // is the pane default; using -c instead would expand tmux formats in paths.
  await execFileAsync("tmux", args.map(arg => arg.endsWith(";") ? `${arg.slice(0, -1)}\\;` : arg), { cwd });
}
