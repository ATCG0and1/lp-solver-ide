# Next-Gen UI Polish & Layout Reliability Implementation Plan

> **For Claude (or GPT-5.4):** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** 在不偏离当前 LP IDE 技术栈和功能边界的前提下，完成一轮“可感知”的深度 UI 优化，重点修复滚动架构、右侧/底部面板遮挡与信息密度问题，同时保留原 next-gen 设想中有价值的未来方向，作为后续阶段的明确升级路线。

**Architecture:**
1. 保持现有 `React + Monaco + react-resizable-panels + Radix ScrollArea` 架构，本轮不强行引入 `Framer Motion / WebGL / NLP` 等会打断主线的依赖；
2. 因用户新增要求，本轮允许引入轻量 `KaTeX` 渲染层，但只用于语法说明页与关键数学标签，不扩展为完整 Markdown 数学系统；
3. 优先修正滚动职责：编辑器滚动归 Monaco，右侧结果区与底部面板各自滚动，禁止滚动条覆盖内容或与页面级滚动混淆；
4. 在现有结果区、底部面板和单纯形表基础上做高信息密度 polish，包括滚动槽留边、数值对齐、表头/表体层次、紧凑布局与更稳定的面板行为。

**Tech Stack:** React 19, TypeScript, Monaco Editor, react-resizable-panels, Radix ScrollArea, Playwright, Vitest

---

## Scope

## Part 1: Future Directions To Keep (Not Executed In This Round)

以下方向保留，作为这份计划的后续升级路线，而不是本轮立即开发内容：

1. **轻量微交互层**
   - 可在后续引入 `Framer Motion`，用于欢迎页转场、命令面板弹出、主元高亮过渡等有限动效；
   - 前提是先把当前布局、滚动和信息密度打稳。

2. **命令面板 / 快捷操作层**
   - `Cmd/Ctrl + K` 命令面板仍然值得做；
   - 但应建立在现有菜单栏、文件操作和中心视图切换稳定之后。

3. **数学级可视化增强**
   - 单纯形过程播放器、可行域可视化、灵敏度分析滑条都保留为高价值方向；
   - 但它们属于下一阶段的“功能增强”，不应挤占本轮“布局可靠性 + 质感提升”的实现资源。

4. **编辑器高级增强**
   - 公式预览、inlay hints、更多智能提示仍可继续规划；
   - 本轮先保证 Monaco 的滚动、可视区、边栏联动和信息密度体验。

---

### In Scope
- 修复右侧结果面板滚动条遮挡内容的问题
- 强化编辑器可滚动性与滚动语义
- 优化右侧结果面板与底部面板的排版、间距、数值对齐和可读性
- 对单纯形表与结果表做更稳定的滚动/边界处理
- 支持语法说明页与关键 solver 数学标签的 LaTeX/KaTeX 排版
- 为滚动与面板布局补回归测试

### Out of Scope
- 全量 Framer Motion 动效系统
- 完整命令面板实现
- NLP to LP
- 2D/3D 解空间可视化
- 灵敏度滑条
- 新求解器或超出标准 LP 的能力扩展

---

## Task 1: 修复滚动架构与滚动条遮挡

**Files:**
- Modify: `src/app/AppShell.tsx`
- Modify: `src/features/editor/MonacoEditorSurface.tsx`
- Modify: `src/features/results/ResultPane.tsx`
- Modify: `src/features/panels/BottomPanel.tsx`
- Modify: `src/styles/base.css`
- Modify: `e2e/editor-layout.spec.ts`
- Create: `e2e/panel-scroll.spec.ts`

**Step 1: 明确滚动职责**

- 保证页面本身不出现可见滚动条；
- 编辑区只由 Monaco 控制滚动；
- 右侧结果区和底部面板只在各自容器内滚动。

**Step 2: 修复 ScrollArea 遮挡内容**

- 为右侧结果区和底部面板的滚动区域预留稳定 gutter；
- 避免 Radix `Scrollbar` 覆盖表格最右列；
- 必要时将滚动条改为内缩式视觉，而不是贴边压住内容。

**Step 3: 优化编辑器滚动手感**

