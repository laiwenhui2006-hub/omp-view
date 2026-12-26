/** Export of a whole mind map picture, folds as shown, to a PNG file beside its Markdown source. */
import { writeFile } from "node:fs/promises";
import * as path from "node:path";
import { rasterizeSvg } from "@oh-my-pi/pi-natives";
import type { SvgColours } from "./content.ts";
import type { FlexLayout, PxView } from "./flex.ts";
import type { MapStyle } from "./model.ts";
import { mindmapSvg } from "./svg.ts";

/** The rasterizer's surface cap (pixels). */
export const MAX_RASTER_PIXELS = 16_777_216;
/** Image pixels per layout pixel, unless the map is too large for it. */
const EXPORT_SCALE = 2;
/** Layout pixels left free around the map. */
const EXPORT_MARGIN = 32;

/** The window holding the whole map, and the largest picture of it within the rasterizer's cap. */
export function exportFrame(layout: FlexLayout): { view: PxView; pixels: { w: number; h: number }; scale: number } {
	const width = layout.x2 - layout.x1 + 2 * EXPORT_MARGIN;
	const height = layout.y2 - layout.y1 + 2 * EXPORT_MARGIN;
	const scale = Math.min(EXPORT_SCALE, Math.sqrt(MAX_RASTER_PIXELS / (width * height)));
	const pixels = { w: Math.floor(width * scale), h: Math.floor(height * scale) };
	const view = { left: layout.x1 - EXPORT_MARGIN, top: layout.y1 - EXPORT_MARGIN, width, height };
	return { view, pixels, scale };
}

/** Write `data` to `<name>.mindmap.png` beside `source`, or the first free `<name>.mindmap-N.png`. */
async function writeBeside(source: string, data: Uint8Array): Promise<string> {
	const base = path.join(path.dirname(source), `${path.parse(source).name}.mindmap`);
	for (let i = 1; ; i++) {
		const target = `${base}${i === 1 ? "" : `-${i}`}.png`;
		try {
			await writeFile(target, data, { flag: "wx" });
			return target;
		} catch (error) {
			if ((error as NodeJS.ErrnoException).code !== "EEXIST") throw error;
		}
	}
}

/** Draw all of `layout` on `background`, without selection or search marks; resolves to the new file and its scale. */
export async function exportPng(
	source: string,
	layout: FlexLayout,
	colours: SvgColours,
	style: MapStyle,
	background: string,
): Promise<{ file: string; scale: number }> {
	const { view, pixels, scale } = exportFrame(layout);
	const svg = mindmapSvg(layout, view, pixels, undefined, new Set(), colours, style, background);
	const png = await rasterizeSvg(new TextEncoder().encode(svg), pixels.w, pixels.h);
	return { file: await writeBeside(source, png), scale };
}
