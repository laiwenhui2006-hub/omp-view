/**
 * A window onto a {@link FlexLayout} drawn as SVG the way markmap-view 0.18 (MIT) draws a
 * map, i.e. what obsidian-mind-map shows: every node sits on a line of its colour
 * (width 1 + 3/2^depth), a parent's line ends in a circle (r 6, filled when folded), and a
 * horizontal cubic link runs from that circle to each child's line in the child's colour.
 * Labels keep their inline Markdown styles (links underlined in markmap's link colour,
 * inline code on a code background, ==marks== highlighted); code blocks and tables are
 * drawn as blocks. Coordinates are layout pixels; the viewBox scales them to the terminal.
 */
import { type Box, CELL_PAD, CHECKBOX_PX, type FlexLayout, lineWidth, type PxView, ROW_PX } from "./flex.ts";
import { CODE_FONT_PX, CODE_PAD, type Line, LINE_PX, MONO, runPx, SANS } from "./measure.ts";
import type { MapStyle, Run } from "./model.ts";
import { fishboneLinks } from "./fishbone.ts";

export interface SvgColours {
	text: string;
	muted: string;
	/** Selected node highlight. */
	accent: string;
	/** Search match highlight. */
	mark: string;
	/** Fill of an expanded node's circle (markmap's --markmap-circle-open-bg). */
	open: string;
	link: string;
	codeBg: string;
	codeText: string;
	/** ==mark== background and the text drawn on it. */
	highlightBg: string;
	highlightText: string;
}

/** markmap-view's dark-theme values (`.markmap-dark`), with the link and highlight colours of its base theme. */
export function markmapColours(text: string, dark: boolean): Omit<SvgColours, "accent" | "mark" | "muted"> {
	return dark
		? { text, open: "#444444", link: "#0097e6", codeBg: "#1a1b26", codeText: "#dddddd", highlightBg: "#ffeaa7", highlightText: "#333333" }
		: { text, open: "#ffffff", link: "#0097e6", codeBg: "#f0f0f0", codeText: "#555555", highlightBg: "#ffeaa7", highlightText: "#333333" };
}

