/**
 * A window onto a {@link FlexLayout} as SVG. Coordinates are layout pixels; the viewBox
 * scales them to the terminal. "classic" is drawn the way markmap-view 0.18 (MIT) draws a
 * map, i.e. what obsidian-mind-map shows: every node sits on a line of its colour
 * (width 1 + 3/2^depth), a parent's line ends in a circle (r 6, filled when folded), and a
 * horizontal cubic link runs from that circle to each child's line in the child's colour.
 * The other layouts are drawn as cards (cards.ts).
 */
import { drawCards } from "./cards.ts";
import { drawContent, escapeXml, n, type SvgColours } from "./content.ts";
import { type FlexLayout, lineWidth, type PxView } from "./flex.ts";
import { SANS } from "./measure.ts";
import type { MapStyle } from "./model.ts";
import { drawTags } from "./tags.ts";

/** markmap-view's dark-theme values (`.markmap-dark`), with the link and highlight colours of its base theme. */
export function markmapColours(text: string, dark: boolean): Omit<SvgColours, "accent" | "mark" | "muted"> {
	return dark
		? { text, open: "#444444", link: "#0097e6", codeBg: "#1a1b26", codeText: "#dddddd", highlightBg: "#ffeaa7", highlightText: "#333333", tick: "#ffffff" }
		: { text, open: "#ffffff", link: "#0097e6", codeBg: "#f0f0f0", codeText: "#555555", highlightBg: "#ffeaa7", highlightText: "#333333", tick: "#ffffff" };
}

/** Whether the box spanned by two corners comes near the window. */
export type Visible = (x1: number, y1: number, x2: number, y2: number) => boolean;

/** What to emphasize: the selected node and the search matches. */
export interface Emphasis {
	selectedId: string | undefined;
	matches: ReadonlySet<string>;
}

function drawMarkmap(layout: FlexLayout, visible: Visible, { selectedId, matches }: Emphasis, c: SvgColours): string {
	const links: string[] = [];
	const lines: string[] = [];
	const circles: string[] = [];
	const marks: string[] = [];
	const labels: string[] = [];
	for (const b of layout.order) {
		const lw = lineWidth(b.depth);
		const sx = b.x + b.width;
		const sy = b.y + b.height + lw / 2;
		for (const child of b.children) {
			const tx = child.x;
			const ty = child.y + child.height + lineWidth(child.depth) / 2;
			if (!visible(sx, sy, tx, ty)) continue;
			const mx = (sx + tx) / 2;
			links.push(`<path d="M${n(sx)},${n(sy)}C${n(mx)},${n(sy)} ${n(mx)},${n(ty)} ${n(tx)},${n(ty)}" stroke="${escapeXml(child.color)}" stroke-width="${n(lineWidth(child.depth))}"/>`);
		}
		if (!visible(b.x - 8, b.y - 8, b.x + b.width + 8, b.y + b.height + 8)) continue;
		const color = escapeXml(b.color);
		if (b.width > 0) lines.push(`<line x1="${n(b.x - 1)}" y1="${n(sy)}" x2="${n(sx + 2)}" y2="${n(sy)}" stroke="${color}" stroke-width="${n(lw)}"/>`);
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
		drawContent(b.content, b.x + b.padX, b.y, { width: b.width - 2 * b.padX, height: b.height }, c, labels);
	}
	return [
		marks.join(""),
		`<g fill="none">${links.join("")}${lines.join("")}</g>`,
		circles.join(""),
		`<g font-family="${SANS}" font-size="16" fill="${c.text}" xml:space="preserve">${labels.join("")}</g>`,
	].join("");
}

/** Room around the window in which shapes are still drawn. */
const SLACK = 40;

export function mindmapSvg(
	layout: FlexLayout,
	view: PxView,
	pixels: { w: number; h: number },
	selectedId: string | undefined,
	matches: ReadonlySet<string>,
	colours: SvgColours,
	style: MapStyle = "classic",
	background?: string,
	/** Jump labels by node id, and the height of a terminal row in layout units. */
	tags?: { labels: ReadonlyMap<string, string>; row: number },
): string {
	// Palette and node colours may come from user-configured front matter.
	const c = Object.fromEntries(Object.entries(colours).map(([key, value]) => [key, escapeXml(value)])) as unknown as SvgColours;
	const left = view.left - SLACK;
	const top = view.top - SLACK;
	const right = view.left + view.width + SLACK;
	const bottom = view.top + view.height + SLACK;
	const visible: Visible = (x1, y1, x2, y2) =>
		Math.max(x1, x2) >= left && Math.min(x1, x2) <= right && Math.max(y1, y2) >= top && Math.min(y1, y2) <= bottom;
	const emphasis = { selectedId, matches };
	return [
		`<svg xmlns="http://www.w3.org/2000/svg" width="${pixels.w}" height="${pixels.h}" viewBox="${n(view.left)} ${n(view.top)} ${n(view.width)} ${n(view.height)}">`,
		background ? `<rect x="${n(left)}" y="${n(top)}" width="${n(right - left)}" height="${n(bottom - top)}" fill="${escapeXml(background)}"/>` : "",
		style === "classic" ? drawMarkmap(layout, visible, emphasis, c) : drawCards(layout, visible, emphasis, c, style),
		tags ? drawTags(layout, view, tags.row, tags.labels, c) : "",
		"</svg>",
	].join("");
}
