# Diagnostics, IntelliSense, And UI Polish Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** 在不扩大 V1 范围的前提下，强化 AML 实时诊断、收口轻量 IntelliSense，并把侧边栏/底部面板/状态栏打磨到可直接用于课程展示的稳定形态。

**Architecture:** 保持现有 `compileModel -> Monaco diagnostics -> runStore -> panel UI` 主链不变，在编译前端补充结构性语义校验与混写识别；在 Monaco provider 层通过更强的上下文判断减少误补全、误 Hover 与误引用高亮；在现有 IDE 壳上做密度和信息层级优化，不引入新页面、不增加新技术栈。

**Tech Stack:** TypeScript, React, Monaco, Zustand, Vitest, Playwright, Tauri

---

### Task 1: 强化 AML 结构性诊断与混写提示

**Files:**
- Modify: `src/domain/compiler/semantic.test.ts`
- Modify: `src/domain/compiler/compileModel.test.ts`
- Modify: `src/domain/compiler/semantic.ts`
- Modify: `src/domain/compiler/compileModel.ts`
- Modify: `src/features/editor/useRealtimeDiagnostics.test.ts`

**Step 1: Write the failing tests**

补测试覆盖：

- 缺少目标函数
- 多个目标函数
- 缺少约束
- AML 头部与 legacy `max:` / `st:` 混写时给出明确错误

Run:

- `npx vitest run src/domain/compiler/semantic.test.ts src/domain/compiler/compileModel.test.ts src/features/editor/useRealtimeDiagnostics.test.ts`

Expected: FAIL

**Step 2: Implement minimal diagnostics**

实现：

- 程序级结构校验
- 统一中文错误消息
- mixed AML / legacy DSL 的明确报错

**Step 3: Run targeted tests**

Run:

- `npx vitest run src/domain/compiler/semantic.test.ts src/domain/compiler/compileModel.test.ts src/features/editor/useRealtimeDiagnostics.test.ts`

Expected: PASS

### Task 2: 收口轻量 IntelliSense 的上下文判断

**Files:**
- Modify: `src/features/editor/lpDefinition.test.ts`
- Create: `src/features/editor/lpCompletion.test.ts`
- Create: `src/features/editor/lpHover.test.ts`
- Create: `src/features/editor/lpReferences.test.ts`
- Modify: `src/features/editor/lpCompletion.ts`
- Modify: `src/features/editor/lpHover.ts`
- Modify: `src/features/editor/lpReferences.ts`
- Modify: `e2e/realtime-diagnostics.spec.ts`

**Step 1: Write the failing tests**

补测试覆盖：

- `sum(p in ...)` / `param x[...]` 仅提示集合
- 表达式位置优先提示参数与变量，不把目标名/约束名混进来
- Hover 显示符号种类、定义行与索引集合
- 引用高亮只高亮真实声明与引用，不做全文字符串匹配

Run:

- `npx vitest run src/features/editor/lpDefinition.test.ts src/features/editor/lpCompletion.test.ts src/features/editor/lpHover.test.ts src/features/editor/lpReferences.test.ts`
- `npx playwright test e2e/realtime-diagnostics.spec.ts`

Expected: FAIL

**Step 2: Implement minimal provider refinements**

实现：

- 抽出共享的源码分析辅助函数
- 基于光标前缀判定补全上下文
- 基于符号表引用位置生成 hover / highlight / definition

**Step 3: Run targeted tests**

Run:

- `npx vitest run src/features/editor/lpDefinition.test.ts src/features/editor/lpCompletion.test.ts src/features/editor/lpHover.test.ts src/features/editor/lpReferences.test.ts`
- `npx playwright test e2e/realtime-diagnostics.spec.ts`

Expected: PASS

### Task 3: 打磨资源区、日志区与状态栏

**Files:**
- Modify: `e2e/ide-chrome.spec.ts`
- Modify: `e2e/startup-shell.spec.ts`
- Modify: `src/features/sidebar/FileSidebar.tsx`
- Modify: `src/features/panels/RunLogPanel.tsx`
- Modify: `src/app/StatusBar.tsx`
- Modify: `src/styles/base.css`

**Step 1: Write the failing tests**

补测试覆盖：

- 左侧样例区更像树状工作区，分组标题与条目更紧凑
- 日志面板具备更清晰的终端感与空态
- 状态栏显示诊断数量并保持紧凑分区

Run:

- `npx playwright test e2e/ide-chrome.spec.ts e2e/startup-shell.spec.ts`

Expected: FAIL

**Step 2: Implement minimal UI polish**

实现：

- 左侧分组标题和列表密度收紧
- 日志行加入编号/前缀样式
- 状态栏加入问题数量和更清楚的信息分块

**Step 3: Run targeted tests**

Run:

- `npx playwright test e2e/ide-chrome.spec.ts e2e/startup-shell.spec.ts`

Expected: PASS

### Task 4: 更新功能总览并做整轮验收

**Files:**
- Modify: `docs/2026-03-27-current-core-features.md`

**Step 1: Update docs**

同步：

- 新增的结构性诊断能力
- IntelliSense 上下文优化
- 状态栏与资源区 polish

**Step 2: Run full verification**

Run:

- `npm run test`
- `npm run test:e2e`
- `npm run build`
- `npm run tauri:build`

Expected:

- All pass
