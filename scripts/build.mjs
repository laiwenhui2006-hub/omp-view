import { build } from "esbuild";
import { watch } from "node:fs";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
async function buildPackage() {
  await Promise.all([
    ["src/index.ts", "dist/index.js"],
    ["src/image-worker.mjs", "dist/image-worker.mjs"],
  ].map(([entry, outfile]) => build({
    absWorkingDir: root,
    entryPoints: [entry],
    outfile,
    bundle: true,
    platform: "node",
    target: "node22",
    format: "esm",
    // The packaged host does not expose pi-utils/vterm to extensions. Bundle
    // its pure TypeScript implementation while keeping host packages external.
    external: ["@oh-my-pi/pi-coding-agent*", "@oh-my-pi/pi-tui*", "@oh-my-pi/pi-natives*", "sharp"],
    legalComments: "inline",
  })));
  console.log("Built omp-view");
}

await buildPackage();
if (process.argv.includes("--watch")) {
  let timer;
  let building = false;
  let pending = false;
  const rebuild = async () => {
    if (building) { pending = true; return; }
    building = true;
    do {
      pending = false;
      try { await buildPackage(); } catch (error) { console.error(error); }
    } while (pending);
    building = false;
  };
  const watcher = watch(new URL("../src/", import.meta.url), { recursive: true }, () => {
    clearTimeout(timer);
    timer = setTimeout(() => { void rebuild(); }, 100);
  });
  const close = () => { clearTimeout(timer); watcher.close(); };
  process.once("SIGINT", close);
  process.once("SIGTERM", close);
  console.log("Watching src/ for changes");
}
