import { constants } from "node:fs";
import { open } from "node:fs/promises";
import { dirname, extname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { execFile, type ExecFileException } from "node:child_process";
import { stripVTControlCharacters } from "node:util";
import { renderPdfPage } from "@oh-my-pi/pi-natives";
import { marked, type Token } from "marked";
import { decodeImage } from "./image-client.ts";
import { parseMarkdownPie, type MarkdownPie } from "./markdown-pie.ts";
export { renderRaster } from "./image-client.ts";

export interface ImageSource { data: Buffer; width: number; height: number; label: string }
export type DocumentBlock = { kind: "text"; text: string } | { kind: "image"; target: string; alt: string } | { kind: "pie"; source: string; pie?: MarkdownPie };
interface Truncation { bytesRead: number; totalBytes: number }
export type PreviewDocument =
  | { kind: "text" | "markdown"; path: string; source: string; language?: string; blocks: DocumentBlock[]; truncated?: Truncation }
  | { kind: "binary"; path: string; bytes: Buffer; truncated?: Truncation }
  | { kind: "image"; path: string; image: ImageSource }
  | { kind: "pdf"; path: string; pages: number };
export interface RasterOptions {
  widthPx: number; heightPx: number; zoom: number; panX: number; panY: number;
  actualSize?: boolean; withoutEnlargement?: boolean; cropTopPx?: number; cropHeightPx?: number;
}
export const TEXT_LIMIT = 2 * 1024 * 1024;
const IMAGE_LIMIT = 32 * 1024 * 1024;
const PDF_LIMIT = 128 * 1024 * 1024;
const REFERENCE_BUDGET = 1024 * 1024;
const imageExtensions: Record<string, true> = { ".png": true, ".jpg": true, ".jpeg": true, ".gif": true, ".webp": true, ".svg": true };

export function isImagePath(path: string): boolean {
  return Object.hasOwn(imageExtensions, extname(path).toLowerCase());
}

function stripTerminalEscapes(text: string): string {
  return stripVTControlCharacters(text.replace(/\x1b[P_^][\s\S]*?(?:\x1b\\|$)/g, ""));
}

export function safeText(text: string): string {
  return stripTerminalEscapes(text).replace(/\r\n?/g, "\n").replace(/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f-\x9f]/g, "");
}

export async function boundedRead(path: string, limit: number, signal?: AbortSignal): Promise<Buffer> {
  return (await readWindow(path, limit, false, signal)).bytes;
}

async function readWindow(path: string, limit: number, partial: boolean, signal?: AbortSignal) {
  signal?.throwIfAborted();
  const file = await open(path, constants.O_RDONLY | constants.O_NONBLOCK);
  try {
    const stat = await file.stat();
    if (!stat.isFile()) throw new Error("Only regular files can be previewed");
    if (!partial && stat.size > limit) throw new Error(`File exceeds the ${Math.round(limit / 1024 / 1024)} MiB preview limit`);
    const truncated = stat.size > limit ? { bytesRead: limit, totalBytes: stat.size } : undefined;
    const buffer = Buffer.alloc(truncated ? limit : stat.size + 1);
    let length = 0;
    while (length < buffer.length) {
      signal?.throwIfAborted();
      const { bytesRead } = await file.read(buffer, length, buffer.length - length, null);
      if (!bytesRead) break;
      length += bytesRead;
    }
    if (length !== Math.min(stat.size, limit)) throw new Error("File changed while reading; reload the preview");
    return { bytes: buffer.subarray(0, length), truncated };
  } finally { await file.close(); }
}

