import assert from "node:assert/strict";
import { test } from "node:test";
import { fishboneLayout, fishboneLinks, fishboneStep } from "../src/mindmap/fishbone.ts";
import { flexLayout, flexOptions, followBox, type Box } from "../src/mindmap/flex.ts";
import { parseMarkdown } from "../src/mindmap/markdown.ts";
import { nodeColours } from "../src/mindmap/model.ts";
import type { Visible } from "../src/mindmap/svg.ts";

const makeLayout = (md: string, folded: ReadonlySet<string> = new Set()) => {
	const root = parseMarkdown(md).root;
	return fishboneLayout(flexLayout(root, folded, nodeColours(root, {}), flexOptions({ maxWidth: 140 }, "fishbone")));
};
const everywhere: Visible = () => true;
const windowAt = (left: number, top: number, width: number, height: number): Visible =>
	(x1, y1, x2, y2) => x2 >= left && x1 <= left + width && y2 >= top && y1 <= top + height;

// Clip each segment to a slightly inset box: touching the card's edge at its endpoint is valid.
function crossesBox(a: number[], b: number[], box: Box): boolean {
	const minX = box.x + 0.2, maxX = box.x + box.width - 0.2;
	const minY = box.y + 0.2, maxY = box.y + box.height - 0.2;
	if (minX >= maxX || minY >= maxY) return false;
	let start = 0, end = 1;
	for (const [origin, delta, lo, hi] of [
		[a[0], b[0] - a[0], minX, maxX], [a[1], b[1] - a[1], minY, maxY],
	]) {
		if (delta === 0) {
			if (origin <= lo || origin >= hi) return false;
		} else {
			const first = (lo - origin) / delta, last = (hi - origin) / delta;
			start = Math.max(start, Math.min(first, last));
			end = Math.min(end, Math.max(first, last));
		}
	}
	return start < end;
}

test("fishbone arrows follow the drawing: along the spine sideways, within a rib up and down", () => {
	const l = makeLayout("# Effect\n## A\n- a1\n  - a2\n## B\n- b1\n## C");
	const [a, b, c] = l.root.children;
	const a1 = a!.children[0]!;
	const step = (from: Box, ...keys: Parameters<typeof fishboneStep>[2][]) => keys.reduce<Box | undefined>((at, key) => at && fishboneStep(l, at, key), from);
	assert.equal(step(l.root, "left"), c, "the root is the head: its nearest rib is on its left");
	assert.equal(step(l.root, "right"), undefined);
	assert.equal(step(l.root, "left", "left", "left"), a);
	assert.equal(step(a!, "left"), undefined);
	assert.equal(step(c!, "right"), l.root);
	assert.equal(step(a!, "up"), a1, "ribs above the spine grow upwards");
	assert.equal(step(a!, "up", "up"), a1.children[0]);
	assert.equal(step(a1.children[0]!, "up"), undefined);
	assert.equal(step(a1, "right"), b);
	assert.equal(step(b!, "down"), b!.children[0], "ribs below it grow downwards");
	for (const box of l.order) {
		for (const [key, ahead] of [["left", (to: Box) => to.x < box.x], ["right", (to: Box) => to.x > box.x], ["up", (to: Box) => to.mid < box.mid], ["down", (to: Box) => to.mid > box.mid]] as const) {
			const to = fishboneStep(l, box, key);
			assert.ok(!to || ahead(to), `${key} from ${box.node.id}`);
		}
	}
});

