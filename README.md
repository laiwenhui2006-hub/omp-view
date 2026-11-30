<div align="center">

# pi-view

**Preview files without leaving your agent.**

Preview Markdown, code, images, and PDFs inside [Pi](https://pi.dev) and [Oh My Pi](https://github.com/can1357/oh-my-pi). Opening a preview does not add the file's contents to the model context.

[![npm version](https://img.shields.io/npm/v/@boonlai/pi-view?color=cb3837)](https://www.npmjs.com/package/@boonlai/pi-view)
[![Pi package](https://img.shields.io/badge/Pi-package-8b5cf6)](https://pi.dev/packages/@boonlai/pi-view)
[![License: MIT](https://img.shields.io/badge/license-MIT-green.svg)](./LICENSE)

</div>

> **OMP 19.3 port (`omp-19.3` branch, `1.1.0-omp.0`).** This fork runs only on Oh My Pi 19.3.x; upstream Pi and older OMP releases are not supported. OMP 19.3 does not deliver mouse events to extensions, so the wheel does nothing in previews or Quick Open; use the keyboard. Kitty images use Unicode placeholders where the host supports them.

Press **Cmd+P on macOS, Ctrl+P on Windows, or Super+P on Linux** to open Quick Open.

Use Quick Open to find session files, search text, and inspect images without leaving your agent. Previews refresh when files change. Optional Emacs support lets you edit text and Markdown files.

[![Animated pi-view tour showing file navigation, Markdown, search, code editing, image controls, PDFs and text](https://raw.githubusercontent.com/boonlai/pi-view/main/docs/assets/showcase.gif)](https://raw.githubusercontent.com/boonlai/pi-view/main/docs/assets/showcase.gif)

<details>
<summary>See Markdown, code, image, and PDF previews</summary>

### Quick Open

[![Quick Open showing path completion and a selected image file](https://raw.githubusercontent.com/boonlai/pi-view/main/docs/assets/screenshots/quick-open.png)](https://raw.githubusercontent.com/boonlai/pi-view/main/docs/assets/screenshots/quick-open.png)

Quick Open completes paths and opens files without leaving your session. Select a screenshot to view it at full size.

### Markdown

[![Rendered Markdown preview with headings, links, code blocks, and keyboard controls](https://raw.githubusercontent.com/boonlai/pi-view/main/docs/assets/screenshots/markdown.png)](https://raw.githubusercontent.com/boonlai/pi-view/main/docs/assets/screenshots/markdown.png)

Press `x` in a Markdown preview (rendered or source) for a mind map of the document; `/mindmap <file.md>` opens one directly. The map holds headings, list items, code blocks, tables and images, following [markmap](https://markmap.js.org/) rules and front-matter options. Terminals with an image protocol get a rasterized picture; others, or `v`, get a box-drawing text map. In the map: arrows or `h`/`j`/`k`/`l` move, `Space` folds, `1`–`9` expand to a depth, `0` expands all, `+` / `-` zoom, `/` and `n` / `N` search, `r` reloads, and `q` / `Esc` return to the preview. The map follows edits to the file.

### Code

[![TypeScript preview with syntax highlighting and source line numbers](https://raw.githubusercontent.com/boonlai/pi-view/main/docs/assets/screenshots/code.png)](https://raw.githubusercontent.com/boonlai/pi-view/main/docs/assets/screenshots/code.png)

### Images

[![Image preview fitted to the terminal with zoom and pan controls](https://raw.githubusercontent.com/boonlai/pi-view/main/docs/assets/screenshots/image.png)](https://raw.githubusercontent.com/boonlai/pi-view/main/docs/assets/screenshots/image.png)

### PDFs

[![PDF page preview with page count, zoom, and navigation controls](https://raw.githubusercontent.com/boonlai/pi-view/main/docs/assets/screenshots/pdf.png)](https://raw.githubusercontent.com/boonlai/pi-view/main/docs/assets/screenshots/pdf.png)

</details>

[Quick start](#quick-start) · [Formats](#what-you-can-view) · [Keys](#keyboard-controls) · [Optional support](#optional-support) · [Troubleshooting](#troubleshooting)

## Quick start

Requires Node.js 22.19 or newer. For OMP's image worker, keep `node` on `PATH` or set `PI_VIEW_NODE` to its executable path. Package dependencies are installed with pi-view.

Install the published package from [npm](https://www.npmjs.com/package/@boonlai/pi-view):

```bash
# Pi
pi install npm:@boonlai/pi-view

# Oh My Pi
omp plugin install @boonlai/pi-view
```

Restart your agent, then open a file:

```text
/view README.md
```

The file opens in a full-screen preview. Press `/` to search, `s` to switch between rendered Markdown and source, and `Esc` to close. Use `/view` without a path for Quick Open; `/v` is an alias.

Text, Markdown, and image decoding need no extra tools. PDF previews require Poppler, editing requires Emacs, and inline images require a graphics-capable terminal supported by your host. See [optional support](#optional-support) for setup and fallbacks.

<details>
<summary>Install from Git instead</summary>

Git installs follow the repository rather than an npm release.

```bash
# Pi
pi install git:github.com/boonlai/pi-view

# Oh My Pi
omp plugin install git+https://github.com/boonlai/pi-view.git
```

For SSH:

```bash
pi install git:git@github.com:boonlai/pi-view
omp install git+ssh://git@github.com/boonlai/pi-view.git
```

</details>

## What you can view

| Format | Preview | Extra requirement |
| --- | --- | --- |
| Markdown | Rendered text, local images, source toggle | Graphics-capable terminal for inline images |
| UTF-8 text and code | Syntax highlighting where available, search, wrapping, source line numbers | None |
| PNG, JPEG, GIF, WebP | Zoom and pan; GIFs are static | Graphics-capable terminal |
| SVG | Rasterised image; external resources are rejected | Graphics-capable terminal |
| PDF | Page images and searchable extracted text | Poppler; graphics-capable terminal for page images |

Without terminal graphics, images appear as labels and PDFs use extracted text. PDF text still requires Poppler and does not include OCR. HTML/webpages are not supported.

## Everyday use

| Task | Command or action |
| --- | --- |
| Pick a file mentioned or opened in the current session | `/view` |
| Open source code | `/v src/index.ts` |
| Browse and manage a directory | `/view src/` |
| Open a path containing spaces | `/view "design files/mockup.png"` |
| Read a PDF after installing Poppler | `/view reports/summary.pdf` |
| Inspect terminal and tool support | `/view --diagnostics` |
| Show a Markdown file as a mind map | `/mindmap notes.md`, or `x` in its preview |

Quick Open and command Tab completion match filename prefixes case-insensitively, preserving their original spelling. In Quick Open, use arrows or `C-p` / `C-n` to select, `Tab` to complete, and `Enter` to open. The default Quick Open shortcut is `Cmd+P` on macOS, `Ctrl+P` on Windows, and `Super+P` on other platforms. If your terminal intercepts it, use `/view` or [choose another shortcut](#configuration).

Previews reload when the file changes; press `r` to reload manually. Press `o` to browse the file's directory.

## Keyboard controls

Press `?` in a preview for help. These controls apply to previews, not to Emacs while you edit.

Every pi-view screen (previews, directories, Quick Open, mind maps) also accepts the Emacs motion chords as the keys they name, so muscle memory carries over:

| Emacs chord | Same as |
| --- | --- |
| `C-p` / `C-n` | `↑` / `↓` |
| `C-b` / `C-f` | `←` / `→` |
| `M-v` / `C-v` | `PgUp` / `PgDn` |
| `M-<` / `M->` | `Home` / `End` |

`M-` chords are Alt chords; on macOS let the terminal send Option as Alt (Ghostty: `macos-option-as-alt = true`; iTerm2: Profiles → Keys → Left Option key → Esc+).

| Action | Keys |
| --- | --- |
| Go back one level; close at the outermost view | `q` or `Esc` |
| Close the entire viewer immediately | `Ctrl+C` |
| Cancel a prompt or confirmation without closing | `Esc` or `C-g` |
| Scroll text | Arrows, `j` / `k`, `PgUp` / `PgDn`, `Space` |
| Start / end of text | `Home` / `End` |
| Scroll long lines sideways (wrapping off) | `←` / `→`, `h` / `l` |
| Search (filters a directory) | `/` or `C-s` |
| Next / previous match while typing the query | `C-s` / `C-r` (the prompt stays open; `Enter` closes it) |
| Next / previous match afterwards | `n` / `N` |
| Toggle line wrapping | `w` |
| Toggle source line numbers (remembered) | `#` |
| Markdown source / PDF text view | `s` |
| Edit the file in Emacs (`C-x C-c` returns) | `e` (text / Markdown previews) |
| Mind map of the Markdown file (`q` / `Esc` returns) | `x` (Markdown previews) |
| Focus a Markdown image / return | `Enter` or `i` / `b` or `q` |
| Fetch remote Markdown images | `f`, then `y` to confirm |
| Zoom; fit / actual raster size | `+` / `-`; `0` / `1` |
| Pan a zoomed image or PDF | Arrows, `h` `j` `k` `l` |
| Turn PDF pages in image view | `[` / `]`, `PgUp` / `PgDn` |
| Jump to a PDF page | `g`, page number, `Enter` |
| Reload / browse the directory | `r` / `o` |
| Help / diagnostics (`q` or `b` returns) | `?` / `d` |

In PDF text view, `PgUp` / `PgDn` scroll text. Line numbers apply to text/code and Markdown source, not rendered Markdown or extracted PDF text.

Search is case-insensitive and highlights each matching passage in black on bright yellow, including across wrapped lines. Like Emacs incremental search, press `C-s` (or `/`), type, and press `C-s` / `C-r` to step through matches; `Enter` keeps the position, and `n` / `N` continue later. Submit an empty query to clear the highlights.

Name and search prompts edit like the Emacs minibuffer: `C-a` / `C-e` line start / end, `C-b` / `C-f` and `M-b` / `M-f` move by character / word, `C-d` / `M-d` delete forward, `M-DEL` / `C-w` delete the previous word, `C-k` / `C-u` delete to the end / start.

The keys are chosen so one key never means two things on the same screen: `h` / `l` always move left / right (scroll, pan, parent / open), which is why line numbers moved from `l` to `#`. While a pi-view screen is open, a Quick Open shortcut that is also one of these chords (Windows' default `Ctrl+P`) moves instead of opening Quick Open.

### Managing files in a directory

`/view <directory>` (or `o` in a preview) lists directories first. Each row shows the current OMP theme's folder or file-type icon beside the name. Unrecognized files use a generic file icon; directories keep their trailing `/`. The keys follow Emacs Dired and act on the selected entry.

After opening an entry, `q` or `Esc` returns to the directory listing with its filter and selection restored. For example, from `project/src/file.ts`, opened by browsing `/view project`, successive presses return to `src/`, then `project/`, then the composer. A file opened directly has no directory level to return to.

| Action | Keys |
| --- | --- |
| Open a file's preview, or enter a directory | `Enter`, `→`, `l`, `C-f` |
| Parent directory (the directory you left stays selected) | `←`, `h`, `Backspace`, `^`, `C-b` |
| Next / previous entry | `↓` / `↑`, `j` / `k`, `n` / `p`, `C-n` / `C-p` |
| First / last entry | `Home` / `End`, `M-<` / `M->` |
| New file / new directory | `a` / `A` or `+`, name, `Enter` |
| Rename | `R`, edit the name, `Enter` |
| Delete | `D` or `Delete`, then `y` |
| Re-read the directory | `g` or `r` |
| Filter by name | `/` or `C-s` |

Names are single path components; pi-view never overwrites an existing entry when creating or renaming. Deleting is permanent (no Trash): a directory goes with everything in it, while a symbolic link is removed without touching its target. `Esc` or `C-g` cancels a name prompt or delete confirmation.

## Optional support

Install only the tools for the features you want. After installing tools or changing `PATH`, open a new terminal and restart your agent.

### PDF previews with Poppler

PDFs require all three Poppler tools on `PATH`: `pdfinfo`, `pdftoppm`, and `pdftotext`.

| Platform | Install |
| --- | --- |
| macOS (Homebrew) | `brew install poppler` |
| Debian / Ubuntu | `sudo apt install poppler-utils` |
| Windows (Chocolatey) | `choco install poppler` |

On Windows, Chocolatey's Poppler package does not add its tools directory to `PATH`. Add the installed `Library\bin` directory, typically `C:\ProgramData\chocolatey\lib\poppler\tools\poppler-<version>\Library\bin`, to your user `PATH`. Use the actual installed version directory, not the placeholder.

Check from the terminal where you start Pi or OMP:

```bash
pdfinfo -v
pdftoppm -v
pdftotext -v
```

The output should identify Poppler, not similarly named Xpdf tools. Without Poppler, PDFs cannot be previewed; text, Markdown, and image previews still work.

### Editing with Emacs

Editing requires terminal Emacs, with `emacs` on `PATH`.

| Platform | Install |
| --- | --- |
| macOS (Homebrew) | `brew install emacs` |
| Debian / Ubuntu | `sudo apt install emacs-nox` |
| Windows (Chocolatey) | `choco install emacs` |

Press `e` in a text, code, or Markdown preview to edit the actual file on disk. The host hands the whole terminal to `emacs -nw <file>`; pi-view does not edit a rendered or sanitised preview copy. Files must first pass the viewer's format and size checks.

- `C-x C-s` saves and `C-x C-c` returns to the preview, which reloads the file. Emacs asks about unsaved buffers before it exits.
- Emacs loads your init file and packages as usual. It is not a sandbox: commands you run can run programs.
- An Emacs that cannot start or exits with an error leaves the preview usable and shows why in the status line. After fixing the installation, press `e` again to retry.

### Inline graphics

Inline images, Markdown images, and PDF page images follow the host's detected image protocol. There is no separate image-conversion utility to install. Terminal and multiplexer support can differ between Pi and OMP; `/view --diagnostics` reports the detected protocol rather than assuming support from the terminal name.

Markdown images keep their natural raster size, shrinking to fit the available space. Small images such as badges do not expand to fill the preview. Press `i` or `Enter` to focus an image and use the zoom controls.

Unsupported terminals fall back to image labels and PDF text. Set `PI_VIEW_IMAGES=off` before starting the host to force those fallbacks; PDF text still requires Poppler.

## Compatibility

Both hosts load the same extension bundle, with host-specific handling for overlays, input, and graphics.

| Component | Requirement or project target |
| --- | --- |
| Node.js | 22.19+; OMP's image worker needs a Node executable |
| Pi | Declared SDK ranges: `>=0.85.1 <0.86.0`, `>=0.99.2 <0.100.0` or `>=1.0.0 <1.1.0`; development SDK: 1.0.0 |
| Oh My Pi | CI runtime pin: 18.2.4 |
| Operating systems | CI is configured for Linux, macOS, and Windows |
| Terminal graphics | Depends on the host's detected protocol; text fallbacks are available |

These SDK and CI targets do not establish compatibility with every host release or terminal. See the [CI runs](https://github.com/boonlai/pi-view/actions/workflows/ci.yml) for results. Previewing requires an interactive terminal session.

## Configuration

Set environment variables before starting the host, then restart after changing them.

| Variable | Purpose |
| --- | --- |
| `PI_VIEW_SHORTCUT` | Override the Quick Open shortcut |
| `PI_VIEW_NODE` | Select the Node executable for OMP's image worker |
| `PI_VIEW_IMAGES=off` | Disable inline graphics and use text fallbacks |

For example, choose a shortcut that your terminal forwards:

```bash
PI_VIEW_SHORTCUT=ctrl+alt+p omp
```

In PowerShell:

```powershell
$env:PI_VIEW_SHORTCUT = "ctrl+alt+p"
omp
```

Bindings accept `ctrl`, `alt`, `shift`, or `super` with a key. The binding takes precedence over host shortcuts, including Ctrl+P model cycling on Windows.

<details>
<summary>Forward Cmd+P in Ghostty</summary>

Add this to your Ghostty configuration if the terminal intercepts the shortcut:

```ini
keybind = super+p=csi:112;9u
```

</details>

## Files, network, and saved state

Previewing does not modify the source file or submit its contents to the model. Editing with `e` is separate: Emacs reads the real file, and `C-x C-s` writes it. Your agent can still read files through its own tools independently of pi-view.

Remote Markdown images stay blocked until you press `f`, then `y` to approve fetching. Only approve URLs you trust. Pressing `r` reloads the preview; it does not grant network permission. SVG external resources are rejected, and previews do not execute scripts.

Quick Open finds file paths in the current session branch. Successful file opens add a `pi-view-open` entry containing the path to the host session, not the file contents. Session retention is managed by the host.

The source line-number preference is shared across files and sessions in `pi-view/settings.json` under the first available configuration root: `XDG_CONFIG_HOME`, `APPDATA`, or `~/.config`. pi-view does not change Pi or OMP settings to store this preference. Preference I/O failures do not interrupt previews; failed reads use the default of no line numbers.

## Troubleshooting

| Symptom | What to check |
| --- | --- |
| `/view` is unavailable | Restart the host after installing and check that the extension is enabled. |
| Images appear as labels | Run `/view --diagnostics`; check the detected protocol and whether `PI_VIEW_IMAGES=off` is set. |
| A remote Markdown image remains blocked | Press `f`, then `y` if you trust the URL. Reloading with `r` is not approval. |
| PDFs will not open | Verify all three Poppler tools on `PATH`, then restart the host. |
| A scanned PDF has no searchable text | Text extraction does not perform OCR; use page images in a graphics-capable terminal. |
| `e` cannot start the editor | Check `emacs --version` works and the host can find it on `PATH`. |
| Quick Open's shortcut does nothing | Use `/view`, change the binding, or configure the terminal to forward it. |

If the issue persists, [open an issue](https://github.com/boonlai/pi-view/issues) with your host/version, operating system, terminal/version, file type, steps, and expected versus actual result. Include relevant `/view --diagnostics` output and a minimal sample file where possible. Redact personal paths, private content, and credentials from samples, diagnostics, and screenshots.

<details>
<summary>File and rendering limits</summary>

- Text files and extracted PDF text: 2 MiB.
- Image files: 32 MiB. Source images are capped at 40 MP and downsampled to 4096 px per side.
- PDF files: 128 MiB. Rendered pages are capped at 2400 px on the longest side.
- Actual-size zoom uses the rendered raster, which may be smaller than the source image.

</details>

## Update, disable, or remove

Choose the action you need; these are alternatives, not a sequence.

| Action | Pi |
| --- | --- |
| Update | `pi update npm:@boonlai/pi-view` |
| Enable or disable | `pi config` |
| Remove | `pi remove npm:@boonlai/pi-view` |

For a Git installation, pass the original Git source to `pi update` or `pi remove` instead.

| Action | OMP |
| --- | --- |
| Update | `omp plugin install @boonlai/pi-view --force` |
| Disable | `omp plugin disable @boonlai/pi-view` |
| Re-enable | `omp plugin enable @boonlai/pi-view` |
| Remove | `omp plugin uninstall @boonlai/pi-view` |

For a Git installation, reinstall its original URL with `--force`. Use `omp plugin list` to find its installed name for enabling, disabling, or uninstalling.

Restart the host after changing the installation. Uninstalling does not remove opened-file entries from existing host sessions or the saved line-number preference. To reset that preference, close the hosts and delete only pi-view's `settings.json` from the [configuration location above](#files-network-and-saved-state).

## Development

Use Node.js 22.19+ and npm:

```bash
npm ci
npm run check
npm run build
npm test

pi -e ./dist/index.js
# or
omp -e ./dist/index.js
```

`npm run watch` rebuilds on edits. Restart the host to load a changed bundle, and commit updated `dist/` files with source changes. Full integration coverage needs OMP and Poppler; tool-dependent tests can skip when those prerequisites are absent. CI installs its pinned tools before running the suite and checks that committed bundles match the build.

Dependency updates that change bundled code also need rebuilt `dist/` files committed before merging; Dependabot does not generate them. Update the Pi SDK packages together and review their peer dependency ranges. Node.js type definitions stay on major 22 to match the minimum supported runtime.

For maintainers, see [releasing pi-view](https://github.com/boonlai/pi-view/blob/main/docs/releasing.md) for the npm release process.

[MIT licensed](LICENSE).
