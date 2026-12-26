/**
 * Markdown → {@link MindNode} tree with markmap's node rules (markmap-lib's transform,
 * which obsidian-mind-map uses), parsed by markdown-it with markmap's settings
 * (`html: true, breaks: true`, ==mark==):
 *
 * - headings nest by level; list items nest under the current heading and each other;
 * - fenced/indented code, tables and image-only paragraphs are nodes under the current
 *   heading or list item;
 * - other paragraphs, block quotes, HTML blocks and rules are not nodes; a list item keeps
 *   its first paragraph as its label;
 * - ordered items are numbered `start + index`; `[ ]`/`[x]` items become task nodes;
 * - `<!-- markmap: fold -->` / `foldAll` mark a node folded; front matter supplies `title`
 *   and the `markmap:` options;
 * - an empty root with one child is replaced by that child (one H1 = the root), and an
 *   empty root takes the front-matter title.
 *
 * Unlike markmap-html-parser 0.18 this keeps every node kind side by side: there a code
 * block or table in a section silently drops that section's list items.
 * Obsidian extras (obsidian-mind-map): `[[target|alias]]` becomes a link run.
 */
import { createHash } from "node:crypto";
import MarkdownIt from "markdown-it";
import type Token from "markdown-it/lib/token.mjs";
import markPlugin from "markdown-it-mark";
import { parse as parseYaml } from "yaml";
import type { Align, MarkmapOptions, MindNode, NodeKind, ParsedDoc, Run } from "./model.ts";
import { MAP_STYLES, plainText } from "./model.ts";

const md = new MarkdownIt({ html: true, breaks: true }).use(markPlugin);

const FRONT_MATTER = /^---[ \t]*\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/;
const MAGIC_COMMENT = /^<!--\s*markmap:\s*(\w+)\s*-->$/;
const WIKI_OR_MATH = /\[\[([^\]|\n]+?)(?:\|([^\]\n]+?))?\]\]|\$([^$\n]+?)\$/g;
const TASK = /^\[([ xX])\][ \t]+/;
const NUMERIC_OPTIONS = [
	"initialExpandLevel",
	"colorFreezeLevel",
	"maxWidth",
	"spacingHorizontal",
	"spacingVertical",
	"paddingX",
	"nodeMinHeight",
] as const;

type Style = Omit<Run, "text">;

function sameStyle(a: Style, b: Style): boolean {
	return (
		!a.bold === !b.bold &&
		!a.italic === !b.italic &&
		!a.code === !b.code &&
		!a.strike === !b.strike &&
		!a.mark === !b.mark &&
		!a.math === !b.math &&
		a.link === b.link
	);
}

function pushRun(runs: Run[], text: string, style: Style): void {
	if (!text) return;
	const last = runs[runs.length - 1];
	if (last && sameStyle(last, style)) last.text += text;
	else runs.push({ ...style, text });
}

/** Split plain-text runs on Obsidian wiki links and `$…$` math. */
function splitExtras(runs: Run[]): Run[] {
	const out: Run[] = [];
	for (const run of runs) {
		if (run.code || run.math || run.link) {
			pushRun(out, run.text, styleOf(run));
			continue;
		}
		const style = styleOf(run);
		let at = 0;
		for (const m of run.text.matchAll(WIKI_OR_MATH)) {
			pushRun(out, run.text.slice(at, m.index), style);
			if (m[3] !== undefined) pushRun(out, m[3], { ...style, math: true });
			else pushRun(out, (m[2] ?? m[1]!).trim(), { ...style, link: `wiki:${m[1]!.trim()}` });
			at = m.index + m[0].length;
		}
		pushRun(out, run.text.slice(at), style);
	}
	return out;
}

function styleOf(run: Run): Style {
	const { text: _text, ...style } = run;
	return style;
}

interface Inline {
	runs: Run[];
	fold: 0 | 1 | 2;
}

