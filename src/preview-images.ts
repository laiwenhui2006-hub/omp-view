/** Image loading, rasterising and terminal placement for one preview. */
import { renderRaster, safeText, type ImageSource } from "./documents.ts";
import { capabilities, createTerminalImage, type HostCapabilities, type TerminalImage } from "./host.ts";
import { truncateToWidth, type Theme } from "./tui.ts";

type Frame = { abort: AbortController; component?: TerminalImage; retired?: TerminalImage; error?: string; rendered?: string; pending?: string };
type Source = { abort: AbortController; image?: ImageSource; error?: string; promise?: Promise<ImageSource> };

export interface ImageView { zoom: number; actualSize: boolean; panX: number; panY: number }
/** The rows `[top, top + rows)` of an image laid out `fullRows` high. */
export interface ImageBand { width: number; fullRows: number; top: number; rows: number; maxRows: number }
export interface ImageOwner {
  /** `retain` keeps the decoded reply for a likely next request. */
  load(target: string, signal: AbortSignal, retain: boolean): Promise<ImageSource>;
  redraw(): void;
  /** An inline image's measured size changed the text layout. */
  resized(): void;
  failed(error: string): void;
  retrying(error: string): void;
}

const PREFETCH_DELAY_MS = 150;

export class PreviewImages {
  remoteAllowed = false;
  private frames = new Map<string, Frame>();
  private sources = new Map<string, Source>();
  // Retain geometry after pixel-cache eviction so scrolling keeps block heights stable.
  private dimensions = new Map<string, { width: number; height: number }>();
  private jobs: Promise<unknown> = Promise.resolve();
  private requested = new Set<string>();
  private used = new Set<string>();
  // Part of every frame's transform: a reload redraws all frames in place.
  private revision = 0;
  private prefetching?: { key: string; abort: AbortController; timer: NodeJS.Timeout; done: boolean };

  constructor(private owner: ImageOwner, private theme: Theme) {}

  invalidate(): void { for (const frame of this.frames.values()) frame.component?.invalidate(); }

  clearFrames(): void {
    this.cancelPrefetch();
    for (const frame of this.frames.values()) this.dropFrame(frame);
    this.frames.clear();
  }

  /** Forget everything about the previous document. */
  clear(): void {
    this.clearFrames();
    this.dropSources();
    this.dimensions.clear();
  }

  /** Read every image again, keeping the current pixels and heights until replacements arrive; heights only for `targets`, if given. */
  refresh(targets?: ReadonlySet<string>): void {
    if (targets) for (const target of this.dimensions.keys()) if (!targets.has(target)) this.dimensions.delete(target);
    this.revision++;
    this.cancelPrefetch();
    this.dropSources();
  }

  put(target: string, image: ImageSource): void { this.sources.set(target, { abort: new AbortController(), image }); }

  private dropSources(): void {
    for (const source of this.sources.values()) source.abort.abort();
    this.sources.clear();
  }

  private dropFrame(frame: Frame): void { frame.abort.abort(); frame.component?.dispose(); frame.retired?.dispose(); }

  beginRender(): void { this.requested.clear(); this.used.clear(); }

  /** Release whatever the finished render no longer shows. */
  endRender(): void {
    for (const [key, frame] of this.frames) if (!this.used.has(key)) { this.dropFrame(frame); this.frames.delete(key); }
    for (const [target, source] of this.sources) {
      if (source.promise && !this.requested.has(target)) { source.abort.abort(); this.sources.delete(target); }
    }
  }

