/**
 * Text view: mind-map tree → left-to-right layout on the terminal cell grid.
 *
 * Each visible node sits on one row; a parent sits on the middle row between its first
 * and last child. Widths are terminal cells (wide CJK graphemes take two), so columns line
 * up in any terminal that agrees with pi-tui's width table. Connectors take markmap's
 * node colours (links in the child's colour); labels keep their inline Markdown styles.
 * The picture view lays out in pixels instead (flex.ts).
 */
import { singleLine, stripControl } from "@oh-my-pi/pi-tui/text/sanitize";
import { pieces } from "@oh-my-pi/pi-tui/text/width";
import { type MindNode, type NodeKind, plainText, type Run } from "./model.ts";

export const MAX_LABEL_CELLS = 36;
/** Columns from a parent label's end to its children: " ─┬─". */
export const TEXT_GUTTER = 4;

export type Role = NodeKind | "line" | "more" | "tag";
export type RunStyle = Omit<Run, "text">;

export interface Placed {
	node: MindNode;
	parent: Placed | undefined;
	depth: number;
	color: string;
	x: number;
	y: number;
	/** Row, for keyboard navigation shared with the picture view. */
	mid: number;
	/** Label cells, including the hidden-descendant marker. */
	w: number;
	/** Display label (truncated, styled) and the hidden-descendant marker (" +N" when collapsed, else ""). */
	label: Run[];
	more: string;
	children: Placed[];
}

export interface Cell {
	ch: string;
	role: Role;
	color: string;
	id?: string;
	style?: RunStyle;
}

/** `null` marks the second cell of a wide grapheme; `undefined` is blank. */
type GridCell = Cell | null | undefined;

export interface Layout {
	root: Placed;
	/** Visible nodes in reading order (row, then column). */
	order: Placed[];
	byId: Map<string, Placed>;
	width: number;
	height: number;
	rows: GridCell[][];
}

export interface CellAttrs {
	role: Role;
	color: string;
	selected: boolean;
	match: boolean;
	style?: RunStyle;
}

const clean = (text: string) => singleLine(stripControl(text));

/** One-line, control-free text of a node (search, breadcrumbs, text labels). */
export function displayText(node: MindNode): string {
	switch (node.kind) {
		case "code": {
			const first = node.code?.lines.find(l => l.trim()) ?? "";
			return clean(`${node.code?.lang ? `⟨${node.code.lang}⟩ ` : ""}${first.trim()}`) || "⟨code⟩";
		}
		case "table":
			return clean(`▦ ${(node.table?.header ?? []).map(plainText).join(" │ ")}`);
		case "image":
			return clean(`▣ ${plainText(node.runs)}`);
		default: {
			const text = clean(plainText(node.runs)).trim();
			const box = node.checked === undefined ? "" : node.checked ? "☑ " : "☐ ";
			return box + text || (node.kind === "root" ? "◯" : "（空）");
		}
	}
}

/** The node's label as styled runs on one line. */
function labelRuns(node: MindNode): Run[] {
	if (node.kind !== "root" && node.kind !== "heading" && node.kind !== "item") {
		return [{ text: displayText(node), code: node.kind === "code" || undefined }];
	}
	const runs = node.runs.map(r => ({ ...r, text: clean(r.text) })).filter(r => r.text);
	if (runs.length === 0) return [{ text: displayText(node) }];
	if (node.checked !== undefined) runs.unshift({ text: node.checked ? "☑ " : "☐ " });
	return runs;
}

function cellsOf(text: string): { text: string; width: number }[] {
	return pieces(text).filter(p => !p.escape && p.width > 0);
}

function widthOf(text: string): number {
	let w = 0;
	for (const p of cellsOf(text)) w += p.width;
	return w;
}

/** Cut styled runs to `max` cells, ending in "…" when cut. */
function truncateRuns(runs: Run[], max: number): Run[] {
	let total = 0;
	for (const r of runs) total += widthOf(r.text);
	if (total <= max) return runs;
	const out: Run[] = [];
	let width = 0;
	for (const run of runs) {
		let text = "";
		for (const p of cellsOf(run.text)) {
			if (width + p.width > max - 1) break;
			text += p.text;
			width += p.width;
		}
		if (text) out.push({ ...run, text });
		if (text !== run.text) break;
	}
	out.push({ text: "…" });
	return out;
}

function countDescendants(node: MindNode): number {
	let n = 0;
	for (const child of node.children) n += 1 + countDescendants(child);
	return n;
}

export function labelOf(node: MindNode, collapsed: boolean): { label: Run[]; more: string } {
	const label = truncateRuns(labelRuns(node), MAX_LABEL_CELLS);
	const hidden = collapsed ? countDescendants(node) : 0;
	return { label, more: hidden > 0 ? ` +${hidden}` : "" };
}

