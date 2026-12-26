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
 *
 * The keyboard does everything (keys.ts, MAP): a reading pane shows the selected node's full
 * source (reading.ts) beside the map, or below it where a picture cannot share its rows, and
 * the map pans apart from the selection until the selection moves again. Letters on the
 * nodes in sight (tags.ts) select any of them directly.
 */
import * as path from "node:path";
import type { ExtensionContext, ExtensionTheme } from "@oh-my-pi/pi-coding-agent";
import { rasterizeSvg } from "@oh-my-pi/pi-natives";
import { computed, effect, jsx, type KeyEvent, signal } from "@oh-my-pi/pi-tui";
import { activeTerminalDriver } from "@oh-my-pi/pi-tui/driver/session";
import { registerBlob, releaseBlob } from "@oh-my-pi/pi-tui/native/blobs";
import { padTo, truncate, visibleWidth, wrap } from "@oh-my-pi/pi-tui/text/width";
import { boundedRead, TEXT_LIMIT } from "../documents.ts";
import { drawnAsCells } from "../host.ts";
import { type Binding, hint, MAP, MAP_HELP, pressed } from "../keys.ts";
import { referenceTo } from "../paths.ts";
import { motionId } from "../tui.ts";
import { watchPath } from "../watch.ts";
import { balancedLayout } from "./balanced.ts";
import { cardColours } from "./cards.ts";
import type { SvgColours } from "./content.ts";
import { exportPng, MAX_RASTER_PIXELS } from "./export.ts";
import { fishboneLayout, fishboneStep } from "./fishbone.ts";
import { fitScale, flexLayout, flexOptions, followBox, initialView, type PxView, strandedPick } from "./flex.ts";
import {
	type CellAttrs,
	collapseFromDepth,
	displayText,
	follow,
	layoutTree,
	onlyBranch,
	parentIndex,
	renderViewport,
	strandedPlace,
	type Viewport,
} from "./layout.ts";
import { parseMarkdown } from "./markdown.ts";
import { LINE_PX } from "./measure.ts";
import { CARD_PALETTE, initialFolded, MAP_STYLES, type MapStyle, type MindNode, nodeColours, type ParsedDoc } from "./model.ts";
import { passageRows, passages } from "./reading.ts";
import { structureLayout } from "./structure.ts";
import { markmapColours, mindmapSvg } from "./svg.ts";
import { pictureTags, textTags } from "./tags.ts";

/** Cell size assumed when an image terminal does not report one. */
const FALLBACK_CELL = { w: 10, h: 20 };
const ZOOM_STEP = 1.25;
const ZOOM_MIN = 0.3;
const ZOOM_MAX = 3;
/** Narrower terminals get the reading pane below the map instead of beside it. */
const SIDE_PANE_COLUMNS = 120;
/** Part of the view one panning key moves. */
const PAN_STEP = 0.25;
// Narrow terminals cut these off on the right, so the key list stands near the front.
const MAP_HINTS = [
	hint("往下读", MAP.read), hint("阅读栏", MAP.pane), hint("全部按键", MAP.help), hint("返回", MAP.back),
	hint("选节点", MAP.up, MAP.down, MAP.left, MAP.right), hint("跳转", MAP.tags), hint("全图", MAP.overview), hint("折叠", MAP.fold),
	hint("平移", MAP.panLeft, MAP.panDown, MAP.panUp, MAP.panRight), hint("缩放", MAP.zoomIn, MAP.zoomOut), hint("搜索", MAP.search),
].join(" · ");
const PANE_HINTS = [
	hint("往下读 / 往回读", MAP.read, MAP.readBack), hint("关闭阅读栏", MAP.pane), hint("全部按键", MAP.help),
	hint("翻页", MAP.pageUp, MAP.pageDown), hint("选节点", MAP.up, MAP.down, MAP.left, MAP.right),
].join(" · ");
const HELP_HINTS = [hint("滚动", MAP.up, MAP.down), hint("关闭按键表", MAP.help, MAP.back)].join(" · ");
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
		if (a.role === "tag") return theme.style("strong mark", text);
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

