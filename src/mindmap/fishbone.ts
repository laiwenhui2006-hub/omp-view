import { escapeXml, n } from "./content.ts";
import { bounds, type Box, type FlexLayout } from "./flex.ts";
import type { Visible } from "./svg.ts";

// Each primary cause gets a separate horizontal lane. Descendants extend away from
// the spine and use the lane's left gutter, so no connector crosses a label.
const RIB = 52;
const GAP = 16;
const GUTTER_STEP = 12;
/** Line widths of the spine, the ribs and the gutters. */
const SPINE_PX = 5;
const RIB_PX = 3;
const TWIG_PX = 2;

function lane(box: Box): { boxes: Box[]; width: number; gutter: number } {
	const boxes: Box[] = [];
	let width = 0;
	let maxDepth = box.depth;
	const visit = (item: Box) => {
		boxes.push(item);
		width = Math.max(width, item.width);
		maxDepth = Math.max(maxDepth, item.depth);
		item.children.forEach(visit);
	};
	visit(box);
	return { boxes, width, gutter: (maxDepth - box.depth + 2) * GUTTER_STEP };
}

/** Reposition a freshly built flex layout, retaining its nodes, contents and links. */
export function fishboneLayout(layout: FlexLayout): FlexLayout {
	const root = layout.root;
	root.y = -root.height / 2;
	root.mid = 0;
	let x = 0;
	for (const [index, child] of root.children.entries()) {
		const { boxes, width, gutter } = lane(child);
		const above = index % 2 === 0;
		let cursor = above ? -RIB : RIB;
		for (const box of boxes) {
			box.x = x + gutter + RIB;
			if (above) {
				box.y = cursor - box.height;
				cursor = box.y - GAP;
			} else {
				box.y = cursor;
				cursor = box.y + box.height + GAP;
			}
			box.mid = box.y + box.height / 2;
		}
		x += gutter + RIB + width + RIB + GAP;
	}
	root.x = x;
	layout.order.sort((a, b) => a.mid - b.mid || a.x - b.x);
	Object.assign(layout, bounds(layout.order));
	// The outermost gutters start at 0, left of every box.
	layout.x1 = Math.min(layout.x1, 0);
	return layout;
}

/**
 * Where an arrow key leads: left and right between neighbouring ribs, up and down within one.
 * The root is the head, right of the last rib.
 */
export function fishboneStep(layout: FlexLayout, from: Box, key: "up" | "down" | "left" | "right"): Box | undefined {
	const { root } = layout;
	const dir = key === "up" || key === "left" ? -1 : 1;
	const sideways = key === "left" || key === "right";
	if (from === root) {
		if (sideways) return dir < 0 ? root.children.at(-1) : undefined;
		return root.children.findLast(rib => Math.sign(rib.mid) === dir);
	}
	let rib = from;
	while (rib.parent && rib.parent !== root) rib = rib.parent;
	const at = root.children.indexOf(rib);
	if (sideways) return root.children[at + dir] ?? (dir > 0 ? root : undefined);
	const boxes = lane(rib).boxes.sort((a, b) => a.mid - b.mid);
	return boxes[boxes.indexOf(from) + dir];
}

/** Connector-only SVG. Segment bounding boxes include crossings of the viewport. */
export function fishboneLinks(layout: FlexLayout, visible: Visible): string {
	const root = layout.root;
	if (!root.children.length) return "";
	const paths: string[] = [];
	const path = (points: [number, number][], color: string, width: number) => {
		const xs = points.map(p => p[0]);
		const ys = points.map(p => p[1]);
		if (!visible(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys))) return;
		const d = points.map(([x, y], i) => `${i ? "L" : "M"}${n(x)},${n(y)}`).join("");
		paths.push(`<path d="${d}" stroke="${escapeXml(color)}" stroke-width="${width}"/>`);
	};
	let spineStart = root.x;
	for (const child of root.children) {
		const endX = child.x + child.width;
		const ribX = endX + RIB;
		spineStart = Math.min(spineStart, ribX);
		path([[ribX, root.mid], [endX, child.mid]], child.color, RIB_PX);
		const descend = (parent: Box) => {
			if (parent.children.length === 0) return;
			const gutterX = parent.x - (parent.depth - child.depth + 2) * GUTTER_STEP;
			if (parent.children.length === 1) {
				const item = parent.children[0];
				path([[parent.x, parent.mid], [gutterX, parent.mid], [gutterX, item.mid], [item.x, item.mid]], item.color, TWIG_PX);
			} else {
				const last = parent.children[parent.children.length - 1];
				path([[parent.x, parent.mid], [gutterX, parent.mid], [gutterX, last.mid]], parent.color, TWIG_PX);
				for (const item of parent.children) {
					path([[gutterX, item.mid], [item.x, item.mid]], item.color, TWIG_PX);
				}
			}
			for (const item of parent.children) descend(item);
		};
		descend(child);
	}
	// The spine goes first: the ribs' colours cover its edge.
	const ribs = paths.splice(0);
	path([[spineStart, root.mid], [root.x, root.mid]], root.color, SPINE_PX);
	return `<g fill="none" stroke-linecap="round" stroke-linejoin="round">${paths.join("")}${ribs.join("")}</g>`;
}
