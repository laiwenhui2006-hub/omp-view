/**
 * Pixel layout of the picture view: markmap-view 0.18's `_relayout` (MIT) on d3-flextree.
 *
 * Units are markmap's CSS pixels (16px font, 20px line); svg.ts scales them to the
 * terminal. In the "classic" style each node gets markmap's rect: `width` = content +
 * 2·paddingX (0 for an empty root, which is drawn as its circle alone), `height` = content
 * height; siblings are `spacingVertical` apart (twice that between cousins) plus the node's
 * line width, and a child starts `spacingHorizontal` past its parent's rect. The other
 * styles draw cards, whose text size, padding and spacing shrink with depth ({@link CARDS}).
 */
import { flextree } from "d3-flextree";
import { CODE_PAD, LINE_PX, type Line, textPx, wrapRuns } from "./measure.ts";
import type { MapStyle, MarkmapOptions, MindNode, Run } from "./model.ts";

/** Code blocks and tables longer than this show their first lines and a "+N 行" note. */
export const MAX_BLOCK_ROWS = 12;
/** Code lines longer than this many characters are cut with "…". */
export const MAX_CODE_COLS = 72;
/** Room taken by a task checkbox before the label. */
export const CHECKBOX_PX = 20;
/** Horizontal padding inside table cells. */
export const CELL_PAD = 6;
export const ROW_PX = LINE_PX + 2;

export type Content =
	| { type: "text"; lines: Line[]; checked?: boolean; image?: boolean }
	| { type: "code"; lines: string[]; more: number }
	| { type: "table"; columns: number[]; header: Line[]; rows: Line[][]; more: number };

export interface Box {
	node: MindNode;
	parent: Box | undefined;
	children: Box[];
	/** markmap depth: root = 1. */
	depth: number;
	color: string;
	/** markmap's rect, top-left origin. */
	x: number;
	y: number;
	width: number;
	height: number;
	/** Vertical centre, for keyboard navigation and card links. */
	mid: number;
	/** Padding on each side of the content (0 for an empty node). */
	padX: number;
	padY: number;
	/** Size of the content relative to the 16px label font. */
	scale: number;
	content: Content;
	/** Descendants hidden by folding (0 when expanded or a leaf). */
	hidden: number;
}

export interface FlexLayout {
	root: Box;
	/** Visible nodes top to bottom, then left to right. */
	order: Box[];
	byId: Map<string, Box>;
	x1: number;
	y1: number;
	x2: number;
	y2: number;
}

/** Size and surroundings of the nodes at one depth. */
export interface Level {
	scale: number;
	padX: number;
	padY: number;
	/** From the node's rect to its children. */
	gapX: number;
	/** Between siblings; doubled between cousins. */
	gapY: number;
}

export interface FlexOptions {
	maxWidth: number;
	nodeMinHeight: number;
	/** Drawn as cards rather than on markmap's underlines. */
	cards: boolean;
	/** By depth from the root; the last entry serves all deeper nodes. */
	levels: readonly Level[];
}

const CLASSIC: readonly Level[] = [{ scale: 1, padX: 8, padY: 0, gapX: 80, gapY: 5 }];
const CARDS: readonly Level[] = [
	{ scale: 1.35, padX: 22, padY: 11, gapX: 84, gapY: 26 },
	{ scale: 1.1, padX: 14, padY: 6, gapX: 56, gapY: 26 },
	{ scale: 1, padX: 10, padY: 4, gapX: 44, gapY: 10 },
	{ scale: 1, padX: 6, padY: 2, gapX: 44, gapY: 6 },
];
/** Code and table cards, at any depth. */
const BLOCK_CARD = { scale: 1, padX: 10, padY: 8 };
/** Width at which card labels wrap unless the document sets `maxWidth`. */
const CARD_MAX_WIDTH = 420;
/** Diameter of the dot standing for an empty root among cards. */
const ROOT_DOT = 18;

export function flexOptions(options: MarkmapOptions, style: MapStyle = "classic"): FlexOptions {
	const cards = style !== "classic";
	return {
		maxWidth: options.maxWidth ?? (cards ? CARD_MAX_WIDTH : 0),
		nodeMinHeight: options.nodeMinHeight ?? (cards ? LINE_PX : 16),
		cards,
		levels: (cards ? CARDS : CLASSIC).map(level => ({
			...level,
			padX: options.paddingX ?? level.padX,
			gapX: options.spacingHorizontal ?? level.gapX,
			gapY: options.spacingVertical ?? level.gapY,
		})),
	};
}

/** Space between a folded card and the badge counting its hidden nodes. */
export const BADGE_GAP = 6;

export function badgeWidth(hidden: number): number {
	return 12 + 7 * String(hidden).length;
}

