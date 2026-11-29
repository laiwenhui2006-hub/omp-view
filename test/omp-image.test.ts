import assert from "node:assert/strict";
import { spawn, spawnSync, type ChildProcess } from "node:child_process";
import { once } from "node:events";
import { mkdtemp, readFile, rm, symlink } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { setTimeout as delay } from "node:timers/promises";
import { test } from "node:test";
import { build } from "esbuild";
import sharp from "sharp";

test("real OMP transmits and deletes only its own image and runs the image worker", { timeout: 30_000 }, async t => {
  const omp = process.env.PI_VIEW_OMP || "omp";
  const installed = spawnSync(omp, ["--version"], { encoding: "utf8", timeout: 5000 });
  if ((installed.error as NodeJS.ErrnoException | undefined)?.code === "ENOENT") { t.skip("OMP is not installed"); return; }
  assert.equal(installed.status, 0, installed.stderr);
  const dir = await mkdtemp(join(tmpdir(), "pi-view-omp-image-"));
  let child: ChildProcess | undefined;
  t.after(async () => {
    if (child && child.exitCode === null && child.signalCode === null) {
      const closed = once(child, "close"); child.kill("SIGKILL"); await closed;
    }
    await rm(dir, { recursive: true, force: true });
  });
  const resultPath = join(dir, "result.json");
  const entryPath = join(dir, "probe.mjs");
  const root = fileURLToPath(new URL("../", import.meta.url));
  const png = await sharp({ create: { width: 36, height: 36, channels: 3, background: "red" } }).png().toBuffer();
  await symlink(join(root, "node_modules"), join(dir, "node_modules"), "junction");
  await build({ entryPoints: [join(root, "src/image-worker.mjs")], outfile: join(dir, "image-worker.mjs"), bundle: true, platform: "node", format: "esm", external: ["sharp"] });
  await build({
    stdin: { contents: `
      import { writeFileSync } from "node:fs";
      import { createTerminalImage } from ${JSON.stringify(join(root, "src/host.ts"))};
      import { decodeImage, stopImageWorker } from ${JSON.stringify(join(root, "src/image-client.ts"))};
      export default async function () {
        const png = Buffer.from(${JSON.stringify(png.toString("base64"))}, "base64");
        const unrelated = createTerminalImage(png, 4, 2, "conversation.png");
        const preview = createTerminalImage(png, 4, 2, "preview.png");
        const lines = preview.render(6);
        preview.invalidate();
        const repainted = preview.render(6);
        preview.dispose(); preview.dispose();
        const svg = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="2" height="3"><rect width="2" height="3" fill="red"/></svg>');
        const decoded = await decodeImage(svg, "rpc probe");
        stopImageWorker();
        writeFileSync(${JSON.stringify(resultPath)}, JSON.stringify({ previewId: preview.imageId, unrelatedId: unrelated.imageId, lines, repainted, afterClose: preview.render(6), decoded: { width: decoded.width, height: decoded.height, signature: decoded.data.subarray(0, 8).toString("hex") }, execPath: process.execPath }));
        unrelated.dispose();
      }`, resolveDir: root, loader: "ts" },
    outfile: entryPath, bundle: true, platform: "node", format: "esm", external: ["@oh-my-pi/*", "sharp"],
  });
  child = spawn(omp, ["--mode", "rpc", "--no-ui", "--no-session", "--no-extensions", "--no-skills", "--no-rules", "--no-context-files", "--no-lsp", "--extension", entryPath], {
    cwd: dir, stdio: ["pipe", "pipe", "pipe"], env: {
      ...process.env, PI_CODING_AGENT_DIR: join(dir, "profile"), OMP_PROFILE: "", TERM_PROGRAM: "ghostty",
      TERM: "xterm-ghostty", PI_FORCE_IMAGE_PROTOCOL: "kitty", PI_VIEW_IMAGES: "auto", PI_KITTY_PLACEHOLDERS: "1", TMUX: "", STY: "", ZELLIJ: "",
    },
  });
  let stdout = "", stderr = "";
  child.stdout!.on("data", data => { stdout += String(data); });
  child.stderr!.on("data", data => { stderr += String(data); });
  child.stdin!.write('{"type":"get_available_commands","id":"1"}\n');
  let result: { previewId: number; unrelatedId: number; lines: string[]; repainted: string[]; afterClose: string[]; decoded: {width:number; height:number; signature:string}; execPath: string } | undefined;
  for (let i = 0; i < 500; i++) {
    try { result = JSON.parse(await readFile(resultPath, "utf8")); break; }
    catch (error) { if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error; }
    if (child.exitCode !== null) assert.fail(`OMP exited before the image probe: ${child.exitCode}: ${stderr}`);
    await delay(20);
  }
  assert.ok(result, `OMP did not complete the image probe: ${stderr}`);
  assert.ok(Number.isInteger(result.previewId) && result.previewId > 0 && result.previewId <= 0xffffff);
  assert.notEqual(result.previewId, result.unrelatedId);
  assert.ok(result.lines.every(line => line.includes("\u{10EEEE}")));
  assert.deepEqual(result.repainted, result.lines);
  assert.deepEqual(result.afterClose, []);
  const commands = [...stdout.matchAll(/\x1b_G([^;\x1b]*)(?:;[^\x1b]*)?\x1b\\/g)].map(match => match[1]);
  assert.equal(commands.filter(value => value.includes("a=t,") && value.includes(`i=${result!.previewId}`)).length, 1);
  assert.equal(commands.filter(value => value.includes("a=p,U=1") && value.includes(`i=${result!.previewId}`)).length, 1);
  assert.deepEqual(commands.filter(value => value.includes("a=d,")), [`a=d,d=I,i=${result.previewId},q=2`]);
  assert.deepEqual(result.decoded, { width: 2, height: 3, signature: "89504e470d0a1a0a" });
  assert.ok(result.execPath.includes("omp"), result.execPath);
});
