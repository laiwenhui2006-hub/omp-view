import { stat } from "node:fs/promises";
import { homedir } from "node:os";
import { relative, resolve, sep } from "node:path";
import { fuzzyFind } from "@oh-my-pi/pi-natives";
import { keyOf, motionId, truncateToWidth, type Theme, type UiHost } from "./tui.ts";
import { LineInput } from "./line-input.ts";
import { completePath, resolvePath, resolveTarget, serializeLocation, serializeValue, splitLocation, type PathTarget } from "./paths.ts";
import { safeText } from "./documents.ts";

interface Candidate extends PathTarget { value: string; directory: boolean }

const controls = /[\x00-\x1f\x7f-\x9f]/;

export class QuickOpen {
  private input = new LineInput();
  private recent: string[] = [];
  private candidates: Candidate[] = [];
  private previous?: Candidate[];
  private search?: AbortController;
  private selected = 0;
  private loading = true;
  private message = "";
  private closed = false;
  private version = 0;
  private _focused = true;

  constructor(private ui: UiHost, private theme: Theme, private cwd: string,
    recent: Promise<string[]>, private done: (target: PathTarget | undefined) => void) {
    this.input.onSubmit = () => { void this.choose(); };
    void recent.then(paths => {
      if (this.closed) return;
      this.recent = paths.filter(path => !controls.test(path)).slice(0, 20); this.loading = false;
      if (!this.input.getValue()) this.refresh(); else this.ui.requestRender();
    }, error => {
      if (this.closed) return;
      this.loading = false; this.message = safeText((error as Error).message); this.refresh();
    });
  }

  get focused(): boolean { return this._focused; }
  set focused(value: boolean) { this._focused = value; this.input.focused = value; }
  invalidate(): void { this.input.invalidate(); }
  dispose(): void { this.closed = true; this.version++; this.search?.abort(); }

  private displayPath(path: string): string {
    const local = relative(this.cwd, path);
    if (local && local !== ".." && !local.startsWith(`..${sep}`) && !local.startsWith(sep)) return local;
    const home = homedir();
    if (path.startsWith(`${home}${sep}`)) return `~/${path.slice(home.length + 1)}`;
    return path;
  }

