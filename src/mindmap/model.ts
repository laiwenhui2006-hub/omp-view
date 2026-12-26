/**
 * The mind-map document model shared by the Markdown parser (markdown.ts), the text
 * layout (layout.ts) and the picture renderer (flex.ts, svg.ts).
 *
 * Node selection follows markmap (as used by obsidian-mind-map): headings, list items,
 * fenced/indented code, tables and image-only paragraphs become nodes; other paragraphs,
 * block quotes and rules do not.
 */

/** One styled stretch of inline text. `text` may contain "\n" (a hard or soft line break). */
export interface Run {
	text: string;
	bold?: boolean;
	italic?: boolean;
	/** Inline `code`. */
	code?: boolean;
	strike?: boolean;
	/** ==highlight== */
	mark?: boolean;
	/** `$…$` TeX source, shown verbatim. */
	math?: boolean;
	/** Link target: a URL, or `wiki:<target>` for an Obsidian [[target|alias]] link. */
	link?: string;
}

export type NodeKind = "root" | "heading" | "item" | "code" | "table" | "image";

export type Align = "left" | "center" | "right" | null;

export interface MindNode {
	/** Stable across edits elsewhere in the document; the root is always "root". */
	id: string;
	kind: NodeKind;
	/** Inline content: the label of root/heading/item, the alt text of an image. Empty for code and table. */
	runs: Run[];
	/** Task list item state: false for `- [ ]`, true for `- [x]`; absent otherwise. */
	checked?: boolean;
	/** Heading level 1–6 (heading nodes, and a root promoted from a heading). */
	level?: number;
	code?: { lang: string; lines: string[] };
	table?: { header: Run[][]; rows: Run[][][]; align: Align[] };
	/** Image source (image nodes). */
	src?: string;
	/** markmap magic comment: 1 = `<!-- markmap: fold -->`, 2 = `<!-- markmap: foldAll -->`. */
	fold: 0 | 1 | 2;
	/** 0-based source line where the node's block starts (front matter included in the count). */
	line: number;
	children: MindNode[];
}

/** Picture layouts, in the order used by the viewer's layout switch. */
export const MAP_STYLES = ["balanced", "branch", "tree", "fishbone", "classic"] as const;
export type MapStyle = (typeof MAP_STYLES)[number];

/** The `markmap:` front-matter options this viewer honours (markmap-view names and meanings). */
export interface MarkmapOptions {
	/** Viewer-specific picture layout; omitted or unknown values use balanced. */
	layout?: MapStyle;
	/** Levels shown expanded at open; -1 or absent = all. Root is level 1. */
	initialExpandLevel?: number;
	/** Nodes deeper than this level take their ancestor's colour. */
	colorFreezeLevel?: number;
	/** Wrap labels wider than this many pixels (at markmap's 16px font); 0 = no wrap, absent = the picture layout's own limit. */
	maxWidth?: number;
	/** Colour list replacing the built-in palette (one entry = every node that colour). */
	color?: string[];
	spacingHorizontal?: number;
	spacingVertical?: number;
	paddingX?: number;
	nodeMinHeight?: number;
}

export interface ParsedDoc {
	root: MindNode;
	options: MarkmapOptions;
	/** Front-matter `title`, if any. */
	title?: string;
	/** 0-based source line after the front matter. */
	bodyLine: number;
}

/** The runs as plain text (line breaks kept). */
export function plainText(runs: readonly Run[]): string {
	return runs.map(r => r.text).join("");
}

/** d3 `schemeCategory10`, markmap's default node colours. */
export const CATEGORY10 = [
	"#1f77b4",
	"#ff7f0e",
	"#2ca02c",
	"#d62728",
	"#9467bd",
	"#8c564b",
	"#e377c2",
	"#7f7f7f",
	"#bcbd22",
	"#17becf",
] as const;

/** Colours of the card layouts, the root's first: light enough for dark terminals, deep enough for light ones. */
export const CARD_PALETTE = {
	dark: ["#5468e8", "#7aa2f7", "#ff9e64", "#9ece6a", "#f7768e", "#bb9af7", "#2ac3de", "#e0af68", "#73daca"],
	light: ["#2f55d4", "#3461c9", "#b4530a", "#3f7a1f", "#c22f55", "#7a45c9", "#0b7490", "#8a6100", "#0f766e"],
} as const;

/**
 * markmap-view's colouring: an ordinal scale over each node's path, fed in pre-order over
 * the whole tree (folded parts included), so folding never recolours. With
 * `colorFreezeLevel` n, paths are cut to n levels (root = level 1), so deeper nodes take
 * their level-n ancestor's colour.
 */
export function nodeColours(root: MindNode, options: MarkmapOptions, builtin: readonly string[] = CATEGORY10): Map<string, string> {
	const palette = options.color?.length ? options.color : builtin;
	const freeze = options.colorFreezeLevel && options.colorFreezeLevel > 0 ? options.colorFreezeLevel : Infinity;
	const scale = new Map<string, number>();
	const out = new Map<string, string>();
	const visit = (node: MindNode, path: string[]) => {
		const key = path.slice(0, freeze).join("/");
		let index = scale.get(key);
		if (index === undefined) scale.set(key, (index = scale.size));
		out.set(node.id, palette[index % palette.length]!);
		for (const child of node.children) visit(child, [...path, child.id]);
	};
	visit(root, [root.id]);
	return out;
}

/**
 * Ids folded when the map opens (markmap-view `_initializeData`): nodes marked
 * `<!-- markmap: fold -->`, every descendant of a `foldAll` node, and with
 * `initialExpandLevel` n ≥ 0 every node at level n or deeper (root = level 1).
 * Only nodes with children are listed.
 */
export function initialFolded(root: MindNode, options: MarkmapOptions): Set<string> {
	const level = options.initialExpandLevel ?? -1;
	const out = new Set<string>();
	const visit = (node: MindNode, depth: number, inFoldAll: boolean) => {
		if (node.children.length > 0 && (node.fold > 0 || inFoldAll || (level >= 0 && depth >= level))) out.add(node.id);
		for (const child of node.children) visit(child, depth + 1, inFoldAll || node.fold === 2);
	};
	visit(root, 1, false);
	return out;
}
