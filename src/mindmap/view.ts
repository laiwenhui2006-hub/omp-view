/**
 * Mind map view: a Markdown file as an interactive mind map on the terminal's
 * alternate screen, following edits to the file while it is open. Opened by
 * `/mindmap <file.md>` or `x` in a Markdown preview.
 *
 * Processing and display follow obsidian-mind-map (markmap-lib + markmap-view): the map
 * holds headings, list items, code blocks, tables and images (markdown.ts); terminals with
 * an image protocol (kitty, iTerm2, SIXEL; tmux with passthrough) get the selected layout
 * rasterized at the terminal's cell size; others, or `v`, get a
 * box-drawing text rendering of the same tree (layout.ts).
 */
import * as path from "node:path";
import type { ExtensionContext, ExtensionTheme } from "@oh-my-pi/pi-coding-agent";
import { rasterizeSvg } from "@oh-my-pi/pi-natives";
import { computed, effect, jsx, type KeyEvent, signal } from "@oh-my-pi/pi-tui";
import { activeTerminalDriver } from "@oh-my-pi/pi-tui/driver/session";
import { registerBlob, releaseBlob } from "@oh-my-pi/pi-tui/native/blobs";
import { padTo, truncate } from "@oh-my-pi/pi-tui/text/width";
import { boundedRead, TEXT_LIMIT } from "../documents.ts";
import { motionId } from "../tui.ts";
import { watchPath } from "../watch.ts";
import { balancedLayout } from "./balanced.ts";
import { cardColours } from "./cards.ts";
import type { SvgColours } from "./content.ts";
import { fishboneLayout } from "./fishbone.ts";
import { flexLayout, flexOptions, followBox, initialView, type PxView } from "./flex.ts";
import {
	type CellAttrs,
	collapseFromDepth,
	displayText,
	follow,
	layoutTree,
	parentIndex,
	renderViewport,
	type Viewport,
} from "./layout.ts";
import { parseMarkdown } from "./markdown.ts";
import { LINE_PX } from "./measure.ts";
import { CARD_PALETTE, initialFolded, MAP_STYLES, type MapStyle, type MindNode, nodeColours, type ParsedDoc } from "./model.ts";
import { structureLayout } from "./structure.ts";
import { markmapColours, mindmapSvg } from "./svg.ts";

/** Cell size assumed when an image terminal does not report one. */
const FALLBACK_CELL = { w: 10, h: 20 };
/** The rasterizer's surface cap (pixels). */
const MAX_RASTER_PIXELS = 16_777_216;
const ZOOM_STEP = 1.25;
const ZOOM_MIN = 0.3;
const ZOOM_MAX = 3;
const HINTS =
	"m 布局 · v 图/字 · ↑↓←→/hjkl 移动 · space 折叠 · 1-9 展开层级 · 0 全展开 · +/- 缩放 · / 或 C-s 搜索 · n/N 下/上一个 · r 重载 · q 退出";
const STYLE_NAMES: Record<MapStyle, string> = { balanced: "均衡式", branch: "枝干式", tree: "结构树", fishbone: "鱼骨图", classic: "经典" };
const EMPTY_NOTE = "没有可显示的节点（导图只取标题、列表、代码块、表格和图片）";

type Mode = "image" | "text";

interface Raster {
	blob: string;
	w: number;
	h: number;
}

/** What keyboard navigation needs from either layout (text grid rows or picture pixels). */
interface Nav {
	node: MindNode;
	parent: Nav | undefined;
	children: Nav[];
	/** Left edge and vertical centre in the layout's own units. */
	x: number;
	mid: number;
	/** Tree depth (each layout counts from its own root level). */
	depth: number;
}

interface NavLayout {
	root: Nav;
	order: Nav[];
	byId: ReadonlyMap<string, Nav>;
}

function allIds(root: MindNode, out = new Set<string>()): Set<string> {
	out.add(root.id);
	for (const child of root.children) allIds(child, out);
	return out;
}

function truecolor(hex: string, text: string): string {
	const n = Number.parseInt(hex.slice(1), 16);
	return `\x1b[38;2;${(n >> 16) & 255};${(n >> 8) & 255};${n & 255}m${text}\x1b[39m`;
}

