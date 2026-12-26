/**
 * Every preview key in one table: input dispatch, the help screen and the
 * footers all read these bindings, so documentation cannot drift from behaviour.
 *
 * A one-character key matches the typed text (case-sensitive, never the base
 * layout of a non-Latin keyboard); longer names match OMP key ids after
 * `motionId`, which turns Emacs chords into the arrows they stand for.
 */
export interface Binding { keys: readonly string[]; help: string }

const bind = (keys: string, help: string): Binding => ({ keys: keys.split(" "), help });

export const VIEW = {
  back: bind("q escape", "Back one level; close only at the outermost view"),
  close: bind("ctrl+c", "Close immediately (Esc or C-g cancels a prompt)"),
  up: bind("up k", "Scroll up"),
  down: bind("down j", "Scroll down"),
  pageUp: bind("pageUp", "Previous screen"),
  pageDown: bind("pageDown space", "Next screen"),
  left: bind("left h", "Scroll long lines left when wrapping is off"),
  right: bind("right l", "Scroll long lines right when wrapping is off"),
  home: bind("home", "Start of text"),
  end: bind("end", "End of text"),
  search: bind("/ ctrl+s ctrl+r", "Search; in the prompt Tab or C-s: next, C-r: previous"),
  next: bind("tab n", "Next search match (wraps)"),
  previous: bind("p", "Previous search match (wraps)"),
  select: bind("v", "Select source lines (Markdown switches to its source)"),
  reference: bind("y", "Put path:lines in the input box; it is never sent"),
  changes: bind("c", "Changes against HEAD, or back to the file"),
  wrap: bind("w", "Toggle line wrapping"),
  numbers: bind("#", "Toggle source line numbers (remembered)"),
  source: bind("s", "Markdown source / PDF extracted text"),
  edit: bind("e", "Edit in Emacs (C-x C-s saves, C-x C-c returns)"),
  shell: bind("!", "Shell in the right pane, focused immediately"),
  mindmap: bind("x", "Mind map of a Markdown file (? there lists its keys)"),
  image: bind("enter i", "Focus the first visible Markdown image"),
  leave: bind("b", "Return from an image, help or diagnostics"),
  remote: bind("f", "Ask to fetch remote Markdown images"),
  reload: bind("r", "Reload (source file changes also reload)"),
  browse: bind("o", "Browse the current file's directory"),
  help: bind("?", "This help"),
  diagnostics: bind("d", "Terminal capabilities and PDF text support"),
} satisfies Record<string, Binding>;

export const IMAGE = {
  zoomIn: bind("+ =", "Zoom in"),
  zoomOut: bind("-", "Zoom out"),
  fit: bind("0", "Fit to the window"),
  actual: bind("1", "Actual raster size"),
  previous: bind("[ pageUp", "Previous directory image (wraps) or PDF page"),
  next: bind("] pageDown", "Next directory image (wraps) or PDF page"),
  page: bind("g", "Jump to a PDF page"),
} satisfies Record<string, Binding>;

export const LIST = {
  open: bind("enter right l", "Open the selected file or directory"),
  parent: bind("left h backspace ^", "Parent directory (the child stays selected)"),
  next: bind("down j n", "Next entry"),
  previous: bind("up k p", "Previous entry"),
  changes: bind("c", "Only files changed against HEAD, or everything"),
  reference: bind("y", "Put the selected path in the input box"),
  newFile: bind("a", "New file"),
  newDirectory: bind("A +", "New directory"),
  rename: bind("R", "Rename the selected entry"),
  remove: bind("D delete", "Delete the selected entry (asks first)"),
  refresh: bind("g r", "Re-read the directory"),
  filter: bind("/ ctrl+s ctrl+r", "Filter by name"),
} satisfies Record<string, Binding>;

