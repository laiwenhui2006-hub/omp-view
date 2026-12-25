import assert from "node:assert/strict";
import { test } from "node:test";
import { visibleWidth } from "@oh-my-pi/pi-tui/text/width";
import { flexLayout, flexOptions, lineWidth } from "../src/mindmap/flex.ts";
import { collapseFromDepth, displayText, layoutTree, renderViewport } from "../src/mindmap/layout.ts";
import { parseMarkdown } from "../src/mindmap/markdown.ts";
import { CATEGORY10, initialFolded, type MindNode, nodeColours, plainText } from "../src/mindmap/model.ts";
import { markmapColours, mindmapSvg } from "../src/mindmap/svg.ts";

const tree = (md: string) => parseMarkdown(md).root;
const shape = (n: MindNode): unknown => {
	const name = `${n.kind}:${displayText(n)}`;
	return n.children.length ? { [name]: n.children.map(shape) } : name;
};
const colours = (root: MindNode) => nodeColours(root, {});
const plain = (root: MindNode, collapsed: ReadonlySet<string> = new Set()) => {
	const l = layoutTree(root, collapsed, colours(root));
	return renderViewport(l, { top: 0, left: 0, width: l.width, height: l.height }, undefined, new Set(), t => t).map(r => r.trimEnd());
};
const find = (root: MindNode, text: string): MindNode => {
	const hit = (n: MindNode): MindNode | undefined => (plainText(n.runs) === text ? n : n.children.map(hit).find(Boolean));
	return hit(root)!;
};

test("markmap node rules: headings, items, code, tables and images; paragraphs and quotes are not nodes", () => {
	const md = [
		"# 计划",
		"开场段落不是节点。",
		"## 数据",
		"> 引用也不是",
		"1. 复权",
		"2. 幸存者",
		"   - [x] 已核对",
		"",
		"```py",
		"x = 1",
		"```",
		"",
		"| a | b |",
		"|---|---|",
		"| 1 | 2 |",
		"",
		"![图](a.png)",
		"## 成本",
	].join("\n");
	// One H1 is the root; the code block and table do not displace the section's list items
	// (markmap-html-parser 0.18 would keep only the code block here).
	assert.deepEqual(shape(tree(md)), {
		"root:计划": [
			{
				"heading:数据": [
					"item:1. 复权",
					{ "item:2. 幸存者": ["item:☑ 已核对"] },
					"code:⟨py⟩ x = 1",
					"table:▦ a │ b",
					"image:▣ 图",
				],
			},
			"heading:成本",
		],
	});
});

test("inline styles, wiki links, math and fold comments become runs and flags", () => {
	const doc = parseMarkdown("- **粗** [链](https://x.y) `c` ==m== [[笔记|别名]] $a^2$ <!-- markmap: fold -->\n  - kid");
	const item = doc.root;
	assert.equal(item.fold, 1);
	assert.deepEqual(item.runs, [
		{ text: "粗", bold: true },
		{ text: " " },
		{ text: "链", link: "https://x.y" },
		{ text: " " },
		{ text: "c", code: true },
		{ text: " " },
		{ text: "m", mark: true },
		{ text: " " },
		{ text: "别名", link: "wiki:笔记" },
		{ text: " " },
		{ text: "a^2", math: true },
	]);
});

test("front matter gives the empty root its title and the markmap options", () => {
	const doc = parseMarkdown("---\ntitle: 总览\nmarkmap:\n  initialExpandLevel: 2\n  colorFreezeLevel: 2\n---\n# A\n- a1\n  - a2\n# B\n- b1");
	assert.equal(plainText(doc.root.runs), "总览");
	assert.deepEqual(doc.options, { initialExpandLevel: 2, colorFreezeLevel: 2 });
	// Level 2 (A, B) and deeper start folded; root stays open.
	const folded = initialFolded(doc.root, doc.options);
	assert.equal(folded.size, 3);
	assert.equal(folded.has(find(doc.root, "A").id) && folded.has(find(doc.root, "a1").id) && folded.has(find(doc.root, "B").id), true);
	// Below level 2 every node takes its level-2 ancestor's colour.
	const c = nodeColours(doc.root, doc.options);
	assert.equal(c.get(find(doc.root, "a2").id), c.get(find(doc.root, "A").id)!);
	assert.equal(c.get(find(doc.root, "b1").id), c.get(find(doc.root, "B").id)!);
	assert.notEqual(c.get(find(doc.root, "A").id), c.get(find(doc.root, "B").id)!);
});

test("only known picture layouts are selected by markmap front matter", () => {
	const read = (value: string) => parseMarkdown(`---\nmarkmap:\n  layout: ${value}\n---\n# Root`);
	for (const layout of ["balanced", "branch", "tree", "fishbone", "classic"]) assert.equal(read(layout).options.layout, layout);
	for (const invalid of ["unknown", "null", "[tree]"]) assert.equal(read(invalid).options.layout, undefined);
});

test("an untitled document with several sections has an empty root; one without nodes is empty", () => {
	const root = tree("# A\n# B");
	assert.deepEqual(root.runs, []);
	assert.deepEqual(root.children.map(c => plainText(c.runs)), ["A", "B"]);
	assert.deepEqual(tree("just a paragraph").children, []);
});

test("ids stay stable when a sibling is inserted before a node", () => {
	const ids = (md: string) => {
		const out = new Map<string, string>();
		const visit = (n: MindNode) => {
			out.set(plainText(n.runs), n.id);
			n.children.forEach(visit);
		};
		visit(tree(md));
		return out;
	};
	const before = ids("# A\n- x\n# B\n- y");
	const after = ids("# New\n# A\n- x\n# B\n- y");
	for (const t of ["A", "x", "B", "y"]) assert.equal(after.get(t), before.get(t)!);
});

