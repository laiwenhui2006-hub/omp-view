import { unwatchFile, watchFile } from "node:fs";

// Poll the path so rename replacements and retargeted symlinks stay visible.
export function watchPath(path: string, onChange: () => void): () => void {
  let timer: NodeJS.Timeout | undefined;
  const listener = () => {
    clearTimeout(timer);
    timer = setTimeout(onChange, 200);
  };
  watchFile(path, { interval: 250 }, listener);
  return () => {
    unwatchFile(path, listener);
    clearTimeout(timer);
  };
}
