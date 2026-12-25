import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { fileDiff, listChanges } from "../src/changes.ts";

function fixture() {
  const dir = mkdtempSync(join(tmpdir(), "view-changes-"));
  const root = join(dir, "repo");
  mkdirSync(root);
  const git = (...args: string[]) => execFileSync("git", [
    "-c", "user.name=test", "-c", "user.email=test@example.org", "-c", "commit.gpgsign=false", ...args,
  ], { cwd: root, stdio: "pipe" });
  const write = (name: string, text: string) => writeFileSync(join(root, name), text);
  return { dir, root, git, write, cleanup: () => rmSync(dir, { recursive: true, force: true }) };
}

test("lists the entire repository through a symlink and diffs HEAD against the final contents", async () => {
  const { dir, root, git, write, cleanup } = fixture();
  try {
    assert.equal(await listChanges(root), undefined);
    git("init", "-b", "main");
    for (const name of ["both", "stage", "work", "gone", "old name", "same"]) write(name, `${name}\n`);
    git("add", "-A");
    git("commit", "-m", "base");
    git("mv", "old name", "new name");
    write("stage", "staged\n");
    write("both", "intermediate\n");
    git("add", "both", "stage");
    write("both", "final\n");
    write("work", "updated\n");
    rmSync(join(root, "gone"));
    mkdirSync(join(root, "sub"));
    write("sub/中 文.txt", "fresh\n");
    const alias = join(dir, "alias");
    symlinkSync(root, alias, "junction");
    const set = await listChanges(join(alias, "sub"));
    assert.equal(set?.root, alias);
    assert.deepEqual(set?.files.map(f => [f.relative, f.kind, f.staged, f.unstaged]), [
      ["both", "modified", true, true],
      ["gone", "deleted", false, true],
      ["new name", "renamed", true, false],
      ["stage", "modified", true, false],
      ["sub/中 文.txt", "untracked", false, true],
      ["work", "modified", false, true],
    ]);
    assert.equal(set?.files[2].previous, "old name");
    assert.equal(set?.files[4].path, join(alias, "sub/中 文.txt"));
    assert.match(await fileDiff(join(alias, "both")), /-both\n\+final/);
    assert.match(await fileDiff(join(alias, "gone")), /-gone/);
    assert.match(await fileDiff(join(alias, "sub/中 文.txt")), /\+fresh/);
    assert.equal(await fileDiff(join(alias, "same")), "");
  } finally {
    cleanup();
  }
});

test("patches leave index and objects alone, keep both sides of a rename and follow directory aliases", async () => {
  const { dir, root, git, write, cleanup } = fixture();
  try {
    git("init", "-b", "main");
    mkdirSync(join(root, "sub"));
    write("sub/work", "before\n"); write("old", "one\ntwo\nthree\nfour\n"); mkdirSync(join(root, "lost")); write("lost/file", "lost\n");
    git("add", "-A"); git("commit", "-m", "base");
    git("mv", "old", "new");
    write("sub/work", "after\n"); rmSync(join(root, "lost"), { recursive: true });
    const state = () => [String(git("count-objects", "-v")), readFileSync(join(root, ".git", "index")).toString("hex")];
    const before = state();
    assert.match(await fileDiff(join(root, "sub", "work")), /-before\n\+after/);
    const renamed = await fileDiff(join(root, "new"));
    assert.match(renamed, /rename from old\nrename to new/); assert.doesNotMatch(renamed, /^\+one/m);
    assert.match(await fileDiff(join(root, "lost", "file")), /-lost/);
    const alias = join(dir, "alias");
    symlinkSync(join(root, "sub"), alias, "junction");
    assert.deepEqual((await listChanges(alias))?.files.find(file => file.relative === "sub/work")?.path, join(alias, "work"));
    assert.match(await fileDiff(join(alias, "work")), /\+after/);
    assert.deepEqual(state(), before);
  } finally { cleanup(); }
});

test("a moved submodule shows its commits", async () => {
  const { dir, root, git, write, cleanup } = fixture();
  try {
    git("init", "-b", "main"); write("a", "a\n"); git("add", "-A"); git("commit", "-m", "inner");
    const outer = join(dir, "outer");
    mkdirSync(outer);
    const run = (cwd: string, ...args: string[]) => execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@t", "-c", "commit.gpgsign=false", "-c", "protocol.file.allow=always", ...args], { cwd, stdio: "pipe" });
    run(outer, "init", "-b", "main"); run(outer, "submodule", "add", root, "mod"); run(outer, "commit", "-m", "add");
    run(join(outer, "mod"), "commit", "--allow-empty", "-m", "next");
    assert.equal((await listChanges(outer))?.files[0]?.relative, "mod");
    assert.match(await fileDiff(join(outer, "mod")), /-Subproject commit \w+\n\+Subproject commit/);
  } finally { cleanup(); }
});

test("unborn HEAD includes staged additions with later edits and caps untracked patches", async () => {
  const { root, git, write, cleanup } = fixture();
  try {
    git("init", "-b", "main");
    write("a[b]", "first\n");
    git("add", "-A");
    write("a[b]", "second\n");
    assert.equal((await listChanges(root))?.files[0].kind, "added");
    assert.match(await fileDiff(join(root, "a[b]")), /\+second/);
    write("binary", "a\0b");
    assert.match(await fileDiff(join(root, "binary")), /^Binary files .* differ$/);
    write("large", "x".repeat(2 * 1024 * 1024));
    await assert.rejects(fileDiff(join(root, "large")), /2 MiB/);
  } finally {
    cleanup();
  }
});

test("unmerged paths show the conflict markers relative to HEAD", async () => {
  const { root, git, write, cleanup } = fixture();
  try {
    git("init", "-b", "main");
    write("file", "base\n");
    git("add", "file");
    git("commit", "-m", "base");
    git("switch", "-c", "side");
    write("file", "side\n");
    git("commit", "-am", "side");
    git("switch", "main");
    write("file", "main\n");
    git("commit", "-am", "main");
    assert.throws(() => git("merge", "side"));
    const [file] = (await listChanges(root))!.files;
    assert.deepEqual([file.kind, file.staged], ["conflicted", false]);
    assert.match(await fileDiff(join(root, "file")), /\+<<<<<<< HEAD/);
  } finally {
    cleanup();
  }
});
