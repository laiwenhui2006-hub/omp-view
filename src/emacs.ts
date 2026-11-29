import { spawn } from "node:child_process";

/**
 * Run terminal Emacs (`emacs -nw`) on `path` in the foreground and resolve once it
 * exits: `undefined` after a clean exit, otherwise a message for the preview's status
 * line. The caller hands over the terminal first (`ui.suspend`); Emacs inherits it and
 * loads the user's init file.
 */
export function runEmacs(path: string, command = "emacs"): Promise<string | undefined> {
  const { promise, resolve } = Promise.withResolvers<string | undefined>();
  const child = spawn(command, ["-nw", path], { stdio: "inherit" });
  child.once("error", error => resolve((error as NodeJS.ErrnoException).code === "ENOENT"
    ? "Emacs not found on PATH — install it (e.g. brew install emacs), then press e again"
    : `Emacs failed to start: ${error.message}`));
  child.once("exit", (code, signal) => resolve(code === 0 ? undefined : `Emacs exited with ${signal ?? `code ${code}`}`));
  return promise;
}
