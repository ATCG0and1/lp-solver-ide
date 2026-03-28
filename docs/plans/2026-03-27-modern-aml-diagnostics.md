# Modern AML And Realtime Diagnostics Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** 为 LP Solver IDE 建立现代 AML 前端编译链，并在 Monaco 中提供实时语法/语义诊断，同时完成一轮高价值 UI/教学增强。

**Architecture:** 保留现有 `simplexSolver` 作为求解后端，在其前方新增 `lexer -> parser -> semantic -> instantiator` 四层前端编译链。第一阶段只实现内联集合/参数/变量与实时诊断，不直接落地 CSV 导入；同时利用符号表落地轻量补全、Hover、引用高亮，并完成单纯形表与结果区的教学型 UI 打磨。

**Tech Stack:** TypeScript, React, Monaco, Zustand, Vitest, Playwright, Tauri

---

### Task 1: 冻结 Phase 1 语法与 AST 类型

**Files:**
- Create: `src/domain/compiler/ast.ts`
- Create: `src/domain/compiler/tokenTypes.ts`
- Create: `src/domain/compiler/ast.test.ts`
- Modify: `src/domain/model/types.ts`

**Step 1: Write the failing test**

为 AST 结构写测试，覆盖：

- `set`
- `param`
- `var`
- `maximize`
- `subject to`

Run: `npx vitest run src/domain/compiler/ast.test.ts`
Expected: FAIL because files do not exist

**Step 2: Define minimal AST and token types**

新增：

- `Program`
- `Statement`
- `Expr`
- `SetDecl`
- `ParamDecl`
- `VarDecl`
- `ObjectiveDecl`
- `ConstraintDecl`

并为后续诊断预留源码位置信息。

**Step 3: Run test to verify it passes**

Run: `npx vitest run src/domain/compiler/ast.test.ts`
Expected: PASS

**Step 4: Commit**

```bash
git add src/domain/compiler/ast.ts src/domain/compiler/tokenTypes.ts src/domain/compiler/ast.test.ts src/domain/model/types.ts
git commit -m "feat: add aml ast definitions"
```

### Task 2: 实现 Lexer 与词法错误定位

**Files:**
- Create: `src/domain/compiler/lexer.ts`
- Create: `src/domain/compiler/lexer.test.ts`
- Modify: `src/domain/compiler/tokenTypes.ts`

**Step 1: Write the failing test**

测试覆盖：

- 关键字识别
- 标识符识别
- 字面量识别
- `[` `]` `(` `)` `:` `,` `<=` `>=` `=`
- `sum(i in Set)` 的 token 切分
- 非法字符定位

Run: `npx vitest run src/domain/compiler/lexer.test.ts`
Expected: FAIL

**Step 2: Implement minimal lexer**

实现：

- token stream 生成
- 行列号记录
- 词法错误数组

**Step 3: Run test to verify it passes**

Run: `npx vitest run src/domain/compiler/lexer.test.ts`
Expected: PASS

**Step 4: Commit**

```bash
git add src/domain/compiler/lexer.ts src/domain/compiler/lexer.test.ts src/domain/compiler/tokenTypes.ts
git commit -m "feat: add aml lexer"
```

### Task 3: 实现容错型 Parser

**Files:**
- Create: `src/domain/compiler/parser.ts`
- Create: `src/domain/compiler/parser.test.ts`
- Modify: `src/domain/compiler/ast.ts`

**Step 1: Write the failing test**

测试覆盖：

- 顶层声明正确解析
- `maximize` 和 `subject to` 正确建树
- 缺失 `:` 时产生语法错误但不中断后续解析
- 错误恢复后仍能解析后续语句

Run: `npx vitest run src/domain/compiler/parser.test.ts`
Expected: FAIL

**Step 2: Implement minimal parser**

要求：

- 递归下降
- `Program.errors`
- panic-mode 恢复
- 支持部分输入场景

**Step 3: Run test to verify it passes**

Run: `npx vitest run src/domain/compiler/parser.test.ts`
Expected: PASS

**Step 4: Commit**

```bash
git add src/domain/compiler/parser.ts src/domain/compiler/parser.test.ts src/domain/compiler/ast.ts
git commit -m "feat: add aml parser"
```

### Task 4: 实现语义分析与符号表

**Files:**
- Create: `src/domain/compiler/semantic.ts`
- Create: `src/domain/compiler/semantic.test.ts`
- Create: `src/domain/compiler/symbolTable.ts`

**Step 1: Write the failing test**

测试覆盖：

- 重复声明
- 未定义集合
- 未定义参数
- 未定义变量
- `sum(i in MissingSet)` 错误
- `profit[p]` 与声明维度不匹配

Run: `npx vitest run src/domain/compiler/semantic.test.ts`
Expected: FAIL

**Step 2: Implement semantic analyzer**

输出：

- `diagnostics`
- `symbolTable`

要求：

- 分离 declaration pass 和 usage pass
- 保留错误定位区间