/** Text rendering: connectors in their node's markmap colour, labels in the theme's text styles. */
function paintWith(theme: ExtensionTheme): (text: string, a: CellAttrs | undefined) => string {
	return (text, a) => {
		if (!a) return text;
		if (a.role === "line") return truecolor(a.color, text);
		const s = a.style;
		const tokens = [
			a.role === "root" || s?.bold ? "strong" : "",
			a.role === "code" || s?.code ? "code" : "",
			s?.italic || s?.math ? "em" : "",
			s?.strike ? "strike" : "",
			s?.link ? "link underline" : "",
			a.role === "more" ? "muted" : "",
			a.selected ? "inverse" : a.match || s?.mark ? "mark" : "",
		]
			.filter(Boolean)
			.join(" ");
		return tokens ? theme.style(tokens, text) : text;
	};
}

function svgColours(theme: ExtensionTheme, cards: boolean): SvgColours {
	const hex = (key: string, fallback: string): string => {
		try {
			return theme.has(key) ? theme.hex(key) : fallback;
		} catch {
			return fallback;
		}
	};
	const text = hex("text", theme.dark ? "#eeeeee" : "#333333");
	return {
		...(cards ? cardColours : markmapColours)(text, theme.dark),
		muted: hex("muted", text),
		accent: hex("accent", "#4ea1ff"),
		mark: hex("warning", "#f0c040"),
	};
}

/**
 * Show `file` as a full-screen mind map overlay; resolves once it closes. `register`
 * receives the view's closer while it is open (and `undefined` afterwards) so a session
 * boundary can tear it down.
 */
