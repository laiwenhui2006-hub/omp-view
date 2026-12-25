import { lstat, mkdir, rename, rm, stat, writeFile } from "node:fs/promises";
import { basename, dirname, extname, isAbsolute, join, relative, sep } from "node:path";
import { pathToFileURL } from "node:url";
import { stripVTControlCharacters } from "node:util";
import { formatBytes } from "@oh-my-pi/pi-utils/format";
import { lexer, type Token } from "marked";
import { markdownLook } from "@oh-my-pi/pi-tui/text/markdown/look";
import { highlightCode, isKeyRelease, keyOf, markdownLines, motionId, sliceByColumn, terminalCapabilities, truncateToWidth, visibleWidth, wrapTextWithAnsi, type Theme, type UiHost } from "./tui.ts";
import { LineInput } from "./line-input.ts";
import { HELP, hint, IMAGE, LIST, pressed, VIEW, type Binding } from "./keys.ts";
import { fileDiff, listChanges, type ChangedFile, type ChangeKind, type ChangeSet } from "./changes.ts";
import { listDirectory, MAX_LIST_ENTRIES, serializeLocation, serializeValue, type FileEntry } from "./paths.ts";
import { readFileDetails, type FileDetails } from "./file-details.ts";
import { fileColumns, FULL_LIST_WIDTH, shellWidth } from "./file-columns.ts";
import { isImagePath, loadDocument, loadImage, loadPdfPage, mediaDiagnostics, pdfText, safeText, type DocumentBlock, type PreviewDocument } from "./documents.ts";
import { capabilities } from "./host.ts";
import { PreviewImages, type ImageBand } from "./preview-images.ts";
import { ProgressiveHighlight } from "./progressive-highlight.ts";
import { watchPath } from "./watch.ts";
import { runEmacs } from "./emacs.ts";
import { splitShell } from "./shell.ts";
import { startShellPane, type ShellPane } from "./shell-pane.ts";
import { flushLineNumbersSave, queueLineNumbersSave, readLineNumbers } from "./settings.ts";
import { pieImageTarget, pieLegend } from "./markdown-pie.ts";

type TextUnit = { content: string; spans: { row: number; start: number; end: number; offset: number }[] };
type Highlighting = { text: string; run: ProgressiveHighlight };
type TextBlock = { kind: "text"; lines: string[]; units?: TextUnit[]; highlighting?: Highlighting };
type LayoutBlock = TextBlock | { kind: "image"; target: string; alt: string; rows: number };
type SearchRange = { start: number; end: number; matchIndex: number };
type SearchMatch = SearchRange & { row: number; line?: string; content: string; at: number };
/** `highlights` is indexed by row. */
type SearchState = { query: string; matches: SearchMatch[]; highlights: (SearchRange[] | undefined)[] };
type ListEntry = FileEntry & { change?: ChangedFile };
type LineRange = { from: number; to: number };
// One-shot highlighting stays below a frame up to this size.
const SYNC_HIGHLIGHT_LIMIT = 100_000;
const CHANGE_LETTERS: Record<ChangeKind, string> = { modified: "M", added: "A", deleted: "D", renamed: "R", untracked: "?", conflicted: "U" };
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

function isGalleryEntry(entry: FileEntry): boolean {
  return !entry.directory && isImagePath(entry.name);
}

/** The changed files below `directory`, listed by their path from there. */
function changedEntries({ files }: ChangeSet, directory: string): ListEntry[] {
  return files.flatMap(change => {
    const name = relative(directory, change.path);
    return name.startsWith(`..${sep}`) ? [] : [{ name, path: change.path, directory: false, change }];
  });
}

/** Index of the last source line; the empty row after a final newline is not one. */
function lastLine(units: readonly TextUnit[]): number {
  return units.length - (units.length > 1 && !units[units.length - 1].content ? 2 : 1);
}

/** Index of the source line laid out on `row`. */
function lineAtRow(units: readonly TextUnit[], row: number): number {
  return Math.max(0, units.findLastIndex(unit => unit.spans[0].row <= row));
}

/** The images a Markdown document can show. */
function imageTargets(blocks: readonly DocumentBlock[]): Set<string> {
  return new Set(blocks.flatMap(block => block.kind === "image" ? block.target : block.kind === "pie" && block.pie ? pieImageTarget(block.pie) : []));
}

// Parsing costs as much as laying out, and a new width does not change the source.
const parsedUnits = new WeakMap<DocumentBlock, string[]>();

function markdownSourceUnits(block: Extract<DocumentBlock, { kind: "text" }>): string[] {
  const parsed = parsedUnits.get(block);
  if (parsed) return parsed;
  const units: string[] = [];
  parsedUnits.set(block, units);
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
  for (const token of lexer(block.text)) { walk([token]); flush(); }
  return units;
}

type InputMode = "search" | "filter" | "page" | "rename" | "new file" | "new directory";

export interface ViewerOptions {
  initial?: "help" | "diagnostics";
  /** 1-based source line, or PDF page, to show first. */
  line?: number;
  /** References are shown relative to this directory. */
  cwd?: string;
  /** Records a regular file opened by the user. */
  onOpen?: (path: string) => void;
  isFocused?: () => boolean;
  onMindmap?: (path: string) => void;
  /** Inserts text into the composer without sending it; absent when the session has none. */
  onInsert?: (text: string) => void;
}

interface OpenOptions {
  /** Read the current path again, keeping the view until the new content is ready. */
  reload?: boolean;
  /** Entry to select in a directory listing. */
  select?: string;
  filter?: string;
  /** List only changed files. */
  changes?: boolean;
  /** Show a file's changes instead of its content. */
  diff?: boolean;
  line?: number;
}

export class PreviewViewer {
  private document?: PreviewDocument;
  private loader = new AbortController();
  // The open whose content has not arrived yet; a refresh repeats it.
  private pending?: OpenOptions;
  // Reading changes for `c`. Separate from the loader: a reload must not cancel the key.
  private toggling = new AbortController();
  private closed = false;
  private loading = false;
  private message = "";
  private path: string;
  private stopWatch?: () => void;
  private offset = 0;
  private binaryRowBytes = 0;
  private matchIndex?: number;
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
  private remotePrompt = false;
  private confirmDelete?: FileEntry;
  private panel?: string;
  private layout?: { key: string; blocks: LayoutBlock[]; search?: SearchState };
  private highlighting?: Highlighting;
  private readonly images: PreviewImages;
  private visibleImages: string[] = [];
  // Changes against HEAD, shown instead of the document; the document is absent for deleted files.
  private diff?: string;
  // 0-based source lines; the cursor end moves.
  private selection?: { anchor: number; cursor: number };
  // The line an open asked for, marked until the next key.
  private target?: number;
  // The layout in which the selection or target was last brought into view.
  private anchored?: object;
  private input = new LineInput();
  private inputMode?: InputMode;
  private query = "";
  private filter = "";
  private picker?: { directory: string; entries: ListEntry[]; selected: number; changes: boolean };
  private readonly fileDetails = new WeakMap<FileEntry, FileDetails>();
  private readingDetails = false;
  private gallery?: { entries: FileEntry[]; index: number };
  private readonly parents: { directory: string; filter: string; changes: boolean }[] = [];
  private editorRunning = false;
  private shellPane?: ShellPane;
  private shellFocused = false;
  private focusPrefix = false;
  private openingShellPane = false;
  private _focused = true;