/** An inline token's children as runs, plus any markmap fold comment among them. */
function inlineOf(token: Token | undefined): Inline {
	const runs: Run[] = [];
	let fold: 0 | 1 | 2 = 0;
	const style: Style = {};
	const links: (string | undefined)[] = [];
	for (const t of token?.children ?? []) {
		switch (t.type) {
			case "text":
				pushRun(runs, t.content, style);
				break;
			case "softbreak":
			case "hardbreak":
				pushRun(runs, "\n", style);
				break;
			case "code_inline":
				pushRun(runs, t.content, { ...style, code: true });
				break;
			case "strong_open":
			case "strong_close":
				style.bold = t.type === "strong_open" || undefined;
				break;
			case "em_open":
			case "em_close":
				style.italic = t.type === "em_open" || undefined;
				break;
			case "s_open":
			case "s_close":
				style.strike = t.type === "s_open" || undefined;
				break;
			case "mark_open":
			case "mark_close":
				style.mark = t.type === "mark_open" || undefined;
				break;
			case "link_open":
				links.push(style.link);
				style.link = t.attrGet("href") ?? undefined;
				break;
			case "link_close":
				style.link = links.pop();
				break;
			case "image":
				pushRun(runs, t.content || "image", style);
				break;
			case "html_inline": {
				const magic = MAGIC_COMMENT.exec(t.content.trim())?.[1];
				if (magic === "foldAll") fold = 2;
				else if (magic === "fold" && fold === 0) fold = 1;
				else if (/^<br\s*\/?>$/i.test(t.content)) pushRun(runs, "\n", style);
				break;
			}
		}
	}
	for (const key of Object.keys(style) as (keyof Style)[]) if (style[key] === undefined) delete style[key];
	const cleaned = splitExtras(runs.map(r => Object.fromEntries(Object.entries(r).filter(([, v]) => v !== undefined)) as Run));
	// Trailing whitespace left by a removed comment ("item <!-- markmap: fold -->").
	const last = cleaned[cleaned.length - 1];
	if (last) {
		last.text = last.text.replace(/[ \t]+$/, "");
		if (!last.text) cleaned.pop();
	}
	return { runs: cleaned, fold };
}

/** A paragraph that is nothing but one image (markmap's `p>img:only-child`). */
function onlyImage(token: Token | undefined): Token | undefined {
	const kids = (token?.children ?? []).filter(t => !(t.type === "text" && !t.content.trim()));
	return kids.length === 1 && kids[0]!.type === "image" ? kids[0] : undefined;
}

function frontMatter(source: string): { body: string; offset: number; title?: string; options: MarkmapOptions } {
	const m = FRONT_MATTER.exec(source);
	if (!m) return { body: source, offset: 0, options: {} };
	const offset = m[0].split("\n").length - (m[0].endsWith("\n") ? 1 : 0);
	let data: unknown;
	try {
		data = parseYaml(m[1]!);
	} catch {
		data = undefined;
	}
	const record = data && typeof data === "object" ? (data as Record<string, unknown>) : {};
	const raw = record.markmap && typeof record.markmap === "object" ? (record.markmap as Record<string, unknown>) : {};
	const options: MarkmapOptions = {};
	const layout = MAP_STYLES.find(style => style === raw.layout);
	if (layout) options.layout = layout;
	for (const key of NUMERIC_OPTIONS) {
		const value = raw[key];
		if (typeof value === "number" && Number.isFinite(value)) options[key] = value;
	}
	const color = raw.color;
	if (typeof color === "string") options.color = [color];
	else if (Array.isArray(color) && color.every(c => typeof c === "string")) options.color = color as string[];
	const title = typeof record.title === "string" ? record.title : undefined;
	return { body: source.slice(m[0].length), offset, title, options };
}

