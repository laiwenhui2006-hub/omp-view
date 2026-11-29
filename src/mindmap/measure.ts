/**
 * Text advance estimates for the picture renderer, in markmap's CSS pixels (16px label
 * font, 14px code font), and greedy line wrapping of styled runs.
 *
 * The rasterizer offers no text metrics, so widths come from the Helvetica advance table
 * (Adobe core-14 AFM), wide (CJK) graphemes at 1em, and monospace at 0.6em. The label font
 * stack starts with CJK families whose Latin glyphs track that table: with Helvetica or
 * Arial first, resvg drew `font-weight="700"` runs in the regular face.
 */
import { pieces } from "@oh-my-pi/pi-tui/text/width";
import type { Run } from "./model.ts";

export const FONT_PX = 16;
export const LINE_PX = 20;
export const CODE_FONT_PX = 14;
export const SANS = "'PingFang SC', 'Hiragino Sans GB', 'Noto Sans CJK SC', 'Microsoft YaHei', Helvetica, Arial, sans-serif";
export const MONO = "Menlo, 'SF Mono', Consolas, 'DejaVu Sans Mono', monospace";

/** Helvetica advances (1/1000 em) for U+0020…U+007E. */
const HELVETICA = [
	278, 278, 355, 556, 556, 889, 667, 191, 333, 333, 389, 584, 278, 333, 278, 278, 556, 556, 556, 556, 556, 556, 556, 556,
	556, 556, 278, 278, 584, 584, 584, 556, 1015, 667, 667, 722, 722, 667, 611, 778, 722, 278, 500, 667, 556, 833, 722,
	778, 667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 278, 278, 278, 469, 556, 333, 556, 556, 500, 556, 556,
	278, 556, 556, 222, 222, 500, 222, 833, 556, 556, 556, 556, 333, 500, 278, 556, 500, 722, 500, 500, 500, 334, 260,
	334, 584,
];

/** Advance of one narrow (single-cell) grapheme in ems. */
function narrowEm(text: string, mono: boolean): number {
	if (mono) return 0.6;
	const code = text.codePointAt(0) ?? 0;
	if (text.length === 1 && code >= 0x20 && code <= 0x7e) return HELVETICA[code - 0x20]! / 1000;
	return 0.556;
}

/** Font size a run is drawn at. */
export function runFontPx(run: Pick<Run, "code">): number {
	return run.code ? CODE_FONT_PX : FONT_PX;
}

/** Estimated width of `text` in a run's style, in pixels. Bold widens proportional glyphs only; CJK keeps 1em. */
export function textPx(text: string, run: Pick<Run, "code" | "bold">): number {
	let narrow = 0;
	let wide = 0;
	for (const p of pieces(text)) {
		if (p.escape || p.width === 0) continue;
		if (p.width === 2) wide += 1;
		else narrow += narrowEm(p.text, !!run.code);
	}
	return (narrow * (run.bold && !run.code ? 1.06 : 1) + wide) * runFontPx(run);
}

/** Horizontal padding drawn around inline code (markmap: padding .25em). */
export const CODE_PAD = 3.5;

/** Width of a run as drawn, padding of inline code included. */
export function runPx(run: Run): number {
	return textPx(run.text, run) + (run.code ? CODE_PAD * 2 : 0);
}

export interface Line {
	runs: Run[];
	width: number;
}

/** Break points: after spaces, and around every wide grapheme. */
function words(text: string): string[] {
	const out: string[] = [];
	let cur = "";
	for (const p of pieces(text)) {
		if (p.escape) continue;
		if (p.width === 2) {
			if (cur) out.push(cur);
			out.push(p.text);
			cur = "";
		} else {
			cur += p.text;
			if (p.text === " ") {
				out.push(cur);
				cur = "";
			}
		}
	}
	if (cur) out.push(cur);
	return out;
}

/**
 * Lay `runs` out in lines: "\n" always breaks; with `maxWidth` > 0, words move to a new
 * line once the current one would exceed it (a single longer word stays whole).
 */
export function wrapRuns(runs: readonly Run[], maxWidth: number): Line[] {
	const lines: Line[] = [{ runs: [], width: 0 }];
	const push = (run: Run, text: string) => {
		const line = lines[lines.length - 1]!;
		const last = line.runs[line.runs.length - 1];
		const piece = { ...run, text };
		if (last && last.text && styleKey(last) === styleKey(piece)) {
			line.width -= runPx(last);
			last.text += text;
			line.width += runPx(last);
		} else {
			line.runs.push(piece);
			line.width += runPx(piece);
		}
	};
	for (const run of runs) {
		const parts = run.text.split("\n");
		parts.forEach((part, i) => {
			if (i > 0) lines.push({ runs: [], width: 0 });
			for (const word of maxWidth > 0 ? words(part) : [part]) {
				if (!word) continue;
				const line = lines[lines.length - 1]!;
				const w = textPx(word, run);
				if (maxWidth > 0 && line.width > 0 && line.width + w > maxWidth && word.trim()) {
					const tail = line.runs[line.runs.length - 1];
					if (tail) {
						line.width -= runPx(tail);
						tail.text = tail.text.replace(/ +$/, "");
						line.width += runPx(tail);
					}
					lines.push({ runs: [], width: 0 });
				}
				push(run, word);
			}
		});
	}
	return lines;
}

function styleKey(run: Run): string {
	return `${run.bold}|${run.italic}|${run.code}|${run.strike}|${run.mark}|${run.math}|${run.link}`;
}
