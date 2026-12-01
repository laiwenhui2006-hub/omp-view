# omp-view

[English](README.md) · 简体中文

在 [Oh My Pi](https://github.com/can1357/oh-my-pi) 内浏览目录和预览文件，预览正文不会加入模型上下文。无需离开查看器即可将 Markdown 打开为交互式思维导图。

![目录、Markdown 与思维导图演示](docs/assets/showcase.gif)

录制于 OMP 19.3.0：进入目录、按名称筛选、搜索 Markdown 正文，再折叠一个思维导图分支。留意 `q` 和 `Esc` 如何逐级退回，并保留原来的筛选结果。演示使用文本图形模式，终端路径已缩短，便于阅读。

## 安装与兼容性

需要交互式 OMP 19.3.x 会话（`>=19.3.0 <19.4.0`）和 Node.js 22.19 或更高版本。不支持上游 Pi 和较旧 OMP。OMP 19.3 不向扩展传递鼠标滚轮事件，请使用键盘。继承的 CI 固定了较旧的 OMP 运行时，不能证明所有平台都兼容 19.3。

```bash
git clone https://github.com/laiwenhui2006-hub/omp-view.git
cd omp-view
npm ci
npm run build
omp plugin link .
```

保留链接的源码目录，重启 OMP 后试试 `/view README.md`。更新时先在该目录拉取最新代码，运行 `npm ci && npm run build`，再重启 OMP。

## 快速开始

| 任务 | 命令或操作 |
| --- | --- |
| 打开 Quick Open | `/view` 或 `/v` |
| 浏览目录 | `/view .` |
| 边浏览边执行命令 | 在目录列表或文件预览中按 `!` 打开[右侧 Shell](#右侧-shell) |
| 打开文件 | `/v src/index.ts` |
| 打开含空格的路径 | `/view "design files/mockup.png"` |
| 打开 Markdown 思维导图 | `/mindmap README.md`，或在预览中按 `x` |
| 检查功能支持 | `/view --diagnostics`，或在查看器中按 `d` |
| 显示帮助 | `/view --help`，或在查看器中按 `?` |

Quick Open 最多显示当前会话分支中提到或打开过的 20 个现存文件。输入路径进行补全；文件名前缀匹配不区分大小写。使用 `↑` / `↓` 或 `C-p` / `C-n` 选择，`Tab` 补全，`Enter` 打开。`Esc` 先清空输入，再关闭。命令路径也用 `Tab` 补全；隐藏名称需要 `.` 前缀。默认快捷键在 macOS 为 `Cmd+P`，Windows 为 `Ctrl+P`，其他平台为 `Super+P`。与移动按键冲突的快捷键在查看器内用于移动，而非打开 Quick Open。

## 格式与限制

| 格式 | 功能 | 限制或要求 |
| --- | --- | --- |
| Markdown（`.md`、`.markdown`、`.mdown`、`.mkd`） | 渲染文本、本地和内嵌图片、源码与思维导图 | 文本 2 MiB；图片需要终端图形支持 |
| UTF-8 文本和代码 | 搜索、换行、源码行号；对已识别的语言，正文不超过 10 万字符时启用语法高亮 | 2 MiB |
| 二进制或非 UTF-8 数据 | 只读对照：每行显示字节偏移、十六进制和对应的可打印 ASCII；其他字节显示为 `.`，每行字节数随终端宽度调整 | 2 MiB |
| PNG、JPEG、GIF、WebP、SVG | 缩放和平移；GIF 显示首帧 | 输入 32 MiB、4000 万像素，栅格图缩小至每边最多 4096 像素；拒绝 SVG 外部资源 |
| PDF | 页面图片及可搜索的提取文本 | 文件 128 MiB；页面渲染最长边最多 2400 像素；提取文本最多 2 MiB；需要 Poppler |

终端不支持图形时，图片显示为标签，PDF 使用提取文本。PDF 提取不是 OCR。HTML 只显示源码，不渲染网页，也不执行脚本。动画图片只显示首帧。图片的实际大小缩放指渲染后的栅格，不一定是原图。目录列表最多 10,000 项，补全最多 500 项。

## 目录浏览与文件管理

目录排在文件之前；每行使用 OMP 主题中的文件夹或文件类型图标，未知类型使用通用图标，目录以 `/` 结尾。打开子项后按 `q` 或 `Esc` 返回一级，并恢复目录的筛选和选中项。继续按会沿浏览栈返回，在最外层关闭；直接打开的文件没有目录栈。`Ctrl+C` 可关闭查看器，但若内置 shell 仍在运行，须先退出 shell。

**类型、权限、大小、创建日期**紧跟文件名，在左侧按列对齐。打开右侧 shell 时会给这四列预留空间；分屏太窄时，属性换行显示在各自的文件名下方。普通文件以扩展名标识类型，大小按 1024 进位显示为 B、KB、MB 或 GB。权限使用 `rwx` 记法，创建日期为本地日期 `YYYY-MM-DD`。目录不递归统计大小，符号链接显示链接自身的属性；`—` 表示不可用或不适用。按 `r` 刷新外部改动。

从目录中打开图片，即可按当前列表的筛选和排序浏览图片。按 `[` / `]` 或 `PgUp` / `PgDn` 切换上一张 / 下一张，首尾循环；方向键仍用于平移。按 `q` 或 `Esc` 返回目录时，会选中当前图片。直接用 `/view` 打开图片文件时，只预览该文件。

| 操作 | 按键 |
| --- | --- |
| 打开选中项 | `Enter`、`→`、`l`、`C-f` |
| 返回上级目录并保持子项选中 | `←`、`h`、`Backspace`、`^`、`C-b` |
| 下一项 / 上一项 | `↓` / `↑`、`j` / `k`、`n` / `p`、`C-n` / `C-p` |
| 第一项 / 最后一项 | `Home` / `End`、`M-<` / `M->` |
| 按名称筛选 | `/` 或 `C-s` |
| 新建文件 / 目录 | `a` / `A` 或 `+`，输入名称，按 `Enter` |
| 重命名选中项 | `R`，输入名称，按 `Enter` |
| 删除选中项 | `D` 或 `Delete`，然后按 `y` |
| 刷新列表 | `g` 或 `r` |
| 打开交互式 shell | `!` |

名称必须是单个路径组件；新建或重命名会拒绝已有名称。**删除是永久操作，不经过废纸篓：**删除目录会递归删除其中内容；删除符号链接只删除链接，不删除其目标。`Esc` 或 `C-g` 取消输入或确认。

### 右侧 Shell

在目录列表或文件预览中按 `!`：右侧打开 shell，键盘焦点直接进入 shell，左侧保留当前选中项。在搜索、筛选或重命名输入框中，`!` 仍是普通字符。

| 操作 | 不使用 tmux | 在 tmux 中 |
| --- | --- | --- |
| 右侧命令运行时切换两侧 | 按 `Ctrl+x`，松开后再按 `o`；也可按 `F6`。在左侧按 `!` 可回到同一个 shell | 使用 tmux 的窗格切换键，默认按 `Ctrl-b` 再按 `o` |
| 返回全宽 `/view` | 输入 `exit`，或在 POSIX shell 的空提示符按 `Ctrl-D` | 退出 shell 即可关闭其 tmux 窗格 |

焦点在 shell 时，`Ctrl+C` 中断其前台命令，不会关闭查看器。退出 shell 后，左侧保留最后浏览的位置，不会跳回启动时的文件。内置分屏会在返回时刷新；在 tmux 中可在左侧按 `r` 刷新目录列表。Windows 请用 `exit`。

shell 的工作目录是正在浏览的目录，或预览文件的父目录。`VIEW_PATH` 保存启动时选中项的绝对路径；无选中项时不设置。之后在左侧浏览不会改变 shell 的工作目录或 `VIEW_PATH`。命令使用你的用户权限执行，不会自动操作选中项，输出也不会发送给模型。

## 文件预览与搜索

源文件变化时预览会重新加载；`r` 可手动刷新。`o` 浏览文件所在目录。搜索不区分大小写，即使跨换行也会高亮匹配。提交空搜索可清除高亮。

| 操作 | 按键 |
| --- | --- |
| 滚动文本；开头 / 结尾 | `↑` / `↓`、`j` / `k`、`PgUp` / `PgDn`、`Space`；`Home` / `End` |
| 关闭换行后水平滚动 | `←` / `→`、`h` / `l` |
| 搜索；输入时下一处 / 上一处 | `/` 或 `C-s`；`C-s` / `C-r` |
| 保持位置；之后下一处 / 上一处 | `Enter`；`n` / `N` |
| 切换换行 / 源码行号 | `w` / `#` |
| 切换 Markdown 源码 / PDF 文本 | `s` |
| 聚焦第一个可见 Markdown 图片 / 返回 | `Enter` 或 `i` / `b` 或 `q` |
| 缩放图片或 PDF；适应 / 实际栅格大小 | `+` / `-`；`0` / `1` |
| 平移图片或 PDF | `↑` / `↓` / `←` / `→`、`h` / `j` / `k` / `l` |
| 图片视图中上一页 / 下一页 PDF | `[` / `]`、`PgUp` / `PgDn` |
| 跳转 PDF 页码 | `g`，输入页码，按 `Enter` |
| 使用 Emacs 编辑文本或 Markdown | `e` |
| 打开交互式 shell | `!` |
| 帮助 / 诊断；返回 | `?` / `d`；`q` 或 `b` |

在 PDF 文本视图中，`PgUp` / `PgDn` 用于滚动文本。行号适用于文本/代码和 Markdown 源码，不适用于渲染后的 Markdown 或 PDF 文本。名称或搜索输入框中，`C-a` / `C-e` 移动到开头 / 结尾，`C-b` / `C-f` 和 `M-b` / `M-f` 按字符 / 单词移动，`C-d` / `M-d` 向前删除，`M-DEL` / `C-w` 删除前一个单词，`C-k` / `C-u` 删除到结尾 / 开头。

### Markdown 饼图

用 `/view` 打开含 Mermaid 饼图代码块的 Markdown 文件。图形终端显示带编号的扇区和可搜索的图例；文字终端只显示图例，保留原始数值与百分比。按 `s` 查看 Markdown 源码。此功能独立于 `/mindmap`。

```mermaid
pie showData title 各阶段工时
    "构建" : 45
    "验证" : 35
    "交付" : 20
```

标签用双引号括起且不能重复；数值为正数，最多两位小数。`showData` 和 `title` 均可省略。不支持的饼图语法、超过 64 个扇区，或宿主关闭 `tui.renderMermaid` 时，保留代码显示。

## 思维导图

直接使用 `/mindmap README.md`，或在渲染或源码 Markdown 预览中按 `x`。导图包含标题、列表、代码块、表格和图片，支持 markmap 风格的 front matter 和折叠注释，并跟随文件变化刷新。支持图形协议的终端显示图片，否则使用框线文本视图。

图形视图默认用**枝干式**：主枝渐细，后代沿用一级分支的颜色（显式设置 `colorFreezeLevel` 时以文件为准）。按 `m` 依次切换**枝干式 → 结构树 → 鱼骨图 → 经典**，保留当前选中节点和折叠状态。结构树适合模块分解；鱼骨图把根节点当作结果，一级子节点当作原因类别，更深层节点当作具体原因。用一个根标题或 front matter 的 `title` 给结果命名。

要指定文件打开时的布局，在 YAML front matter 的 `markmap.layout` 中填 `branch`、`tree`、`fishbone` 或 `classic`。无图形协议时仍以文字树显示层级关系。

| 操作 | 按键 |
| --- | --- |
| 选择节点 / 父节点 / 子节点 | `↑` / `↓` / `←` / `→` 或 `h` / `j` / `k` / `l` |
| 折叠 / 展开选中节点 | `Space` 或 `Enter` |
| 展开到指定深度 / 全部展开 | `1`–`9` / `0` |
| 缩放图片视图 | `+` / `-` |
| 搜索；下一处 / 上一处 | `/`、`C-s` / `C-r`；`n` / `N` |
| 轮换图形布局 | `m` |
| 切换图片 / 文本视图 | `v` |
| 刷新 / 返回一级 | `r` / `q` 或 `Esc` |

所有查看器界面都支持 Emacs 移动组合键：`C-p` / `C-n` 等同于 `↑` / `↓`，`C-b` / `C-f` 等同于 `←` / `→`，`M-v` / `C-v` 等同于 `PgUp` / `PgDn`，`M-<` / `M->` 等同于 `Home` / `End`。`M-` 表示 Alt；macOS 上需将终端配置为发送 Option 作为 Alt。

## 可选工具与配置

| 功能 | 要求或设置 |
| --- | --- |
| PDF | Poppler 工具 `pdfinfo`、`pdftoppm` 和 `pdftotext` 需要位于 `PATH` 中 |
| 编辑 | 终端版 `emacs` 需要位于 `PATH` 中；`e` 编辑真实文件，`C-x C-s` 保存，`C-x C-c` 返回 |
| 图形 | 需要终端图像协议；`PI_VIEW_IMAGES=off` 强制使用文本/标签回退 |
| 图片工作进程 | `PATH` 中需要 Node.js 22.19+，或在 `PI_VIEW_NODE` 中指定可执行文件路径 |
| Quick Open 快捷键 | `PI_VIEW_SHORTCUT`，例如 `ctrl+alt+p` |

安装 Poppler 可使用 `brew install poppler`、`sudo apt install poppler-utils` 或 `choco install poppler`。Windows 上将安装后的 Poppler `Library\bin` 目录加入 `PATH`。安装 Emacs 可使用 `brew install emacs`、`sudo apt install emacs-nox` 或 `choco install emacs`。Emacs 会加载其正常配置，并非沙箱。

启动 OMP 前设置变量；修改变量或安装工具后重启：

```bash
PI_VIEW_SHORTCUT=ctrl+alt+p omp
```

```powershell
$env:PI_VIEW_SHORTCUT = "ctrl+alt+p"
omp
```

如果 Ghostty 截获默认快捷键，请配置转发：

```ini
keybind = super+p=csi:112;9u
```

## 隐私与保存状态

预览不会修改文件或将正文加入模型上下文；智能体仍可通过自身工具独立读取文件。编辑会写入真实文件。Markdown 远程图片默认阻止，按 `f` 再按 `y` 才允许当前预览获取；只批准可信 URL。`r` 不授予网络许可。SVG 外部资源会被拒绝。

成功打开文件时，会话中追加 `pi-view-open` 记录，保存路径而非正文；会话保留策略由宿主决定。源码行号偏好保存在 `pi-view/settings.json`，配置根目录依次使用 `XDG_CONFIG_HOME`、`APPDATA` 或 `~/.config`。卸载不会清除会话记录或此偏好。

## 故障排查

| 现象 | 检查项 |
| --- | --- |
| `/view` 不可用 | 重启 OMP 并检查插件是否启用。 |
| 图片显示为标签 | 运行 `/view --diagnostics`，检查终端协议和 `PI_VIEW_IMAGES=off`。 |
| 远程图片被阻止 | 按 `f`，仅在信任时再按 `y`。 |
| PDF 不可用或没有可搜索文本 | 检查 `PATH` 中的三个 Poppler 工具；扫描件需要 OCR，本插件不提供。 |
| 编辑器启动失败 | 检查 `emacs --version` 和 `PATH`。 |
| 快捷键被截获 | 使用 `/view`，配置 `PI_VIEW_SHORTCUT`，或让终端转发按键。 |

提交 [issue](https://github.com/laiwenhui2006-hub/omp-view/issues) 时，请提供 OMP 版本、操作系统、终端、复现步骤和相关 `/view --diagnostics` 输出；删除私有路径、内容和凭据。

## 许可证

移植自 [pi-view](https://github.com/boonlai/pi-view)，采用 [MIT 许可证](LICENSE)，保留原作者的版权声明。