// Walk token ranges, not a source regex: image-looking examples in code stay code.
export function markdownBlocks(source: string): DocumentBlock[] {
  const blocks: DocumentBlock[] = [];
  const fragments: { block: Extract<DocumentBlock, { kind: "text" }>; from: number; to: number }[] = [];
  const pending: Extract<DocumentBlock, { kind: "image" }>[] = [];
  let from = 0, copied = 0, text = "";
  // The first `lines` lines of `text` are a list item whose new number is `by` digits longer.
  let widened: { by: number; lines: number } | undefined;
  function flush(to: number): void {
    text += source.slice(copied, to);
    if (widened) {
      const { by, lines } = widened;
      text = text.split("\n").map((line, index) => index && index < lines && line.trim() ? " ".repeat(by) + line : line).join("\n");
      widened = undefined;
    }
    if (text.trim()) {
      const block: DocumentBlock = { kind: "text", text };
      blocks.push(block);
      fragments.push({ block, from, to });
    }
    for (const image of pending) blocks.push(image);
    pending.length = 0;
    from = copied = to;
    text = "";
  }
  const usages: { start: number; href: string; title: string | null }[] = [];
  // Marked removes quote/list prefixes from child raw text. Match in the same
  // normalized coordinate space, then translate image spans back to the file.
  const prefix = /^[ \t]*(?:(?:>[ \t]?|(?:[-+*]|\d+[.)])[ \t]+)[ \t]*)*/gm;
  const positions: number[] = [];
  let normalized = "";
  for (const match of source.matchAll(/[^\n]*\n|[^\n]+$/g)) {
    const line = match[0];
    const stripped = line.replace(prefix, "");
    const removed = line.length - stripped.length;
    normalized += stripped;
    for (let i = removed; i < line.length; i++) positions.push(match.index + i);
  }
  function recordImage(at: number, stop: number, target: string, alt: string, standalone = false): void {
    text += source.slice(copied, positions[at]);
    copied = positions[stop - 1] + 1;
    let label = safeText(alt).trim();
    // Many references may share one long destination, so only a short one names the image.
    if (!label && target.length <= 2048 && !/^data:/i.test(target)) label = safeText(target.split(/[?#]/, 1)[0].split(/[\\/]/).pop() ?? "").trim();
    label = label.replace(/\s+/g, " ") || "image";
    pending.push({ kind: "image", target, alt: label });
    if (!standalone) text += `▣ ${label.replace(/[\\`*_[\]{}()<>|~!&:@$=]|(?<=www)\./gi, "\\$&")}`;
  }
  function recordUsage(at: number, href: string, title?: string | null): void {
    usages.push({ start: positions[at], href, title: title ?? null });
  }
  // Only the outer list is split into items. Nested lists belong to their parent item.
  function visit(tokens: Token[], start: number, end: number, group?: "root" | number | false): void {
    let cursor = start;
    const region = normalized.slice(start, end);
    for (const [index, token] of tokens.entries()) {
      const raw = token.raw?.replace(prefix, "");
      if (!raw) continue;
      const at = start + region.indexOf(raw, cursor - start);
      if (at < cursor) continue;
      const stop = at + raw.length;
      cursor = stop;
      if (token.type === "image") {
        recordImage(at, stop, token.href, token.text);
        continue;
      }
      if (group === "root" && token.type === "paragraph") {
        const image = token.tokens?.find((child: Token) => child.type === "image");
        if (image?.type === "image" && token.raw.trim() === image.raw) {
          recordImage(at, stop, image.href, image.text, true);
          flush(copied);
          continue;
        }
      }
      else if (token.type === "code" && token.lang?.trim() === "mermaid" && /^(?:\s|%%[^\n]*(?:\n|$))*pie(?:\s|$)/.test(token.text)) {
        const fence = /^ {0,3}(`{3,}|~{3,})[^\n]*\n[\s\S]*\n {0,3}(`{3,}|~{3,})[ \t]*(?:\n|$)/.exec(raw);
        if (fence && fence[1][0] === fence[2][0] && fence[2].length >= fence[1].length) {
          const begin = positions[at], to = positions[stop - 1] + 1;
          flush(begin);
          blocks.push({ kind: "pie", source: source.slice(begin, to), pie: parseMarkdownPie(token.text) });
          from = copied = to;
        }
      }
      else if (token.type === "link" && raw.startsWith("[") && raw.endsWith("]")) recordUsage(at, token.href, token.title);
      if (token.type !== "code" && token.type !== "codespan" && token.type !== "html") {
        if ("tokens" in token && Array.isArray(token.tokens)) visit(token.tokens, at, stop);
        if (token.type === "list") visit(token.items, at, stop, group === "root" ? token.start : undefined);
        if (token.type === "table") mapCells([...token.header, ...token.rows.flat()], at, stop);
      }
      if (group !== undefined && pending.length) {
        flush(positions[stop - 1] + 1);
        // A new Markdown fragment restarts numbering, even for repeated "1." markers.
        if (typeof group === "number" && index + 1 < tokens.length) {
          const { raw: item } = tokens[index + 1];
          const marker = /^([ \t]*)(\d+)(?=[.)])/.exec(item);
          if (marker) {
            const number = String(group + index + 1);
            text = marker[1] + number;
            copied += marker[0].length;
            const by = number.length - marker[2].length;
            if (by > 0) widened = { by, lines: item.trimEnd().split("\n").length };
          }
        }
      }
    }
  }
  // Table cells arrive pipe-unescaped (marked keeps \\ and turns \| into |,
  // splitting rows on pipes with an even backslash run): rebuild that exact
  // unescaped text with an offset map and locate cell raws there, so mapping
  // stays linear and cells can never match at a later duplicate occurrence.
  function mapCells(cells: { text: string; tokens?: Token[] }[], at: number, stop: number): void {
    const tableRaw = normalized.slice(at, stop);
    let plain = "";
    const map: number[] = [];
    let slashes = 0;
    for (let i = 0; i < tableRaw.length;) {
      map.push(i);
      const ch = tableRaw[i];
      if (ch === "\\" && tableRaw[i + 1] === "|" && slashes % 2 === 0) { plain += "|"; slashes = 0; i += 2; continue; }
      plain += ch;
      slashes = ch === "\\" ? slashes + 1 : 0;
      i += 1;
    }
    map.push(tableRaw.length);
    let cellCursor = 0;
    for (const cell of cells) {
      const cellAt = plain.indexOf(cell.text, cellCursor);
      if (cellAt < 0) continue;
      const cellEnd = cellAt + cell.text.length;
      cellCursor = cellEnd;
      visitCell(cell.tokens ?? [], plain, at, map, cellAt, cellEnd);
    }
  }
  function visitCell(tokens: Token[], plain: string, base: number, map: number[], start: number, end: number): void {
    let cursor = start;
    for (const token of tokens) {
      const raw = token.raw;
      if (!raw) continue;
      const at = plain.indexOf(raw, cursor);
      if (at < cursor || at + raw.length > end) continue;
      const stop = at + raw.length;
      cursor = stop;
      if (token.type === "image") {
        recordImage(base + map[at], base + map[stop], token.href, token.text);
        continue;
      }
      else if (token.type === "link" && raw.startsWith("[") && raw.endsWith("]")) recordUsage(base + map[at], token.href, token.title);
      if (token.type !== "code" && token.type !== "codespan" && token.type !== "html") {
        if ("tokens" in token && Array.isArray(token.tokens)) visitCell(token.tokens, plain, base, map, at, stop);
      }
    }
  }
  const tokens = marked.lexer(source);
  visit(tokens, 0, normalized.length, "root");
  flush(source.length);
  // Marked already resolved every reference, so keep only the definitions
  // whose (href, title) each fragment actually links to rather than copying
  // the whole table into every fragment. Documents above the budget are
  // rejected outright instead of silently dropping reference links.
  const definitions = new Map<string, string[]>();
  for (const [name, link] of Object.entries(tokens.links)) {
    const key = `${link.href}\u0000${link.title ?? ""}`;
    const line = `[${name}]: <${link.href.replace(/>/g, "%3E")}>${link.title ? ` ${JSON.stringify(link.title)}` : ""}`;
    const group = definitions.get(key);
    if (group) group.push(line); else definitions.set(key, [line]);
  }
  let usageCursor = 0;
  let budget = REFERENCE_BUDGET;
  for (const { block, from, to } of fragments) {
    const used = new Set<string>();
    while (usageCursor < usages.length && usages[usageCursor].start < to) {
      const usage = usages[usageCursor++];
      if (usage.start >= from) used.add(`${usage.href}\u0000${usage.title ?? ""}`);
    }
    if (!used.size) continue;
    const lines: string[] = [];
    for (const key of used) {
      for (const line of definitions.get(key) ?? []) {
        if (line.length > budget) throw new Error(`Markdown reference definitions exceed the ${Math.round(REFERENCE_BUDGET / 1024 / 1024)} MiB expansion budget`);
        budget -= line.length;
        lines.push(line);
      }
    }
    block.text += `\n\n${lines.join("\n")}\n`;
  }
  return blocks;
}

export async function loadDocument(path: string, signal?: AbortSignal): Promise<PreviewDocument> {
  if (isImagePath(path)) return { kind: "image", path, image: await loadImage(pathToFileURL(path).href, dirname(path), false, signal) };
  const extension = extname(path).toLowerCase();
  if (extension === ".pdf") {
    const { pageCount } = await renderPage(path, 1, 16, signal);
    return { kind: "pdf", path, pages: pageCount };
  }
  const { bytes, truncated } = await readWindow(path, TEXT_LIMIT, true, signal);
  if (bytes.includes(0)) return { kind: "binary", path, bytes, truncated };
  let decoded: string;
  // Streaming leaves a partial final code point buffered, but rejects malformed UTF-8.
  try { decoded = new TextDecoder("utf-8", { fatal: true }).decode(bytes, { stream: !!truncated }); }
  catch { return { kind: "binary", path, bytes, truncated }; }
  const plain = stripTerminalEscapes(decoded);
  if (/[\x01-\x08\x0e-\x1f\x7f-\x9f]/.test(plain)) return { kind: "binary", path, bytes, truncated };
  let source = plain.replace(/\r\n?/g, "\n").replace(/[\x0b\x0c]/g, "");
  if (truncated) {
    const newline = source.lastIndexOf("\n");
    if (newline >= 0) source = source.slice(0, newline + 1);
  }
  const markdown = [".md", ".markdown", ".mdown", ".mkd"].includes(extension);
  return { kind: markdown ? "markdown" : "text", path, source, truncated, language: extension.slice(1),
    blocks: markdown ? markdownBlocks(source) : [{ kind: "text", text: source }] };
}

async function remoteImage(url: string, signal?: AbortSignal): Promise<Buffer> {
  const parsed = new URL(url);
  if (!["http:", "https:"].includes(parsed.protocol) || parsed.username || parsed.password) throw new Error("Unsupported image URL");
  const abort = AbortSignal.any([AbortSignal.timeout(10_000), ...(signal ? [signal] : [])]);
  const response = await fetch(parsed, { signal: abort, credentials: "omit" });
  if (!response.ok || !response.body) throw new Error(`Image download failed: HTTP ${response.status}`);
  const reader = response.body.getReader();
  const chunks: Buffer[] = [];
  let size = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > IMAGE_LIMIT) throw new Error("Remote image exceeds the 32 MiB limit");
      chunks.push(Buffer.from(value));
    }
  } finally { await reader.cancel().catch(() => {}); }
  return Buffer.concat(chunks);
}


export async function loadImage(target: string, baseDir: string, allowRemote: boolean, signal?: AbortSignal, retain = false): Promise<ImageSource> {
  let bytes: Buffer;
  if (/^https?:\/\//i.test(target)) {
    if (!allowRemote) throw new Error("Remote image not fetched; press f to allow remote images for this preview");
    bytes = await remoteImage(target, signal);
  } else if (/^data:/i.test(target)) {
    const match = /^data:image\/(?:png|jpeg|gif|webp|svg\+xml);base64,([A-Za-z0-9+/=\s]+)$/i.exec(target);
    if (!match || target.length > IMAGE_LIMIT * 1.4) throw new Error("Unsupported or oversized embedded image");
    bytes = Buffer.from(match[1], "base64");
  } else {
    if (/^[a-z][a-z\d+.-]*:/i.test(target) && !target.startsWith("file:") && !/^[a-z]:[\\/]/i.test(target)) throw new Error("Unsupported image scheme");
    let path = target.startsWith("file:") ? fileURLToPath(target) : target;
    if (!target.startsWith("file:")) {
      // Markdown destinations are URLs: a ?query/#fragment suffix addresses
      // the same file, and percent escapes decode to literal file names.
      const suffix = path.search(/[?#]/);
      if (suffix >= 0) path = path.slice(0, suffix);
      try { path = decodeURIComponent(path); } catch {}
    }
    bytes = await boundedRead(resolve(baseDir, path), IMAGE_LIMIT, signal);
  }
  return decodeImage(bytes, target.startsWith("data:") ? "embedded image" : target, signal, retain);
}


function run(command: string, args: string[], signal?: AbortSignal): Promise<string> {
  const { promise, resolve: resolveResult, reject } = Promise.withResolvers<string>();
  let failure: ExecFileException | null = null;
  let output = "";
  const child = execFile(command, args, {
    signal, timeout: 20_000, killSignal: "SIGKILL", maxBuffer: TEXT_LIMIT, encoding: "utf8", windowsHide: true,
  }, (error, stdout) => { failure = error; output = stdout; });
  // An AbortSignal invokes execFile's callback before the process has exited.
  // Wait for close before callers start another process.
  child.once("close", () => {
    if (failure?.code === "ENOENT") {
      const poppler = command === "pdftotext";
      reject(new Error(`${command} is missing${poppler ? ". Install Poppler (brew install poppler / apt install poppler-utils)." : ""}`));
    }
    else if (failure) reject(new Error(safeText(failure.message)));
    else resolveResult(output);
  });
  return promise;
}

async function checkPdf(path: string, signal?: AbortSignal): Promise<void> {
  signal?.throwIfAborted();
  const file = await open(path, constants.O_RDONLY | constants.O_NONBLOCK);
  try {
    const stat = await file.stat();
    if (!stat.isFile() || stat.size > PDF_LIMIT) throw new Error("PDF must be a regular file no larger than 128 MiB");
    const signature = Buffer.alloc(5);
    await file.read(signature, 0, 5, 0);
    if (signature.toString() !== "%PDF-") throw new Error("Invalid PDF signature");
  } finally { await file.close(); }
}

// A native render cannot be cancelled and reads the whole file: run one at a
// time, and let requests abandoned while waiting never start.
let rendering: Promise<unknown> = Promise.resolve();

async function renderPage(path: string, page: number, longSide: number, signal?: AbortSignal) {
  await checkPdf(path, signal);
  signal?.throwIfAborted();
  const { promise, reject } = Promise.withResolvers<never>();
  let abandoned = false;
  const stop = (reason: unknown): void => { abandoned = true; reject(reason); };
  const abort = (): void => stop(signal?.reason);
  signal?.addEventListener("abort", abort, { once: true });
  const timer = setTimeout(() => stop(new Error("PDF render timed out after 20 seconds")), 20_000);
  const render = rendering.then(() => abandoned ? promise : renderPdfPage(path, page, longSide));
  rendering = render.catch(() => {});
  try {
    return await Promise.race([render, promise]);
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code === "ERR_PDF_LOAD") {
      throw new Error("Cannot load encrypted or invalid PDF", { cause: error });
    }
    throw error;
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener("abort", abort);
  }
}

export async function loadPdfPage(path: string, page: number, signal?: AbortSignal): Promise<ImageSource> {
  if (!Number.isSafeInteger(page) || page < 1) throw new Error("Invalid PDF page number");
  const { png, width, height } = await renderPage(path, page, 2400, signal);
  return { data: Buffer.from(png.buffer, png.byteOffset, png.byteLength), width, height, label: `${path} · page ${page}` };
}

export async function pdfText(path: string, signal?: AbortSignal): Promise<string> {
  await checkPdf(path, signal);
  return safeText(await run("pdftotext", ["-layout", path, "-"], signal));
}

export async function mediaDiagnostics(): Promise<string[]> {
  const node = process.env.PI_VIEW_NODE || (process.versions.bun ? "node" : process.execPath);
  return Promise.all([["pdftotext"], [node, "Node image worker"]].map(async ([command, label]) => {
    try {
      await run(command, label ? ["--version"] : ["-v"]);
      return `${label ?? command}: available`;
    } catch (error) { return `${label ?? command}: ${safeText((error as Error).message)}`; }
  }));
}
