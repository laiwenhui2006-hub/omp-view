import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { after, test } from "node:test";
import { lstat, mkdtemp, mkdir, readFile, rename, rm, stat, symlink, writeFile } from "node:fs/promises";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import { stripVTControlCharacters } from "node:util";
import { currentExtensionTheme } from "./theme.ts";
import { claimTerminal, releaseTerminal } from "@oh-my-pi/pi-tui/driver/session";
import type { ProcessTerminalDriver } from "@oh-my-pi/pi-tui/driver/index";
import { visibleWidth, type UiHost } from "../src/tui.ts";
import sharp from "sharp";
import { PreviewViewer, type ViewerOptions } from "../src/viewer.ts";
import { stopImageWorker } from "../src/image-client.ts";
import { resolveTarget } from "../src/paths.ts";
import { resetStateFile, setStateFile } from "../src/settings.ts";

const theme = currentExtensionTheme();
const transmissions = new Map<number, string>();
const sinks = new Set<string[]>();
const priorPlaceholders = process.env.PI_NO_KITTY_PLACEHOLDERS;
process.env.PI_NO_KITTY_PLACEHOLDERS = "1";
after(() => {
  if (priorPlaceholders === undefined) delete process.env.PI_NO_KITTY_PLACEHOLDERS;
  else process.env.PI_NO_KITTY_PLACEHOLDERS = priorPlaceholders;
});
async function setup(t: { after(fn: () => void | Promise<void>): void }, filename?: string, content?: string | Buffer, options?: { images?: boolean; multiplexer?: "tmux" } & ViewerOptions) {
  const dir = await mkdtemp(join(tmpdir(), "pi-view-ui-test-"));
  setStateFile(join(dir, "settings.json"));
  const previous = process.env.PI_VIEW_IMAGES;
  process.env.PI_VIEW_IMAGES = options?.images ? "auto" : "off";
  const writes: string[] = [];
  const terminal = { rows: 18, columns: 72 };
  const driver = {
    capabilities: { images: options?.images ? "kitty" : null, cell: { w: 10, h: 20 }, truecolor: true, kittyKeyboard: false, multiplexer: options?.multiplexer ?? null },
    writeRaw(data: string) {
      for (const sink of sinks) sink.push(data);
      const match = /^\x1b_Ga=t,[^;]*i=(\d+)[^;]*;/.exec(data);
      if (match) transmissions.set(Number(match[1]), data);
    },
  } as unknown as ProcessTerminalDriver;
  sinks.add(writes);
  claimTerminal(driver, async () => {});
  let suspends = 0;
  const tui: UiHost = { size: () => terminal, requestRender() {}, suspend: async run => { suspends++; return run(); } };
  const path = filename ? join(dir, filename) : dir;
  if (filename) await writeFile(path, content ?? "");
  let closes = 0;
  const viewer = new PreviewViewer(tui, theme, () => { closes++; }, path, { cwd: dir, ...options });
  viewer.focused = true;
  t.after(async () => {
    viewer.dispose();
    resetStateFile();
    if (previous === undefined) delete process.env.PI_VIEW_IMAGES; else process.env.PI_VIEW_IMAGES = previous;
    sinks.delete(writes);
    releaseTerminal(driver);
    await rm(dir, { recursive: true, force: true });
  });
  return { dir, path, viewer, terminal, writes, closes: () => closes, suspends: () => suspends };
}

async function screen(viewer: PreviewViewer, predicate: (text: string) => boolean, width = 72): Promise<string> {
  let text = "";
  for (let i = 0; i < 150; i++) {
    text = stripVTControlCharacters(viewer.render(width).join("\n"));
    if (predicate(text)) return text;
    await delay(20);
  }
  assert.fail(`Viewer never reached expected screen:\n${text}`);
}

function type(viewer: PreviewViewer, value: string): void {
  for (const char of value) viewer.handleInput(char);
  viewer.handleInput("\r");
}

