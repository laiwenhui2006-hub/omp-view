/**
 * Pixel layout of the picture view: markmap-view 0.18's `_relayout` (MIT) on d3-flextree.
 *
 * Units are markmap's CSS pixels (16px font, 20px line); svg.ts scales them to the
 * terminal. Each node gets markmap's rect: `width` = content + 2·paddingX (0 for an empty
 * root, which is drawn as its circle alone), `height` = content height; siblings are
 * `spacingVertical` apart (twice that between cousins) plus the node's line width, and a
 * child starts `spacingHorizontal` past its parent's rect.
 */
import { flextree } from "d3-flextree";
import { CODE_PAD, LINE_PX, type Line, textPx, wrapRuns } from "./measure.ts";
import type { MarkmapOptions, MindNode, Run } from "./model.ts";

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
	/** Vertical centre, for keyboard navigation. */
	mid: number;
	/** paddingX on each side of the content (0 for an empty node). */
	padding: number;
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

export interface FlexOptions {
	maxWidth: number;
	paddingX: number;
	spacingHorizontal: number;
	spacingVertical: number;
	nodeMinHeight: number;
}

export function flexOptions(options: MarkmapOptions): FlexOptions {
	return {
		maxWidth: options.maxWidth ?? 0,
		paddingX: options.paddingX ?? 8,
		spacingHorizontal: options.spacingHorizontal ?? 80,
		spacingVertical: options.spacingVertical ?? 5,
		nodeMinHeight: options.nodeMinHeight ?? 16,
	};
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
	size: [number, number];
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
	const build = (node: MindNode, depth: number): Item => {
		const folded = collapsed.has(node.id) && node.children.length > 0;
		const { content, size } = measure(node, options);
		return {
			node,
			content,
			size,
			depth,
			hidden: folded ? countDescendants(node) : 0,
			children: folded ? [] : node.children.map(c => build(c, depth + 1)),
		};
	};
	const { paddingX, spacingHorizontal, spacingVertical } = options;
	const layout = flextree<Item>({
		children: d => (d.children.length ? d.children : null),
		nodeSize: n => {
			const [w, h] = n.data.size;
			return [h, w + (w ? paddingX * 2 : 0) + spacingHorizontal];
		},
		spacing: (a, b) => (a.parent === b.parent ? spacingVertical : spacingVertical * 2) + lineWidth(a.data.depth),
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
			width: n.ySize - spacingHorizontal,
			height,
			mid: y + height / 2,
			padding: n.ySize - spacingHorizontal > 0 ? paddingX : 0,
			content: n.data.content,
			hidden: n.data.hidden,
		};
		byId.set(box.node.id, box);
		box.children = (n.children ?? []).map(c => toBox(c, box));
		return box;
	};
	const root = toBox(top, undefined);
	const order = [...byId.values()].sort((a, b) => a.mid - b.mid || a.x - b.x);
	let x1 = Infinity;
	let y1 = Infinity;
	let x2 = -Infinity;
	let y2 = -Infinity;
	for (const b of order) {
		x1 = Math.min(x1, b.x);
		y1 = Math.min(y1, b.y);
		x2 = Math.max(x2, b.x + b.width);
		y2 = Math.max(y2, b.y + b.height + lineWidth(b.depth));
	}
	return { root, order, byId, x1, y1, x2, y2 };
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

/** Scroll `view` the least amount that brings `box` into sight, never past the map's bounds. */
export function followBox(layout: FlexLayout, view: PxView, box: Box): PxView {
	const m = Math.min(MARGIN, view.height / 4, view.width / 4);
	let { left, top } = view;
	const right = box.x + Math.max(box.width, 12);
	const bottom = box.y + box.height + 4;
	if (box.y - m < top) top = box.y - m;
	if (bottom + m > top + view.height) top = bottom + m - view.height;
	if (right + m > left + view.width) left = right + m - view.width;
	if (box.x - m < left) left = box.x - m;
	const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(v, Math.max(lo, hi)));
	left = clamp(left, layout.x1 - MARGIN, layout.x2 + MARGIN - view.width);
	top = clamp(top, layout.y1 - MARGIN, layout.y2 + MARGIN - view.height);
	return { ...view, left, top };
}

/** The opening view: the root at the left edge, vertically centred (or the map's top when it fits). */
export function initialView(layout: FlexLayout, width: number, height: number): PxView {
	const fits = layout.y2 - layout.y1 + 2 * MARGIN <= height;
	const top = fits ? (layout.y1 + layout.y2) / 2 - height / 2 : layout.root.mid - height / 2;
	return followBox(layout, { left: layout.x1 - MARGIN, top, width, height }, layout.root);
}
