import type { ExtensionAPI, ExtensionContext, ExtensionOverlayHandle } from "@oh-my-pi/pi-coding-agent";
import { isKeyRelease, isViewChord, matchesKey } from "./tui.ts";
import { completePath, resolvePath, resolveTarget, type PathTarget } from "./paths.ts";
import { safeText } from "./documents.ts";
import { PreviewViewer } from "./viewer.ts";
import { QuickOpen } from "./quick-open.ts";
import { recentFiles } from "./recents.ts";
import { stopImageWorker } from "./image-client.ts";
import { showMindmap } from "./mindmap/view.ts";

export default function piView(pi: ExtensionAPI): void {
  const configured = process.env.PI_VIEW_SHORTCUT?.trim().toLowerCase() || (process.platform === "win32" ? "ctrl+p" : "super+p");
  const plusKey = configured === "+" || configured.endsWith("++");
  const modifiers = (plusKey ? configured.slice(0, -2) : configured).split("+");
  const key = plusKey ? "+" : modifiers.pop()!;
  if (plusKey && configured === "+") modifiers.length = 0;
  const namedKeys: Record<string, string> = { pageup: "pageUp", pagedown: "pageDown" };
  const order = ["ctrl", "alt", "shift", "super"];
  const validKey = /^[\x21-\x7e]$/.test(key) || /^(escape|enter|tab|space|backspace|delete|insert|clear|home|end|pageup|pagedown|up|down|left|right|f(?:[1-9]|[12]\d|3[0-5]))$/.test(key);
  if (modifiers.some((modifier, index) => !order.includes(modifier) || modifiers.indexOf(modifier) !== index) || !validKey) {
    throw new Error(`Invalid PI_VIEW_SHORTCUT "${safeText(configured)}"; use a key such as ctrl+alt+p.`);
  }
  modifiers.sort((a, b) => order.indexOf(a) - order.indexOf(b));
  const shortcut = [...modifiers, namedKeys[key] ?? key].join("+");
  let cwd = process.cwd();
  let quickPending = false;
  let providerInstalled = false;
  // Bumped on every session boundary; picks and requests spanning a boundary
  // across the awaited ctx.ui.custom are dropped instead of leaking late UI.
  let lifetime = 0;
  let detachShortcut: (() => void) | undefined;
  let closePreview: ((force?: boolean) => boolean) | undefined;
  let closeQuick: (() => void) | undefined;
  let activeViewer: PreviewViewer | undefined;
  let closeMindmap: (() => void) | undefined;

  async function openMindmap(ctx: ExtensionContext, path: string): Promise<void> {
    if (closeMindmap) return;
    try { await showMindmap(ctx, path, close => { closeMindmap = close; }); }
    catch (error) { ctx.ui.notify(safeText((error as Error).message), "error"); }
  }

  const completions = (args: string): { value: string; label: string }[] | null => args.startsWith("--")
    ? ["--help", "--diagnostics"].filter(value => value.startsWith(args)).map(value => ({ value, label: value }))
    : completePath(args, cwd);

  // The viewer only reports successful regular-file opens (including
  // directory-browser picks); recording stays best-effort and must never
  // break the preview. An await-based preflight here would reopen the
  // overlapping-start window.
  const recordOpen = (path: string): void => {
    try { pi.appendEntry("pi-view-open", { path }); } catch {}
  };

  async function showPreview(ctx: ExtensionContext, { path, line }: PathTarget, initial?: "help" | "diagnostics"): Promise<void> {
    if (closePreview && !closePreview()) {
      ctx.ui.notify("Exit the foreground program before opening another preview", "warning");
      return;
    }
    let viewer: PreviewViewer | undefined;
    let handle: ExtensionOverlayHandle | undefined;
    let localClose: ((force?: boolean) => boolean) | undefined;
    try {
      await ctx.ui.custom<void>((tui, theme, _keys, done) => {
        let ended = false;
        localClose = (force = false): boolean => {
          if (ended) return true;
          if (!force && viewer && !viewer.requestClose()) return false;
          ended = true; viewer?.dispose();
          if (closePreview === localClose) closePreview = undefined;
          handle?.close(); done();
          return true;
        };
        viewer = new PreviewViewer(tui, theme, localClose, path, {
          initial, line, cwd: ctx.cwd, onOpen: recordOpen,
          isFocused: () => handle?.isFocused() ?? true,
          onMindmap: file => void openMindmap(ctx, file),
          onInsert: ctx.ui.supportsEditor ? text => ctx.ui.pasteToEditor(text) : undefined,
        });
        closePreview = localClose;
        activeViewer = viewer;
        return viewer;
      }, {
        overlay: true,
        fullscreen: true,
        onHandle: received => { handle = received; },
      });
    } finally {
      viewer?.dispose();
      if (closePreview === localClose) closePreview = undefined;
      if (activeViewer === viewer) activeViewer = undefined;
    }
  }

  async function showQuick(ctx: ExtensionContext): Promise<void> {
    if (quickPending || !ctx.hasUI) return;
    quickPending = true;
    const requested = lifetime;
    let quick: QuickOpen | undefined;
    let handle: ExtensionOverlayHandle | undefined;
    let picked: PathTarget | undefined;
    try {
      picked = await ctx.ui.custom<PathTarget | undefined>((tui, theme, _keys, done) => {
        let ended = false;
        const finish = (target?: PathTarget) => {
          if (ended) return;
          ended = true; quick?.dispose(); closeQuick = undefined;
          handle?.close(); done(target);
        };
        closeQuick = () => finish();
        quick = new QuickOpen(tui, theme, ctx.cwd, recentFiles(ctx.sessionManager.getBranch(), ctx.cwd), finish);
        return quick;
      }, {
        overlay: true,
        onHandle: received => { handle = received; },
      });
    } finally { quick?.dispose(); closeQuick = undefined; quickPending = false; }
    if (picked && lifetime !== requested) picked = undefined;
    if (picked) await showPreview(ctx, picked);
  }

  function bindSessionUi(ctx: ExtensionContext): void {
    lifetime++;
    cwd = ctx.cwd;
    // A new session must not inherit the previous session's overlays.
    closePreview?.(true);
    closeQuick?.();
    closeMindmap?.();
    if (!ctx.hasUI) return;
    // One global hook covers the editor and overlays. Editor-only shortcut
    // registration is redundant and rejects reserved chords such as Ctrl+P.
    detachShortcut = ctx.ui.onTerminalInput(data => {
      if (activeViewer?.focused && activeViewer.handleShellInput(data)) return { consume: true };
      if (!matchesKey(data, shortcut)) return;
      // Don't steal input from a foreground program or override viewer navigation.
      if (activeViewer?.terminalBusy || ((activeViewer || closeQuick || closeMindmap) && isViewChord(shortcut))) return;
      if (!isKeyRelease(data)) void showQuick(ctx).catch(error => ctx.ui.notify(safeText((error as Error).message), "error"));
      return { consume: true };
    });
    // Keep argument completion on the host's stacked provider.
    if (!providerInstalled && typeof ctx.ui.addAutocompleteProvider === "function") {
      providerInstalled = true;
      ctx.ui.addAutocompleteProvider(current => ({
        async getSuggestions(lines, row, col, signal, onPartial) {
          const match = /^\/(?:view|v) (.*)$/.exec((lines[row] ?? "").slice(0, col));
          if (match) {
            const items = completions(match[1]);
            return items?.length ? { items, prefix: match[1] } : null;
          }
          return current.getSuggestions(lines, row, col, signal, onPartial);
        },
        applyCompletion: current.applyCompletion.bind(current),
        getInlineHint: current.getInlineHint?.bind(current),
        trySyncSlashCompletion: current.trySyncSlashCompletion?.bind(current),
        trySyncModelMentionCompletion: current.trySyncModelMentionCompletion?.bind(current),
        trySyncInlineReplace: current.trySyncInlineReplace?.bind(current),
        async getForceFileSuggestions(lines, row, col, signal) {
          const match = /^\/(?:view|v) (.*)$/.exec((lines[row] ?? "").slice(0, col));
          if (match) {
            const items = completions(match[1]);
            return items?.length ? { items, prefix: match[1] } : null;
          }
          return current.getForceFileSuggestions?.(lines, row, col, signal) ?? null;
        },
        shouldTriggerFileCompletion: current.shouldTriggerFileCompletion?.bind(current),
      }));
    }
  }

  pi.on("session_start", (_event, ctx) => {
    detachShortcut?.();
    bindSessionUi(ctx);
  });
  pi.on("session_switch", (event, ctx) => {
    // OMP owns outgoing listeners during new/resume so it can restore them on rollback.
    // Fork keeps the current conversation and its listener.
    if (event.reason !== "fork") bindSessionUi(ctx);
  });
  pi.on("session_shutdown", () => { lifetime++; detachShortcut?.(); closeQuick?.(); closeMindmap?.(); closePreview?.(true); stopImageWorker(); });
  pi.registerCommand("mindmap", {
    description: "以思维导图显示 Markdown 文件：/mindmap <file.md>",
    getArgumentCompletions: args => completePath(args, cwd),
    handler: async (args, ctx) => {
      cwd = ctx.cwd;
      if (!ctx.hasUI) { ctx.ui.notify("/mindmap 需要交互式终端界面", "warning"); return; }
      const arg = args.trim() || (await ctx.ui.input("Markdown 文件路径", "notes.md"))?.trim() || "";
      if (arg) await openMindmap(ctx, resolvePath(arg, ctx.cwd));
    },
  });
  for (const name of ["view", "v"]) {
    pi.registerCommand(name, {
      description: "Preview a file or leave blank to trigger Quick Open",
      getArgumentCompletions: completions,
      handler: async (args, ctx) => {
        cwd = ctx.cwd;
        if (!ctx.hasUI) { ctx.ui.notify("/view needs an interactive terminal session", "warning"); return; }
        try {
          const option = args.trim();
          if (!option) { await showQuick(ctx); return; }
          const initial = option === "--diagnostics" ? "diagnostics" : option === "--help" ? "help" : undefined;
          await showPreview(ctx, initial ? { path: ctx.cwd } : resolveTarget(args, ctx.cwd), initial);
        } catch (error) { ctx.ui.notify(safeText((error as Error).message), "error"); }
      },
    });
  }
}