function highlightedText(viewer: PreviewViewer, width = 72, activeOnly = false): string[] {
  return viewer.render(width).slice(2, -2).map(line => {
    let active = false;
    let text = "";
    for (const token of line.match(/\x1b\[[0-9;:]*m|[^\x1b]+/g) ?? []) {
      if (token === "\x1b[0;1;4;30;106m" || token === "\x1b[0;30;103m") {
        active = !activeOnly || token === "\x1b[0;1;4;30;106m";
      } else if (/^\x1b\[(?:0|49)?m$/.test(token)) {
        active = false;
      } else if (!token.startsWith("\x1b") && active) {
        text += token;
      }
    }

    return text;
  }).filter(Boolean);
}

test("x opens the mind map of a Markdown preview only", async t => {
  const maps: string[] = [];
  const md = await setup(t, "notes.md", "# Title\n\n- alpha\n- beta\n", { onMindmap: path => maps.push(path) });
  await screen(md.viewer, text => text.includes("alpha"));
  md.viewer.handleInput("x");
  md.viewer.handleInput("s");
  await screen(md.viewer, text => text.includes("- alpha"));
  md.viewer.handleInput("x");
  md.viewer.handleInput("?");
  md.viewer.handleInput("x");
  assert.deepEqual(maps, [md.path, md.path]);

  const code = await setup(t, "code.ts", "const alpha = 1;\n", { onMindmap: path => maps.push(path) });
  await screen(code.viewer, text => text.includes("alpha"));
  code.viewer.handleInput("x");
  assert.deepEqual(maps, [md.path, md.path]);
});

test("e hands the terminal to the editor, then reloads what it saved", async t => {
  const { viewer, path, suspends } = await setup(t, "notes.txt", "before\n");
  await screen(viewer, text => text.includes("before"));
  const edited: string[] = [];
  const exit = Promise.withResolvers<string | undefined>();
  Object.assign(viewer, { runEditor: (file: string) => { edited.push(file); return exit.promise; } });
  viewer.handleInput("e");
  assert.deepEqual(edited, [path]);
  assert.equal(suspends(), 1);
  assert.equal(viewer.terminalBusy, true);
  assert.equal(viewer.requestClose(), false);
  await writeFile(path, "after\n");
  exit.resolve("Emacs exited with code 1");
  await screen(viewer, text => text.includes("after") && text.includes("Emacs exited with code 1"));
  assert.equal(viewer.terminalBusy, false);
  assert.equal(viewer.requestClose(), true);
});

function fakeShell(viewer: PreviewViewer) {
  const calls: { cwd: string; selected: string | undefined; cols: number; rows: number }[] = [];
  const panes: {
    input: string[];
    sizes: [number, number][];
    focused: boolean[];
    disposed: number;
    exit: (message?: string) => void;
    redraw: () => void;
  }[] = [];
  Object.assign(viewer, {
    startShellPane(cwd: string, selected: string | undefined, cols: number, rows: number, redraw: () => void, onExit: (message?: string) => void) {
      calls.push({ cwd, selected, cols, rows });
      const state = { input: [] as string[], sizes: [] as [number, number][], focused: [] as boolean[], disposed: 0, exit: onExit, redraw };
      panes.push(state);
      return {
        write(raw: string) { state.input.push(raw); },
        resize(width: number, height: number) { state.sizes.push([width, height]); },
        render(focused: boolean) { state.focused.push(focused); return ["shell-pane-marker"]; },
        dispose() { state.disposed++; },
      };
    },
  });
  return { calls, panes };
}

test("Narrow embedded directory shows metadata and navigates by visible entries", async t => {
  const { viewer, dir, terminal } = await setup(t);
  for (const name of ["keep-a.txt", "keep-b.txt", "keep-c.txt", "keep-d.txt", "other.txt"])
    await writeFile(join(dir, name), "abc");
  viewer.handleInput("r");
  await screen(viewer, text => text.includes("keep-d.txt"));
  const unsplit = stripVTControlCharacters(viewer.render(35).join("\n"));
  assert.match(unsplit, /keep-a\.txt/);
  assert.doesNotMatch(unsplit, /Type: TXT/);
  fakeShell(viewer);
  viewer.handleInput("!");
  viewer.handleInput("\x1b[17~");
  const first = await screen(viewer, text => text.includes("Type: TXT") && (process.platform === "win32" || !text.includes("Mode: —")), 72);
  assert.match(first, /^> \S+ +keep-a\.txt/m);
  assert.match(first, /Type: TXT/);
  assert.match(first, process.platform === "win32" ? /Mode: —/ : /Mode: [rwxstST-]{9}/);
  assert.match(first, /Size: (?!—)[^\s│]/);
  assert.match(first, /Created: (?:\d{4}-\d{2}-\d{2}|—)/);
  assert.ok(viewer.render(72).every(line => visibleWidth(line) <= 72));
  viewer.handleInput("\x1b[6~");
  assert.match(stripVTControlCharacters(viewer.render(72).join("\n")), /^> \S+ +keep-c\.txt/m);
  viewer.handleInput("\x1b[5~");
  assert.match(stripVTControlCharacters(viewer.render(72).join("\n")), /^> \S+ +keep-a\.txt/m);
  viewer.handleInput("/"); type(viewer, "keep-");
  viewer.handleInput("n");
  const filtered = stripVTControlCharacters(viewer.render(72).join("\n"));
  assert.match(filtered, /^> \S+ +keep-b\.txt/m);
  assert.doesNotMatch(filtered, /other\.txt/);
  terminal.rows = 8;
  const short = stripVTControlCharacters(viewer.render(72).join("\n"));
  assert.match(short, /Enlarge height/);
  assert.match(short, /^> \S+ +keep-b\.txt/m);
});

test("Native tmux narrow panes show all directory fields even without an embedded shell", async t => {
  const { viewer, dir } = await setup(t, undefined, undefined, { multiplexer: "tmux" });
  await writeFile(join(dir, "example.txt"), "abc");
  viewer.handleInput("r");
  const text = await screen(viewer, text => text.includes("Type: TXT") && (process.platform === "win32" || !text.includes("Mode: —")), 35);
  assert.match(text, /^> \S+ +example\.txt/m);
  assert.match(text, process.platform === "win32" ? /Mode: —/ : /Mode: [rwxstST-]{9}/);
  assert.match(text, /Size: (?!—)[^\s]/);
  assert.match(text, /Created: (?:\d{4}-\d{2}-\d{2}|—)/);
  for (const line of viewer.render(35)) assert.ok(visibleWidth(line) <= 35);
  const atTwenty = stripVTControlCharacters(viewer.render(20).join("\n"));
  for (const label of ["Type: TXT", "Mode:", "Size:", "Created:"]) assert.ok(atTwenty.includes(label));
  for (const line of viewer.render(20)) assert.ok(visibleWidth(line) <= 20);
  assert.match(stripVTControlCharacters(viewer.render(15).join("\n")), /Enlarge pane/);
});

test("Shell opens beside the viewer, routes focus and protects a live pane", async t => {
  const { viewer, dir, path, closes, suspends, terminal } = await setup(t, "notes ! $quoted.txt", "viewer-content\n");
  await screen(viewer, text => text.includes("viewer-content"), 120);
  const shell = fakeShell(viewer);
  viewer.handleInput("!");
  assert.equal(shell.calls.length, 1);
  assert.deepEqual([shell.calls[0].cwd, shell.calls[0].selected], [dir, path]);
  assert.ok(shell.calls[0].cols > 0 && shell.calls[0].rows > 0);
  assert.equal(suspends(), 0);
  assert.equal(viewer.terminalBusy, false);
  const split = stripVTControlCharacters(viewer.render(120).join("\n"));
  assert.match(split, /viewer-content/);
  assert.match(split, /shell-pane-marker/);
  assert.equal(shell.panes[0].focused.at(-1), true);
  assert.equal(viewer.requestClose(), false);

  viewer.handleInput("echo hi");
  viewer.handleInput("\x03");
  viewer.handleInput("\x1b");
  assert.deepEqual(shell.panes[0].input, ["echo hi", "\x03", "\x1b"]);
  assert.equal(closes(), 0);
  viewer.handleInput("\x1b[17~");
  viewer.render(120);
  assert.equal(shell.panes[0].focused.at(-1), false);
  viewer.handleInput("!");
  viewer.render(120);
  assert.equal(shell.calls.length, 1);
  assert.equal(shell.panes[0].focused.at(-1), true);
  viewer.handleInput("x");
  assert.deepEqual(shell.panes[0].input, ["echo hi", "\x03", "\x1b", "x"]);
  terminal.rows = 22;
  viewer.render(100);
  assert.ok(shell.panes[0].sizes.some(([cols, rows]) => cols > 0 && rows > 0));
  viewer.handleInput("\x1b[17~");
  viewer.handleInput("q");
  assert.equal(closes(), 0);
  assert.equal(viewer.requestClose(), false);
  shell.panes[0].exit();
  await screen(viewer, text => text.includes("viewer-content"), 120);
  assert.equal(viewer.requestClose(), true);
});

test("C-x then o switches embedded panes in both directions without stealing other shell bindings", async t => {
  const { viewer } = await setup(t, "notes.txt", "viewer-content");
  await screen(viewer, text => text.includes("viewer-content"));
  const shell = fakeShell(viewer);
  assert.equal(viewer.handleShellInput("\x18"), false);
  viewer.handleInput("!");
  const pane = shell.panes[0];
  viewer.handleInput("\x18"); viewer.handleInput("\x05"); // readline C-x C-e
  viewer.handleInput("\x18"); viewer.handleInput("\x18"); // readline C-x C-x
  viewer.handleInput("\x18"); viewer.handleInput("\x1b[120;5:3u"); viewer.handleInput("o");
  viewer.render(100);
  assert.equal(pane.focused.at(-1), false);
  viewer.handleInput("\x18"); viewer.handleInput("o");
  viewer.render(100);
  assert.equal(pane.focused.at(-1), true);
  viewer.handleInput("o");
  assert.deepEqual(pane.input, ["\x18", "\x05", "\x18", "\x18", "o"]);
  viewer.handleInput("\x18"); pane.exit();
  await screen(viewer, text => text.includes("viewer-content"));
  viewer.handleInput("!"); viewer.handleInput("o");
  assert.deepEqual(shell.panes[1].input, ["o"]);
});

test("Shell refreshes a filtered directory while retaining selection, including after deletion", async t => {
  const { viewer, dir } = await setup(t);
  await writeFile(join(dir, "keep-a.txt"), "a");
  await writeFile(join(dir, "keep-b.txt"), "b");
  await writeFile(join(dir, "other.txt"), "other");
  viewer.handleInput("r");
  await screen(viewer, text => text.includes("keep-b.txt"));
  viewer.handleInput("/"); type(viewer, "keep-");
  viewer.handleInput("n");
  assert.match(stripVTControlCharacters(viewer.render(120).join("\n")), /^> \S+ +keep-b\.txt/m);
  const shell = fakeShell(viewer);
  viewer.handleInput("!");
  assert.deepEqual([shell.calls[0].cwd, shell.calls[0].selected], [dir, join(dir, "keep-b.txt")]);
  await writeFile(join(dir, "keep-c.txt"), "c");
  shell.panes[0].exit();
  const refreshed = await screen(viewer, text => text.includes("keep-c.txt") && text.includes("filter: keep-"), 120);
  assert.match(refreshed, /^> \S+ +keep-b\.txt/m);
  assert.doesNotMatch(refreshed, /other\.txt/);

  viewer.handleInput("!");
  assert.deepEqual([shell.calls[1].cwd, shell.calls[1].selected], [dir, join(dir, "keep-b.txt")]);
  await rm(join(dir, "keep-b.txt"));
  shell.panes[1].exit();
  const deleted = await screen(viewer, text => text.includes("keep-c.txt") && !text.includes("keep-b.txt") && text.includes("filter: keep-"), 120);
  assert.match(deleted, /^> \S+ +keep-[ac]\.txt/m);
  assert.doesNotMatch(deleted, /other\.txt/);
});

test("Shell can refresh an empty filtered directory", async t => {
  const { viewer, dir } = await setup(t);
  await screen(viewer, text => text.includes("a/A: new file/dir"), 120);
  viewer.handleInput("/"); type(viewer, "future");
  const shell = fakeShell(viewer);
  viewer.handleInput("!");
  assert.deepEqual([shell.calls[0].cwd, shell.calls[0].selected], [dir, undefined]);
  await writeFile(join(dir, "future.txt"), "new");
  await writeFile(join(dir, "unrelated.txt"), "hidden");
  shell.panes[0].exit();
  const refreshed = await screen(viewer, text => text.includes("future.txt") && text.includes("filter: future"), 120);
  assert.match(refreshed, /^> \S+ +future\.txt/m);
  assert.doesNotMatch(refreshed, /unrelated\.txt/);
});

test("Shell exit refreshes the latest preview rather than the original one", async t => {
  const { viewer, dir } = await setup(t);
  await writeFile(join(dir, "first.txt"), "first content\n");
  await writeFile(join(dir, "second.txt"), "second before\n");
  viewer.handleInput("r");
  await screen(viewer, text => text.includes("second.txt"), 120);
  viewer.handleInput("\r");
  await screen(viewer, text => text.includes("first content"));
  const shell = fakeShell(viewer);
  viewer.handleInput("!");
  assert.deepEqual([shell.calls[0].cwd, shell.calls[0].selected], [dir, join(dir, "first.txt")]);
  viewer.handleInput("\x1b[17~");
  viewer.handleInput("q");
  await screen(viewer, text => text.includes("second.txt"), 120);
  viewer.handleInput("n");
  viewer.handleInput("\r");
  await screen(viewer, text => text.includes("second before"), 120);
  await writeFile(join(dir, "second.txt"), "second after\n");
  shell.panes[0].exit();
  const refreshed = await screen(viewer, text => text.includes("second after"), 120);
  assert.doesNotMatch(refreshed, /first content|second before/);
});

test("Shell exit refreshes the latest directory and preserves its selection", async t => {
  const { viewer, dir } = await setup(t);
  await writeFile(join(dir, "first.txt"), "first content");
  viewer.handleInput("r");
  await screen(viewer, text => text.includes("first.txt"), 120);
  viewer.handleInput("\r");
  await screen(viewer, text => text.includes("first content"));
  const shell = fakeShell(viewer);
  viewer.handleInput("!");
  viewer.handleInput("\x1b[17~");
  viewer.handleInput("q");
  await screen(viewer, text => text.includes("first.txt"), 120);
  await writeFile(join(dir, "second.txt"), "new");
  shell.panes[0].exit();
  const refreshed = await screen(viewer, text => text.includes("second.txt"), 120);
  assert.match(refreshed, /^> \S+ +first\.txt/m);
});

test("A latest preview moved during the shell falls back to its filtered parent", async t => {
  const { viewer, dir } = await setup(t);
  const path = join(dir, "keep-original.txt");
  const latest = join(dir, "keep-other.txt");
  await writeFile(path, "original content");
  await writeFile(latest, "other content");
  await writeFile(join(dir, "hidden.txt"), "hidden");
  viewer.handleInput("r");
  await screen(viewer, text => text.includes("keep-original.txt"));
  viewer.handleInput("/"); type(viewer, "keep-");
  viewer.handleInput("\r");
  await screen(viewer, text => text.includes("original content"));
  const shell = fakeShell(viewer);
  viewer.handleInput("!");
  assert.deepEqual([shell.calls[0].cwd, shell.calls[0].selected], [dir, path]);
  viewer.handleInput("\x1b[17~");
  viewer.handleInput("q");
  const listing = await screen(viewer, text => text.includes("keep-other.txt"), 120);
  assert.doesNotMatch(listing, /hidden\.txt/);
  viewer.handleInput("n");
  viewer.handleInput("\r");
  await screen(viewer, text => text.includes("other content"));
  await rename(latest, join(dir, "moved.txt"));
  shell.panes[0].exit();
  const fallback = await screen(viewer, text => text.includes("keep-original.txt") && text.includes("filter: keep-"), 120);
  assert.doesNotMatch(fallback, /hidden\.txt|moved\.txt/);
  assert.match(fallback, /^> \S+ +keep-original\.txt/m);
});

test("Forced disposal closes the pane after browsing elsewhere and ignores a late shell exit", async t => {
  const { viewer, dir, closes } = await setup(t);
  await writeFile(join(dir, "first.txt"), "first content");
  await writeFile(join(dir, "second.txt"), "second content");
  viewer.handleInput("r");
  await screen(viewer, text => text.includes("second.txt"), 120);
  viewer.handleInput("\r");
  await screen(viewer, text => text.includes("first content"));
  const shell = fakeShell(viewer);
  viewer.handleInput("!");
  viewer.handleInput("\x1b[17~");
  viewer.handleInput("q");
  await screen(viewer, text => text.includes("second.txt"), 120);
  viewer.handleInput("n");
  viewer.handleInput("\r");
  await screen(viewer, text => text.includes("second content"), 120);
  viewer.dispose();
  assert.equal(shell.panes[0].disposed, 1);
  shell.panes[0].exit("late exit");
  assert.equal(closes(), 0);
  assert.equal(shell.panes[0].disposed, 1);
});

test("Exclamation marks remain literal in prompts, and shell failures release the pane guard", async t => {
  const { viewer, dir, suspends } = await setup(t);
  await screen(viewer, text => text.includes("a/A: new file/dir"), 120);
  const shell = fakeShell(viewer);
  viewer.handleInput("a"); type(viewer, "literal!.txt");
  await screen(viewer, text => text.includes("Created literal!.txt"), 120);
  await writeFile(join(dir, "literal!.txt"), "find! here\n");
  viewer.handleInput("/"); type(viewer, "literal!");
  await screen(viewer, text => text.includes("filter: literal!"), 120);
  assert.equal(shell.calls.length, 0);
  viewer.handleInput("\r");
  await screen(viewer, text => text.includes("find! here"));
  viewer.handleInput("/"); type(viewer, "find!");
  assert.deepEqual(highlightedText(viewer), ["find!"]);
  assert.equal(shell.calls.length, 0);
  viewer.handleInput("!");
  assert.deepEqual([shell.calls[0].cwd, shell.calls[0].selected], [dir, join(dir, "literal!.txt")]);
  assert.equal(viewer.requestClose(), false);
  shell.panes[0].exit("shell launch failed");
  await screen(viewer, text => text.includes("shell launch failed"), 120);
  assert.equal(viewer.requestClose(), true);
  viewer.handleInput("!");
  assert.equal(shell.calls.length, 2);
  assert.equal(suspends(), 0);
  shell.panes[1].exit();
  await screen(viewer, text => text.includes("find! here"), 120);
});

test("A shell startup failure reports the error without trapping the viewer", async t => {
  const { viewer, closes, suspends } = await setup(t, "notes.txt", "content");
  await screen(viewer, text => text.includes("content"));
  Object.assign(viewer, { startShellPane() { throw new Error("shell startup failed"); } });
  viewer.handleInput("!");
  await screen(viewer, text => text.includes("shell startup failed"), 120);
  assert.equal(suspends(), 0);
  assert.equal(viewer.requestClose(), true);
  viewer.handleInput("q");
  assert.equal(closes(), 1);
});

test("Search highlights every literal occurrence, not surrounding text or line numbers", async t => {
  const { viewer } = await setup(t, "matches.txt", "before Needle between needle after\nother needle row\n");
  await screen(viewer, value => value.includes("before"));
  viewer.handleInput("#");
  viewer.handleInput("/"); type(viewer, "needle");
  assert.deepEqual(highlightedText(viewer), ["Needleneedle", "needle"]);
  viewer.handleInput("n");
  assert.deepEqual(highlightedText(viewer), ["Needleneedle", "needle"]);
  viewer.handleInput("/"); viewer.handleInput("\x15"); type(viewer, "absent");
  assert.deepEqual(highlightedText(viewer), []);
  viewer.handleInput("/"); viewer.handleInput("\x15"); type(viewer, "");
  assert.deepEqual(highlightedText(viewer), []);
});

test("Tab cycles individual search hits and keeps the editable query open", async t => {
  const { viewer } = await setup(t, "matches.txt", "before Needle then NEEDLE after\nlast needle!\n");
  await screen(viewer, value => value.includes("before"));
  viewer.handleInput("/");
  viewer.handleInput("\t");
  for (const char of "needle") viewer.handleInput(char);
  for (const expected of ["Needle", "NEEDLE", "needle", "Needle", "NEEDLE"]) {
    viewer.handleInput("\t");
    assert.deepEqual(highlightedText(viewer, 72, true), [expected]);
    assert.match(stripVTControlCharacters(viewer.render(72).at(-1) ?? ""), /^search: needle\s*$/);
  }
  viewer.handleInput("\r");
  assert.deepEqual(highlightedText(viewer, 72, true), ["NEEDLE"]);
  assert.doesNotMatch(stripVTControlCharacters(viewer.render(72).at(-1) ?? ""), /^search:/);
  for (const [key, position, expected] of [
    ["\t", 3, "needle"], ["\t", 1, "Needle"], ["p", 3, "needle"],
    ["p", 2, "NEEDLE"], ["N", 2, "NEEDLE"],
  ] as const) {
    viewer.handleInput(key);
    assert.deepEqual(highlightedText(viewer, 72, true), [expected]);
    const frame = viewer.render(72);
    assert.ok(stripVTControlCharacters(frame[0]).startsWith(`[${position}/3]`));
    assert.doesNotMatch(stripVTControlCharacters(frame.at(-1) ?? ""), /^search:/);
  }
  viewer.handleInput("n");
  assert.deepEqual(highlightedText(viewer, 72, true), ["needle"]);
  viewer.handleInput("/");
  viewer.handleInput("!");
  viewer.handleInput("\t");
  assert.deepEqual(highlightedText(viewer, 72, true), ["needle!"]);
  assert.match(stripVTControlCharacters(viewer.render(72).at(-1) ?? ""), /^search: needle!\s*$/);
});

test("Search Tab reveals hits off both sides of an unwrapped row", async t => {
  const { viewer } = await setup(t, "matches.txt", `Needle ${"界".repeat(80)} NEEDLE tail\n`);
  await screen(viewer, value => value.includes("Needle"), 24);
  viewer.handleInput("#");
  viewer.handleInput("w");
  viewer.render(24);
  viewer.handleInput("/");
  for (const char of "needle") viewer.handleInput(char);
  for (const expected of ["Needle", "NEEDLE", "Needle"]) {
    viewer.handleInput("\t");
    assert.deepEqual(highlightedText(viewer, 24, true), [expected]);
  }
});

test("Search highlight survives syntax colours, wrapping, resizing and horizontal scrolling", async t => {
  const { viewer } = await setup(t, "matches.ts", "const fileName = computeName(file);\n");
  await screen(viewer, value => value.includes("computeName"));
  viewer.handleInput("#");
  viewer.handleInput("/"); type(viewer, "const filename");
  assert.equal(highlightedText(viewer).join(""), "const fileName");
  assert.equal(highlightedText(viewer, 12).join("").replace(/ /g, ""), "constfileName");
  assert.equal(highlightedText(viewer, 72).join(""), "const fileName");
  viewer.handleInput("w");
  viewer.handleInput("\x1b[C");
  assert.ok(highlightedText(viewer, 20).join("").includes("fileName"));
  for (const row of viewer.render(20)) {
    assert.ok(visibleWidth(row) <= 20);
  }
});

test("Markdown search highlights wrapped phrases without list or quote decorations", async t => {
  const { viewer } = await setup(t, "matches.md", "> hello **world** tail\n\n- hello world tail\n");
  await screen(viewer, value => value.includes("hello"));
  viewer.handleInput("/"); type(viewer, "hello world");
  assert.deepEqual(highlightedText(viewer), ["hello world", "hello world"]);
  assert.equal(highlightedText(viewer, 12).join("").replace(/ /g, ""), "helloworldhelloworld");
  viewer.handleInput("s");
  assert.deepEqual(highlightedText(viewer, 72), ["hello world"]);
});

test("Search highlights Unicode text at its original character positions", async t => {
  const { viewer } = await setup(t, "matches.txt", "İ 界🙂 e\u0301 Needle 界🙂 tail\n");
  await screen(viewer, value => value.includes("Needle"));
  for (const [query, expected] of [["needle", "Needle"], ["界🙂", "界🙂界🙂"], ["e\u0301", "e\u0301"]]) {
    viewer.handleInput("/"); viewer.handleInput("\x15"); type(viewer, query);
    assert.equal(highlightedText(viewer).join(""), expected);
    assert.match(stripVTControlCharacters(viewer.render(72).join("\n")), /İ 界🙂 e\u0301 Needle 界🙂 tail/);
  }
});

test("Viewer scrolls, searches, toggles line numbers, reloads changes and closes cleanly", async t => {
  const { viewer, path, closes } = await setup(t, "code.ts", Array.from({ length: 90 }, (_, i) => `const line${i + 1} = ${i + 1};`).join("\n"));
  await screen(viewer, value => value.includes("const line1"));
  viewer.handleInput("\x1b[6~");
  assert.match(await screen(viewer, value => value.includes("const line14")), /const line14/);
  viewer.handleInput("/"); type(viewer, "line70");
  assert.match(await screen(viewer, value => value.includes("const line70")), /const line70/);
  viewer.handleInput("\x1b[51:35;2u"); // Kitty Shift+3 = #
  viewer.handleInput("\x1b[51:35;2:3u"); // key release must not toggle twice
  assert.match(stripVTControlCharacters(viewer.render(72).join("\n")), /70 │/);
  await writeFile(path, "const updated = true;\n");
  assert.match(await screen(viewer, value => value.includes("updated")), /updated/);
  viewer.handleInput("\x1b");
  assert.equal(closes(), 1);
  viewer.dispose();
});

test("Markdown fallback remains scrollable and source view preserves image markup", async t => {
  const { viewer } = await setup(t, "readme.md", "# Heading\n\nText before\n\n![example](missing.png)\n\nText after\n");
  await screen(viewer, value => value.includes("[missing.png]"));
  viewer.handleInput("s");
  const source = await screen(viewer, value => value.includes("![example](missing.png)"));
  assert.match(source, /# Heading/);
  for (const width of [1, 8, 40, 72]) {
    for (const line of viewer.render(width)) assert.ok(visibleWidth(line) <= width, `overflow at ${width}: ${line}`);
  }
});

test("No-path picker filters names with spaces and opens selected files", async t => {
  const { viewer, dir } = await setup(t);
  const name = "file with spaces.txt";
  await writeFile(join(dir, name), "picked content");
  viewer.handleInput("r");
  await screen(viewer, value => value.includes(name));
  viewer.handleInput("/"); type(viewer, "with spaces");
  viewer.handleInput("\r");
  await screen(viewer, value => value.includes("picked content"));
  viewer.handleInput("o");
  await screen(viewer, value => value.includes(name));
  for (const line of viewer.render(8)) assert.ok(visibleWidth(line) <= 8);
});

test("Directory view creates, renames and deletes files and directories", async t => {
  const { viewer, dir, closes } = await setup(t);
  await screen(viewer, value => value.includes("a/A: new file/dir"), 120);
  viewer.handleInput("a"); type(viewer, "notes.txt");
  assert.match(await screen(viewer, value => value.includes("Created notes.txt")), /^> \S+ +notes\.txt/m);
  assert.equal(await readFile(join(dir, "notes.txt"), "utf8"), "");
  viewer.handleInput("A"); type(viewer, "box");
  assert.match(await screen(viewer, value => value.includes("Created box/")), /^> \S+ +box\//m);
  viewer.handleInput("a"); type(viewer, "box");
  await screen(viewer, value => value.includes("box already exists"));
  viewer.handleInput("a"); type(viewer, "../escape.txt");
  await screen(viewer, value => value.includes("Invalid name"));
  await assert.rejects(stat(join(dir, "..", "escape.txt")));

  viewer.handleInput("R"); viewer.handleInput("\x15"); type(viewer, "notes.txt");
  await screen(viewer, value => value.includes("notes.txt already exists"));
  assert.ok((await stat(join(dir, "box"))).isDirectory(), "a rename must never overwrite another entry");
  viewer.handleInput("R"); viewer.handleInput("\x15"); type(viewer, "crate");
  assert.match(await screen(viewer, value => value.includes("Renamed to crate")), /^> \S+ +crate\//m);
  await writeFile(join(dir, "crate", "inner.txt"), "inside");

  viewer.handleInput("D");
  await screen(viewer, value => value.includes("Delete crate/ and everything in it permanently?"), 120);
  viewer.handleInput("n");
  assert.equal(await readFile(join(dir, "crate", "inner.txt"), "utf8"), "inside");
  viewer.handleInput("D"); viewer.handleInput("y");
  await screen(viewer, value => value.includes("Deleted crate/"));
  await assert.rejects(stat(join(dir, "crate")));

  viewer.handleInput("a"); viewer.handleInput("\x1b");
  assert.doesNotMatch(stripVTControlCharacters(viewer.render(120).at(-1) ?? ""), /new file:/);
  assert.equal(closes(), 0, "Esc cancels a prompt instead of closing the view");
});

test("Directory view deletes a symlink but not its target, and navigation keeps the left entry selected", async t => {
  const { viewer, dir } = await setup(t);
  await mkdir(join(dir, "real"));
  await writeFile(join(dir, "real", "kept.txt"), "kept content");
  await writeFile(join(dir, "z.txt"), "last entry");
  await symlink(join(dir, "real"), join(dir, "link"));
  viewer.handleInput("r");
  await screen(viewer, value => value.includes("link/"));
  viewer.handleInput("/"); type(viewer, "link");
  viewer.handleInput("D"); viewer.handleInput("y");
  await screen(viewer, value => value.includes("Deleted link/"));
  await assert.rejects(lstat(join(dir, "link")));
  assert.equal(await readFile(join(dir, "real", "kept.txt"), "utf8"), "kept content");

  viewer.handleInput("/"); viewer.handleInput("\x15"); type(viewer, "real");
  viewer.handleInput("\x06"); // C-f opens like →
  await screen(viewer, value => value.includes("kept.txt"));
  viewer.handleInput("l");
  await screen(viewer, value => value.includes("kept content"));
  viewer.handleInput("o");
  assert.match(await screen(viewer, value => value.includes("kept.txt")), /^> \S+ +kept\.txt/m);
  viewer.handleInput("^");
  assert.match(await screen(viewer, value => value.includes("real/")), /^> \S+ +real\//m);
  // Dired motion: M-> / M-< jump to the ends, n / p step.
  viewer.handleInput("\x1b>");
  assert.match(stripVTControlCharacters(viewer.render(72).join("\n")), /^> \S+ +z\.txt/m);
  viewer.handleInput("\x1b<");
  viewer.handleInput("n");
  assert.doesNotMatch(stripVTControlCharacters(viewer.render(72).join("\n")), /^> \S+ +real\//m);
  viewer.handleInput("p");
  assert.match(stripVTControlCharacters(viewer.render(72).join("\n")), /^> \S+ +real\//m);
});

test("Directory rows distinguish folders, known file types and unrecognized files", async t => {
  const { viewer, dir } = await setup(t);
  const { symbols } = theme;
  await mkdir(join(dir, "assets.png"));
  const files = [
    ["photo.PNG", symbols.langIcon("image")], ["notes.md", symbols.langIcon("markdown")],
    ["main.py", symbols.langIcon("python")], ["blob.constructor", symbols.icon("file")],
  ] as const;
  for (const [name] of files) await writeFile(join(dir, name), "");
  viewer.handleInput("r");
  const rows = (await screen(viewer, s => /photo\.PNG\s+PNG\s+\S+\s+0B/.test(s), 100)).split("\n");
  for (const [name, icon] of [["assets.png/", symbols.icon("folder")], ...files]) {
    const row = rows.find(line => line.includes(` ${name} `));
    assert.equal(row?.slice(2, row.lastIndexOf(name)).trim(), icon, name);
  }
});

test("q and Esc unwind directory selections and filters one level at a time", async t => {
  const { viewer, dir, closes } = await setup(t);
  await mkdir(join(dir, "nested"));
  await writeFile(join(dir, "nested", "first.txt"), "not selected");
  await writeFile(join(dir, "nested", "second.txt"), "selected content");
  viewer.handleInput("r");
  await screen(viewer, s => /^> \S+ +nested\//m.test(s));
  viewer.handleInput("/"); type(viewer, "nest");
  viewer.handleInput("\r");
  await screen(viewer, s => s.includes("first.txt"));
  viewer.handleInput("/"); type(viewer, "second");
  viewer.handleInput("\r");
  await screen(viewer, s => s.includes("selected content"));
  viewer.handleInput("?"); viewer.handleInput("\x1b");
  await screen(viewer, s => s.includes("selected content"));
  viewer.handleInput("q");
  await screen(viewer, s => s.includes("filter: second") && /^> \S+ +second\.txt/m.test(s) && !s.includes("first.txt"), 200);
  viewer.handleInput("\x1b");
  await screen(viewer, s => s.includes("filter: nest") && /^> \S+ +nested\//m.test(s), 200);
  assert.equal(closes(), 0);
  viewer.handleInput("q");
  assert.equal(closes(), 1);
});

test("Emacs chords move like the keys they name; C-s searches incrementally; C-g cancels; q leaves help, then closes", async t => {
  const { viewer, closes } = await setup(t, "rows.txt", Array.from({ length: 60 }, (_, i) => `row ${i}${i % 20 === 7 ? " needle" : ""}`).join("\n"));
  await screen(viewer, value => value.includes("row 0"));
  const top = (): number => Number(/· (\d+)\/60/.exec(stripVTControlCharacters(viewer.render(300)[0]))?.[1]);
  viewer.handleInput("\x0e"); assert.equal(top(), 2); // C-n
  viewer.handleInput("\x10"); assert.equal(top(), 1); // C-p
  viewer.handleInput("\x16"); const paged = top(); assert.ok(paged > 2); // C-v
  viewer.handleInput("\x1bv"); assert.equal(top(), 1); // M-v
  viewer.handleInput("\x1b>"); assert.ok(top() > paged); // M->
  viewer.handleInput("\x1b<"); assert.equal(top(), 1); // M-<

  viewer.handleInput("\x13"); // C-s opens the search prompt
  for (const char of "needle") viewer.handleInput(char);
  viewer.handleInput("\x13"); assert.equal(top(), 8);
  viewer.handleInput("\x13"); assert.equal(top(), 28);
  viewer.handleInput("\x12"); assert.equal(top(), 8); // C-r
  assert.match(stripVTControlCharacters(viewer.render(72).at(-1) ?? ""), /^search: needle/);
  viewer.handleInput("\x07"); // C-g closes the prompt, not the view
  assert.doesNotMatch(stripVTControlCharacters(viewer.render(72).at(-1) ?? ""), /^search:/);
  viewer.handleInput("n"); assert.equal(top(), 28);
  viewer.handleInput("\x07");
  assert.equal(closes(), 0);

  viewer.handleInput("?");
  await screen(viewer, value => value.includes("omp-view — local previews"));
  viewer.handleInput("q");
  await screen(viewer, value => value.includes("row 0"));
  assert.equal(closes(), 0);
  viewer.handleInput("q");
  assert.equal(closes(), 1);
});

test("Search advances through multiple matches in the final viewport", async t => {
  const { viewer } = await setup(t, "short.txt", Array.from({ length: 20 }, (_, i) => i >= 18 ? "needle" : `row ${i}`).join("\n"));
  await screen(viewer, value => value.includes("row 0"));
  viewer.handleInput("/"); type(viewer, "needle");
  assert.match(stripVTControlCharacters(viewer.render(120)[0]), /match 19/);
  viewer.handleInput("n");
  assert.match(stripVTControlCharacters(viewer.render(120)[0]), /match 20/);
  viewer.handleInput("n");
  assert.match(stripVTControlCharacters(viewer.render(120)[0]), /match 19/);
});

test("A pending file reload cannot reopen a file after navigating away", async t => {
  const { viewer, path, dir } = await setup(t, "a.txt", "original");
  await writeFile(join(dir, "b.txt"), "other document");
  await screen(viewer, value => value.includes("original"));
  await writeFile(path, "changed");
  await delay(40);
  viewer.handleInput("o");
  await screen(viewer, value => value.includes("b.txt"));
  viewer.handleInput("/"); type(viewer, "b.txt"); viewer.handleInput("\r");
  await screen(viewer, value => value.includes("other document"));
  await delay(300);
  assert.match(stripVTControlCharacters(viewer.render(72).join("\n")), /other document/);
});

test("Failed reloads remain watched and large short-line files remain searchable", async t => {
  const { viewer, path } = await setup(t, "large.txt", "a\n".repeat(150_000) + "needle");
  await screen(viewer, value => !value.includes("Loading"));
  viewer.handleInput("/"); type(viewer, "needle");
  assert.match(stripVTControlCharacters(viewer.render(72).join("\n")), /needle/);
  await rm(path);
  const failed = await screen(viewer, value => value.includes("ENOENT"));
  assert.match(failed, /needle/, "the last readable content stays on screen");
  await writeFile(path, "recovered text");
  await screen(viewer, value => value.includes("recovered text"));
});

test("Hex and ASCII stay paired on full and short rows, including after resizing", async t => {
  const bytes = Buffer.alloc(16 * 32, 0x61);
  bytes.set([0x41, 0, 0xff, 0x7e]);
  const { viewer } = await setup(t, "sample.bin", Buffer.concat([bytes, Buffer.from("XYZ")]));
  const initial = await screen(viewer, s => /41 00 ff 7e/i.test(s), 100);
  assert.match(initial, /00000000[^\n]*41 00 ff 7e[^\n]*A\.\.~a{12}/i);
  viewer.handleInput("\x1b[6~");
  assert.doesNotMatch(stripVTControlCharacters(viewer.render(100).slice(2, -2).join("\n")), /41 00 ff 7e/i);
  viewer.handleInput("\x1b[F");
  const rows = viewer.render(100).map(stripVTControlCharacters);
  const full = rows.find(line => /a{16}/.test(line));
  const tail = rows.find(line => /00000200[^\n]*58 59 5a[^\n]*XYZ/i.test(line));
  assert.ok(full && tail);
  assert.equal(tail.indexOf("XYZ"), full.indexOf("aaaaaaaaaaaaaaaa"));
  viewer.handleInput("\x1b[H");
  const narrow = viewer.render(32).map(stripVTControlCharacters);
  assert.ok(narrow.some(line => /00000000[^\n]*41 00[^\n]*A\./i.test(line)));
  assert.ok(narrow.every(line => visibleWidth(line) <= 32));
});

test("Search matches phrases across soft wraps", async t => {
  const { viewer } = await setup(t, "wrap.txt", "alpha beta gamma delta\nsecond row\n");
  await screen(viewer, value => value.includes("alpha beta"), 20);
  viewer.handleInput("/"); type(viewer, "gamma delta");
  const frame = stripVTControlCharacters(viewer.render(20).join("\n"));
  assert.doesNotMatch(frame, /No match/);
  assert.match(frame, /alpha beta gamma/);
  assert.match(frame, /\ndelta\n/);
  viewer.handleInput("n");
  assert.doesNotMatch(stripVTControlCharacters(viewer.render(20).join("\n")), /No match/);
});

test("Search reaches tail occurrences inside one long wrapped line", async t => {
  const { viewer } = await setup(t, "long.txt", `head needle ${"pad ".repeat(200)}needle tail\n`);
  await screen(viewer, value => value.includes("head"), 20);
  viewer.handleInput("/"); type(viewer, "needle");
  assert.match(stripVTControlCharacters(viewer.render(20).join("\n")), /head needle/);
  viewer.handleInput("n");
  const tail = stripVTControlCharacters(viewer.render(20).join("\n"));
  assert.match(tail, /needle\s+tail/);
  assert.doesNotMatch(tail, /head needle|No match/);
  viewer.handleInput("p");
  assert.match(stripVTControlCharacters(viewer.render(20).join("\n")), /head needle/);
});

test("Search crosses syntax-highlight colors without escape false hits", async t => {
  const { viewer } = await setup(t, "code.ts", "const fileName = computeName(file);\n");
  await screen(viewer, value => value.includes("computeName"));
  viewer.render(20); // narrow layout before querying
  viewer.handleInput("/");
  type(viewer, "const filename"); // spans differently-colored tokens
  assert.match(stripVTControlCharacters(viewer.render(120)[0]), /match 1/);
  assert.match(stripVTControlCharacters(viewer.render(20).join("\n")), /const/);
  viewer.handleInput("/");
  for (let i = 0; i < 16; i++) viewer.handleInput("\x7f");
  type(viewer, "m ="); // only exists inside highlighter escape sequences
  assert.match(stripVTControlCharacters(viewer.render(120).join("\n")), /No match: m =/);
});

test("Markdown wrap boundaries distinguish spaces from mid-word breaks", async t => {
  const { viewer } = await setup(t, "hello.md", "hello world\n\nsupercalifragilisticexpialidocious tail\n");
  await screen(viewer, value => value.includes("hello"), 5);
  viewer.handleInput("/"); type(viewer, "hello world");
  const greeting = stripVTControlCharacters(viewer.render(5).join("\n"));
  assert.match(greeting, /hello\nworld/);
  assert.match(stripVTControlCharacters(viewer.render(120)[0]), /match 1/);
  viewer.render(5);
  viewer.handleInput("/"); viewer.handleInput("\x15"); type(viewer, "helloworld");
  assert.match(stripVTControlCharacters(viewer.render(120).at(-1)!), /No match: helloworld/);
  viewer.render(5);
  viewer.handleInput("/"); viewer.handleInput("\x15"); type(viewer, "supercalifragilisticexpialidocious");
  const body = viewer.render(5).slice(2, -2).map(stripVTControlCharacters).join("");
  assert.match(body, /supercalifragilisticexpialidocious/);
  assert.match(stripVTControlCharacters(viewer.render(120)[0]), /match \d/);
});

test("Long identifiers wrapped mid-word remain searchable with line numbers", async t => {
  const { viewer } = await setup(t, "ident.ts", "const supercalifragilisticexpialidocious = 1;\n");
  await screen(viewer, value => value.includes("supercalifragilistic"));
  viewer.handleInput("#");
  viewer.render(20);
  viewer.handleInput("/"); type(viewer, "supercalifragilisticexpialidocious");
  const frame = stripVTControlCharacters(viewer.render(20).join("\n"));
  assert.match(frame, /supercalifragili/);
  assert.match(frame, /us = 1;/);
  assert.doesNotMatch(frame, /No match/);
  assert.match(stripVTControlCharacters(viewer.render(120)[0]), /match 1/);
});

test("Raw keyboard input inserts international characters in search and filter", async t => {
  const { viewer, dir } = await setup(t, "ru.txt", "финал\n");
  await writeFile(join(dir, "файл.txt"), "второй");
  await screen(viewer, value => value.includes("финал"));
  viewer.handleInput("/");
  viewer.handleInput("\u001b[1092::97;1u"); // Cyrillic ф carrying a Latin base-layout key
  const status = stripVTControlCharacters(viewer.render(72).join("\n")).split("\n").at(-1) ?? "";
  assert.match(status, /search:.*ф/);
  assert.doesNotMatch(status, /search:.*\ba\b/); // base-layout 'a' must not leak into the query
  type(viewer, "инал");
  assert.match(stripVTControlCharacters(viewer.render(120)[0]), /match 1/);
  viewer.handleInput("o");
  await screen(viewer, value => value.includes("файл.txt"));
  viewer.handleInput("/");
  viewer.handleInput("\u001b[1092::97;1u");
  type(viewer, "айл");
  const filterTitle = stripVTControlCharacters(viewer.render(120)[0]);
  assert.match(filterTitle, /filter: файл/);
});

test("Help takes precedence over the hidden picker for keyboard scrolling and slash", async t => {
  const { viewer, dir } = await setup(t);
  await writeFile(join(dir, "solo.txt"), "content");
  viewer.handleInput("r");
  await screen(viewer, value => value.includes("solo.txt"));
  viewer.handleInput("?");
  assert.match(await screen(viewer, value => value.includes("omp-view — local previews")), /omp-view · 1\//);
  viewer.handleInput("\x1b[B"); viewer.handleInput("\x1b[B"); viewer.handleInput("\x1b[B");
  assert.match(stripVTControlCharacters(viewer.render(72).join("\n")), /omp-view · 4\//);
  viewer.handleInput("/");
  assert.match(stripVTControlCharacters(viewer.render(72).join("\n")).split("\n").at(-1) ?? "", /^search: /);
  type(viewer, "Quick Open");
  assert.match(stripVTControlCharacters(viewer.render(72).join("\n")), /· match \d/);
  viewer.handleInput("b");
  const picker = await screen(viewer, value => value.includes("solo.txt"));
  assert.match(picker, /^> \S+ +solo\.txt/m); // hidden selection never moved
  assert.ok(!picker.includes("· filter:"), "filter must stay empty while searching help");
});

test("A reload keeps the view, the current match and its place while the file grows above it", async t => {
  const lines = Array.from({ length: 60 }, (_, i) => i % 10 === 5 ? `needle ${i}` : `line ${i}`);
  const { viewer, path } = await setup(t, "log.txt", lines.join("\n"));
  await screen(viewer, value => value.includes("line 0"));
  viewer.handleInput("/"); type(viewer, "needle");
  viewer.handleInput("n"); viewer.handleInput("n");
  assert.match(await screen(viewer, value => value.includes("[3/6]")), /needle 25/);
  await writeFile(path, ["needle new", "line new", ...lines].join("\n"));
  viewer.handleInput("r");
  assert.match(stripVTControlCharacters(viewer.render(72).join("\n")), /\[3\/6\][\s\S]*needle 25/, "no loading screen in between");
  const reloaded = await screen(viewer, value => value.includes("/7]"), 160);
  assert.match(reloaded, /^\[4\/7\].*28\/62/, "the same text stays current and on the same row");
  viewer.handleInput("n");
  await screen(viewer, value => value.startsWith("[5/7]") && value.includes("needle 35"));
});

test("Opening at a line shows and marks it, also in Markdown and past the end", async t => {
  const body = Array.from({ length: 80 }, (_, i) => `row ${i + 1}`).join("\n");
  const marked = (viewer: PreviewViewer): string => stripVTControlCharacters(viewer.render(72).find(line => line.includes("\x1b[7m")) ?? "").trim();
  const text = await setup(t, "code.txt", body, { line: 42 });
  await screen(text.viewer, value => value.includes("row 42"));
  assert.equal(marked(text.viewer), "row 42");
  text.viewer.handleInput("j");
  assert.equal(marked(text.viewer), "", "the mark is a cue, not a mode");
  const markdown = await setup(t, "note.md", `# Title\n\n${body}`, { line: 30 });
  await screen(markdown.viewer, value => value.includes("· source"), 160);
  assert.equal(marked(markdown.viewer), "row 28");
  const short = await setup(t, "short.txt", "one\ntwo", { line: 99 });
  await screen(short.viewer, value => value.includes("Only 2 lines"));
  assert.equal(marked(short.viewer), "two");
});

test("Selected source lines become a reference that opens at the same place", async t => {
  const inserted: string[] = [];
  const { viewer, dir } = await setup(t, "my notes.md", `# Title\n\n${Array.from({ length: 30 }, (_, i) => `- item ${i}`).join("\n")}\n`, { onInsert: text => inserted.push(text) });
  await screen(viewer, value => value.includes("item 0"));
  viewer.handleInput("v");
  await screen(viewer, value => value.includes("lines 1–1") && value.includes("# Title"));
  viewer.handleInput("j"); viewer.handleInput("j");
  viewer.handleInput("\x1b[B");
  viewer.handleInput("y");
  assert.deepEqual(inserted, ['"my notes.md":1-4 ']);
  assert.deepEqual(resolveTarget(inserted[0].trim(), dir), { path: join(dir, "my notes.md"), line: 1 });
  viewer.handleInput("v"); viewer.handleInput("\x1b[F");
  await screen(viewer, value => value.includes("–32"), 72);
  viewer.handleInput("\x1b");
  viewer.handleInput("y");
  assert.equal(inserted.at(-1), '"my notes.md" ', "without a selection the file itself is referenced");
});

test("Changes: a directory lists them, files show their patch, deleted files stay readable", async t => {
  const { viewer, dir, closes } = await setup(t);
  const git = (...args: string[]): string => execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@t", ...args], { cwd: dir, encoding: "utf8" });
  git("init", "-qb", "main");
  await writeFile(join(dir, "kept.txt"), "same\n"); await writeFile(join(dir, "edit.txt"), "old line\n"); await writeFile(join(dir, "gone.txt"), "farewell\n");
  git("add", "."); git("commit", "-qm", "base");
  await writeFile(join(dir, "edit.txt"), "new line\n"); await rm(join(dir, "gone.txt")); await writeFile(join(dir, "fresh.txt"), "hello\n");
  viewer.handleInput("r");
  await screen(viewer, value => value.includes("kept.txt"));
  viewer.handleInput("c");
  const list = await screen(viewer, value => value.includes("changes against HEAD"));
  assert.match(list, /M edit\.txt/); assert.match(list, /D gone\.txt/); assert.match(list, /\? fresh\.txt/); assert.doesNotMatch(list, /kept\.txt/);
  viewer.handleInput("D");
  assert.doesNotMatch(stripVTControlCharacters(viewer.render(100).join("\n")), /permanently/, "the change list never deletes files");
  viewer.handleInput("\r");
  await screen(viewer, value => value.includes("-old line") && value.includes("+new line"));
  viewer.handleInput("c");
  const file = await screen(viewer, value => !value.includes("-old line"));
  assert.match(file, /new line/);
  viewer.handleInput("q");
  await screen(viewer, value => /^> \S+ +M edit\.txt/m.test(value));
  viewer.handleInput("\x1b[F"); viewer.handleInput("\r");
  await screen(viewer, value => value.includes("-farewell"));
  viewer.handleInput("q");
  await screen(viewer, value => /^> \S+ +D gone\.txt/m.test(value));
  viewer.handleInput("q");
  await screen(viewer, value => value.includes("kept.txt"));
  assert.equal(closes(), 0);
});

test("Changes outside a repository explain themselves and keep the filtered listing", async t => {
  const { viewer, dir } = await setup(t);
  await writeFile(join(dir, "plain.txt"), "x"); await writeFile(join(dir, "other.txt"), "x");
  viewer.handleInput("r");
  await screen(viewer, value => value.includes("plain.txt"));
  viewer.handleInput("/"); type(viewer, "plain");
  viewer.handleInput("c");
  const list = await screen(viewer, value => value.includes("Not inside"));
  assert.match(list, /plain\.txt/); assert.doesNotMatch(list, /other\.txt/);
});

test("Changes survive an early refresh, an undecodable file and a selection started meanwhile", async t => {
  const inserted: string[] = [];
  const { viewer, dir } = await setup(t, undefined, undefined, { onInsert: text => inserted.push(text) });
  const git = (...args: string[]): string => execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@t", ...args], { cwd: dir, encoding: "utf8" });
  git("init", "-qb", "main");
  await mkdir(join(dir, "sub"));
  await writeFile(join(dir, "gone.txt"), "farewell\n"); await writeFile(join(dir, "sub", "code.txt"), "one\ntwo\n");
  git("add", "."); git("commit", "-qm", "base");
  await rm(join(dir, "gone.txt")); await writeFile(join(dir, "broken.pdf"), "not a pdf\n"); await writeFile(join(dir, "sub", "code.txt"), "one\n2\n");
  viewer.handleInput("r");
  await screen(viewer, value => value.includes("broken.pdf"));
  viewer.handleInput("c");
  await screen(viewer, value => value.includes("changes against HEAD"));
  viewer.handleInput("\r");
  const broken = await screen(viewer, value => value.includes("+not a pdf"));
  assert.doesNotMatch(broken, /c: file/, "there is no file view to switch to");
  viewer.handleInput("q");
  await screen(viewer, value => /^> \S+ +\? broken\.pdf/m.test(value));
  viewer.handleInput("j"); viewer.handleInput("\r"); viewer.handleInput("r");
  await screen(viewer, value => value.includes("-farewell"));
  viewer.handleInput("q");
  await screen(viewer, value => /^> \S+ +D gone\.txt/m.test(value));
  viewer.handleInput("j"); viewer.handleInput("\r");
  await screen(viewer, value => value.includes("-two"));
  viewer.handleInput("c");
  await screen(viewer, value => !value.includes("-two"));
  viewer.handleInput("c"); viewer.handleInput("v");
  await delay(300);
  assert.doesNotMatch(stripVTControlCharacters(viewer.render(72).join("\n")), /-two/, "selecting cancels the pending changes");
  viewer.handleInput("j"); viewer.handleInput("y");
  assert.deepEqual(inserted, ["sub/code.txt:1-2 "]);
  viewer.handleInput("o");
  await screen(viewer, value => /^> \S+ +code\.txt/m.test(value));
});

test("A selection follows the file through reloads and new widths", async t => {
  const inserted: string[] = [];
  const { viewer, path } = await setup(t, "wide.txt", Array.from({ length: 40 }, (_, i) => `${i + 1} ${"word ".repeat(12)}`).join("\n"), { line: 20, onInsert: text => inserted.push(text) });
  await screen(viewer, value => value.includes("20 word"));
  assert.match(stripVTControlCharacters(viewer.render(24).join("\n")), /20 word/, "the requested line stays visible when it moves");
  viewer.render(72);
  viewer.handleInput("v"); viewer.handleInput("\x1b[F");
  assert.match(stripVTControlCharacters(viewer.render(24).join("\n")), /40 word/);
  await writeFile(path, "one\ntwo\n");
  viewer.handleInput("r");
  await screen(viewer, value => value.includes("two"));
  await screen(viewer, value => value.includes("lines 2–2"));
  await writeFile(path, Buffer.from([0, 1, 2, 255]));
  await screen(viewer, value => value.includes("00 01 02 ff"));
  viewer.handleInput("j"); viewer.handleInput("y");
  assert.deepEqual(inserted, ["wide.txt "], "binary data has no lines to reference");
});

test("A reload keeps the same occurrence within a wrapped line", async t => {
  const long = `needle ${"x".repeat(90)} needle tail`;
  const { viewer, path } = await setup(t, "wrap.txt", long);
  await screen(viewer, value => value.includes("needle tail"));
  viewer.handleInput("/"); type(viewer, "needle"); viewer.handleInput("n");
  await screen(viewer, value => value.startsWith("[2/2]"), 100);
  await writeFile(path, `a\nb\n${long}`);
  viewer.handleInput("r");
  await screen(viewer, value => value.startsWith("[2/2]") && value.includes("a\nb\nneedle"), 100);
});

test("Large files say what is shown and gain colours without losing search or numbers", async t => {
  const source = Array.from({ length: 60_000 }, (_, i) => `const value${i} = "text ${i}"; // note`).join("\n");
  const { viewer } = await setup(t, "big.ts", source);
  await screen(viewer, value => /first 2\.0MB of 2\.\dMB/.test(value), 100);
  viewer.handleInput("#");
  viewer.handleInput("/"); type(viewer, "value40 =");
  let frame: string[] = [];
  for (let i = 0; i < 150; i++) {
    frame = viewer.render(100);
    if (frame.some(line => line.includes("text 41") && (line.match(/\x1b\[38/g)?.length ?? 0) > 2)) break;
    await delay(20);
  }
  const row = frame.find(line => line.includes("text 41"))!;
  assert.ok((row.match(/\x1b\[38/g)?.length ?? 0) > 2, "syntax colours arrive after the first paint");
  assert.match(stripVTControlCharacters(row), /^ *42 │ const value41 = "text 41"; \/\/ note/);
  assert.match(stripVTControlCharacters(frame[0]), /^\[1\/1\]/);
});

test("Paging through twenty images shows each one from a single image worker", { timeout: 60_000, skip: process.platform === "win32" }, async t => {
  const { viewer, dir } = await setup(t, undefined, undefined, { images: true });
  const starts = join(dir, "starts.log"), wrapper = join(dir, "node.sh");
  await writeFile(wrapper, `#!/bin/sh\necho start >> "${starts}"\nexec "${process.env.PI_VIEW_NODE ?? "node"}" "$@"\n`, { mode: 0o755 });
  const previous = process.env.PI_VIEW_NODE;
  stopImageWorker();
  process.env.PI_VIEW_NODE = wrapper;
  t.after(() => { stopImageWorker(); if (previous === undefined) delete process.env.PI_VIEW_NODE; else process.env.PI_VIEW_NODE = previous; });
  await Promise.all(Array.from({ length: 20 }, async (_, i) => writeFile(join(dir, `p${String(i).padStart(2, "0")}.png`), await rasterPng(60, 40, `rgb(${i * 12},80,80)`))));
  viewer.handleInput("r");
  await screen(viewer, text => text.includes("p05.png"));
  viewer.handleInput("/"); type(viewer, ".png"); viewer.handleInput("\r");
  await galleryFrame(viewer, "p00.png", [0, 80, 80]);
  // Bursts abort decodes in flight; pauses let prefetching start and be interrupted.
  for (let i = 1; i < 20; i++) {
    viewer.handleInput("]"); rawRender(viewer);
    if (i % 5 === 0) await galleryFrame(viewer, `p${String(i).padStart(2, "0")}.png`, [i * 12, 80, 80]);
  }
  await galleryFrame(viewer, "p19.png", [228, 80, 80]);
  assert.equal((await readFile(starts, "utf8")).trim(), "start");
});

test("Editing and retargeting a watched alias reloads its destination", async t => {
  const { viewer, dir, path } = await setup(t, "alias.txt", "placeholder");
  await rm(path);
  await mkdir(join(dir, "target"));
  const real = join(dir, "target", "real.txt");
  await writeFile(real, "target version");
  await symlink(real, path);
  viewer.handleInput("r");
  await screen(viewer, value => value.includes("target version"));
  await writeFile(real, "edited target"); // target lives in a separate directory
  await screen(viewer, value => value.includes("edited target"));
  const next = join(dir, "target", "next.txt");
  await writeFile(next, "replaced target");
  await rename(next, real); // atomic replacement of the target
  await screen(viewer, value => value.includes("replaced target"));
  const second = join(dir, "target", "second.txt");
  await writeFile(second, "second destination");
  await rm(path);
  await symlink(second, path); // retarget the alias
  await screen(viewer, value => value.includes("second destination"));
});


test("A reloaded image that no longer decodes gives way to its error", { timeout: 30_000 }, async t => {
  const { viewer, dir } = await setup(t, "note.md", "# Title\n\n![pic](a.png)\n", { images: true });
  const image = join(dir, "a.png");
  await writeFile(image, await sharp({ create: { width: 40, height: 40, channels: 3, background: "red" } }).png().toBuffer());
  viewer.handleInput("r");
  await rawScreen(viewer, rendered => frameIds(rendered).length === 1);
  await writeFile(image, "broken");
  viewer.handleInput("r");
  await rawScreen(viewer, rendered => frameIds(rendered).length === 0 && /unsupported|invalid|corrupt/i.test(stripVTControlCharacters(rendered)));
});

test("Search after Markdown images jumps to the actual later block", async t => {
  const source = `${Array.from({ length: 40 }, (_, i) => `before ${i}\n\n`).join("")}![image](missing.png)\n\nneedle destination\n\n${"after\n\n".repeat(20)}`;
  const { viewer } = await setup(t, "blocks.md", source);
  await screen(viewer, value => value.includes("before 0"));
  viewer.handleInput("/"); type(viewer, "needle");
  const frame = stripVTControlCharacters(viewer.render(72).join("\n"));
  assert.match(frame, /needle destination/);
  assert.doesNotMatch(frame, /before 0|No match/);
});

test("Case-insensitive search keeps original offsets after Unicode case expansion", async t => {
  const { viewer } = await setup(t, "unicode.txt", `${"İ".repeat(300)}Needle\n${"after\n".repeat(30)}`);
  await screen(viewer, value => value.includes("İ"), 20);
  viewer.handleInput("/"); type(viewer, "needle");
  const frame = stripVTControlCharacters(viewer.render(20).join("\n"));
  assert.match(frame, /Needle/);
  assert.doesNotMatch(frame, /No match/);
});

test("Markdown formatting joins inline words but preserves hard text boundaries", async t => {
  const source = "**supercalifrag**ilisticexpialidocious\n\nhello  \nworld\n\n- left\n- right\n\n```\ncode\nline\n```\n";
  const { viewer } = await setup(t, "boundaries.md", source);
  await screen(viewer, value => value.includes("super"), 5);
  viewer.handleInput("/"); type(viewer, "supercalifragilisticexpialidocious");
  const body = viewer.render(5).slice(2, -2).map(stripVTControlCharacters).join("");
  assert.match(body, /supercalifragilisticexpialidocious/);
  assert.match(stripVTControlCharacters(viewer.render(120)[0]), /match 1/);
  for (const query of ["hello world", "left right", "code line"]) {
    viewer.render(20);
    viewer.handleInput("/"); viewer.handleInput("\x15"); type(viewer, query);
    assert.match(stripVTControlCharacters(viewer.render(120).at(-1)!), /^No match:/);
  }
});


function rawRender(viewer: PreviewViewer, width = 160): string {
  return viewer.render(width).join("\n");
}

async function rawScreen(viewer: PreviewViewer, predicate: (rendered: string) => boolean, width = 160): Promise<string> {
  let rendered = "";
  for (let attempt = 0; attempt < 200; attempt++) {
    rendered = rawRender(viewer, width);
    if (predicate(rendered)) return rendered;
    await delay(20);
  }
  assert.fail(`Viewer never reached expected raw output:\n${stripVTControlCharacters(rendered)}`);
}

// Placement ids identify the separately transmitted terminal images.
function frameIds(rendered: string): number[] {
  return [...new Set([...rendered.matchAll(/\x1b_Ga=p,[^;]*?i=(\d+)[^;]*?\x1b\\/g)].map(match => Number(match[1])))];
}

function framePng(rendered: string): Buffer {
  const data = frameIds(rendered).map(id => transmissions.get(id) ?? "").join("");
  return Buffer.from([...data.matchAll(/\x1b_G[^;]*;([A-Za-z0-9+/=]+)(?=\x1b)/g)].map(match => match[1]).join(""), "base64");
}

async function framePixels(rendered: string): Promise<Buffer> {
  return sharp(framePng(rendered)).ensureAlpha().raw().toBuffer();
}

function deletedIds(writes: string[]): number[] {
  return [...writes.join("").matchAll(/\x1b_G([^;]*?)\x1b\\/g)]
    .map(([, header]) => header.split(","))
    .filter(fields => fields.includes("d=I"))
    .map(fields => Number(fields.find(field => field.startsWith("i="))?.slice(2)))
    .filter(id => Number.isInteger(id));
}

function rasterPng(width: number, height: number, color: string): Promise<Buffer> {
  return sharp({ create: { width, height, channels: 3, background: color } }).png().toBuffer();
}

async function galleryFrame(viewer: PreviewViewer, name: string, rgb: number[]): Promise<string> {
  let rendered = "";
  for (let attempt = 0; attempt < 200; attempt++) {
    rendered = rawRender(viewer);
    const title = stripVTControlCharacters(rendered).split("\n")[0];
    if (title.includes(name) && frameIds(rendered).length === 1 && !rendered.includes("— loading")) {
      const png = framePng(rendered);
      const metadata = await sharp(png).metadata();
      assert.ok(metadata.width && metadata.height);
      const pixel = await sharp(png).extract({
        left: Math.floor(metadata.width / 2), top: Math.floor(metadata.height / 2), width: 1, height: 1,
      }).ensureAlpha().raw().toBuffer();
      if (pixel[0] === rgb[0] && pixel[1] === rgb[1] && pixel[2] === rgb[2] && pixel[3] === 255) return rendered;
    }
    await delay(20);
  }
  assert.fail(`Viewer never displayed ${name} with the expected image pixels:\n${stripVTControlCharacters(rendered)}`);
}

test("Directory image gallery follows the filtered order, wraps, and restores the last selection", { timeout: 30_000 }, async t => {
  const { viewer, dir, closes } = await setup(t, undefined, undefined, { images: true });
  const red = [255, 0, 0], green = [0, 255, 0], blue = [0, 0, 255];
  await writeFile(join(dir, "set-01.png"), await rasterPng(60, 40, "#ff0000"));
  await writeFile(join(dir, "set-02.PNG"), await rasterPng(60, 40, "#00ff00"));
  await writeFile(join(dir, "set-03.png"), await rasterPng(60, 40, "#0000ff"));
  await writeFile(join(dir, "set-04.txt"), "not an image");
  await writeFile(join(dir, "hidden.png"), await rasterPng(60, 40, "#ffffff"));
  await mkdir(join(dir, "set-folder.png"));
  await writeFile(join(dir, "set-folder.png", "set-nested.png"), await rasterPng(60, 40, "#ffffff"));
  viewer.handleInput("r");
  await screen(viewer, text => text.includes("set-04.txt"));
  viewer.handleInput("/"); type(viewer, "set-");
  await screen(viewer, text => text.includes("filter: set-") && /^> \S+ +set-folder\.png\//m.test(text), 160);
  viewer.handleInput("j"); viewer.handleInput("j");
  assert.match(stripVTControlCharacters(rawRender(viewer)), /^> \S+ +set-02\.PNG/m);
  viewer.handleInput("\r");
  await galleryFrame(viewer, "set-02.PNG", green);

  viewer.handleInput("]");
  await galleryFrame(viewer, "set-03.png", blue);
  viewer.handleInput("]");
  await galleryFrame(viewer, "set-01.png", red);
  viewer.handleInput("[");
  await galleryFrame(viewer, "set-03.png", blue);
  viewer.handleInput("\x1b[5~"); // Page Up
  await galleryFrame(viewer, "set-02.PNG", green);
  viewer.handleInput("\x1b[6~"); // Page Down
  await galleryFrame(viewer, "set-03.png", blue);

  // Neither pending loads nor the preceding displayed frame may win this burst.
  viewer.handleInput("]"); viewer.handleInput("]");
  await galleryFrame(viewer, "set-02.PNG", green);
  viewer.handleInput("\x1b[D"); viewer.handleInput("\x1b[C");
  viewer.handleInput("h"); viewer.handleInput("j"); viewer.handleInput("k"); viewer.handleInput("l");
  await galleryFrame(viewer, "set-02.PNG", green);
  viewer.handleInput("q");
  await screen(viewer, text => text.includes("filter: set-") && /^> \S+ +set-02\.PNG/m.test(text) && !text.includes("hidden.png"), 160);
  assert.equal(closes(), 0);

  viewer.handleInput("\r");
  await galleryFrame(viewer, "set-02.PNG", green);
  viewer.handleInput("]");
  await galleryFrame(viewer, "set-03.png", blue);
  viewer.handleInput("\x1b");
  await screen(viewer, text => text.includes("filter: set-") && /^> \S+ +set-03\.png/m.test(text) && !text.includes("hidden.png"), 160);
  assert.equal(closes(), 0);
});

test("A directly opened image does not acquire a sibling gallery", { timeout: 30_000 }, async t => {
  const { viewer, dir, closes } = await setup(t, "direct.png", await rasterPng(60, 40, "#ff0000"), { images: true });
  await writeFile(join(dir, "sibling.png"), await rasterPng(60, 40, "#0000ff"));
  const original = await galleryFrame(viewer, "direct.png", [255, 0, 0]);
  for (const key of ["]", "[", "\x1b[6~", "\x1b[5~"]) {
    viewer.handleInput(key);
    await delay(100);
    const stillDirect = await galleryFrame(viewer, "direct.png", [255, 0, 0]);
    assert.deepEqual(frameIds(stillDirect), frameIds(original));
  }
  viewer.handleInput("q");
  assert.equal(closes(), 1);
});

function multiPagePdf(labels: string[]): Buffer {
  const colors = ["0.9 0.25 0.2", "0.2 0.7 0.3", "0.25 0.4 0.9"];
  const streams = labels.map((label, index) => `${colors[index % colors.length]} rg 0 0 200 100 re f 0 0 0 rg BT /F1 18 Tf 20 70 Td (${label} page) Tj ET`);
  const fontObject = 3 + labels.length * 2;
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    `<< /Type /Pages /Kids [${labels.map((_, index) => `${3 + index} 0 R`).join(" ")}] /Count ${labels.length} >>`,
    ...labels.map((_, index) => `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 200 100] /Resources << /Font << /F1 ${fontObject} 0 R >> >> /Contents ${3 + labels.length + index} 0 R >>`),
    ...streams.map(stream => `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`),
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
  ];
  let pdf = "%PDF-1.4\n";
  const offsets = [0];
  for (const [index, object] of objects.entries()) {
    offsets.push(Buffer.byteLength(pdf));
    pdf += `${index + 1} 0 obj\n${object}\nendobj\n`;
  }
  const xref = Buffer.byteLength(pdf);
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (const offset of offsets.slice(1)) pdf += `${String(offset).padStart(10, "0")} 00000 n \n`;
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  return Buffer.from(pdf);
}

test("Remote image approval loads the image and restores the normal footer", async t => {
  const png = await rasterPng(40, 20, "green");
  let requests = 0;
  const server = createServer((_request, response) => {
    requests++;
    response.writeHead(200, { "Content-Type": "image/png" });
    response.end(png);
  });
  t.after(() => new Promise<void>((resolve, reject) => {
    server.close(error => error && (error as NodeJS.ErrnoException).code !== "ERR_SERVER_NOT_RUNNING" ? reject(error) : resolve());
    server.closeAllConnections();
  }));
  await new Promise<void>((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolve);
  });
  const address = server.address();
  assert.ok(address && typeof address !== "string");
  const url = `http://127.0.0.1:${address.port}/image.png`;
  const { viewer } = await setup(t, "gallery.md", `# Gallery\n\n![Remote](${url})\n`, { images: true });
  const initial = await rawScreen(viewer, rendered => stripVTControlCharacters(rendered).includes("Gallery"));
  const normalFooter = stripVTControlCharacters(initial).split("\n").at(-1);
  await screen(viewer, value => value.includes("not fetched"), 160);
  assert.equal(requests, 0, "opening the preview must not fetch remote images");

  viewer.handleInput("f");
  rawRender(viewer);
  viewer.handleInput("n");
  rawRender(viewer);
  assert.equal(requests, 0, "declining consent must not start a request");
  viewer.handleInput("f");
  rawRender(viewer);
  viewer.handleInput("y");
  const loaded = await rawScreen(viewer, rendered => frameIds(rendered).length === 1);
  assert.equal(requests, 1, "approval downloads the image once");
  assert.equal(stripVTControlCharacters(loaded).split("\n").at(-1), normalFooter,
    "successful loading must not leave the earlier refusal in the footer");
});

test("Inline badges retain native pixels and take only their measured space", async t => {
  const { dir, viewer } = await setup(t, "badge.md", "# Gallery\n\n![Badge](badge.png)\n\nAfter image\n", { images: true });
  await writeFile(join(dir, "badge.png"), await rasterPng(78, 20, "green"));
  const loaded = await rawScreen(viewer, rendered => frameIds(rendered).length === 1);
  const png = framePng(loaded);
  const metadata = await sharp(png).metadata();
  assert.equal(metadata.width, 80, "the badge occupies only its terminal columns");
  assert.equal(metadata.height, 20, "the badge occupies one terminal row");
  const content = await sharp(png).trim({ background: "#00000000" }).toBuffer({ resolveWithObject: true });
  assert.equal(content.info.width, 78);
  assert.equal(content.info.height, 20);
  assert.match(stripVTControlCharacters(loaded), /After image/, "following text remains in the viewport");

  const previousId = frameIds(loaded)[0];
  const narrowed = await rawScreen(viewer, rendered => frameIds(rendered).length === 1 && frameIds(rendered)[0] !== previousId, 8);
  const narrowedContent = await sharp(framePng(narrowed)).trim({ background: "#00000000" }).toBuffer({ resolveWithObject: true });
  assert.equal(narrowedContent.info.width, 60, "oversized images shrink to the available width");
  assert.equal(narrowedContent.info.height, 15, "shrinking preserves the aspect ratio");
});

test("Inline image heights survive decoded-image eviction and viewport resize", async t => {
  const images = Array.from({ length: 5 }, (_, index) => `![Image](image${index}.png)`).join("\n\n");
  const { dir, viewer, terminal } = await setup(t, "gallery.md", `# Gallery\n\n${images}\n\nAfter images\n`, { images: true });
  terminal.rows = 40;
  const png = await rasterPng(30, 60, "blue");
  await Promise.all(Array.from({ length: 5 }, (_, index) => writeFile(join(dir, `image${index}.png`), png)));
  const loaded = await rawScreen(viewer, rendered => frameIds(rendered).length === 5);
  const afterRow = (rendered: string) => stripVTControlCharacters(rendered).split("\n").findIndex(line => line.includes("After images"));
  const originalRow = afterRow(loaded);
  assert.ok(originalRow >= 0, "all five images and following text fit");
  assert.equal(afterRow(rawRender(viewer, 150)), originalRow, "evicted pixel buffers must not collapse document layout");
  const resized = await rawScreen(viewer, rendered => frameIds(rendered).length === 5, 150);
  assert.equal(afterRow(resized), originalRow);
});

test("Plus, minus and reset zoom a raster", { timeout: 30_000 }, async t => {
  const { viewer, writes } = await setup(t, "photo.png", await rasterPng(60, 40, "red"), { images: true });
  const initial = await rawScreen(viewer, rendered => frameIds(rendered).length > 0);
  const shownId = frameIds(initial)[0];
  assert.equal(new Set(frameIds(initial)).size, 1);
  assert.match(stripVTControlCharacters(initial), /×1\.00/);
  assert.match(stripVTControlCharacters(initial), /arrows: pan/);
  assert.doesNotMatch(initial, /— loading/);


  viewer.handleInput("+");
  assert.match(stripVTControlCharacters(rawRender(viewer)), /×1\.20/);
  assert.deepEqual(frameIds(rawRender(viewer)), [shownId]); // old pixels stay until replacement
  const zoomed = await rawScreen(viewer, rendered => frameIds(rendered).length > 0 && !frameIds(rendered).includes(shownId));
  const zoomedId = frameIds(zoomed)[0];
  assert.doesNotMatch(zoomed, /— loading/);

  viewer.handleInput("-");
  assert.match(stripVTControlCharacters(rawRender(viewer)), /×1\.00/);
  assert.deepEqual(frameIds(rawRender(viewer)), [zoomedId]);
  viewer.handleInput("0");
  const reset = await rawScreen(viewer, rendered => frameIds(rendered).length > 0 && !frameIds(rendered).includes(zoomedId));
  assert.equal(frameIds(reset).length, 1);
  assert.doesNotMatch(reset, /— loading/);
  assert.deepEqual(deletedIds(writes), [shownId, zoomedId]); // each retired frame is deleted exactly once
});

test("Burst zoom and pan converge without dropping the displayed frame", { timeout: 30_000 }, async t => {
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="60" height="40"><rect width="60" height="40" fill="blue"/><rect y="20" width="60" height="20" fill="red"/></svg>';
  const { viewer, writes } = await setup(t, "strip.svg", svg, { images: true });
  const initial = await rawScreen(viewer, rendered => frameIds(rendered).length > 0);
  const shownId = frameIds(initial)[0];
  viewer.handleInput("+");
  assert.deepEqual(frameIds(rawRender(viewer)), [shownId]);
  viewer.handleInput("\x1b[B");
  const pending = rawRender(viewer);
  assert.deepEqual(frameIds(pending), [shownId]);
  assert.doesNotMatch(pending, /— loading/);
  assert.deepEqual(deletedIds(writes), []);

  // A burst must reach the same pixels as individually completed inputs,
  // regardless of how many intermediate transforms were coalesced.
  const { viewer: sequential } = await setup(t, "strip.svg", svg, { images: true });
  let prior = frameIds(await rawScreen(sequential, rendered => frameIds(rendered).length > 0))[0];
  sequential.handleInput("+");
  const zoomed = await rawScreen(sequential, rendered => frameIds(rendered).length > 0 && !frameIds(rendered).includes(prior));
  prior = frameIds(zoomed)[0];
  sequential.handleInput("\x1b[B");
  const panned = await rawScreen(sequential, rendered => frameIds(rendered).length > 0 && !frameIds(rendered).includes(prior));
  const expected = await framePixels(panned);
  assert.notDeepEqual(expected, await framePixels(zoomed));
  let final = "";
  for (let i = 0; i < 200; i++) {
    final = rawRender(viewer);
    assert.doesNotMatch(final, /— loading/);
    if ((await framePixels(final)).equals(expected)) break;
    await delay(20);
  }
  assert.deepEqual(await framePixels(final), expected);
  const retired = deletedIds(writes);
  assert.ok(retired.includes(shownId));
  assert.equal(new Set(retired).size, retired.length);
  assert.ok(!retired.includes(frameIds(final)[0]));
});

test("Plus zooms a focused Markdown image", { timeout: 30_000 }, async t => {
  const { dir, viewer, writes } = await setup(t, "doc.md", "# Doc\n\n![pic](pic.png)\n\nTail text.\n", { images: true });
  await writeFile(join(dir, "pic.png"), await rasterPng(50, 30, "green"));
  await rawScreen(viewer, rendered => frameIds(rendered).length > 0); // embedded fit frame
  viewer.handleInput("i");
  const focused = await rawScreen(viewer, rendered => /×1\.00/.test(stripVTControlCharacters(rendered)) && frameIds(rendered).length > 0);
  const focusedId = frameIds(focused)[0];

  viewer.handleInput("+");
  assert.match(stripVTControlCharacters(rawRender(viewer)), /×1\.20/);
  const zoomed = await rawScreen(viewer, rendered => {
    const ids = frameIds(rendered);
    return ids.length === 1 && !ids.includes(focusedId) && deletedIds(writes).includes(focusedId);
  });
  assert.doesNotMatch(zoomed, /— loading/);
});

test("Keyboard pages and clamps a multi-page PDF while zoom and arrows keep working", { timeout: 120_000 }, async t => {
  const { viewer, writes } = await setup(t, "book.pdf", multiPagePdf(["Red", "Green", "Blue"]), { images: true });
  const page = (rendered: string): string => stripVTControlCharacters(rendered).match(/page \d\/3/)?.[0] ?? "";
  const first = await rawScreen(viewer, rendered => page(rendered) === "page 1/3" && frameIds(rendered).length > 0);
  const firstId = frameIds(first)[0];

  viewer.handleInput("]");
  assert.equal(page(rawRender(viewer)), "page 2/3");
  viewer.handleInput("+");
  assert.match(stripVTControlCharacters(rawRender(viewer)), /×1\.20/);
  viewer.handleInput("]");
  assert.equal(page(rawRender(viewer)), "page 3/3");
  assert.match(stripVTControlCharacters(rawRender(viewer)), /×1\.00/);
  viewer.handleInput("]");
  assert.equal(page(rawRender(viewer)), "page 3/3");
  viewer.handleInput("[");
  assert.equal(page(rawRender(viewer)), "page 2/3");
  const second = await rawScreen(viewer, rendered => page(rendered) === "page 2/3" && frameIds(rendered).length > 0 && !frameIds(rendered).includes(firstId));
  const secondId = frameIds(second)[0];
  assert.ok(deletedIds(writes).includes(firstId)); // the paged-away placement is released
  assert.ok(!deletedIds(writes).includes(secondId));

  viewer.handleInput("+");
  const zoomed = await rawScreen(viewer, rendered => frameIds(rendered).length > 0 && !frameIds(rendered).includes(secondId));
  const zoomId = frameIds(zoomed)[0];
  viewer.handleInput("\x1b[B");
  const panned = await rawScreen(viewer, rendered => frameIds(rendered).length > 0 && !frameIds(rendered).includes(zoomId));
  assert.doesNotMatch(panned, /— loading/);
  assert.notDeepEqual(await framePixels(panned), await framePixels(zoomed));
  viewer.handleInput("]");
  assert.equal(page(rawRender(viewer)), "page 3/3");
});
