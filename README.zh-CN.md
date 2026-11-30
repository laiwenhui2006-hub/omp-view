# omp-view

[English](README.md) · 简体中文

在 [Oh My Pi](https://github.com/can1357/oh-my-pi) 终端里浏览目录、阅读 Markdown、代码和 PDF，也可以直接把 Markdown 展开成思维导图。预览本地文件不会把文件正文加入模型上下文。

## 安装

需要 **OMP 19.3.x** 和 **Node.js 22.19 或更高版本**。本插件由 [pi-view](https://github.com/boonlai/pi-view) 移植而来，不适用于原版 Pi。

```bash
git clone https://github.com/laiwenhui2006-hub/omp-view.git
cd omp-view
npm ci
npm run build
omp plugin link .
```

重启 OMP，输入 `/view README.zh-CN.md` 即可阅读本文。`omp plugin link .` 链接的是当前目录，请保留这份源码；更新时在该目录拉取代码并重新安装依赖、构建，再重启 OMP。

## 从哪里开始

| 想做什么 | 命令或按键 |
| --- | --- |
| 挑选本次会话提到或打开过的文件 | `/view`，输入路径或从最近文件中选择 |
| 浏览当前目录 | `/view .` |
| 打开文件，包括路径中有空格的文件 | `/v src/index.ts` 或 `/view "design files/mockup.png"` |
| 阅读 Markdown 思维导图 | `/mindmap README.zh-CN.md`；也可在 Markdown 预览中按 `x` |
| 查看终端图像协议和 PDF 工具状态 | `/view --diagnostics` |
| 查看完整按键帮助 | 在预览中按 `?` |

**目录导航。** 目录排在文件前面，图标跟随 OMP 主题。用方向键或 `Ctrl+P` / `Ctrl+N` 上下选择，`Enter` 打开，`/` 按名称筛选。`q` 或 `Esc` 每次只退一级，并恢复刚才的筛选和选中项；在最外层才关闭。`Ctrl+C` 可直接关闭整个预览。

**文件管理。** 在目录中按 `a` 新建文件、`A` 新建目录、`R` 重命名。按 `D` 后需要再按 `y` 确认删除。**删除不经过废纸篓，删除目录会一并删除其中的内容。** `Esc` 可取消确认。

**阅读与编辑。** `Ctrl+S` 开始搜索，输入关键字后用 `Ctrl+S` / `Ctrl+R` 查找下一个或上一个匹配。`s` 切换 Markdown 源码或 PDF 文本，`#` 切换源码行号。安装终端版 Emacs 后，可以按 `e` 编辑当前文本文件；`Ctrl+X Ctrl+S` 写入原文件，`Ctrl+X Ctrl+C` 返回预览。

## 可选工具与限制

- **图像：** 支持 PNG、JPEG、GIF 静态首帧、WebP 和 SVG。终端不支持内联图形时显示图像标签；启动前设置 `PI_VIEW_IMAGES=off` 可主动使用文本模式。图片处理需要在 `PATH` 中找到 `node`，也可用 `PI_VIEW_NODE` 指定。
- **PDF：** 需要 Poppler 的 `pdfinfo`、`pdftoppm` 和 `pdftotext`。macOS 可用 `brew install poppler`，Debian / Ubuntu 可用 `sudo apt install poppler-utils`。纯文本终端可读提取出的文字，但不会对扫描件进行 OCR。
- **网络与记录：** Markdown 远程图片默认不下载。只有信任来源时才按 `f`，再按 `y` 允许请求。成功打开文件后，会话记录保存路径而非正文。预览不阻止智能体通过其他工具自行读取文件。
- **输入：** 使用键盘导航，OMP 19.3 不向此扩展传递鼠标滚轮事件。

开发检查：`npm run check` 做类型检查；`npm test` 需要 `bun` 在 `PATH` 中。更多按键、设置和故障排查见[英文手册](README.md#keyboard-controls)。

## 许可证

本项目采用 [MIT License](LICENSE)，保留上游作者的版权声明。
