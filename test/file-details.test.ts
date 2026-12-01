import assert from "node:assert/strict";
import { chmodSync, lstatSync, mkdirSync, mkdtempSync, rmSync, symlinkSync, truncateSync, writeFileSync } from "node:fs";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import * as path from "node:path";
import { spawnSync } from "node:child_process";
import { after, test } from "node:test";
import { readFileDetails } from "../src/file-details.ts";
import type { FileEntry } from "../src/paths.ts";

const root = mkdtempSync(path.join(tmpdir(), "view-details-"));
after(() => rmSync(root, { recursive: true, force: true }));

function entry(name: string, directory = false): FileEntry {
	return { name, path: path.join(root, name), directory };
}

function localDate(date: Date): string {
	return `${String(date.getFullYear()).padStart(4, "0")}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

test("regular files use binary size boundaries and local creation date", async () => {
	const sizes: Array<[number, string]> = [
		[0, "0B"], [1023, "1023B"], [1024, "1.0KB"], [1024 * 1024 - 1, "1024.0KB"],
		[1024 * 1024, "1.0MB"], [1024 ** 3 - 1, "1024.0MB"], [1024 ** 3, "1.0GB"],
	];
	const file = entry("sparse.txt");
	writeFileSync(file.path, "");
	for (const [bytes, expected] of sizes) {
		truncateSync(file.path, bytes);
		const details = await readFileDetails(file);
		const stats = lstatSync(file.path);
		assert.equal(details.type, "TXT");
		assert.equal(details.size, expected);
		assert.equal(details.created, Number.isFinite(stats.birthtimeMs) && stats.birthtimeMs !== 0 && Number.isFinite(stats.birthtime.getTime()) ? localDate(stats.birthtime) : "—");
	}
});

test("POSIX mode includes special bits; Windows does not claim ACL permissions", async () => {
	const file = entry("mode");
	writeFileSync(file.path, "x");
	if (process.platform === "win32") {
		assert.equal((await readFileDetails(file)).permissions, "—");
		return;
	}
	for (const [mode, expected] of [[0o754, "rwxr-xr--"], [0o7644, "rwSr-Sr-T"], [0o7777, "rwsrwsrwt"]] as const) {
		chmodSync(file.path, mode);
		assert.equal((await readFileDetails(file)).permissions, expected);
	}
});

test("directories, symbolic links, and dangling links use their own metadata", async t => {
	const dir = entry("folder", true);
	mkdirSync(dir.path);
	const details = await readFileDetails(dir);
	assert.equal(details.type, "Dir");
	assert.equal(details.size, "—");

	const link = entry("link.txt", true);
	const dangling = entry("dangling.txt");
	try {
		symlinkSync(dir.path, link.path, process.platform === "win32" ? "junction" : "dir");
		symlinkSync(path.join(root, "missing"), dangling.path, "file");
	} catch (error) {
		if (process.platform === "win32" && error instanceof Error && "code" in error && (error.code === "EPERM" || error.code === "EACCES")) {
			t.skip("Creating symlinks requires Windows privileges");
			return;
		}
		throw error;
	}
	for (const item of [link, dangling]) {
		const info = await readFileDetails(item);
		assert.equal(info.type, "Link");
		assert.equal(info.size, "—");
	}
});

test("special files are not treated as regular files", { skip: process.platform === "win32" }, async t => {
	const device = await readFileDetails({ name: "null", path: "/dev/null", directory: false });
	assert.equal(device.type, "Char");
	assert.equal(device.size, "—");

	const fifo = entry("pipe");
	const made = spawnSync("mkfifo", [fifo.path]);
	if (made.error && "code" in made.error && made.error.code === "ENOENT") {
		t.diagnostic("mkfifo unavailable; FIFO fixture omitted");
	} else {
		assert.equal(made.status, 0, made.stderr?.toString());
		const info = await readFileDetails(fifo);
		assert.equal(info.type, "FIFO");
		assert.equal(info.size, "—");
	}

	const socket = entry("socket");
	const server = createServer();
	const listening = Promise.withResolvers<void>();
	server.once("error", listening.reject);
	server.listen(socket.path, listening.resolve);
	await listening.promise;
	try {
		const info = await readFileDetails(socket);
		assert.equal(info.type, "Socket");
		assert.equal(info.size, "—");
	} finally {
		const closed = Promise.withResolvers<void>();
		server.close(error => error ? closed.reject(error) : closed.resolve());
		await closed.promise;
	}
});

test("unsafe extensions and disappeared entries retain a safe useful type", async () => {
	for (const name of ["plain", ".profile", "unsafe.💥", ...(process.platform === "win32" ? [] : ["unsafe.\u001b[31m", "unsafe.line\nbreak"])]) {
		const file = entry(name);
		writeFileSync(file.path, "x");
		assert.equal((await readFileDetails(file)).type, "File");
	}
	assert.deepEqual(await readFileDetails(entry("removed.md")), {
		type: "MD", permissions: "—", size: "—", created: "—",
	});
	assert.deepEqual(await readFileDetails(entry("removed-dir", true)), {
		type: "Dir", permissions: "—", size: "—", created: "—",
	});
});
