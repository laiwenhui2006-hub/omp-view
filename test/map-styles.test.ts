import assert from "node:assert/strict";
import { test } from "node:test";
import { flexLayout, flexOptions, lineWidth, type FlexLayout } from "../src/mindmap/flex.ts";
import { parseMarkdown } from "../src/mindmap/markdown.ts";
import { fishboneLayout } from "../src/mindmap/fishbone.ts";
import { nodeColours } from "../src/mindmap/model.ts";
import { structureLayout } from "../src/mindmap/structure.ts";
import { markmapColours, mindmapSvg } from "../src/mindmap/svg.ts";

const palette = { ...markmapColours("#eeeeee", true), muted: "#888888", accent: "#0000ff", mark: "#ffff00" };
const round = (v: number) => Math.round(v * 10) / 10;
const makeLayout = (md: string, collapsed: ReadonlySet<string> = new Set()): FlexLayout => {
	const root = parseMarkdown(md).root;
	return flexLayout(root, collapsed, nodeColours(root, {}), flexOptions({}));
};
const fullView = (layout: FlexLayout) => ({ left: layout.x1 - 50, top: layout.y1 - 50, width: layout.x2 - layout.x1 + 100, height: layout.y2 - layout.y1 + 100 });

test("structure aligns levels while preserving topology, navigation geometry and the source", () => {
	const original = makeLayout("# Root\n## Short\n- child one\n## A significantly wider heading\n- child two\n  - deep");
	const oldXs = original.order.map(box => box.x);
	const layout = structureLayout(original);
	assert.deepEqual(original.order.map(box => box.x), oldXs);
	assert.equal(layout.byId.size, original.byId.size);
	for (const box of layout.order) {
		const source = original.byId.get(box.node.id)!;
		assert.notEqual(box, source);
		assert.equal(box.y, source.y);
		assert.equal(box.mid, source.mid);
		assert.deepEqual(box.children.map(child => child.node.id), source.children.map(child => child.node.id));
		if (box.parent) {
			assert.equal(box.parent, layout.byId.get(source.parent!.node.id));
			assert.ok(box.x > box.parent.x + box.parent.width);
		}
		for (const peer of layout.order.filter(other => other.depth === box.depth)) assert.equal(box.x, peer.x);
		assert.ok(box.x >= layout.x1 && box.x + box.width <= layout.x2);
	}
});

test("organic branches taper, retain rich labels and selection, and keep folded markers readable", () => {
	const root = parseMarkdown("# Root\n## Parent\n- [linked](https://example.com)\n## Folded\n- hidden").root;
	const folded = root.children.find(child => child.runs.some(run => run.text === "Folded"))!;
	const layout = flexLayout(root, new Set([folded.id]), nodeColours(root, {}), flexOptions({}));
	const svg = mindmapSvg(layout, fullView(layout), { w: 800, h: 600 }, folded.id, new Set(), palette, "branch");
	const path = svg.match(/<path d="M([^\"]+Z)" fill="[^\"]+" stroke="none"\/>/)?.[1];
	assert.ok(path);
	const match = path.match(/^([\d.-]+),([\d.-]+)C.*? ([\d.-]+),([\d.-]+)L([\d.-]+),([\d.-]+)C.*? ([\d.-]+),([\d.-]+)Z$/);
	assert.ok(match);
	assert.ok(Math.abs(Number(match[8]) - Number(match[2])) > Math.abs(Number(match[6]) - Number(match[4])));
	assert.match(svg, /fill-opacity="0\.12"/);
	assert.match(svg, /stroke="#0000ff" stroke-width="1\.5"/);
	assert.match(svg, /text-decoration="underline"[^>]*>linked<\/text>/);
	const box = layout.byId.get(folded.id)!;
	assert.ok(svg.includes(`cx="${round(box.x + box.width)}" cy="${round(box.y + box.height + lineWidth(box.depth) / 2)}" r="6" fill="${box.color}"`));
	assert.doesNotMatch(svg, />hidden<\/text>/);
});

test("structure draws one shared trunk per parent and rounded branches", () => {
	const layout = structureLayout(makeLayout("# Root\n- First\n- Second\n- Third"));
	const root = layout.root;
	const trunkX = (root.x + root.width + root.children[0]!.x) / 2;
	const svg = mindmapSvg(layout, fullView(layout), { w: 800, h: 600 }, undefined, new Set(), palette, "tree");
	const trunks = [...svg.matchAll(/<path d="M([\d.-]+),([\d.-]+)V([\d.-]+)"/g)];
	assert.equal(trunks.filter(match => Number(match[1]) === round(trunkX)).length, 1);
	assert.equal([...svg.matchAll(/<path d="M[\d.,-]+Q/g)].length, root.children.length);
});

test("classic default is unchanged and crossing reversed links survive viewport culling", () => {
	const layout = makeLayout("# Root\n- Child");
	const child = layout.root.children[0]!;
	child.x = layout.root.x - 500;
	const sx = layout.root.x + layout.root.width;
	const sy = layout.root.y + layout.root.height + lineWidth(layout.root.depth) / 2;
	const view = { left: (sx + child.x) / 2 - 5, top: sy - 5, width: 10, height: 10 };
	const args = [layout, view, { w: 200, h: 100 }, undefined, new Set<string>(), palette] as const;
	const classic = mindmapSvg(...args);
	assert.equal(classic, mindmapSvg(...args, "classic"));
	assert.match(classic, /<path d="M[^\"]+C[^\"]+" stroke=/);
});

test("fishbone labels, selection, underlines and fold markers share node geometry", () => {
	const root = parseMarkdown("# Root\n## Folded\n- hidden\n## Visible\n- leaf").root;
	const folded = root.children[0]!;
	const layout = fishboneLayout(flexLayout(root, new Set([folded.id]), nodeColours(root, {}), flexOptions({})));
	const svg = mindmapSvg(layout, fullView(layout), { w: 800, h: 600 }, folded.id, new Set(), palette, "fishbone");
	for (const box of layout.order) {
		const sy = round(box.y + box.height + lineWidth(box.depth) / 2);
		if (box.width > 0)
			assert.ok(svg.includes(`<line x1="${round(box.x)}" y1="${sy}" x2="${round(box.x + box.width)}" y2="${sy}"`));
		if (box.node.children.length)
			assert.ok(svg.includes(`cx="${round(box.x + box.width)}" cy="${sy}" r="6"`));
	}
	assert.match(svg, /stroke="#0000ff" stroke-width="1\.5"/);
	assert.match(svg, />leaf<\/text>/);
	assert.doesNotMatch(svg, />hidden<\/text>/);
});

test("node and palette colours cannot inject SVG attributes", () => {
	const layout = makeLayout("# Root\n- Child");
	layout.root.color = '#fff" onload="evil&';
	layout.root.children[0]!.color = '#000" onload="evil&';
	const unsafe = { ...palette, text: '#eee" onload="evil&', accent: '#abc" onload="evil&' };
	for (const style of ["classic", "branch", "tree"] as const) {
		const svg = mindmapSvg(layout, fullView(layout), { w: 800, h: 600 }, layout.root.node.id, new Set(), unsafe, style);
		assert.doesNotMatch(svg, /" onload="evil/);
		assert.match(svg, /&quot; onload=&quot;evil&amp;/);
	}
});
