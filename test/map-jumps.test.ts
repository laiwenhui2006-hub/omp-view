import assert from "node:assert/strict";
import { test } from "node:test";
import { fitScale, flexLayout, flexOptions, followBox } from "../src/mindmap/flex.ts";
import { displayText, layoutTree, onlyBranch, parentIndex, renderViewport } from "../src/mindmap/layout.ts";
import { parseMarkdown } from "../src/mindmap/markdown.ts";
import { nodeColours } from "../src/mindmap/model.ts";
import { drawTags, pictureTags, tagLabels, textTags } from "../src/mindmap/tags.ts";

const pictureOf = (md: string) => {
	const { root } = parseMarkdown(md);
	return flexLayout(root, new Set(), nodeColours(root, {}), flexOptions({}, "branch"));
};
const textOf = (md: string, collapsed: ReadonlySet<string> = new Set()) => {
	const { root } = parseMarkdown(md);
	return layoutTree(root, collapsed, nodeColours(root, {}));
};

test("typing a label never selects another node on the way", () => {
	for (const count of [0, 1, 26, 27, 51, 52, 300, 676]) {
		const labels = tagLabels(count);
		assert.equal(labels.length, count);
		assert.equal(new Set(labels).size, count);
		const singles = new Set(labels.filter(l => l.length === 1));
		assert.ok(labels.every(l => l.length === 1 || !singles.has(l[0]!)), `${count} labels`);
	}
});

test("picture labels go to the nodes in sight, root first, without covering each other", () => {
	const l = pictureOf(`# R\n${Array.from({ length: 40 }, (_, i) => `## H${i}\n- item ${i}\n`).join("")}`);
	const whole = { left: l.x1 - 24, top: l.y1 - 24, width: l.x2 - l.x1 + 48, height: l.y2 - l.y1 + 48 };
	assert.equal(pictureTags(l, whole, 5, "root").size, l.order.length - 1, "all but the selected node");

	const few = pictureTags(l, whole, 200, "root");
	assert.ok(few.size > 0 && few.size < l.order.length / 2);
	assert.equal(l.byId.get([...few.keys()][0]!)!.parent, l.root);
	const rects = [...drawTags(l, whole, 200, few, { mark: "#f0c040" } as never).matchAll(/<rect x="([-\d.]+)" y="([-\d.]+)" width="([-\d.]+)" height="([-\d.]+)"/g)].map(m => m.slice(1).map(Number));
	assert.equal(rects.length, few.size);
	rects.forEach(([x, y, w, h], i) => {
		for (const [x2, y2, w2, h2] of rects.slice(i + 1)) assert.ok(x! + w! <= x2! || x2! + w2! <= x! || y! + h! <= y2! || y2! + h2! <= y!);
	});

	const last = l.order.at(-1)!;
	const corner = { left: last.x - 5, top: last.y - 5, width: 200, height: 40 };
	assert.ok(!pictureTags(l, corner, 20, "none").has("root"));
});

test("text labels cover the start of a node, wide characters and cut-off labels included", () => {
	const l = textOf("# 标题文字\n- 甲乙丙\n- b");
	const view = { top: 0, left: 0, width: l.width, height: l.height };
	const plain = renderViewport(l, view, undefined, new Set(), t => t);
	const id = l.order.find(p => displayText(p.node) === "甲乙丙")!.node.id;
	const row = (left: number, tag: string) =>
		renderViewport(l, { ...view, left, width: l.width - left }, undefined, new Set(), t => t, new Map([[id, tag]]))[l.byId.get(id)!.y]!;
	const { x } = l.byId.get(id)!;
	assert.ok(row(0, "a").endsWith("a 乙丙"));
	assert.ok(row(0, "zx").endsWith("zx乙丙"));
	assert.ok(row(x + 1, "a").startsWith("a乙丙"), "a label cut by the edge starts at the edge");
	assert.equal(plain.join("\n"), renderViewport(l, view, undefined, new Set(), t => t).join("\n"), "the layout itself is untouched");
	assert.ok(!textTags(l, view, "root").has("root"));
});

test("showing one branch opens it and its ancestors and folds everything beside", () => {
	const md = "# R\n## A\n### A1\n- x\n  - y\n### A2\n- z\n## B\n- b";
	const { root } = parseMarkdown(md);
	const parents = parentIndex(root);
	const idOf = (name: string) => [...parents.keys()].find(id => shown(new Set()).get(id) === name)!;
	const shown = (collapsed: ReadonlySet<string>) => new Map(textOf(md, collapsed).order.map(p => [p.node.id, displayText(p.node)]));
	assert.deepEqual([...shown(onlyBranch(idOf("A1"), parents)).values()].sort(), ["A", "A1", "A2", "B", "R", "x", "y"]);
	assert.deepEqual([...shown(onlyBranch(idOf("y"), parents)).values()].sort(), ["A", "A1", "A2", "B", "R", "x", "y"]);
});

test("the overview holds the whole map, however large", () => {
	const l = pictureOf(`# R\n${"## H\n- item\n".repeat(300)}`);
	const scale = fitScale(l, 800, 400);
	const view = followBox(l, { left: 0, top: 0, width: 800 / scale, height: 400 / scale }, l.order.at(-1));
	assert.ok(view.left <= l.x1 && view.top <= l.y1 && view.left + view.width >= l.x2 && view.top + view.height >= l.y2);
});
