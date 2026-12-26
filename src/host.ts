/** Capability-driven inline images for the OMP terminal driver. */
import { randomInt } from "node:crypto";
import { encodeSixel } from "@oh-my-pi/pi-natives";
import { anchoredRows } from "@oh-my-pi/pi-tui/driver/images/anchor";
import { DEFAULT_CELL, fitImage } from "@oh-my-pi/pi-tui/driver/images/fit";
import { itermImage } from "@oh-my-pi/pi-tui/driver/images/iterm";
import { KITTY_MAX_ID, kittyDelete, kittyPlacementRows, kittyPlaceholderRows, kittyPlaceholdersFit, kittyPlaceholdersSupported, kittyTransmit, kittyVirtualPlace } from "@oh-my-pi/pi-tui/driver/images/kitty";
import { terminalCapabilities, truncateToWidth, writeTerminalSequence } from "./tui.ts";

export interface HostCapabilities {
  protocol: "kitty" | "iterm2" | "sixel" | null;
  cellWidth: number;
  cellHeight: number;
  details: string[];
}

export interface TerminalImage {
  readonly imageId: number | undefined;
  readonly columns: number;
  readonly rows: number;
  render(width: number): string[];
  invalidate(): void;
  dispose(): void;
}

const ownedIds = new Set<number>();

function allocateId(): number {
  let id: number;
  do { id = randomInt(1, KITTY_MAX_ID + 1); } while (ownedIds.has(id));
  ownedIds.add(id);
  return id;
}

function imagesDisabled(env: NodeJS.ProcessEnv): boolean {
  const value = env.PI_VIEW_IMAGES?.trim().toLowerCase();
  return value === "off" || value === "0" || value === "false";
}

function detectTerminalName(env: NodeJS.ProcessEnv): string {
  const program = env.TERM_PROGRAM?.toLowerCase() ?? "";
  const term = env.TERM?.toLowerCase() ?? "";
  if (env.KITTY_WINDOW_ID || program === "kitty") return "kitty";
  if (env.GHOSTTY_RESOURCES_DIR || program === "ghostty" || term.includes("ghostty")) return "ghostty";
  if (env.WEZTERM_PANE || program === "wezterm") return "wezterm";
  if (env.ITERM_SESSION_ID || program === "iterm.app") return "iterm2";
  if (env.ALACRITTY_WINDOW_ID || program === "alacritty") return "alacritty";
  if (env.VSCODE_PID || program === "vscode") return "vscode";
  if (program === "warpterminal" || env.WARP_SESSION_ID || env.WARP_TERMINAL_SESSION_UUID) return "warp";
  if (env.WT_SESSION) return "windows-terminal";
  if (program === "apple_terminal") return "terminal.app";
  if (env.TERMINAL_EMULATOR === "jetbrains-jediterm") return "jetbrains";
  return env.TERM || "unknown";
}

function detectMultiplexer(env: NodeJS.ProcessEnv): string {
  if (env.TMUX) return "tmux";
  if (env.STY) return "screen";
  if (env.ZELLIJ) return "zellij";
  return "none";
}

export function capabilities(env: NodeJS.ProcessEnv = process.env): HostCapabilities {
  const host = terminalCapabilities();
  const cell = host.cell ?? DEFAULT_CELL;
  const force = env.PI_FORCE_IMAGE_PROTOCOL?.trim().toLowerCase();
  const overrides = { kitty: "kitty", iterm: "iterm2", iterm2: "iterm2", sixel: "sixel", none: null, off: null, "0": null } as const;
  let protocol: HostCapabilities["protocol"] = host.images === "iterm" ? "iterm2" : host.images;
  if (force && Object.hasOwn(overrides, force)) protocol = overrides[force as keyof typeof overrides];
  if (imagesDisabled(env)) protocol = null;
  const details = [
    "host: oh-my-pi",
    `terminal: ${detectTerminalName(env)}`,
    `multiplexer: ${host.multiplexer ?? detectMultiplexer(env)}`,
    `ssh: ${env.SSH_CONNECTION || env.SSH_CLIENT || env.SSH_TTY ? "yes" : "no"}`,
    `cell: ${cell.w}x${cell.h}px`,
  ];
  if (force) details.push(`env: PI_FORCE_IMAGE_PROTOCOL=${force}`);
  details.push(imagesDisabled(env) ? `images: disabled (PI_VIEW_IMAGES=${env.PI_VIEW_IMAGES})` : `protocol: ${protocol ?? "none"}`);
  return { protocol, cellWidth: Math.max(1, cell.w), cellHeight: Math.max(1, cell.h), details };
}

