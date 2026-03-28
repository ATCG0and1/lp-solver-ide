# VSCode Shell + LINGO-LP Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** 将当前 LP Solver IDE 重构为一个深度还原 Windows 版 VS Code 质感、以 LINGO-LP 子集为主输入语法、并具备教材风格单纯形表的 LP 专用本地 IDE。

**Architecture:** 实现分三条主线并行推进。UI 壳层上引入 Activity Bar、欢迎页和 VS Code 风格 token；语言层新增 LINGO-LP 前端编译与编辑器语义分析；求解展示层扩展 solver snapshot 与 tableau view 以支持 `cj / Cb / Xb / b / σj / θ` 格式。现有求解器 `InternalLPModel` 保持不变，LINGO-LP 只作为新的前端输入层。

**Tech Stack:** TypeScript, React, Monaco, Zustand, fraction.js, Vitest, Playwright, Tauri

---

### Task 1: 重构主壳信息架构为 LP 专用 VS Code 壳

**Files:**
- Modify: `src/app/AppShell.tsx`
- Create: `src/app/ActivityBar.tsx`
- Modify: `src/app/MenuBar.tsx`
- Modify: `src/app/StatusBar.tsx`
- Modify: `src/features/sidebar/FileSidebar.tsx`
- Modify: `src/features/results/ResultPane.tsx`
- Modify: `src/features/panels/BottomPanel.tsx`
- Modify: `src/features/layout/panelTabs.ts`
- Modify: `src/stores/layoutStore.ts`
- Modify: `src/styles/base.css`
- Test: `e2e/ide-chrome.spec.ts`

**Step 1: Write/update failing shell tests**

补测试覆盖：

- Activity Bar 可见
- 顶部菜单栏为 LP 专用 Windows 风格菜单
- 底部 panel tabs 改为 `问题 / 输出 / 单纯形表 / 历史`
- 状态栏不再是胶囊风格

Run:

- `npx playwright test e2e/ide-chrome.spec.ts`

Expected: FAIL

**Step 2: Implement shell refactor**

实现：

- 引入 Activity Bar
- 调整壳层布局
- 裁掉非 LP 信息架构
- 将 `Run Log` 叙事统一成 `输出`
- 重做 menu / status / panel tabs / scrollbars / list hover / borders 的 VS Code token

**Step 3: Run targeted verification**

Run:

- `npx playwright test e2e/ide-chrome.spec.ts e2e/startup-shell.spec.ts e2e/editor-layout.spec.ts`

Expected: PASS

### Task 2: 实现欢迎页与语法速查页

**Files:**
- Create: `src/features/welcome/WelcomePage.tsx`
- Create: `src/features/welcome/SyntaxReferencePage.tsx`
- Create: `src/features/welcome/welcomeContent.ts`
- Modify: `src/features/editor/EditorPane.tsx`
- Modify: `src/stores/workspaceStore.ts`
- Modify: `src/app/useIdeCommands.ts`
- Modify: `src/features/files/fileManager.ts`
- Test: `e2e/ide-chrome.spec.ts`

**Step 1: Write/update failing tests**

补测试覆盖：

- 首次/空状态显示欢迎页
- 欢迎页可插入 LINGO-LP 模板
- 可从帮助入口切换到语法速查页

Run:

- `npx playwright test e2e/ide-chrome.spec.ts`

Expected: FAIL

**Step 2: Implement welcome/help surfaces**

实现：

- 欢迎页
- 语法速查页
- 最小模板插入
- 完整示例插入

**Step 3: Run targeted verification**

Run:

- `npx playwright test e2e/ide-chrome.spec.ts`

Expected: PASS

### Task 3: 新增 LINGO-LP 子集编译链

**Files:**
- Create: `src/domain/lingo/tokenTypes.ts`
- Create: `src/domain/lingo/lexer.ts`
- Create: `src/domain/lingo/ast.ts`
- Create: `src/domain/lingo/parser.ts`
- Create: `src/domain/lingo/symbolTable.ts`
- Create: `src/domain/lingo/semantic.ts`
- Create: `src/domain/lingo/instantiateToInternalModel.ts`
- Create: `src/domain/lingo/compileLingoModel.ts`
- Modify: `src/domain/compiler/compileModel.ts`
- Test: `src/domain/lingo/*.test.ts`
- Test: `src/features/run/runCurrentModel.test.ts`

