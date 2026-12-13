---
layer: history
module: navigation
status: frozen
updated: 2026-12-14
---

# 工序结果：Home 按钮在 Home 与当前文档目录之间切换（P2）

## 1. 结论

- Home 按钮改为双向快捷入口：根不在用户 Home 时回 Home；已在 Home 且当前有打开文件时切到该文件所在文件夹；再按一次回 Home。
- 没有打开文件（目录模式 / 新建空白）时只保留「回 Home」这一动作：根不在 Home 仍可用；已在 Home 时无目标、按钮置灰。按钮可用性 = 目标动作存在，不再只看「是否已在 Home」。
- 保持房子图标；目标为文档目录时 tooltip 与无障碍标签改为「回到文档所在目录」，回 Home 时恢复「回到当前用户 Home 目录」。
- 当前文档目录由窗口控制器以 `fileURL` 的父目录投影给抽屉（`refreshDrawer` + 另存为成功），抽屉不读取 `fileURL`、不记录任意历史根；重锚仍走既有 `onAnchorSelected` 路径。

## 2. 状态机

| 当前根 | 有打开文件 | 文档目录 | Home 目标 | 按钮 |
|---|---|---|---|---|
| ≠ Home | 任意 | 任意 | Home | 可用 |
| = Home | 有 | ≠ Home | 文档目录 | 可用 |
| = Home | 有 | = Home | 无 | 置灰 |
| = Home | 无 | — | 无 | 置灰 |
| nil（空白窗口尚无根） | 无 | — | Home | 可用（给抽屉设根） |

## 3. 落点

| 文件 | 改动 |
|---|---|
| `Sources/MDPreview/FileDrawerView.swift` | 新增 `documentDirectoryURL` 投影、`setDocumentDirectory(_:)` 写入口、纯函数 `homeTarget(currentRoot:documentDirectory:homeDirectory:)`；`refreshHomeButton()` 统一可用性/tooltip/无障碍标签；`homeAction()` 按目标回调；诊断入口扩展 |
| `Sources/MDPreview/DocumentWindowController.swift` | `refreshDrawer()` 先投影 `fileURL` 的父目录；另存为成功后同步投影 |
| `Sources/MDPreview/Selftest.swift` | 新增 Home 目标纯逻辑 6 分支 |
| `Sources/MDPreview/main.swift` | drawer-test Home 切换、无文件可用/置灰、提示文案断言 |
| `doc/design/components/CMP-drawer/spec.md` | `#home-refresh` 契约、入口、数据所有权与验证计划 |
| `doc/design/components/CMP-app-shell/spec.md` | 新增 `#drawer-document-directory` 投影契约与验证 |
| `doc/design/architecture.md` | §2.4 锚定契约补 Home 双向语义与投影边界 |
| `doc/design/scenarios/navigation/file-drawer/browse-and-open/scenario.md` | 运行序、不可变引用、TC-DRAWER-005 |
| `doc/requirements/REQ-0017-home-document-toggle.md` | 需求卡 |
| `README.md` | 文件抽屉能力描述补「Home 在 Home 与当前文档目录之间切换」 |
| `doc/README.md` / `doc/plan/roadmap.md` | 需求卡与工序入口 |

## 4. 验证

| 门 | 命令 | 结果 |
|---|---|---|
| Web 门禁 + debug 构建 | `./build.sh debug`（web build + 禁边 + Node 测试） | 92/92 Node 测试通过；Swift debug 编译与 app 组装通过 |
| Release 构建 | `./build.sh` | web + 禁边 + Node 92 项 + release Swift + app 组装/签名通过 |
| 无头自检（release 包内） | `dist/MDPreview.app/Contents/MacOS/MDPreview --selftest` | **152 PASS / 0 FAIL**（新增 6 项 Home 目标） |
| 抽屉集成（release 包内） | `--drawer-test --dir=/tmp/mdp-home-toggle --fileA=…/a.md --fileB=…/sub/b.md --fileC=…/c.md` | **52 PASS / 0 FAIL / 2 SKIP**（新增 12 项；SKIP 为既有 ⌘O 响应链与真实鼠标拖动） |
| 右键回归 | `--context-menu-test` | 12 PASS |
| 多窗口回归 | `--multiwindow-test --fileA=… --fileB=…` | 10 PASS / 2 FAIL；2 项均为既有「定位表格」无头环境失败（2026-10-21 已用改动前二进制对照确认与抽屉无关） |
| 代码评审 | `history/works/2026-12-13-home-document-toggle/review.md` | blocker 0 / decision 4（已落测试）/ hold 2（已转边界说明） |

## 5. 已知边界

- 目录模式（无打开文件）下按下 Home 后按钮置灰，回到原目录仍需展开树或重新打开；本卡按用户确认不引入「上次根」记录。已转 [OQ-8](../../../plan/open-questions.md)；若后续要一键回原目录，应作为独立能力（历史根）设计。
- 当前文档所在目录只由控制器投影写入；后续新增改变 `fileURL` 的路径必须同时调用 `refreshDrawer` 或 `setDocumentDirectory`，否则 Home 第二落点会滞后。
- 文件所在目录被删除/改名时，`anchorDrawer` 的目录校验静默失败，按钮仍显示可用；不新增弹窗。

## 6. 收口

- 2026-12-14 用户真机点验接受：打开深层文件 → Home → Home 回文档目录；目录模式/空白窗口 Home 仍回 Home；已在 Home 且无文件时置灰；tooltip 文案随状态变化。
- SCN-0001 已按 3+1 + Home 专项复跑全绿并记录；因 §6 验证债未清，场景维持 `designed`，REQ-0017 维持 `accepted`（随抽屉整卡收口统一转）。本工序 `closed`，归档 `history/works/`。
- 未决：OQ-8（目录模式无「上次根」）仍开放；抽屉场景的验证债收口不在本工序范围。
