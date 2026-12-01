import { type Box, type FlexLayout, lineWidth, type PxView } from "./flex.ts";

// Each primary cause gets a separate horizontal lane. Descendants extend away from
// the spine and use the lane's left gutter, so no connector crosses a label.
const RIB = 52;
const GAP = 28;
const GUTTER_STEP = 12;
const MARGIN = 8;
const lineY = (box: Box) => box.y + box.height + lineWidth(box.depth) / 2;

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
	root.y = -root.height - lineWidth(root.depth) / 2;
	root.mid = root.y + root.height / 2;
	let x = 0;
	for (const [index, child] of root.children.entries()) {
		const { boxes, width, gutter } = lane(child);
		const above = index % 2 === 0;
		let cursor = above ? -RIB : RIB;
		for (const box of boxes) {
			box.x = x + gutter + RIB;
			if (above) {
				box.y = cursor - box.height - lineWidth(box.depth) / 2;
				cursor = box.y - GAP;
			} else {
				box.y = cursor;
				cursor = box.y + box.height + lineWidth(box.depth) + GAP;
			}
			box.mid = box.y + box.height / 2;
		}
		x += gutter + RIB + width + RIB + GAP;
	}
	root.x = x;
	layout.order.sort((a, b) => a.mid - b.mid || a.x - b.x);
	layout.x1 = -MARGIN;
	layout.y1 = Infinity;
	layout.x2 = -Infinity;
	layout.y2 = -Infinity;
	for (const box of layout.order) {
		layout.y1 = Math.min(layout.y1, box.y - MARGIN);
		layout.x2 = Math.max(layout.x2, box.x + box.width + MARGIN);
		layout.y2 = Math.max(layout.y2, box.y + box.height + lineWidth(box.depth) + MARGIN);
	}
	return layout;
}

const n = (value: number) => Math.round(value * 10) / 10;
const escapeXml = (text: string) => text.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "")
	.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
	.replace(/"/g, "&quot;").replace(/'/g, "&apos;");

/** Connector-only SVG. Segment bounding boxes include crossings of the viewport. */
export function fishboneLinks(layout: FlexLayout, view: PxView): string {
	const root = layout.root;
	if (!root.children.length) return "";
	const paths: string[] = [];
	const spineY = lineY(root);
	const slack = 40;
	const x1 = view.left - slack;
	const y1 = view.top - slack;
	const x2 = view.left + view.width + slack;
	const y2 = view.top + view.height + slack;
	const path = (points: [number, number][], color: string, width: number) => {
		const xs = points.map(p => p[0]);
		const ys = points.map(p => p[1]);
		if (Math.max(...xs) < x1 || Math.min(...xs) > x2 || Math.max(...ys) < y1 || Math.min(...ys) > y2) return;
		const d = points.map(([x, y], i) => `${i ? "L" : "M"}${n(x)},${n(y)}`).join("");
		paths.push(`<path d="${d}" stroke="${escapeXml(color)}" stroke-width="${n(width)}"/>`);
	};
	let spineStart = root.x;
	for (const child of root.children) {
		const endX = child.x + child.width;
		const ribX = endX + RIB;
		spineStart = Math.min(spineStart, ribX);
		path([[ribX, spineY], [endX, lineY(child)]], child.color, lineWidth(child.depth));
		const descend = (parent: Box) => {
			if (parent.children.length === 0) return;
			const gutterX = parent.x - (parent.depth - child.depth + 2) * GUTTER_STEP;
			if (parent.children.length === 1) {
				const item = parent.children[0];
				path([[parent.x, lineY(parent)], [gutterX, lineY(parent)], [gutterX, lineY(item)], [item.x, lineY(item)]], item.color, lineWidth(item.depth));
			} else {
				const last = parent.children[parent.children.length - 1];
				path([[parent.x, lineY(parent)], [gutterX, lineY(parent)], [gutterX, lineY(last)]], parent.color, lineWidth(parent.depth + 1));
				for (const item of parent.children) {
					path([[gutterX, lineY(item)], [item.x, lineY(item)]], item.color, lineWidth(item.depth));
				}
			}
			for (const item of parent.children) descend(item);
		};
		descend(child);
	}
	path([[spineStart, spineY], [root.x, spineY]], root.color, lineWidth(root.depth));
	return paths.join("");
}
