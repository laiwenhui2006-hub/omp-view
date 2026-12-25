import assert from "node:assert/strict";
import { test } from "node:test";
import { balancedLayout } from "../src/mindmap/balanced.ts";
import { textOn } from "../src/mindmap/cards.ts";
import { flexLayout, flexOptions, initialView, lineWidth, type FlexLayout } from "../src/mindmap/flex.ts";
import { parseMarkdown } from "../src/mindmap/markdown.ts";
import { fishboneLayout } from "../src/mindmap/fishbone.ts";
import { CARD_PALETTE, MAP_STYLES, type MapStyle, nodeColours } from "../src/mindmap/model.ts";
import { structureLayout } from "../src/mindmap/structure.ts";
import { markmapColours, mindmapSvg } from "../src/mindmap/svg.ts";

const palette = { ...markmapColours("#eeeeee", true), muted: "#888888", accent: "#0000ff", mark: "#ffff00" };
const round = (v: number) => Math.round(v * 10) / 10;
const makeLayout = (md: string, style: MapStyle, folded?: string): FlexLayout => {
	const root = parseMarkdown(md).root;
	const collapsed = new Set(root.children.filter(child => child.runs.some(run => run.text === folded)).map(child => child.id));
	const base = flexLayout(root, collapsed, nodeColours(root, {}), flexOptions({}, style));
	return style === "balanced" ? balancedLayout(base, 26) : style === "tree" ? structureLayout(base) : style === "fishbone" ? fishboneLayout(base) : base;
};
const fullView = (layout: FlexLayout) => ({ left: layout.x1 - 50, top: layout.y1 - 50, width: layout.x2 - layout.x1 + 100, height: layout.y2 - layout.y1 + 100 });

test("structure aligns levels while preserving topology, navigation geometry and the source", () => {
	const original = makeLayout("# Root\n## Short\n- child one\n## A significantly wider heading\n- child two\n  - deep", "branch");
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

test("balanced spreads main branches over both sides without overlaps, away from the root", () => {
	const layout = makeLayout("# Root\n## A\n- a1\n- a2\n  - deep\n## B\n\n```sh\nnpm test\n```\n## C\n- c1\n## D\n- d1\n- a rather long item that has to wrap because it is wider than the limit of a card label", "balanced");
	const { root } = layout;
	const isLeft = root.children.map(child => child.x < root.x);
	assert.deepEqual(isLeft, [...isLeft].sort(), "document order: right side first, then left");
	assert.ok(isLeft.includes(true) && isLeft.includes(false));
	for (const [i, a] of layout.order.entries()) {
		if (a.parent) {
			const left = a.x < root.x;
			assert.ok(left ? a.x + a.width < a.parent.x : a.x > a.parent.x + a.parent.width);
		}
		assert.ok(a.x >= layout.x1 && a.x + a.width <= layout.x2 && a.y >= layout.y1 && a.y + a.height <= layout.y2);
		for (const b of layout.order.slice(i + 1))
			assert.ok(a.x + a.width <= b.x || b.x + b.width <= a.x || a.y + a.height <= b.y || b.y + b.height <= a.y);
	}
});

test("a picture that fits is centred, a larger one opens on its root", () => {
	const layout = makeLayout("# Root\n## A\n- a\n## B\n- b", "balanced");
	const roomy = initialView(layout, 4000, 3000);
	assert.ok(Math.abs(roomy.left + 2000 - (layout.x1 + layout.x2) / 2) < 1e-6);
	assert.ok(Math.abs(roomy.top + 1500 - (layout.y1 + layout.y2) / 2) < 1e-6);
	const { root } = layout;
	const tight = initialView(layout, root.width + 100, root.height + 20);
	assert.ok(tight.left < root.x && tight.left + tight.width > root.x + root.width);
});

test("cards keep rich labels and selection, and count what a folded node hides", () => {
	for (const style of MAP_STYLES.filter(s => s !== "classic")) {
		const layout = makeLayout("# Root\n## Parent\n- [linked](https://example.com)\n## Folded\n- hidden\n  - hidden too", style, "Folded");
		const folded = layout.order.find(box => box.hidden)!;
		const svg = mindmapSvg(layout, fullView(layout), { w: 800, h: 600 }, folded.node.id, new Set(), palette, style);
		assert.match(svg, /stroke="#0000ff" stroke-width="2"/);
		assert.match(svg, /text-decoration="underline"[^>]*>linked<\/text>/);
		assert.match(svg, />2<\/text>/);
		assert.doesNotMatch(svg, />hidden/);
	}
});

test("text on solid cards reads on every built-in colour", () => {
	const luminance = (hex: string) => [0.2126, 0.7152, 0.0722].reduce((sum, weight, i) => {
		const v = Number.parseInt(hex.slice(1 + 2 * i, 3 + 2 * i), 16) / 255;
		return sum + weight * (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
	}, 0);
	for (const fill of [...CARD_PALETTE.dark, ...CARD_PALETTE.light]) {
		const [lo, hi] = [luminance(fill), luminance(textOn(fill))].sort((a, b) => a - b) as [number, number];
		assert.ok((hi + 0.05) / (lo + 0.05) >= 4.5, fill);
	}
	assert.equal(textOn("#ff0"), textOn("#ffff00"));
	assert.equal(textOn("teal"), "#ffffff");
});

test("structure draws one shared trunk per parent and rounded branches", () => {
	const layout = makeLayout("# Root\n- First\n- Second\n- Third", "tree");
	const root = layout.root;
	const trunkX = (root.x + root.width + root.children[0]!.x) / 2;
	const svg = mindmapSvg(layout, fullView(layout), { w: 800, h: 600 }, undefined, new Set(), palette, "tree");
	const trunks = [...svg.matchAll(/<path d="M([\d.-]+),([\d.-]+)V([\d.-]+)"/g)];
	assert.equal(trunks.filter(match => Number(match[1]) === round(trunkX)).length, 1);
	// The middle child is level with the root: its branch runs straight.
	assert.equal([...svg.matchAll(/<path d="M[\d.,-]+Q/g)].length, 2);
});

test("classic default is unchanged and crossing reversed links survive viewport culling", () => {
	const layout = makeLayout("# Root\n- Child", "classic");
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

test("node and palette colours cannot inject SVG attributes", () => {
	const layout = makeLayout("# Root\n- Child", "branch");
	layout.root.color = '#fff" onload="evil&';
	layout.root.children[0]!.color = '#000" onload="evil&';
	const unsafe = { ...palette, text: '#eee" onload="evil&', accent: '#abc" onload="evil&' };
	for (const style of MAP_STYLES) {
		const svg = mindmapSvg(layout, fullView(layout), { w: 800, h: 600 }, layout.root.node.id, new Set(), unsafe, style);
		assert.doesNotMatch(svg, /" onload="evil/);
		assert.match(svg, /&quot; onload=&quot;evil&amp;/);
	}
});
