import assert from "node:assert/strict";
import { test } from "node:test";
import { mkdtemp, mkdir, rm, writeFile } from "node:fs/promises";
import { homedir, tmpdir } from "node:os";
import { basename, join } from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import { currentTheme } from "@oh-my-pi/pi-tui/theme/runtime";
import { bold, italic, underline, strikethrough, inverse } from "@oh-my-pi/pi-tui/theme/theme";
import { stripVTControlCharacters as stripTerminalSequences } from "node:util";
import { visibleWidth, type UiHost } from "../src/tui.ts";
import { QuickOpen } from "../src/quick-open.ts";
import { LineInput } from "../src/line-input.ts";

const theme = Object.assign(currentTheme(), { bold, italic, underline, strikethrough, inverse });

async function fixture(t: { after(fn: () => void | Promise<void>): void }, count: number | string[] = 0) {
  const dir = await mkdtemp(join(tmpdir(), "pi-view-quick-"));
  const recent: string[] = [];
  const names = Array.isArray(count) ? count : Array.from({ length: count }, (_, i) => `recent-${String(i).padStart(2, "0")}.txt`);
  for (const name of names) {
    const path = join(dir, name);
    await writeFile(path, "content"); recent.unshift(path);
  }
  const result: (string | undefined)[] = [];
  const tui: UiHost = { size: () => ({ rows: 24, columns: 80 }), requestRender() {}, suspend: async run => run() };
  const quick = new QuickOpen(tui, theme, dir, Promise.resolve(recent), path => result.push(path));
  quick.focused = true;
  t.after(async () => { quick.dispose(); await rm(dir, { recursive: true, force: true }); });
  await delay(0);
  return { dir, quick, result };
}

function type(quick: QuickOpen, value: string): void {
  for (const character of value) quick.handleInput(character);
}

function screen(quick: QuickOpen): string {
  return stripTerminalSequences(quick.render(80).join("\n"));
}

async function selected(result: (string | undefined)[]): Promise<void> {
  for (let i = 0; i < 100 && !result.length; i++) await delay(10);
  assert.equal(result.length, 1);
}

test("Empty Quick Open shows newest twenty with a five-row scrolling viewport", async t => {
  const { dir, quick, result } = await fixture(t, 20);
  const initial = screen(quick);
  assert.match(initial, /recent-19/); assert.match(initial, /recent-15/);
  assert.doesNotMatch(initial, /recent-14/);
  assert.match(initial, /1\/20/);
  for (let i = 0; i < 5; i++) quick.handleInput("\x1b[B");
  assert.match(screen(quick), /recent-14/);
  assert.doesNotMatch(screen(quick), /recent-19/);
  quick.handleInput("\r"); await selected(result);
  assert.equal(result[0], join(dir, "recent-14.txt"));
});

test("Typing produces matching paths; Tab descends directories and arrows choose files", async t => {
  const { dir, quick, result } = await fixture(t);
  await mkdir(join(dir, "sub"));
  await writeFile(join(dir, "sub/file-1.png"), "fixture");
  await writeFile(join(dir, "sub/file-2.md"), "fixture");
  type(quick, "su"); quick.handleInput("\t");
  assert.match(screen(quick), /sub\/file-1\.png/);
  type(quick, "f");
  assert.match(screen(quick), /file-1.png/); assert.match(screen(quick), /file-2.md/);
  quick.handleInput("\x1b[B"); quick.handleInput("\x1b[B"); quick.handleInput("\r");
  await selected(result);
  assert.equal(result[0], join(dir, "sub/file-2.md"));
});

