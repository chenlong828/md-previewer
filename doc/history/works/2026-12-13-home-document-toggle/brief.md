---
layer: history
module: navigation
status: frozen
updated: 2026-12-14
---

# 工序 brief：Home 按钮在 Home 与当前文档目录之间切换（功能 / P2）

> 需求卡：[REQ-0017](../../../requirements/REQ-0017-home-document-toggle.md)。本页是执行记录；why / 非目标 / 验收以卡为准。
> 2026-12-14 用户点验接受，工序 closed 并归档。

## 1. 问题与目标

用户在抽屉里按下 Home 后，根目录变成用户 Home；此前浏览的深层目录（通常就是当前打开文件所在文件夹）没有快捷返回入口，只能逐层展开或重新打开文件。现有 Home 按钮在「已在 Home」时直接置灰，第二次动作不存在。

目标：Home 按钮在「用户 Home」与「当前打开文件所在文件夹」之间来回切换；没有打开文件时，只在「已在 Home 且无动作」时置灰，其余情况仍可回 Home。

## 2. 已确认决策（用户 2026-12-13 三选一）

| 问题 | 选择 |
|---|---|
| 第二次按的落点 | **当前打开文件所在文件夹**；在 Home 与该文件夹之间来回切换（不记录按 Home 前的任意抽屉根） |
| 没有打开文件时 | **只在「已在 Home 且无文件可回」时禁用**；其余情况仍可回 Home。目录模式（⌘⇧O）与新建空白窗口（⌘N）属于无文件场景，仍可用 Home |
| 按钮外观 | **保持房子图标**；目标为文档目录时只改 tooltip/无障碍标签为「回到文档所在目录」 |

## 3. 现状与设计

现状：

- `FileDrawerView` 持有 `rootURL`（抽屉根）；`homeButton` 的 `isEnabled` 在 `rebuildAnchorMenu()` 里按 `rootURL != homeURL` 计算，`homeAction()` 恒回调 `onAnchorSelected(homeURL)`。
- `DocumentWindowController` 持有 `fileURL`；`refreshDrawer()` 由 `currentDrawerRoot()`（目录模式 = 打开的目录，文件模式 = 最近锚定）驱动 `drawerView.load(root:)`。
- 抽屉视图不知道「当前打开文件」；`selectedURL` 只是高亮定位，诊断也会直接调用 `select(url:)`，不能作为当前文档的权威来源。

设计（单点状态机，纯函数可测）：

```
homeTarget(currentRoot, documentDirectory, homeDirectory):
    if currentRoot == homeDirectory:
        return (documentDirectory != nil && documentDirectory != homeDirectory)
            ? documentDirectory : nil
    return homeDirectory
```

- 抽屉新增 `documentDirectoryURL` 投影与 `setDocumentDirectory(_:)` 写入口；控制器在 `refreshDrawer()` 与另存为成功后写入 `fileURL?.deletingLastPathComponent()`。抽屉不读取 `fileURL`、不推断当前文档。
- `refreshHomeButton()` 统一计算 `isEnabled`、tooltip、无障碍标签；`rebuildAnchorMenu()`、`load(root:)`、`setDocumentDirectory(_:)` 调用它。
- `homeAction()` 改为 `guard let target = homeTarget else { return }` 后回调 `onAnchorSelected(target)`，沿用既有重锚路径；不改控制器重锚契约。
- 文件所在目录 == Home 时没有可用目标（避免重复动作），按钮不可用；目录不存在时沿用 `anchorDrawer` 的目录校验静默失败。

状态表：

| 当前根 | 有打开文件 | Home 目标 | 按钮 |
|---|---|---|---|
| ≠ Home | 有 | Home | 可用（提示「回到当前用户 Home 目录」） |
| = Home | 有，文档目录 ≠ Home | 文档目录 | 可用（提示「回到文档所在目录」） |
| = Home | 有，文档目录 = Home | 无 | 置灰 |
| ≠ Home | 无 | Home | 可用（目录模式仍可回 Home） |
| = Home | 无 | 无 | 置灰 |
| nil（空白窗口尚无根） | 无 | Home | 可用（Home 给抽屉设根） |

## 4. 影响与契约

- 组件：`CMP-drawer`（Home 状态机、按钮状态与提示、诊断入口）与 `CMP-app-shell`（把当前 `fileURL` 的父目录投影给抽屉；`refreshDrawer`/另存为两处接线）。
- 公开契约：`CMP-drawer#home-refresh` 扩展为「Home ↔ 文档目录切换」；新增抽屉写入口 `setDocumentDirectory(_:)` 与纯函数 `homeTarget(currentRoot:documentDirectory:homeDirectory:)` 作为测试面。
- 不受影响：锚点父级链与重锚、抽屉双击不重锚、lazy 扫描/过滤、宽度/开合、目录模式进入退出、编辑器/导出/缩略图、JS 桥协议与 web 层。

## 5. 任务

| ID | 任务 | 类型 | 组件 | 状态 |
|---|---|---|---|---|
| T1 | 需求卡、场景断言、工序 brief 与契约更新 | design/doc | — | 完成 |
| T2 | `FileDrawerView` Home 目标状态机 + 按钮状态/提示 + 文档目录写入口 | change | CMP-drawer | 完成 |
| T3 | `DocumentWindowController` 投影当前文档目录（`refreshDrawer` + 另存为） | change | CMP-app-shell | 完成 |
| T4 | `selftest` 纯逻辑用例 + `drawer-test` 切换/无文件/提示断言 | change | CMP-drawer | 完成 |
| T5 | 组件规格、架构、README、路线图同步；result/review 收口 | doc | — | 完成 |

## 6. 验收

- `--selftest`：Home 目标纯逻辑 6 个分支（不在 Home 有/无文件、已在 Home 有文件、文档目录 = Home、已在 Home 无文件、根为 nil）。
- `--drawer-test`：文件模式按 Home → Home，再按 → 文档目录，再按 → Home；无文件时不在 Home 仍可回 Home、已在 Home 置灰；tooltip 随目标变化；既有 40+ 项不回归。
- `--multiwindow-test` / `--context-menu-test` 不回归（抽屉头部按钮几何不变）。
- `./build.sh` debug 通过并组装可运行 `.app`；release 构建可后续统一做。
- 人工：真实窗口点验两次 Home 的往返与提示。

## 7. 非目标

- 不记录任意历史抽屉根；不新增后退/前进按钮。
- 不改目录模式「按下 Home 后无文件可回」的已知边界（回到原目录仍需展开树或重新打开）。
- 不改 Home 图标（保持房子），不新增主菜单/快捷键入口。
- 不改桥协议、web 层、导出、文件监视。
