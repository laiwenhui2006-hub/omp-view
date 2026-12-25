import { bounds, type Box, type FlexLayout } from "./flex.ts";

interface Limb {
	boxes: Box[];
	top: number;
	bottom: number;
}

function limb(branch: Box): Limb {
	const boxes: Box[] = [];
	let top = Infinity;
	let bottom = -Infinity;
	const visit = (box: Box) => {
		boxes.push(box);
		top = Math.min(top, box.y);
		bottom = Math.max(bottom, box.y + box.height);
		box.children.forEach(visit);
	};
	visit(branch);
	return { boxes, top, bottom };
}

const stackHeight = (limbs: Limb[], gap: number) => limbs.reduce((sum, l) => sum + l.bottom - l.top + gap, -gap);

/** Stack `limbs` top to bottom, centred on `mid`. */
function stack(limbs: Limb[], mid: number, gap: number): void {
	let y = mid - stackHeight(limbs, gap) / 2;
	for (const { boxes, top, bottom } of limbs) {
		for (const box of boxes) {
			box.y += y - top;
			box.mid += y - top;
		}
		y += bottom - top + gap;
	}
}

/**
 * Reposition a freshly built flex layout around its root: the first main branches stay on
 * the right, the rest are mirrored to the left, split where the two sides are closest in
 * height. Reading order is right side, then left, each top to bottom; `gap` is the vertical
 * room between two main branches.
 */
export function balancedLayout(layout: FlexLayout, gap: number): FlexLayout {
	const { root, order, byId } = layout;
	const limbs = root.children.map(limb);
	if (limbs.length < 2) return layout;
	let split = 1;
	let best = Infinity;
	for (let i = 1; i < limbs.length; i++) {
		const uneven = Math.abs(stackHeight(limbs.slice(0, i), gap) - stackHeight(limbs.slice(i), gap));
		if (uneven < best) {
			best = uneven;
			split = i;
		}
	}
	const left = limbs.slice(split);
	stack(limbs.slice(0, split), root.mid, gap);
	stack(left, root.mid, gap);
	for (const { boxes } of left) for (const box of boxes) box.x = 2 * root.x + root.width - box.x - box.width;
	order.sort((a, b) => a.mid - b.mid || a.x - b.x);
	return { root, order, byId, ...bounds(order) };
}
