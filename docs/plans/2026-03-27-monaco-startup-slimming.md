# Monaco Startup Slimming Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** 进一步减小 Monaco 延迟加载块和无用 worker 负载，并建立启动阶段观测，提升编辑器就绪速度与后续性能可验证性。

**Architecture:** 保持当前“IDE 外壳先出、Monaco 后挂”的架构不变，只对 Monaco 运行时入口和 worker 选择做瘦身，并增加独立的启动时间戳记录模块。所有改动都保持在前端装载层，不触碰求解器和 DSL 业务逻辑。

**Tech Stack:** TypeScript, React, Monaco, Vite, Vitest, Playwright, Tauri

---

### Task 1: 为 Monaco 轻量化与启动观测补测试

**Files:**
- Create: `src/features/editor/monacoSetup.test.ts`
- Create: `src/app/startupMetrics.test.ts`
- Modify: `e2e/startup-shell.spec.ts`

**Step 1: Write the failing test**

补测试覆盖：

- Monaco worker 选择会统一回退到编辑器基础 worker
- 启动观测会记录 `boot-shell / app-shell / editor-requested / editor-ready`

Run:

- `npx vitest run src/features/editor/monacoSetup.test.ts src/app/startupMetrics.test.ts`
- `npx playwright test e2e/startup-shell.spec.ts`

Expected: FAIL

**Step 2: Implement minimal hooks**

先补足测试需要的最小可测试接口：

- 将 worker 解析逻辑抽成可测试函数
- 提供启动时间戳记录与读取函数

**Step 3: Run targeted tests**

Run:

- `npx vitest run src/features/editor/monacoSetup.test.ts src/app/startupMetrics.test.ts`

Expected: PASS

### Task 2: 瘦身 Monaco 运行时入口和 worker

**Files:**
- Modify: `src/features/editor/monacoSetup.ts`
- Modify: `src/features/editor/MonacoEditorSurface.tsx`
- Modify: `src/features/editor/EditorPane.tsx`

**Step 1: Implement slim runtime**

实现：

- 将运行时 Monaco 导入改为更轻入口
- 删除未使用的 `json/css/html/ts` worker 导入
- 统一通过基础 `editor.worker` 提供 worker
- 在编辑器请求装载和编辑器 ready 时打启动观测点

**Step 2: Run targeted tests**

Run:

- `npx vitest run src/features/editor/monacoSetup.test.ts src/app/startupMetrics.test.ts`
- `npx playwright test e2e/editor-layout.spec.ts e2e/startup-shell.spec.ts`

Expected: PASS

### Task 3: 更新功能总览并做全量验收

**Files:**
- Modify: `docs/2026-03-27-current-core-features.md`

**Step 1: Update docs**

更新：

- 当前启动与性能相关特性说明
- 说明 Monaco 已只保留当前所需的轻量运行时能力
- 说明已具备启动阶段观测

**Step 2: Run full verification**

Run:

- `npm run test`
- `npm run test:e2e`
- `npm run build`
- `npm run tauri:build`

Expected:

- All pass
- 构建结果中不再出现 `ts.worker` 等无用大块，且主编辑器相关懒加载产物继续收缩
