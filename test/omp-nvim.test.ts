import assert from "node:assert/strict";
import { spawn, spawnSync, type ChildProcess } from "node:child_process";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { setTimeout as delay } from "node:timers/promises";
import { test } from "node:test";
import { build } from "esbuild";

interface ProbeResult { ok: boolean; error?: string }

// Run a real embedded edit inside the compiled OMP host, exercising the
// host-resolved terminal imports and bundled msgpack codec without a model.
test("OMP runtime edits a real file through embedded Neovim and saves it", { timeout: 120_000 }, async t => {
  const omp = process.env.PI_VIEW_OMP || "omp";
  const installed = spawnSync(omp, ["--version"], { encoding: "utf8", timeout: 5000 });
  if ((installed.error as NodeJS.ErrnoException | undefined)?.code === "ENOENT") { t.skip("OMP is not installed"); return; }
  assert.equal(installed.status, 0, installed.stderr);
  const nvimCheck = spawnSync("nvim", ["--version"], { encoding: "utf8", timeout: 5000 });
  if ((nvimCheck.error as NodeJS.ErrnoException | undefined)?.code === "ENOENT") { t.skip("nvim is not installed"); return; }
  assert.equal(nvimCheck.status, 0, nvimCheck.stderr);
  const dir = await mkdtemp(join(tmpdir(), "pi-view-omp-nvim-"));
  let child: ChildProcess | undefined;
  t.after(async () => {
    if (child && child.exitCode === null && child.signalCode === null) {
      const exited = Promise.withResolvers<void>();
      child.kill("SIGKILL");
      child.once("exit", exited.resolve);
      await exited.promise;
    }
    await rm(dir, { recursive: true, force: true });
  });
  const resultPath = join(dir, "result.json");
  const fixturePath = join(dir, "fixture.txt");
  await writeFile(fixturePath, "original markdown line\n");
  const entryPath = join(dir, "probe.mjs");
  const root = fileURLToPath(new URL("../", import.meta.url));
  await build({
    stdin: { contents: String.raw`
      import { writeFileSync } from "node:fs";
      import { readFile } from "node:fs/promises";
      import { setTimeout as delay } from "node:timers/promises";
      import { stripVTControlCharacters } from "node:util";
      import { NvimEditor } from ${JSON.stringify(join(root, "src/nvim.ts"))};

      const RESULT_PATH = ${JSON.stringify(resultPath)};
      const FIXTURE_PATH = ${JSON.stringify(fixturePath)};
      export default async function () {
        let editor;
        let failure;
        async function waitFor(label, ready) {
          const deadline = Date.now() + 20000;
          while (!(await ready())) {
            if (failure) throw new Error(failure);
            if (Date.now() > deadline) throw new Error("timeout waiting for " + label);
            await delay(20);
          }
        }
        let result;
        try {
          editor = new NvimEditor(FIXTURE_PATH, {
            cols: 90, rows: 24, onReady() {}, onFlush() {},
            onError(message) { failure = message; },
            onExit(reason, detail) { if (reason !== "quit") failure = detail || reason; },
          });
          editor.start();
          await waitFor("embedded grid", () => stripVTControlCharacters(editor.render(true).rows.join("\n")).includes("original markdown line"));
          editor.input("AOMP-EDITED-7391\x1b");
          await waitFor("visible edit", () => stripVTControlCharacters(editor.render(true).rows.join("\n")).includes("OMP-EDITED-7391"));
          editor.input(":w\r");
          await waitFor("saved file", async () => (await readFile(FIXTURE_PATH, "utf8")).includes("OMP-EDITED-7391"));
          editor.input(":q\r");
          await waitFor("Neovim exit", () => !editor.running);
          result = { ok: true };
        } catch (error) {
          result = { ok: false, error: error.stack ?? String(error) };
        } finally {
          editor?.dispose();
        }
        writeFileSync(RESULT_PATH, JSON.stringify(result));
      }`, resolveDir: root, loader: "ts" },
    outfile: entryPath, bundle: true, platform: "node", format: "esm", external: ["@oh-my-pi/*", "sharp"],
  });
  child = spawn(omp, ["--mode", "rpc", "--no-ui", "--no-session", "--no-extensions", "-e", entryPath,
    "--no-skills", "--no-rules", "--no-context-files", "--no-lsp"], {
    cwd: dir, stdio: ["pipe", "ignore", "pipe"], env: {
      ...process.env, PI_CODING_AGENT_DIR: join(dir, "profile"), OMP_PROFILE: "",
      // The embedded Neovim child inherits this environment: keep its state
      // (swap files, shada) inside the temp dir this test owns and removes.
      HOME: join(dir, "home"), USERPROFILE: join(dir, "home"),
      XDG_CONFIG_HOME: join(dir, "xdg-config"), XDG_CACHE_HOME: join(dir, "xdg-cache"),
      XDG_DATA_HOME: join(dir, "xdg-data"), XDG_STATE_HOME: join(dir, "xdg-state"),
      TERM_PROGRAM: "ghostty", TERM: "xterm-ghostty", PI_FORCE_IMAGE_PROTOCOL: "kitty", PI_VIEW_IMAGES: "off",
      TMUX: "", STY: "", ZELLIJ: "",
    },
  });
  let stderr = "";
  child.stderr?.on("data", chunk => { stderr += String(chunk); });
  child.stdin?.write('{"type":"get_available_commands","id":"1"}\n');
  let result: ProbeResult | undefined;
  // The compiled host returns its probe result through a file.
  for (let i = 0; i < 3000; i++) {
    try { result = JSON.parse(await readFile(resultPath, "utf8")) as ProbeResult; break; }
    catch (error) { if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error; }
    if (child.exitCode !== null) assert.fail(`OMP exited before the nvim probe: ${child.exitCode}; ${stderr}`);
    await delay(20);
  }
  assert.ok(result, "OMP did not complete the nvim probe");
  assert.equal(result.ok, true, result.error);
});
