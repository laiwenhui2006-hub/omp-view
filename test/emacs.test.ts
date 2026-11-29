import assert from "node:assert/strict";
import { chmod, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { runEmacs } from "../src/emacs.ts";

const posixOnly = { skip: process.platform === "win32" ? "stand-in editors are shell scripts" : false };

async function standIn(t: { after(fn: () => Promise<void>): void }, body: string): Promise<{ dir: string; command: string }> {
  const dir = await mkdtemp(join(tmpdir(), "pi-view-emacs-"));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const command = join(dir, "emacs");
  await writeFile(command, `#!/bin/sh\n${body}\n`);
  await chmod(command, 0o755);
  return { dir, command };
}

test("runs terminal Emacs on the file and reports a clean exit", posixOnly, async t => {
  const { dir, command } = await standIn(t, `printf '%s\\n' "$@" > "$(dirname "$0")/args"`);
  const file = join(dir, "notes.md");
  assert.equal(await runEmacs(file, command), undefined);
  assert.equal(await readFile(join(dir, "args"), "utf8"), `-nw\n${file}\n`);
});

test("a failing exit becomes a status message", posixOnly, async t => {
  const { command } = await standIn(t, "exit 3");
  assert.equal(await runEmacs("/nonexistent/notes.md", command), "Emacs exited with code 3");
});

test("a missing Emacs explains how to install it", async () => {
  assert.match((await runEmacs("notes.md", "pi-view-no-such-emacs"))!, /^Emacs not found on PATH/);
});
