import { normalizePtyDimensions, PtySession } from "@oh-my-pi/pi-natives";
import { Terminal, type BufferCell } from "@oh-my-pi/pi-utils/vterm";
import { keyOf } from "./tui.ts";

export interface ShellPane {
  write(raw: string): void;
  resize(cols: number, rows: number): void;
  render(focused: boolean): readonly string[];
  dispose(): void;
}

const RESET = "\x1b[0m";
const CURSOR_KEYS: Readonly<Record<string, string>> = { up: "A", down: "B", right: "C", left: "D", home: "H", end: "F" };
const NAMED_KEYS: Readonly<Record<string, string>> = {
  pageUp: "\x1b[5~", pageDown: "\x1b[6~", insert: "\x1b[2~", delete: "\x1b[3~",
  "shift+tab": "\x1b[Z", enter: "\r", tab: "\t", space: " ", backspace: "\x7f", escape: "\x1b",
  f1: "\x1bOP", f2: "\x1bOQ", f3: "\x1bOR", f4: "\x1bOS",
  f5: "\x1b[15~", f6: "\x1b[17~", f7: "\x1b[18~", f8: "\x1b[19~",
  f9: "\x1b[20~", f10: "\x1b[21~", f11: "\x1b[23~", f12: "\x1b[24~",
  "ctrl+space": "\x00", "ctrl+\\": "\x1c", "ctrl+]": "\x1d", "ctrl+^": "\x1e", "ctrl+_": "\x1f",
};
const KITTY_SEQUENCE = /^\x1b\[[\d;:]*[u~A-Z]$/;

/** Convert host keyboard reports to the legacy bytes expected by a PTY. */
function keyBytes(raw: string, applicationCursorKeys: boolean): string {
  const key = keyOf(raw);
  if (!key) return KITTY_SEQUENCE.test(raw) ? "" : raw;
  if (key.kind === "release") return "";
  const cursor = CURSOR_KEYS[key.id];
  if (cursor) return applicationCursorKeys ? `\x1bO${cursor}` : `\x1b[${cursor}`;
  const named = NAMED_KEYS[key.id];
  if (named) return named;
  const ctrl = /^ctrl\+([a-z])$/.exec(key.id);
  if (ctrl) return String.fromCharCode(ctrl[1].charCodeAt(0) - 96);
  const alt = /^alt\+(.)$/.exec(key.id);
  if (alt) return `\x1b${key.text ?? alt[1]}`;
  if (key.text) return key.text;
  return KITTY_SEQUENCE.test(raw) ? "" : raw;
}

function colorCodes(codes: number[], cell: BufferCell, foreground: boolean): void {
  const rgb = foreground ? cell.isFgRGB() : cell.isBgRGB();
  const palette = foreground ? cell.isFgPalette() : cell.isBgPalette();
  if (!rgb && !palette) return;
  const color = foreground ? cell.getFgColor() : cell.getBgColor();
  codes.push(foreground ? 38 : 48);
  if (rgb) codes.push(2, (color >> 16) & 255, (color >> 8) & 255, color & 255);
  else codes.push(5, color);
}

function cellStyle(cell: BufferCell, cursor: boolean): string {
  const codes: number[] = [];
  if (cell.isBold()) codes.push(1);
  if (cell.isDim()) codes.push(2);
  if (cell.isItalic()) codes.push(3);
  if (cell.isUnderline()) codes.push(4);
  if (Boolean(cell.isInverse()) !== cursor) codes.push(7);
  if (cell.isStrikethrough()) codes.push(9);
  if (cell.isOverline()) codes.push(53);
  colorCodes(codes, cell, true);
  colorCodes(codes, cell, false);
  return codes.length ? `\x1b[${codes.join(";")}m` : "";
}

/** Only text read from cells and generated SGR escapes may reach the host. */
function screenRows(terminal: Terminal, focused: boolean, cursorVisible: boolean): string[] {
  const buffer = terminal.buffer.active;
  const cell = buffer.getNullCell();
  const result: string[] = [];
  const cursorX = Math.min(buffer.cursorX, terminal.cols - 1);
  for (let row = 0; row < terminal.rows; row++) {
    const line = buffer.getLine(buffer.baseY + row);
    let out = "";
    let style: string | undefined;
    for (let column = 0; column < terminal.cols;) {
      const current = line?.getCell(column, cell);
      if (!current) { out += " "; column++; continue; }
      const width = Math.max(1, current.getWidth());
      const cursor = focused && cursorVisible && row === buffer.cursorY && cursorX >= column && cursorX < column + width;
      const nextStyle = cellStyle(current, cursor);
      if (nextStyle !== style) { out += RESET + nextStyle; style = nextStyle; }
      const chars = current.getChars().replace(/[\x00-\x1f\x7f-\x9f]/g, "");
      out += chars || " ";
      column += width;
    }
    result.push(out + RESET);
  }
  return result;
}

export function startShellPane(cwd: string, selected: string | undefined, cols: number, rows: number, redraw: () => void, onExit: (message?: string) => void): ShellPane {
  ({ cols, rows } = normalizePtyDimensions(cols, rows));
  const terminal = new Terminal({ cols, rows, scrollback: 0, allowProposedApi: true });
  const session = new PtySession();
  let disposed = false;
  let started = false;
  let pendingInput = "";
  let redrawTimer: ReturnType<typeof setTimeout> | undefined;
  let cursorVisible = true;
  let bracketedPaste = false;
  let state: "ground" | "escape" | "csi" | "string" | "string-escape" = "ground";
  let sequence = "";
  let stringKind = "";

  const finish = (message?: string) => {
    if (disposed) return;
    dispose();
    onExit(message);
  };
  const send = (bytes: string) => {
    if (!bytes || disposed) return;
    if (!started) {
      pendingInput += bytes;
      return;
    }
    try { session.write(bytes); } catch (error) { finish(`Shell input failed: ${error instanceof Error ? error.message : String(error)}`); }
  };
  terminal.onData(send);

  // Screen controls are parsed, not forwarded to the outer terminal. Bound
  // incomplete controls and scroll counts before they reach the VT parser.
  const parse = (chunk: string) => {
    let text = "";
    const flush = () => { if (text) { terminal.write(text); text = ""; } };
    const finishString = (terminator: string) => {
      if (stringKind === "]" && (sequence === "10;?" || sequence === "11;?")) {
        flush();
        const color = sequence.startsWith("10;") ? "ffff/ffff/ffff" : "0000/0000/0000";
        send(`\x1b]${sequence.slice(0, 2)};rgb:${color}${terminator}`);
      }
      state = "ground"; sequence = "";
    };
    for (const char of chunk) {
      if (state === "ground") {
        if (char === "\x1b") state = "escape";
        else text += char;
      } else if (state === "escape") {
        if (char === "[") { state = "csi"; sequence = ""; }
        else if (char === "]" || char === "P" || char === "_" || char === "^") { state = "string"; stringKind = char; sequence = ""; }
        else if (char === "\x1b") state = "escape";
        else { text += `\x1b${char}`; state = "ground"; }
      } else if (state === "csi") {
        if (char === "\x1b") { state = "escape"; sequence = ""; }
        else if (char >= "@" && char <= "~") {
          if ((char === "h" || char === "l") && sequence.startsWith("?")) {
            const modes = sequence.slice(1).split(";");
            if (modes.includes("25")) cursorVisible = char === "h";
            if (modes.includes("2004")) bracketedPaste = char === "h";
          }
          if (char === "n" && sequence === "5") { flush(); send("\x1b[0n"); }
          else if (char === "c" && (sequence === ">" || sequence === ">0")) { flush(); send("\x1b[>0;10;1c"); }
          else {
            // These commands repeat work once per count in the installed VT.
            const bounded = "ST".includes(char) && /^[0-9]+(?:[;:][0-9;:]*)?$/.test(sequence)
              ? sequence.replace(/^[0-9]+/, value => String(Math.min(Number(value), terminal.rows))) : sequence;
            text += `\x1b[${bounded}${char}`;
          }
          sequence = ""; state = "ground";
        } else if (sequence.length < 256) sequence += char;
        else { sequence = ""; state = "ground"; }
      } else if (state === "string") {
        if (char === "\x07") finishString("\x07");
        else if (char === "\x1b") state = "string-escape";
        else if (sequence.length < 64) sequence += char;
      } else if (char === "\\") finishString("\x1b\\");
      else { state = "string"; if (sequence.length < 64) sequence += `\x1b${char}`; }
    }
    flush();
  };

  const scheduleRedraw = () => {
    if (redrawTimer || disposed) return;
    redrawTimer = setTimeout(() => { redrawTimer = undefined; if (!disposed) redraw(); }, 16);
  };
  function dispose(): void {
    if (disposed) return;
    disposed = true;
    clearTimeout(redrawTimer);
    pendingInput = "";
    terminal.dispose();
    try { session.kill(); } catch { /* already exited or still starting */ }
  }

  const windows = process.platform === "win32";
  const shell = windows ? process.env.ComSpec || "cmd.exe" : process.env.SHELL || "/bin/sh";
  const env: Record<string, string> = { TERM: "xterm-256color" };
  if (selected !== undefined) env.VIEW_PATH = selected;
  // Native env is an overlay, so an absent selection needs a child-side unset.
  // Both launchers use a fixed argument vector, never an interpolated path.
  const application = selected === undefined ? (windows ? shell : "/usr/bin/env") : shell;
  const args = selected === undefined
    ? (windows ? ["/d", "/v:off", "/s", "/c", 'set "VIEW_PATH=" & cmd.exe'] : ["-u", "VIEW_PATH", shell, "-i"])
    : (windows ? [] : ["-i"]);
  try {
    const run = session.startArgv({ application, args, cwd, env, cols, rows }, (error, chunk) => {
      if (disposed) return;
      if (error) { finish(`Shell output failed: ${error.message}`); return; }
      parse(chunk);
      scheduleRedraw();
    }, (error) => {
      if (disposed) { try { session.kill(); } catch { /* startup already failed */ } return; }
      if (error) { finish(`Shell failed to start: ${error.message}`); return; }
      started = true;
      try { session.resize(cols, rows); } catch (error) { finish(`Shell resize failed: ${error instanceof Error ? error.message : String(error)}`); return; }
      const input = pendingInput; pendingInput = ""; send(input);
    });
    void run.then(result => finish(result.exitCode === 0 ? undefined : `Shell exited with code ${result.exitCode ?? "unknown"}`),
      error => finish(`Shell failed: ${error instanceof Error ? error.message : String(error)}`));
  } catch (error) {
    // Return the pane before notifying its owner even on synchronous failure.
    queueMicrotask(() => finish(`Shell failed to start: ${error instanceof Error ? error.message : String(error)}`));
  }

  return {
    write(raw) {
      if (raw.startsWith("\x1b[200~") && raw.endsWith("\x1b[201~")) {
        send(bracketedPaste ? raw : raw.slice(6, -6));
      } else send(keyBytes(raw, terminal.modes.applicationCursorKeysMode));
    },
    resize(nextCols, nextRows) {
      if (disposed) return;
      if (nextCols !== cols || nextRows !== rows) {
        ({ cols: nextCols, rows: nextRows } = normalizePtyDimensions(nextCols, nextRows));
      }
      if (nextCols === cols && nextRows === rows) return;
      cols = nextCols; rows = nextRows;
      terminal.resize(cols, rows);
      if (started) {
        try { session.resize(cols, rows); } catch (error) { finish(`Shell resize failed: ${error instanceof Error ? error.message : String(error)}`); }
      }
    },
    render(focused) { return screenRows(terminal, focused, cursorVisible); },
    dispose,
  };
}