/** Build the tree; ids are assigned afterwards from the final shape. */
function buildTree(tokens: Token[], offset: number): MindNode {
	const node = (kind: NodeKind, line: number, extra: Partial<MindNode> = {}): MindNode => ({
		id: "",
		kind,
		runs: [],
		fold: 0,
		line: line + offset,
		children: [],
		...extra,
	});
	const root = node("root", 0);
	root.line = 0;
	const headings: { level: number; node: MindNode }[] = [{ level: 0, node: root }];
	const items: { node: MindNode; labelled: boolean }[] = [];
	const lists: { ordered: boolean; next: number }[] = [];
	const container = () => items[items.length - 1]?.node ?? headings[headings.length - 1]!.node;
	const lineOf = (t: Token) => t.map?.[0] ?? 0;

	for (let i = 0; i < tokens.length; i++) {
		const t = tokens[i]!;
		switch (t.type) {
			case "heading_open": {
				const level = Number(t.tag.slice(1));
				while (headings[headings.length - 1]!.level >= level) headings.pop();
				const { runs, fold } = inlineOf(tokens[i + 1]);
				const h = node("heading", lineOf(t), { runs, fold, level });
				headings[headings.length - 1]!.node.children.push(h);
				headings.push({ level, node: h });
				i += 2;
				break;
			}
			case "bullet_list_open":
			case "ordered_list_open":
				lists.push({ ordered: t.type === "ordered_list_open", next: Number(t.attrGet("start") ?? 1) });
				break;
			case "bullet_list_close":
			case "ordered_list_close":
				lists.pop();
				break;
			case "list_item_open": {
				const li = node("item", lineOf(t));
				container().children.push(li);
				const list = lists[lists.length - 1];
				if (list?.ordered) li.runs.push({ text: `${list.next++}. ` });
				items.push({ node: li, labelled: false });
				break;
			}
			case "list_item_close":
				items.pop();
				break;
			case "paragraph_open": {
				const inline = tokens[i + 1];
				const item = items[items.length - 1];
				if (item && !item.labelled) {
					item.labelled = true;
					const { runs, fold } = inlineOf(inline);
					const task = runs[0] && !runs[0].code ? TASK.exec(runs[0].text) : null;
					if (task) {
						item.node.checked = task[1] !== " ";
						runs[0]!.text = runs[0]!.text.slice(task[0].length);
						if (!runs[0]!.text) runs.shift();
					}
					item.node.runs.push(...runs);
					item.node.fold = fold;
				} else {
					const image = onlyImage(inline);
					if (image) {
						container().children.push(
							node("image", lineOf(t), { runs: [{ text: image.content || "image" }], src: image.attrGet("src") ?? "" }),
						);
					}
				}
				i += 2;
				break;
			}
			case "fence":
			case "code_block": {
				const lines = t.content.replace(/\n$/, "").split("\n");
				const lang = t.type === "fence" ? (t.info.trim().split(/\s+/)[0] ?? "") : "";
				container().children.push(node("code", lineOf(t), { code: { lang, lines } }));
				if (items.length) items[items.length - 1]!.labelled = true;
				break;
			}
			case "table_open": {
				const header: Run[][] = [];
				const rows: Run[][][] = [];
				const align: Align[] = [];
				let row: Run[][] | undefined;
				let inHead = false;
				let j = i + 1;
				for (; j < tokens.length && tokens[j]!.type !== "table_close"; j++) {
					const c = tokens[j]!;
					if (c.type === "thead_open") inHead = true;
					else if (c.type === "thead_close") inHead = false;
					else if (c.type === "tr_open") row = inHead ? header : [];
					else if (c.type === "tr_close" && row && !inHead) rows.push(row);
					else if (c.type === "th_open" || c.type === "td_open") {
						if (c.type === "th_open") {
							const a = /text-align:(left|center|right)/.exec(c.attrGet("style") ?? "")?.[1];
							align.push((a as Align) ?? null);
						}
						row?.push(inlineOf(tokens[j + 1]).runs);
					}
				}
				container().children.push(node("table", lineOf(t), { table: { header, rows, align } }));
				if (items.length) items[items.length - 1]!.labelled = true;
				i = j;
				break;
			}
			case "blockquote_open": {
				// Not a markmap node, and neither is anything inside it.
				let depth = 1;
				while (depth > 0 && ++i < tokens.length) {
					if (tokens[i]!.type === "blockquote_open") depth++;
					else if (tokens[i]!.type === "blockquote_close") depth--;
				}
				break;
			}
		}
	}
	return root;
}

/** markmap-lib's cleanNode: drop empty wrappers around the real root. */
function clean(root: MindNode, title: string | undefined): MindNode {
	let r = root;
	while (r.runs.length === 0 && r.children.length === 1) r = r.children[0]!;
	while (r.children.length === 1 && r.children[0]!.runs.length === 0 && r.children[0]!.kind === "heading") {
		r = { ...r, children: r.children[0]!.children };
	}
	if (r.runs.length === 0 && title) r = { ...r, runs: [{ text: title }] };
	return { ...r, kind: "root" };
}

/**
 * Ids from the path of (kind, text) keys, with a counter for equal siblings: editing or
 * inserting elsewhere keeps a node's id, so fold state and selection survive reloads.
 */
function assignIds(node: MindNode, id: string): void {
	node.id = id;
	const seen = new Map<string, number>();
	for (const child of node.children) {
		const text =
			child.kind === "code" ? (child.code?.lines.join("\n") ?? "") : child.kind === "table" ? JSON.stringify(child.table?.header) : plainText(child.runs);
		const key = `${child.kind}:${createHash("sha1").update(text).digest("base64url").slice(0, 11)}`;
		const n = seen.get(key) ?? 0;
		seen.set(key, n + 1);
		assignIds(child, `${id}/${key}${n ? `~${n}` : ""}`);
	}
}

export function parseMarkdown(source: string): ParsedDoc {
	const fm = frontMatter(source);
	const root = clean(buildTree(md.parse(fm.body, {}), fm.offset), fm.title);
	assignIds(root, "root");
	return { root, options: fm.options, bodyLine: fm.offset, ...(fm.title ? { title: fm.title } : {}) };
}
