import { type Box, type FlexLayout, lineWidth } from "./flex.ts";

/** Align each depth to a common column without changing vertical positions or the source layout. */
export function structureLayout(layout: FlexLayout): FlexLayout {
	const widths = new Map<number, number>();
	const gaps = new Map<number, number>();
	for (const box of layout.order) {
		widths.set(box.depth, Math.max(widths.get(box.depth) ?? 0, box.width));
		if (box.parent) {
			const gap = box.x - box.parent.x - box.parent.width;
			gaps.set(box.depth, Math.max(gaps.get(box.depth) ?? 0, gap));
		}
	}
	const columns = new Map<number, number>([[layout.root.depth, layout.root.x]]);
	const depths = [...widths.keys()].sort((a, b) => a - b);
	for (const depth of depths) {
		if (depth === layout.root.depth) continue;
		const previous = depth - 1;
		columns.set(depth, (columns.get(previous) ?? layout.root.x) + (widths.get(previous) ?? 0) + (gaps.get(depth) ?? 0));
	}
	const byId = new Map<string, Box>();
	const copy = (box: Box, parent: Box | undefined): Box => {
		const next: Box = { ...box, parent, children: [], x: columns.get(box.depth) ?? box.x };
		byId.set(next.node.id, next);
		next.children = box.children.map(child => copy(child, next));
		return next;
	};
	const root = copy(layout.root, undefined);
	const order = layout.order.map(box => byId.get(box.node.id)!);
	let x1 = Infinity;
	let y1 = Infinity;
	let x2 = -Infinity;
	let y2 = -Infinity;
	for (const box of order) {
		x1 = Math.min(x1, box.x);
		y1 = Math.min(y1, box.y);
		x2 = Math.max(x2, box.x + box.width);
		y2 = Math.max(y2, box.y + box.height + lineWidth(box.depth));
	}
	return { root, order, byId, x1, y1, x2, y2 };
}
