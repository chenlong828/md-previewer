<!-- 文档树导航页：位于文档根，不属五态中的任何一态，故不带 layer/status frontmatter -->

# 文档导航

本树按「五态分离」组织：位置即状态。分层规则见 `.agents/skills/doc-layout-spec`（技能不在文档树内）。

## 当前实际存在的结构

```
doc/
├── README.md
├── requirements/                       ← 需求：为什么做
│   ├── REQ-0001-file-drawer.md
│   ├── REQ-0002-editing.md
│   ├── REQ-0003-image.md
│   ├── REQ-0004-persistence.md
│   ├── REQ-0005-export.md
│   ├── REQ-0006-windows.md
│   ├── REQ-0007-diagnostics.md
│   ├── REQ-0008-appearance.md
│   ├── REQ-0009-code-view.md
│   ├── REQ-0010-code-view-line-numbers.md
│   ├── REQ-0011-document-minimap.md
│   ├── REQ-0012-copy-file-path.md
│   ├── REQ-0013-reveal-in-finder.md
│   ├── REQ-0014-file-drawer-hidden-toggle.md
│   ├── REQ-0015-dock-menu-window-switch.md
│   ├── REQ-0016-link-interaction.md
│   └── REQ-0017-home-document-toggle.md
├── plan/                               ← 调度：接下来做什么
│   ├── roadmap.md
│   ├── risks.md
│   └── open-questions.md
├── design/                             ← 真相：系统现在是什么
│   ├── architecture.md
│   ├── components/
│   │   ├── CMP-app-shell/spec.md
│   │   ├── CMP-document-io/spec.md
│   │   ├── CMP-editor/spec.md
│   │   ├── CMP-drawer/spec.md
│   │   ├── CMP-image/spec.md
│   │   ├── CMP-export/spec.md
│   │   ├── CMP-code-view/spec.md
│   │   ├── CMP-kernel-transport/spec.md   ← 内核分层（v2, 2026-11-04）
│   │   ├── CMP-kernel-contract/spec.md
│   │   ├── CMP-kernel-semantics/spec.md
│   │   ├── CMP-kernel-document/spec.md    ← 七个功能组件
│   │   ├── CMP-kernel-editor/spec.md
│   │   ├── CMP-kernel-code/spec.md
│   │   ├── CMP-kernel-find/spec.md
│   │   ├── CMP-kernel-output/spec.md
│   │   ├── CMP-kernel-media/spec.md
│   │   ├── CMP-kernel-minimap/spec.md     ← 缩略图实现组件
│   │   ├── CMP-minimap/spec.md            ← 缩略图领域能力
│   │   └── CMP-diagnostics/spec.md
│   └── scenarios/
│       ├── editing/document-lifecycle/   ← 6 个
│       ├── editing/rich-editing/         ← 6 个
│       ├── editing/appearance/           ← 1 个
│       ├── media/image/                  ← 2 个
│       ├── navigation/file-drawer/       ← 2 个
│       ├── navigation/windows/           ← 2 个
│       ├── navigation/in-document/       ← 1 个
│       ├── output/export/                ← 1 个
│       └── diagnostics/troubleshooting/  ← 1 个
├── works/                              ← 执行：正在做什么
│   ├── 2026-10-20-file-drawer/         ← 文件抽屉（收口中）
│   ├── 2026-10-22-drawer-anchor-and-resize/ ← 抽屉锚点与宽度（收口中）
│   ├── 2026-10-22-doc-split/           ← design 文档下沉（执行中）
│   ├── 2026-11-04-kernel-core-split/   ← 内核核心拆分（执行中）
│   ├── 2026-11-04-scenario-inventory/  ← 已实现场景/组件清点（执行中）
│   └── 2026-11-20-dock-window-menu/    ← Dock 右键菜单切换窗口（执行中）
└── history/                            ← 记忆：怎么走到这里的
    ├── decisions/
    ├── works/                          ← 已归档工序（含 app-icon、code-file-view、code-view-line-numbers、document-minimap、minimap-long-crop、copy-file-path、reveal-in-finder、table-row-context-menu、drawer-hidden-toggle、link-interaction、home-document-toggle）
    └── pitfalls.md
```

