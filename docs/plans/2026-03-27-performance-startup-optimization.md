# Performance And Startup Optimization Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** 在不改变现有功能范围的前提下，减少编辑态重复计算、延迟加载 Monaco 主体，并改善首屏启动与输入流畅度。

**Architecture:** 以“复用编译快照 + 统一分析缓存 + 懒加载 Monaco”为主线。实时诊断继续作为编辑态编译入口，状态栏改为消费快照；编辑器辅助能力统一使用源码缓存；Monaco 主体从轻量壳中拆出并延迟挂载。

**Tech Stack:** TypeScript, React, Monaco, Zustand, Vitest, Playwright, Tauri

---

### Task 1: 让状态栏复用编辑编译快照

**Files:**
- Modify: `src/stores/runStore.ts`
- Modify: `src/features/editor/useRealtimeDiagnostics.ts`
- Modify: `src/features/editor/useRealtimeDiagnostics.test.ts`
- Modify: `src/app/StatusBar.tsx`

**Step 1: Write the failing test**

补测试覆盖：

- 实时诊断除了问题列表，还会产出可复用的编译快照
- 状态栏统计来自快照

Run:

- `npx vitest run src/features/editor/useRealtimeDiagnostics.test.ts`

Expected: FAIL

**Step 2: Implement minimal snapshot flow**

实现：

- `runStore` 新增编辑编译快照状态
- `useRealtimeDiagnostics` 写入快照
- `StatusBar` 改读快照，不再直接 `compileModel`

**Step 3: Run targeted tests**

Run:

- `npx vitest run src/features/editor/useRealtimeDiagnostics.test.ts`

Expected: PASS

### Task 2: 给编辑器辅助层增加源码分析缓存

**Files:**
- Modify: `src/features/editor/lpSymbolAnalysis.ts`
- Create: `src/features/editor/lpSymbolAnalysis.test.ts`
- Modify: `src/features/editor/lpCompletion.ts`
- Modify: `src/features/editor/lpHover.ts`
- Modify: `src/features/editor/lpReferences.ts`
- Modify: `src/features/editor/lpDefinition.ts`

**Step 1: Write the failing test**

补测试覆盖：

- 相同源码重复请求时命中缓存
- 源码变化时缓存失效

Run:

- `npx vitest run src/features/editor/lpSymbolAnalysis.test.ts`

Expected: FAIL

**Step 2: Implement minimal cache**

实现：

- 单文档单项缓存
- 统一提供缓存化分析入口
- 让 completion / hover / references / definition 全部复用

**Step 3: Run targeted tests**

Run:

- `npx vitest run src/features/editor/lpSymbolAnalysis.test.ts src/features/editor/lpCompletion.test.ts src/features/editor/lpHover.test.ts src/features/editor/lpReferences.test.ts src/features/editor/lpDefinition.test.ts`

Expected: PASS

### Task 3: 拆分并延迟加载 Monaco 主体

**Files:**
- Create: `src/features/editor/MonacoEditorSurface.tsx`
- Create: `src/features/editor/editorLoadScheduler.ts`
- Create: `src/features/editor/editorLoadScheduler.test.ts`
- Modify: `src/features/editor/EditorPane.tsx`
- Modify: `e2e/editor-layout.spec.ts`
- Modify: `e2e/startup-shell.spec.ts`

**Step 1: Write the failing test**

补测试覆盖：

- 编辑器加载调度器优先空闲加载，回退到定时器
- 首屏布局仍稳定
- 编辑器最终仍可见

Run:

- `npx vitest run src/features/editor/editorLoadScheduler.test.ts`
- `npx playwright test e2e/editor-layout.spec.ts e2e/startup-shell.spec.ts`

Expected: FAIL

**Step 2: Implement minimal lazy editor loading**

实现：

- `EditorPane` 保留壳
- Monaco 主体迁入懒加载组件
- 初始使用稳定占位区域

**Step 3: Run targeted tests**

Run:

- `npx vitest run src/features/editor/editorLoadScheduler.test.ts`
- `npx playwright test e2e/editor-layout.spec.ts e2e/startup-shell.spec.ts`

Expected: PASS

### Task 4: 延后最近文件读取并更新文档

**Files:**
- Modify: `src/features/sidebar/FileSidebar.tsx`
- Modify: `src/features/files/recentFilesStore.ts`
- Modify: `docs/2026-03-27-current-core-features.md`

**Step 1: Write the failing test**

补测试覆盖：

- 最近文件读取调度不阻塞首屏结构

Run:

- `npx playwright test e2e/ide-chrome.spec.ts`

Expected: FAIL

**Step 2: Implement minimal deferred hydration**

实现：

- 空闲时机再加载最近文件
- 不改变现有 UI 结果

**Step 3: Run targeted tests**

Run:

- `npx playwright test e2e/ide-chrome.spec.ts`

Expected: PASS

### Task 5: 全量验收

**Files:**
- Modify: `docs/2026-03-27-current-core-features.md`

**Step 1: Run full verification**

Run:

- `npm run test`
- `npm run test:e2e`
- `npm run build`
- `npm run tauri:build`

Expected:

- All pass
