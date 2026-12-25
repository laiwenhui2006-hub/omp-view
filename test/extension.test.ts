import assert from "node:assert/strict";
import { test } from "node:test";
import { mkdtemp, mkdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import { stripVTControlCharacters } from "node:util";
import type { ExtensionAPI, ExtensionContext, ExtensionOverlayHandle } from "@oh-my-pi/pi-coding-agent";
import { currentExtensionTheme } from "./theme.ts";
import { CombinedAutocompleteProvider, type AutocompleteProvider } from "@oh-my-pi/pi-coding-agent/autocomplete/autocomplete";
import type { Theme, UiHost } from "../src/tui.ts";
import piView from "../src/index.ts";
import { QuickOpen } from "../src/quick-open.ts";
import { PreviewViewer } from "../src/viewer.ts";
import { resolvePath } from "../src/paths.ts";

interface View { render(width: number): string[]; handleInput?(data: string): void; dispose?(): void; focused?: boolean }
type CustomFactory = (ui: UiHost, theme: Theme, keys: never, done: (value?: string) => void) => View;
type CustomOptions = { overlay?: boolean; fullscreen?: boolean; onHandle?: (handle: ExtensionOverlayHandle) => void };

interface ForeignOverlay extends View { focused: boolean; received: string[] }
function foreignOverlay(): ForeignOverlay {
  return { focused: false, received: [], render: () => [], handleInput(data: string) { this.received.push(data); } };
}

async function host(t: { after(fn: () => void | Promise<void>): void }, init?: (pi: ExtensionAPI) => void) {
  const cwd = await mkdtemp(join(tmpdir(), "pi-view-extension-"));
  const events = new Map<string, (event: unknown, ctx: ExtensionContext) => unknown>();
  const commands = new Map<string, { handler(args: string, ctx: ExtensionContext): Promise<void>; getArgumentCompletions(args: string): unknown }>();
  const stack: View[] = [];
  const entries: unknown[] = [];
  const listeners = new Set<(data: string) => { consume?: boolean; data?: string } | undefined>();
  const providerFactory: ((current: AutocompleteProvider) => AutocompleteProvider)[] = [];
  const focused = () => stack.at(-1) ?? null;
  const setFocus = () => { for (const view of stack) view.focused = view === focused(); };
  const tui = {
    size: () => ({ rows: 24, columns: 80 }), requestRender() {},
    suspend: async <T>(run: () => Promise<T>) => run(),
    showOverlay(view: View, options?: { nonCapturing?: boolean }) {
      if (!options?.nonCapturing) { stack.push(view); setFocus(); }
      return { close() { const i = stack.indexOf(view); if (i >= 0) stack.splice(i, 1); setFocus(); } };
    },
  };
  const send = (data: string) => {
    for (const listener of listeners) if (listener(data)?.consume) return;
    focused()?.handleInput?.(data);
  };
  const fire = (name: string, event: unknown = {}) => events.get(name)?.(event, context);
  const context = {
    cwd, hasUI: true, sessionManager: { getBranch: () => entries },
    ui: {
      notify(message: string) { throw new Error(message); },
      onTerminalInput(listener: (data: string) => { consume?: boolean; data?: string } | undefined) {
        listeners.add(listener); return () => listeners.delete(listener);
      },
      addAutocompleteProvider(factory: (current: AutocompleteProvider) => AutocompleteProvider) { providerFactory.push(factory); },
      custom(factory: CustomFactory, options?: CustomOptions) {
        return new Promise<string | undefined>(resolve => {
          let closed = false;
          let view: View | undefined;
          const close = () => {
            if (closed) return;
            closed = true;
            const index = view ? stack.indexOf(view) : -1;
            if (index >= 0) stack.splice(index, 1);
            view?.dispose?.(); setFocus();
          };
          view = factory(tui, currentExtensionTheme(), undefined as never, value => { close(); resolve(value); });
          Promise.resolve().then(() => {
            if (closed || !view) return;
            stack.push(view); setFocus();
            options?.onHandle?.({ get closed() { return closed; }, close, isFocused: () => !closed && focused() === view });
          });
        });
      },
    },
  } as unknown as ExtensionContext;
  const pi = {
    on(name: string, callback: (event: unknown, ctx: ExtensionContext) => unknown) { events.set(name, callback); },
    registerCommand(name: string, command: { handler(args: string, ctx: ExtensionContext): Promise<void>; getArgumentCompletions(args: string): unknown }) { commands.set(name, command); },
    appendEntry(customType: string, data: unknown) { entries.push({ type: "custom", customType, data }); },
  } as unknown as ExtensionAPI;
  t.after(async () => { fire("session_shutdown"); await rm(cwd, { recursive: true, force: true }); });
  if (init) init(pi);
  else withEnv({ shortcut: undefined, platform: process.platform === "win32" ? "darwin" : undefined }, () => piView(pi));
  fire("session_start");
  return { cwd, context, commands, entries, listeners, tui, send, fire, focused, hasOverlay: () => stack.length > 0, provider: () => providerFactory[0] };
}
async function until(predicate: () => boolean): Promise<void> {
  for (let i = 0; i < 100 && !predicate(); i++) await delay(10);
  assert.ok(predicate());
}

// Chord configuration is captured during the synchronous piView(pi) init, so
// PI_VIEW_SHORTCUT and process.platform only need to span that call; both are
// restored even when the callback throws. Nothing is re-imported while the
// platform is mocked, keeping native Node path semantics for real file I/O.
function withEnv<T>(values: { shortcut?: string; platform?: NodeJS.Platform }, fn: () => T): T {
  const previousShortcut = process.env.PI_VIEW_SHORTCUT;
  const previousPlatform = process.platform;
  try {
    if (values.shortcut === undefined) delete process.env.PI_VIEW_SHORTCUT;
    else process.env.PI_VIEW_SHORTCUT = values.shortcut;
    if (values.platform) Object.defineProperty(process, "platform", { value: values.platform });
    return fn();
  } finally {
    if (previousShortcut === undefined) delete process.env.PI_VIEW_SHORTCUT;
    else process.env.PI_VIEW_SHORTCUT = previousShortcut;
    if (values.platform) Object.defineProperty(process, "platform", { value: previousPlatform });
  }
}

test("Both empty commands open Quick Open, and Cmd+P layers it over a preview", async t => {
  const app = await host(t);
  const path = join(app.cwd, "code.ts"); await writeFile(path, "const preview = true;");
  // Both aliases dispatch their empty command to Quick Open: real handlers,
  // native async mount, real picker close — not registration-map checks.
  for (const name of ["view", "v"] as const) {
    const open = app.commands.get(name)!.handler("", app.context);
    await until(() => app.focused() instanceof QuickOpen);
    app.send("\x1b");
    await until(() => !app.hasOverlay());
    await open;
    assert.equal(app.focused(), null);
  }
  const pending = app.commands.get("view")!.handler(path, app.context);
  await until(() => app.focused() instanceof PreviewViewer);
  const preview = app.focused() as PreviewViewer;
  let consumed = false;
  for (const listener of app.listeners) if (listener("\x1b[112;9u")?.consume) { consumed = true; break; }
  assert.ok(consumed);
  await until(() => app.focused() instanceof QuickOpen);
  assert.equal(preview.focused, false);
  app.send("\x1b");
  await until(() => app.focused() === preview);
  assert.equal(preview.focused, true);
  await until(() => app.entries.length === 1);
  assert.deepEqual(app.entries, [{ type: "custom", customType: "pi-view-open", data: { path } }]);
  app.send("\x1b");
  await until(() => !app.hasOverlay());
  assert.equal(app.focused(), null);
  await pending;
});

test("New and resumed conversations bind Quick Open and discard the old preview", async t => {
  const app = await host(t);
  const path = join(app.cwd, "code.ts");
  await writeFile(path, "const preview = true;");
  const preview = app.commands.get("view")!.handler(path, app.context);
  await until(() => app.focused() instanceof PreviewViewer);
  app.fire("session_switch", { reason: "fork" });
  assert.ok(app.focused() instanceof PreviewViewer, "fork must keep the current overlay");
  app.fire("session_switch", { reason: "new" });
  await preview;
  assert.equal(app.focused(), null);
  // Simulate the host dropping the old conversation's registrations.
  app.listeners.clear();
  app.fire("session_switch", { reason: "resume" });
  app.send("\x1b[112;9u");
  await until(() => app.focused() instanceof QuickOpen);
  app.send("\x1b");
  await until(() => !app.hasOverlay());
});

test("Configured PI_VIEW_SHORTCUT replaces Super+P standalone, above overlays, and leaves releases inert", async t => {
  const app = await host(t, pi => withEnv({ shortcut: "  Ctrl+Alt+P  " }, () => piView(pi)));
  // Releases match the configured chord and are consumed, but open nothing.
  let consumed = false;
  for (const listener of app.listeners) if (listener("\x1b[112;7:3u")?.consume) { consumed = true; break; }
  assert.ok(consumed);
  await delay(30);
  assert.equal(app.hasOverlay(), false);
  // Standalone press opens Quick Open; Esc returns to the bare editor.
  app.send("\x1b[112;7u");
  await until(() => app.focused() instanceof QuickOpen);
  app.send("\x1b");
  await until(() => !app.hasOverlay());
  // Above a preview and a foreign dialog the configured chord layers Quick
  // Open on top, and closing it hands focus back to the foreign overlay,
  // while the retired Super+P default no longer opens it anywhere.
  const path = join(app.cwd, "code.ts"); await writeFile(path, "const preview = true;");
  app.commands.get("view")!.handler(path, app.context);
  await until(() => app.focused() instanceof PreviewViewer);
  const foreign = foreignOverlay();
  app.tui.showOverlay(foreign);
  await until(() => app.focused() === foreign);
  app.send("\x1b[112;9u");
  await delay(30);
  assert.equal(app.focused(), foreign);
  app.send("\x1b[112;7u");
  await until(() => app.focused() instanceof QuickOpen);
  app.send("\x1b");
  await until(() => app.focused() === foreign);
});

test("Tab advances a submitted search even when bound to Quick Open", async t => {
  const app = await host(t, pi => withEnv({ shortcut: "tab" }, () => piView(pi)));
  const path = join(app.cwd, "hits.txt");
  await writeFile(path, "first hit\nsecond hit");
  const preview = app.commands.get("view")!.handler(path, app.context);
  await until(() => app.focused() instanceof PreviewViewer && app.entries.length === 1);
  for (const key of "/hit\r") app.send(key);
  const title = () => stripVTControlCharacters(app.focused()!.render(200)[0]);
  assert.match(title(), /match 1\b/);
  app.send("\x1b[9u");
  assert.match(title(), /match 2\b/);
  app.send("\x1b[9;1:3u");
  assert.match(title(), /match 2\b/);
  app.send("\x1b");
  await preview;
});

test("Windows defaults to Ctrl+P for both legacy and Kitty input encodings", async t => {
  const app = await host(t, pi => withEnv({ shortcut: undefined, platform: "win32" }, () => piView(pi)));
  // Legacy terminals deliver Ctrl+P as the raw 0x10 byte.
  app.send("\x10");
  await until(() => app.focused() instanceof QuickOpen);
  app.send("\x1b");
  await until(() => !app.hasOverlay());
  // Kitty-protocol Ctrl+P opens; its release is consumed without reopening.
  let consumed = false;
  for (const listener of app.listeners) if (listener("\x1b[112;5:3u")?.consume) { consumed = true; break; }
  assert.ok(consumed);
  await delay(30);
  assert.equal(app.hasOverlay(), false);
  app.send("\x1b[112;5u");
  await until(() => app.focused() instanceof QuickOpen);
  app.send("\x1b");
  await until(() => !app.hasOverlay());
  // Inside a omp-view screen Ctrl+P is the Emacs "up" chord, not Quick Open.
  const path = join(app.cwd, "rows.txt"); await writeFile(path, "row\n".repeat(40));
  void app.commands.get("view")!.handler(path, app.context);
  await until(() => app.focused() instanceof PreviewViewer && stripVTControlCharacters(app.focused()!.render(80).join("\n")).includes("row"));
  app.send("\x0e"); app.send("\x0e"); app.send("\x10");
  await delay(30);
  assert.ok(app.focused() instanceof PreviewViewer);
  assert.match(stripVTControlCharacters(app.focused()!.render(300)[0]), /· 2\//);
  app.send("\x1b");
  await until(() => !app.hasOverlay());
});

test("Misspelled PI_VIEW_SHORTCUT modifier fails init instead of swallowing plain letters", () => {
  withEnv({ shortcut: "ctil+p" }, () =>
    assert.throws(() => piView({} as ExtensionAPI), /Invalid PI_VIEW_SHORTCUT/));
});

test("Quick Open survives new, resumed and forked conversations", async t => {
  const app = await host(t);
  await writeFile(join(app.cwd, "fixture.txt"), "fixture");
  const chord = "\x1b[112;9u";
  for (const reason of ["new", "resume"]) {
    app.listeners.clear(); // The host parks outgoing listeners before calling switch hooks.
    app.fire("session_switch", { reason });
    app.send(chord);
    await until(() => app.focused() instanceof QuickOpen);
    app.send("\x1b");
    await until(() => !app.hasOverlay());
  }
  app.send(chord);
  await until(() => app.focused() instanceof QuickOpen);
  const picker = app.focused();
  app.fire("session_switch", { reason: "fork" });
  assert.equal(app.focused(), picker);
  app.send("\x1b");
  await until(() => !app.hasOverlay());
});

test("Overlapping /view requests mount exactly one preview", async t => {
  const app = await host(t);
  const a = join(app.cwd, "a.ts"); await writeFile(a, "a");
  const b = join(app.cwd, "b.ts"); await writeFile(b, "b");
  const view = app.commands.get("view")!.handler;
  // Rapid pair: the second request cancels the first before its mount runs.
  const rapidA = view(a, app.context);
  const rapidB = view(b, app.context);
  await until(() => app.focused() instanceof PreviewViewer);
  await until(() => app.entries.length === 1);
  assert.deepEqual(app.entries, [{ type: "custom", customType: "pi-view-open", data: { path: b } }]);
  app.send("\x1b");
  await until(() => !app.hasOverlay());
  await Promise.all([rapidA, rapidB]);
  // Interleaved pair: the first preview is already mounted, the replacement
  // removes it through its own handle instead of stacking a second overlay.
  const first = view(a, app.context);
  await until(() => app.focused() instanceof PreviewViewer);
  const second = view(b, app.context);
  await until(() => app.entries.length === 2);
  app.send("\x1b");
  await until(() => !app.hasOverlay());
  await Promise.all([first, second]);
  assert.equal(app.focused(), null);
});

test("session_shutdown closes an open preview and cancels a pending mount without touching foreign overlays", async t => {
  const app = await host(t);
  const path = join(app.cwd, "code.ts"); await writeFile(path, "const preview = true;");
  const pending = app.commands.get("view")!.handler(path, app.context);
  await until(() => {
    const focused = app.focused();
    return focused instanceof PreviewViewer && focused.render(80).slice(2, -2).some(line => line.includes("preview"));
  });
  const foreign = foreignOverlay();
  app.tui.showOverlay(foreign);
  await until(() => app.focused() === foreign);
  app.fire("session_shutdown");
  await pending;
  await until(() => !(app.focused() instanceof PreviewViewer));
  assert.equal(app.focused(), foreign);
  app.send("x");
  await until(() => foreign.received.includes("x"));
  // A request whose mount is still pending is cancelled by shutdown;
  // the foreign overlay stays put.
  const late = app.commands.get("view")!.handler(path, app.context);
  app.fire("session_shutdown");
  await late;
  await delay(30);
  assert.ok(!(app.focused() instanceof PreviewViewer));
  assert.equal(app.focused(), foreign);
  // Noncapturing foreign overlays are equally spared by the claim close.
  const passive = foreignOverlay();
  app.tui.showOverlay(passive, { nonCapturing: true });
  const pendingPassive = app.commands.get("view")!.handler(path, app.context);
  app.fire("session_shutdown");
  await pendingPassive;
  await delay(30);
  assert.ok(!(app.focused() instanceof PreviewViewer));
  assert.equal(app.focused(), foreign);
  assert.ok(app.hasOverlay());
 });

test("Replacing a background preview beneath a foreign overlay leaves the foreign overlay alive", async t => {
  const app = await host(t);
  const a = join(app.cwd, "a.ts"); await writeFile(a, "a");
  const view = app.commands.get("view")!.handler;
  const background = view(a, app.context);
  await until(() => app.focused() instanceof PreviewViewer && app.entries.length === 1);
  const foreign = foreignOverlay();
  app.tui.showOverlay(foreign);
  await until(() => app.focused() === foreign);
  // Cmd+P selection over the foreign overlay: QuickOpen picks the recent file
  // and showPreview replaces the background preview beneath it.
  app.send("\x1b[112;9u");
  await until(() => {
    const focused = app.focused();
    return focused instanceof QuickOpen && focused.render(80).some(line => line.includes("a.ts"));
  });
  app.send("\r");
  await until(() => app.focused() instanceof PreviewViewer);
  app.send("\x1b");
  await until(() => app.focused() === foreign);
  app.send("x");
  await until(() => foreign.received.includes("x"));
  await background;
});

test("Recents record regular-file opens through the viewer callback, not directory listings or failures", async t => {
  const app = await host(t);
  await mkdir(join(app.cwd, "sub"));
  const note = join(app.cwd, "sub", "note.md"); await writeFile(note, "# note");
  const missing = join(app.cwd, "nope.ts");
  const view = app.commands.get("view")!.handler;
  const dirPreview = view(join(app.cwd, "sub"), app.context);
  await until(() => app.focused() instanceof PreviewViewer);
  await delay(30);
  assert.deepEqual(app.entries, []);
  // Directory browser choice: Enter opens the first listed entry.
  app.send("\r");
  await until(() => app.entries.length === 1);
  assert.deepEqual(app.entries, [{ type: "custom", customType: "pi-view-open", data: { path: note } }]);
  // Reload of the same file must not record a second open.
  app.send("r");
  await delay(50);
  assert.equal(app.entries.length, 1);
  app.send("\x1b");
  await until(() => app.focused()?.render(80).some(line => /^> \S+ +note\.md/.test(stripVTControlCharacters(line))) ?? false);
  assert.equal(app.entries.length, 1);
  app.send("q");
  await until(() => !app.hasOverlay());
  await dirPreview;
  // Help panels and failed loads record nothing.
  const help = view("--help", app.context);
  await until(() => app.focused() instanceof PreviewViewer);
  assert.deepEqual(app.entries, [{ type: "custom", customType: "pi-view-open", data: { path: note } }]);
  app.send("\x1b");
  await until(() => !app.hasOverlay());
  await help;
  const failed = view(missing, app.context);
  await delay(50);
  assert.equal(app.entries.length, 1);
  app.send("\x1b");
  await until(() => !app.hasOverlay());
  await failed;
});

test("Forced Tab uses the extension path grammar for both command aliases", async t => {
  const app = await host(t);
  await mkdir(join(app.cwd, "my docs"));
  const name = process.platform === "win32" ? "a 'quoted' file.ts" : 'a "quoted" file.ts';
  await writeFile(join(app.cwd, "my docs", name), "fixture");
  const original = new CombinedAutocompleteProvider([], app.cwd);
  const provider = app.provider()!(original);
  for (const command of ["view", "v"]) {
    const line = `/${command} my`;
    const result = await provider.getSuggestions([line], 0, line.length, new AbortController().signal);
    assert.ok(result);
    const first = provider.applyCompletion([line], 0, line.length, result.items[0], result.prefix);
    const children = await provider.getSuggestions(first.lines, 0, first.cursorCol, new AbortController().signal);
    assert.ok(children);
    assert.equal(resolvePath(children.items[0].value, app.cwd), join(app.cwd, "my docs", name));
  }
});
