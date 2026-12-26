import assert from "node:assert/strict";
import { mkdtemp, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import sharp from "sharp";
import { exportFrame, exportPng, MAX_RASTER_PIXELS } from "../src/mindmap/export.ts";
import { flexLayout, flexOptions } from "../src/mindmap/flex.ts";
import { parseMarkdown } from "../src/mindmap/markdown.ts";
import { nodeColours } from "../src/mindmap/model.ts";
import { markmapColours } from "../src/mindmap/svg.ts";

const palette = { ...markmapColours("#eeeeee", true), muted: "#888888", accent: "#0000ff", mark: "#ffff00" };
const makeLayout = (md: string) => {
	const { root } = parseMarkdown(md);
	return flexLayout(root, new Set(), nodeColours(root, {}), flexOptions({}, "branch"));
};

test("export writes the whole map on an opaque background and never replaces a file", async t => {
	const dir = await mkdtemp(join(tmpdir(), "pi-view-export-"));
	t.after(() => rm(dir, { recursive: true, force: true }));
	const source = join(dir, "计划 v1.2.md");
	await writeFile(join(dir, "计划 v1.2.mindmap.png"), "mine");
	const layout = makeLayout("# Root\n## A\n- a\n## B\n- b");
	const first = await exportPng(source, layout, palette, "branch", "rgb(10,20,30)");
	const second = await exportPng(source, layout, palette, "branch", "rgb(10,20,30)");
	assert.deepEqual((await readdir(dir)).sort(), ["计划 v1.2.mindmap-2.png", "计划 v1.2.mindmap-3.png", "计划 v1.2.mindmap.png"]);
	assert.equal(await readFile(join(dir, "计划 v1.2.mindmap.png"), "utf8"), "mine");
	assert.deepEqual([first.file, second.file], [join(dir, "计划 v1.2.mindmap-2.png"), join(dir, "计划 v1.2.mindmap-3.png")]);

	const { data, info } = await sharp(first.file).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
	const { pixels } = exportFrame(layout);
	assert.deepEqual([info.width, info.height], [pixels.w, pixels.h]);
	for (const at of [0, info.width - 1, info.width * (info.height - 1), info.width * info.height - 1])
		assert.deepEqual([...data.subarray(at * 4, at * 4 + 4)], [10, 20, 30, 255]);
	await assert.rejects(exportPng(join(dir, "missing", "x.md"), layout, palette, "branch", "#000000"), { code: "ENOENT" });
});

test("a map beyond the rasterizer's cap is exported smaller, whole", async t => {
	const dir = await mkdtemp(join(tmpdir(), "pi-view-export-"));
	t.after(() => rm(dir, { recursive: true, force: true }));
	const layout = makeLayout(`# Root\n${Array.from({ length: 1500 }, (_, i) => `- item ${i} ${"long label ".repeat(3)}`).join("\n")}`);
	const { file, scale } = await exportPng(join(dir, "big.md"), layout, palette, "branch", "#000000");
	assert.ok(scale < 1);
	const { width, height } = await sharp(file, { limitInputPixels: false }).metadata();
	assert.ok(width * height <= MAX_RASTER_PIXELS && width * height > MAX_RASTER_PIXELS * 0.99);
});
