/**
 * The single seam between omp-view and the OMP host UI library.
 *
 * OMP (>= 19.2) removed the component-style `@earendil-works/pi-tui`; an
 * extension now draws through `ctx.ui.custom` with a rows object
 * (`render(width)` / `handleInput(data)` / `dispose()`) and repaints through
 * the factory's `ui.requestRender()`.
 *
 * Every `@oh-my-pi/pi-tui` subpath imported here is resolved by the omp binary
 * to its own bundled copy (load-probed on OMP 19.3.0). The `text/markdown`
 * directory index is NOT provided by the host; import `text/markdown/render`.
 */
import type { KeyEvent } from "@oh-my-pi/pi-tui";
import { decodeKey } from "@oh-my-pi/pi-tui/driver/input/keys";
import { terminalCapabilities, writeTerminalSequence } from "@oh-my-pi/pi-tui/driver/session";
import { highlightCode as hostHighlightCode } from "@oh-my-pi/pi-tui/text/highlight";
import { renderMarkdown } from "@oh-my-pi/pi-tui/text/markdown/render";
import { sliceColumns, truncate, visibleWidth, wrap } from "@oh-my-pi/pi-tui/text/width";
import type { ExtensionTheme, ExtensionUiHost } from "@oh-my-pi/pi-coding-agent";

export type { KeyEvent };
/** The theme `ctx.ui.custom` factories receive. */
export type Theme = ExtensionTheme;
/** What `ctx.ui.custom` factories receive in place of the old pi-tui `TUI`. */
export type UiHost = ExtensionUiHost;

export { terminalCapabilities, visibleWidth, writeTerminalSequence };
// The host wraps native HighlightStream with the same token palette and span reader as highlightCode.
export { Highlighter, renderSpans } from "@oh-my-pi/pi-tui/text/highlight";

/**
 * Decode one raw input sequence as delivered to a rows object's
 * `handleInput` (OMP hands over `key.raw`, one key per call) or to a
 * `ctx.ui.onTerminalInput` listener.
 */
export function keyOf(data: string): KeyEvent | null {
  return decodeKey(data, { kitty: terminalCapabilities().kittyKeyboard, backspaceIsCtrl: false });
}

/**
 * True when `data` is the key `id` (canonical OMP ids: modifiers in
 * `ctrl+alt+shift+super` order, then the key: `ctrl+c`, `pageUp`, `up`, `a`).
 */
export function matchesKey(data: string, id: string): boolean {
  const key = keyOf(data);
  return key !== null && key.id === id;
}

/** Kitty key-release report. OMP already drops releases before rows input; kept for raw listeners. */
export function isKeyRelease(data: string): boolean {
  return keyOf(data)?.kind === "release";
}

/**
 * Emacs motion chords and the keys they stand for. omp-view screens read key
 * ids through `motionId`, so C-p/C-n/C-b/C-f, M-v/C-v and M-</M-> act exactly
 * like ↑/↓/←/→, PgUp/PgDn and Home/End everywhere.
 */
const EMACS_MOTION: Readonly<Record<string, string>> = {
  "ctrl+p": "up", "ctrl+n": "down", "ctrl+b": "left", "ctrl+f": "right",
  "alt+v": "pageUp", "ctrl+v": "pageDown",
  // Kitty reports M-< / M-> as their unshifted keys (US layout: , and .).
  "alt+<": "home", "alt+shift+,": "home", "alt+>": "end", "alt+shift+.": "end",
};

export function motionId(id: string): string {
  return Object.hasOwn(EMACS_MOTION, id) ? EMACS_MOTION[id] : id;
}

/** Chords reserved for navigation, search and cancellation inside omp-view. */
export function isViewChord(id: string): boolean {
  return Object.hasOwn(EMACS_MOTION, id) || id === "tab" || id === "ctrl+s" || id === "ctrl+r" || id === "ctrl+g";
}

/** Cut `text` to `width` cells (ANSI-aware); `pad` fills short text with spaces. */
export function truncateToWidth(text: string, width: number, ellipsis = "…", pad = false): string {
  return truncate(text, width, ellipsis, pad);
}

/** The cells `[start, start + length)` of an ANSI-styled line. */
export function sliceByColumn(line: string, start: number, length: number): string {
  return sliceColumns(line, start, start + Math.max(0, length));
}

/** Word-wrap ANSI-styled text to `width` cells. */
export function wrapTextWithAnsi(text: string, width: number): string[] {
  return wrap(text, width);
}

/** Markdown source as styled rows `width` cells wide. */
export function markdownLines(source: string, width: number, theme: Theme): string[] {
  return renderMarkdown(source, Math.max(1, width), { theme });
}

/** Syntax-highlighted code, one styled string per source line. */
export function highlightCode(code: string, language: string | undefined, theme: Theme): string[] {
  return hostHighlightCode(code, language, theme);
}
