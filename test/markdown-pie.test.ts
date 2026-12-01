import assert from "node:assert/strict";
import { after, test } from "node:test";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import { stripVTControlCharacters } from "node:util";
import sharp from "sharp";
import { currentTheme } from "@oh-my-pi/pi-tui/theme/runtime";
import { bold, italic, underline, strikethrough, inverse } from "@oh-my-pi/pi-tui/theme/theme";
import { claimTerminal, releaseTerminal } from "@oh-my-pi/pi-tui/driver/session";
import { markdownLook, setMarkdownLook } from "@oh-my-pi/pi-tui/text/markdown/look";
import type { ProcessTerminalDriver } from "@oh-my-pi/pi-tui/driver/index";
import type { UiHost } from "../src/tui.ts";
import { loadImage, markdownBlocks } from "../src/documents.ts";
import { stopImageWorker } from "../src/image-client.ts";
import { parseMarkdownPie, pieImageTarget, pieLegend } from "../src/markdown-pie.ts";
import { PreviewViewer } from "../src/viewer.ts";

// Raster checks start the shared decoder; release it rather than leaving its idle timer to exit.
after(stopImageWorker);

test("pie parses documented subset and preserves exact decimal labels and values", () => {
  const pie = parseMarkdownPie('%% comment\npie showData title 动物统计\n"猫 %% <>&" : 42.50 %% comment\n"狗" : 7\n');
  assert.ok(pie);
  assert.equal(pie.title, "动物统计");
  assert.equal(pie.showData, true);
  assert.deepEqual(pie.slices.map(({ label, value }) => [label, value]), [["猫 %% <>&", "42.50"], ["狗", "7"]]);
  assert.match(pieLegend(pie), /猫 %% <>&: 42\.50 \(85\.9%\)/);
  const target = pieImageTarget(pie);
  const svg = Buffer.from(target.slice(target.indexOf(",") + 1), "base64").toString();
  assert.ok(!svg.includes("猫") && !svg.includes("<>&"));
  assert.match(svg, /<path /);
});

test("invalid, unsupported or resource-heavy pies fall back rather than changing meaning", () => {
  for (const source of [
    'pie\n"a": 0', 'pie\n"a": -1', 'pie\n"a": 1.234', 'pie\n"a": 1e4',
    'pie\n"a": 1\n"a": 2', 'pie\n"a": 1\naccTitle: hi', 'pie\n%%{init: {}}%%\n"a": 1',
    'pie\n"a": 1\nunknown', 'pie\n"a\\"b": 1', `pie\n"${"x".repeat(513)}": 1`,
    `pie\n${Array.from({ length: 65 }, (_, i) => `"${i}": 1`).join("\n")}`,
  ]) assert.equal(parseMarkdownPie(source), undefined, source);
});

test("token boundaries preserve regular images, other fences and invalid pie source", () => {
  const src = '# Notes\n\n![img](local.png)\n\n```mermaid\npie title Pets\n"cats": 1\n"dogs": 2.50\n```\n\n```mermaid\nflowchart LR\n A-->B\n```\n\n```mermaid\npie\n"bad": -1\n```\n\n```text\n```mermaid\npie\n```\n';
  const blocks = markdownBlocks(src);
  assert.deepEqual(blocks.filter(block => block.kind === "image").map(block => block.target), ["local.png"]);
  const pies = blocks.filter(block => block.kind === "pie");
  assert.equal(pies.length, 2);
  assert.ok(pies[0].pie);
  assert.equal(pies[1].pie, undefined);
  assert.match(pies[1].source, /"bad": -1/);
  assert.ok(blocks.some(block => block.kind === "text" && block.text.includes("flowchart LR")));
});

test("recognizes leading comments and a longer closing fence", () => {
  const blocks = markdownBlocks('```mermaid\n%% introduction\npie\n"猫": 1\n````\n');
  const pie = blocks.find(block => block.kind === "pie");
  assert.ok(pie?.pie);
  assert.equal(pie.pie.slices[0].label, "猫");
});

test("generated pie uses the existing image decoder and produces different colored wedges", async () => {
  const pie = parseMarkdownPie('pie\n"a": 1\n"b": 1');
  assert.ok(pie);
  const image = await loadImage(pieImageTarget(pie), ".", false);
  assert.equal(image.width, 400);
  const raw = await sharp(image.data).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const pixel = (x: number, y: number) => [...raw.data.subarray((y * raw.info.width + x) * 4, (y * raw.info.width + x) * 4 + 4)];
  assert.notDeepEqual(pixel(280, 200), pixel(120, 200));
  assert.equal(pixel(0, 0)[3], 0);
});

