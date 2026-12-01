import { unwatchFile, watchFile, type Stats } from "node:fs";
import { lstat, mkdir, rename, rm, stat, writeFile } from "node:fs/promises";
import { basename, dirname, extname, join } from "node:path";
import { stripVTControlCharacters } from "node:util";
import { lexer, type Token } from "marked";
import { markdownLook } from "@oh-my-pi/pi-tui/text/markdown/look";
import { highlightCode, isKeyRelease, keyOf, markdownLines, motionId, sliceByColumn, terminalCapabilities, truncateToWidth, visibleWidth, wrapTextWithAnsi, type Theme, type UiHost } from "./tui.ts";
import { LineInput } from "./line-input.ts";
import { listDirectory, MAX_LIST_ENTRIES, type FileEntry } from "./paths.ts";
import { readFileDetails, type FileDetails } from "./file-details.ts";
import { fileColumns, FULL_LIST_WIDTH, shellWidth } from "./file-columns.ts";
import { isImagePath, loadDocument, loadImage, loadPdfPage, mediaDiagnostics, pdfText, renderRaster, safeText, type ImageSource, type PreviewDocument } from "./documents.ts";
import { capabilities, createTerminalImage, type HostCapabilities, type TerminalImage } from "./host.ts";
import { runEmacs } from "./emacs.ts";
import { splitShell } from "./shell.ts";
import { startShellPane, type ShellPane } from "./shell-pane.ts";
import { flushLineNumbersSave, queueLineNumbersSave, readLineNumbers } from "./settings.ts";
import { pieImageTarget, pieLegend } from "./markdown-pie.ts";

type TextUnit = { content: string; spans: { row: number; start: number; end: number; offset: number }[] };
type LayoutBlock = { kind: "text"; lines: string[]; units?: TextUnit[] } | { kind: "image"; target: string; alt: string; rows: number };
type SearchMatch = { row: number; endRow: number };
type SearchRange = { start: number; end: number };
type SearchState = { query: string; matches: SearchMatch[]; highlights: Map<number, SearchRange[]> };
type Frame = { abort: AbortController; component?: TerminalImage; retired?: TerminalImage; error?: string; rendered?: string; pending?: string };
const LANGUAGE_ALIASES: Record<string, string> = {
  ts: "typescript", mts: "typescript", cts: "typescript", js: "javascript", mjs: "javascript", cjs: "javascript", jsx: "javascript",
  py: "python", pyi: "python", rs: "rust", rb: "ruby", sh: "bash", zsh: "bash", h: "c", cc: "cpp", cxx: "cpp", hpp: "cpp", hh: "cpp",
  kt: "kotlin", kts: "kotlin", cs: "csharp", fs: "fsharp", yml: "yaml", htm: "html", md: "markdown", mdx: "markdown",
  gql: "graphql", proto: "protobuf", tf: "hcl", ex: "elixir", exs: "elixir", erl: "erlang", hs: "haskell", ml: "ocaml",
  jl: "julia", ps1: "powershell", m: "objc", mm: "objc", sol: "solidity", sv: "verilog", mk: "make", patch: "diff",
};

function languageFromPath(path: string): string | undefined {
  const name = basename(path).toLowerCase();
  if (name === ".env" || name.startsWith(".env.")) return "env";
  if (name === "dockerfile" || name.startsWith("dockerfile.") || name === "containerfile") return "dockerfile";
  if (name === "cmakelists.txt") return "cmake";
  if (name === "makefile") return "make";
  const extension = extname(name).slice(1);
  return Object.hasOwn(LANGUAGE_ALIASES, extension) ? LANGUAGE_ALIASES[extension] : extension || undefined;
}
type LoadedImage = { image?: ImageSource; error?: string; promise?: Promise<ImageSource>; abort?: AbortController };

function isGalleryEntry(entry: FileEntry): boolean {
  return !entry.directory && isImagePath(entry.name);
}

function markdownSourceUnits(source: string): string[] {
  const units: string[] = [];
  let content = "";
  const flush = (): void => {
    const text = content.replace(/\s+/g, " ").trim();
    if (text) units.push(text);
    content = "";
  };
  const walk = (tokens: readonly Token[]): void => {
    for (const token of tokens) {
      if (token.type === "code") {
        flush();
        for (const line of token.text.split("\n")) { content = line; flush(); }
      } else if (["br", "space", "hr", "html"].includes(token.type)) flush();
      else if (token.type === "list") {
        flush();
        for (const item of token.items) { walk(item.tokens); flush(); }
      } else if (token.type === "table") {
        flush();
        for (const row of [token.header, ...token.rows]) {
          for (const cell of row) { walk(cell.tokens); flush(); }
        }
      } else {
        if ("tokens" in token && Array.isArray(token.tokens)) walk(token.tokens);
        else if ("text" in token && typeof token.text === "string") content += token.text;
        if (token.type === "paragraph" || token.type === "heading" || token.type === "blockquote") flush();
      }
    }
  };
  for (const token of lexer(source)) { walk([token]); flush(); }
  return units;
}
const HELP = `omp-view — local previews; nothing is sent to the model

/view <path> or /v <path>    Tab completes files and directories
/view or /v                Quick Open: recent session files and paths
Cmd+P / Ctrl+P on Windows   Quick Open (inside omp-view, Ctrl+P moves up)
/view --diagnostics        Terminal capabilities and PDF dependencies

Emacs chords act as the keys they name on every omp-view screen:
C-p C-n C-b C-f = Up Down Left Right · M-v C-v = PgUp PgDn · M-< M-> = Home End
(Alt/Meta chords need Option sent as Alt in macOS terminals.)

q / Esc                    Back one level; close only at the outermost view
Ctrl+C                     Close immediately (Esc or C-g cancels a prompt)
Up/Down, j/k, PgUp/PgDn    Scroll text (Space pages down); arrows/hjkl pan an image
Left/Right, h/l            Scroll long lines sideways when wrapping is off
Home / End                 Start / end of text
/ or C-s                   Search; in the prompt C-s / C-r jump to next / previous
n / N                      Next / previous search match
w                          Toggle line wrapping
#                          Toggle source line numbers (remembered)
s                          Markdown source / PDF extracted text
e                          Edit in Emacs (C-x C-s saves, C-x C-c returns)
!                          Shell in the right pane, focused immediately
                           C-x then o, or F6, switches sides (tmux: prefix then o)
                           VIEW_PATH is the selected entry or previewed file
x                          Mind map of a Markdown file (q / Esc returns)
Enter or i                 Focus the first visible Markdown image
b                          Return from an image/help/diagnostics
+ / -                      Zoom a focused image or PDF page
0 / 1                      Fit / actual raster size
[ / ] or PgUp/PgDn         Previous / next directory image (wraps) or PDF page
g                          Jump to a PDF page
r                          Reload (source file changes also reload)
f                          Ask to fetch remote Markdown images
o                          Browse the current file's directory

In a directory (/view <dir>, or o), like Emacs Dired:
Enter, Right, l            Open the selected file or directory
Left, h, Backspace, ^      Parent directory (the child stays selected)
n / p                      Next / previous entry
a                          New file
A or +                     New directory
R                          Rename the selected entry
D or Delete                Delete the selected entry (asks first)
g or r                     Re-read the directory
/ or C-s                   Filter by name

? / d                      Help / diagnostics

PNG, JPEG, static GIF, WebP and SVG; SVG is rasterized.
Images are bounded to 4096px per side; actual size uses that raster.
PDF requires Poppler. Scans have no searchable text without OCR.
Binary files show byte offsets, hex bytes and printable ASCII side by side.
HTML opens as source only. Scripts never run; remote images are not fetched automatically.
Quick Open: arrows or C-p/C-n select, Tab completes, Enter opens; Esc clears then closes.
PI_VIEW_SHORTCUT overrides Quick Open (for example: ctrl+alt+p).
Ghostty forwarding if needed: keybind = super+p=csi:112;9u
PI_VIEW_IMAGES=off forces text/path fallbacks.`;

