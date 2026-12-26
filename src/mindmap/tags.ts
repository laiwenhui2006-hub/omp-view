/**
 * Jump labels: one or two letters on every node in sight, typed to select it. In the picture
 * they keep their size on the screen at any zoom; where that leaves no room for all of them,
 * nodes nearer the root go first and the rest stay unlabelled.
 */
import { textOn } from "./cards.ts";
import { n, type SvgColours } from "./content.ts";
import type { Box, FlexLayout, PxView } from "./flex.ts";
import type { Layout, Viewport } from "./layout.ts";
import { MONO } from "./measure.ts";

/** Home row first: the shortest labels come from the front, the first letters of pairs from the end. */
const KEYS = "asdfghjklqwertyuiopzxcvbnm";
const MAX_TAGS = KEYS.length ** 2;

/** `count` labels (at most {@link MAX_TAGS}), none a prefix of another, as many single letters as possible. */
export function tagLabels(count: number): string[] {
	const pairs = Math.max(0, Math.ceil((count - KEYS.length) / (KEYS.length - 1)));
	const singles = [...KEYS.slice(0, KEYS.length - pairs)];
	return [...singles, ...[...KEYS.slice(KEYS.length - pairs)].flatMap(a => [...KEYS].map(b => a + b))].slice(0, count);
}

function assign(nodes: { node: { id: string }; depth: number }[]): Map<string, string> {
	const labels = tagLabels(Math.min(nodes.length, MAX_TAGS));
	return new Map(labels.map((label, i) => [nodes[i]!.node.id, label]));
}

/** Centre and size of a label on the box's left edge, kept inside the view; `row` is a terminal row in layout units. */
function spot(box: Box, view: PxView, row: number, letters: number) {
	const width = (0.4 + 0.42 * letters) * row;
	const height = 0.95 * row;
	const within = (v: number, from: number, size: number, own: number) => Math.max(from + own / 2, Math.min(v, from + size - own / 2));
	return {
		x: within(box.x, view.left, view.width, width),
		y: within(box.y + Math.min(box.height / 2, 0.6 * row), view.top, view.height, height),
		width,
		height,
	};
}

/** Labels for the boxes in `view` except the selected one. */
export function pictureTags(layout: FlexLayout, view: PxView, row: number, selectedId: string): Map<string, string> {
	const placed: { x: number; y: number }[] = [];
	const inSight = layout.order.filter(
		b =>
			b.node.id !== selectedId &&
			b.x < view.left + view.width && b.x + b.width > view.left && b.y < view.top + view.height && b.y + b.height > view.top,
	);
	return assign(
		inSight
			.sort((a, b) => a.depth - b.depth)
			.filter(box => {
				const { x, y, width, height } = spot(box, view, row, 2);
				if (placed.some(p => Math.abs(p.x - x) < width && Math.abs(p.y - y) < height)) return false;
				placed.push({ x, y });
				return true;
			}),
	);
}

/** Labels for the text view's nodes in `view` except the selected one. */
export function textTags(layout: Layout, view: Viewport, selectedId: string): Map<string, string> {
	return assign(
		layout.order
			.filter(p => p.node.id !== selectedId && p.y >= view.top && p.y < view.top + view.height && p.x < view.left + view.width - 1 && p.x + p.w > view.left)
			.sort((a, b) => a.depth - b.depth),
	);
}

/** `labels` as SVG over the picture. */
export function drawTags(layout: FlexLayout, view: PxView, row: number, labels: ReadonlyMap<string, string>, c: SvgColours): string {
	const out: string[] = [];
	for (const [id, label] of labels) {
		const box = layout.byId.get(id);
		if (!box) continue;
		const { x, y, width, height } = spot(box, view, row, label.length);
		out.push(
			`<rect x="${n(x - width / 2)}" y="${n(y - height / 2)}" width="${n(width)}" height="${n(height)}" rx="${n(0.2 * row)}" fill="${c.mark}"/>`,
			`<text x="${n(x)}" y="${n(y + 0.24 * row)}">${label}</text>`,
		);
	}
	return `<g font-family="${MONO}" font-size="${n(0.7 * row)}" font-weight="bold" text-anchor="middle" fill="${textOn(c.mark)}">${out.join("")}</g>`;
}
