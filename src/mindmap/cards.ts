/**
 * The card look of every picture layout but "classic": the root on a gradient, main branches
 * on solid colour, their children on a tint of it, deeper nodes as plain text; code blocks and
 * tables in outlined cards. Links run between the vertical centres of the cards, and a folded
 * node carries a badge with the number of nodes it hides.
 */
import { drawContent, escapeXml, n, type SvgColours } from "./content.ts";
import { fishboneLinks } from "./fishbone.ts";
import { BADGE_GAP, badgeWidth, type Box, type FlexLayout } from "./flex.ts";
import { SANS } from "./measure.ts";
import { CARD_PALETTE, type MapStyle } from "./model.ts";
import type { Emphasis, Visible } from "./svg.ts";

/** Second stop of the root's gradient, for palettes the document does not replace. */
const ROOT_END = new Map<string, string>([
	[CARD_PALETTE.dark[0], "#8250ea"],
	[CARD_PALETTE.light[0], "#6d3fd1"],
]);

export function cardColours(text: string, dark: boolean): Omit<SvgColours, "accent" | "mark" | "muted"> {
	const highlight = { highlightBg: "#ffeaa7", highlightText: "#333333" };
	return dark
		? { text, open: "none", link: "#7dcfff", codeBg: "#ffffff1f", codeText: "#c0caf5", tick: "#16161e", ...highlight }
		: { text, open: "none", link: "#0b6bcb", codeBg: "#0000000f", codeText: "#444b6a", tick: "#ffffff", ...highlight };
}

const DARK_TEXT = "#16161e";

/** The more readable text colour on a solid `fill`; white when it is not a hex colour. */
export function textOn(fill: string): string {
	const hex = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(fill)?.[1];
	if (!hex) return "#ffffff";
	const step = hex.length / 3;
	const [r, g, b] = [0, 1, 2].map(i => {
		const part = hex.slice(i * step, (i + 1) * step);
		const v = Number.parseInt(step === 1 ? part + part : part, 16) / 255;
		return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
	}) as [number, number, number];
	// Equal WCAG contrast with white (luminance 1) and DARK_TEXT (0.008) lies at 0.197.
	return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.197 ? DARK_TEXT : "#ffffff";
}

/** Colours of a label on a solid `fill`: every text role takes the one that reads there. */
function onSolid(c: SvgColours, fill: string): SvgColours {
	const text = textOn(fill);
	return { ...c, text, muted: text, link: text, codeText: text, codeBg: text === DARK_TEXT ? "#0000001f" : "#ffffff2e", tick: escapeXml(fill) };
}

const RIBBON_STEPS = 32;

/**
 * An S-curve between two points narrowing from `from` to `to`, offset along its normals:
 * offsetting vertically instead would pinch it where it is steep.
 */
function ribbon(x0: number, y0: number, x1: number, y1: number, from: number, to: number): string {
	const mx = (x0 + x1) / 2;
	const near: string[] = [];
	const far: string[] = [];
	for (let i = 0; i <= RIBBON_STEPS; i++) {
		const t = i / RIBBON_STEPS;
		const u = 1 - t;
		const x = u ** 3 * x0 + 3 * u * t * mx + t ** 3 * x1;
		const y = u * u * (u + 3 * t) * y0 + t * t * (t + 3 * u) * y1;
		const dx = u * u * (mx - x0) + t * t * (x1 - mx);
		const dy = 2 * u * t * (y1 - y0);
		const half = (from + (to - from) * t) / 2 / (Math.hypot(dx, dy) || 1);
		near.push(`${n(x - dy * half)},${n(y + dx * half)}`);
		far.push(`${n(x + dy * half)},${n(y - dx * half)}`);
	}
	return `M${near.join("L")}L${far.reverse().join("L")}Z`;
}

/** Whether a node hangs off the left side of its parent (the left half of "balanced"). */
const leftward = (b: Box) => b.parent !== undefined && b.x < b.parent.x;

function curvedLinks(layout: FlexLayout, visible: Visible, limbs: string[], twigs: string[]): void {
	for (const b of layout.order) {
		for (const child of b.children) {
			const left = leftward(child);
			const sx = left ? b.x : b.x + b.width;
			const tx = left ? child.x + child.width : child.x;
			if (!visible(sx, b.mid, tx, child.mid)) continue;
			const color = escapeXml(child.color);
			if (b === layout.root) limbs.push(`<path d="${ribbon(sx, b.mid, tx, child.mid, 6, 2.6)}" fill="${color}"/>`);
			else {
				const mx = n((sx + tx) / 2);
				twigs.push(`<path d="M${n(sx)},${n(b.mid)}C${mx},${n(b.mid)} ${mx},${n(child.mid)} ${n(tx)},${n(child.mid)}" fill="none" stroke="${color}" stroke-width="2"/>`);
			}
		}
	}
}

