/**
 * The document behind the map, cut into one passage per node for the reading pane.
 *
 * A node owns the source lines from its own first line to the next node's, so walking the
 * passages in order reads every line once: also the paragraphs, quotes and long blocks the
 * map leaves out. Lines before the first node belong to the root; front matter to nobody.
 */
import { stripVTControlCharacters } from "node:util";
import { safeText } from "../documents.ts";
import { markdownLines, type Theme } from "../tui.ts";
import type { MindNode, ParsedDoc } from "./model.ts";

export interface Passage {
	node: MindNode;
	/** 0-based first source line. */
	line: number;
	/** Markdown ready to render on its own; "" when the node has no lines of its own. */
	text: string;
}

const NEWLINE = /\r\n?|\n/;
const FENCE = /^\s*(`{3,}|~{3,})/;
/** A link reference definition; footnotes and prose that merely starts like one are not. */
const DEFINITION = /^ {0,3}\[(?!\^)[^\]]+\]:\s*\S+(?:\s+["'(].*)?\s*$/;

/** Columns of leading white space (tab stops every 4), as Markdown counts them. */
function indentOf(line: string): number {
	let columns = 0;
	for (const ch of line) {
		if (ch === " ") columns++;
		else if (ch === "\t") columns += 4 - (columns % 4);
		else break;
	}
	return columns;
}

/** Every node of the map in document order with the source lines it owns. */
export function passages(source: string, doc: ParsedDoc): Passage[] {
	const lines = source.split(NEWLINE);
	const definitions = lines.filter(line => DEFINITION.test(line)).join("\n");
	const nodes: MindNode[] = [];
	const visit = (node: MindNode) => {
		nodes.push(node);
		node.children.forEach(visit);
	};
	doc.root.children.forEach(visit);
	// A heading inside a list item hangs beside the list, so tree order may differ from line order.
	nodes.sort((a, b) => a.line - b.line);
	nodes.unshift(doc.root);
	return nodes.map((node, i) => {
		const line = i === 0 ? doc.bodyLine : node.line;
		const own = lines.slice(line, nodes[i + 1]?.line ?? lines.length);
		const first = own.find(l => l.trim()) ?? "";
		// Nested blocks stand at the margin; an indented code block keeps the 4 columns that make it one.
		const indented = node.kind === "code" && !FENCE.test(first);
		const margin = indentOf(first) - (indented ? 4 : 0);
		const text = own
			.map(l => " ".repeat(Math.max(0, indentOf(l) - margin)) + l.replace(/^[ \t]*/, ""))
			.join("\n")
			.trimEnd();
		return { node, line, text: text && definitions && node.kind !== "code" ? `${text}\n\n${definitions}` : text };
	});
}

/** `passage` as styled rows of at most `width` cells; code and tables wrap instead of being cut. */
export function passageRows(passage: Passage, width: number, theme: Theme): string[] {
	const rows = markdownLines(safeText(passage.text), width, theme);
	while (rows.length && !stripVTControlCharacters(rows[rows.length - 1]!).trim()) rows.pop();
	return rows;
}