  constructor(private ui: UiHost, private theme: Theme, private done: () => void, path: string, private options: ViewerOptions = {}) {
    this.path = path;
    this.images = new PreviewImages({
      load: (target, signal, retain) => {
        const page = this.document?.kind === "pdf" && /^pdf:(\d+)$/.exec(target);
        return page ? loadPdfPage(this.path, Number(page[1]), signal)
          : loadImage(target, dirname(this.path), this.images.remoteAllowed, signal, retain);
      },
      redraw: () => this.redraw(),
      resized: () => { this.layout = undefined; },
      failed: error => { this.message = error; },
      retrying: error => { if (this.message === error) this.message = ""; },
    }, theme);
    this.input.onSubmit = value => this.submitInput(value);
    if (options.initial === "help") this.panel = HELP;
    else if (options.initial === "diagnostics") void this.showDiagnostics();
    else void this.open(path, { line: options.line });
  }

  get focused(): boolean { return this.options.isFocused?.() ?? this._focused; }
  set focused(value: boolean) {
    this._focused = value; this.input.focused = value && !!this.inputMode;
  }

  // External programs own all input until the terminal is handed back.
  get terminalBusy(): boolean { return this.editorRunning; }

  private redraw(clearLayout = false): void {
    if (clearLayout) { this.layout = undefined; this.matchIndex = undefined; }
    if (!this.closed) this.ui.requestRender();
  }

  invalidate(): void {
    this.layout = undefined;
    this.stopHighlighting(); // its colours belong to the previous theme
    this.images.invalidate();
  }

  dispose(): void {
    if (this.closed) return;
    this.closed = true;
    this.shellPane?.dispose();
    this.shellPane = undefined;
    this.loader.abort();
    this.toggling.abort();
    this.stopWatching();
    this.stopHighlighting();
    flushLineNumbersSave();
    this.images.clear();
  }

  private stopHighlighting(): void {
    this.highlighting?.run.dispose();
    this.highlighting = undefined;
  }

  /** Replace the content, keeping the current search match on the same text where it survives. */
  private swap(change: () => void): void {
    const match = this.matchIndex === undefined ? undefined : this.searchState().matches[this.matchIndex];
    change();
    this.pending = undefined;
    this.stopHighlighting();
    this.layout = undefined;
    this.matchIndex = undefined;
    if (this.selection) {
      const last = this.editable() && this.diff === undefined ? lastLine(this.sourceUnits()) : -1;
      this.selection = last < 0 ? undefined : { anchor: Math.min(last, this.selection.anchor), cursor: Math.min(last, this.selection.cursor) };
    }
    if (!match) return;
    const { matches } = this.searchState();
    let nearest: SearchMatch | undefined;
    let survives = false;
    let best = Infinity;
    for (const item of matches) {
      const same = item.at === match.at && item.content === match.content;
      if (survives && !same) continue;
      const distance = Math.abs(item.row - match.row) + Math.abs(item.start - match.start) / 1e6;
      if (same !== survives || distance < best) { best = distance; nearest = item; survives = same; }
    }
    if (!nearest) return;
    this.matchIndex = nearest.matchIndex;
    if (survives) this.offset = Math.max(0, this.offset + nearest.row - match.row);
  }

  /**
   * Load `path`. A directory listing selects `select`, else the entry selected
   * before a reload, else the previously open path (the file or child directory
   * just left).
   */
  private async open(path: string, request: OpenOptions = {}): Promise<"missing" | void> {
    if (request.reload && path === this.path && this.pending) request = this.pending;
    const { reload = false, select, filter = "", changes = false, diff = false, line } = request;
    if (!reload) { this.pending = request; this.toggling.abort(); }
    this.loader.abort();
    const controller = this.loader = new AbortController();
    const { signal } = controller;
    const keep = reload && (!!this.document || !!this.picker || this.diff !== undefined);
    const wantDiff = reload ? this.diff !== undefined : diff;
    const wantChanges = reload ? !!this.picker?.changes : changes;
    const previous = select ?? (reload ? undefined : this.path);
    if (path !== this.path) this.stopWatching();
    this.stopWatch ??= watchPath(path, () => { if (!this.closed) void this.open(path, { reload: true }); });
    if (!keep) {
      this.loading = true;
      this.pdfSource = undefined;
      this.images.clear();
    }
    if (!reload) {
      this.document = undefined; this.picker = undefined; this.panel = undefined; this.diff = undefined;
      this.selection = undefined; this.target = undefined;
      this.binaryRowBytes = 0;
      this.offset = 0; this.horizontal = 0; this.source = false; this.page = 1;
      this.query = ""; this.filter = filter; this.focusImage = undefined; this.images.remoteAllowed = false;
      this.resetZoom();
    }
    this.message = "";
    this.path = path;
    this.redraw(!keep);
    try {
      const info = await stat(path).catch((error: NodeJS.ErrnoException) => {
        // A deleted file still has changes to show.
        if (!wantDiff || error.code !== "ENOENT") throw error;
        return undefined;
      });
      if (signal.aborted) return;
      // A changed submodule is a directory with a patch of its own.
      const submodule = wantDiff && !!info?.isDirectory() && !!await fileDiff(path, signal).catch(() => "");
      if (signal.aborted) return;
      if (info?.isDirectory() && !submodule) {
        this.stopWatching();
        const changeSet = wantChanges ? await listChanges(path, signal) : undefined;
        const entries = changeSet ? changedEntries(changeSet, path).slice(0, MAX_LIST_ENTRIES) : await listDirectory(path);
        if (signal.aborted) return;
        const selected = previous ?? this.filteredEntries()[this.picker?.selected ?? -1]?.path;
        this.toggling.abort();
        this.swap(() => {
          this.gallery = undefined; this.document = undefined; this.diff = undefined;
          this.picker = { directory: path, entries, selected: 0, changes: !!changeSet };
          if (reload && select && !this.filteredEntries().some(entry => entry.path === select)) this.filter = "";
          this.picker.selected = Math.max(0, this.filteredEntries().findIndex(entry => entry.path === selected));
        });
        if (wantChanges && !changeSet) this.message = "Not inside a Git or Jujutsu repository";
        else if (entries.length >= MAX_LIST_ENTRIES) this.message = `Listing capped at ${MAX_LIST_ENTRIES} entries; open a specific path directly`;
      } else {
        // Either one is worth showing without the other.
        const [loaded, compared] = await Promise.allSettled([loadDocument(path, signal), wantDiff ? fileDiff(path, signal) : ""]);
        if (signal.aborted) return;
        const document = loaded.status === "fulfilled" ? loaded.value : undefined;
        const patch = compared.status === "fulfilled" ? compared.value : "";
        if (loaded.status === "rejected" && !patch) throw loaded.reason;
        this.swap(() => {
          this.document = document;
          // `c` may have opened or closed the changes since this reload began.
          if (!reload || !document || (wantDiff && this.diff !== undefined)) this.diff = patch || undefined;
          this.picker = undefined;
          this.images.refresh(document?.kind === "markdown" ? imageTargets(document.blocks) : undefined);
          if (document?.kind !== "markdown") this.focusImage = undefined;
          if (document?.kind === "image") this.images.put(path, document.image);
          if (document?.kind === "pdf") {
            this.page = Math.min(line ?? this.page, document.pages);
            if (!capabilities().protocol) this.source = true;
            if (this.source) void this.loadPdfText(); else this.pdfSource = undefined;
          } else if (line !== undefined && (document?.kind === "text" || document?.kind === "markdown")) {
            this.source = document.kind === "markdown";
            this.target = line - 1;
          }
        });
        if (wantDiff && !patch) this.message = compared.status === "rejected" ? safeText((compared.reason as Error).message) : "No changed lines to show; this is the file";
        if (document && !reload) this.options.onOpen?.(path);
      }
    } catch (error) {
      if (!signal.aborted) {
        this.message = safeText((error as Error).message);
        const cause = error as NodeJS.ErrnoException;
        if (cause.code === "ENOENT" && cause.path === path) return "missing";
      }
    } finally {
      if (!signal.aborted) { this.loading = false; this.redraw(); }
    }
  }