export function layoutTree(tree: MindNode, collapsed: ReadonlySet<string>, colours: ReadonlyMap<string, string>): Layout {
	let nextRow = 0;
	const byId = new Map<string, Placed>();
	const gutter = TEXT_GUTTER;

	const place = (node: MindNode, parent: Placed | undefined, depth: number, x: number): Placed => {
		const isCollapsed = collapsed.has(node.id) && node.children.length > 0;
		const { label, more } = labelOf(node, isCollapsed);
		const w = label.reduce((a, r) => a + widthOf(r.text), 0) + widthOf(more);
		const color = colours.get(node.id) ?? "#888888";
		const placed: Placed = { node, parent, depth, color, x, y: 0, mid: 0, w, label, more, children: [] };
		byId.set(node.id, placed);
		const kids = isCollapsed ? [] : node.children;
		if (kids.length === 0) {
			placed.y = placed.mid = nextRow++;
			return placed;
		}
		kids.forEach((kid, i) => {
			// A blank row between the root's subtrees keeps the main branches apart; leaf runs stay dense.
			if (depth === 0 && i > 0 && (kid.children.length > 0 || kids[i - 1]!.children.length > 0)) nextRow++;
			placed.children.push(place(kid, placed, depth + 1, x + w + gutter));
		});
		placed.y = placed.mid = Math.floor((placed.children[0]!.y + placed.children[placed.children.length - 1]!.y) / 2);
		return placed;
	};

	const root = place(tree, undefined, 0, 0);
	const height = Math.max(nextRow, 1);
	let width = 0;
	for (const p of byId.values()) width = Math.max(width, p.x + p.w + (p.children.length ? gutter : 0));
	const rows: GridCell[][] = Array.from({ length: height }, () => new Array<GridCell>(width));

	const put = (y: number, x: number, text: string, role: Role, color: string, id?: string, style?: RunStyle): number => {
		let col = x;
		for (const p of cellsOf(text)) {
			rows[y]![col] = { ch: p.text, role, color, id, style };
			if (p.width === 2) rows[y]![col + 1] = null;
			col += p.width;
		}
		return col;
	};

	for (const p of byId.values()) {
		let col = p.x;
		for (const run of p.label) {
			const { text, ...style } = run;
			col = put(p.y, col, text, p.node.kind, p.color, p.node.id, Object.keys(style).length ? style : undefined);
		}
		if (p.more) put(p.y, col, p.more, "more", p.color, p.node.id);
		if (p.children.length === 0) continue;
		const kids = p.children;
		const first = kids[0]!.y;
		const last = kids[kids.length - 1]!.y;
		const jx = p.x + p.w + gutter - 2;
		for (let x = p.x + p.w + 1; x < jx; x++) put(p.y, x, "─", "line", p.color);
		for (let y = first; y <= last; y++) {
			const child = kids.find(c => c.y === y);
			const isParent = y === p.y;
			let ch = "│";
			if (first === last) ch = "─";
			else if (y === first) ch = isParent ? "┬" : "╭";
			else if (y === last) ch = isParent ? "┴" : "╰";
			else if (child && isParent) ch = "┼";
			else if (child) ch = "├";
			else if (isParent) ch = "┤";
			// As in markmap, every link is its child's colour: a trunk cell belongs to the nearest
			// child whose link passes through it (the one on its side, away from the parent).
			const owner =
				child ??
				(isParent
					? undefined
					: y < p.y
						? kids.findLast(c => c.y < y)
						: kids.find(c => c.y > y));
			put(y, jx, ch, "line", owner?.color ?? p.color);
			if (child) for (let x = jx + 1; x < child.x; x++) put(y, x, "─", "line", child.color);
		}
	}

	const order = [...byId.values()].sort((a, b) => a.y - b.y || a.x - b.x);
	return { root, order, byId, width, height, rows };
}

export interface Viewport {
	top: number;
	left: number;
	width: number;
	height: number;
}

/** Scroll `view` the least amount that brings `p`'s whole label into sight (with a margin); without `p` only keep it on the map. */
export function follow(layout: Layout, view: Viewport, p?: Placed): Viewport {
	let { top, left } = view;
	if (p) {
		const margin = Math.min(2, Math.floor(view.height / 4));
		if (p.y < top + margin) top = p.y - margin;
		if (p.y >= top + view.height - margin) top = p.y - view.height + margin + 1;
		if (p.x < left) left = p.x;
		if (p.x + p.w > left + view.width) left = Math.min(p.x, p.x + p.w - view.width);
	}
	top = Math.max(0, Math.min(top, layout.height - view.height));
	left = Math.max(0, Math.min(left, layout.width - view.width));
	return { ...view, top: Math.max(0, top), left: Math.max(0, left) };
}

