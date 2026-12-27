# MDPreview

**macOS 上的 Typora 风格 Markdown 编辑器。** 打开即写，所见即所得，不需要预览分栏；也可以把代码文件当作只读文档来阅读。

![macOS 14.4+](https://img.shields.io/badge/macOS-14.4%2B-black) ![Swift + WKWebView](https://img.shields.io/badge/Swift-AppKit%20%2B%20WKWebView-blue) ![License MIT](https://img.shields.io/badge/license-MIT-green)

<p align="center">
  <img src="assets/readme/features-1.png" alt="MDPreview 真实渲染：标题、行内语法、表格、数学公式与 Mermaid 图表" width="100%">
</p>
<p align="center"><sub>真实渲染：标题、行内语法、表格、数学公式与 Mermaid</sub></p>

<p align="center">
  <img src="assets/readme/features-2.png" alt="MDPreview 真实渲染：Swift/Python 代码块、任务列表、引用与分割线" width="100%">
</p>
<p align="center"><sub>真实渲染：代码块、任务列表、引用与分割线</sub></p>

MDPreview 用 Swift/AppKit 做原生外壳，用本地 WKWebView 承载 [Milkdown](https://milkdown.dev)（ProseMirror）编辑器。文件、窗口和菜单交给 macOS，排版和编辑体验交给 Web；文档解析、图片读取、代码高亮与导出都在本机完成，启动和核心功能不依赖网络。

## 主要功能

### 写作：在排版结果上直接编辑

- **所见即所得 Markdown**：在渲染结果上直接编辑，支持 CommonMark + GFM 的标题、段落、引用、有序/无序列表、任务列表、表格、删除线、行内代码、代码块、链接、图片与分割线。
- **格式命令**：由同一份命令表驱动，格式菜单覆盖加粗、斜体、删除线、行内代码、链接、标题 1–3、正文、引用、列表、代码块、数学公式块、分割线与插入表格；表格内右键还提供行列操作。
- **表格结构编辑**：光标在表格内时，可在格式菜单或表格右键菜单插入/删除行、列和整表；右键会先把光标定位到点击的单元格，操作作用于点击的行/列，插入后光标进入新单元格。
- **源码模式与查找**：`⌘/` 在渲染结果与 Markdown 原文之间切换，保存取一致内容；`⌘F` 查找并显示当前/总数，`⌘G` / `⌘⇧G` 跳转，渲染模式、源码模式和代码视图都能用。
- **链接交互**：链接悬停出现「编辑 / 访问链接」，单击在原地展开 Markdown 源码编辑，`Command+单击` 直接访问；网页、邮件和电话交给系统默认应用，本地 Markdown/代码文件在应用内打开。
- **状态栏**：底部显示词数/字符数（代码文档为行数/字符数）、当前状态（就绪/已修改/源码模式/只读语言），调整缩放时显示比例。

### 公式、图表与图片

- **数学公式**：KaTeX 行内公式与块级公式，随主题切换配色。
- **Mermaid 图表**：支持流程图、时序图、饼图等常见图表；点击图表可修改源码，失焦后重绘。
- **图片工作流**：支持 `⌘V` 粘贴位图、拖入图片文件和「格式 → 插入图片」；图片落到文档所在目录下的 `resource/<文档名>/`，可点击图片编辑其 Markdown 源码，关闭文档时自动清理未再引用的图片。相对路径、含空格和中文的路径都能加载。

### 代码阅读

- **只读代码视图**：打开代码文件时不进入编辑器，以只读高亮源码呈现；文件不会被修改，也不会产生脏标记或保存提示。
- **45 种语言**：覆盖 Swift、Objective-C、C/C++、C#、Java、Kotlin、Go、Rust、Python、Ruby、PHP、JavaScript/TypeScript、JSX/TSX、Dart、Scala、Haskell、Lean 4、Elixir、Lua、Perl、R、Shell、PowerShell、SQL、HTML/XML/CSS/SCSS/Sass/Less、JSON/YAML/TOML/INI、Diff、GraphQL、Protocol Buffers、Groovy、Dockerfile、Makefile、CMake、Vim script 等。新增的 Lean 4 语法由仓库自带，不依赖编辑器生态更新。
- **阅读辅助**：行号（可全局开关）、软换行、当前行高亮；按扩展名自动识别语言，也可在「视图 → 高亮语言」手动切换或关闭高亮。
- **大文件保护**：超过 512 KB 的代码文件自动降级为纯文本并关闭高亮，状态栏标注原因；行号与软换行仍然可用。

### 文件导航与窗口

- **文件抽屉**：左侧可拖拽宽度的文件树，按层懒加载，只列可打开的文件（Markdown 与受支持的代码文件，目录照常展开）；支持父级锚点、Home（在 Home 与当前文档目录之间切换）、刷新、显示/隐藏隐藏文件与隐藏目录，宽度和开合状态跨窗口记忆。
- **目录模式**：直接打开一个文件夹时，右侧留空，抽屉成为唯一导航面；双击文件在当前窗口打开，目录模式自动退出。
- **文档缩略图**：Markdown 渲染面和只读代码面右侧提供整页缩略图；滚动时视口框同步，点击或拖动视口框可直接定位，长文按固定宽度裁切并保持进度跟手。可在「视图 → 显示文档缩略图」开关，偏好跨窗口记忆。
- **多窗口与最近文件**：单进程、单 Dock 图标、每文档独立窗口；⌘O/最近文件在当前窗口替换，Finder/命令行/拖放打开的文档默认新建窗口。Dock 图标右键菜单直接列出已打开窗口，当前窗口带勾选，点击即切换。
- **原生文件操作**：外部修改监听（干净时自动重载，本地有未保存修改时询问「保留我的修改 / 重新加载」）；关闭窗口或退出前对脏文档逐个确认；右键菜单可对已保存文件拷贝完整路径，或用 Finder 定位当前文件。

### 输出与外观

- **导出与打印**：Markdown 可导出完整文档 PDF（长文不截断）、独立 HTML（样式内联）和系统打印；代码文档可导出 PDF、打印，HTML 导出不可用。
- **外观**：跟随系统、锁定浅色或锁定深色；缩放比例跨窗口保留。
- **宽度策略**：正文跟随窗口宽度，最小宽度 860px；窗口更窄时出现横向滚动，避免表格和代码被压到不可读。

<p align="center">
  <img src="assets/readme/code.png" alt="MDPreview 只读查看项目源码，右侧显示全文缩略图" width="100%">
</p>
<p align="center"><sub>代码只读查看：以项目 Swift 源码为例，行号、软换行与全文缩略图</sub></p>

## 快速开始

要求：macOS 14.4+（Mermaid 13 需要 Safari 17.4+）、Xcode/Swift 5.9+、Node.js 22.12+（仅构建前端资源时需要）、SwiftLint（`brew install swiftlint`）。

```bash
git clone https://github.com/chenlong828/md-previewer.git
cd md-previewer
./build.sh
open dist/MDPreview.app --args /path/to/note.md
```

`build.sh` 会先打包前端资源，执行 ESLint、内核分层检查与 Node 测试，再执行 SwiftLint 与 Swift 编译并组装 `dist/MDPreview.app`；任一门禁失败都会中断构建。

传入目录会进入抽屉导航模式：

```bash
open dist/MDPreview.app --args /path/to/folder
```

## 快捷键

| 分类 | 操作 | 快捷键 |
| --- | --- | --- |
| 文件 | 新建 / 打开 / 打开文件夹 | `⌘N` / `⌘O` / `⌘⇧O` |
| 文件 | 保存 / 另存为 | `⌘S` / `⌘⇧S` |
| 文件 | 导出 PDF / 导出 HTML / 打印 | `⌘E` / `⌘⇧H` / `⌘P` |
| 文件 | 关闭窗口 / 在 Finder 中显示 | `⌘W` / `⌘R` |
| 编辑 | 撤销 / 重做 | `⌘Z` / `⌘⇧Z` |
| 编辑 | 查找 / 查找下一个 / 查找上一个 | `⌘F` / `⌘G` / `⌘⇧G` |
| 格式 | 加粗 / 斜体 / 删除线 / 行内代码 / 链接 | `⌘B` / `⌘I` / `⌘⇧X` / `⌘⇧C` / `⌘K` |
| 格式 | 标题 1 / 2 / 3 | `⌘1` / `⌘2` / `⌘3` |
| 格式 | 引用 / 无序列表 / 有序列表 | `⌘⇧B` / `⌘⇧7` / `⌘⇧8` |
| 格式 | 代码块 / 数学公式块 / 插入表格 | `⌘⌥C` / `⌘⌥M` / `⌘⌥T` |
| 格式 | 分割线 | `⌘⇧-` |
| 视图 | 源码模式 / 文件抽屉 | `⌘/` / `⌘\` |
| 视图 | 放大 / 缩小 | `⌘+` / `⌘-` |

表格行列操作、显示行号、缩略图、高亮语言、外观切换和「实际大小」在对应菜单中操作；文档右键菜单提供拷贝文件路径、Finder 定位和表格行列命令。

## 架构

```text
Swift/AppKit 壳                             WKWebView 内核（本地资源，无网络依赖）
窗口 · 菜单 · 文件 IO · 偏好 · 导出  ←→  transport → contract → shared / semantics
                                           document · editor · code · find · output
                                           media · minimap
```

Markdown 解析与排版复用 Milkdown/remark 生态；Swift 与前端通过 v2 桥协议通信，所有能力经统一 op 清单寻址，壳侧不拼 JavaScript 命令字符串。前端内核按 transport / contract / shared / semantics / 功能组件分层，import 边由 `web/check-kernel.mjs` 守门，可脱离 WebView 在 Node 下独立测试。文件读写、脏标记和窗口由原生壳负责，前端只处理编辑、渲染与导出内容生成。

## 开发与自检

```bash
./build.sh debug
./.build/debug/MDPreview --selftest
./.build/debug/MDPreview --context-menu-test
cd web && npm run verify
./tools/check-swiftlint.sh
```

多窗口、Dock 菜单、抽屉和截图另有 `--multiwindow-test`、`--dockmenu-test`、`--drawer-test`、`--screenshot` 入口，详见[诊断组件规格](doc/design/components/CMP-diagnostics/spec.md)。

## 文档

- [项目文档索引](doc/README.md)
- [架构设计](doc/design/architecture.md)
- [组件规格](doc/design/components)
- [需求](doc/requirements)
- [场景](doc/design/scenarios)
- [已归档工序](doc/history/works)

## 已知边界

- 仅支持 macOS 14.4+，不是跨平台编辑器。
- 一个窗口一个文档，不提供多标签（有意为之）；目录模式占用一个窗口。
- 文件抽屉的 Home 在文件模式下可在 Home 与当前文档目录之间往返；目录模式没有打开文件，按 Home 回到用户目录后，需展开树或重新打开目录才能回去。
- 代码文件只读，不支持编辑、保存、LSP 或代码折叠。
- Markdown 保存恒为 UTF-8 并补尾换行；读取时优先 UTF-8，失败回退 GB18030，不提供编码选择。
- 正文最小宽度 860px；窗口更窄时出现横向滚动，不压缩排版。
- 图片存放在文档所在目录下的 `resource/<文档名>/`，移动文档时需要连同该目录一起移动。
- 独立 HTML 导出内联样式，但图片仍是本地 `file://` 引用，不是自包含单文件。
- 不提供自动保存、版本历史与文件锁；关闭/退出时对未保存内容确认。
- 不提供插件市场、自定义主题编辑器、云同步或协作编辑。

## License

[MIT](LICENSE)
