/**
 * What a node shows, as SVG: text with its inline Markdown styles (links underlined, inline
 * code on a code background, ==marks== highlighted), code blocks and tables. Shared by the
 * markmap look (svg.ts) and the card look (cards.ts).
 */
import { CELL_PAD, CHECKBOX_PX, type Content, ROW_PX } from "./flex.ts";
import { CODE_FONT_PX, CODE_PAD, type Line, LINE_PX, MONO, runPx } from "./measure.ts";
import type { Run } from "./model.ts";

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
	/** Tick drawn on a checked task box, which is filled with `link`. */
	tick: string;
}

/** Escape for XML text and attributes, dropping the control characters XML 1.0 forbids. */
export function escapeXml(text: string): string {
	return text
		.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "")
		.replace(/[&<>"]/g, ch => (ch === "&" ? "&amp;" : ch === "<" ? "&lt;" : ch === ">" ? "&gt;" : "&quot;"));
}

/** Coordinates to a tenth of a pixel. */
export const n = (v: number) => Math.round(v * 10) / 10;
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

/**
 * Draw `content` with its top-left corner at (x, y). Code blocks sit on a `codeBg` rect of
 * `size` and tables on a grid, unless `card` names the colour of a card already drawn around
 * them: then code needs no background and a table is ruled horizontally in that colour.
 */
export function drawContent(content: Content, x: number, y: number, size: { width: number; height: number }, c: SvgColours, out: string[], card?: string): void {
	if (content.type === "text") {
		if (content.checked !== undefined) {
			const fill = content.checked ? c.link : "none";
			const stroke = content.checked ? c.link : c.muted;
			out.push(`<rect x="${n(x + 1)}" y="${n(y + 3.5)}" width="13" height="13" rx="2.5" fill="${fill}" stroke="${stroke}" stroke-width="1.3"/>`);
			if (content.checked)
				out.push(`<path d="M${n(x + 4)},${n(y + 10)}l3,3l5,-6" fill="none" stroke="${c.tick}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`);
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
		if (!card) out.push(`<rect x="${n(x)}" y="${n(y)}" width="${n(size.width)}" height="${n(size.height)}" rx="3" fill="${c.codeBg}"/>`);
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
	if (card) {
		for (let r = 1; r <= rows.length; r++)
			out.push(`<path d="M${n(x)},${n(y + r * ROW_PX)}H${n(x + width)}" fill="none" stroke="${card}" stroke-opacity="${r === 1 ? 0.7 : 0.2}" stroke-width="${r === 1 ? 1.4 : 1}"/>`);
	} else {
		const grid: string[] = [`<rect x="${n(x)}" y="${n(y)}" width="${n(width)}" height="${n(height)}"/>`];
		let cx = x;
		for (const w of columns.slice(0, -1)) {
			cx += w;
			grid.push(`<line x1="${n(cx)}" y1="${n(y)}" x2="${n(cx)}" y2="${n(y + height)}"/>`);
		}
		for (let r = 1; r <= rows.length; r++) grid.push(`<line x1="${n(x)}" y1="${n(y + r * ROW_PX)}" x2="${n(x + width)}" y2="${n(y + r * ROW_PX)}"/>`);
		out.push(`<g fill="none" stroke="${c.text}" stroke-opacity="0.45" stroke-width="1">${grid.join("")}</g>`);
	}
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