  inlineSize(target: string, width: number, maxRows: number, cap: HostCapabilities): { widthPx: number; rows: number } {
    const image = this.dimensions.get(target);
    if (!image || !cap.protocol || width < 5 || (!this.remoteAllowed && /^https?:\/\//i.test(target))) {
      return { widthPx: 1, rows: 1 };
    }
    const maxWidthPx = Math.min(4096, Math.max(1, Math.floor((width - 2) * cap.cellWidth)));
    const scale = Math.min(1, maxWidthPx / image.width, maxRows * cap.cellHeight / image.height);
    const pixelWidth = Math.max(1, Math.round(image.width * scale));
    const pixelHeight = Math.max(1, Math.round(image.height * scale));
    return {
      widthPx: Math.min(maxWidthPx, Math.floor(Math.ceil(pixelWidth / cap.cellWidth) * cap.cellWidth)),
      rows: Math.max(1, Math.min(maxRows, Math.ceil(pixelHeight / cap.cellHeight))),
    };
  }

  private source(target: string): Promise<ImageSource> {
    const known = this.sources.get(target);
    if (known?.image) return Promise.resolve(known.image);
    if (known?.error) return Promise.reject(new Error(known.error));
    if (known?.promise) return known.promise;
    const source: Source = { abort: new AbortController() };
    this.sources.set(target, source);
    const { signal } = source.abort;
    const load = this.jobs.then(() => {
      signal.throwIfAborted();
      return this.owner.load(target, signal, false);
    });
    source.promise = load.then(image => {
      source.image = image; source.promise = undefined;
      if (this.sources.get(target) === source) {
        const previous = this.dimensions.get(target);
        if (previous?.width !== image.width || previous?.height !== image.height) {
          this.dimensions.set(target, { width: image.width, height: image.height });
          this.owner.resized();
        }
      }
      // At most one source decoder runs, and only four decoded images are retained.
      const completed = [...this.sources].filter(([, entry]) => entry.image);
      for (const [key] of completed.slice(0, Math.max(0, completed.length - 4))) this.sources.delete(key);
      return image;
    }, error => { source.error = safeText((error as Error).message); source.promise = undefined; throw error; });
    this.jobs = source.promise.catch(() => {});
    return source.promise;
  }

  /** Rows for one image. `view` is set when the image has the whole body and accepts zoom and pan. */
  lines(target: string, band: ImageBand, view?: ImageView): string[] {
    this.requested.add(target);
    const { width, fullRows, top, rows } = band;
    const cap = capabilities();
    const label = safeText(target.startsWith("data:") ? "embedded image" : target).replace(/[\n\t]/g, " ");
    const blank = Array(rows - 1).fill("");
    if (!cap.protocol || width < 5) return [truncateToWidth(this.theme.fg("muted", `[${label}] — terminal images unavailable; d: diagnostics`), width), ...blank];
    const key = [target, width, fullRows, top, rows, cap.protocol, cap.cellWidth, cap.cellHeight, !!view].join("|");
    const transform = `${this.revision}|${view ? `${view.zoom}|${view.actualSize}|${view.panX}|${view.panY}` : "fit"}`;
    this.used.add(key);
    let frame = this.frames.get(key);
    if (!frame) this.frames.set(key, frame = { abort: new AbortController() });
    // One active render per slot. Keep its last pixels visible and pick up the
    // latest transform on completion instead of queueing every step.
    if (frame.rendered !== transform && !frame.pending) this.startRender(key, frame, transform, target, label, band, cap, view);
    if (frame.component) {
      const lines = frame.component.render(width);
      const retired = frame.retired;
      if (retired) {
        frame.retired = undefined;
        // The host writes this synchronous render's replacement before the
        // microtask removes the old, independently owned image placement.
        queueMicrotask(() => retired.dispose());
      }
      return [...lines.slice(0, rows), ...Array(Math.max(0, rows - lines.length)).fill("")];
    }
    const status = frame.error ? ` — ${frame.error}` : " — loading…";
    return [truncateToWidth(this.theme.fg("muted", `[${label}]${status}`.replace(/[\n\t]/g, " ")), width), ...blank];
  }

  private rasterOptions({ width, fullRows, top, rows }: ImageBand, cap: HostCapabilities, view: ImageView | undefined) {
    return {
      widthPx: Math.max(1, Math.floor((width - 2) * cap.cellWidth)), heightPx: Math.max(1, Math.floor(fullRows * cap.cellHeight)),
      zoom: view?.zoom ?? 1, actualSize: view?.actualSize ?? false,
      withoutEnlargement: !view,
      panX: view?.panX ?? 0.5, panY: view?.panY ?? 0.5,
      cropTopPx: Math.floor(top * cap.cellHeight), cropHeightPx: Math.max(1, Math.floor(rows * cap.cellHeight)),
    };
  }

  private startRender(key: string, frame: Frame, transform: string, target: string, label: string, band: ImageBand, cap: HostCapabilities, view?: ImageView): void {
    this.cancelPrefetch();
    if (frame.error) this.owner.retrying(frame.error);
    frame.error = undefined;
    frame.pending = transform;
    const { signal } = frame.abort;
    const revision = this.revision;
    const stale = (): boolean => signal.aborted || revision !== this.revision;
    const options = this.rasterOptions(band, cap, view);
    void this.source(target).then(image => {
      if (!view) {
        const size = this.inlineSize(target, band.width, band.maxRows, cap);
        // Let the next layout reserve the measured height before rasterising.
        if (size.rows !== band.fullRows) return;
        options.widthPx = size.widthPx;
      }
      return renderRaster(image, options, signal);
    }).then(png => {
      if (!png || stale()) return;
      const component = createTerminalImage(png, band.width - 2, band.rows, label);
      // A frame finished twice between two paints still owns both placements.
      frame.retired?.dispose();
      frame.retired = frame.component;
      frame.component = component;
      frame.rendered = transform;
    }).catch(error => {
      if (stale()) return;
      // Pixels of the same file survive a failed zoom; those of an earlier version would hide the error.
      if (!frame.rendered?.startsWith(`${revision}|`)) { frame.component?.dispose(); frame.component = undefined; }
      frame.error = safeText((error as Error).message);
      frame.rendered = transform;
      this.owner.failed(frame.error);
    }).finally(() => {
      frame.pending = undefined;
      if (this.frames.get(key) === frame) this.owner.redraw();
    });
  }

  private cancelPrefetch(): void {
    if (!this.prefetching || this.prefetching.done) return;
    clearTimeout(this.prefetching.timer);
    this.prefetching.abort.abort();
    this.prefetching = undefined;
  }

  /**
   * Once the visible image is settled, decode and fit the likely next ones.
   * Replies stay in the worker client's bounded cache, keyed by the bytes read,
   * so opening a neighbour still reads its current file. No targets: stop.
   */
  prefetch(targets: string[], band?: ImageBand): void {
    if (!band || !targets.length) { this.cancelPrefetch(); return; }
    const cap = capabilities();
    if (!cap.protocol || band.width < 5) return;
    for (const frame of this.frames.values()) if (frame.pending || !frame.component) return;
    const key = [...targets, band.width, band.rows, cap.cellWidth, cap.cellHeight, this.revision].join("\0");
    if (this.prefetching?.key === key) return;
    this.cancelPrefetch();
    const abort = new AbortController();
    const options = this.rasterOptions(band, cap, { zoom: 1, actualSize: false, panX: 0.5, panY: 0.5 });
    const next = { key, abort, done: false, timer: setTimeout(async () => {
      for (const target of targets) {
        // A broken neighbour reports its own error when it is opened.
        try { await renderRaster(await this.owner.load(target, abort.signal, true), options, abort.signal, true); }
        catch { if (abort.signal.aborted) return; }
      }
      next.done = true;
    }, PREFETCH_DELAY_MS) };
    next.timer.unref();
    this.prefetching = next;
  }
}