  private openParent(restore = false): void {
    this.gallery = undefined;
    const parent = this.parents.pop();
    void this.open(restore && parent ? parent.directory : dirname(this.path), { select: this.path, ...(restore ? { filter: parent?.filter, changes: parent?.changes } : {}) });
  }

  private stopWatching(): void {
    this.stopWatch?.();
    this.stopWatch = undefined;
  }

  /** Switch between a file and its changes against HEAD. */
  private async toggleDiff(): Promise<void> {
    if (this.diff !== undefined) {
      if (this.document) { this.diff = undefined; this.offset = 0; this.redraw(true); }
      else { this.message = "Only the changes can be shown for this file"; this.redraw(); }
      return;
    }
    this.toggling.abort();
    const { signal } = this.toggling = new AbortController();
    try {
      const patch = await fileDiff(this.path, signal);
      if (signal.aborted) return;
      this.message = patch ? "" : "No uncommitted text changes in this file";
      if (patch) {
        this.diff = patch;
        this.focusImage = undefined; this.offset = 0; this.horizontal = 0;
        this.redraw(true);
        return;
      }
    } catch (error) {
      if (signal.aborted) return;
      this.message = safeText((error as Error).message);
    }
    this.redraw();
  }

  private resetZoom(): void { this.zoom = 1; this.actualSize = false; this.panX = 0.5; this.panY = 0.5; }

  private async showDiagnostics(): Promise<void> {
    const cap = capabilities();
    this.panel = ["omp-view diagnostics", "", ...cap.details, "", "Checking PDF tools…"].join("\n");
    this.offset = 0; this.images.clearFrames(); this.redraw(true);
    const panel = this.panel;
    const media = await mediaDiagnostics();
    if (!this.closed && this.panel === panel) {
      this.panel = ["omp-view diagnostics", "", ...cap.details, "", ...media, "", "Images: sharp, static first frame; maximum source raster 4096px/side", "HTML: source only; no webpage rendering or script execution", "Remote Markdown images: permission required", "Preview content: never added to model context", "", "q / Esc: back or close"].join("\n");
      this.redraw(true);
    }
  }

  private imageMode(): boolean {
    return !this.panel && !this.picker && this.diff === undefined
      && (!!this.focusImage || this.document?.kind === "image" || (this.document?.kind === "pdf" && !this.source));
  }

