import { lstat } from "node:fs/promises";
import type { Stats } from "node:fs";
import { extname } from "node:path";
import { formatBytes } from "@oh-my-pi/pi-utils/format";
import type { FileEntry } from "./paths.ts";

export interface FileDetails {
	type: string;
	permissions: string;
	size: string;
	created: string;
}

const unavailable = "—";

function fileType(name: string): string {
	const extension = extname(name).slice(1);
	// Extensions are printed in the terminal: never pass control sequences or
	// other untrusted filename characters through this metadata column.
	return /^[a-zA-Z0-9]+$/.test(extension) ? extension.toUpperCase() : "File";
}

function typeFromStats(stats: Stats, name: string): string {
	if (stats.isSymbolicLink()) return "Link";
	if (stats.isDirectory()) return "Dir";
	if (stats.isFile()) return fileType(name);
	if (stats.isBlockDevice()) return "Block";
	if (stats.isCharacterDevice()) return "Char";
	if (stats.isFIFO()) return "FIFO";
	if (stats.isSocket()) return "Socket";
	return "Other";
}

function permissions(mode: number): string {
	const bits = [0o400, 0o200, 0o100, 0o040, 0o020, 0o010, 0o004, 0o002, 0o001];
	const chars = ["r", "w", "x", "r", "w", "x", "r", "w", "x"];
	const result = bits.map((bit, index) => mode & bit ? chars[index] : "-");
	for (const [index, special] of [[2, 0o4000], [5, 0o2000], [8, 0o1000]]) {
		if (mode & special) {
			const marker = index === 8 ? "t" : "s";
			result[index] = mode & bits[index] ? marker : marker.toUpperCase();
		}
	}
	return result.join("");
}

function createdDate(stats: Stats): string {
	if (!Number.isFinite(stats.birthtimeMs) || stats.birthtimeMs === 0) return unavailable;
	const date = stats.birthtime;
	if (!Number.isFinite(date.getTime())) return unavailable;
	return `${String(date.getFullYear()).padStart(4, "0")}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

/** Read metadata for the entry itself, without following links or reading content. */
export async function readFileDetails(entry: FileEntry): Promise<FileDetails> {
	let stats: Stats;
	try {
		stats = await lstat(entry.path);
	} catch (error) {
		// Directory listing information remains useful if the entry disappeared
		// or can no longer be inspected. Unexpected programming errors propagate.
		if (!(error instanceof Error) || !("code" in error)) throw error;
		return { type: entry.directory ? "Dir" : fileType(entry.name), permissions: unavailable, size: unavailable, created: unavailable };
	}
	return {
		type: typeFromStats(stats, entry.name),
		permissions: process.platform === "win32" ? unavailable : permissions(stats.mode),
		size: stats.isFile() ? formatBytes(stats.size) : unavailable,
		created: createdDate(stats),
	};
}