- **反占位**：`requirements/`、`design/components/`、`design/scenarios/` 均有真实卡片；`design/scenarios/_index.md` 为生成物，生成器接入前不手建；不预建空目录。
- **全局设计文档**：`architecture.md` 用 `status: current`；本地 `doc-layout-spec` 已补「全局设计文档 | draft / current」状态行（2026-11-04 项目内扩展，主本未动）。
- **组件与场景**：组件规格带 `component: CMP-xxx`，状态 `planned/active/retired`；场景带 `flow` 与 `scenario: SCN-xxxx`，状态 `draft/designed/verified/deprecated`。
- **内核分层**：`CMP-kernel-transport` / `-contract` / `-semantics` + 七个功能组件（document/editor/code/find/output/media/minimap），依赖单向、由 `web/check-kernel.mjs` 守门；`CMP-image` 收缩为落盘/布局/GC 执行与 NodeView，路径语义移交 `CMP-kernel-semantics`。
- **需求状态纪律**：新需求卡先 `accepted`；只有影响场景全部 `verified`，才转 `delivered`。当前 11 张 `accepted`（含 REQ-0014 / REQ-0015 / REQ-0017）、REQ-0009～REQ-0013 与 REQ-0016 已 `delivered`，验证债见各场景卡 §6。
- **缩略图已交付**：REQ-0011 / SCN-0017 / `CMP-minimap` 为已交付能力；实现归 `CMP-kernel-minimap`，Markdown/代码只读快照工厂归 `CMP-kernel-editor` / `CMP-kernel-code`，偏好归 `CMP-app-shell`。自动门与用户验收均通过（见 [归档 brief](history/works/2026-11-04-document-minimap/brief.md)）；2026-11-05 长文 120px 裁切与视口 1:1 跟手补丁已由用户确认并归档（见 [归档 brief](history/works/2026-11-05-minimap-long-crop/brief.md)）。
- **链接交互已交付**：REQ-0016 / SCN-0022；链接悬停「编辑 / 访问链接」、单击原地展开 Markdown 源码、Command+单击访问；网页交默认浏览器，本地 md/代码仍在应用内。用户 2026-11-28 点验通过，见 [归档 result](history/works/2026-11-27-link-interaction/result.md)。
- **Home 与文档目录切换已点验**：REQ-0017（`accepted`；SCN-0001 整卡验证债未清）；Home 在用户 Home 与当前文档目录之间往返，无文件时按动作可用性置灰，tooltip/无障碍标签随目标变化。用户 2026-12-14 点验通过，见 [归档 result](history/works/2026-12-13-home-document-toggle/result.md)。
- **文档右键文件操作已交付**：REQ-0012 / SCN-0018（拷贝路径，2026-11-05 用户验收）、REQ-0013 / SCN-0019（Finder 定位）；两项均只对已保存文件出现；自动门见 [拷贝路径 brief](history/works/2026-11-05-copy-file-path/brief.md) 与 [Finder 定位 brief](history/works/2026-11-06-reveal-in-finder/brief.md)。

## 阅读顺序

1. **要了解“为什么做”** → `requirements/`：17 张需求卡，从 [REQ-0001 文件抽屉](requirements/REQ-0001-file-drawer.md) 到 [REQ-0017 Home 与文档目录切换](requirements/REQ-0017-home-document-toggle.md)；每张写场景、价值、非目标与影响场景。
2. **要了解“接下来修什么”** → [plan/roadmap.md](plan/roadmap.md)：工序总览与状态。
3. **要了解“哪些风险在悬着”** → [plan/risks.md](plan/risks.md)；跨工序未决问题查 [plan/open-questions.md](plan/open-questions.md)。
4. **要了解系统现状** → [design/architecture.md](design/architecture.md)（安全/行为取舍、桥协议）；组件契约从 `design/components/` 进入，诊断面见 [CMP-diagnostics](design/components/CMP-diagnostics/spec.md)。
5. **要看用户旅程** → `design/scenarios/`：22 个场景，按 领域/价值流/场景 分层；每个带入口、运行序、3+1 测试与验证债。
6. **要领取一个任务** → `works/<工序ID>/brief.md`，从 roadmap 表进入对应工序目录；新工序按 brief/result 模板写，P1/P2 另加 `review.md`。
7. **要做平台壳或动桥协议** → 先读存档 [history/decisions/2026-10-21-editor-kernel-spec.md](history/decisions/2026-10-21-editor-kernel-spec.md)：内核/壳分界、桥协议 v2 契约与迁移方案（2026-10-21 评审暂缓，恢复时从存档重启工序）。
8. **要查历史结论或踩过的坑** → `history/decisions/`、`history/works/`、[history/pitfalls.md](history/pitfalls.md)。

## 约定

- 工序目录名即工序 ID：`YYYY-MM-DD-<短名>`，立项日命名，归档不改名。
- 收口是归档前置条件：closed 工序整目录移入 `history/works/`，frontmatter 改 `layer: history` / `status: frozen`。
- `history/` 冻结只读；唯一例外是坑档案允许更新存续状态。
- 现行文档不把归档件当设计依据；活结论先蒸馏进 `design/`。
- 五态迁移的决策与遗留见 [2026-11-04-five-state-migration.md](history/decisions/2026-11-04-five-state-migration.md)；组件/场景清点见 [2026-11-04-component-scenario-inventory.md](history/decisions/2026-11-04-component-scenario-inventory.md)。