export async function showMindmap(
	ctx: ExtensionContext,
	file: string,
	register?: (close: (() => void) | undefined) => void,
): Promise<void> {
	let source: string;
	try {
		source = (await boundedRead(file, TEXT_LIMIT)).toString("utf8");
	} catch (error) {
		ctx.ui.notify(`无法读取 ${file}：${error instanceof Error ? error.message : String(error)}`, "error");
		return;
	}
	const label = path.relative(ctx.cwd, file) || file;
	let closed = false;
	let stopWatching: (() => void) | undefined;

	try {
		await ctx.ui.custom<void>(
			(ui, theme, _keybindings, done) => {
				const first = parseMarkdown(source);
				const doc = signal<ParsedDoc>(first);
				const tree = computed(() => doc().root);
				const override = signal<MapStyle | undefined>(undefined);
				const style = computed(() => override() ?? doc().options.layout ?? "balanced");
				const colours = computed(() => {
					const options = doc().options;
					if (style() === "classic") return nodeColours(tree(), options);
					return nodeColours(tree(), { colorFreezeLevel: 2, ...options }, theme.dark ? CARD_PALETTE.dark : CARD_PALETTE.light);
				});
				const collapsed = signal<ReadonlySet<string>>(initialFolded(first.root, first.options));
				let known = allIds(first.root);
				const selectedId = signal("root");
				const search = signal<{ typing: boolean; query: string }>({ typing: false, query: "" });
				const isEmpty = (d: ParsedDoc) => d.root.children.length === 0 && d.root.runs.length === 0;
				const status = signal(isEmpty(first) ? EMPTY_NOTE : "");
				const caps = activeTerminalDriver()?.capabilities;
				const cell = caps?.cell ?? FALLBACK_CELL;
				const canDraw = Boolean(caps?.images);
				const mode = signal<Mode>(canDraw ? "image" : "text");
				const zoom = signal(1);
				/** Device pixels per layout pixel: one markmap line (20px) per terminal row at zoom 1. */
				const scale = () => (zoom() * cell.h) / LINE_PX;

				const textLayout = computed(() => layoutTree(tree(), collapsed(), colours()));
				const pxLayout = computed(() => {
					const options = flexOptions(doc().options, style());
					const base = flexLayout(tree(), collapsed(), colours(), options);
					switch (style()) {
						case "balanced": return balancedLayout(base, options.levels[1]!.gapY);
						case "tree": return structureLayout(base);
						case "fishbone": return fishboneLayout(base);
						default: return base;
					}
				});
				const nav = (): NavLayout => (mode() === "image" ? pxLayout() : textLayout());
				const parents = computed(() => parentIndex(tree()));
				const matches = computed(() => {
					const q = search().query.toLowerCase();
					const ids: string[] = [];
					if (!q) return ids;
					const visit = (n: MindNode) => {
						if (displayText(n).toLowerCase().includes(q)) ids.push(n.id);
						n.children.forEach(visit);
					};
					visit(tree());
					return ids;
				});
				const matchSet = computed(() => new Set(matches()));

				/** The selected node, or its nearest visible ancestor (root when it vanished). */
				const selectedIn = <T extends Nav>(l: { root: T; byId: ReadonlyMap<string, T> }): T => {
					let id: string | undefined = selectedId();
					while (id && !l.byId.has(id)) id = parents().get(id)?.id;
					return l.byId.get(id ?? "root") ?? l.root;
				};
				const selected = () => selectedIn(nav());

				// Scroll positions follow the selection; plain state, one per view.
				let textScroll = { top: 0, left: 0 };
				const textView = (width: number, height: number): Viewport => {
					const l = textLayout();
					const view = follow(l, { ...textScroll, width, height }, selectedIn(l));
					textScroll = { top: view.top, left: view.left };
					return view;
				};
				let pxScroll: PxView | undefined;
				const pxView = (columns: number, rows: number): PxView => {
					const l = pxLayout();
					const width = (columns * cell.w) / scale();
					const height = (rows * cell.h) / scale();
					const view = pxScroll
						? followBox(l, { ...pxScroll, width, height }, selectedIn(l))
						: initialView(l, width, height);
					pxScroll = view;
					return view;
				};

				const reveal = (id: string) => {
					const next = new Set(collapsed());
					for (let p = parents().get(id); p; p = parents().get(p.id)) next.delete(p.id);
					collapsed.set(next);
					selectedId.set(id);
				};
				const jump = (step: 1 | -1) => {
					const ids = matches();
					if (ids.length === 0) {
						status.set(search().query ? `没有匹配“${search().query}”` : "");
						return;
					}
					const cur = ids.indexOf(selectedId());
					const next = ids[(cur + step + ids.length) % ids.length]!;
					reveal(next);
					status.set(`匹配 ${ids.indexOf(next) + 1}/${ids.length}`);
				};
				const toggle = (id: string) => {
					const next = new Set(collapsed());
					if (next.has(id)) next.delete(id);
					else next.add(id);
					collapsed.set(next);
				};

				let revision = 0;
				const reload = async () => {
					const mine = ++revision;
					try {
						const bytes = await boundedRead(file, TEXT_LIMIT);
						if (closed || mine !== revision) return;
						const next = parseMarkdown(bytes.toString("utf8"));
						// Keep the user's folding; nodes new to the map open as the document says.
						const ids = allIds(next.root);
						const folded = initialFolded(next.root, next.options);
						const keep = new Set<string>();
						for (const id of collapsed()) if (ids.has(id)) keep.add(id);
						for (const id of folded) if (!known.has(id)) keep.add(id);
						known = ids;
						if (next.options.layout !== doc().options.layout) {
							override.set(undefined);
							pxScroll = undefined;
						}
						collapsed.set(keep);
						doc.set(next);
						status.set(isEmpty(next) ? EMPTY_NOTE : `已同步 ${new Date().toLocaleTimeString()}`);
					} catch (error) {
						if (closed || mine !== revision) return;
						status.set(`读取失败：${error instanceof Error ? error.message : String(error)}`);
					}
				};
				stopWatching = watchPath(file, reload);
				// Image mode: the viewport as SVG, rasterized off the event loop; the newest request wins
				// and the previous picture stays up meanwhile. Blobs are released one frame late.
				const raster = signal<Raster | undefined>(undefined);
				const palettes = { classic: svgColours(theme, false), cards: svgColours(theme, true) };
				let generation = 0;
				let lastSvg = "";
				const held: string[] = [];
				effect(() => {
					if (mode() !== "image") return;
					const { columns, rows } = ui.size();
					const mapRows = Math.max(1, rows - 3);
					const view = pxView(columns, mapRows);
					const w = columns * cell.w;
					const h = mapRows * cell.h;
					const palette = style() === "classic" ? palettes.classic : palettes.cards;
					const svg = mindmapSvg(pxLayout(), view, { w, h }, selectedIn(pxLayout()).node.id, matchSet(), palette, style());
					if (svg === lastSvg) return;
					lastSvg = svg;
					if (w * h > MAX_RASTER_PIXELS) {
						status.set("窗口超出光栅上限，改用文字视图");
						mode.set("text");
						return;
					}
					const mine = ++generation;
					rasterizeSvg(new TextEncoder().encode(svg), w, h, 1, { widthPx: cell.w, heightPx: cell.h }).then(
						png => {
							if (closed || mine !== generation) return;
							const png32 = new DataView(png.buffer, png.byteOffset, png.byteLength);
							const blob = registerBlob(png, "image/png");
							// Blob ids are content addresses without a refcount: a state seen before returns an id
							// already held, which must move to the back rather than be released with the old ones.
							const seen = held.indexOf(blob);
							if (seen >= 0) held.splice(seen, 1);
							held.push(blob);
							while (held.length > 2) releaseBlob(held.shift()!);
							raster.set({ blob, w: png32.getUint32(16), h: png32.getUint32(20) });
						},
						(error: unknown) => {
							if (closed || mine !== generation) return;
							status.set(`绘图失败，改用文字视图：${error instanceof Error ? error.message : String(error)}`);
							mode.set("text");
						},
					);
				});

				const close = () => {
					if (closed) return;
					closed = true;
					for (const blob of held.splice(0)) releaseBlob(blob);
					done();
				};
				register?.(close);

				const onSearchKey = (key: KeyEvent): boolean => {
					const s = search();
					if (key.id === "escape" || key.id === "ctrl+g") search.set({ typing: false, query: "" });
					// Emacs isearch: C-s / C-r jump while the query stays editable.
					else if (key.id === "ctrl+s" || key.id === "ctrl+r") jump(key.id === "ctrl+s" ? 1 : -1);
					else if (key.id === "enter") {
						search.set({ typing: false, query: s.query });
						jump(1);
					} else if (key.id === "backspace") search.set({ ...s, query: s.query.slice(0, -1) });
					else if (key.text && !key.id.startsWith("ctrl+") && !key.id.startsWith("alt+"))
						search.set({ ...s, query: s.query + key.text });
					return true;
				};

				const setZoom = (factor: number) => {
					if (mode() !== "image") {
						status.set("缩放只作用于图视图");
						return;
					}
					const next = Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, zoom() * factor));
					zoom.set(next);
					status.set(`缩放 ${Math.round(next * 100)}%`);
				};

				const onKey = (key: KeyEvent): boolean => {
					// Kitty-protocol terminals (Ghostty) also report releases; act on press and repeat only.
					if (key.kind === "release") return false;
					if (search().typing) return onSearchKey(key);
					const l = nav();
					const cur = selectedIn(l);
					// The balanced picture grows left of its root as well: vertical moves keep to one
					// side, and left/right mean towards or away from the root.
					const balanced = mode() === "image" && style() === "balanced";
					const onLeft = (b: Nav) => balanced && b.x < l.root.x;
					const side = balanced ? l.order.filter(b => onLeft(b) === onLeft(cur)) : l.order;
					// Follow visual order at this depth. Fishbone ribs can have identical y coordinates.
					const vertical = (dir: 1 | -1) => {
						for (let i = side.indexOf(cur) + dir; i >= 0 && i < side.length; i += dir) {
							const b = side[i]!;
							if (b.depth === cur.depth) { selectedId.set(b.node.id); break; }
						}
					};
					const horizontal = (dir: 1 | -1) => {
						const bothWays = balanced && cur === l.root;
						if (!bothWays && dir !== (onLeft(cur) ? -1 : 1)) {
							if (cur.parent) selectedId.set(cur.parent.node.id);
							return;
						}
						if (collapsed().has(cur.node.id)) {
							toggle(cur.node.id);
							return;
						}
						const ahead = bothWays ? cur.children.filter(b => onLeft(b) === dir < 0) : cur.children;
						if (!ahead.length) return;
						const near = ahead.reduce((a, b) => (Math.abs(b.mid - cur.mid) < Math.abs(a.mid - cur.mid) ? b : a));
						selectedId.set(near.node.id);
					};
					const pageRows = Math.max(1, ui.size().rows - 4);
					// A page in the layout's own units: rows in text, layout pixels in the picture.
					const page = mode() === "image" ? (pageRows * cell.h) / scale() : pageRows;
					switch (key.text && /^[nN+=-]$/.test(key.text) ? key.text : motionId(key.id)) {
						case "up":
						case "k":
							vertical(-1);
							return true;
						case "down":
						case "j":
							vertical(1);
							return true;
						case "pageUp":
							selectedId.set((side.findLast(b => b.mid <= cur.mid - page) ?? side[0]!).node.id);
							return true;
						case "pageDown":
							selectedId.set((side.find(b => b.mid >= cur.mid + page) ?? side[side.length - 1]!).node.id);
							return true;
						case "left":
						case "h":
							horizontal(-1);
							return true;
						case "right":
						case "l":
							horizontal(1);
							return true;
						case "space":
						case "enter":
							if (cur.node.children.length > 0) toggle(cur.node.id);
							return true;
						case "home":
						case "g":
							selectedId.set("root");
							return true;
						case "end":
							selectedId.set(l.order[l.order.length - 1]!.node.id);
							return true;
						case "0":
							collapsed.set(new Set());
							return true;
						case "+":
						case "=":
							setZoom(ZOOM_STEP);
							return true;
						case "-":
							setZoom(1 / ZOOM_STEP);
							return true;
						case "/":
							search.set({ typing: true, query: "" });
							status.set("");
							return true;
						// C-s / C-r reopen the last query, so C-s C-s repeats a search as in Emacs.
						case "ctrl+s":
						case "ctrl+r":
							search.set({ typing: true, query: search().query });
							status.set("");
							return true;
						case "ctrl+g":
							search.set({ typing: false, query: "" });
							return true;
						case "n":
							jump(1);
							return true;
						case "N":
							jump(-1);
							return true;
						case "r":
							void reload();
							return true;
						case "m":
							if (mode() === "text") status.set("布局只作用于图视图");
							else {
								pxScroll = undefined;
								override.set(MAP_STYLES[(MAP_STYLES.indexOf(style()) + 1) % MAP_STYLES.length]);
								status.set("");
							}
							return true;
						case "v":
							if (!canDraw) status.set("终端不支持图片协议（tmux 需 allow-passthrough on），只能用文字视图");
							else {
								lastSvg = "";
								raster.set(undefined);
								mode.set(mode() === "image" ? "text" : "image");
							}
							return true;
						case "q":
						case "escape":
							close();
							return true;
						default:
							if (/^[1-9]$/.test(key.id)) {
								collapsed.set(collapseFromDepth(tree(), Number(key.id)));
								return true;
							}
							return false;
					}
				};

				const paint = paintWith(theme);
				const header = (width: number) => {
					const count = parents().size;
					const layoutLabel = mode() === "image" ? STYLE_NAMES[style()] : "文字";
					const text = ` ◉ 思维导图 · ${layoutLabel}  ${label}  ·  ${count} 个节点${status() ? `  ·  ${status()}` : ""}`;
					return padTo(theme.style("strong", truncate(text, width)), width);
				};
				const footer = (width: number) => {
					const trail: string[] = [];
					for (let p: MindNode | undefined = selected().node; p; p = parents().get(p.id)) {
						// An empty root (several top-level sections, no title) is named after the file.
						trail.unshift(p.kind === "root" && p.runs.length === 0 ? path.basename(file) : displayText(p));
					}
					const s = search();
					const last = s.typing
						? `/${s.query}▏  (enter 跳转 · C-s/C-r 下/上一个 · esc 取消)`
						: s.query
							? `搜索“${s.query}”：${matches().length} 个匹配 · ${HINTS}`
							: HINTS;
					return [
						padTo(theme.fg("accent", truncate(` ${trail.join(" › ")}`, width)), width),
						padTo(theme.fg("muted", truncate(` ${last}`, width)), width),
					];
				};

				// jsx() rather than TSX: the JSX runtime import Bun's transpiler injects is not host-resolved for extensions.
				const mapText = jsx("canvas", {
					paint: (width: number) => {
						const view = textView(width, Math.max(1, ui.size().rows - 3));
						return renderViewport(textLayout(), view, selectedIn(textLayout()).node.id, matchSet(), paint);
					},
				});
				// One image node for the session; its props are accessors, so a new raster swaps the blob in place.
				const mapImage = jsx("image", {
					blob: () => raster()?.blob,
					w: () => raster()?.w,
					h: () => raster()?.h,
					alt: "[思维导图]",
				});
				const showImage = computed(() => mode() === "image" && raster() !== undefined);
				return jsx("col", {
					onKey,
					children: [
						jsx("canvas", { paint: (width: number) => [header(width)] }),
						() => (showImage() ? mapImage : mapText),
						jsx("canvas", { paint: footer }),
					],
				});
			},
			{ overlay: true, fullscreen: true },
		);
	} finally {
		closed = true;
		stopWatching?.();
		register?.(undefined);
	}
}
