import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { stripVTControlCharacters } from "node:util";
import { flexLayout, flexOptions, followBox, strandedPick } from "../src/mindmap/flex.ts";
import { parseMarkdown } from "../src/mindmap/markdown.ts";
import { nodeColours } from "../src/mindmap/model.ts";
import { displayText } from "../src/mindmap/layout.ts";
import { passageRows, passages } from "../src/mindmap/reading.ts";
import { currentExtensionTheme } from "./theme.ts";

const cut = (md: string) => passages(md, parseMarkdown(md));
const texts = (md: string) => cut(md).map(p => p.text);
const layoutOf = (md: string) => {
	const { root } = parseMarkdown(md);
	return flexLayout(root, new Set(), nodeColours(root, {}), flexOptions({}, "branch"));
};

test("reading every passage in order reads every line of the document once", () => {
	const nested = "badge\n\n# T\n\nintro\n\n- a\n\n  # in a list\n- b\n  1. c\n\n     para\n\n> quote\n\n## S\n\n| x |\n| - |\n| 1 |\n\ntail";
	for (const md of [nested, readFileSync(new URL("../README.zh-CN.md", import.meta.url), "utf8")]) {
		const bare = (s: string) => s.split("\n").map(l => l.trim()).filter(Boolean);
		assert.deepEqual(texts(md).flatMap(bare), bare(md));
	}
});

test("front matter is not read, and text before the first heading belongs to the root", () => {
	const [root, first] = cut("---\ntitle: Doc\n---\nlead\n\n# A\n\nbody\n\n# B");
	assert.deepEqual([root!.line, root!.text, first!.line, first!.text], [3, "lead", 5, "# A\n\nbody"]);
	assert.equal(texts("# A\n\n# B")[0], "", "a root without lines of its own has nothing to read");
	assert.deepEqual(texts("# A\r\n\r\nbody\r\n"), ["# A\n\nbody"]);
});

test("nested blocks render as themselves, not as indented code", () => {
	const items = texts("- a\n    - deep\n\n      more\n- b\n\t- tab");
	assert.deepEqual(items.filter(t => /deep|tab/.test(t)), ["- deep\n\n  more", "- tab"]);
	const code = cut("# A\n\n    x = 1\n      y").find(p => p.node.kind === "code")!;
	assert.equal(code.text, "    x = 1\n      y");
});

test("a passage keeps links defined elsewhere in the document", () => {
	const md = "# A\n\nsee [docs][d]\n\n# B\n\n[d]: https://x.test\n[^1]: a note\n[注]: 这里 不是 定义\n";
	const a = cut(md).find(p => displayText(p.node) === "A")!;
	const shown = stripVTControlCharacters(passageRows(a, 60, currentExtensionTheme()).join("\n"));
	assert.doesNotMatch(shown, /\[d\]|note|定义/);
	assert.match(shown, /see docs/);
});

test("a node taller than the view shows its top; a panned view stays put within the map", () => {
	const layout = layoutOf(`# R\n\n## A\n\n\`\`\`\n${"line\n".repeat(80)}\`\`\`\n\n## B`);
	const tall = layout.order.find(b => b.node.kind === "code")!;
	const size = { width: 400, height: 100 };
	assert.ok(tall.height > size.height);
	const view = followBox(layout, { left: 0, top: tall.y + tall.height, ...size }, tall);
	assert.ok(view.top <= tall.y && view.top + size.height > tall.y);

	const inside = { left: view.left, top: tall.y + 150, ...size };
	assert.deepEqual(followBox(layout, inside), inside);
	assert.ok(followBox(layout, { ...inside, top: 1e6 }).top < layout.y2);
	assert.equal(strandedPick(layout, inside, tall), undefined, "a node partly in sight is not lost");
	const lost = { ...size, left: tall.x, top: tall.y + 150 };
	assert.equal(strandedPick(layout, lost, layout.order.find(b => displayText(b.node) === "B")!), tall);
});
