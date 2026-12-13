---
layer: design
module: navigation
status: designed
updated: 2026-12-14
flow: FLOW-NAV-001
scenario: SCN-0001
domain: 导航
valueStream: 文件抽屉
title: 浏览文件抽屉并打开文档
entries:
  - CMP-drawer/Sources/MDPreview/FileDrawerView.swift#load
  - CMP-drawer/Sources/MDPreview/FileDrawerView.swift#setDocumentDirectory
  - CMP-drawer/Sources/MDPreview/DirectoryTree.swift#scanLevel
  - CMP-drawer/Sources/MDPreview/DirectoryTree.swift#ancestorChain
  - CMP-app-shell/Sources/MDPreview/DocumentWindowController.swift#openDirectory
docs:
  - path: doc/design/architecture.md
    heading: 2.4 文件抽屉与目录模式
  - path: doc/requirements/REQ-0001-file-drawer.md
    heading: 5. 影响场景
  - path: doc/requirements/REQ-0017-home-document-toggle.md
    heading: 5. 影响场景
tests:
  - role: R1
    id: TC-DRAWER-001
  - role: R2
    id: TC-DRAWER-002
  - role: R3
    id: TC-DRAWER-003
  - role: R4
    id: TC-DRAWER-005
  - role: N1
    id: TC-DRAWER-004
---

# 浏览文件抽屉并打开文档

## 1. 场景与价值

用户打开一个 Markdown 或目录后，从左侧抽屉浏览同目录文件：展开目录按层读取、顶部锚点显示父级链、Home 在用户 Home 与当前文档目录之间切换、刷新重扫当前根，双击文件在当前窗口打开。

结果：跨文件浏览不离开当前窗口，目录模式与单窗口模型成立。

本场景不覆盖文件内容读写、Markdown 渲染、图片资源；这些分别归 SCN-0002/0005/0011。

## 2. 入口

- `CMP-drawer#scan-level`：`FileDrawerView.load` / `DirectoryTree.scanLevel`。
- `CMP-drawer#anchor`：`DirectoryTree.ancestorChain` / `DrawerAnchorControl.update`。
- `CMP-app-shell#open-document`：`DocumentWindowController.openDirectory` 进入目录模式。

## 3. 运行序

流程定义：`FLOW-NAV-001`。

1. 打开文件或目录：外部打开默认新窗口；目录模式在当前窗口进入，右侧空白文档。
2. 抽屉装载根层：只扫当前层；过滤隐藏/符号链接/`node_modules`/包目录；文件夹在前，只列可打开 Markdown。
3. 展开目录：同步读取下一层并插入子行；lazy 不预读后代。
4. 锚点：显示根到当前目录的父级链；选中父级重锚；刷新重扫当前根。Home：根不在用户 Home 时切回 Home；已在 Home 且当前有打开文件时切到文件所在文件夹，再按回 Home；没有打开文件时仅保留「回 Home」这一动作，已在 Home 则置灰。
5. 打开：双击文件在当前窗口覆盖打开；脏文档先确认；抽屉双击保持锚点，不重锚到文件所在层。
6. 宽度：拖拽 160–480pt，正文不窄于 320pt；宽度/开合跨窗口记忆。

失败路径：

- 根不可读：扫描抛错，抽屉不显示半棵树。
- 无 Markdown 的目录：仍显示（lazy 语义），展开为空。
- 装载中双击：请求暂存，装载完成后执行，不丢点击。

## 4. 不可变引用

- `architecture.md` §2.4 的锚点/重锚契约与窗口宽度收敛。
- 抽屉双击“同窗覆盖”语义；外部打开“新窗/重锚”语义。
- 目录树过滤：隐藏条目（由 `CMP-drawer#hidden-toggle` 开关控制，默认跳过；开启后按 Finder 口径显示）、符号链接、`node_modules`、包目录整棵跳过。
- Finder 图标来源：`FinderIcon` 单点，树与锚点菜单共用。
- Home 目标只由「当前根 + 当前文档目录（`fileURL` 的父目录，无文件为 nil）+ 用户 Home」决定；抽屉不读取 `fileURL`、不记录任意历史根。

## 5. 测试

| ID | 角色 | 类型 | 执行 | 断言 | 证据 |
|---|---|---|---|---|---|
| TC-DRAWER-001 | R1 | 自动 | `--selftest` | `PASS 目录扫描-lazy 根层装载,子目录未装载` | present（2026-12-14 复跑） |
| TC-DRAWER-002 | R2 | 自动 | `--selftest` | `PASS 锚点链-根到锚点完整父级序列` | present（2026-12-14 复跑） |
| TC-DRAWER-003 | R3 | 自动 | `--drawer-test --dir=<tmp> --fileA=<tmp>/a.md` | `[DRAWER] PASS 双击打开后仍 1 个窗口(同窗覆盖)` | present（2026-12-14 复跑） |
| TC-DRAWER-004 | N1 | 自动 | `--selftest` | `PASS 目录扫描-根不可读抛错` | present（2026-12-14 复跑） |
| TC-DRAWER-005 | R4 | 自动 | `--selftest` + `--drawer-test --dir=<tmp> --fileA=<tmp>/a.md --fileB=<tmp>/sub/b.md` | Home 目标纯逻辑 6 分支；文件模式 文档目录→Home→文档目录→Home 往返（文档目录在锚点的子层）；无文件时不在 Home 仍可回 Home、已在 Home 置灰；tooltip 随目标变化 | present（2026-12-13 新增；2026-12-14 复跑） |

3 正 1 反 + TC-DRAWER-005 均有执行入口；2026-12-14 按本卡逐条复跑全绿（release 包内 selftest 152 PASS / drawer-test 52 PASS / 0 FAIL），用户同日点验接受。因 §6 验证债（真实鼠标拖动 SKIP、最近文件重锚部分覆盖）未清，本卡维持 `designed`；REQ-0017 随本工序归档仍为 `accepted`，待抽屉整卡收口时统一转 `verified` / `delivered`。

## 6. 验证债

- 真实鼠标拖拽在无头环境 SKIP；已由 `--drawer-test` 的边界命中测试与回调数学（`simulateDrawerResizeForDiagnostics`）替代并登记（2026-12-14 复跑仍 SKIP，替身通过）。
- 最近文件/⌘O 打开后的重锚只在 drawer-test 覆盖部分路径；未扩张为独立用例，属已知部分覆盖。

## 7. 变更记录

- 2026-11-04 五态补录，来源：`architecture.md` §2.4、drawer-test、file-drawer/drawer-anchor 工序 result。
- 2026-11-13 过滤口径联动 SCN-0020：隐藏条目可开关（默认行为不变），本场景不新增断言。
- 2026-12-13 新增 REQ-0017：Home 由「回 Home 并置灰」改为「Home ↔ 当前文档目录切换」；新增 TC-DRAWER-005。无文件时按动作可用性置灰，目录模式仍可回 Home。
- 2026-12-14 按本卡逐条复跑全绿并记录；用户点验接受，工序归档。§6 验证债未清，本卡维持 `designed`，REQ-0017 维持 `accepted`。