**Step 3: Run test to verify it passes**

Run: `npx vitest run src/domain/compiler/semantic.test.ts`
Expected: PASS

**Step 4: Commit**

```bash
git add src/domain/compiler/semantic.ts src/domain/compiler/semantic.test.ts src/domain/compiler/symbolTable.ts
git commit -m "feat: add aml semantic analysis"
```

### Task 5: 将 Phase 1 AML 展开为 InternalLPModel

**Files:**
- Create: `src/domain/compiler/instantiateToInternalModel.ts`
- Create: `src/domain/compiler/instantiateToInternalModel.test.ts`
- Modify: `src/domain/model/types.ts`
- Modify: `src/domain/solver/normalizeLpModel.ts`

**Step 1: Write the failing test**

测试覆盖：

- `set + param + var + sum` 可展开为一维 LP 矩阵
- 目标函数和约束均正确展开
- 保留变量名和约束标签

Run: `npx vitest run src/domain/compiler/instantiateToInternalModel.test.ts`
Expected: FAIL

**Step 2: Implement instantiator**

要求：

- `var x[Products]` 展开为内部变量序列
- `sum(p in Products)` 展开为线性组合
- 输出现有求解器可直接消费的 `InternalLPModel`

**Step 3: Run test to verify it passes**

Run: `npx vitest run src/domain/compiler/instantiateToInternalModel.test.ts`
Expected: PASS

**Step 4: Commit**

```bash
git add src/domain/compiler/instantiateToInternalModel.ts src/domain/compiler/instantiateToInternalModel.test.ts src/domain/model/types.ts src/domain/solver/normalizeLpModel.ts
git commit -m "feat: bridge aml to internal lp model"
```

### Task 6: 建立统一编译入口

**Files:**
- Create: `src/domain/compiler/compileModel.ts`
- Create: `src/domain/compiler/compileModel.test.ts`
- Modify: `src/features/run/runCurrentModel.ts`

**Step 1: Write the failing test**

测试覆盖：

- 成功编译返回 `InternalLPModel`
- 失败返回统一 diagnostics
- 运行路径可从编译结果进入现有 solver

Run: `npx vitest run src/domain/compiler/compileModel.test.ts`
Expected: FAIL

**Step 2: Implement compile pipeline**

顺序：

- `lexer`
- `parser`
- `semantic`
- `instantiator`

并将 `runCurrentModel` 改为通过编译入口驱动求解。

**Step 3: Run test to verify it passes**

Run: `npx vitest run src/domain/compiler/compileModel.test.ts src/features/run/runCurrentModel.test.ts`
Expected: PASS

**Step 4: Commit**

```bash
git add src/domain/compiler/compileModel.ts src/domain/compiler/compileModel.test.ts src/features/run/runCurrentModel.ts
git commit -m "feat: add aml compile pipeline"
```

### Task 7: 接入 Monaco 实时诊断

**Files:**
- Create: `src/features/editor/useRealtimeDiagnostics.ts`
- Create: `src/features/editor/useRealtimeDiagnostics.test.ts`
- Modify: `src/features/editor/EditorPane.tsx`
- Modify: `src/stores/runStore.ts`
- Modify: `src/features/panels/ProblemsPanel.tsx`

**Step 1: Write the failing test**

测试覆盖：

- 输入非法语法后出现 marker
- 问题面板实时显示 diagnostics
- 不点击运行也能看到错误

Run: `npx vitest run src/features/editor/useRealtimeDiagnostics.test.ts`
Expected: FAIL

**Step 2: Implement realtime diagnostics**

要求：

- `debounce`
- 不触发求解器
- 仅执行编译前端链
- 与当前 `runStore` 的运行结果状态解耦

**Step 3: Run test to verify it passes**

Run: `npx vitest run src/features/editor/useRealtimeDiagnostics.test.ts`
Expected: PASS

**Step 4: Commit**

```bash
git add src/features/editor/useRealtimeDiagnostics.ts src/features/editor/useRealtimeDiagnostics.test.ts src/features/editor/EditorPane.tsx src/stores/runStore.ts src/features/panels/ProblemsPanel.tsx
git commit -m "feat: add realtime aml diagnostics"
```

### Task 8: 更新语法高亮到新 AML 关键字

**Files:**
- Modify: `src/features/editor/lpLanguage.ts`
- Create: `src/features/editor/lpLanguage.test.ts`

**Step 1: Write the failing test**

覆盖关键字：

- `table`
- `set`
- `param`
- `var`
- `maximize`
- `minimize`
- `subject to`
- `sum`
- `in`
- `import`

Run: `npx vitest run src/features/editor/lpLanguage.test.ts`
Expected: FAIL

**Step 2: Implement minimal language token updates**

注意：

- 只做词法高亮
- 不在这一步实现补全和 hover

**Step 3: Run test to verify it passes**

Run: `npx vitest run src/features/editor/lpLanguage.test.ts`
Expected: PASS

**Step 4: Commit**