/** Escape for XML text and attributes, dropping the control characters XML 1.0 forbids. */
function escapeXml(text: string): string {
	return text
		.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "")
		.replace(/[&<>"]/g, ch => (ch === "&" ? "&amp;" : ch === "<" ? "&lt;" : ch === ">" ? "&gt;" : "&quot;"));
}

const n = (v: number) => Math.round(v * 10) / 10;
/** Baseline of a 16px label line below its top. */
const BASELINE = 15;

/** One label line: each run placed at its estimated offset, so backgrounds match their text. */
function drawLine(line: Line, x: number, baseline: number, c: SvgColours, out: string[]): void {
	let at = x;
	for (const run of line.runs) {
		const w = runPx(run);
		if (run.code) out.push(`<rect x="${n(at)}" y="${n(baseline - 13)}" width="${n(w)}" height="17" rx="2" fill="${c.codeBg}"/>`);
		if (run.mark) out.push(`<rect x="${n(at)}" y="${n(baseline - 14)}" width="${n(w)}" height="19" fill="${c.highlightBg}"/>`);
		out.push(runText(run, run.code ? at + CODE_PAD : at, baseline, c));
		// Drawn rather than `line-through`: resvg takes the strikeout position from the CJK font, well above x-height.
		if (run.strike) {
			const colour = run.code ? c.codeText : run.mark ? c.highlightText : run.link ? c.link : c.text;
			out.push(`<line x1="${n(at)}" y1="${n(baseline - 5)}" x2="${n(at + w)}" y2="${n(baseline - 5)}" stroke="${colour}" stroke-width="1.2"/>`);
		}
		at += w;
	}
}

function runText(run: Run, x: number, y: number, c: SvgColours): string {
	const attrs: string[] = [];
	if (run.code) attrs.push(`font-family="${MONO}" font-size="${CODE_FONT_PX}" fill="${c.codeText}"`);
	else if (run.mark) attrs.push(`fill="${c.highlightText}"`);
	else if (run.link) attrs.push(`fill="${c.link}"`);
	if (run.math) attrs.push(`font-family="'Times New Roman', serif" font-style="italic"`);
	if (run.bold) attrs.push(`font-weight="700"`);
	if (run.italic) attrs.push(`font-style="italic"`);
	if (run.link) attrs.push(`text-decoration="underline"`);
	return `<text x="${n(x)}" y="${n(y)}"${attrs.length ? ` ${attrs.join(" ")}` : ""}>${escapeXml(run.text)}</text>`;
}

function drawContent(box: Box, x: number, c: SvgColours, out: string[]): void {
	const content = box.content;
	const y = box.y;
	if (content.type === "text") {
		if (content.checked !== undefined) {
			const fill = content.checked ? c.link : "none";
			const stroke = content.checked ? c.link : c.muted;
			out.push(`<rect x="${n(x + 1)}" y="${n(y + 3.5)}" width="13" height="13" rx="2.5" fill="${fill}" stroke="${stroke}" stroke-width="1.3"/>`);
			if (content.checked)
				out.push(`<path d="M${n(x + 4)},${n(y + 10)}l3,3l5,-6" fill="none" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`);
		} else if (content.image) {
			out.push(
				`<g fill="none" stroke="${c.muted}" stroke-width="1.3"><rect x="${n(x + 1)}" y="${n(y + 3.5)}" width="14" height="12" rx="2"/><path d="M${n(x + 3)},${n(y + 13.5)}l3.5,-4l2.5,2.5l2,-2l2,3.5"/></g>`,
			);
		}
		const lead = content.checked !== undefined || content.image ? CHECKBOX_PX : 0;
		content.lines.forEach((line, i) => drawLine(line, x + lead, y + BASELINE + i * LINE_PX, c, out));
		return;
	}
	if (content.type === "code") {
		const width = contentWidth(box);
		out.push(`<rect x="${n(x)}" y="${n(y)}" width="${n(width)}" height="${n(box.height)}" rx="3" fill="${c.codeBg}"/>`);
		const lines = content.lines.map(
			(l, i) =>
				`<text x="${n(x + CODE_PAD)}" y="${n(y + CODE_PAD + BASELINE - 1 + i * LINE_PX)}">${escapeXml(l)}</text>`,
		);
		if (content.more)
			lines.push(
				`<text x="${n(x + CODE_PAD)}" y="${n(y + CODE_PAD + BASELINE - 1 + content.lines.length * LINE_PX)}" fill="${c.muted}">… +${content.more} 行</text>`,
			);
		out.push(`<g font-family="${MONO}" font-size="${CODE_FONT_PX}" fill="${c.codeText}" xml:space="preserve">${lines.join("")}</g>`);
		return;
	}
	const { columns, header, rows, more } = content;
	const width = columns.reduce((a, b) => a + b, 0);
	const height = (1 + rows.length) * ROW_PX;
	const grid: string[] = [`<rect x="${n(x)}" y="${n(y)}" width="${n(width)}" height="${n(height)}"/>`];
	let cx = x;
	for (const w of columns.slice(0, -1)) {
		cx += w;
		grid.push(`<line x1="${n(cx)}" y1="${n(y)}" x2="${n(cx)}" y2="${n(y + height)}"/>`);
	}
	for (let r = 1; r <= rows.length; r++) grid.push(`<line x1="${n(x)}" y1="${n(y + r * ROW_PX)}" x2="${n(x + width)}" y2="${n(y + r * ROW_PX)}"/>`);
	out.push(`<g fill="none" stroke="${c.text}" stroke-opacity="0.45" stroke-width="1">${grid.join("")}</g>`);
	[header, ...rows].forEach((row, r) => {
		let at = x;
		row.forEach((cell, i) => {
			const line = r === 0 ? { ...cell, runs: cell.runs.map(run => ({ ...run, bold: true })) } : cell;
			drawLine(line, at + CELL_PAD, y + r * ROW_PX + 1 + BASELINE, c, out);
			at += columns[i] ?? 0;
		});
	});
	if (more) out.push(`<text x="${n(x + CELL_PAD)}" y="${n(y + height + BASELINE)}" fill="${c.muted}">… +${more} 行</text>`);
}

/** Content width of a code block: the rect minus markmap's paddingX on both sides. */
function contentWidth(box: Box): number {
	return box.width - 2 * box.padding;
}

export function mindmapSvg(
	layout: FlexLayout,
	view: PxView,
	pixels: { w: number; h: number },
	selectedId: string | undefined,
	matches: ReadonlySet<string>,
	c: SvgColours,
	style: MapStyle = "classic",
): string {
	// Palette and node colours may come from user-configured front matter.
	c = {
		text: escapeXml(c.text), muted: escapeXml(c.muted), accent: escapeXml(c.accent),
		mark: escapeXml(c.mark), open: escapeXml(c.open), link: escapeXml(c.link),
		codeBg: escapeXml(c.codeBg), codeText: escapeXml(c.codeText),
		highlightBg: escapeXml(c.highlightBg), highlightText: escapeXml(c.highlightText),
	};
	const slack = 40;
	const vx1 = view.left - slack;
	const vy1 = view.top - slack;
	const vx2 = view.left + view.width + slack;
	const vy2 = view.top + view.height + slack;
	const visible = (x1: number, y1: number, x2: number, y2: number) =>
		Math.max(x1, x2) >= vx1 && Math.min(x1, x2) <= vx2 && Math.max(y1, y2) >= vy1 && Math.min(y1, y2) <= vy2;
	const lineY = (b: Box) => b.y + b.height + lineWidth(b.depth) / 2;

	const links: string[] = [];
	const lines: string[] = [];
	const circles: string[] = [];
	const marks: string[] = [];
	const labels: string[] = [];
	const backgrounds: string[] = [];

	if (style === "fishbone") links.push(fishboneLinks(layout, view));

	for (const b of layout.order) {
		const sx = b.x + b.width;
		const sy = lineY(b);
		if (style === "tree" && b.children.length) {
			// One shared trunk per parent, with a rounded elbow into each child.
			const tx = b.children[0]!.x; // structureLayout puts all siblings in the same column.
			const trunkX = (sx + tx) / 2;
			const elbow = Math.min(8, Math.abs(tx - trunkX) / 2);
			const elbowStart = (ty: number) => ty - Math.sign(ty - sy) * Math.min(elbow, Math.abs(ty - sy));
			let top = sy, bottom = sy;
			for (const child of b.children) {
				const start = elbowStart(lineY(child));
				top = Math.min(top, start);
				bottom = Math.max(bottom, start);
			}
			if (visible(sx, sy, trunkX, sy))
				links.push(`<path d="M${n(sx)},${n(sy)}H${n(trunkX)}" stroke="${escapeXml(b.color)}" stroke-width="${n(lineWidth(b.depth))}"/>`);
			if (top !== bottom && visible(trunkX, top, trunkX, bottom))
				links.push(`<path d="M${n(trunkX)},${n(top)}V${n(bottom)}" stroke="${escapeXml(b.color)}" stroke-width="${n(lineWidth(b.depth))}"/>`);
			for (const child of b.children) {
				const ty = lineY(child);
				const start = elbowStart(ty);
				if (!visible(trunkX, start, child.x, ty)) continue;
				const d = start === ty
					? `M${n(trunkX)},${n(ty)}H${n(child.x)}`
					: `M${n(trunkX)},${n(start)}Q${n(trunkX)},${n(ty)} ${n(trunkX + Math.abs(ty - start))},${n(ty)}H${n(child.x)}`;
				links.push(`<path d="${d}" stroke="${escapeXml(child.color)}" stroke-width="${n(lineWidth(child.depth))}"/>`);
			}
		} else if (style !== "fishbone") {
			for (const child of b.children) {
				const tx = child.x;
				const ty = lineY(child);
				if (!visible(sx, sy, tx, ty)) continue;
				const mx = (sx + tx) / 2;
				const color = escapeXml(child.color);
				if (style === "branch") {
					const sourceWidth = lineWidth(b.depth) * 2;
					const targetWidth = lineWidth(child.depth);
					links.push(`<path d="M${n(sx)},${n(sy - sourceWidth / 2)}C${n(mx)},${n(sy - sourceWidth / 2)} ${n(mx)},${n(ty - targetWidth / 2)} ${n(tx)},${n(ty - targetWidth / 2)}L${n(tx)},${n(ty + targetWidth / 2)}C${n(mx)},${n(ty + targetWidth / 2)} ${n(mx)},${n(sy + sourceWidth / 2)} ${n(sx)},${n(sy + sourceWidth / 2)}Z" fill="${color}" stroke="none"/>`);
				} else {
					links.push(`<path d="M${n(sx)},${n(sy)}C${n(mx)},${n(sy)} ${n(mx)},${n(ty)} ${n(tx)},${n(ty)}" stroke="${color}" stroke-width="${n(lineWidth(child.depth))}"/>`);
				}
			}
		}
		if (!visible(b.x - 8, b.y - 8, b.x + b.width + 8, b.y + b.height + 8)) continue;
		const lw = lineWidth(b.depth);
		const color = escapeXml(b.color);
		if (style === "branch" && b === layout.root && b.width > 0)
			backgrounds.push(`<rect x="${n(b.x - 4)}" y="${n(b.y - 3)}" width="${n(b.width + 8)}" height="${n(b.height + 6)}" rx="6" fill="${color}" fill-opacity="0.12"/>`);
		if (b.width > 0) {
			const x1 = style === "fishbone" ? b.x : b.x - 1;
			const x2 = style === "fishbone" ? sx : sx + 2;
			lines.push(`<line x1="${n(x1)}" y1="${n(sy)}" x2="${n(x2)}" y2="${n(sy)}" stroke="${color}" stroke-width="${n(lw)}"/>`);
		}
		if (b.node.children.length > 0) {
			const fill = b.hidden > 0 ? color : c.open;
			circles.push(`<circle cx="${n(sx)}" cy="${n(sy)}" r="6" fill="${fill}" stroke="${color}" stroke-width="1.5"/>`);
		}
		const selected = b.node.id === selectedId;
		if (selected || matches.has(b.node.id)) {
			// markmap's highlight: the node rect grown by 4px.
			const fill = selected ? c.accent : c.mark;
			const pad = 4;
			const w = Math.max(b.width, 12);
			const outline = selected ? ` stroke="${fill}" stroke-width="1.5"` : "";
			marks.push(
				`<rect x="${n(b.x - pad)}" y="${n(b.y - pad)}" width="${n(w + 2 * pad)}" height="${n(b.height + lw + 2 * pad)}" rx="4" fill="${fill}" fill-opacity="${selected ? 0.22 : 0.3}"${outline}/>`,
			);
		}
		drawContent(b, b.x + b.padding, c, labels);
	}

	return [
		`<svg xmlns="http://www.w3.org/2000/svg" width="${pixels.w}" height="${pixels.h}" viewBox="${n(view.left)} ${n(view.top)} ${n(view.width)} ${n(view.height)}">`,
		backgrounds.join(""),
		marks.join(""),
		`<g fill="none">${links.join("")}${lines.join("")}</g>`,
		circles.join(""),
		`<g font-family="${SANS}" font-size="16" fill="${c.text}" xml:space="preserve">${labels.join("")}</g>`,
		"</svg>",
	].join("");
}