  private editable(): boolean { return !this.loading && !this.panel && !this.picker && !this.imageMode() && (this.document?.kind === "text" || this.document?.kind === "markdown"); }
  private mindmappable(): boolean { return this.options.onMindmap !== undefined && !this.loading && !this.panel && !this.picker && !this.imageMode() && this.document?.kind === "markdown"; }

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
      const result = await this.open(this.path, { reload: true });
      if (result === "missing" && !this.closed) {
        const parent = this.parents.pop();
        await this.open(parent?.directory ?? dirname(this.path), { filter: parent?.filter, changes: parent?.changes });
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
    this.loader.abort();
    this.stopWatching(); this.images.clearFrames();
    try {
      let message: string | undefined;
      try { message = await this.ui.suspend(() => this.runEditor(this.path)); }
      catch (error) { message = `Emacs failed: ${(error as Error).message}`; }
      if (this.closed) return;
      await this.open(this.path, { reload: true });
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
    return !this.panel && !this.picker && !this.imageMode() && this.diff === undefined
      && (this.document?.kind === "text" || (this.document?.kind === "markdown" && this.source));
  }

  private toggleNumbers(): void {
    if (!this.numbersEligible) return;
    this.numbers = !this.numbers;
    queueLineNumbersSave(this.numbers);
    this.redraw(true);
  }

  /** The laid-out source lines; only meaningful while the source is what is shown. */
  private sourceUnits(): TextUnit[] {
    const block = this.getLayout(this.width).blocks[0];
    return block?.kind === "text" ? block.units ?? [] : [];
  }

  private startSelection(): void {
    this.toggling.abort(); // selecting needs the source to stay on screen
    let line: number;
    if (this.document?.kind === "markdown" && !this.source) {
      line = this.sourceLineAtTop(this.document.source.split("\n"));
      this.source = true; this.visibleImages = []; this.horizontal = 0;
      this.redraw(true);
    } else {
      const match = this.matchIndex === undefined ? undefined : this.searchState().matches[this.matchIndex].row;
      const visible = match !== undefined && match >= this.offset && match < this.offset + this.bodyHeight;
      line = lineAtRow(this.sourceUnits(), visible ? match : this.offset);
    }
    this.selection = { anchor: line, cursor: line };
    this.moveSelection(line);
  }

  /** Rendered Markdown keeps no line numbers: take the likeliest source line for the text on top. */
  private sourceLineAtTop(source: string[]): number {
    let row = 0;
    let text = "";
    for (const block of this.getLayout(this.width).blocks) {
      if (block.kind === "text") text ||= block.units?.find(unit => row + unit.spans.at(-1)!.row >= this.offset)?.content.slice(0, 24) ?? "";
      row += block.kind === "text" ? block.lines.length : block.rows;
    }
    const estimate = Math.floor(this.offset / Math.max(1, row) * source.length);
    let nearest = estimate;
    let best = Infinity;
    if (text) for (const [line, content] of source.entries()) {
      const distance = Math.abs(line - estimate);
      if (distance < best && content.includes(text)) { best = distance; nearest = line; }
    }
    return nearest;
  }

  private moveSelection(line: number): void {
    const units = this.sourceUnits();
    const cursor = this.selection!.cursor = Math.max(0, Math.min(lastLine(units), line));
    this.reveal(units[cursor]);
    this.redraw();
  }

  /** Scroll just far enough to show a source line. */
  private reveal({ spans }: TextUnit): void {
    const first = spans[0].row, end = spans[spans.length - 1].row;
    if (first < this.offset) this.offset = first;
    else if (end >= this.offset + this.bodyHeight) this.offset = Math.min(first, end - this.bodyHeight + 1);
  }

  private selectedLines(): LineRange | undefined {
    if (!this.selection) return undefined;
    const { anchor, cursor } = this.selection;
    return { from: Math.min(anchor, cursor), to: Math.max(anchor, cursor) };
  }

  private selectionInput(is: (binding: Binding) => boolean): void {
    const { cursor } = this.selection!;
    if (is(VIEW.up)) this.moveSelection(cursor - 1);
    else if (is(VIEW.down)) this.moveSelection(cursor + 1);
    else if (is(VIEW.pageUp)) this.moveSelection(cursor - this.bodyHeight);
    else if (is(VIEW.pageDown)) this.moveSelection(cursor + this.bodyHeight);
    else if (is(VIEW.home)) this.moveSelection(0);
    else if (is(VIEW.end)) this.moveSelection(Infinity);
    else if (is(VIEW.reference)) { const lines = this.selectedLines(); this.selection = undefined; this.insertReference(this.path, lines); }
    else if (is(VIEW.select) || is(VIEW.back)) { this.selection = undefined; this.redraw(); }
  }

  /** Put `path:from-to` in the composer; `/view` accepts the same text. */
  private insertReference(path: string, lines?: LineRange): void {
    const { cwd = dirname(path), onInsert } = this.options;
    const local = relative(cwd, path);
    // `./` keeps a file named like `~` from being read as the home directory.
    const shown = !local || local === ".." || local.startsWith(`..${sep}`) || isAbsolute(local) ? path : local.startsWith("~") ? `./${local}` : local;
    if (!onInsert) this.message = "This session has no input box to insert into";
    else if (/[\x00-\x1f\x7f-\x9f]/.test(shown)) this.message = "This name has control characters and cannot be inserted";
    else {
      const reference = lines ? serializeLocation(shown, lines.from + 1, lines.to + 1) : serializeValue(shown);
      onInsert(`${reference} `);
      this.message = `Added ${reference} to the input box (not sent)`;
    }
    this.redraw();
  }

  handleInput(data: string): void {
    if (this.closed || this.terminalBusy || this.handleShellInput(data) || isKeyRelease(data)) return;
    const raw = data;
    const key = keyOf(data);
    if (key?.text) data = key.text;
    const id = motionId(key?.id ?? "");
    const is = (binding: Binding): boolean => pressed(binding, id, data);
    this.target = undefined;
    // A notice has been read once keys follow it; without content it is all there is to see.
    if (this.document || this.picker || this.diff !== undefined) this.message = "";
    if (is(VIEW.close)) { this.closeViewer(); return; }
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
        this.images.remoteAllowed = true; this.message = "";
        this.images.clearFrames(); this.images.refresh(); this.redraw(true);
      } else this.redraw();
      return;
    }
    if (this.inputMode === "search" && (id === "tab" || id === "ctrl+s" || id === "ctrl+r")) {
      this.isearch(id === "ctrl+r" ? -1 : 1);
      return;
    }
    if (this.inputMode) { this.input.handleInput(raw); this.redraw(); return; }
    if (this.selection) { this.selectionInput(is); return; }
    if (is(VIEW.shell) && !this.panel && !this.loading && (this.picker || this.document)) {
      const cwd = this.picker?.directory ?? dirname(this.path);
      const selected = this.picker ? this.filteredEntries()[this.picker.selected]?.path : this.path;
      const pane = process.env.TMUX_PANE;
      if (terminalCapabilities().multiplexer === "tmux" && process.env.TMUX && pane && /^%\d+$/.test(pane))
        void this.openShellPane(pane, cwd, selected);
      else this.startEmbeddedShell(cwd, selected);
      return;
    }
    const back = is(VIEW.back);
    if (back && !this.focusImage && !(this.panel && (this.document || this.picker || this.diff !== undefined || this.parents.length || this.loading))) {
      if (this.diff !== undefined && this.document && !this.parents.at(-1)?.changes) void this.toggleDiff();
      else if (this.picker?.changes) void this.open(this.picker.directory, { select: this.filteredEntries()[this.picker.selected]?.path });
      else if (this.parents.length) this.openParent(true);
      else this.closeViewer();
      return;
    }
    if (is(VIEW.help)) { this.panel = HELP; this.offset = 0; this.images.clearFrames(); this.redraw(true); return; }
    if (is(VIEW.diagnostics)) { void this.showDiagnostics(); return; }
    if (is(VIEW.leave) || back) {
      if (this.panel) this.panel = undefined;
      else { this.focusImage = undefined; this.resetZoom(); }
      this.offset = 0;
      if (!this.document && !this.picker && this.diff === undefined) void this.open(this.path);
      this.redraw(true); return;
    }
    if (is(VIEW.reload)) { void this.open(this.path, { reload: true }); return; }
    if (is(VIEW.browse)) {
      if (this.picker) void this.open(this.picker.directory);
      else this.openParent();
      return;
    }
    if (!this.panel && !this.picker && !this.loading && (this.document || this.diff !== undefined)) {
      if (is(VIEW.reference)) { this.insertReference(this.path); return; }
      if (is(VIEW.changes)) { void this.toggleDiff(); return; }
    }
    if (!this.panel && this.diff === undefined && this.document?.kind === "binary") {
      this.scroll(is, false);
      return;
    }
    if (is(VIEW.remote) && this.document?.kind === "markdown") { this.remotePrompt = true; this.redraw(); return; }
    if (is(VIEW.search)) { this.startInput(this.picker && !this.panel ? "filter" : "search"); return; }
    if (this.picker && !this.panel) {
      const { picker } = this;
      const entries = this.filteredEntries();
      const entry = entries[picker.selected];
      const last = Math.max(0, entries.length - 1);
      if (is(LIST.open) && entry) {
        this.parents.push({ directory: picker.directory, filter: this.filter, changes: picker.changes });
        if (isGalleryEntry(entry) && !picker.changes) {
          const images = entries.filter(isGalleryEntry);
          this.gallery = { entries: images, index: images.indexOf(entry) };
        }
        void this.open(entry.path, { diff: picker.changes });
      } else if (is(LIST.parent)) this.openParent();
      else if (is(LIST.refresh)) void this.open(this.path, { reload: true });
      else if (is(LIST.changes)) void this.open(picker.directory, { changes: !picker.changes, select: entry?.path, filter: this.filter });
      else if (is(LIST.reference) && entry) this.insertReference(entry.path);
      else if (is(LIST.previous)) picker.selected = Math.max(0, picker.selected - 1);
      else if (is(LIST.next)) picker.selected = Math.min(last, picker.selected + 1);
      else if (is(VIEW.pageUp)) picker.selected = Math.max(0, picker.selected - this.directoryPageSize);
      else if (is(VIEW.pageDown)) picker.selected = Math.min(last, picker.selected + this.directoryPageSize);
      else if (is(VIEW.home)) picker.selected = 0;
      else if (is(VIEW.end)) picker.selected = last;
      // Entries of the change list are repository paths, not names in one directory.
      else if (picker.changes) return;
      else if (is(LIST.newFile)) this.startInput("new file");
      else if (is(LIST.newDirectory)) this.startInput("new directory");
      else if (is(LIST.rename) && entry) this.startInput("rename", entry.name);
      else if (is(LIST.remove) && entry) this.confirmDelete = entry;
      this.redraw(); return;
    }
    if (is(VIEW.edit) && this.editable()) { void this.startEditing(); return; }
    if (is(VIEW.mindmap) && this.mindmappable()) { this.options.onMindmap!(this.path); return; }
    if (is(VIEW.select) && this.editable() && this.diff === undefined) { this.startSelection(); return; }
    if (is(VIEW.source) && !this.panel && this.diff === undefined && (this.document?.kind === "markdown" || this.document?.kind === "pdf")) {
      this.source = !this.source; this.focusImage = undefined; this.visibleImages = []; this.offset = 0; this.images.clearFrames();
      if (this.source && this.document.kind === "pdf" && this.pdfSource === undefined) void this.loadPdfText();
      this.redraw(true); return;
    }
    // The cursor belongs to the directory snapshot, not the decoded document:
    // a second key can skip a pending or unreadable image.
    const gallery = this.gallery;
    if (gallery && !this.panel && this.diff === undefined) {
      const previous = is(IMAGE.previous);
      if (previous || is(IMAGE.next)) {
        const count = gallery.entries.length;
        if (count > 1) {
          gallery.index = (gallery.index + (previous ? count - 1 : 1)) % count;
          void this.open(gallery.entries[gallery.index].path);
        }
        return;
      }
    }
    if (this.document?.kind === "pdf" && !this.panel && this.diff === undefined) {
      if (is(IMAGE.page)) { this.startInput("page"); return; }
      // PgUp and PgDn scroll extracted text; they turn pages only on page images.
      if ((this.imageMode() || !is(VIEW.pageUp) && !is(VIEW.pageDown)) && (is(IMAGE.previous) || is(IMAGE.next))) {
        this.setPage(this.page + (is(IMAGE.previous) ? -1 : 1));
        return;
      }
    }
    if (this.imageMode()) {
      if (is(IMAGE.zoomIn)) this.zoom = Math.min(32, this.zoom * 1.2);
      else if (is(IMAGE.zoomOut)) this.zoom = Math.max(0.05, this.zoom / 1.2);
      else if (is(IMAGE.fit)) this.resetZoom();
      else if (is(IMAGE.actual)) { this.zoom = 1; this.actualSize = true; }
      else if (is(VIEW.left)) this.panX = Math.max(0, this.panX - 0.1);
      else if (is(VIEW.right)) this.panX = Math.min(1, this.panX + 0.1);
      else if (is(VIEW.up)) this.panY = Math.max(0, this.panY - 0.1);
      else if (is(VIEW.down)) this.panY = Math.min(1, this.panY + 0.1);
      this.redraw(); return;
    }
    if (is(VIEW.image) && this.visibleImages.length) {
      this.focusImage = this.visibleImages[0]; this.resetZoom(); this.redraw(); return;
    }
    if (is(VIEW.wrap)) { this.wrap = !this.wrap; this.horizontal = 0; this.redraw(true); return; }
    if (is(VIEW.numbers)) { this.toggleNumbers(); return; }
    if (is(VIEW.next) || is(VIEW.previous)) { this.findMatch(is(VIEW.previous) ? -1 : 1); return; }
    this.scroll(is, true);
  }

  private scroll(is: (binding: Binding) => boolean, horizontal: boolean): void {
    if (is(VIEW.up)) this.offset--;
    else if (is(VIEW.down)) this.offset++;
    else if (is(VIEW.pageUp)) this.offset -= this.bodyHeight;
    else if (is(VIEW.pageDown)) this.offset += this.bodyHeight;
    else if (is(VIEW.home)) this.offset = 0;
    else if (is(VIEW.end)) this.offset = Math.max(0, this.totalRows - this.bodyHeight);
    else if (horizontal && is(VIEW.left)) this.horizontal = Math.max(0, this.horizontal - 8);
    else if (horizontal && is(VIEW.right)) this.horizontal = Math.min(100_000, this.horizontal + 8);
    else return;
    this.offset = Math.max(0, Math.min(Math.max(0, this.totalRows - this.bodyHeight), this.offset));
    this.redraw();
  }

  /** Search the current input without closing or modifying the prompt. */
  private isearch(direction: 1 | -1): void {
    this.findMatch(direction, safeText(this.input.getValue()).replace(/\n/g, ""));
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
    if (mode === "search" && (value !== this.query || this.matchIndex === undefined)) this.findMatch(1, value);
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
    await this.open(picker.directory, { reload: true, select: target });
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
    await this.open(picker.directory, { reload: true, select: neighbour?.path });
    this.message = `Deleted ${entry.name}${entry.directory ? "/" : ""}`;
    this.redraw();
  }

  private async loadPdfText(): Promise<void> {
    const controller = this.loader;
    if (this.pdfTextLoading === controller) return;
    this.pdfTextLoading = controller;
    this.message = "Extracting PDF text…"; this.redraw();
    try {
      const source = await pdfText(this.path, controller.signal);
      if (controller.signal.aborted) return;
      this.swap(() => { this.pdfSource = source || "No text layer found. Scanned PDFs require OCR (not included)."; });
      this.message = ""; this.redraw();
    } catch (error) {
      if (controller.signal.aborted) return;
      this.message = safeText((error as Error).message);
      this.swap(() => { this.pdfSource = `Text unavailable: ${this.message}`; });
      this.redraw();
    }
    finally { if (this.pdfTextLoading === controller) this.pdfTextLoading = undefined; }
  }

  private filteredEntries(): ListEntry[] {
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

  private wrapLine(line: string, width: number): string[] {
    const expanded = line.replace(/\t/g, "    ");
    return this.wrap ? wrapTextWithAnsi(expanded, width) : [expanded];
  }

  private lineNumber(index: number, digits: number): string {
    return this.theme.fg("dim", `${String(index + 1).padStart(digits)} │ `);
  }

  /** `code` asks for syntax colours; large text gets them in slices after the first paint. */
  private textLines(text: string, width: number, code?: { language?: string }): Omit<TextBlock, "kind"> {
    const large = code && text.length > SYNC_HIGHLIGHT_LIMIT;
    if (large && this.highlighting?.text !== text) {
      this.stopHighlighting();
      this.highlighting = { text, run: new ProgressiveHighlight(text, code.language, this.theme, (start, end) => this.paintHighlight(start, end)) };
    }
    const highlighting = large ? this.highlighting : undefined;
    const lines = code && !large ? highlightCode(text, code.language, this.theme) : text.split("\n");
    const digits = String(lines.length).length;
    const numbered = this.numbersEligible && this.numbers;
    const indent = numbered ? digits + 3 : 0;
    const contentWidth = Math.max(1, width - indent);
    const rows: string[] = [];
    const units: TextUnit[] = [];
    for (const [index, source] of lines.entries()) {
      const line = highlighting?.run.line(index) ?? source;
      const prefix = numbered ? this.lineNumber(index, digits) : "";
      // Most code: one cell per character and nothing to wrap, expand or strip.
      if (source.length <= contentWidth && /^[ -~]*$/.test(source)) {
        units.push({ content: source, spans: [{ row: rows.length, start: 0, end: source.length, offset: indent }] });
        rows.push(prefix + line);
        continue;
      }
      const plain = stripVTControlCharacters(line.replace(/\t/g, "    "));
      const wrapped = this.wrapLine(line, contentWidth);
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
    return { lines: rows, units, highlighting };
  }

  /** Colour finished lines in place: wrapping, search ranges and scrolling do not move. */
  private paintHighlight(start: number, end: number): void {
    const block = this.layout?.blocks[0];
    if (block?.kind !== "text" || !block.units || !block.highlighting || block.highlighting !== this.highlighting) return;
    const { units, lines, highlighting: { run } } = block;
    const digits = String(units.length).length;
    for (let index = start; index < end; index++) {
      const { spans } = units[index];
      const indent = spans[0].offset;
      const parts = this.wrapLine(run.line(index)!, Math.max(1, this.width - indent));
      if (parts.length !== spans.length) continue;
      for (const [part, { row }] of spans.entries()) {
        lines[row] = (!indent ? "" : part ? " ".repeat(indent) : this.lineNumber(index, digits)) + parts[part];
      }
    }
    if (units[start].spans[0].row < this.offset + this.bodyHeight && units[end - 1].spans.at(-1)!.row >= this.offset) this.redraw();
  }

  private inlineSize(target: string, width: number): { widthPx: number; rows: number } {
    return this.images.inlineSize(target, width, this.inlineRows, capabilities());
  }

  private get inlineRows(): number { return Math.max(1, Math.min(12, this.bodyHeight - 1)); }

  private getLayout(width: number): { key: string; blocks: LayoutBlock[]; search?: SearchState } {
    const cap = capabilities();
    const key = `${this.diff !== undefined}|${width}|${this.bodyHeight}|${this.source}|${this.wrap}|${this.numbers}|${this.panel ?? ""}|${this.pdfSource ?? ""}|${cap.protocol}|${cap.cellWidth}|${cap.cellHeight}|${markdownLook().mermaid}`;
    if (this.layout?.key === key) return this.layout;
    let blocks: LayoutBlock[] = [];
    if (this.panel) blocks = [{ kind: "text", ...this.textLines(this.panel, width) }];
    else if (this.diff !== undefined) blocks = [{ kind: "text", ...this.textLines(safeText(this.diff), width, { language: "diff" }) }];
    else if (this.document?.kind === "markdown" && !this.source) {
      const renderWidth = this.wrap ? width : Math.min(4096, this.document.source.split("\n").reduce((max, line) => Math.max(max, visibleWidth(line)), width));
      blocks = this.document.blocks.flatMap<LayoutBlock>(block => {
        if (block.kind === "image") return [{ kind: "image" as const, target: block.target, alt: block.alt, rows: this.inlineSize(block.target, width).rows }];
        if (block.kind === "text") return [this.markdownBlock(markdownLines(block.text, renderWidth, this.theme), block)];
        if (!block.pie || !markdownLook().mermaid) return [{ kind: "text" as const, ...this.textLines(block.source, width) }];
        const legend: LayoutBlock = { kind: "text", ...this.textLines(pieLegend(block.pie), width) };
        if (!cap.protocol || width < 5) return [legend];
        const target = pieImageTarget(block.pie);
        return [{ kind: "image" as const, target, alt: "Pie chart", rows: this.inlineSize(target, width).rows }, legend];
      });
    } else if (this.document?.kind === "text" || this.document?.kind === "markdown") {
      blocks = [{ kind: "text", ...this.textLines(this.document.source, width, { language: languageFromPath(this.document.path) }) }];
    } else if (this.document?.kind === "pdf" && this.source) {
      blocks = [{ kind: "text", ...this.textLines(this.pdfSource ?? "Extracting text…", width) }];
    }
    this.layout = { key, blocks };
    return this.layout;
  }

  // Match source-derived text forward, preserving hard boundaries and the spaces
  // dropped by wrapping.
  // Unaligned decorations stay row-local; native span metadata would
  // allow cross-row search there without guessing or rescanning the source.
  private markdownBlock(rows: string[], block: Extract<DocumentBlock, { kind: "text" }>): LayoutBlock {
    const sourceUnits = markdownSourceUnits(block);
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

  private searchState(layout = this.getLayout(this.width)): SearchState {
    if (!layout.search || layout.search.query !== this.query) {
      const matches: SearchMatch[] = [];
      const highlights: SearchState["highlights"] = [];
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
              const matchIndex = matches.length;
              for (let index = first; index < unit.spans.length && unit.spans[index].start < end; index++) {
                const span = unit.spans[index];
                const row = cursor + span.row;
                const start = span.offset + Math.max(hit.index, span.start) - span.start;
                const stop = span.offset + Math.min(end, span.end) - span.start;
                let range: SearchRange;
                if (index === first) {
                  const match: SearchMatch = { start, end: stop, matchIndex, row, content: unit.content, at: hit.index, line: block.kind === "text" ? block.lines[span.row] : undefined };
                  matches.push(match);
                  range = match;
                } else {
                  range = { start, end: stop, matchIndex };
                }
                (highlights[row] ??= []).push(range);
              }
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

      const highlight = range.matchIndex === this.matchIndex ? "\x1b[0;1;4;30;106m" : "\x1b[0;30;103m";
      result += sliceByColumn(line, column, start - column) + "\x1b[0m";
      const match = sliceByColumn(line, start, end - start);
      // Restore the match style across syntax and Markdown resets.
      result += highlight + match.replace(/\x1b\[[0-9;:]*m/g, code => code + highlight) + "\x1b[0m";
      column = end;
    }

    return result + sliceByColumn(line, column, Math.max(0, visibleWidth(line) - column));
  }

  private findMatch(direction: 1 | -1, input?: string): void {
    const changed = input !== undefined && input !== this.query;
    const previous = changed && this.matchIndex !== undefined ? this.searchState().matches[this.matchIndex] : undefined;
    if (changed) {
      this.query = input;
      this.matchIndex = undefined;
    }
    if (!this.query.trim()) {
      if (changed) { this.message = ""; this.redraw(); }
      return;
    }

    const { matches } = this.searchState();
    if (!matches.length) {
      this.matchIndex = undefined;
      this.message = `No match: ${this.query}`;
      this.redraw();
      return;
    }
    let index: number;
    if (this.matchIndex !== undefined && matches[this.matchIndex]) {
      index = (this.matchIndex + direction + matches.length) % matches.length;
    } else {
      const row = previous?.row ?? this.offset;
      index = direction > 0
        ? matches.findIndex(match => match.row > row || (input !== undefined && match.row === row && match.start >= (previous?.start ?? 0)))
        : matches.findLastIndex(match => match.row < row || (previous !== undefined && match.row === row && match.start < previous.start));
      if (index === -1) index = direction > 0 ? 0 : matches.length - 1;
    }
    const match = matches[index];
    if (!this.wrap && match.line !== undefined) {
      const plain = stripVTControlCharacters(match.line);
      const start = visibleWidth(plain.slice(0, match.start));
      const end = start + visibleWidth(plain.slice(match.start, match.end));
      if (start < this.horizontal || end > this.horizontal + this.width) this.horizontal = start;
    }
    this.matchIndex = index; this.offset = match.row; this.message = ""; this.redraw();
  }

  /** The images a page turn would show next, as the targets that turn requests. */
  private neighbours(): string[] {
    if (this.gallery) {
      const { entries, index } = this.gallery;
      const count = entries.length;
      const near = new Set([entries[(index + 1) % count], entries[(index + count - 1) % count]]);
      near.delete(entries[index]);
      return [...near].map(entry => pathToFileURL(entry.path).href);
    }
    if (this.document?.kind !== "pdf") return [];
    const { pages } = this.document;
    return [this.page + 1, this.page - 1].filter(page => page >= 1 && page <= pages).map(page => `pdf:${page}`);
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
    const quit = this.parents.length || this.focusImage || this.diff !== undefined || this.picker?.changes
      || (this.panel && (this.document || this.picker)) ? "back" : "close";
    if (this.ui.size().rows < 6) return [truncateToWidth(`omp-view · enlarge terminal · Esc: ${quit}`, width)];
    this.images.beginRender();
    this.width = Math.max(1, width);
    this.bodyHeight = Math.max(1, this.ui.size().rows - 5);
    let page: ImageBand | undefined;
    let body: string[] = [];
    let listHeader: string | undefined;
    this.visibleImages = [];
    const document = this.document;
    let title = this.picker ? this.picker.directory : this.path;
    if (this.gallery) title = `Image ${this.gallery.index + 1}/${this.gallery.entries.length} · ${basename(this.path)}`;
    if (this.panel) title = "omp-view";
    // Ahead of the path, which can be long enough to push anything after it off screen.
    else if (this.diff !== undefined || this.picker?.changes) title = `changes against HEAD · ${title}`;
    else if (document && "truncated" in document && document.truncated) {
      title = `first ${formatBytes(document.truncated.bytesRead)} of ${formatBytes(document.truncated.totalBytes)} · ${title}`;
    }
    if (this.loading) body = ["Loading…"];
    else if (this.picker && !this.panel) {
      const entries = this.filteredEntries();
      const symbols = this.theme.symbols;
      const defaultIcon = symbols.langIcon(undefined);
      const iconWidth = symbols.preset === "ascii" ? 6 : 2;
      const nameFor = (entry: ListEntry, selected: boolean): string => {
        const glyph = entry.directory ? symbols.icon("folder") : symbols.langIcon(languageFromPath(entry.name));
        const icon = !entry.directory && (!glyph || glyph === defaultIcon) ? symbols.icon("file") : glyph;
        const padding = " ".repeat(Math.max(0, iconWidth - visibleWidth(icon)));
        const { change } = entry;
        const status = change ? `${CHANGE_LETTERS[change.kind]} ` : "";
        const notes = change ? [change.previous && `from ${change.previous}`, change.staged && (change.unstaged ? "partly staged" : "staged")].filter(Boolean) : [];
        return `${selected ? ">" : " "} ${icon}${padding} ${status}${safeText([entry.name, ...notes].join(" · ")).replace(/[\n\t]/g, " ")}${entry.directory ? "/" : ""}`;
      };
      const compact = width < FULL_LIST_WIDTH && (!!this.shellPane || terminalCapabilities().multiplexer === "tmux");
      if (compact && entries.length) {
        const selected = this.picker.selected;
        const entryLines = (entry: ListEntry, index: number): string[] => {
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
      if (!entries.length) body = [truncateToWidth(this.filter ? "No matching files; / changes filter"
        : this.picker.changes ? "No uncommitted changes here; c lists every file" : "Empty directory; a/A creates, Backspace goes to parent", width)];
      title += this.filter ? ` · filter: ${this.filter}` : "";
    } else if (this.imageMode()) {
      const target = this.focusImage ?? (document?.kind === "pdf" ? `pdf:${this.page}` : this.path);
      page = { width, fullRows: this.bodyHeight, top: 0, rows: this.bodyHeight, maxRows: this.bodyHeight };
      body = this.images.lines(target, page, { zoom: this.zoom, actualSize: this.actualSize, panX: this.panX, panY: this.panY });
      title += ` · ${this.actualSize ? "actual" : "fit"} ×${this.zoom.toFixed(2)}`;
      if (document?.kind === "pdf") title += ` · page ${this.page}/${document.pages}`;
    } else if (document?.kind === "binary" && !this.panel && this.diff === undefined) {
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
      const layout = this.getLayout(width);
      const { blocks } = layout;
      this.totalRows = blocks.reduce((sum, block) => sum + (block.kind === "text" ? block.lines.length : block.rows), 0);
      const lines = this.panel || this.diff !== undefined ? undefined
        : this.selectedLines() ?? (this.target === undefined ? undefined : { from: this.target, to: this.target });
      // Rows of the selected or requested source lines, in a file that may be shorter than asked for.
      let marked: LineRange | undefined;
      const units = lines ? this.sourceUnits() : [];
      if (lines && units.length) {
        const last = lastLine(units);
        marked = { from: units[Math.min(last, lines.from)].spans[0].row, to: units[Math.min(last, lines.to)].spans.at(-1)!.row };
        // A new width or a reload moves rows; follow the line, not the row.
        if (this.anchored !== layout) {
          this.anchored = layout;
          if (this.selection) this.reveal(units[this.selection.cursor]);
          else {
            this.offset = marked.from;
            if (lines.from > last) this.message = `Only ${last + 1} line${last ? "s" : ""}; showing the last one`;
          }
        }
      }
      this.offset = Math.max(0, Math.min(Math.max(0, this.totalRows - this.bodyHeight), this.offset));
      const search = this.query ? this.searchState(layout) : undefined;
      let cursor = 0;
      for (const block of blocks) {
        const count = block.kind === "text" ? block.lines.length : block.rows;
        const start = Math.max(0, this.offset - cursor);
        const end = Math.min(count, this.offset + this.bodyHeight - cursor);
        if (end > start) {
          if (block.kind === "image") {
            this.visibleImages.push(block.target);
            body.push(...this.images.lines(block.target, { width, fullRows: count, top: start, rows: end - start, maxRows: this.inlineRows }));
          } else {
            body.push(...block.lines.slice(start, end).map((line, i) => {
              const row = cursor + start + i;
              if (marked && row >= marked.from && row <= marked.to) {
                return this.theme.inverse(truncateToWidth(sliceByColumn(stripVTControlCharacters(line), this.wrap ? 0 : this.horizontal, width), width, "", true));
              }
              const highlighted = this.highlightMatches(line, search?.highlights[row]);
              return this.wrap ? truncateToWidth(highlighted, width, "") : sliceByColumn(highlighted, this.horizontal, width);
            }));
          }
        }
        cursor += count;
        if (cursor >= this.offset + this.bodyHeight) break;
      }
      if (this.totalRows) title += ` · ${this.offset + 1}/${this.totalRows}${this.source && !this.panel && this.diff === undefined ? " · source" : ""}`;
      const active = this.matchIndex === undefined ? undefined : search?.matches[this.matchIndex];
      if (active && search) title = `[${active.matchIndex + 1}/${search.matches.length}] ${title} · match ${active.row + 1}`;
    }
    this.images.endRender();
    this.images.prefetch(page && !this.focusImage ? this.neighbours() : [], page);
    body.push(...Array(Math.max(0, this.bodyHeight - body.length)).fill(""));
    let status = this.remotePrompt ? "Fetch remote Markdown images? Requests may reveal your IP. y: allow · any other key: deny"
      : this.confirmDelete ? `Delete ${safeText(this.confirmDelete.name)}${this.confirmDelete.directory ? "/ and everything in it" : ""} permanently? y: delete · any other key: cancel`
      : this.message || this.hints(quit);
    if (this.inputMode) {
      this.input.focused = this.focused && !this.shellFocused;
      status = `${this.inputMode}: ${this.input.render(Math.max(1, width - this.inputMode.length - 2))[0] ?? ""}`;
    }
    return this.frame(title, body, status, width, listHeader);
  }

  /** The footer: what the keys do in the current view, most useful first. */
  private hints(quit: string): string {
    const kind = this.document?.kind;
    const turn = [hint("prev", IMAGE.previous), hint("next", IMAGE.next)];
    let hints: (string | false)[];
    if (this.selection) {
      const { from, to } = this.selectedLines()!;
      return [`lines ${from + 1}–${to + 1}`, hint("extend", VIEW.up, VIEW.down), hint("insert reference", VIEW.reference), hint("cancel", VIEW.select)].join(" · ");
    }
    if (this.imageMode() || (this.gallery && !this.panel && this.diff === undefined)) {
      hints = [...(this.gallery || kind === "pdf" ? turn : []), hint("zoom", IMAGE.zoomIn, IMAGE.zoomOut), "arrows: pan",
        kind === "pdf" && hint("page", IMAGE.page), hint("fit", IMAGE.fit), hint("actual", IMAGE.actual)];
    } else if (this.picker && !this.panel) {
      hints = this.picker.changes
        ? [hint("diff", LIST.open), hint("all files", LIST.changes), hint("reference", LIST.reference), hint("filter", LIST.filter)]
        : [hint("help", VIEW.help), hint("open", LIST.open), hint("parent", LIST.parent), hint("shell", VIEW.shell), hint("changes", LIST.changes), hint("new file/dir", LIST.newFile, LIST.newDirectory),
          hint("rename", LIST.rename), hint("delete", LIST.remove), hint("filter", LIST.filter)];
    } else if (kind === "binary" && !this.panel && this.diff === undefined) {
      hints = [hint("help", VIEW.help), hint("scroll", VIEW.up, VIEW.down, VIEW.pageUp, VIEW.pageDown), hint("start/end", VIEW.home, VIEW.end)];
    } else {
      hints = [!this.panel && hint("help", VIEW.help), this.editable() && hint("edit", VIEW.edit), this.diff !== undefined && !!this.document && !this.panel && hint("file", VIEW.changes),
        this.mindmappable() && this.diff === undefined && hint("mindmap", VIEW.mindmap), hint("search", VIEW.search), hint("next", VIEW.next), hint("prev", VIEW.previous),
        this.editable() && this.diff === undefined && hint("select", VIEW.select), this.editable() && this.diff === undefined && hint("changes", VIEW.changes),
        !this.panel && (kind === "markdown" || kind === "pdf") && this.diff === undefined && hint("source/text", VIEW.source),
        this.visibleImages.length > 0 && hint("image", VIEW.image)];
    }
    return [...hints.filter(Boolean), `q/Esc: ${quit}`].join(" · ");
  }
}
