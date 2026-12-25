import assert from "node:assert/strict";
import test from "node:test";
import { ProgressiveHighlight } from "../src/progressive-highlight.ts";
import { highlightCode } from "../src/tui.ts";
import { currentExtensionTheme } from "./theme.ts";

const theme = currentExtensionTheme();

// A real multi-slice run gives earlier jobs several turns to emit unwanted callbacks.
async function complete(source: string) {
  const { promise, resolve } = Promise.withResolvers<void>();
  const ends: number[] = [];
  const rows: (string | undefined)[] = [];
  const length = source.split("\n").length;
  const h = new ProgressiveHighlight(source, "typescript", theme, (start, end) => {
    ends.push(end);
    for (let i = start; i < end; i++) rows.push(h.line(i));
    if (end === length) resolve();
  });
  assert.equal(h.line(0), undefined);
  await promise;
  return { ends, rows };
}

for (const tail of ["", "\n"]) {
  test(`multiline tokens match one-shot highlighting with ${tail ? "a" : "no"} trailing newline`, async () => {
    const source = `/* start\n${"comment\n".repeat(210)}*/\nconst s = \`text\n${"more\n".repeat(210)}end\`;${tail}`;
    const expected = highlightCode(source, "typescript", theme);
    const { ends, rows } = await complete(source);
    assert.ok(ends.some(end => end < 211));
    assert.ok(ends.some(end => end > 213 && end < 423));
    assert.deepEqual(rows, expected);
  });
}

test("disposal in a callback leaves later lines unprocessed", async () => {
  let calls = 0;
  const h = new ProgressiveHighlight("let x = 1;\n".repeat(500), "typescript", theme, () => {
    calls++;
    h.dispose();
    h.dispose();
  });
  await complete("let x = 1;\n".repeat(500));
  assert.equal(calls, 1);
  assert.equal(h.line(499), undefined);
});

test("a long line stops the parser without losing the prefix or restarting after it", async () => {
  const source = `/* open\n${"x".repeat(2049)}\nend */`;
  const calls: number[][] = [];
  const h = new ProgressiveHighlight(source, "typescript", theme, (a, b) => calls.push([a, b]));
  await complete("x\n".repeat(300));
  assert.deepEqual(calls, [[0, 1]]);
  assert.equal(h.line(0), highlightCode(source, "typescript", theme)[0]);
  assert.equal(h.line(1), undefined);
  assert.equal(h.line(2), undefined);
});

test("unknown languages do not generate plain-text chunks", async () => {
  const h = new ProgressiveHighlight("x\ny", "not-a-grammar", theme, () => assert.fail("unexpected chunk"));
  await complete("x\n".repeat(300));
  assert.equal(h.line(0), undefined);
});
