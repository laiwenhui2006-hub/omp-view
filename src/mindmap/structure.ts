import { bounds, type Box, type FlexLayout } from "./flex.ts";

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
	return { root, order, byId, ...bounds(order) };
}