/** Whether kitty images of this size are drawn as cells of text, which other text may share a row with. */
export function drawnAsCells(columns: number, rows: number): boolean {
  return kittyPlaceholdersFit(columns, rows) && kittyPlaceholdersSupported(detectTerminalName(process.env), process.env);
}

/** Create an image owning only its own terminal image id. PNGs come from the raster worker. */
export function createTerminalImage(png: Buffer, widthCells: number, heightCells: number, label: string): TerminalImage {
  const caps = capabilities();
  const host = terminalCapabilities();
  const maxColumns = Math.max(1, Math.floor(widthCells));
  const maxRows = Math.max(1, Math.floor(heightCells));
  // PNG's IHDR always stores its width and height at offsets 16 and 20.
  const validPng = png.length >= 24 && png.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])) && png.toString("ascii", 12, 16) === "IHDR";
  const widthPx = validPng ? png.readUInt32BE(16) : maxColumns * caps.cellWidth;
  const heightPx = validPng ? png.readUInt32BE(20) : maxRows * caps.cellHeight;
  const box = fitImage(widthPx, heightPx, { maxColumns, maxRows }, { w: caps.cellWidth, h: caps.cellHeight });
  const imageId = caps.protocol === "kitty" ? allocateId() : undefined;
  const base64 = png.toString("base64");
  const fallback = `[image/png] ${label.replace(/[\x00-\x1f\x7f]/gu, " ").replace(/\s+/gu, " ").trim()}`;
  const placeholders = imageId !== undefined && drawnAsCells(box.columns, box.rows);
  let transmitted = false;
  let disposed = false;
  let cached: string[] | undefined;
  return {
    imageId, columns: box.columns, rows: box.rows,
    render(width) {
      if (disposed) return [];
      if (!caps.protocol || width < box.columns) return [truncateToWidth(fallback, width, "")];
      if (cached) return cached;
      if (imageId !== undefined) {
        if (!transmitted) {
          writeTerminalSequence(kittyTransmit(base64, imageId, host.multiplexer));
          if (placeholders) writeTerminalSequence(kittyVirtualPlace({ id: imageId, placement: 1, columns: box.columns, rows: box.rows }, host.multiplexer));
          transmitted = true;
        }
        cached = placeholders
          ? kittyPlaceholderRows({ id: imageId, placement: 1, columns: box.columns, rows: box.rows })
          : kittyPlacementRows({ id: imageId, widthPx, heightPx }, box.columns, box.rows, 1, host.multiplexer);
      } else if (caps.protocol === "iterm2") {
        cached = anchoredRows(itermImage(base64, box.columns, box.rows, host.multiplexer), box.rows);
      } else {
        const bg = host.background;
        const background = bg ? ((bg.r & 255) << 16) | ((bg.g & 255) << 8) | (bg.b & 255) : host.dark ? 0 : 0xffffff;
        try { cached = anchoredRows(encodeSixel(png, box.widthPx, box.heightPx, background), box.rows); }
        catch { return [truncateToWidth(fallback, width, "")]; }
      }
      return cached;
    },
    invalidate() { cached = undefined; },
    dispose() {
      if (disposed) return;
      disposed = true; cached = undefined;
      if (imageId !== undefined) ownedIds.delete(imageId);
      if (imageId !== undefined && transmitted) {
        try { writeTerminalSequence(kittyDelete(imageId, host.multiplexer)); } catch { /* terminal already closed */ }
      }
    },
  };
}