- 保证长模型时鼠标滚轮优先作用于编辑器；
- 保证打开结果区/底部面板后，编辑区仍可正常滚动；
- 让编辑器滚动条视觉上更明确，不再和右侧面板滚动条混淆。

**Step 4: 补回归测试**

- 在 `e2e/editor-layout.spec.ts` 中补“右侧面板打开时编辑器仍可滚动”的断言；
- 新增 `e2e/panel-scroll.spec.ts`，覆盖“右侧滚动条不遮挡最后一列内容”。

**Step 5: 验证**

Run:
```bash
npx playwright test e2e/editor-layout.spec.ts e2e/panel-scroll.spec.ts
```

Expected:
- 编辑器纵向滚动通过
- 右侧结果区滚动条不再遮住内容
- 页面级不出现额外滚动

---

## Task 2: 优化右侧结果区的信息密度与表格观感

**Files:**
- Modify: `src/features/results/ResultPane.tsx`
- Modify: `src/features/results/ResultSummary.tsx`
- Modify: `src/features/results/SolveInfoPanel.tsx`
- Modify: `src/features/results/VariableTable.tsx`
- Modify: `src/features/results/ConstraintStatusTable.tsx`
- Modify: `src/styles/base.css`
- Modify: `e2e/result-pane.spec.ts`

**Step 1: 收紧右侧面板垂直节奏**

- 降低摘要卡、求解信息、变量表、约束表之间的空隙；
- 控制标题区、按钮区和表格区的层次，不让上半区过于臃肿。

**Step 2: 强化数字表格的代码感**

- 所有数值列统一等宽字体；
- 数值列右对齐，状态/类型列居中；
- 优化表头 sticky 行、行高、分隔线和斑马纹。

**Step 3: 修正滚动与宽度利用**

- 避免表格在面板宽度足够时仍显得挤；
- 处理长列标题、tooltip 图标和导出按钮的密度关系。

**Step 4: 验证**

Run:
```bash
npx playwright test e2e/result-pane.spec.ts
```

Expected:
- 结果区表格数值对齐稳定
- 无滚动遮挡
- 信息块间距更紧凑

---

## Task 3: 重做底部面板与单纯形表的视觉层级

**Files:**
- Modify: `src/features/panels/BottomPanel.tsx`
- Modify: `src/features/history/HistoryTimeline.tsx`
- Modify: `src/features/history/StepInspector.tsx`
- Modify: `src/features/history/TableauView.tsx`
- Modify: `src/styles/base.css`
- Modify: `e2e/bottom-panel.spec.ts`

**Step 1: 优化底部面板头部**

- 调整 tab、关闭按钮、边线和背景层次；
- 让底部面板看起来像 IDE 的 output/tableau dock，而不是一块挤压的网页卡片。

**Step 2: 优化单纯形表阅读体验**

- 强化表头、行标签、主元/入基/出基的层次；
- 保持数字列居中且稳定；
- 优化横向滚动时的边缘留白和边框观感。

**Step 3: 优化历史与步骤检查区**

- 调整 `HistoryTimeline`、`StepInspector` 与 `TableauView` 的纵向节奏；
- 避免颜色脏、边框乱、块之间像“临时拼上去”的感觉。

**Step 4: 验证**

Run:
```bash
npx playwright test e2e/bottom-panel.spec.ts
```

Expected:
- 底部面板观感更统一
- 单纯形表数字对齐和主元高亮正常
- 横向/纵向滚动不破坏布局

---

## Task 4: 清理干扰与补整体验证

**Files:**
- Modify: `docs/plans/2026-03-26-next-gen-ui-and-lingo-killer-features.md`
- Optional Delete: 仅删除已被本计划明确取代且确实干扰执行判断的旧 UI 计划文档

**Step 1: 检查旧计划是否仍会误导执行**

- 只在“明显重复、且方向已过时”时删除；
- 如果只是历史记录，则保留，不做激进清理。

**Step 2: 跑整体验证**

Run:
```bash
npm run test
npm run build
npm run test:e2e
```

Expected:
- 单测通过
- 构建通过
- e2e 通过

**Step 3: 汇总本轮真实完成项与剩余风险**

- 明确哪些已完成
- 明确哪些只是后续建议，不冒充已实现
