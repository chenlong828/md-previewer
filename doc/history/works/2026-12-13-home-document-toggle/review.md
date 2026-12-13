---
layer: history
module: navigation
status: frozen
updated: 2026-12-14
---

# 评审：Home 与文档目录切换（P2）

定级依据：`arch-design-spec` 判定为 **P2**——跨 `CMP-drawer` 与 `CMP-app-shell` 两个组件的接线，扩展 `CMP-drawer#home-refresh` 的兼容契约，新增 `CMP-app-shell#drawer-document-directory` 只读投影；不涉及模块切分/合并、数据所有权迁移、分层依赖或热路径。P2 评审四档中至少列 blocker / decision now / verified sound；本工序另列 hold。

## 1. 结论

**通过**（2026-12-14 用户点验接受，P2 人工门已满足）。本改动相关自动门全绿、无 blocker（多窗口测试保留 2 项既有「定位表格」环境失败，与本改动无关）；工序已归档。SCN-0001 维持 `designed`、REQ-0017 维持 `accepted`，待抽屉整卡验证债收口时统一转；本次 3+1 + Home 专项已跑绿。

## 2. Blocker

无。

证据：

- `--selftest` 152 PASS / 0 FAIL（含 Home 目标 6 分支）。
- `--drawer-test` 52 PASS / 0 FAIL / 2 SKIP（SKIP 为既有 ⌘O 响应链与真实鼠标拖动，不属本改动）。
- `--context-menu-test` 12 PASS；`--multiwindow-test` 其余 10 项 PASS，2 项「定位表格」为既有无头环境失败。
- `./build.sh debug` 的 web 禁边与 Node 92 项通过，Swift 编译与 `.app` 组装通过；后续 `./build.sh` release 构建、release 包内的 selftest 152 项与 drawer-test 52 项同样全绿。

## 3. Decision now

| 决定 | 选项与代价 | 落点 / pinning test |
|---|---|---|
| 第二落点 = 当前文件所在文件夹，并在 Home 与它之间切换 | 否决「按 Home 前的任意抽屉根」：能恢复浏览位置，但需要额外历史状态，且用户明确选文件目录 | `REQ-0017` §2/§4；`--selftest`「Home 目标-已在 Home 且有文件回文档目录」；`--drawer-test`「再按 Home 回到文档所在目录」 |
| 无文件时只在「已在 Home 且无文件可回」置灰，其余仍可回 Home | 否决「无文件一律禁用」：目录模式会失去回 Home，空白窗口的抽屉还可能停在空态且锚点控件隐藏、没有其他设根入口 | `REQ-0017` §2/§4；`--selftest`「Home 目标-已在 Home 且无文件无动作」「目录模式不在 Home 仍可回 Home」；`--drawer-test`「无文件且已在 Home 时 Home 置灰」 |
| 保持房子图标，只改 tooltip/无障碍标签 | 否决「换文档/返回图标」：视觉更明确，但与用户「再按一次房子」的表述不一致、图标会随状态跳动 | `REQ-0017` §2/§4；`--drawer-test`「Home 提示切换为回到文档所在目录」「Home 提示切回 Home 目录」 |
| 文档目录由控制器投影，抽屉不读取 `fileURL` | 否决「抽屉直接读控制器/全局状态」：会破坏抽屉的单向数据边界，并让诊断 `select(url:)` 与真实打开文件混淆 | `CMP-app-shell#drawer-document-directory`；`CMP-drawer` 数据所有权表；`--drawer-test`「文件模式记录了当前文档目录」 |

## 4. Verified sound

| 区域 | 查了什么 / 怎么查 | 结论 |
|---|---|---|
| 纯状态机 | `homeTarget(currentRoot:documentDirectory:homeDirectory:)` 6 个分支：不在 Home、已在 Home 有文件、无文件、nil 根、文档目录=Home、目录模式 | 目标/禁用口径与需求一致；不产生「按了不动」的目标 |
| 按钮状态同步 | `load(root:)`、`rebuildAnchorMenu()`、`setDocumentDirectory(_:)` 三处都会重算；`load` 在换根时同步刷新，不等后台扫描 | 根切换后按钮状态不会滞后到扫描回填 |
| 打开路径回归 | drawer-test 的目录模式、同窗双击、跨层打开、非抽屉打开重锚、下拉框重锚 | 锚点/重锚/双击不重锚均未回归 |
| 头部几何 | drawer-test 的五条头部宽度账 + 锚点控件宽度账 | Home 仍是 22pt 按钮，布局不变 |
| 动画/宽度 | drawer-test 拖拽、夹取、收起后窗宽 | 未触碰宽度路径，全绿 |
| 文档目录投影 | `refreshDrawer` 在 `currentDrawerRoot` guard 之前写入（无根空白窗口也更新）；另存为成功同步 | 目录模式/无文件得到 nil；文件切换得到父目录 |
| 可访问性 | `refreshHomeButton` 始终写 `setAccessibilityLabel`；tooltip 与图片描述在目标变化时同步 | VoiceOver 不再固定读「Home 目录」而实际跳到文档目录 |

## 5. Hold

1. **目录模式的第二次落点**：按下 Home 后无文件可回，按钮置灰；回原目录需展开树或重新打开。用户确认本卡只做「文件所在文件夹」，不记历史根。证据：`REQ-0017` 已知边界 + drawer-test 的无文件分支；已转 `doc/plan/open-questions.md` OQ-8。不阻塞本改动；若后续要一键回原目录，按 OQ-8 方案 a 另立「上次根」需求。
2. **文件目录被删除/改名**：`anchorDrawer` 校验失败静默返回，按钮仍显示可用。证据：既有 `anchorDrawer` 目录校验；本次未新增弹窗/存在性探测。不阻塞，转 `result.md` 已知边界。

## 6. 具体改动审查

- `FileDrawerView` 新增的 `documentDirectoryURL` 是只读投影，不是第二真相；写入口唯一（`setDocumentDirectory`），由控制器调用。符合「数据单家」。
- `homeTarget` 是纯函数，测试直接通过它断言状态机，不需要伪造 UI；视图级行为由 drawer-test 断言，测试面与契约一致。
- 没有新增依赖、没有改桥协议/web 层、没有改文件读写/导出/缩略图；diff 仅涉及抽屉 Home、控制器投影、测试与文档。
- `refreshHomeButton` 只在 tooltip 变化时重建按钮图片，避免每次扫描重建 `NSImage`；状态更新是低频动作，无热路径影响。

## 7. 开放问题

无（目录模式历史根已作为 Hold 记录，不在本工序范围）。