  private refresh(): void {
    const value = this.input.getValue();
    this.version++;
    this.search?.abort();
    const candidates = value.length === 0
      ? this.recent.map(path => ({ path, value: serializeValue(path), directory: false }))
      : (completePath(value, this.cwd) ?? []).flatMap(item => {
        try { return [{ path: resolvePath(item.value, this.cwd), value: item.value, directory: item.label.endsWith("/") }]; }
        catch { return []; }
      });
    const bare = value && !/^[~.'"]|[\\/]/.test(value);
    // Keep old rows visible but never let Tab or Enter act on stale suggestions.
    this.previous = bare && !candidates.length ? this.previous ?? this.candidates : undefined;
    this.candidates = candidates;
    this.selected = value.length ? -1 : (candidates.length ? 0 : -1);
    if (bare) {
      this.search = new AbortController();
      void this.find(value, this.search.signal);
    }
    if (!this.closed) this.ui.requestRender();
  }

  private async find(value: string, signal: AbortSignal): Promise<void> {
    const { path: word, line } = splitLocation(value);
    // Native bare queries match basenames only. A slash enables cross-directory matches.
    const result = await fuzzyFind({
      query: `/${word}`, path: this.cwd, cache: true, maxResults: 50, signal, timeoutMs: 1000,
    }).catch(() => undefined);
    if (signal.aborted) return;
    this.previous = undefined;
    this.search = undefined;
    if (result) {
      const seen = new Set(this.candidates.map(item => item.path));
      for (const match of result.matches) {
        if (controls.test(match.path)) continue;
        const path = resolve(this.cwd, match.path);
        if (seen.has(path)) continue;
        seen.add(path);
        const directory = match.isDirectory;
        const candidate: Candidate = { path, directory, value: serializeValue(path, directory) };
        if (!directory && line !== undefined) {
          candidate.line = line;
          candidate.value = serializeLocation(path, line);
        }
        this.candidates.push(candidate);
      }
    }
    this.ui.requestRender();
  }

  private setValue(value: string): void {
    this.input.setValue(safeText(value).replace(/[\n\t]/g, " "));
    this.input.handleInput("\x1b[F");
    this.message = ""; this.refresh();
  }

  private async choose(): Promise<void> {
    if (this.closed) return;
    const version = ++this.version; // the latest choice wins
    const candidate = this.selected >= 0 ? this.candidates[this.selected] : undefined;
    const typed = this.input.getValue();
    if (!candidate && !typed) return;
    try {
      const { path, line } = candidate ?? resolveTarget(typed, this.cwd);
      const info = await stat(path);
      if (this.closed || version !== this.version) return;
      if (info.isDirectory()) {
        if (candidate?.directory) this.setValue(candidate.value);
        else this.setValue(serializeValue(path, true));
        return;
      }
      if (!info.isFile()) throw new Error("Choose a regular file");
      this.dispose(); this.done(line === undefined ? { path } : { path, line });
    } catch (error) {
      if (!this.closed && version === this.version) {
        this.message = safeText((error as Error).message); this.ui.requestRender();
      }
    }
  }

  handleInput(data: string): void {
    if (this.closed) return;
    const id = motionId(keyOf(data)?.id ?? "");
    if (id === "escape") {
      if (this.input.getValue().length) this.setValue("");
      else { this.dispose(); this.done(undefined); }
      return;
    }
    if (id === "ctrl+c" || id === "ctrl+g") { this.dispose(); this.done(undefined); return; }
    if (id === "up" || id === "down") {
      const length = this.candidates.length;
      if (length) {
        this.selected = id === "down"
          ? Math.min(length - 1, this.selected + 1)
          : this.selected < 0 ? length - 1 : Math.max(0, this.selected - 1);
      }
      this.ui.requestRender(); return;
    }
    if (id === "tab") {
      const candidate = this.candidates[this.selected < 0 ? 0 : this.selected];
      if (candidate) this.setValue(candidate.value);
      return;
    }
    if (id === "enter") { void this.choose(); return; }
    const before = this.input.getValue();
    this.input.handleInput(data);
    const cleaned = safeText(this.input.getValue()).replace(/[\n\t]/g, " ");
    if (cleaned !== this.input.getValue()) this.input.setValue(cleaned);
    if (this.input.getValue() !== before) { this.message = ""; this.refresh(); }
    else this.ui.requestRender();
  }

  render(width: number): string[] {
    width = Math.max(1, width);
    const inner = Math.max(1, width - 4);
    const visible = Math.max(1, Math.min(5, this.ui.size().rows - 8));
    const start = Math.max(0, this.selected - visible + 1);
    const text = this.input.getValue();
    const header = text.length ? "Matching paths" : "Recent files in this session";
    const displayed = this.previous ?? this.candidates;
    const rows = displayed.slice(start, start + visible).map((item, index) => {
      const selected = start + index === this.selected;
      const label = `${selected ? ">" : " "} ${safeText(this.displayPath(item.path)).replace(/[\n\t]/g, " ")}${item.directory ? "/" : ""}`;
      return selected ? this.theme.fg("accent", label) : label;
    });
    if (!rows.length) rows.push(this.previous ? "Searching…" : this.loading && !text ? "Loading recent files…" : text ? "No suggestions — Enter opens the typed path" : "No recent files — type a path to open");
    while (rows.length < visible) rows.push("");
    const footer = this.message || `↑↓/C-p C-n select · Tab complete · Enter open · Esc ${text ? "clear" : "close"}`;
    const count = displayed.length ? ` · ${this.selected < 0 ? "–" : this.selected + 1}/${displayed.length}` : "";
    const lines = [
      this.theme.fg("borderAccent", `╭${"─".repeat(Math.max(0, width - 2))}╮`),
      this.theme.bold("Quick Open"),
      this.input.render(inner)[0] ?? "",
      this.theme.fg("muted", `${header}${count}`),
      ...rows,
      this.theme.fg(this.message ? "error" : "dim", footer.replace(/[\n\t]/g, " ")),
      this.theme.fg("borderAccent", `╰${"─".repeat(Math.max(0, width - 2))}╯`),
    ];
    return lines.map((line, index) => this.theme.bg("customMessageBg",
      truncateToWidth(index === 0 || index === lines.length - 1 ? line : `  ${line}`, width, "", true)));
  }
}
