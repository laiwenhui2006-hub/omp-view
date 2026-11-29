import { keyOf, motionId, sliceByColumn, visibleWidth } from "./tui.ts";

/**
 * A single-line editor for rows-based custom views, with Emacs/readline
 * editing keys. Cursor offsets are UTF-16 boundaries.
 */
export class LineInput {
  private value = "";
  private cursor = 0;
  focused = true;
  onSubmit?: (value: string) => void;

  getValue(): string { return this.value; }
  setValue(value: string): void { this.value = value; this.cursor = value.length; }
  invalidate(): void {}

  private boundaries(): number[] {
    return [...new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(this.value)].map(part => part.index).concat(this.value.length);
  }

  handleInput(raw: string): void {
    const paste = /^\x1b\[200~([\s\S]*)\x1b\[201~$/.exec(raw);
    if (paste) {
      const text = paste[1].replace(/[\x00-\x1f\x7f-\x9f]/g, " ");
      this.value = this.value.slice(0, this.cursor) + text + this.value.slice(this.cursor);
      this.cursor += text.length;
      return;
    }
    const key = keyOf(raw);
    if (!key || key.kind === "release") return;
    const boundaries = this.boundaries();
    const previous = boundaries.filter(index => index < this.cursor).at(-1) ?? 0;
    const next = boundaries.find(index => index > this.cursor) ?? this.value.length;
    const before = this.value.slice(0, this.cursor);
    const after = this.value.slice(this.cursor);
    // Emacs words: skip separators, then letters/digits.
    const wordBack = before.replace(/[\p{L}\p{N}]*[^\p{L}\p{N}]*$/u, "").length;
    const wordForward = this.cursor + /^[^\p{L}\p{N}]*[\p{L}\p{N}]*/u.exec(after)![0].length;
    switch (motionId(key.id)) {
      case "enter": this.onSubmit?.(this.value); return;
      case "left": this.cursor = previous; return;
      case "right": this.cursor = next; return;
      case "home": case "ctrl+a": this.cursor = 0; return;
      case "end": case "ctrl+e": this.cursor = this.value.length; return;
      case "alt+b": this.cursor = wordBack; return;
      case "alt+f": this.cursor = wordForward; return;
      case "backspace": this.value = this.value.slice(0, previous) + after; this.cursor = previous; return;
      case "delete": case "ctrl+d": this.value = before + this.value.slice(next); return;
      case "ctrl+u": this.value = after; this.cursor = 0; return;
      case "ctrl+k": this.value = before; return;
      case "alt+d": this.value = before + this.value.slice(wordForward); return;
      case "alt+backspace": this.value = this.value.slice(0, wordBack) + after; this.cursor = wordBack; return;
      case "ctrl+w": {
        const start = before.replace(/\s*\S+\s*$/u, "").length;
        this.value = this.value.slice(0, start) + after; this.cursor = start; return;
      }
    }
    if (key.text && !/[\x00-\x1f\x7f-\x9f]/.test(key.text)) {
      this.value = this.value.slice(0, this.cursor) + key.text + this.value.slice(this.cursor);
      this.cursor += key.text.length;
    }
  }

  render(width: number): string[] {
    width = Math.max(1, width);
    const before = this.value.slice(0, this.cursor);
    const after = this.value.slice(this.cursor);
    const next = [...new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(after)][0]?.segment ?? " ";
    const caret = this.focused ? `\x1b[7m${next}\x1b[27m` : next;
    const full = before + caret + after.slice(next === " " && !after ? 0 : next.length);
    const start = Math.max(0, visibleWidth(before) + (this.focused ? Math.max(1, visibleWidth(next)) : 0) - width);
    return [sliceByColumn(full, start, width)];
  }
}
