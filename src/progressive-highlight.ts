import { Highlighter, renderSpans, type Theme } from "./tui.ts";

const MAX_LINES = 100;
const MAX_CHARS = 4096;

/** Lines longer than 2048 UTF-16 units and all following lines stay plain:
 * the native parser cannot yield mid-line or resume after skipping one. */
export class ProgressiveHighlight {
  private readonly rows: string[] = [];
  private timer?: NodeJS.Timeout;

  constructor(source: string, language: string | undefined, theme: Theme, onChunk: (start: number, end: number) => void) {
    if (!language) return;
    const stream = new Highlighter(language);
    if (!stream.supported) return;

    let offset = 0;
    const advance = () => {
      const start = this.rows.length;
      const from = offset;
      let stopped = false;
      for (let count = 0; count < MAX_LINES && offset < source.length; count++) {
        const newline = source.indexOf("\n", offset);
        const end = newline < 0 ? source.length : newline;
        if (end - offset > 2048) {
          stopped = true;
          break;
        }
        const next = newline < 0 ? end : end + 1;
        if (next - from > MAX_CHARS) break;
        offset = next;
      }
      if (offset > from) {
        for (const spans of stream.push(source.slice(from, offset))) this.rows.push(renderSpans(spans, theme));
      }
      if (offset === source.length) {
        // finish also emits the empty last line after a trailing newline.
        for (const spans of stream.finish()) this.rows.push(renderSpans(spans, theme));
      }
      if (stopped || offset === source.length) this.timer = undefined;
      if (this.rows.length > start) onChunk(start, this.rows.length);
      if (this.timer) this.timer = setTimeout(advance, 1).unref();
    };
    this.timer = setTimeout(advance, 1).unref();
  }

  line(index: number): string | undefined {
    return this.rows[index];
  }

  dispose(): void {
    clearTimeout(this.timer);
    this.timer = undefined;
  }
}