/** The mind map; its screen is in Chinese, and so are these. */
export const MAP = {
  read: bind("space", "往下读：先打开阅读栏，读完一个节点接着下一个"),
  readBack: bind("backspace", "往回读"),
  pane: bind("enter", "打开 / 关闭阅读栏（选中节点的完整原文）"),
  pageDown: bind("pageDown", "阅读栏下翻一屏；未打开时画面下移一屏"),
  pageUp: bind("pageUp", "阅读栏上翻一屏；未打开时画面上移一屏"),
  up: bind("up k", "上一个节点"),
  down: bind("down j", "下一个节点"),
  left: bind("left h", "向左：父节点，或左侧的子节点；鱼骨图中为左边的分支"),
  right: bind("right l", "向右：上次停留的子节点，或父节点；鱼骨图中为右边的分支"),
  branchPrevious: bind("[", "上一个主分支"),
  branchNext: bind("]", "下一个主分支"),
  home: bind("home g", "根节点"),
  end: bind("end", "最后一个节点"),
  tags: bind("f", "给画面内的节点标上字母，按字母直接选中"),
  retreat: bind("b", "回到跳转前的节点（f、搜索、[ ]、Home / End 之后）"),
  panUp: bind("K shift+up", "画面上移，选中节点不变"),
  panDown: bind("J shift+down", "画面下移"),
  panLeft: bind("H shift+left", "画面左移"),
  panRight: bind("L shift+right", "画面右移"),
  centre: bind("ctrl+l", "选中节点居中"),
  zoomIn: bind("+ =", "放大"),
  zoomOut: bind("-", "缩小"),
  overview: bind("z", "整张图 / 原来的缩放，来回切换"),
  fold: bind("tab", "折叠 / 展开选中节点"),
  only: bind(".", "只展开当前分支，收起其余分支"),
  levels: bind("1 2 3 4 5 6 7 8 9", "展开到第几级"),
  expandAll: bind("0", "全部展开"),
  search: bind("/", "搜索；输入时 C-s / C-r 跳到下 / 上一处"),
  searchAgain: bind("ctrl+s ctrl+r", "继续编辑上次的搜索"),
  next: bind("n", "下一处匹配"),
  previous: bind("N", "上一处匹配"),
  clear: bind("ctrl+g", "清除搜索"),
  layout: bind("m", "切换图形布局"),
  mode: bind("v", "切换图形 / 文字视图"),
  reference: bind("y", "把 路径:行号 放进输入框"),
  export: bind("P", "整张导图存为 PNG"),
  reload: bind("r", "重新读取文件"),
  help: bind("?", "打开 / 关闭这份按键表"),
  back: bind("q escape", "逐级退回：按键表、阅读栏、搜索、导图；Esc 也取消跳转字母"),
} satisfies Record<string, Binding>;

export function pressed(binding: Binding, id: string, text: string): boolean {
  return binding.keys.some(key => key === (key.length === 1 ? text : id));
}

const NAMES: Record<string, string> = {
  escape: "Esc", up: "↑", down: "↓", left: "←", right: "→", pageUp: "PgUp", pageDown: "PgDn", home: "Home", end: "End",
  enter: "Enter", tab: "Tab", space: "Space", backspace: "Backspace", delete: "Delete",
};
const keyLabel = (key: string): string => NAMES[key]
  ?? (key.startsWith("shift+") ? `S-${keyLabel(key.slice(6))}` : key.replace(/^ctrl\+/, "C-"));

/** Footer entry: the first key of each binding, then what they do. */
export function hint(text: string, ...bindings: Binding[]): string {
  return `${bindings.map(binding => keyLabel(binding.keys[0])).join("/")}: ${text}`;
}

const section = (bindings: Record<string, Binding>): string => Object.values(bindings)
  .map(({ keys, help }) => `${keys.map(keyLabel).join("  ").padEnd(26)} ${help}`).join("\n");

export const MAP_HELP = section(MAP);

export const HELP = `omp-view — local previews; nothing is sent to the model

/view <path> or /v <path>    Tab completes files and directories
/view <path>:<line>        Open at a line (a PDF page for PDFs)
/view or /v                Quick Open: recent files, paths, fuzzy file names
Cmd+P / Ctrl+P on Windows   Quick Open (inside omp-view, Ctrl+P moves up)
/view --diagnostics        Terminal capabilities and PDF text support

Emacs chords act as the keys they name on every omp-view screen:
C-p C-n C-b C-f = Up Down Left Right · M-v C-v = PgUp PgDn · M-< M-> = Home End
(Alt/Meta chords need Option sent as Alt in macOS terminals.)

${section(VIEW)}

Selecting lines: ↑ ↓ PgUp PgDn Home End extend, y inserts the reference, v / Esc cancels.
Shell: C-x then o, or F6, switches sides (tmux: prefix then o).
VIEW_PATH is the selected entry or previewed file.

On an image or PDF page (arrows / hjkl pan):
${section(IMAGE)}

In a directory (/view <dir>, or o), like Emacs Dired:
${section(LIST)}

PNG, JPEG, static GIF, WebP and SVG; SVG is rasterized.
Images are bounded to 4096px per side; actual size uses that raster.
PDF pages render natively; extracted text needs Poppler's pdftotext. Scans have no text without OCR.
Files over 2 MiB show their beginning only; the title says how much.
Binary files show byte offsets, hex bytes and printable ASCII side by side.
HTML opens as source only. Scripts never run; remote images are not fetched automatically.
Quick Open: arrows or C-p/C-n select, Tab completes, Enter opens; Esc clears then closes.
PI_VIEW_SHORTCUT overrides Quick Open (for example: ctrl+alt+p).
Ghostty forwarding if needed: keybind = super+p=csi:112;9u
PI_VIEW_IMAGES=off forces text/path fallbacks.`;
