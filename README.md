# omp-view

English · [简体中文](README.zh-CN.md)

Browse directories and preview files inside [Oh My Pi](https://github.com/can1357/oh-my-pi), without adding preview contents to the model context. Open Markdown as an interactive mind map without leaving the viewer.

![Directory, Markdown, and mind map walkthrough](docs/assets/showcase.gif)

Recorded in OMP 19.3.0: open a folder, filter by name, search a Markdown file, then fold a mind-map branch. Watch `q` and `Esc` bring you back to the same filtered list. The demo uses text-mode graphics; terminal paths are shortened for readability.

## Install and compatibility

Requires an interactive OMP session (`>=19.8.0 <19.9.0`) and Node.js 22.19 or later. Upstream Pi and older OMP versions are not supported.

```bash
git clone https://github.com/laiwenhui2006-hub/omp-view.git
cd omp-view
npm ci
npm run build
omp plugin link .
```

Keep the linked checkout and restart OMP. Try `/view README.md`. To update, pull the latest changes in that checkout, run `npm ci && npm run build`, then restart OMP.

## Getting started

| Task | Command or action |
| --- | --- |
| Open Quick Open | `/view` or `/v` |
| Browse a directory | `/view .` |
| Run a command beside the viewer | Press `!` in a directory or file preview to open the [right-hand shell](#right-hand-shell) |
| Open a file | `/v src/index.ts` |
| Open a path with spaces | `/view "design files/mockup.png"` |
| Open at a line, or a PDF page | `/view src/index.ts:42`, `/view "my notes.md":12-20`, `/view paper.pdf:3` |
| See uncommitted changes | `c` in a directory or file preview |
| Point the agent at some lines | `v`, extend with the arrows, `y` puts `path:12-20` in the input box |
| Open a Markdown mind map | `/mindmap README.md` or `x` in its preview |
| Inspect capabilities | `/view --diagnostics` or `d` in the viewer |
| Show help | `/view --help` or `?` in the viewer |

Quick Open shows up to 20 existing files mentioned or opened in the current session branch. Type a path to complete it, or part of a file name to find it anywhere below the current directory (fuzzy, ignoring Git-ignored files); a trailing `:42` opens at that line. Filename prefixes match case-insensitively. Use `↑` / `↓` or `C-p` / `C-n` to select, `Tab` to complete, and `Enter` to open. `Esc` clears input before closing. Command path completion also uses `Tab`; hidden names require a `.` prefix. The default shortcut is `Cmd+P` on macOS, `Ctrl+P` on Windows, and `Super+P` elsewhere. A shortcut that is also a motion chord moves inside the viewer instead.

## Formats and limits

| Format | Behavior | Limits or requirements |
| --- | --- | --- |
| Markdown (`.md`, `.markdown`, `.mdown`, `.mkd`) | Rendered text, local and embedded images, source and mind map | 2 MiB text; images require terminal graphics |
| UTF-8 text and code | Search, wrapping, source line numbers and syntax highlighting | First 2 MiB; the title says how much is shown |
| Binary or non-UTF-8 data | Read-only byte offsets, hex bytes and matching printable ASCII (`.` for other bytes); rows adapt to terminal width | First 2 MiB |
| PNG, JPEG, GIF, WebP, SVG | Zoom and pan; GIF displays its first frame | 32 MiB input, 40 megapixels, raster downsampled to 4096 pixels per side; SVG external resources rejected |
| PDF | Page images and extracted, searchable text | 128 MiB file; pages rendered at up to 2400 pixels on the longest side; extracted text up to 2 MiB and needs Poppler; encrypted files are not supported |

Without terminal graphics, images use labels and PDF uses extracted text. PDF extraction is not OCR. HTML opens as source, not as a webpage; scripts do not run. Animated images show only their first frame. Image actual-size zoom refers to the rendered raster, not necessarily the original. Directory listings are capped at 10,000 entries and completion at 500 matches.

## Directory browsing and file management

Directories appear before files; each row uses the OMP theme's folder or file-type icon, with a generic icon for unknown types and a trailing `/` for directories. Opening a child and pressing `q` or `Esc` returns one level and restores the directory's filter and selection. Further presses return through the browsing stack and close at its outermost level; a directly opened file has no directory stack. `Ctrl+C` closes the viewer unless an embedded shell is still open.

After each name, **Type**, **Mode** (POSIX permissions), **Size** and **Created** (local `YYYY-MM-DD`) form a compact table on the left. Opening a shell reserves space for all four columns; in a narrow split the details wrap below each filename instead. Regular files show their extension and size in B, KB, MB or GB (1024 per step). Directories are not recursively measured; links show their own metadata, not the target's. `—` means unavailable or not applicable. Press `r` to refresh after external changes.

Open an image from the directory to browse the images in the current filtered list, in the order shown. Use `[` / `]` or `PgUp` / `PgDn` for the previous / next image; moving past either end wraps around. Arrow keys still pan. Press `q` or `Esc` to return with the current image selected. Opening an image file directly shows only that file.

| Action | Keys |
| --- | --- |
| Open selected entry | `Enter`, `→`, `l`, `C-f` |
| Parent directory, keeping the child selected | `←`, `h`, `Backspace`, `^`, `C-b` |
| Next / previous entry | `↓` / `↑`, `j` / `k`, `n` / `p`, `C-n` / `C-p` |
| First / last entry | `Home` / `End`, `M-<` / `M->` |
| Filter by name | `/` or `C-s` |
| Create file / directory | `a` / `A` or `+`, name, `Enter` |
| Rename selected entry | `R`, name, `Enter` |
| Delete selected entry | `D` or `Delete`, then `y` |
| Reload listing | `g` or `r` |
| Only changed files / everything | `c` |
| Put the selected path in the input box | `y` |
| Open an interactive shell | `!` |

Names must be single path components; creating or renaming rejects existing names. **Deletion is permanent, not Trash:** deleting a directory recursively deletes its contents; deleting a symbolic link removes the link, not its target. `Esc` or `C-g` cancels a prompt or confirmation.

### Right-hand shell

Press `!` in a directory listing or file preview. The shell opens on the right and takes keyboard focus; the left pane stays on the current selection. In a search, filter or rename prompt, `!` is ordinary text.

| | Without tmux | Inside tmux |
| --- | --- | --- |
| Switch sides while a command runs | Press `Ctrl+x`, release it, then press `o` (or use `F6`); `!` on the left refocuses the same shell | Use tmux pane navigation (default: `Ctrl-b`, then `o`) |
| Return to full-width `/view` | Type `exit`, or press `Ctrl-D` at an empty POSIX shell prompt | Exit the shell to close its tmux pane |

With the shell focused, `Ctrl+C` interrupts its foreground command, not the viewer. Returning keeps the latest position on the left, even if you browsed elsewhere while the shell ran. The embedded viewer refreshes on return; in tmux press `r` to refresh a directory listing. On Windows use `exit`.

The shell starts in the browsed directory or the previewed file's parent. `VIEW_PATH` holds the absolute path of the entry selected at launch (unset for an empty selection). Later navigation changes neither the shell's directory nor `VIEW_PATH`. Commands run with your permissions; nothing runs automatically on the selection, and shell output is not sent to the model.

### Uncommitted changes

Press `c` in a directory to list only the files below it that differ from the last commit, staged or not: `M` modified, `A` added, `D` deleted, `R` renamed, `U` conflicted, `?` untracked. Opening one shows its patch; `c` switches between the patch and the file, and `q` returns to the list. Deleted files show only their patch. In a file preview, `c` shows that file's changes directly. This view does not modify the repository, except that in a Jujutsu workspace it records a working-copy snapshot, as `jj status` does. Files cannot be created, renamed or deleted from the change list.

## File preview and search

Previews reload when the source changes, keeping the position and the current match; `r` reloads manually. `o` browses the file's directory. Search is case-insensitive and highlights matches, including across wrapped lines. `Tab` moves to the next occurrence, even on the same line, and wraps from the last to the first. It works both while editing the query and after `Enter`. The active match is bold and underlined on bright cyan; other matches have a yellow background. The title shows `[current/total]`. Submit an empty search to clear highlights.

| Action | Keys |
| --- | --- |
| Scroll text; start / end | `↑` / `↓`, `j` / `k`, `PgUp` / `PgDn`, `Space`; `Home` / `End` |
| Scroll sideways with wrapping off | `←` / `→`, `h` / `l` |
| Search; next / previous while typing | `/` or `C-s`; `Tab` or `C-s` / `C-r` |
| Keep position; next / previous afterwards | `Enter`; `Tab` or `n` / `p` |
| Select source lines; insert the reference; cancel | `v`, then `↑` / `↓` / `PgUp` / `PgDn` / `Home` / `End`; `y`; `v` or `Esc` |
| Put the file path in the input box | `y` |
| Show changes / return to the file | `c` |
| Toggle wrapping / source line numbers | `w` / `#` |
| Toggle Markdown source / PDF text | `s` |
| Focus first visible Markdown image / return | `Enter` or `i` / `b` or `q` |
| Zoom image or PDF; fit / actual raster | `+` / `-`; `0` / `1` |
| Pan image or PDF | `↑` / `↓` / `←` / `→`, `h` / `j` / `k` / `l` |
| Previous / next PDF page in image view | `[` / `]`, `PgUp` / `PgDn` |
| Jump to PDF page | `g`, page number, `Enter` |
| Edit text or Markdown in Emacs | `e` |
| Open an interactive shell | `!` |
| Help / diagnostics; return | `?` / `d`; `q` or `b` |

References are only inserted into the input box, never sent. Paths inside the working directory are relative. In PDF text view, `PgUp` / `PgDn` scroll text. Line numbers apply to text/code and Markdown source, not rendered Markdown or PDF text. In a name or search prompt, `C-a` / `C-e` move to start / end, `C-b` / `C-f` and `M-b` / `M-f` move by character / word, `C-d` / `M-d` delete forward, `M-DEL` / `C-w` delete the previous word, and `C-k` / `C-u` delete to end / start.

### Pie charts in Markdown

Open a Markdown file with `/view` to render a fenced Mermaid pie chart. Graphics terminals show a numbered pie with a searchable legend; text terminals show the legend with the original values and percentages. Press `s` for the Markdown source. This preview is separate from `/mindmap`.

```mermaid
pie showData title Work by stage
    "Build" : 45
    "Test" : 35
    "Ship" : 20
```

Use distinct double-quoted labels and positive numbers with at most two decimal places. `showData` and `title` are optional. Unsupported pie syntax, more than 64 slices, or a disabled host `tui.renderMermaid` setting leave the code visible.

## Mind maps

Use `/mindmap README.md` directly or press `x` in a rendered or source Markdown preview. The map includes headings, lists, code blocks, tables and images, and supports markmap-style front matter and fold comments. It follows file changes. A supported terminal displays an image; otherwise a box-drawing text view is used.

The default **balanced** picture puts the root in the centre and spreads the main branches over both sides, right side first. Main branches are solid cards, their descendants keep the branch colour unless `colorFreezeLevel` is set, and a folded node shows how many nodes it hides. Press `m` to cycle through **balanced → branch → structure tree → fishbone → classic** without losing the selected node or folds. **Branch** grows to the right only, and **classic** is the plain markmap look. Use the tree for a hierarchy, or the fishbone for cause analysis: the root is the effect, its immediate children are cause categories, and their descendants are causes. Give the document a root heading (or a front-matter `title`) to label the effect.

Arrow keys follow the drawing. In the balanced picture, left of the root, `←` goes to a child and `→` back to the parent, while `↑` / `↓` stay on one side. In the fishbone, whose root is at the right end, `←` / `→` go to the neighbouring main branch and `↑` / `↓` move within one. Moving to a node's children returns to the one you were last in.

To choose a file's opening layout, set `markmap.layout` to `balanced`, `branch`, `tree`, `fishbone`, or `classic` in YAML front matter. Every layout but classic wraps labels at 420 pixels; set `markmap.maxWidth` to change that, or to `0` to turn wrapping off. The box-drawing fallback always shows the hierarchy as a text tree.

The map draws only headings, lists, code blocks, tables and images; paragraphs are read in the **reading pane**. `Enter` opens it with the full source of the selected node, and it follows the selection. Keep pressing `Space` to read the whole file: it scrolls down, then goes on to the next node, unfolding branches on the way; `Backspace` reads back. The pane sits to the right of the map in terminals at least 120 columns wide whose pictures can share rows with text (Kitty, Ghostty, or the text view), and below it otherwise.

`H` / `J` / `K` / `L` pan the view without changing the selection, and `C-l` centres the selected node. Once the selected node is out of sight, the next arrow key starts from the node nearest the middle of the screen. `q` / `Esc` go back one level at a time: key list, reading pane, search, then the map itself.

For longer distances, `f` puts one or two letters on every node in sight; type them to select it, or `Esc` to cancel. Where labels would overlap, nodes nearer the root get them first. `[` / `]` go to the previous / next main branch in document order, on either side of the root. `b` steps back to where you were before `f`, `[` / `]`, a search, or `Home` / `End`. `z` fits the whole map into the window, and pressed again restores the zoom with the selected node centred; `z` then `f` reaches any distant part. `.` unfolds only the selected branch and folds the others.

`y` puts the selected node's `path:line` in the input box; it is never sent.

Press `P` to save the whole map as `<name>.mindmap.png` beside the Markdown file, in the current layout and folding, on the terminal's background colour. Existing files are never overwritten; later exports get `-2`, `-3` and so on. This also works from the text view, which exports the picture layout. Maps are drawn at twice their natural size, or smaller when they would exceed 16.7 million pixels; the title says when text falls below natural size.

| Action | Keys |
| --- | --- |
| Read on / read back | `Space` / `Backspace` |
| Open / close the reading pane | `Enter` |
| Page the reading pane; pan one screen while it is closed | `PgUp` / `PgDn` |
| Select nodes / parent / child | `↑` / `↓` / `←` / `→` or `h` / `j` / `k` / `l` |
| Previous / next main branch | `[` / `]` |
| Root / last node | `Home` or `g` / `End` |
| Jump to a node in sight by its letters | `f` |
| Back to where the last jump started | `b` |
| Pan the view | `H` / `J` / `K` / `L` or `Shift` + arrow keys |
| Centre the selected node | `C-l` |
| Fold / unfold selected node | `Tab` |
| Unfold only the selected branch | `.` |
| Expand to depth / expand all | `1`–`9` / `0` |
| Zoom image view | `+` / `-` |
| Whole map / previous zoom | `z` |
| Search; next / previous | `/`, `C-s` / `C-r`; `n` / `N` |
| Cycle picture layouts | `m` |
| Toggle image / text view | `v` |
| Put `path:line` in the input box | `y` |
| Export the map as PNG | `P` |
| All keys | `?` |
| Reload / return one level | `r` / `q` or `Esc` |

Emacs motion chords work across viewer screens: `C-p` / `C-n` are `↑` / `↓`, `C-b` / `C-f` are `←` / `→`, `M-v` / `C-v` are `PgUp` / `PgDn`, and `M-<` / `M->` are `Home` / `End`. `M-` means Alt; on macOS configure the terminal to send Option as Alt.

## Optional tools and configuration

| Feature | Requirement or setting |
| --- | --- |
| PDF text and search | Poppler's `pdftotext` on `PATH`; page images need no extra tool |
| Edit | Terminal `emacs` on `PATH`; `e` edits the real file, `C-x C-s` saves, `C-x C-c` returns |
| Graphics | A terminal image protocol; `PI_VIEW_IMAGES=off` forces text/label fallbacks |
| Image worker | Node.js 22.19+ on `PATH`, or executable path in `PI_VIEW_NODE` |
| Quick Open shortcut | `PI_VIEW_SHORTCUT`, for example `ctrl+alt+p` |

For Poppler use `brew install poppler`, `sudo apt install poppler-utils`, or `choco install poppler`. On Windows add the installed Poppler `Library\bin` directory to `PATH`. For Emacs use `brew install emacs`, `sudo apt install emacs-nox`, or `choco install emacs`. Emacs loads its normal configuration and is not a sandbox.

Set variables before starting OMP, and restart after changing them or installing tools:

```bash
PI_VIEW_SHORTCUT=ctrl+alt+p omp
```

```powershell
$env:PI_VIEW_SHORTCUT = "ctrl+alt+p"
omp
```

If Ghostty intercepts the default shortcut, configure forwarding:

```ini
keybind = super+p=csi:112;9u
```

## Privacy and saved state

Previewing does not modify the file or add its contents to model context; the agent can still read files independently using its own tools. Editing writes the real file. Remote Markdown images are blocked until `f` then `y` grants permission for that preview; approve only trusted URLs. `r` does not grant permission. SVG external resources are rejected.

Successful file opens append a `pi-view-open` session entry containing the path, not contents; host session retention applies. The source-line-number preference is saved in `pi-view/settings.json` under `XDG_CONFIG_HOME`, `APPDATA`, or `~/.config`, in that order. Uninstalling does not erase session entries or this preference.

## Troubleshooting

| Symptom | Check |
| --- | --- |
| `/view` unavailable | Restart OMP and check the plugin is enabled. |
| Images show labels | Run `/view --diagnostics`, check terminal protocol and `PI_VIEW_IMAGES=off`. |
| Remote image blocked | Press `f`, then `y` only if trusted. |
| PDF unavailable or has no searchable text | Page images need terminal graphics; text needs `pdftotext` on `PATH`. Encrypted files cannot be opened, and scanned pages need OCR, which is not included. |
| Editor fails | Check `emacs --version` and `PATH`. |
| Shortcut intercepted | Use `/view`, configure `PI_VIEW_SHORTCUT`, or forward the key in the terminal. |

For an [issue](https://github.com/laiwenhui2006-hub/omp-view/issues), include OMP version, OS, terminal, reproduction steps and relevant `/view --diagnostics` output; redact private paths, content and credentials.

## License

Ported from [pi-view](https://github.com/boonlai/pi-view). Distributed under the [MIT License](LICENSE), with the original copyright notice retained.