type InputMode = "search" | "filter" | "page" | "rename" | "new file" | "new directory";

export class PreviewViewer {
  private document?: PreviewDocument;
  private abort = new AbortController();
  private closed = false;
  private loading = false;
  private message = "";
  private path: string;
  private watcher?: { path: string; listener: (current: Stats, previous: Stats) => void };
  private reloadTimer?: NodeJS.Timeout;
  private offset = 0;
  private binaryRowBytes = 0;
  private matchRow?: number;
  private matchHit?: { list: SearchMatch[]; index: number };
  private horizontal = 0;
  private width = 80;
  private bodyHeight = 20;
  private directoryPageSize = 1;
  private totalRows = 0;
  private wrap = true;
  private numbers = readLineNumbers();
  private source = false;
  private page = 1;
  private pdfSource?: string;
  private pdfTextLoading?: AbortController;
  private focusImage?: string;
  private zoom = 1;
  private actualSize = false;
  private panX = 0.5;
  private panY = 0.5;
  private remoteAllowed = false;
  private remotePrompt = false;
  private confirmDelete?: FileEntry;
  private panel?: string;
  private layout?: { key: string; blocks: LayoutBlock[]; search?: SearchState };
  private frames = new Map<string, Frame>();
  private images = new Map<string, LoadedImage>();
  // Retain geometry after pixel-cache eviction so scrolling keeps block heights stable.
  private imageDimensions = new Map<string, { width: number; height: number }>();
  private imageJobs: Promise<unknown> = Promise.resolve();
  private requestedImages = new Set<string>();
  private visibleImages: string[] = [];
  private input = new LineInput();
  private inputMode?: InputMode;
  private query = "";
  private filter = "";
  private picker?: { directory: string; entries: FileEntry[]; selected: number };
  private readonly fileDetails = new WeakMap<FileEntry, FileDetails>();
  private readingDetails = false;
  private gallery?: { entries: FileEntry[]; index: number };
  private readonly parents: { directory: string; filter: string }[] = [];
  private editorRunning = false;
  private shellPane?: ShellPane;
  private shellFocused = false;
  private focusPrefix = false;
  private openingShellPane = false;
  private _focused = true;

  constructor(private ui: UiHost, private theme: Theme, private done: () => void, path: string, initial?: "help" | "diagnostics", private onOpen?: (path: string) => void, private isFocused?: () => boolean, private onMindmap?: (path: string) => void) {
    this.path = path;
    this.input.onSubmit = value => this.submitInput(value);
    if (initial === "help") this.panel = HELP;
    else if (initial === "diagnostics") void this.showDiagnostics();
    else void this.open(path);
  }

  get focused(): boolean { return this.isFocused?.() ?? this._focused; }
  set focused(value: boolean) {
    this._focused = value; this.input.focused = value && !!this.inputMode;
  }

  // External programs own all input until the terminal is handed back.
  get terminalBusy(): boolean { return this.editorRunning; }

  private redraw(clearLayout = false): void {
    if (clearLayout) { this.layout = undefined; this.matchRow = undefined; }
    if (!this.closed) this.ui.requestRender();
  }

  invalidate(): void {
    this.layout = undefined;
    for (const frame of this.frames.values()) frame.component?.invalidate();
  }

  dispose(): void {
    if (this.closed) return;
    this.closed = true;
    this.shellPane?.dispose();
    this.shellPane = undefined;
    this.abort.abort();
    this.stopWatching();
    clearTimeout(this.reloadTimer);
    flushLineNumbersSave();
    this.clearFrames();
    this.images.clear();
    this.imageDimensions.clear();
  }

  private clearFrames(): void {
    for (const frame of this.frames.values()) { frame.abort.abort(); frame.component?.dispose(); frame.retired?.dispose(); }
    this.frames.clear();
  }

  /**
   * Load `path`. A directory listing selects `select`, else the entry selected
   * before a reload, else the previously open path (the file or child directory
   * just left).
   */
  private async open(path: string, reload = false, select?: string, filter = ""): Promise<"missing" | void> {
    const previous = select ?? (reload ? this.filteredEntries()[this.picker?.selected ?? -1]?.path : this.path);
    clearTimeout(this.reloadTimer);
    this.abort.abort();
    const controller = this.abort = new AbortController();
    if (path !== this.path) this.stopWatching();
    this.clearFrames();
    this.images.clear();
    this.imageDimensions.clear();
    this.loading = true;
    this.message = "";
    if (!this.watcher) this.watchPath(path);
    if (!reload) {
      this.document = undefined; this.picker = undefined; this.panel = undefined;
      this.binaryRowBytes = 0;
      this.offset = 0; this.horizontal = 0; this.source = false; this.page = 1;
      this.query = ""; this.filter = filter; this.focusImage = undefined; this.remoteAllowed = false;
      this.resetZoom();
    }
    this.pdfSource = undefined;
    this.path = path;
    this.redraw(true);
    try {
      const info = await stat(path);
      if (controller.signal.aborted) return;
      if (info.isDirectory()) {
        this.stopWatching();
        const entries = await listDirectory(path);
        if (controller.signal.aborted) return;
        this.gallery = undefined;
        this.picker = { directory: path, entries, selected: 0 };
        if (select && !this.filteredEntries().some(entry => entry.path === select)) this.filter = "";
        this.picker.selected = Math.max(0, this.filteredEntries().findIndex(entry => entry.path === previous));
        if (entries.length >= MAX_LIST_ENTRIES) this.message = `Listing capped at ${MAX_LIST_ENTRIES} entries; open a specific path directly`;
        this.document = undefined;
      } else {
        const document = await loadDocument(path, controller.signal);
        if (controller.signal.aborted) return;
        this.document = document;
        this.picker = undefined;
        if (!reload) this.onOpen?.(path);
        if (document.kind === "pdf") {
          this.page = Math.min(this.page, document.pages);
          if (!capabilities().protocol) this.source = true;
        }
        if (document.kind === "image") this.images.set(path, { image: document.image });
        if (this.source && document.kind === "pdf") void this.loadPdfText();
      }
    } catch (error) {
      if (!controller.signal.aborted) {
        this.message = safeText((error as Error).message);
        const cause = error as NodeJS.ErrnoException;
        if (cause.code === "ENOENT" && cause.path === path) return "missing";
      }
    } finally {
      if (!controller.signal.aborted) { this.loading = false; this.redraw(true); }
    }
  }

  private openParent(restoreFilter = false): void {
    this.gallery = undefined;
    const parent = this.parents.pop();
    void this.open(parent?.directory ?? dirname(this.path), false, this.path, restoreFilter ? parent?.filter : "");
  }

  private watchPath(path: string): void {
    const listener = (): void => {
      clearTimeout(this.reloadTimer);
      this.reloadTimer = setTimeout(() => { if (!this.closed) void this.open(path, true); }, 200);
    };
    this.watcher = { path, listener };
    watchFile(path, { interval: 250 }, listener);
  }

  private stopWatching(): void {
    if (!this.watcher) return;
    unwatchFile(this.watcher.path, this.watcher.listener);
    this.watcher = undefined;
  }

  private resetZoom(): void { this.zoom = 1; this.actualSize = false; this.panX = 0.5; this.panY = 0.5; }