```bash
git add src/features/editor/lpLanguage.ts src/features/editor/lpLanguage.test.ts
git commit -m "feat: update aml syntax highlighting"
```

### Task 9: 接入轻量智能感知

**Files:**
- Create: `src/features/editor/lpCompletion.ts`
- Create: `src/features/editor/lpHover.ts`
- Create: `src/features/editor/lpReferences.ts`
- Modify: `src/features/editor/monacoSetup.ts`
- Modify: `src/features/editor/useRealtimeDiagnostics.ts`
- Test: `e2e/realtime-diagnostics.spec.ts`

**Step 1: Write the failing test**

测试覆盖：

- 已声明 `set / param / var` 进入补全列表
- `sum(i in ...)` 时可提示集合名
- Hover 显示符号种类与定义位置
- 选中符号时可高亮引用

Run: `npx playwright test e2e/realtime-diagnostics.spec.ts`
Expected: FAIL

**Step 2: Implement minimal Monaco providers**

要求：

- 只做轻量补全
- 不实现 rename
- 不做跨文件导航

**Step 3: Run verification**

Run: `npx playwright test e2e/realtime-diagnostics.spec.ts`
Expected: PASS

**Step 4: Commit**

```bash
git add src/features/editor/lpCompletion.ts src/features/editor/lpHover.ts src/features/editor/lpReferences.ts src/features/editor/monacoSetup.ts src/features/editor/useRealtimeDiagnostics.ts e2e/realtime-diagnostics.spec.ts
git commit -m "feat: add lightweight aml intellisense"
```

### Task 10: 完成 UI 与教学解释增强

**Files:**
- Modify: `src/features/history/TableauView.tsx`
- Modify: `src/features/history/StepInspector.tsx`
- Modify: `src/features/results/VariableTable.tsx`
- Modify: `src/features/results/ConstraintStatusTable.tsx`
- Modify: `src/features/results/ResultPane.tsx`
- Modify: `src/features/editor/EditorPane.tsx`
- Modify: `src/app/MenuBar.tsx`
- Modify: `src/app/StatusBar.tsx`
- Modify: `src/styles/base.css`
- Test: `e2e/result-pane.spec.ts`
- Test: `e2e/ide-chrome.spec.ts`

**Step 1: Write the failing test**

测试覆盖：

- 主元、入基、出基在单纯形表/步骤区有明显高亮
- 检验数、影子价格 Tooltip 可见
- 工具栏仅保留极简图标与运行主按钮
- 数字列右对齐且保持等宽
- 状态栏分区化显示

Run:

- `npx playwright test e2e/result-pane.spec.ts`
- `npx playwright test e2e/ide-chrome.spec.ts`

Expected: FAIL

**Step 2: Implement minimal UI polish**

要求：

- 不引入新页面
- 不改动结果数据结构
- Tooltip 文案直接服务教学解释

**Step 3: Run verification**

Run:

- `npx playwright test e2e/result-pane.spec.ts`
- `npx playwright test e2e/ide-chrome.spec.ts`

Expected: PASS

**Step 4: Commit**

```bash
git add src/features/history/TableauView.tsx src/features/history/StepInspector.tsx src/features/results/VariableTable.tsx src/features/results/ConstraintStatusTable.tsx src/features/results/ResultPane.tsx src/features/editor/EditorPane.tsx src/app/MenuBar.tsx src/app/StatusBar.tsx src/styles/base.css e2e/result-pane.spec.ts e2e/ide-chrome.spec.ts
git commit -m "feat: polish ide teaching ui"
```

### Task 11: 做端到端回归并更新功能简介

**Files:**
- Modify: `e2e/realtime-diagnostics.spec.ts`
- Modify: `e2e/ide-chrome.spec.ts`
- Modify: `e2e/result-pane.spec.ts`
- Modify: `docs/2026-03-27-current-core-features.md`

**Step 1: Write the failing E2E**

覆盖：

- 输入错误时立即出现问题
- 修正后 marker 消失
- 运行成功后结果区正常刷新
- 当前核心功能简介已反映新增能力

Run: `npx playwright test e2e/realtime-diagnostics.spec.ts`
Expected: FAIL

**Step 2: Implement minimal missing glue**

只补测试暴露的收尾问题，不顺手扩功能。

**Step 3: Run verification**

Run:

- `npm run test`
- `npm run test:e2e`
- `npm run build`
- `npm run tauri:build`

Expected:

- All pass

**Step 4: Commit**

```bash
git add e2e/realtime-diagnostics.spec.ts e2e/ide-chrome.spec.ts e2e/result-pane.spec.ts docs/2026-03-27-current-core-features.md
git commit -m "test: verify aml diagnostics and polish workflow"
```

## Deferred: Phase 2 数据导入

以下能力明确延期到下一份计划：

- `table ... = import "data.csv"`
- `column(...)`
- `keyed(...)`
- 外部文件监听与数据刷新
- 基于表格列名的语义错误检查

它们依赖本计划先把前端编译链和符号系统做稳。