/** The label nearest the view's centre when `p` is out of sight, else undefined. */
export function strandedPlace(layout: Layout, view: Viewport, p: Placed): Placed | undefined {
	if (p.y >= view.top && p.y < view.top + view.height && p.x < view.left + view.width && p.x + p.w > view.left) return undefined;
	const x = view.left + view.width / 2;
	const y = view.top + view.height / 2;
	// A row is about two columns tall.
	const distance = (q: Placed) => Math.hypot(q.x + q.w / 2 - x, (q.y - y) * 2);
	return layout.order.reduce((a, b) => (distance(b) < distance(a) ? b : a));
}

function styleKey(s: RunStyle | undefined): string {
	return s ? `${s.bold}${s.italic}${s.code}${s.strike}${s.mark}${s.math}${!!s.link}` : "";
}

/**
 * The rows of `layout` inside `view`, each exactly `view.width` cells. `paint` styles a
 * run of cells sharing the same attributes (identity in tests). `tags` are written over the
 * start of their nodes' labels.
 */
export function renderViewport(
	layout: Layout,
	view: Viewport,
	selectedId: string | undefined,
	matches: ReadonlySet<string>,
	paint: (text: string, attrs: CellAttrs | undefined) => string,
	tags?: ReadonlyMap<string, string>,
): string[] {
	const out: string[] = [];
	const tagged = new Map<number, GridCell[]>();
	for (const [id, tag] of tags ?? []) {
		const p = layout.byId.get(id);
		if (!p) continue;
		const row = tagged.get(p.y) ?? layout.rows[p.y]!.slice();
		tagged.set(p.y, row);
		const from = Math.max(p.x, view.left);
		// Half of a wide character covered by the tag leaves a blank.
		if (row[from] === null) row[from - 1] = undefined;
		if (row[from + tag.length] === null) row[from + tag.length] = undefined;
		for (let i = 0; i < tag.length; i++) row[from + i] = { ch: tag[i]!, role: "tag", color: p.color };
	}
	for (let r = 0; r < view.height; r++) {
		const row = tagged.get(view.top + r) ?? layout.rows[view.top + r];
		let line = "";
		let run = "";
		let runKey = "";
		let runAttrs: CellAttrs | undefined;
		const flush = () => {
			if (run) line += paint(run, runAttrs);
			run = "";
		};
		for (let c = 0; c < view.width; c++) {
			const col = view.left + c;
			const cell = row?.[col];
			let ch = " ";
			let attrs: CellAttrs | undefined;
			if (cell === null) {
				// Second half of a wide grapheme cut by the left edge.
				if (c > 0) continue;
			} else if (cell) {
				const wide = row![col + 1] === null;
				if (!(wide && c === view.width - 1)) {
					ch = cell.ch;
					attrs = {
						role: cell.role,
						color: cell.color,
						selected: cell.id !== undefined && cell.id === selectedId && cell.role !== "line",
						match: cell.id !== undefined && matches.has(cell.id) && cell.role !== "line",
						style: cell.style,
					};
				}
			}
			const key = attrs ? `${attrs.role}|${attrs.color}|${attrs.selected}|${attrs.match}|${styleKey(attrs.style)}` : "";
			if (key !== runKey) {
				flush();
				runKey = key;
				runAttrs = attrs;
			}
			run += ch;
		}
		flush();
		out.push(line);
	}
	return out;
}

/** Parent links over the whole tree, collapsed parts included (for search and reveal). */
export function parentIndex(tree: MindNode): Map<string, MindNode | undefined> {
	const parents = new Map<string, MindNode | undefined>();
	const visit = (node: MindNode, parent: MindNode | undefined) => {
		parents.set(node.id, parent);
		for (const child of node.children) visit(child, node);
	};
	visit(tree, undefined);
	return parents;
}

/** What to collapse so that only the way to `id` and everything under it is open; `parents` lists parents first. */
export function onlyBranch(id: string, parents: ReadonlyMap<string, MindNode | undefined>): Set<string> {
	const under = new Set([id]);
	const above = new Set<string>();
	for (let p = parents.get(id); p; p = parents.get(p.id)) above.add(p.id);
	const out = new Set<string>();
	for (const [child, parent] of parents) {
		if (!parent) continue;
		if (under.has(parent.id)) under.add(child);
		else if (!above.has(parent.id)) out.add(parent.id);
	}
	return out;
}

/** Ids of nodes at `depth` or deeper that have children: collapsing them shows `depth` levels. */
export function collapseFromDepth(tree: MindNode, depth: number): Set<string> {
	const out = new Set<string>();
	const visit = (node: MindNode, d: number) => {
		if (d >= depth && node.children.length > 0) out.add(node.id);
		for (const child of node.children) visit(child, d + 1);
	};
	visit(tree, 0);
	return out;
}