  private async showDiagnostics(): Promise<void> {
    const cap = capabilities();
    this.panel = ["omp-view diagnostics", "", ...cap.details, "", "Checking PDF tools…"].join("\n");
    this.offset = 0; this.clearFrames(); this.redraw(true);
    const panel = this.panel;
    const media = await mediaDiagnostics();
    if (!this.closed && this.panel === panel) {
      this.panel = ["omp-view diagnostics", "", ...cap.details, "", ...media, "", "Images: sharp, static first frame; maximum source raster 4096px/side", "HTML: source only; no webpage rendering or script execution", "Remote Markdown images: permission required", "Preview content: never added to model context", "", "q / Esc: back or close"].join("\n");
      this.redraw(true);
    }
  }

  private imageMode(): boolean {
    return !this.panel && !this.picker && (!!this.focusImage || this.document?.kind === "image" || (this.document?.kind === "pdf" && !this.source));
  }

  private editable(): boolean { return !this.loading && !this.panel && !this.picker && !this.imageMode() && (this.document?.kind === "text" || this.document?.kind === "markdown"); }
  private mindmappable(): boolean { return this.onMindmap !== undefined && !this.loading && !this.panel && !this.picker && !this.imageMode() && this.document?.kind === "markdown"; }

  /** Runs the editor on the handed-over terminal; resolves with an error message, if any. */
  protected runEditor(path: string): Promise<string | undefined> { return runEmacs(path); }

  protected startShellPane = startShellPane;

  private startEmbeddedShell(cwd: string, selected: string | undefined): void {
    if (!this.shellPane) {
      const { columns, rows } = this.ui.size();
      try {
        this.shellPane = this.startShellPane(cwd, selected, shellWidth(columns, !!this.picker), Math.max(1, rows - 2),
          () => this.redraw(), message => { void this.shellEnded(message); });
      } catch (error) {
        this.message = safeText(`Shell failed: ${(error as Error).message}`);
        this.redraw(); return;
      }
    }
    this.shellFocused = true;
    this.redraw();
  }

  private async shellEnded(message?: string): Promise<void> {
    if (this.closed) return;
    const pane = this.shellPane;
    this.shellPane = undefined;
    this.shellFocused = false;
    this.focusPrefix = false;
    pane?.dispose();
    this.redraw();
    // The left pane may have navigated while the shell was running.
    if (!this.editorRunning && !this.loading) {
      const result = await this.open(this.path, true);
      if (result === "missing" && !this.closed) {
        const parent = this.parents.pop();
        await this.open(parent?.directory ?? dirname(this.path), false, undefined, parent?.filter);
      }
    }
    if (message && !this.closed) { this.message = safeText(message); this.redraw(); }
  }

  /** Run before host shortcuts, including Ctrl-C and bracketed paste. */
  handleShellInput(raw: string): boolean {
    if (!this.shellPane || this.editorRunning || this.closed) return false;
    const key = keyOf(raw);
    if (key?.kind === "release") return this.focusPrefix || this.shellFocused || key.id === "f6";
    let switchFocus = key?.id === "f6";
    if (this.focusPrefix) {
      this.focusPrefix = false;
      if (key?.id === "o" && key.kind === "press") switchFocus = true;
      else if (this.shellFocused) this.shellPane.write("\x18"); // replay C-x for other shell bindings
    } else if (key?.id === "ctrl+x" && key.kind === "press") {
      this.focusPrefix = true;
      return true;
    }
    if (switchFocus) {
      if (key?.kind === "press") { this.shellFocused = !this.shellFocused; this.redraw(); }
      return true;
    }
    if (!this.shellFocused) return false;
    this.shellPane.write(raw);
    return true;
  }

  private async openShellPane(pane: string, cwd: string, selected: string | undefined): Promise<void> {
    if (this.openingShellPane) return;
    this.openingShellPane = true;
    try { await splitShell(pane, cwd, selected, shellWidth(this.ui.size().columns, !!this.picker)); }
    catch (error) {
      if (!this.closed) {
        const err = error as Error & { stderr?: string };
        this.message = safeText(`tmux split failed: ${err.stderr?.trim() || err.message}`);
        this.redraw();
      }
    } finally { this.openingShellPane = false; }
  }

  private async startEditing(): Promise<void> {
    this.editorRunning = true;
    this.stopWatching(); this.clearFrames();
    clearTimeout(this.reloadTimer);
    this.matchRow = undefined; this.matchHit = undefined;
    try {
      let message: string | undefined;
      try { message = await this.ui.suspend(() => this.runEditor(this.path)); }
      catch (error) { message = `Emacs failed: ${(error as Error).message}`; }
      if (this.closed) return;
      await this.open(this.path, true);
      if (message && !this.closed) { this.message = safeText(message); this.redraw(); }
    } finally { this.editorRunning = false; }
  }

  requestClose(): boolean {
    if (!this.editorRunning && !this.shellPane) return true;
    this.message = this.editorRunning ? "Emacs is running — exit it with C-x C-c first" : "Shell is running — press F6 and exit it first";
    this.redraw(); return false;
  }

  private closeViewer(): void {
    if (this.requestClose()) { this.dispose(); this.done(); }
  }

  private setPage(page: number): void {
    if (this.document?.kind !== "pdf") return;
    page = Math.max(1, Math.min(this.document.pages, page));
    if (page === this.page) return;
    this.page = page;
    this.resetZoom();
    this.redraw();
  }

  // Numbering applies to text/code and Markdown source rows only — never to
  // rendered Markdown, extracted PDF text, panels, the picker, or any image
  // display (the imageMode guard also absorbs a stale focused image from
  // batched input arriving between a source toggle and its repaint).
  private get numbersEligible(): boolean {
    return !this.panel && !this.picker && !this.imageMode()
      && (this.document?.kind === "text" || (this.document?.kind === "markdown" && this.source));
  }

  private toggleNumbers(): void {
    if (!this.numbersEligible) return;
    this.numbers = !this.numbers;
    queueLineNumbersSave(this.numbers);
    this.redraw(true);
  }