test("Quick Open matches mixed-case paths and opens the original spelling", async t => {
  const { dir, quick, result } = await fixture(t);
  await mkdir(join(dir, "My Docs"));
  const path = join(dir, "My Docs", "Résumé.MD");
  await writeFile(path, "fixture");
  await writeFile(join(dir, "My Docs", "other.txt"), "fixture");

  type(quick, "mY d");
  assert.match(screen(quick), /My Docs\//);
  quick.handleInput("\t");
  type(quick, "rÉ");
  assert.match(screen(quick), /Résumé\.MD/);
  assert.doesNotMatch(screen(quick), /other\.txt/);
  quick.handleInput("\x1b[B");
  quick.handleInput("\r");
  await selected(result);
  assert.deepEqual(result, [path]);
});

test("Enter opens typed relative and absolute paths, including spaces", async t => {
  for (const absolute of [false, true]) {
    const { dir, quick, result } = await fixture(t);
    const path = join(dir, "file with spaces.txt");
    await writeFile(path, "fixture");
    type(quick, absolute ? path : "file with spaces.txt");
    quick.handleInput("\r"); await selected(result);
    assert.equal(result[0], path);
  }
});

test("Home-relative input resolves through the same path completer", async t => {
  const { quick, result } = await fixture(t);
  const home = await mkdtemp(join(homedir(), ".pi-view-quick-"));
  t.after(() => rm(home, { recursive: true, force: true }));
  const path = join(home, "home.txt");
  await writeFile(path, "fixture");
  type(quick, `~/${basename(home)}/ho`); quick.handleInput("\t");
  quick.handleInput("\r"); await selected(result);
  assert.equal(result[0], path);
});

test("Escape clears typed input first and closes only when empty", async t => {
  const { quick, result } = await fixture(t, 2);
  type(quick, "does-not-exist");
  assert.match(screen(quick), /does-not-exist/);
  quick.handleInput("\x1b");
  assert.equal(result.length, 0);
  assert.doesNotMatch(screen(quick), /does-not-exist/);
  assert.match(screen(quick), /Recent files/);
  for (const width of [1, 8, 40]) for (const line of quick.render(width)) assert.ok(visibleWidth(line) <= width);
  quick.handleInput("\x1b");
  assert.deepEqual(result, [undefined]);
});

test("Tab on a recent flag-like or literal-tilde name preserves the selected file", async t => {
  for (const name of ["-note.txt", "~"]) {
    const { dir, quick, result } = await fixture(t, [name]);
    quick.handleInput("\t");
    quick.handleInput("\r");
    await selected(result);
    assert.deepEqual(result, [join(dir, name)]);
  }
});

test("Entering a quoted flag-like directory keeps subsequent completion inside it", async t => {
  const { dir, quick, result } = await fixture(t);
  await mkdir(join(dir, "-folder"));
  await writeFile(join(dir, "-folder", "child.txt"), "content");
  type(quick, '"-folder"');
  quick.handleInput("\r");
  for (let i = 0; i < 100 && !screen(quick).includes("child.txt"); i++) await delay(10);
  assert.match(screen(quick), /child\.txt/);
  quick.handleInput("\t"); quick.handleInput("\r");
  await selected(result);
  assert.deepEqual(result, [join(dir, "-folder", "child.txt")]);
});

test("Line input edits graphemes, paste and shell-style cursor commands", () => {
  const input = new LineInput();
  input.handleInput("\x1b[200~hello 界🙂\x1b[201~");
  input.handleInput("\x1b[D");
  input.handleInput("\x7f");
  assert.equal(input.getValue(), "hello 🙂");
  input.handleInput("\x01");
  input.handleInput("X");
  input.handleInput("\x05");
  input.handleInput("\x17");
  assert.equal(input.getValue(), "Xhello");
  input.handleInput("\x0b");
  input.handleInput("\x15");
  assert.equal(input.getValue(), "");
  input.handleInput("\x1b[200~a\nb\x1b[201~");
  assert.equal(input.getValue(), "a b");
  assert.match(input.render(4)[0], /\x1b\[7m/);
  let submitted = "";
  input.onSubmit = value => { submitted = value; };
  input.handleInput("\r");
  assert.equal(submitted, "a b");
});

test("Quick Open and line input take Emacs keys", async t => {
  const { dir, quick, result } = await fixture(t, 3);
  quick.handleInput("\x0e"); quick.handleInput("\x0e"); quick.handleInput("\x10"); // C-n C-n C-p
  quick.handleInput("\r"); await selected(result);
  assert.equal(result[0], join(dir, "recent-01.txt"));

  const input = new LineInput();
  input.setValue("foo-bar baz");
  input.handleInput("\x1bb"); input.handleInput("\x02"); input.handleInput("\x04"); // M-b C-b C-d
  assert.equal(input.getValue(), "foo-barbaz");
  input.handleInput("\x1bb"); input.handleInput("\x1bd"); // M-b M-d
  assert.equal(input.getValue(), "foo-");
  input.handleInput("\x01"); input.handleInput("\x1bf"); input.handleInput("\x06"); input.handleInput("X"); // C-a M-f C-f
  assert.equal(input.getValue(), "foo-X");
  input.handleInput("\x1b\x7f"); // M-DEL
  assert.equal(input.getValue(), "foo-");
});