**Step 1: Write failing compiler tests**

覆盖：

- `SETS / DATA / MAX / @SUM / @FOR / END` 的标准 LP 子集
- 一维 primitive set + 属性赋值
- 非支持项报清晰错误

Run:

- `npx vitest run src/domain/lingo/*.test.ts src/features/run/runCurrentModel.test.ts`

Expected: FAIL

**Step 2: Implement LINGO-LP compiler**

实现：

- LINGO lexer / parser / semantic / instantiator
- lowering 到现有 `InternalLPModel`
- `compileModel` 默认走 LINGO-LP 主路径

**Step 3: Run targeted verification**

Run:

- `npx vitest run src/domain/lingo/*.test.ts src/features/run/runCurrentModel.test.ts`

Expected: PASS

### Task 4: 将编辑器智能能力切换到 LINGO-LP

**Files:**
- Modify: `src/features/editor/lpLanguage.ts`
- Modify: `src/features/editor/lpSymbolAnalysis.ts`
- Modify: `src/features/editor/lpCompletion.ts`
- Modify: `src/features/editor/lpHover.ts`
- Modify: `src/features/editor/lpDefinition.ts`
- Modify: `src/features/editor/lpReferences.ts`
- Modify: `src/features/editor/useRealtimeDiagnostics.ts`
- Test: `src/features/editor/*.test.ts`
- Test: `e2e/realtime-diagnostics.spec.ts`

**Step 1: Write/update failing tests**

覆盖：

- LINGO-LP 关键字高亮
- `SETS / DATA / @SUM / @FOR` 的补全
- 集合、属性、变量 Hover / 定义 / 引用
- LINGO-LP 解析/语义错误 marker

Run:

- `npx vitest run src/features/editor/*.test.ts`
- `npx playwright test e2e/realtime-diagnostics.spec.ts`

Expected: FAIL

**Step 2: Implement LINGO-aware editor intelligence**

实现：

- 替换语言关键字
- 新的符号分析缓存
- 实时诊断和 marker 切到 LINGO-LP

**Step 3: Run targeted verification**

Run:

- `npx vitest run src/features/editor/*.test.ts`
- `npx playwright test e2e/realtime-diagnostics.spec.ts`

Expected: PASS

### Task 5: 将单纯形表升级为教材格式并加入 θ

**Files:**
- Modify: `src/domain/model/types.ts`
- Modify: `src/domain/solver/simplexSolver.ts`
- Modify: `src/features/history/TableauView.tsx`
- Modify: `src/features/history/StepInspector.tsx`
- Modify: `src/features/history/HistoryTimeline.tsx`
- Modify: `src/styles/base.css`
- Test: `src/domain/solver/simplexSolver.test.ts`
- Test: `e2e/result-pane.spec.ts`

**Step 1: Write/update failing tests**

覆盖：

- snapshot 含 `Cb / Xb / b / σj / θ`
- tableau view 正确渲染教材格式
- 当前步主元、入基、出基、检验比可见

Run:

- `npx vitest run src/domain/solver/simplexSolver.test.ts`
- `npx playwright test e2e/result-pane.spec.ts`

Expected: FAIL

**Step 2: Implement textbook tableau**

实现：

- solver snapshot 扩展
- 进入列对应的 `θ` 计算
- tableau view 改为教材表头与列结构

**Step 3: Run targeted verification**

Run:

- `npx vitest run src/domain/solver/simplexSolver.test.ts`
- `npx playwright test e2e/result-pane.spec.ts`

Expected: PASS

### Task 6: 更新文档并做全量验收

**Files:**
- Modify: `docs/2026-03-27-current-core-features.md`

**Step 1: Update docs**

更新：

- 当前主语法已切换为 LINGO-LP 子集
- 当前界面结构已切到 LP 专用 VS Code 壳
- 当前单纯形表为教材格式

**Step 2: Run full verification**

Run:

- `npm run test`
- `npm run test:e2e`
- `npm run build`
- `npm run tauri:build`

Expected:

- All pass