  handleInput(data: string): void {
    if (this.closed || this.terminalBusy || this.handleShellInput(data) || isKeyRelease(data)) return;
    const raw = data;
    const key = keyOf(data);
    if (key?.text) data = key.text;
    const id = motionId(key?.id ?? "");
    if (id === "ctrl+c") { this.closeViewer(); return; }
    if (id === "escape" || id === "ctrl+g") {
      if (this.inputMode || this.confirmDelete || this.remotePrompt) {
        this.inputMode = undefined; this.input.focused = false; this.confirmDelete = undefined; this.remotePrompt = false;
        this.redraw();
        return;
      }
      if (id === "ctrl+g") return;
    }
    if (this.confirmDelete) {
      const entry = this.confirmDelete;
      this.confirmDelete = undefined;
      if (data.toLowerCase() === "y") void this.deleteEntry(entry); else this.redraw();
      return;
    }
    if (this.remotePrompt) {
      this.remotePrompt = false;
      if (data.toLowerCase() === "y") {
        this.remoteAllowed = true; this.message = "";
        this.images.clear(); this.clearFrames(); this.redraw(true);
      } else this.redraw();
      return;
    }
    if (this.inputMode === "search" && (id === "ctrl+s" || id === "ctrl+r")) { this.isearch(id === "ctrl+s" ? 1 : -1); return; }
    if (this.inputMode) { this.input.handleInput(raw); this.redraw(); return; }
    if (data === "!" && !this.panel && !this.loading && (this.picker || this.document)) {
      const cwd = this.picker?.directory ?? dirname(this.path);
      const selected = this.picker ? this.filteredEntries()[this.picker.selected]?.path : this.path;
      const pane = process.env.TMUX_PANE;
      if (terminalCapabilities().multiplexer === "tmux" && process.env.TMUX && pane && /^%\d+$/.test(pane))
        void this.openShellPane(pane, cwd, selected);
      else this.startEmbeddedShell(cwd, selected);
      return;
    }
    const back = data === "q" || id === "escape";
    if (back && !this.focusImage && !(this.panel && (this.document || this.picker || this.parents.length || this.loading))) {
      if (this.parents.length) this.openParent(true);
      else this.closeViewer();
      return;
    }
    if (data === "?") { this.panel = HELP; this.offset = 0; this.clearFrames(); this.redraw(true); return; }
    if (data === "d") { void this.showDiagnostics(); return; }
    if (data === "b" || back) {
      if (this.panel) this.panel = undefined;
      else { this.focusImage = undefined; this.resetZoom(); }
      this.offset = 0;
      if (!this.document && !this.picker) void this.open(this.path);
      this.redraw(true); return;
    }
    if (data === "r") { void this.open(this.path, true); return; }
    if (data === "o") {
      if (this.picker) void this.open(this.picker.directory);
      else this.openParent();
      return;
    }
    if (!this.panel && this.document?.kind === "binary") {
      this.scroll(id, data, false);
      return;
    }
    if (data === "f" && this.document?.kind === "markdown") { this.remotePrompt = true; this.redraw(); return; }
    if (data === "/" || id === "ctrl+s" || id === "ctrl+r") { this.startInput(this.picker && !this.panel ? "filter" : "search"); return; }
    if (this.picker && !this.panel) {
      const entries = this.filteredEntries();
      const entry = entries[this.picker.selected];
      const last = Math.max(0, entries.length - 1);
      if ((id === "enter" || id === "right" || data === "l") && entry) {
        this.parents.push({ directory: this.picker.directory, filter: this.filter });
        if (isGalleryEntry(entry)) {
          const images = entries.filter(isGalleryEntry);
          this.gallery = { entries: images, index: images.indexOf(entry) };
        }
        void this.open(entry.path);
      } else if (id === "backspace" || id === "left" || data === "h" || data === "^") this.openParent();
      else if (data === "g") void this.open(this.path, true);
      else if (data === "a") this.startInput("new file");
      else if (data === "A" || data === "+") this.startInput("new directory");
      else if (data === "R" && entry) this.startInput("rename", entry.name);
      else if ((data === "D" || id === "delete") && entry) this.confirmDelete = entry;
      else if (id === "up" || data === "k" || data === "p") this.picker.selected = Math.max(0, this.picker.selected - 1);
      else if (id === "down" || data === "j" || data === "n") this.picker.selected = Math.min(last, this.picker.selected + 1);
      else if (id === "pageUp") this.picker.selected = Math.max(0, this.picker.selected - this.directoryPageSize);
      else if (id === "pageDown") this.picker.selected = Math.min(last, this.picker.selected + this.directoryPageSize);
      else if (id === "home") this.picker.selected = 0;
      else if (id === "end") this.picker.selected = last;
      this.redraw(); return;
    }
    if (data === "e" && this.editable()) { void this.startEditing(); return; }
    if (data === "x" && this.mindmappable()) { this.onMindmap!(this.path); return; }
    if (data === "s" && !this.panel && (this.document?.kind === "markdown" || this.document?.kind === "pdf")) {
      this.source = !this.source; this.focusImage = undefined; this.visibleImages = []; this.offset = 0; this.clearFrames();
      if (this.source && this.document.kind === "pdf" && this.pdfSource === undefined) void this.loadPdfText();
      this.redraw(true); return;
    }
    // The cursor belongs to the directory snapshot, not the decoded document:
    // a second key can skip a pending or unreadable image.
    const gallery = this.gallery;
    if (gallery && !this.panel) {
      const previous = data === "[" || id === "pageUp";
      if (previous || data === "]" || id === "pageDown") {
        const count = gallery.entries.length;
        if (count > 1) {
          gallery.index = (gallery.index + (previous ? count - 1 : 1)) % count;
          void this.open(gallery.entries[gallery.index].path);
        }
        return;
      }
    }
    if (this.document?.kind === "pdf" && !this.panel) {
      if (data === "g") { this.startInput("page"); return; }
      if (data === "[" || data === "]" || (this.imageMode() && (id === "pageUp" || id === "pageDown"))) {
        this.setPage(this.page + (data === "[" || id === "pageUp" ? -1 : 1));
        return;
      }
    }
    if (this.imageMode()) {
      if (data === "+" || data === "=") this.zoom = Math.min(32, this.zoom * 1.2);
      else if (data === "-") this.zoom = Math.max(0.05, this.zoom / 1.2);
      else if (data === "0") this.resetZoom();
      else if (data === "1") { this.zoom = 1; this.actualSize = true; }
      else if (id === "left" || data === "h") this.panX = Math.max(0, this.panX - 0.1);
      else if (id === "right" || data === "l") this.panX = Math.min(1, this.panX + 0.1);
      else if (id === "up" || data === "k") this.panY = Math.max(0, this.panY - 0.1);
      else if (id === "down" || data === "j") this.panY = Math.min(1, this.panY + 0.1);
      this.redraw(); return;
    }
    if ((id === "enter" || data === "i") && this.visibleImages.length) {
      this.focusImage = this.visibleImages[0]; this.resetZoom(); this.redraw(); return;
    }
    if (data === "w") { this.wrap = !this.wrap; this.horizontal = 0; this.redraw(true); return; }
    if (data === "#") { this.toggleNumbers(); return; }
    if (data === "n" || data === "N") { this.findMatch(data === "N" ? -1 : 1); return; }
    this.scroll(id, data, true);
  }

  private scroll(id: string, data: string, horizontal: boolean): void {
    if (id === "up" || data === "k") this.offset--;
    else if (id === "down" || data === "j") this.offset++;
    else if (id === "pageUp") this.offset -= this.bodyHeight;
    else if (id === "pageDown" || data === " ") this.offset += this.bodyHeight;
    else if (id === "home") this.offset = 0;
    else if (id === "end") this.offset = Math.max(0, this.totalRows - this.bodyHeight);
    else if (horizontal && (id === "left" || data === "h")) this.horizontal = Math.max(0, this.horizontal - 8);
    else if (horizontal && (id === "right" || data === "l")) this.horizontal = Math.min(100_000, this.horizontal + 8);
    else return;
    this.offset = Math.max(0, Math.min(Math.max(0, this.totalRows - this.bodyHeight), this.offset));
    this.redraw();
  }

  /** C-s / C-r in the search prompt: search what is typed so far and keep the prompt open, like Emacs isearch. */
  private isearch(direction: 1 | -1): void {
    const value = safeText(this.input.getValue()).replace(/\n/g, "");
    const fresh = value !== this.query;
    this.query = value;
    this.findMatch(direction, fresh);
    this.redraw();
  }

  private startInput(mode: InputMode, initial?: string): void {
    this.inputMode = mode; this.input.setValue(initial ?? (mode === "filter" ? this.filter : mode === "search" ? this.query : ""));
    this.input.handleInput("\x1b[F");
    this.input.focused = this.focused; this.redraw();
  }