test("text view: connectors join a centred parent to every child", () => {
	assert.deepEqual(plain(tree("# r\n- a\n- b\n- c")), ["   ╭─a", "r ─┼─b", "   ╰─c"]);
	assert.deepEqual(plain(tree("# r\n- a\n- b")), ["r ─┬─a", "   ╰─b"]);
	assert.deepEqual(plain(tree("# r\n- only")), ["r ───only"]);
});

test("text view: main branches are separated and wide labels keep columns aligned", () => {
	const rows = plain(tree("# 根\n## 数据\n- 复权\n- 幸存者\n## 成本"));
	assert.deepEqual(rows, ["    ╭─数据 ─┬─复权", "根 ─┤       ╰─幸存者", "    │", "    ╰─成本"]);
	assert.equal(visibleWidth(rows[0]!.split("复权")[0]!), visibleWidth(rows[1]!.split("幸存者")[0]!));
});

test("text view: collapsing hides a subtree and reports how many nodes it hides", () => {
	const root = tree("# r\n## A\n- x\n  - y\n## B");
	assert.deepEqual(plain(root, collapseFromDepth(root, 1)), ["   ╭─A +2", "r ─┤", "   ╰─B"]);
});

test("picture layout follows markmap: children start spacingHorizontal past the parent rect, siblings never overlap", () => {
	const root = tree("# 根节点\n## A\n- a1\n- a2 较长的标签\n## B\n- b1");
	const opts = flexOptions({});
	const [level] = opts.levels;
	assert.ok(level);
	const l = flexLayout(root, new Set(), colours(root), opts);
	for (const box of l.order) {
		for (const child of box.children) assert.ok(Math.abs((child.x) - (box.x + box.width + level.gapX)) < 5e-07);
		const sibs = box.children;
		for (let i = 1; i < sibs.length; i++) {
			const gap = sibs[i]!.y - (sibs[i - 1]!.y + sibs[i - 1]!.height);
			assert.ok(gap >= level.gapY + lineWidth(sibs[i - 1]!.depth) - 1e-6);
		}
	}
	// Text nodes: one 20px line, padded by paddingX on both sides.
	const a1 = l.byId.get(find(root, "a1").id)!;
	assert.equal(a1.height, 20);
	assert.ok(a1.width > 2 * level.padX);
});

test("svg: links in the child's colour, folded circles filled, links underlined", () => {
	const root = tree("# r\n## A\n- x\n- [y](https://e.x)\n## B\n- z");
	const b = find(root, "B");
	const c = colours(root);
	const l = flexLayout(root, new Set([b.id]), c, flexOptions({}));
	const palette = { ...markmapColours("#eeeeee", true), muted: "#888888", accent: "#0000ff", mark: "#ffff00" };
	const svg = mindmapSvg(l, { left: l.x1 - 50, top: l.y1 - 50, width: l.x2 - l.x1 + 100, height: l.y2 - l.y1 + 100 }, { w: 800, h: 600 }, undefined, new Set(), palette);
	const strokes = [...svg.matchAll(/<path d="M[^"]*" stroke="([^"]+)"/g)].map(m => m[1]);
	// root→A, root→B, A→x, A→y; B's child z is folded away.
	assert.deepEqual(strokes.sort(), ["A", "B", "x", "y"].map(t => c.get(find(root, t).id)!).sort());
	assert.ok(new Set(c.values()).size > 1);
	assert.equal([...c.values()].every(v => (CATEGORY10 as readonly string[]).includes(v)), true);
	const fill = (t: string) => svg.match(new RegExp(`<circle [^>]*fill="([^"]+)" stroke="${c.get(find(root, t).id)}"`))?.[1];
	assert.equal(fill("B"), c.get(b.id)!);
	assert.equal(fill("A"), palette.open);
	assert.match(svg, /<text [^>]*fill="#0097e6"[^>]*text-decoration="underline"[^>]*>y<\/text>/);
});

test("text view: a wide grapheme cut by either viewport edge becomes a blank, never half a glyph", () => {
	const root = tree("# r\n- 中文");
	const l = layoutTree(root, new Set(), colours(root));
	const x = l.byId.get(root.children[0]!.id)!.x;
	const cutLeft = renderViewport(l, { top: 0, left: x + 1, width: 3, height: 1 }, undefined, new Set(), t => t);
	const cutRight = renderViewport(l, { top: 0, left: x, width: 3, height: 1 }, undefined, new Set(), t => t);
	assert.deepEqual(cutLeft, [" 文"]);
	assert.deepEqual(cutRight, ["中 "]);
	for (const row of [...cutLeft, ...cutRight]) assert.equal(visibleWidth(row), 3);
});

test("control sequences in node text never reach the terminal or the picture", () => {
	const root = tree("# r\n- a\u001b[31mred\u0007");
	assert.doesNotMatch(plain(root).join("\n"), /[\u0000-\u0008\u001b]/);
	const l = flexLayout(root, new Set(), colours(root), flexOptions({}));
	const palette = { ...markmapColours("#eeeeee", true), muted: "#888888", accent: "#0000ff", mark: "#ffff00" };
	const svg = mindmapSvg(l, { left: l.x1, top: l.y1, width: 400, height: 200 }, { w: 400, h: 200 }, undefined, new Set(), palette);
	// XML 1.0 forbids these characters; one would make the whole picture fail to parse.
	assert.doesNotMatch(svg, /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/);
});