/** Extent of the drawn nodes: markmap's lines below them, or the badges beside folded cards. */
export function bounds(order: readonly Box[], cards = true): Pick<FlexLayout, "x1" | "y1" | "x2" | "y2"> {
	let x1 = Infinity;
	let y1 = Infinity;
	let x2 = -Infinity;
	let y2 = -Infinity;
	for (const b of order) {
		const beside = cards && b.hidden ? BADGE_GAP + badgeWidth(b.hidden) : 0;
		x1 = Math.min(x1, b.x - beside);
		y1 = Math.min(y1, b.y);
		x2 = Math.max(x2, b.x + b.width + beside);
		y2 = Math.max(y2, b.y + b.height + (cards ? 0 : lineWidth(b.depth)));
	}
	return { x1, y1, x2, y2 };
}

/** markmap's default `lineWidth`: 1 + 3 / 2^depth, root = depth 1. */
export function lineWidth(depth: number): number {
	return 1 + 3 / 2 ** depth;
}

function cut(text: string, max: number): string {
	const chars = [...text];
	return chars.length > max ? `${chars.slice(0, max - 1).join("")}…` : text;
}

function cellLine(runs: Run[]): Line {
	const flat = runs.map(r => ({ ...r, text: r.text.replace(/\n/g, " ") }));
	return wrapRuns(flat, 0)[0] ?? { runs: [], width: 0 };
}

/** What a node draws and its content size [width, height] before padding. */
export function measure(node: MindNode, options: FlexOptions): { content: Content; size: [number, number] } {
	if (node.kind === "code" && node.code) {
		const all = node.code.lines;
		const shown = all.length > MAX_BLOCK_ROWS ? all.slice(0, MAX_BLOCK_ROWS - 1) : all;
		const lines = shown.map(l => cut(l.replace(/\t/g, "  "), MAX_CODE_COLS));
		const more = all.length - shown.length;
		const rows = lines.length + (more ? 1 : 0);
		let width = 0;
		for (const l of lines) width = Math.max(width, textPx(l, { code: true }));
		if (more) width = Math.max(width, textPx(`… +${more} 行`, { code: true }));
		return { content: { type: "code", lines, more }, size: [width + CODE_PAD * 2, rows * LINE_PX + CODE_PAD * 2] };
	}
	if (node.kind === "table" && node.table) {
		const header = node.table.header.map(cellLine);
		const all = node.table.rows.map(r => r.map(cellLine));
		const rows = all.length > MAX_BLOCK_ROWS ? all.slice(0, MAX_BLOCK_ROWS - 1) : all;
		const more = all.length - rows.length;
		const columns: number[] = [];
		for (const row of [header, ...rows])
			row.forEach((cell, i) => (columns[i] = Math.max(columns[i] ?? 0, cell.width + CELL_PAD * 2)));
		const width = columns.reduce((a, b) => a + b, 0);
		const height = (1 + rows.length) * ROW_PX + (more ? LINE_PX : 0);
		return { content: { type: "table", columns, header, rows, more }, size: [width, height] };
	}
	const lines = node.runs.length ? wrapRuns(node.runs, options.maxWidth) : [];
	const lead = node.checked !== undefined || node.kind === "image" ? CHECKBOX_PX : 0;
	let width = 0;
	for (const l of lines) width = Math.max(width, l.width);
	if (lines.length || lead) width += lead;
	const height = Math.max(options.nodeMinHeight, Math.max(lines.length, lead ? 1 : 0) * LINE_PX);
	return {
		content: { type: "text", lines, checked: node.checked, image: node.kind === "image" },
		size: [width, height],
	};
}

interface Item {
	node: MindNode;
	content: Content;
	/** The node's rect, padding included. */
	size: [number, number];
	padX: number;
	padY: number;
	scale: number;
	depth: number;
	hidden: number;
	children: Item[];
}

function countDescendants(node: MindNode): number {
	let n = 0;
	for (const child of node.children) n += 1 + countDescendants(child);
	return n;
}

