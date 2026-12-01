import assert from "node:assert/strict";
import { test } from "node:test";
import { stripVTControlCharacters } from "node:util";
import { fileColumns } from "../src/file-columns.ts";
import type { FileDetails } from "../src/file-details.ts";
import { sliceByColumn, visibleWidth } from "../src/tui.ts";

const details: FileDetails = {
  type: "TXT", permissions: "rw-r--r--", size: "1.5KB", created: "2026-12-01",
};

function cell(line: string, start: number, width: number): string {
  return stripVTControlCharacters(sliceByColumn(line, start, width));
}

test("metadata stays in the left half of a wide pane and aligns under its headers", () => {
  const layout = fileColumns(128);
  const row = layout.row("❯ 📄 中文.txt", details);
  assert.equal(layout.hasDetails, true);
  assert.ok(visibleWidth(row.trimEnd()) <= 64);
  assert.equal(fileColumns(200).header, layout.header);
  assert.equal(cell(layout.header, 0, 26).trim(), "Name");
  assert.equal(cell(row, 0, 26).trim(), "❯ 📄 中文.txt");
  for (const [start, width, header, value] of [
    [27, 6, "Type", "TXT"], [34, 9, "Mode", "rw-r--r--"],
    [44, 9, "Size", "1.5KB"], [54, 10, "Created", "2026-12-01"],
  ] as const) {
    assert.equal(cell(layout.header, start, width).trim(), header);
    assert.equal(cell(row, start, width).trim(), value);
  }
  assert.equal(cell(layout.header, 44, 9), "     Size");
  assert.equal(cell(row, 44, 9), "    1.5KB");
});

test("columns drop responsively while preserving size and a usable name", () => {
  for (const [width, labels] of [
    [80, ["Type", "Mode", "Size", "Created"]],
    [58, ["Mode", "Size", "Created"]],
    [48, ["Size", "Created"]],
    [35, ["Size"]],
    [23, []],
  ] as const) {
    const layout = fileColumns(width);
    const row = layout.row("long-long-long-filename.txt", details);
    assert.equal(layout.hasDetails, labels.length > 0);
    assert.ok(visibleWidth(row) <= width);
    assert.equal(visibleWidth(layout.header), visibleWidth(row));
    assert.ok(row.startsWith("long-long-"));
    for (const label of ["Type", "Mode", "Size", "Created"]) {
      assert.equal(layout.header.includes(label), (labels as readonly string[]).includes(label), `${width}: ${label}`);
    }
    if ((labels as readonly string[]).includes("Size")) assert.ok(row.includes("1.5KB"));
  }
});

test("missing metadata uses dashes in each visible column", () => {
  const layout = fileColumns(80);
  const pending = layout.row("file");
  assert.equal(cell(pending, 27, 6).trim(), "—");
  assert.equal(cell(pending, 34, 9).trim(), "—");
  assert.equal(cell(pending, 44, 9), "        —");
  assert.equal(cell(pending, 54, 10).trim(), "—");
  const partial = layout.row("file", { ...details, size: "" });
  assert.equal(cell(partial, 44, 9).trim(), "—");
});

test("wide, colored names and oversized metadata stay within their own cells", () => {
  const layout = fileColumns(80);
  const row = layout.row("\x1b[31m❯ 文件文件文件文件文件文件文件文件文件文件文件文件文件文件\x1b[0m", {
    type: "EXTENSIONTHATISTOOLONG", permissions: "abcdefghijklmnopqrst", size: "1234567890123456789GB", created: "2026-12-01-EXTRA",
  });
  assert.equal(visibleWidth(row), visibleWidth(layout.header));
  assert.equal(cell(row, 27, 6), "EXTEN…");
  assert.equal(cell(row, 34, 9), "abcdefgh…");
  assert.equal(cell(row, 44, 9), "12345678…");
  assert.equal(cell(row, 54, 10), "2026-12-0…");
  assert.ok(cell(row, 0, 26).trimEnd().endsWith("…"));
});
test("all small viewport widths bound header and row without overflowing", () => {
  for (let width = 0; width <= 80; width++) {
    const layout = fileColumns(width);
    for (const line of [layout.header, layout.row("❯ 📁 超长文件名目录/", details), layout.row("x")]) {
      assert.ok(visibleWidth(line) <= width, `width ${width}: ${JSON.stringify(line)}`);
    }
  }
});