/** One shared trunk per parent, with a rounded elbow into each child. */
function trunkLinks(layout: FlexLayout, visible: Visible, limbs: string[], twigs: string[]): void {
	for (const b of layout.order) {
		if (!b.children.length) continue;
		const out = b === layout.root ? limbs : twigs;
		const width = b === layout.root ? 3 : 2;
		const sx = b.x + b.width;
		const sy = b.mid;
		const tx = b.children[0]!.x; // structureLayout puts all siblings in the same column.
		const trunkX = (sx + tx) / 2;
		const elbow = Math.min(10, (tx - trunkX) / 2);
		const elbowStart = (ty: number) => ty - Math.sign(ty - sy) * Math.min(elbow, Math.abs(ty - sy));
		let top = sy;
		let bottom = sy;
		for (const child of b.children) {
			const start = elbowStart(child.mid);
			top = Math.min(top, start);
			bottom = Math.max(bottom, start);
		}
		const color = escapeXml(b.color);
		if (visible(sx, sy, trunkX, sy)) out.push(`<path d="M${n(sx)},${n(sy)}H${n(trunkX)}" fill="none" stroke="${color}" stroke-width="${width}"/>`);
		if (top !== bottom && visible(trunkX, top, trunkX, bottom))
			out.push(`<path d="M${n(trunkX)},${n(top)}V${n(bottom)}" fill="none" stroke="${color}" stroke-width="${width}"/>`);
		for (const child of b.children) {
			const ty = child.mid;
			const start = elbowStart(ty);
			if (!visible(trunkX, start, tx, ty)) continue;
			const bend = start === ty ? "" : `Q${n(trunkX)},${n(ty)} ${n(trunkX + Math.abs(ty - start))},${n(ty)}`;
			out.push(`<path d="M${n(trunkX)},${n(start)}${bend}H${n(tx)}" fill="none" stroke="${escapeXml(child.color)}" stroke-width="${width}"/>`);
		}
	}
}

export function drawCards(layout: FlexLayout, visible: Visible, { selectedId, matches }: Emphasis, c: SvgColours, style: MapStyle): string {
	const limbs: string[] = [];
	const twigs: string[] = [];
	const cards: string[] = [];
	const labels: string[] = [];
	if (style === "fishbone") limbs.push(fishboneLinks(layout, visible));
	else if (style === "tree") trunkLinks(layout, visible, limbs, twigs);
	else curvedLinks(layout, visible, limbs, twigs);

	const rootEnd = ROOT_END.get(layout.root.color);
	for (const b of layout.order) {
		const badge = b.hidden ? badgeWidth(b.hidden) : 0;
		if (!visible(b.x - BADGE_GAP - badge, b.y - 8, b.x + b.width + BADGE_GAP + badge, b.y + b.height + 8)) continue;
		const color = escapeXml(b.color);
		const block = b.content.type !== "text";
		const radius = block ? 8 : Math.min(b.height / 2, b.depth === 1 ? 14 : 10);
		const rect = (grow: number, paint: string) =>
			cards.push(`<rect x="${n(b.x - grow)}" y="${n(b.y - grow)}" width="${n(b.width + 2 * grow)}" height="${n(b.height + 2 * grow)}" rx="${n(radius + grow)}" ${paint}/>`);

		const selected = b.node.id === selectedId;
		if (selected || matches.has(b.node.id)) {
			const paint = selected ? c.accent : c.mark;
			rect(3.5, `fill="${paint}" fill-opacity="0.2" stroke="${paint}" stroke-width="${selected ? 2 : 1.2}"`);
		}
		let inner = c;
		if (block) rect(0, `fill="${color}" fill-opacity="0.07" stroke="${color}" stroke-opacity="0.4" stroke-width="1"`);
		else if (b.depth <= 2) {
			rect(0, `fill="${b === layout.root && rootEnd ? "url(#root)" : color}"`);
			inner = onSolid(c, b.color);
		} else if (b.depth === 3) rect(0, `fill="${color}" fill-opacity="0.15"`);

		if (badge) {
			// A fishbone rib meets the right edge of its cause.
			const left = style === "fishbone" ? b.depth === 2 : leftward(b);
			const x = left ? b.x - BADGE_GAP - badge : b.x + b.width + BADGE_GAP;
			cards.push(
				`<rect x="${n(x)}" y="${n(b.mid - 9)}" width="${badge}" height="18" rx="9" fill="${color}" fill-opacity="0.2" stroke="${color}"/>`,
				`<text x="${n(x + badge / 2)}" y="${n(b.mid + 4.2)}" text-anchor="middle" font-family="${SANS}" font-size="12" font-weight="700" fill="${color}">${b.hidden}</text>`,
			);
		}
		const label: string[] = [];
		const size = { width: (b.width - 2 * b.padX) / b.scale, height: (b.height - 2 * b.padY) / b.scale };
		drawContent(b.content, 0, 0, size, inner, label, color);
		const zoom = b.scale === 1 ? "" : ` scale(${b.scale})`;
		labels.push(`<g transform="translate(${n(b.x + b.padX)},${n(b.y + b.padY)})${zoom}" fill="${inner.text}">${label.join("")}</g>`);
	}
	const gradient = rootEnd
		? `<defs><linearGradient id="root" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${escapeXml(layout.root.color)}"/><stop offset="1" stop-color="${rootEnd}"/></linearGradient></defs>`
		: "";
	return [
		gradient,
		// Group opacity: links leaving one card overlap, and must not add up.
		twigs.length ? `<g opacity="0.8">${twigs.join("")}</g>` : "",
		limbs.join(""),
		cards.join(""),
		`<g font-family="${SANS}" font-size="16" xml:space="preserve">${labels.join("")}</g>`,
	].join("");
}