  private submitInput(value: string): void {
    const mode = this.inputMode;
    this.inputMode = undefined; this.input.focused = false;
    value = safeText(value).replace(/\n/g, "");
    if (mode === "filter") { this.filter = value; if (this.picker) this.picker.selected = 0; }
    if (mode === "search") { this.query = value; this.findMatch(1, true); }
    if (mode === "page" && this.document?.kind === "pdf") {
      const page = Number(value);
      if (Number.isInteger(page) && page >= 1 && page <= this.document.pages) this.setPage(page);
      else this.message = `Choose a page from 1 to ${this.document.pages}`;
    }
    if (mode === "rename" || mode === "new file" || mode === "new directory") { void this.changeEntry(mode, value); return; }
    this.redraw();
  }

  /** Rename the selected entry or create one in the listed directory, then relist with the result selected. */
  private async changeEntry(mode: "rename" | "new file" | "new directory", name: string): Promise<void> {
    const picker = this.picker;
    if (!picker) return;
    const entry = this.filteredEntries()[picker.selected];
    if (!name || name === "." || name === ".." || /[/\0]/.test(name) || (process.platform === "win32" && name.includes("\\"))) {
      this.message = `Invalid name "${name}": use one file or directory name`; this.redraw(); return;
    }
    const target = join(picker.directory, name);
    try {
      if (mode === "new file") await writeFile(target, "", { flag: "wx" });
      else if (mode === "new directory") await mkdir(target);
      else if (entry && target !== entry.path) {
        const existing = await lstat(target).catch(() => undefined);
        // A case-only rename on a case-insensitive volume finds the entry itself.
        if (existing && existing.ino !== (await lstat(entry.path)).ino) throw Object.assign(new Error(), { code: "EEXIST" });
        await rename(entry.path, target);
      }
    } catch (error) {
      this.message = (error as NodeJS.ErrnoException).code === "EEXIST" ? `${name} already exists` : safeText((error as Error).message);
      this.redraw(); return;
    }
    if (this.picker !== picker) return;
    await this.open(picker.directory, true, target);
    this.message = mode === "rename" ? `Renamed to ${name}` : `Created ${name}${mode === "new directory" ? "/" : ""}`;
    this.redraw();
  }

  /** Delete a listed entry (a directory with its contents; a symlink, never its target) and keep the neighbour selected. */
  private async deleteEntry(entry: FileEntry): Promise<void> {
    const picker = this.picker;
    if (!picker) return;
    const entries = this.filteredEntries();
    const index = entries.findIndex(item => item.path === entry.path);
    const neighbour = entries[index + 1] ?? entries[index - 1];
    try { await rm(entry.path, { recursive: entry.directory }); }
    catch (error) { this.message = safeText((error as Error).message); this.redraw(); return; }
    if (this.picker !== picker) return;
    await this.open(picker.directory, true, neighbour?.path);
    this.message = `Deleted ${entry.name}${entry.directory ? "/" : ""}`;
    this.redraw();
  }

  private async loadPdfText(): Promise<void> {
    const controller = this.abort;
    if (this.pdfTextLoading === controller) return;
    this.pdfTextLoading = controller;
    this.message = "Extracting PDF text…"; this.redraw();
    try {
      const source = await pdfText(this.path, controller.signal);
      if (controller.signal.aborted) return;
      this.pdfSource = source || "No text layer found. Scanned PDFs require OCR (not included).";
      this.message = ""; this.redraw(true);
    } catch (error) { if (!controller.signal.aborted) { this.message = safeText((error as Error).message); this.redraw(); } }
    finally { if (this.pdfTextLoading === controller) this.pdfTextLoading = undefined; }
  }

  private filteredEntries(): FileEntry[] {
    const entries = this.picker?.entries ?? [];
    const filter = this.filter.toLowerCase();
    return filter ? entries.filter(entry => entry.name.toLowerCase().includes(filter)) : entries;
  }

  // After scrolling, schedule the current viewport, not previously visible rows.
  private loadVisibleDetails(entries: readonly FileEntry[]): void {
    if (this.readingDetails) return;
    const batch: Promise<void>[] = [];
    for (const entry of entries) {
      if (this.fileDetails.has(entry)) continue;
      batch.push(readFileDetails(entry).then(details => { this.fileDetails.set(entry, details); }));
      if (batch.length === 8) break;
    }
    if (!batch.length) return;
    this.readingDetails = true;
    void Promise.all(batch).finally(() => { this.readingDetails = false; this.redraw(); });
  }

  private textLines(text: string, width: number, code = false): { lines: string[]; units: TextUnit[] } {
    const language = this.document && languageFromPath(this.document.path);
    const lines = code && text.length <= 100_000 ? highlightCode(text, language, this.theme) : text.split("\n");
    const digits = String(lines.length).length;
    const numbered = this.numbersEligible && this.numbers;
    const rows: string[] = [];
    const units: TextUnit[] = [];
    for (const [index, line] of lines.entries()) {
      const prefix = numbered ? this.theme.fg("dim", `${String(index + 1).padStart(digits)} │ `) : "";
      const indent = numbered ? digits + 3 : 0;
      const contentWidth = Math.max(1, width - indent);
      const expanded = line.replace(/\t/g, "    ");
      const plain = stripVTControlCharacters(expanded);
      const wrapped = this.wrap ? wrapTextWithAnsi(expanded, contentWidth) : [expanded];
      const unit: TextUnit = { content: plain, spans: [] };
      let position = 0;
      for (const [partIndex, part] of wrapped.entries()) {
        const visible = stripVTControlCharacters(part);
        const start = plain.startsWith(visible, position) ? position
          : plain.startsWith(visible, position + 1) ? position + 1
          : Math.max(0, plain.indexOf(visible, position));
        unit.spans.push({ row: rows.length, start, end: start + visible.length, offset: indent });
        rows.push((partIndex === 0 ? prefix : " ".repeat(indent)) + part);
        position = start + visible.length;
      }
      units.push(unit);
    }
    return { lines: rows, units };
  }

  private getLayout(width: number): { key: string; blocks: LayoutBlock[]; search?: SearchState } {
    const cap = capabilities();
    const key = `${width}|${this.bodyHeight}|${this.source}|${this.wrap}|${this.numbers}|${this.panel ?? ""}|${this.pdfSource ?? ""}|${cap.protocol}|${cap.cellWidth}|${cap.cellHeight}|${markdownLook().mermaid}`;
    if (this.layout?.key === key) return this.layout;
    let blocks: LayoutBlock[] = [];
    if (this.panel) blocks = [{ kind: "text", ...this.textLines(this.panel, width) }];
    else if (this.document?.kind === "markdown" && !this.source) {
      const renderWidth = this.wrap ? width : Math.min(4096, this.document.source.split("\n").reduce((max, line) => Math.max(max, visibleWidth(line)), width));
      blocks = this.document.blocks.flatMap<LayoutBlock>(block => {
        if (block.kind === "image") return [{ kind: "image" as const, target: block.target, alt: block.alt, rows: this.inlineImageSize(block.target, width, cap).rows }];
        if (block.kind === "text") return [this.markdownBlock(markdownLines(block.text, renderWidth, this.theme), block.text)];
        if (!block.pie || !markdownLook().mermaid) return [{ kind: "text" as const, ...this.textLines(block.source, width) }];
        const legend: LayoutBlock = { kind: "text", ...this.textLines(pieLegend(block.pie), width) };
        if (!cap.protocol || width < 5) return [legend];
        const target = pieImageTarget(block.pie);
        return [{ kind: "image" as const, target, alt: "Pie chart", rows: this.inlineImageSize(target, width, cap).rows }, legend];
      });
    } else if (this.document?.kind === "text" || this.document?.kind === "markdown") {
      blocks = [{ kind: "text", ...this.textLines(this.document.source, width, true) }];
    } else if (this.document?.kind === "pdf" && this.source) {
      blocks = [{ kind: "text", ...this.textLines(this.pdfSource ?? "Extracting text…", width) }];
    }
    this.layout = { key, blocks };
    return this.layout;
  }

