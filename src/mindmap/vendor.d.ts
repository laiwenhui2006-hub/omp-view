// Minimal typings for the two untyped dependencies, limited to what this extension calls.

declare module "markdown-it-mark" {
	import type { PluginSimple } from "markdown-it";
	const mark: PluginSimple;
	export default mark;
}

declare module "d3-flextree" {
	export interface FlexNode<T> {
		data: T;
		parent: FlexNode<T> | null;
		children: FlexNode<T>[] | null;
		/** Breadth-axis centre (vertical in a left-to-right map). */
		x: number;
		/** Depth-axis start (horizontal in a left-to-right map). */
		y: number;
		readonly xSize: number;
		readonly ySize: number;
		descendants(): FlexNode<T>[];
	}
	export interface FlexLayout<T> {
		(tree: FlexNode<T>): FlexNode<T>;
		hierarchy(data: T, children?: (data: T) => T[] | null | undefined): FlexNode<T>;
	}
	export function flextree<T>(options: {
		children?: (data: T) => T[] | null | undefined;
		nodeSize?: (node: FlexNode<T>) => [number, number];
		spacing?: number | ((a: FlexNode<T>, b: FlexNode<T>) => number);
	}): FlexLayout<T>;
}