/** The terminal's own background when it reports one, else a plain one the theme's text reads on. */
function pageColour(theme: ExtensionTheme): string {
	const rgb = activeTerminalDriver()?.capabilities.background;
	if (rgb) return `rgb(${rgb.r},${rgb.g},${rgb.b})`;
	return theme.dark ? "#1a1b26" : "#ffffff";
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
				const doc = signal<ParsedDoc & { source: string }>({ ...first, source });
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
				/** The whole map in the window, whatever `zoom` says; never enlarged. */
				const overview = signal(false);
				/** Device pixels per layout pixel: one markmap line (20px) per terminal row at zoom 1. */
				const scale = () => {
					if (!overview()) return (zoom() * cell.h) / LINE_PX;
					const { columns, rows } = areas().map;
					return Math.min(cell.h / LINE_PX, fitScale(pxLayout(), columns * cell.w, rows * cell.h));
				};
				const percent = () => `${Math.round((scale() * LINE_PX * 100) / cell.h)}%`;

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

				const reading = signal(false);
				/** Cells of the map and, while reading, of the pane beside or below it. */
				const areas = computed(() => {
					const { columns, rows } = ui.size();
					const body = Math.max(1, rows - 3);
					if (!reading()) return { map: { columns, rows: body }, pane: undefined };
					const beside = Math.floor(columns * 0.45);
					if (columns >= SIDE_PANE_COLUMNS && (mode() === "text" || (caps?.images === "kitty" && drawnAsCells(columns - beside, body)))) {
						return { map: { columns: columns - beside, rows: body }, pane: { columns: beside, rows: body, side: true } };
					}
					const below = Math.floor(body / 2);
					return { map: { columns, rows: body - below }, pane: { columns, rows: below, side: false } };
				});

				// The view follows the selection until it is panned. Scroll positions are plain state, one
				// per view; `scrolled` counts the times a key moved them, so that the views repaint.
				const panned = signal(false);
				const scrolled = signal(0);
				let textScroll = { top: 0, left: 0 };
				const textView = (): Viewport => {
					scrolled();
					const l = textLayout();
					const { columns: width, rows: height } = areas().map;
					const view = follow(l, { ...textScroll, width, height }, panned() ? undefined : selectedIn(l));
					textScroll = { top: view.top, left: view.left };
					return view;
				};
				let pxScroll: PxView | undefined;
				const pxView = (): PxView => {
					scrolled();
					const l = pxLayout();
					const { columns, rows } = areas().map;
					const width = (columns * cell.w) / scale();
					const height = (rows * cell.h) / scale();
					const target = panned() ? undefined : selectedIn(l);
					const view = pxScroll ? followBox(l, { ...pxScroll, width, height }, target) : initialView(l, width, height);
					pxScroll = view;
					return view;
				};
				/** Move the view by parts of its own size. */
				const pan = (x: number, y: number) => {
					if (mode() === "image") {
						const view = pxView();
						pxScroll = { ...view, left: view.left + x * view.width, top: view.top + y * view.height };
					} else {
						const view = textView();
						textScroll = { left: view.left + Math.round(x * view.width), top: view.top + Math.round(y * view.height) };
					}
					panned.set(true);
					scrolled.set(scrolled() + 1);
				};
				const centre = () => {
					if (mode() === "image") {
						const view = pxView();
						pxScroll = initialView(pxLayout(), view.width, view.height, selectedIn(pxLayout()));
					} else {
						const { width, height } = textView();
						const p = selectedIn(textLayout());
						textScroll = { left: Math.round(p.x + p.w / 2 - width / 2), top: Math.round(p.y - height / 2) };
					}
					panned.set(false);
					scrolled.set(scrolled() + 1);
				};

				/** Rows scrolled off the top of the reading pane; past the end means "at the end". */
				const paneTop = signal(0);
				/** The child last on the way to a selected node, by parent id: moving outwards returns to it. */
				const lastChild = new Map<string, string>();
				const select = (id: string, top = 0) => {
					for (let at = id, p = parents().get(at); p; at = p.id, p = parents().get(at)) lastChild.set(p.id, at);
					selectedId.set(id);
					paneTop.set(top);
					panned.set(false);
				};
				const fold = (next: ReadonlySet<string>) => {
					collapsed.set(next);
					panned.set(false);
				};
				const reveal = (id: string, top = 0) => {
					const next = new Set(collapsed());
					for (let p = parents().get(id); p; p = parents().get(p.id)) next.delete(p.id);
					fold(next);
					select(id, top);
				};

				/** Where jumps started, latest last. */
				const origins: { id: string; top: number }[] = [];
				const leap = (id: string) => {
					const from = selected().node.id;
					if (from !== id) origins.push({ id: from, top: paneTop() });
					status.set("");
					reveal(id);
				};
				const retreat = () => {
					let origin = origins.pop();
					// An edit of the file may have removed the node.
					while (origin && (origin.id === selected().node.id || !parents().has(origin.id))) origin = origins.pop();
					status.set(origin ? "" : "没有更早的跳转");
					if (origin) reveal(origin.id, origin.top);
				};
				/** To the main branch before or after the selected node's, in the order of the document. */
				const branch = (dir: 1 | -1) => {
					let id = selected().node.id;
					for (let p = parents().get(id); p && p !== tree(); p = parents().get(id)) id = p.id;
					const next = tree().children[tree().children.findIndex(b => b.id === id) + dir];
					if (next) leap(next.id);
					else status.set(dir > 0 ? "已是最后一个主分支" : "前面没有主分支");
				};

				/** Letters typed so far while jump labels are up, else undefined. */
				const typed = signal<string | undefined>(undefined);
				const tags = computed(() => {
					if (typed() === undefined) return undefined;
					const { id } = selected().node;
					return mode() === "image" ? pictureTags(pxLayout(), pxView(), cell.h / scale(), id) : textTags(textLayout(), textView(), id);
				});
				/** The labels still possible after what was typed. */
				const openTags = computed(() => {
					const all = tags();
					return all && new Map([...all].filter(([, tag]) => tag.startsWith(typed() ?? "")));
				});
				/** False leaves the key, which took the labels down, to its usual meaning. */
				const onTagKey = (key: KeyEvent, soFar: string): boolean => {
					// The key that brought the labels up may still be held.
					if (key.kind === "repeat") return true;
					const letter = /^[a-z]$/i.test(key.text ?? "") && !/^(ctrl|alt|super)\+/.test(key.id) ? key.text!.toLowerCase() : "";
					if (letter) {
						const next = soFar + letter;
						const left = [...openTags()!].filter(([, tag]) => tag.startsWith(next));
						if (left[0]?.[1] === next) {
							typed.set(undefined);
							leap(left[0][0]);
						} else if (left.length) typed.set(next);
						else status.set(`没有标签 ${next}`);
						return true;
					}
					typed.set(key.id === "backspace" && soFar ? soFar.slice(0, -1) : undefined);
					return key.id === "backspace" || key.id === "escape" || key.id === "ctrl+g";
				};

				const book = computed(() => passages(doc().source, doc()));
				const place = computed(() => {
					const { id } = selected().node;
					return book().findIndex(p => p.node.id === id);
				});
				const paneRows = computed(() => {
					const { pane } = areas();
					return pane ? passageRows(book()[place()]!, Math.max(1, pane.columns - (pane.side ? 3 : 2)), theme) : [];
				});
				/** Text rows the pane shows below its title. */
				const paneHeight = () => Math.max(1, (areas().pane?.rows ?? 0) - 1);
				const paneOffset = () => Math.max(0, Math.min(paneTop(), paneRows().length - paneHeight()));
				const scrollPane = (dir: 1 | -1): boolean => {
					const from = paneOffset();
					// One row stays in sight between two screens.
					paneTop.set(from + dir * Math.max(1, paneHeight() - 1));
					paneTop.set(paneOffset());
					return paneOffset() !== from;
				};
				const read = (dir: 1 | -1) => {
					status.set("");
					if (!reading()) {
						reading.set(true);
						return;
					}
					if (scrollPane(dir)) return;
					let i = place() + dir;
					while (book()[i]?.text === "") i += dir;
					const next = book()[i];
					if (next) reveal(next.node.id, dir > 0 ? 0 : Infinity);
					else status.set(dir > 0 ? "已读到末尾" : "已在开头");
				};
				const jump = (step: 1 | -1) => {
					const ids = matches();
					if (ids.length === 0) {
						status.set(search().query ? `没有匹配“${search().query}”` : "");
						return;
					}
					const cur = ids.indexOf(selectedId());
					const next = ids[(cur + step + ids.length) % ids.length]!;
					leap(next);
					status.set(`匹配 ${ids.indexOf(next) + 1}/${ids.length}`);
				};
				const toggle = (id: string) => {
					const next = new Set(collapsed());
					if (next.has(id)) next.delete(id);
					else next.add(id);
					fold(next);
				};

				let revision = 0;
				const reload = async () => {
					const mine = ++revision;
					try {
						const bytes = await boundedRead(file, TEXT_LIMIT);
						if (closed || mine !== revision) return;
						const text = bytes.toString("utf8");
						const next = parseMarkdown(text);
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
							panned.set(false);
						}
						collapsed.set(keep);
						doc.set({ ...next, source: text });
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
					const view = pxView();
					const w = areas().map.columns * cell.w;
					const h = areas().map.rows * cell.h;
					const palette = style() === "classic" ? palettes.classic : palettes.cards;
					const labels = openTags();
					const jumps = labels && { labels, row: cell.h / scale() };
					const svg = mindmapSvg(pxLayout(), view, { w, h }, selectedIn(pxLayout()).node.id, matchSet(), palette, style(), undefined, jumps);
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

				let exporting = false;
				const exportMap = async () => {
					if (exporting) return;
					if (isEmpty(doc())) {
						status.set(EMPTY_NOTE);
						return;
					}
					exporting = true;
					status.set("正在导出 PNG…");
					try {
						const palette = style() === "classic" ? palettes.classic : palettes.cards;
						const out = await exportPng(file, pxLayout(), palette, style(), pageColour(theme));
						const small = out.scale < 1 ? `（地图过大，已缩至 ${Math.round(out.scale * 100)}%，折叠部分分支可更清晰）` : "";
						if (!closed) status.set(`已导出 ${path.basename(out.file)}${small}`);
					} catch (error) {
						if (!closed) status.set(`导出失败：${error instanceof Error ? error.message : String(error)}`);
					} finally {
						exporting = false;
					}
				};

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
					if (overview() && factor < 1) {
						status.set("已是整张图");
						return;
					}
					const now = (scale() * LINE_PX) / cell.h;
					const next = Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, now * factor));
					// The selected node, or the middle of a panned view, keeps its place on the screen.
					const view = pxView();
					const box = selectedIn(pxLayout());
					const x = panned() ? view.left + view.width / 2 : box.x + box.width / 2;
					const y = panned() ? view.top + view.height / 2 : box.mid;
					const shrink = now / next;
					pxScroll = { ...view, left: x - (x - view.left) * shrink, top: y - (y - view.top) * shrink };
					zoom.set(next);
					overview.set(false);
					status.set(`缩放 ${percent()}`);
				};
				const toggleOverview = () => {
					if (mode() !== "image") {
						status.set("全图只作用于图视图");
						return;
					}
					overview.set(!overview());
					centre();
					status.set(`${overview() ? "整张图" : "缩放"} ${percent()}`);
				};
				const insertReference = () => {
					const reference = referenceTo(file, ctx.cwd, book()[place()]!.line + 1);
					if (!ctx.ui.supportsEditor) status.set("这个会话没有输入框");
					else if (!reference) status.set("文件名含控制字符，不能放进输入框");
					else {
						ctx.ui.pasteToEditor(`${reference} `);
						status.set(`已放进输入框：${reference}（未发送）`);
					}
				};

				/** Rows scrolled off the top of the key table; undefined while it is closed. */
				const helpTop = signal<number | undefined>(undefined);
				const helpRows = (width: number) => MAP_HELP.split("\n").flatMap(line => wrap(` ${line}`, width));
				const helpHeight = () => Math.max(1, ui.size().rows - 3);
				const scrollHelp = (by: number) => {
					const last = Math.max(0, helpRows(ui.size().columns).length - helpHeight());
					helpTop.set(Math.max(0, Math.min((helpTop() ?? 0) + by, last)));
				};

				const onKey = (key: KeyEvent): boolean => {
					// Kitty-protocol terminals (Ghostty) also report releases; act on press and repeat only.
					if (key.kind === "release") return false;
					const id = motionId(key.id);
					const is = (binding: Binding): boolean => pressed(binding, id, key.text ?? "");
					if (helpTop() !== undefined) {
						if (is(MAP.help) || is(MAP.back)) helpTop.set(undefined);
						else if (is(MAP.up)) scrollHelp(-1);
						else if (is(MAP.down)) scrollHelp(1);
						else if (is(MAP.pageUp) || is(MAP.readBack)) scrollHelp(-helpHeight());
						else if (is(MAP.pageDown) || is(MAP.read)) scrollHelp(helpHeight());
						else return false;
						return true;
					}
					if (search().typing) return onSearchKey(key);
					const soFar = typed();
					if (soFar !== undefined && onTagKey(key, soFar)) return true;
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
							if (b.depth === cur.depth) { select(b.node.id); break; }
						}
					};
					const horizontal = (dir: 1 | -1) => {
						const bothWays = balanced && cur === l.root;
						if (!bothWays && dir !== (onLeft(cur) ? -1 : 1)) {
							if (cur.parent) select(cur.parent.node.id);
							return;
						}
						if (collapsed().has(cur.node.id)) {
							toggle(cur.node.id);
							return;
						}
						const ahead = bothWays ? cur.children.filter(b => onLeft(b) === dir < 0) : cur.children;
						if (!ahead.length) return;
						const last = ahead.find(b => b.node.id === lastChild.get(cur.node.id));
						const near = ahead.reduce((a, b) => (Math.abs(b.mid - cur.mid) < Math.abs(a.mid - cur.mid) ? b : a));
						select((last ?? near).node.id);
					};
					const arrow = (key: "up" | "down" | "left" | "right") => {
						const dir = key === "up" || key === "left" ? -1 : 1;
						if (mode() !== "image" || style() !== "fishbone") {
							if (key === "up" || key === "down") vertical(dir);
							else horizontal(dir);
							return;
						}
						const box = selectedIn(pxLayout());
						const next = fishboneStep(pxLayout(), box, key);
						// Folded nodes open towards where their children will be, as in the other layouts.
						const outwards = box.parent ? (box.mid < 0 ? "up" : "down") : "left";
						if (next) select(next.node.id);
						else if (key === outwards && collapsed().has(box.node.id)) toggle(box.node.id);
					};
					// After panning the selection out of sight, a move starts from what is on the screen.
					const move = (go: () => void) => {
						const stranded = !panned()
							? undefined
							: mode() === "image"
								? strandedPick(pxLayout(), pxView(), selectedIn(pxLayout()))
								: strandedPlace(textLayout(), textView(), selectedIn(textLayout()));
						if (stranded) select(stranded.node.id);
						else go();
					};
					const page = (dir: 1 | -1) => {
						if (reading()) scrollPane(dir);
						else pan(0, dir * 0.9);
					};

					if (is(MAP.up)) move(() => arrow("up"));
					else if (is(MAP.down)) move(() => arrow("down"));
					else if (is(MAP.left)) move(() => arrow("left"));
					else if (is(MAP.right)) move(() => arrow("right"));
					else if (is(MAP.read)) read(1);
					else if (is(MAP.readBack)) read(-1);
					else if (is(MAP.pane)) reading.set(!reading());
					else if (is(MAP.pageUp)) page(-1);
					else if (is(MAP.pageDown)) page(1);
					else if (is(MAP.branchPrevious)) branch(-1);
					else if (is(MAP.branchNext)) branch(1);
					else if (is(MAP.home)) leap("root");
					else if (is(MAP.end)) leap(l.order[l.order.length - 1]!.node.id);
					else if (is(MAP.tags)) {
						typed.set("");
						status.set("");
						if (!tags()!.size) {
							typed.set(undefined);
							status.set("画面内没有其他节点");
						}
					} else if (is(MAP.retreat)) retreat();
					else if (is(MAP.panUp)) pan(0, -PAN_STEP);
					else if (is(MAP.panDown)) pan(0, PAN_STEP);
					else if (is(MAP.panLeft)) pan(-PAN_STEP, 0);
					else if (is(MAP.panRight)) pan(PAN_STEP, 0);
					else if (is(MAP.centre)) centre();
					else if (is(MAP.zoomIn)) setZoom(ZOOM_STEP);
					else if (is(MAP.zoomOut)) setZoom(1 / ZOOM_STEP);
					else if (is(MAP.overview)) toggleOverview();
					else if (is(MAP.fold)) {
						if (cur.node.children.length > 0) toggle(cur.node.id);
					} else if (is(MAP.only)) {
						if (cur.parent) fold(onlyBranch(cur.node.id, parents()));
						else status.set("先选中一个分支");
					} else if (is(MAP.levels)) fold(collapseFromDepth(tree(), Number(key.text)));
					else if (is(MAP.expandAll)) fold(new Set());
					else if (is(MAP.search)) {
						search.set({ typing: true, query: "" });
						status.set("");
					} else if (is(MAP.searchAgain)) {
						// C-s / C-r reopen the last query, so C-s C-s repeats a search as in Emacs.
						search.set({ typing: true, query: search().query });
						status.set("");
					} else if (is(MAP.clear)) search.set({ typing: false, query: "" });
					else if (is(MAP.next)) jump(1);
					else if (is(MAP.previous)) jump(-1);
					else if (is(MAP.reference)) insertReference();
					else if (is(MAP.export)) void exportMap();
					else if (is(MAP.reload)) void reload();
					else if (is(MAP.layout)) {
						if (mode() === "text") status.set("布局只作用于图视图");
						else {
							pxScroll = undefined;
							panned.set(false);
							override.set(MAP_STYLES[(MAP_STYLES.indexOf(style()) + 1) % MAP_STYLES.length]);
							status.set("");
						}
					} else if (is(MAP.mode)) {
						if (!canDraw) status.set("终端不支持图片协议（tmux 需 allow-passthrough on），只能用文字视图");
						else {
							lastSvg = "";
							raster.set(undefined);
							panned.set(false);
							mode.set(mode() === "image" ? "text" : "image");
						}
					} else if (is(MAP.help)) helpTop.set(0);
					else if (is(MAP.back)) {
						if (reading()) reading.set(false);
						else if (search().query) {
							search.set({ typing: false, query: "" });
							status.set("");
						} else close();
					} else return false;
					return true;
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
					const hints = helpTop() !== undefined ? HELP_HINTS : reading() ? PANE_HINTS : MAP_HINTS;
					const letters = typed();
					const last = s.typing
						? `/${s.query}▏  (enter 跳转 · C-s/C-r 下/上一个 · esc 取消)`
						: letters !== undefined
							? `跳转到：${letters}▏  (输入节点上的字母 · Backspace 退一位 · Esc 取消)`
							: s.query
								? `搜索“${s.query}”：${matches().length} 个匹配 · ${hints}`
								: hints;
					return [
						padTo(theme.fg("accent", truncate(` ${trail.join(" › ")}`, width)), width),
						padTo(theme.fg("muted", truncate(` ${last}`, width)), width),
					];
				};

				// jsx() rather than TSX: the JSX runtime import Bun's transpiler injects is not host-resolved for extensions.
				const mapText = jsx("canvas", {
					paint: () => renderViewport(textLayout(), textView(), selectedIn(textLayout()).node.id, matchSet(), paint, openTags()),
				});
				// One image node for the session; its props are accessors, so a new raster swaps the blob in place.
				const mapImage = jsx("image", {
					blob: () => raster()?.blob,
					w: () => raster()?.w,
					h: () => raster()?.h,
					max: () => ({ w: `${areas().map.columns}ch`, h: `${areas().map.rows}lines` }),
					alt: "[思维导图]",
				});
				// Until the picture for a resized map arrives the previous one stands in, shrunk to
				// fit; these rows make up its height so that nothing below moves.
				const mapFill = jsx("canvas", {
					paint: () => {
						const { columns, rows } = areas().map;
						const { w = 1, h = 1 } = raster() ?? {};
						const drawn = Math.ceil((h * Math.min(1, (columns * cell.w) / w, (rows * cell.h) / h)) / cell.h);
						return new Array<string>(Math.max(0, rows - drawn)).fill("");
					},
				});
				const paneView = jsx("canvas", {
					paint: () => {
						const { pane } = areas();
						if (!pane || pane.rows === 0) return [];
						const edge = pane.side ? theme.fg("border", "│") : "";
						const width = pane.columns - (pane.side ? 1 : 0);
						const { node, line } = book()[place()]!;
						const rows = paneRows();
						const top = paneOffset();
						const left = rows.length - top - paneHeight();
						const where = ` · 第 ${line + 1} 行 · ${place() + 1}/${book().length}${left > 0 ? ` · 还有 ${left} 行` : ""} `;
						const name = node.kind === "root" && node.runs.length === 0 ? path.basename(file) : displayText(node);
						const title = truncate(` ${truncate(name, Math.max(1, width - visibleWidth(where) - 1))}${where}`, width);
						const text = rows.length ? rows.slice(top, top + paneHeight()) : [theme.fg("muted", "（这个节点没有自己的正文）")];
						return Array.from({ length: pane.rows }, (_, i) =>
							edge + (i === 0 ? theme.style("strong inverse", padTo(title, width)) : padTo(truncate(` ${text[i - 1] ?? ""}`, width), width)),
						);
					},
				});
				const helpView = jsx("canvas", {
					paint: (width: number) => {
						const rows = helpRows(width);
						const top = Math.min(helpTop() ?? 0, Math.max(0, rows.length - helpHeight()));
						return Array.from({ length: helpHeight() }, (_, i) => rows[top + i] ?? "");
					},
				});
				const showImage = computed(() => mode() === "image" && raster() !== undefined);
				const beside = computed(() => areas().pane?.side);
				const showHelp = computed(() => helpTop() !== undefined);
				const map = () => (showImage() ? [mapImage, mapFill] : mapText);
				return jsx("col", {
					onKey,
					children: [
						jsx("canvas", { paint: (width: number) => [header(width)] }),
						() => {
							if (showHelp()) return helpView;
							if (!beside()) return [jsx("col", { children: map }), paneView];
							return jsx("row", { children: [jsx("col", { basis: () => areas().map.columns, children: map }), paneView] });
						},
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