  private inlineImageSize(target: string, width: number, cap: HostCapabilities): { widthPx: number; rows: number } {
    const image = this.imageDimensions.get(target);
    if (!image || !cap.protocol || width < 5 || (!this.remoteAllowed && /^https?:\/\//i.test(target))) {
      return { widthPx: 1, rows: 1 };
    }
    const maxWidthPx = Math.min(4096, Math.max(1, Math.floor((width - 2) * cap.cellWidth)));
    const maxRows = Math.max(1, Math.min(12, this.bodyHeight - 1));
    const scale = Math.min(1, maxWidthPx / image.width, maxRows * cap.cellHeight / image.height);
    const pixelWidth = Math.max(1, Math.round(image.width * scale));
    const pixelHeight = Math.max(1, Math.round(image.height * scale));
    return {
      widthPx: Math.min(maxWidthPx, Math.floor(Math.ceil(pixelWidth / cap.cellWidth) * cap.cellWidth)),
      rows: Math.max(1, Math.min(maxRows, Math.ceil(pixelHeight / cap.cellHeight))),
    };
  }

  // Match source-derived text forward, preserving hard boundaries and the spaces
  // dropped by wrapping.
  // Unaligned decorations stay row-local; native span metadata would
  // allow cross-row search there without guessing or rescanning the source.
  private markdownBlock(rows: string[], source: string): LayoutBlock {
    const sourceUnits = markdownSourceUnits(source);
    const units: TextUnit[] = [];
    let unit = 0, position = 0;
    let open: TextUnit | undefined;
    let openUnit = 0, start = 0, end = 0;
    const flush = (): void => {
      if (!open) return;
      open.content = sourceUnits[openUnit].slice(start, end);
      units.push(open);
      open = undefined;
    };
    for (const [row, raw] of rows.entries()) {
      const rendered = stripVTControlCharacters(raw);
      const plain = rendered.trim();
      if (!plain) { flush(); continue; }
      while (unit < sourceUnits.length && position >= sourceUnits[unit].length) { unit++; position = 0; }
      const sourceText = sourceUnits[unit];
      const piece = plain.replace(/^(?:[│▏>]\s*)+/, "").replace(/^(?:[•*+-]|\d+[.)])\s+/, "");
      const at = position + (sourceText?.[position] === " " ? 1 : 0);
      if (piece && sourceText?.startsWith(piece, at)) {
        if (open && openUnit !== unit) flush();
        if (!open) { open = { content: "", spans: [] }; openUnit = unit; start = at; }
        end = at + piece.length;
        open.spans.push({ row, start: at - start, end: end - start, offset: rendered.indexOf(piece) });
        position = end;
      } else {
        flush();
        units.push({ content: plain, spans: [{ row, start: 0, end: plain.length, offset: rendered.indexOf(plain) }] });
      }
    }
    flush();
    return { kind: "text", lines: rows, units };
  }

  private searchState(): SearchState {
    const layout = this.getLayout(this.width);
    if (!layout.search || layout.search.query !== this.query) {
      const matches: SearchMatch[] = [];
      const highlights = new Map<number, SearchRange[]>();
      if (this.query.trim()) {
        const pattern = new RegExp(this.query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "giu");
        let cursor = 0;
        for (const block of layout.blocks) {
          const units: TextUnit[] = block.kind === "image"
            ? [{ content: `[${block.target}]`, spans: [{ row: 0, start: 0, end: block.target.length + 2, offset: 0 }] }]
            : block.units ?? [];
          for (const unit of units) {
            let first = 0;
            for (const hit of unit.content.matchAll(pattern)) {
              const end = hit.index + hit[0].length;
              while (first < unit.spans.length && unit.spans[first].end <= hit.index) first++;
              if (first === unit.spans.length || unit.spans[first].start >= end) continue;
              let last = first;
              while (last + 1 < unit.spans.length && unit.spans[last + 1].start < end) last++;
              const row = cursor + unit.spans[first].row;
              const endRow = cursor + unit.spans[last].row;
              for (let index = first; index <= last; index++) {
                const span = unit.spans[index];
                const ranges = highlights.get(cursor + span.row) ?? [];
                ranges.push({
                  start: span.offset + Math.max(hit.index, span.start) - span.start,
                  end: span.offset + Math.min(end, span.end) - span.start,
                });
                highlights.set(cursor + span.row, ranges);
              }

              // Keep navigation row-based, but retain every occurrence for highlighting.
              const previous = matches.at(-1);
              if (!previous || previous.row !== row || previous.endRow !== endRow) matches.push({ row, endRow });
            }
          }
          cursor += block.kind === "text" ? block.lines.length : block.rows;
        }
      }
      layout.search = { query: this.query, matches, highlights };
    }
    return layout.search;
  }