export function flexLayout(
	tree: MindNode,
	collapsed: ReadonlySet<string>,
	colours: ReadonlyMap<string, string>,
	options: FlexOptions,
): FlexLayout {
	const { cards, levels } = options;
	const level = (depth: number): Level => levels[Math.min(depth, levels.length) - 1]!;
	const card = (node: MindNode, depth: number): Pick<Item, "content" | "size" | "padX" | "padY" | "scale"> => {
		const block = node.kind === "code" || node.kind === "table";
		const { scale, padX, padY } = block && cards ? { ...level(depth), ...BLOCK_CARD } : level(depth);
		// Root and main branches are set in bold; inline code has no bold face to measure.
		const label = cards && depth <= 2 && !block ? { ...node, runs: node.runs.map(r => (r.code ? r : { ...r, bold: true })) } : node;
		const { content, size: [w, h] } = measure(label, options);
		if (w === 0) return { content, size: cards ? [ROOT_DOT, ROOT_DOT] : [0, h], padX: 0, padY: 0, scale };
		return { content, size: [w * scale + padX * 2, h * scale + padY * 2], padX, padY, scale };
	};
	const build = (node: MindNode, depth: number): Item => {
		const folded = collapsed.has(node.id) && node.children.length > 0;
		return {
			node,
			...card(node, depth),
			depth,
			hidden: folded ? countDescendants(node) : 0,
			children: folded ? [] : node.children.map(c => build(c, depth + 1)),
		};
	};
	const layout = flextree<Item>({
		children: d => (d.children.length ? d.children : null),
		nodeSize: n => {
			const [w, h] = n.data.size;
			return [h, w + level(n.data.depth).gapX];
		},
		spacing: (a, b) => {
			const { depth } = a.data;
			return level(depth).gapY * (a.parent === b.parent ? 1 : 2) + (cards ? 0 : lineWidth(depth));
		},
	});
	const top = layout.hierarchy(build(tree, 1));
	layout(top);

	const byId = new Map<string, Box>();
	const toBox = (n: (typeof top), parent: Box | undefined): Box => {
		const height = n.xSize;
		const y = n.x - height / 2;
		const box: Box = {
			node: n.data.node,
			parent,
			children: [],
			depth: n.data.depth,
			color: colours.get(n.data.node.id) ?? "#888888",
			x: n.y,
			y,
			width: n.data.size[0],
			height,
			mid: y + height / 2,
			padX: n.data.padX,
			padY: n.data.padY,
			scale: n.data.scale,
			content: n.data.content,
			hidden: n.data.hidden,
		};
		byId.set(box.node.id, box);
		box.children = (n.children ?? []).map(c => toBox(c, box));
		return box;
	};
	const root = toBox(top, undefined);
	const order = [...byId.values()].sort((a, b) => a.mid - b.mid || a.x - b.x);
	return { root, order, byId, ...bounds(order, cards) };
}

/** A window onto the layout, in layout pixels. */
export interface PxView {
	left: number;
	top: number;
	width: number;
	height: number;
}

/** Margin kept around the map's bounds and the selected node when scrolling. */
const MARGIN = 24;

/**
 * Scroll `view` the least amount that brings `box` into sight, never past the map's bounds; a
 * map that fits is centred. A box larger than the view shows its top left; without a box the
 * view stays where it was panned.
 */
export function followBox(layout: FlexLayout, view: PxView, box?: Box): PxView {
	let { left, top } = view;
	if (box) {
		const m = Math.min(MARGIN, view.height / 4, view.width / 4);
		const right = box.x + Math.max(box.width, 12);
		const bottom = box.y + box.height + 4;
		if (bottom + m > top + view.height) top = bottom + m - view.height;
		if (box.y - m < top) top = box.y - m;
		if (right + m > left + view.width) left = right + m - view.width;
		if (box.x - m < left) left = box.x - m;
	}
	const clamp = (v: number, lo: number, hi: number) => (hi < lo ? (lo + hi) / 2 : Math.max(lo, Math.min(v, hi)));
	left = clamp(left, layout.x1 - MARGIN, layout.x2 + MARGIN - view.width);
	top = clamp(top, layout.y1 - MARGIN, layout.y2 + MARGIN - view.height);
	return { ...view, left, top };
}

/** A view centred on `box` (at opening, the root) as far as the map's bounds allow. */
export function initialView(layout: FlexLayout, width: number, height: number, box = layout.root): PxView {
	return followBox(layout, { left: box.x + box.width / 2 - width / 2, top: box.mid - height / 2, width, height }, box);
}

/** Pixels per layout unit at which the whole map fits `width` by `height` pixels. */
export function fitScale(layout: FlexLayout, width: number, height: number): number {
	return Math.min(width / (layout.x2 - layout.x1 + 2 * MARGIN), height / (layout.y2 - layout.y1 + 2 * MARGIN));
}

/** The node whose centre is nearest the view's when `box` is out of sight, else undefined. */
export function strandedPick(layout: FlexLayout, view: PxView, box: Box): Box | undefined {
	const inSight =
		box.x < view.left + view.width && box.x + box.width > view.left && box.y < view.top + view.height && box.y + box.height > view.top;
	if (inSight) return undefined;
	const x = view.left + view.width / 2;
	const y = view.top + view.height / 2;
	const distance = (b: Box) => Math.hypot(b.x + b.width / 2 - x, b.mid - y);
	return layout.order.reduce((a, b) => (distance(b) < distance(a) ? b : a));
}