test("preview legend, search, source mode and host Mermaid setting work without graphics", async t => {
  const previous = markdownLook();
  const previousImages = process.env.PI_VIEW_IMAGES;
  process.env.PI_VIEW_IMAGES = "off";
  setMarkdownLook({ ...previous, mermaid: true });
  const dir = await mkdtemp(join(tmpdir(), "pie-view-test-"));
  const path = join(dir, "notes.md");
  await writeFile(path, 'before\n\n```mermaid\npie showData title 水果\n"中文标签": 12.50\n"apple": 2\n```\n\nafter\n');
  const driver = { capabilities: { images: null, cell: { w: 10, h: 20 }, truecolor: true, kittyKeyboard: false, multiplexer: null }, writeRaw() {} } as unknown as ProcessTerminalDriver;
  claimTerminal(driver, async () => {});
  const ui: UiHost = { size: () => ({ rows: 24, columns: 72 }), requestRender() {}, suspend: async run => run() };
  const theme = Object.assign(currentTheme(), { bold, italic, underline, strikethrough, inverse });
  const viewer = new PreviewViewer(ui, theme, () => {}, path);
  t.after(async () => {
    viewer.dispose(); releaseTerminal(driver); setMarkdownLook(previous);
    if (previousImages === undefined) delete process.env.PI_VIEW_IMAGES; else process.env.PI_VIEW_IMAGES = previousImages;
    await rm(dir, { recursive: true, force: true });
  });
  let text = "";
  for (let i = 0; i < 150; i++) {
    text = stripVTControlCharacters(viewer.render(72).join("\n"));
    if (text.includes("中文标签")) break;
    await delay(20);
  }
  assert.match(text, /中文标签: 12\.50/);
  assert.match(text, /Pie: 水果/);
  viewer.handleInput("/");
  for (const ch of "中文标签") viewer.handleInput(ch);
  viewer.handleInput("\r");
  assert.match(viewer.render(72).join("\n"), /\x1b\[0;30;103m/);
  viewer.handleInput("s");
  assert.match(stripVTControlCharacters(viewer.render(72).join("\n")), /pie showData title 水果/);
  viewer.handleInput("s");
  setMarkdownLook({ ...previous, mermaid: false });
  assert.match(stripVTControlCharacters(viewer.render(72).join("\n")), /pie showData title 水果/);
});

test("graphics-capable preview transmits a rendered pie and retains the text legend", async t => {
  const previous = markdownLook();
  const previousImages = process.env.PI_VIEW_IMAGES;
  process.env.PI_VIEW_IMAGES = "auto";
  setMarkdownLook({ ...previous, mermaid: true });
  const dir = await mkdtemp(join(tmpdir(), "pie-view-graphics-test-"));
  const path = join(dir, "notes.md");
  await writeFile(path, '```mermaid\npie title Pets\n"cat": 3\n"dog": 1\n```\n');
  const writes: string[] = [];
  const driver = { capabilities: { images: "kitty", cell: { w: 10, h: 20 }, truecolor: true, kittyKeyboard: false, multiplexer: null }, writeRaw(data: string) { writes.push(data); } } as unknown as ProcessTerminalDriver;
  claimTerminal(driver, async () => {});
  const ui: UiHost = { size: () => ({ rows: 30, columns: 72 }), requestRender() {}, suspend: async run => run() };
  const theme = Object.assign(currentTheme(), { bold, italic, underline, strikethrough, inverse });
  const viewer = new PreviewViewer(ui, theme, () => {}, path);
  t.after(async () => {
    viewer.dispose(); releaseTerminal(driver); setMarkdownLook(previous);
    if (previousImages === undefined) delete process.env.PI_VIEW_IMAGES; else process.env.PI_VIEW_IMAGES = previousImages;
    await rm(dir, { recursive: true, force: true });
  });
  let text = "";
  for (let i = 0; i < 150; i++) {
    text = stripVTControlCharacters(viewer.render(72).join("\n"));
    if (writes.some(write => write.includes("\x1b_Ga=t")) && text.includes("cat: 3")) break;
    await delay(20);
  }
  assert.ok(writes.some(write => write.includes("\x1b_Ga=t")), "pie PNG was not transmitted");
  assert.match(text, /cat: 3/);
  assert.match(text, /dog: 1/);
});