  private highlightMatches(line: string, ranges: SearchRange[] | undefined): string {
    if (!ranges?.length) {
      return line;
    }

    const plain = stripVTControlCharacters(line);
    const highlight = "\x1b[0;30;103m";
    let result = "";
    let column = 0;
    let position = 0;
    let measuredColumn = 0;
    const viewportStart = this.wrap ? 0 : this.horizontal;
    for (const range of ranges) {
      const start = measuredColumn + visibleWidth(plain.slice(position, range.start));
      const end = start + visibleWidth(plain.slice(range.start, range.end));
      position = range.end;
      measuredColumn = end;
      if (start >= viewportStart + this.width) {
        break;
      }

      if (end <= viewportStart) {
        continue;
      }

      result += sliceByColumn(line, column, start - column) + "\x1b[0m";
      const match = sliceByColumn(line, start, end - start);
      // Keep black-on-bright-yellow contrast even across syntax and Markdown resets.
      result += highlight + match.replace(/\x1b\[[0-9;:]*m/g, code => code + highlight) + "\x1b[0m";
      column = end;
    }

    return result + sliceByColumn(line, column, Math.max(0, visibleWidth(line) - column));
  }

  private findMatch(direction: number, includeCurrent = false): void {
    if (!this.query) return;
    const { matches } = this.searchState();
    if (!matches.length) { this.message = `No match: ${this.query}`; this.redraw(); return; }
    let index: number;
    if (!includeCurrent && this.matchHit?.list === matches) {
      index = (this.matchHit.index + direction + matches.length) % matches.length;
    } else {
      const row = this.matchRow ?? this.offset;
      index = direction > 0
        ? matches.findIndex(match => includeCurrent ? match.row >= row : match.row > row)
        : matches.findLastIndex(match => match.row < row);
      if (index === -1) index = direction > 0 ? 0 : matches.length - 1;
    }
    const match = matches[index];
    this.matchHit = { list: matches, index };
    this.matchRow = match.row; this.offset = match.row; this.message = ""; this.redraw();
  }

  private getImage(target: string): Promise<ImageSource> {
    let entry = this.images.get(target);
    if (entry?.image) return Promise.resolve(entry.image);
    if (entry?.error) return Promise.reject(new Error(entry.error));
    if (entry?.promise) return entry.promise;
    entry = { abort: new AbortController() };
    this.images.set(target, entry);
    const source = entry;
    const signal = AbortSignal.any([this.abort.signal, entry.abort!.signal]);
    const path = this.path;
    const page = this.document?.kind === "pdf" ? this.page : undefined;
    const allowRemote = this.remoteAllowed;
    const promise = this.imageJobs.then(() => {
      signal.throwIfAborted();
      return page !== undefined && target === `pdf:${page}`
        ? loadPdfPage(path, page, signal)
        : loadImage(target, dirname(path), allowRemote, signal);
    });
    source.promise = promise.then(image => {
      source.image = image; source.promise = undefined;
      if (this.document?.kind === "markdown" && this.images.get(target) === source) {
        const previous = this.imageDimensions.get(target);
        if (previous?.width !== image.width || previous?.height !== image.height) {
          this.imageDimensions.set(target, { width: image.width, height: image.height });
          this.layout = undefined;
        }
      }
      // At most one source decoder runs, and only four decoded images are retained.
      const completed = [...this.images].filter(([, entry]) => entry.image);
      for (const [key] of completed.slice(0, Math.max(0, completed.length - 4))) this.images.delete(key);
      return image;
    }, error => { source.error = safeText((error as Error).message); source.promise = undefined; throw error; });
    this.imageJobs = source.promise.catch(() => {});
    return source.promise;
  }

  private imageLines(target: string, width: number, fullRows: number, top: number, rows: number, focused: boolean, used: Set<string>): string[] {
    this.requestedImages.add(target);
    const cap = capabilities();
    const label = safeText(target.startsWith("data:") ? "embedded image" : target).replace(/[\n\t]/g, " ");
    if (!cap.protocol || width < 5) return [truncateToWidth(this.theme.fg("muted", `[${safeText(label)}] — terminal images unavailable; d: diagnostics`), width), ...Array(rows - 1).fill("")];
    const key = [target, width, fullRows, top, rows, cap.protocol, cap.cellWidth, cap.cellHeight, focused].join("|");
    const transform = focused ? `${this.zoom}|${this.actualSize}|${this.panX}|${this.panY}` : "fit";
    used.add(key);
    let frame = this.frames.get(key);
    if (!frame) {
      frame = { abort: new AbortController() };
      this.frames.set(key, frame);
    }
    // One active render per slot. Keep its last pixels visible and pick up the
    // latest transform on completion instead of killing/restarting the worker.
    if (frame.rendered !== transform && !frame.pending) {
      const current = frame;
      if (this.message === current.error) this.message = "";
      current.error = undefined;
      current.pending = transform;
      const signal = AbortSignal.any([this.abort.signal, current.abort.signal]);
      const options = {
        widthPx: Math.max(1, Math.floor((width - 2) * cap.cellWidth)), heightPx: Math.max(1, Math.floor(fullRows * cap.cellHeight)),
        zoom: focused ? this.zoom : 1, actualSize: focused && this.actualSize,
        withoutEnlargement: !focused,
        panX: focused ? this.panX : 0.5, panY: focused ? this.panY : 0.5,
        cropTopPx: Math.floor(top * cap.cellHeight), cropHeightPx: Math.max(1, Math.floor(rows * cap.cellHeight)),
      };
      void this.getImage(target).then(image => {
        if (!focused) {
          const size = this.inlineImageSize(target, width, cap);
          // Let the next layout reserve the measured height before rasterising.
          if (size.rows !== fullRows) return;
          options.widthPx = size.widthPx;
        }
        return renderRaster(image, options, signal);
      }).then(png => {
        if (!png || signal.aborted || this.closed) return;
        const component = createTerminalImage(png, width - 2, rows, label);
        current.retired = current.component;
        current.component = component;
        current.rendered = transform;
      }).catch(error => {
        if (!signal.aborted && !this.closed) {
          current.error = safeText((error as Error).message);
          current.rendered = transform;
          this.message = current.error;
        }
      }).finally(() => {
        current.pending = undefined;
        if (!signal.aborted) this.redraw();
      });
    }
    if (frame.component) {
      const lines = frame.component.render(width);
      if (frame.retired) {
        const retired = frame.retired;
        frame.retired = undefined;
        // The host writes this synchronous render's replacement before the
        // microtask removes the old, independently owned image placement.
        queueMicrotask(() => retired.dispose());
      }
      return [...lines.slice(0, rows), ...Array(Math.max(0, rows - lines.length)).fill("")];
    }
    const status = frame.error ? ` — ${frame.error}` : " — loading…";
    return [truncateToWidth(this.theme.fg("muted", `[${safeText(label)}]${status}`.replace(/[\n\t]/g, " ")), width), ...Array(rows - 1).fill("")];
  }

  private frame(title: string, body: string[], status: string, width: number, header?: string): string[] {
    const border = this.theme.fg("borderMuted", "─".repeat(width));
    return [this.theme.fg("accent", truncateToWidth(safeText(title).replace(/[\n\t]/g, " "), width)), header ?? border,
      ...body.slice(0, this.bodyHeight), border, truncateToWidth(status.replace(/[\n\t]/g, " "), width)];
  }

  render(width: number): string[] {
    const pane = this.shellPane;
    if (!pane) return this.renderPreview(width);
    const rows = this.ui.size().rows;
    if (width < 4 || rows < 6) return [truncateToWidth("Enlarge terminal for split view", width)];
    const right = shellWidth(width, !!this.picker);
    const left = width - right - 1;
    pane.resize(right, rows - 2);
    const lines = this.renderPreview(left);
    const shell = pane.render(this.shellFocused && this.focused);
    const heading = this.theme.fg(this.shellFocused ? "accent" : "muted", "Shell · F6 / C-x o: switch focus");
    const divider = this.theme.fg("borderMuted", "│");
    for (let i = 0; i < lines.length; i++) {
      lines[i] = truncateToWidth(lines[i], left, "", true) + divider
        + truncateToWidth(i === 0 ? heading : (shell[i - 1] ?? ""), right, "");
    }
    return lines;
  }

  private renderPreview(width: number): string[] {
    width = Math.max(1, width);
    const quit = this.parents.length || this.focusImage || (this.panel && (this.document || this.picker)) ? "back" : "close";
    if (this.ui.size().rows < 6) return [truncateToWidth(`omp-view · enlarge terminal · Esc: ${quit}`, width)];
    this.requestedImages.clear();
    this.width = Math.max(1, width);
    this.bodyHeight = Math.max(1, this.ui.size().rows - 5);
    const used = new Set<string>();
    let body: string[] = [];
    let listHeader: string | undefined;
    this.visibleImages = [];
    const document = this.document;
    let title = this.picker ? this.picker.directory : this.path;
    if (this.gallery) title = `Image ${this.gallery.index + 1}/${this.gallery.entries.length} · ${basename(this.path)}`;
    if (this.panel) title = "omp-view";
    if (this.loading) body = ["Loading…"];
    else if (this.picker && !this.panel) {
      const entries = this.filteredEntries();
      const symbols = this.theme.symbols;
      const defaultIcon = symbols.langIcon(undefined);
      const iconWidth = symbols.preset === "ascii" ? 6 : 2;
      const nameFor = (entry: FileEntry, selected: boolean): string => {
        const glyph = entry.directory ? symbols.icon("folder") : symbols.langIcon(languageFromPath(entry.name));
        const icon = !entry.directory && (!glyph || glyph === defaultIcon) ? symbols.icon("file") : glyph;
        const padding = " ".repeat(Math.max(0, iconWidth - visibleWidth(icon)));
        return `${selected ? ">" : " "} ${icon}${padding} ${safeText(entry.name).replace(/[\n\t]/g, " ")}${entry.directory ? "/" : ""}`;
      };
      const compact = width < FULL_LIST_WIDTH && (!!this.shellPane || terminalCapabilities().multiplexer === "tmux");
      if (compact && entries.length) {
        const selected = this.picker.selected;
        const entryLines = (entry: FileEntry, index: number): string[] => {
          const name = truncateToWidth(nameFor(entry, index === selected), width);
          const details = this.fileDetails.get(entry);
          const fields = [
            `Type: ${details?.type || "—"}`,
            `Mode: ${details?.permissions || "—"}`,
            `Size: ${details?.size || "—"}`,
            `Created: ${details?.created || "—"}`,
          ];
          return [index === selected ? this.theme.fg("accent", name) : name,
            ...fields.flatMap(field => wrapTextWithAnsi(field, width).map(line => truncateToWidth(line, width, "")))];
        };
        const selectedLines = entryLines(entries[selected], selected);
        this.directoryPageSize = 1;
        if (width < 20 || selectedLines.length > this.bodyHeight) {
          listHeader = this.theme.fg("muted", truncateToWidth(width < 20 ? "Enlarge pane for details" : "Enlarge height for details", width));
          body = [selectedLines[0]];
        } else {
          listHeader = this.theme.fg("muted", truncateToWidth("Name and file details", width));
          let start = selected;
          let end = selected + 1;
          body = selectedLines;
          while (start > 0) {
            const lines = entryLines(entries[start - 1], start - 1);
            if (body.length + lines.length > this.bodyHeight) break;
            body.unshift(...lines);
            start--;
          }
          while (end < entries.length) {
            const lines = entryLines(entries[end], end);
            if (body.length + lines.length > this.bodyHeight) break;
            body.push(...lines);
            end++;
          }
          const visible = entries.slice(start, end);
          this.directoryPageSize = visible.length;
          this.loadVisibleDetails(visible);
        }
      } else {
        const start = Math.max(0, this.picker.selected - this.bodyHeight + 1);
        const columns = fileColumns(width);
        listHeader = this.theme.fg("muted", columns.header);
        const visible = entries.slice(start, start + this.bodyHeight);
        this.directoryPageSize = this.bodyHeight;
        if (columns.hasDetails) this.loadVisibleDetails(visible);
        body = visible.map((entry, i) => {
          const selected = start + i === this.picker!.selected;
          const line = columns.row(nameFor(entry, selected), this.fileDetails.get(entry));
          return selected ? this.theme.fg("accent", line) : line;
        });
      }
      if (!entries.length) body = [truncateToWidth(this.filter ? "No matching files; / changes filter" : "Empty directory; a/A creates, Backspace goes to parent", width)];
      title += this.filter ? ` · filter: ${this.filter}` : "";
    } else if (this.imageMode()) {
      const target = this.focusImage ?? (document?.kind === "pdf" ? `pdf:${this.page}` : this.path);
      body = this.imageLines(target, width, this.bodyHeight, 0, this.bodyHeight, true, used);
      title += ` · ${this.actualSize ? "actual" : "fit"} ×${this.zoom.toFixed(2)}`;
      if (document?.kind === "pdf") title += ` · page ${this.page}/${document.pages}`;
    } else if (document?.kind === "binary" && !this.panel) {
      // Eight address digits, two gaps and ASCII delimiters: 13 + 4n cells.
      const rowBytes = Math.max(1, Math.min(16, Math.floor((width - 13) / 4)));
      if (this.binaryRowBytes && this.binaryRowBytes !== rowBytes) {
        this.offset = Math.floor(this.offset * this.binaryRowBytes / rowBytes);
      }
      this.binaryRowBytes = rowBytes;
      this.totalRows = Math.ceil(document.bytes.length / rowBytes);
      this.offset = Math.max(0, Math.min(Math.max(0, this.totalRows - this.bodyHeight), this.offset));
      const last = Math.min(this.totalRows, this.offset + this.bodyHeight);
      for (let row = this.offset; row < last; row++) {
        const start = row * rowBytes;
        const end = Math.min(start + rowBytes, document.bytes.length);
        const hex: string[] = [];
        let ascii = "";
        for (let i = start; i < end; i++) {
          const byte = document.bytes[i];
          hex.push(byte.toString(16).padStart(2, "0"));
          ascii += byte >= 0x20 && byte <= 0x7e ? String.fromCharCode(byte) : ".";
        }
        const address = start.toString(16).padStart(8, "0");
        body.push(truncateToWidth(`${address}  ${hex.join(" ").padEnd(rowBytes * 3 - 1)}  |${ascii}|`, width, ""));
      }
      if (this.totalRows) title += ` · ${this.offset + 1}/${this.totalRows} · binary`;
    } else {
      const { blocks } = this.getLayout(width);
      this.totalRows = blocks.reduce((sum, block) => sum + (block.kind === "text" ? block.lines.length : block.rows), 0);
      this.offset = Math.max(0, Math.min(Math.max(0, this.totalRows - this.bodyHeight), this.offset));
      const highlights = this.query ? this.searchState().highlights : undefined;
      let cursor = 0;
      for (const block of blocks) {
        const count = block.kind === "text" ? block.lines.length : block.rows;
        const start = Math.max(0, this.offset - cursor);
        const end = Math.min(count, this.offset + this.bodyHeight - cursor);
        if (end > start) {
          if (block.kind === "image") {
            this.visibleImages.push(block.target);
            body.push(...this.imageLines(block.target, width, count, start, end - start, false, used));
          } else {
            body.push(...block.lines.slice(start, end).map((line, i) => {
              const highlighted = this.highlightMatches(line, highlights?.get(cursor + start + i));
              return this.wrap ? truncateToWidth(highlighted, width, "") : sliceByColumn(highlighted, this.horizontal, width);
            }));
          }
        }
        cursor += count;
        if (cursor >= this.offset + this.bodyHeight) break;
      }
      if (this.totalRows) title += ` · ${this.offset + 1}/${this.totalRows}${this.source ? " · source" : ""}`;
      if (this.query && this.matchRow !== undefined) title += ` · match ${this.matchRow + 1}`;
    }
    for (const [key, frame] of this.frames) if (!used.has(key)) { frame.abort.abort(); frame.component?.dispose(); frame.retired?.dispose(); this.frames.delete(key); }
    for (const [target, source] of this.images) {
      if (source.promise && !this.requestedImages.has(target)) { source.abort?.abort(); this.images.delete(target); }
    }
    body.push(...Array(Math.max(0, this.bodyHeight - body.length)).fill(""));
    let status = this.remotePrompt ? "Fetch remote Markdown images? Requests may reveal your IP. y: allow · any other key: deny"
      : this.confirmDelete ? `Delete ${safeText(this.confirmDelete.name)}${this.confirmDelete.directory ? "/ and everything in it" : ""} permanently? y: delete · any other key: cancel`
      : this.message || (this.imageMode() || (this.gallery && !this.panel) ? `${this.gallery ? "[: prev · ]: next · " : ""}+/-: zoom · arrows: pan${document?.kind === "pdf" ? " · PgUp/PgDn: pages" : ""} · 0: fit · 1: actual · q/Esc: ${quit}`
      : this.picker && !this.panel ? `Enter/→: open · ←/^: parent · a/A: new file/dir · R: rename · D: delete · /: filter · q/Esc: ${quit}`
      : document?.kind === "binary" && !this.panel ? `↑↓/PgUp/PgDn: scroll · Home/End: start/end · ?: help · q/Esc: ${quit}`
      : `${this.editable() ? "e: edit · " : ""}${this.mindmappable() ? "x: mindmap · " : ""}↑↓: scroll · /: search · n/N: matches · s: source/text · i: image · ?: help · q/Esc: ${quit}`);
    if (this.inputMode) {
      this.input.focused = this.focused && !this.shellFocused;
      status = `${this.inputMode}: ${this.input.render(Math.max(1, width - this.inputMode.length - 2))[0] ?? ""}`;
    }
    return this.frame(title, body, status, width, listHeader);
  }
}