test("fishbone places alternating ribs and deep rich causes without label or connector collisions", () => {
	const l = makeLayout("# Effect\n## A very long cause label that wraps\n- **bold** and `code`\n  - deep child\n    - deeper child\n- another child\n## Bottom cause\n- [linked](https://example.com) cause\n  - bottom deep\n## Third cause\n- final child");
	const [top, bottom, third] = l.root.children;
	assert.ok(top && bottom && third);
	assert.ok(top.mid < l.root.mid && bottom.mid > l.root.mid && third.mid < l.root.mid);
	assert.ok(l.root.x > Math.max(...l.order.filter(b => b !== l.root).map(b => b.x + b.width)));
	assert.ok(top.content.type === "text" && top.content.lines.length > 1);
	assert.ok(l.order.some(b => b.content.type === "text" && b.content.lines.some(line => line.runs.some(run => run.bold))));
	for (const [i, a] of l.order.entries()) {
		assert.equal(l.byId.get(a.node.id), a);
		assert.ok(a.x >= l.x1 && a.y >= l.y1 && a.x + a.width <= l.x2 && a.y + a.height <= l.y2);
		if (i) assert.ok(l.order[i - 1].mid <= a.mid);
		for (const b of l.order.slice(i + 1)) {
			assert.ok(a.x + a.width <= b.x || b.x + b.width <= a.x || a.y + a.height <= b.y || b.y + b.height <= a.y);
		}
	}
	for (const [index, child] of l.root.children.entries()) child.color = `rib-${index}`;
	const svg = fishboneLinks(l, everywhere);
	const paths = [...svg.matchAll(/<path d="([^"]+)"/g)];
	assert.ok(paths.length >= l.order.length);
	for (const [index, child] of l.root.children.entries()) {
		const rib = svg.match(new RegExp(`<path d="M(-?[\\d.]+),(-?[\\d.]+)L(-?[\\d.]+),(-?[\\d.]+)" stroke="rib-${index}"`));
		assert.ok(rib);
		assert.ok(Number(rib[1]) > Number(rib[3]), "rib slopes left away from spine");
		assert.ok(Math.abs(Number(rib[2]) - l.root.mid) < 0.1);
		assert.ok(Math.abs(Number(rib[3]) - (child.x + child.width)) < 0.1);
		assert.ok(Math.abs(Number(rib[4]) - child.mid) < 0.1);
	}
	for (const [, d] of paths) {
		const points = [...d.matchAll(/[ML](-?[\d.]+),(-?[\d.]+)/g)].map(m => [Number(m[1]), Number(m[2])]);
		for (let i = 1; i < points.length; i++) {
			for (const box of l.order) assert.equal(crossesBox(points[i - 1], points[i], box), false, `${d} crosses ${box.node.id}`);
		}
	}
	const deep = top.children[0].children[0];
	const followed = followBox(l, { left: l.root.x, top: l.root.y, width: 180, height: 100 }, deep);
	assert.ok(deep.x >= followed.left && deep.y >= followed.top && deep.x + deep.width <= followed.left + followed.width);
});

test("folded and single-node maps keep their identity and do not draw hidden causes", () => {
	const root = parseMarkdown("# effect\n## cause\n- nested").root;
	const folded = fishboneLayout(flexLayout(root, new Set([root.id]), nodeColours(root, {}), flexOptions({}, "fishbone")));
	assert.equal(folded.order.length, 1);
	assert.equal(folded.root.hidden, 2);
	assert.equal(fishboneLinks(folded, everywhere), "");
	const single = makeLayout("# only");
	assert.equal(single.root, single.byId.get("root"));
	assert.equal(fishboneLinks(single, everywhere), "");
});

test("crossing connectors survive viewport culling and untrusted colors are escaped", () => {
	const l = makeLayout(`# effect\n## ${"a".repeat(80)}\n## ${"b".repeat(80)}`);
	l.root.color = `red\" onload=\"evil<&\u0001`;
	const middle = (l.root.x + l.x1) / 2;
	const svg = fishboneLinks(l, windowAt(middle, -1, 1, 2));

	assert.match(svg, /stroke="red&quot; onload=&quot;evil&lt;&amp;"/);
	assert.doesNotMatch(svg, /\u0001|stroke="red"/);
	assert.doesNotMatch(fishboneLinks(l, windowAt(l.x2 + 1000, 1000, 1, 1)), /<path/);
});
test("a folded cause and rich block nodes retain their measured content", () => {
	const root = parseMarkdown("# effect\n## cause\n- hidden\n## details\n\n```ts\nlet value = 1;\n```\n\n| name | value |\n| --- | --- |\n| a | 1 |").root;
	const cause = root.children[0];
	const l = fishboneLayout(flexLayout(root, new Set([cause.id]), nodeColours(root, {}), flexOptions({}, "fishbone")));
	assert.equal(l.byId.get(cause.id)?.hidden, 1);
	assert.equal(l.byId.has(cause.children[0].id), false);
	assert.ok(l.order.some(b => b.content.type === "code"));
	assert.ok(l.order.some(b => b.content.type === "table"));
});

test("sibling branches share one gutter trunk without retracing it", () => {
	const l = makeLayout("# effect\n## cause\n- first\n- second\n- third");
	const parent = l.root.children[0];
	parent.children.forEach((child, index) => { child.color = `child-${index}`; });
	const svg = fishboneLinks(l, everywhere);
	const paths = [...svg.matchAll(/<path d="([^"]+)" stroke="([^"]+)"/g)];
	assert.equal(paths.length, 6);
	for (let i = 0; i < 3; i++) {
		const branch = paths.find(path => path[2] === `child-${i}`);
		assert.ok(branch);
		assert.equal([...branch[1].matchAll(/[ML]/g)].length, 2);
	}
});

test("a long reversed rib crossing a tiny viewport is retained", () => {
	const l = makeLayout(`# effect\n## top\n## ${"long cause label ".repeat(16)}`);
	const child = l.root.children[1];
	child.color = "rib-test";
	const targetX = child.x + child.width;
	const ribX = targetX + 52;
	const midX = (ribX + targetX) / 2;
	const midY = (l.root.mid + child.mid) / 2;
	assert.ok(child.mid - l.root.mid > 100);
	const svg = fishboneLinks(l, windowAt(midX, midY, 1, 1));
	assert.match(svg, /stroke="rib-test"/);
});
