import assert from "node:assert/strict";
import { mkdtempSync, renameSync, rmSync, unwatchFile, watchFile, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { setTimeout as delay } from "node:timers/promises";
import { watchPath } from "../src/watch.ts";

test("stopping during debounce leaves another watcher following rename replacements", async () => {
  const dir = mkdtempSync(join(tmpdir(), "view-watch-"));
  const file = join(dir, "map.md");
  writeFileSync(file, "initial");
  let changes = 0;
  let cancelled = 0;
  const stop = watchPath(file, () => { changes++; });
  const cancel = watchPath(file, () => { cancelled++; });
  // Stop on the actual poll, after both debounces have been scheduled.
  const onPoll = () => {
    unwatchFile(file, onPoll);
    cancel();
  };
  watchFile(file, { interval: 250 }, onPoll);
  try {
    await delay(300);
    for (const count of [1, 2]) {
      writeFileSync(`${file}.new`, "#".repeat(count));
      renameSync(`${file}.new`, file);
      for (let i = 0; i < 80 && changes < count; i++) await delay(25);
      assert.equal(changes, count);
      assert.equal(cancelled, 0);
    }
  } finally {
    unwatchFile(file, onPoll);
    cancel();
    stop();
    rmSync(dir, { recursive: true, force: true });
  }
});
