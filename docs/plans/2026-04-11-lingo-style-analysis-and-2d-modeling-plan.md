# LINGO-Style Analysis And 2D Modeling Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** 在不改动当前界面壳层、布局、字体和排版的前提下，把现有连续 LP 工作台补强为“更接近 LINGO 信息密度”的分析型求解器，并新增运输/指派类 2D 集合建模能力。

**Architecture:** 本计划拆成两条主线。`P0` 只增强求解后分析层，所有新增内容都通过现有 `ResultDetails` 顺序插入，复用已有 section/table 样式，不改 `base.css` 和页面骨架；`P2` 只扩展当前 `LINGO-LP` 编译链，让 2D product-set 语法能够 lower 到现有 `InternalLPModel` 并继续走内置单纯形求解器。当前阶段不接入 HiGHS、不做外部数据导入、不改主题与布局。

**Tech Stack:** TypeScript、React 19、Tauri 2、Vitest、Playwright、Monaco、Zustand、`fraction.js`

---

## Scope Locks

- `P0` 仅覆盖当前已稳定支持的“连续线性规划 + 内置两阶段单纯形”结果分析。
- 不修改 `src/styles/base.css`，不重排右侧结果区和底部工作台，只增加报告内容。
- `P2` 仅支持 2D transportation / assignment 风格 product set；`@BIN / @GIN / @FREE` 继续留在后续阶段。
- `assignment` 在本阶段按连续 LP 路径建模与求解；不承诺整数域。
- 外部文件导入仅在文末给出推荐实现路径，不纳入本轮实现任务。

### Task 1: Introduce a solver analysis contract and basis snapshot helpers

**Files:**
- Modify: `src/domain/model/types.ts`
- Create: `src/domain/solver/solverAnalysis.ts`
- Create: `src/domain/solver/solverAnalysis.test.ts`
- Modify: `src/domain/solver/simplexSolver.ts`
- Test: `src/domain/solver/solverSensitivity.test.ts`

**Step 1: Write the failing tests**

```ts
import { buildOptimalAnalysisReport } from './solverAnalysis';

it('builds basis-oriented analysis rows for an optimal solve', () => {
  const report = buildOptimalAnalysisReport({
    model,
    finalBasisLabels: ['X1', 'X2'],
    solution: result.solution!,
    reducedCosts: result.reducedCosts!,
    shadowPrices: result.shadowPrices!,
    constraintSummaries: result.constraintSummaries!,
  });

  expect(report.kind).toBe('optimal');
  expect(report.finalBasisLabels).toEqual(['X1', 'X2']);
  expect(report.variableRows.find((row) => row.name === 'X1')?.basisStatus).toBe('basic');
  expect(report.constraintRows.find((row) => row.label === 'R1')?.status).toBe('binding');
});
```

**Step 2: Run tests to verify RED**

Run:
- `npx vitest run src/domain/solver/solverAnalysis.test.ts src/domain/solver/solverSensitivity.test.ts`

Expected:
- FAIL because `SolverResult` has no analysis contract and `solverAnalysis.ts` does not exist yet

**Step 3: Write the minimal implementation**

Add typed analysis surfaces to `SolverResult`:
- `analysisReport`
- `OptimalAnalysisReport`
- `InfeasibleAnalysisReport`
- `UnboundedAnalysisReport`
- variable-level and constraint-level analysis row types

In `solverAnalysis.ts`, add small pure helpers that can:
- map final basis column labels into decision-variable basis status
- map constraint rows into report rows
- return empty/deferred sensitivity ranges for now

In `simplexSolver.ts`, attach the new report shape on the optimal return path without changing existing result fields.

**Step 4: Run tests to verify GREEN**

Run:
- `npx vitest run src/domain/solver/solverAnalysis.test.ts src/domain/solver/solverSensitivity.test.ts`

Expected:
- PASS

**Step 5: Commit**

```bash
git add src/domain/model/types.ts src/domain/solver/solverAnalysis.ts src/domain/solver/solverAnalysis.test.ts src/domain/solver/simplexSolver.ts src/domain/solver/solverSensitivity.test.ts
git commit -m "feat: add solver analysis report contract"
```

---

### Task 2: Compute LINGO-style optimal analysis detail for continuous LP

**Files:**
- Modify: `src/domain/solver/solverAnalysis.ts`
- Modify: `src/domain/solver/solverAnalysis.test.ts`
- Modify: `src/domain/solver/simplexSolver.ts`
- Modify: `src/domain/solver/solverSensitivity.test.ts`
- Modify: `src/domain/solver/simplexSolver.test.ts`

**Step 1: Write the failing tests**

```ts
it('computes objective coefficient and rhs sensitivity ranges from the final basis', () => {
  const report = buildOptimalAnalysisReport(optimalFixture);

  expect(report.highlights.isDegenerate).toBe(false);
  expect(report.highlights.hasAlternateOptima).toBe(false);
  expect(report.variableRows.find((row) => row.name === 'X3')?.reducedCostClass).toBe('nonbasic-negative');
  expect(report.variableRows.find((row) => row.name === 'X3')?.allowableObjectiveIncrease?.toFraction()).toBe('1/4');
  expect(report.constraintRows.find((row) => row.label === 'R1')?.allowableRhsIncrease).toBeDefined();
  expect(report.summaryLines).toEqual(
    expect.arrayContaining(['最终基变量：X1, X2', '瓶颈约束：R1, R2']),
  );
});
```

**Step 2: Run tests to verify RED**

Run:
- `npx vitest run src/domain/solver/solverAnalysis.test.ts src/domain/solver/solverSensitivity.test.ts src/domain/solver/simplexSolver.test.ts`

Expected:
- FAIL because the current report does not compute ranging data, alternate-optimum flags, bottleneck summaries, or basis interpretations

**Step 3: Write the minimal implementation**

In `solverAnalysis.ts`, implement basis-driven analysis for optimal continuous LP:
- classify variables as `basic` / `nonbasic`
- classify reduced costs as zero / favorable-boundary / blocked-entry
- compute `hasAlternateOptima` from zero reduced costs on nonbasic variables
- compute `isDegenerate` from zero RHS on basic rows
- compute objective coefficient allowable increase/decrease:
  - nonbasic variables from their reduced costs
  - basic variables from the corresponding `B^-1 N` influence row
- compute RHS allowable increase/decrease from `B^-1`
- rank binding constraints by absolute shadow price for “瓶颈约束”
- generate concise `summaryLines` for the right-panel analysis section and text export

Keep all math in pure helpers and reuse the existing exact-fraction arithmetic.

**Step 4: Run tests to verify GREEN**

Run:
- `npx vitest run src/domain/solver/solverAnalysis.test.ts src/domain/solver/solverSensitivity.test.ts src/domain/solver/simplexSolver.test.ts`

Expected:
- PASS

**Step 5: Commit**

```bash
git add src/domain/solver/solverAnalysis.ts src/domain/solver/solverAnalysis.test.ts src/domain/solver/simplexSolver.ts src/domain/solver/solverSensitivity.test.ts src/domain/solver/simplexSolver.test.ts
git commit -m "feat: add optimal sensitivity analysis report"
```

---

### Task 3: Add infeasible and unbounded explanation reports

**Files:**
- Modify: `src/domain/solver/solverAnalysis.ts`
- Modify: `src/domain/solver/solverAnalysis.test.ts`
- Modify: `src/domain/solver/simplexSolver.ts`
- Modify: `src/domain/solver/simplexSolver.test.ts`
- Modify: `src/features/run/runCurrentModel.test.ts`

**Step 1: Write the failing tests**

```ts
it('explains infeasibility from phase-one failure', () => {
  const result = solveLp(infeasibleModel);

  expect(result.status).toBe('INFEASIBLE');
  expect(result.analysisReport?.kind).toBe('infeasible');
  expect(result.analysisReport?.summaryLines).toEqual(
    expect.arrayContaining(['第一阶段人工目标值未归零', '至少一条人工变量仍被迫保留在可行基中']),
  );
});

it('explains unboundedness from the entering column without a leaving row', () => {
  const result = solveLp(unboundedModel);

  expect(result.status).toBe('UNBOUNDED');
  expect(result.analysisReport?.kind).toBe('unbounded');
  expect(result.analysisReport?.suspectVariable).toBeDefined();
  expect(result.analysisReport?.summaryLines.some((line) => line.includes('没有正的检验比'))).toBe(true);
});
```

**Step 2: Run tests to verify RED**

Run:
- `npx vitest run src/domain/solver/solverAnalysis.test.ts src/domain/solver/simplexSolver.test.ts src/features/run/runCurrentModel.test.ts`

Expected:
- FAIL because exceptional solves only return status/logs and do not carry structured explanations

**Step 3: Write the minimal implementation**

In `solverAnalysis.ts`, add two builders:
- `buildInfeasibleAnalysisReport(...)`
- `buildUnboundedAnalysisReport(...)`

Populate them from existing simplex artifacts:
- phase-one objective sign and last phase-one snapshot
- positive artificial basics still required after phase one
- entering column with no leaving row and its `theta` pattern
- likely involved constraints from the final active basis / zero-theta neighborhood

In `simplexSolver.ts`, attach the report on `INFEASIBLE` and `UNBOUNDED` returns. Do not change current solve routing.

**Step 4: Run tests to verify GREEN**

Run:
- `npx vitest run src/domain/solver/solverAnalysis.test.ts src/domain/solver/simplexSolver.test.ts src/features/run/runCurrentModel.test.ts`

Expected:
- PASS

**Step 5: Commit**

```bash
git add src/domain/solver/solverAnalysis.ts src/domain/solver/solverAnalysis.test.ts src/domain/solver/simplexSolver.ts src/domain/solver/simplexSolver.test.ts src/features/run/runCurrentModel.test.ts
git commit -m "feat: add infeasible and unbounded analysis reports"
```

---

### Task 4: Surface richer analysis in the existing result pane and export report

**Files:**
- Create: `src/features/results/AnalysisHighlightsPanel.tsx`
- Create: `src/features/results/SensitivityReportPanel.tsx`
- Create: `src/features/results/ResultDetails.test.tsx`
- Modify: `src/features/results/ResultDetails.tsx`
- Modify: `src/features/results/buildTextReport.ts`
- Modify: `src/features/results/buildTextReport.test.ts`
- Modify: `e2e/result-pane.spec.ts`

**Step 1: Write the failing tests**

```tsx
it('renders analysis highlights and sensitivity sections without changing the shell structure', () => {
  const markup = renderToStaticMarkup(<ResultDetails result={optimalResultWithAnalysis} />);

  expect(markup).toContain('分析摘要');
  expect(markup).toContain('灵敏度报告');
  expect(markup).toContain('最终基变量');
  expect(markup).toContain('允许增量');
  expect(markup).not.toContain('class="new-layout-root"');
});
```

```ts
expect(report).toContain('分析摘要');
expect(report).toContain('变量灵敏度');
expect(report).toContain('约束灵敏度');
```

**Step 2: Run tests to verify RED**

Run:
- `npx vitest run src/features/results/ResultDetails.test.tsx src/features/results/buildTextReport.test.ts`
- `npx playwright test e2e/result-pane.spec.ts`

Expected:
- FAIL because no analysis sections are rendered or exported yet

**Step 3: Write the minimal implementation**

Add two new result sections that reuse existing result styling primitives:
- `AnalysisHighlightsPanel`: renders `summaryLines`, final basis, bottleneck rows, alternate-optimum / degeneracy badges
- `SensitivityReportPanel`: renders compact variable and constraint ranging tables

Insert them into `ResultDetails.tsx` between `SolveInfoPanel` and the existing variable/constraint tables.

Constraints:
- do not edit `src/styles/base.css`
- do not rename or move the existing result sections
- reuse current `.sidebar-section`, `.result-section`, `.result-table-shell`, `.result-table` classes only

Extend `buildTextReport.ts` to include the same analysis blocks in exported `.txt` reports.

**Step 4: Run tests to verify GREEN**

Run:
- `npx vitest run src/features/results/ResultDetails.test.tsx src/features/results/buildTextReport.test.ts`
- `npx playwright test e2e/result-pane.spec.ts`

Expected:
- PASS

**Step 5: Commit**

```bash
git add src/features/results/AnalysisHighlightsPanel.tsx src/features/results/SensitivityReportPanel.tsx src/features/results/ResultDetails.tsx src/features/results/ResultDetails.test.tsx src/features/results/buildTextReport.ts src/features/results/buildTextReport.test.ts e2e/result-pane.spec.ts
git commit -m "feat: show lingo-style analysis reports in result pane"
```

---

### Task 5: Update architecture and core capability docs with concise feature bullets

**Files:**
- Modify: `src/features/welcome/architectureContent.ts`
- Modify: `src/features/welcome/ArchitectureOverviewPage.test.tsx`
- Modify: `docs/2026-03-27-current-core-features.md`
- Modify: `README.md`

**Step 1: Write the failing tests**

```tsx
it('lists compiler diagnostics and analysis-report strengths as short bullets', () => {
  const markup = renderToStaticMarkup(<ArchitectureOverviewPage />);

  expect(markup).toContain('词法 / 语法 / 语义诊断');
  expect(markup).toContain('LINGO 风格结果分析报告');
  expect(markup).toContain('2D product-set 运输/指派建模');
});
```

**Step 2: Run tests to verify RED**

Run:
- `npx vitest run src/features/welcome/ArchitectureOverviewPage.test.tsx`

Expected:
- FAIL because the architecture page does not list the new distinctive capabilities yet

**Step 3: Write the minimal implementation**

Update `architectureContent.ts` bullet lists only:
- 编译链特色：词法 / 语法 / 语义诊断、Problems 联动、同文件符号定位
- 求解链路特色：两阶段单纯形、教学型 tableau history、LINGO 风格分析报告
- 建模特色：集合/数据建模、2D product set、运输/指派风格模型

Keep the hero and card descriptions short. Do not add long explanatory paragraphs.

Sync the short capability bullets into:
- `docs/2026-03-27-current-core-features.md`
- `README.md`

**Step 4: Run tests to verify GREEN**

Run:
- `npx vitest run src/features/welcome/ArchitectureOverviewPage.test.tsx`

Expected:
- PASS

**Step 5: Commit**

```bash
git add src/features/welcome/architectureContent.ts src/features/welcome/ArchitectureOverviewPage.test.tsx docs/2026-03-27-current-core-features.md README.md
git commit -m "docs: list analysis and diagnostics strengths concisely"
```

---

### Task 6: Extend the LINGO AST and semantic layer for 2D product sets

**Files:**
- Modify: `src/domain/lingo/ast.ts`
- Modify: `src/domain/lingo/parser.ts`
- Modify: `src/domain/lingo/semantic.ts`
- Modify: `src/domain/lingo/symbolTable.ts`
- Modify: `src/domain/lingo/compileLingoModel.ts`
- Modify: `src/domain/lingo/compileLingoModel.test.ts`

**Step 1: Write the failing tests**

```ts
it('parses and validates a transportation-style 2d product set', () => {
  const result = compileCurrentLingoSource(`
MODEL:
SETS:
  WH /A, B/: SUPPLY;
  ST /1, 2/: DEMAND;
  ROUTES(WH, ST): COST, X;
ENDSETS
DATA:
  SUPPLY = 30 20;
  DEMAND = 10 40;
  COST = 2 3 4 1;
ENDDATA
MIN = @SUM(ROUTES(I, J): COST(I, J) * X(I, J));
@FOR(WH(I): @SUM(ST(J): X(I, J)) <= SUPPLY(I));
@FOR(ST(J): @SUM(WH(I): X(I, J)) >= DEMAND(J));
@FOR(ROUTES(I, J): X(I, J) >= 0);
END
`);

  expect(result.ok).toBe(true);
});
```

**Step 2: Run tests to verify RED**

Run:
- `npx vitest run src/domain/lingo/compileLingoModel.test.ts`

Expected:
- FAIL because the current grammar only supports primitive sets, single-index references, and one-iterator `@SUM/@FOR`

**Step 3: Write the minimal implementation**

Extend the AST and semantic model to support:
- primitive set definitions: `A /.../: ATTR;`
- product set definitions: `ROUTES(WH, ST): COST, X;`
- one-index and two-index references
- one-iterator and two-iterator aggregate headers

Semantic rules:
- product-set parent sets must exist
- product-set attributes have arity `2`
- `COST(I, J)` / `X(I, J)` must match the declared parent-set order
- flattened matrix data length must equal `|WH| * |ST|`

Keep this task pure compile-time only. Do not instantiate or solve 2D models yet.

**Step 4: Run tests to verify GREEN**

Run:
- `npx vitest run src/domain/lingo/compileLingoModel.test.ts`

Expected:
- PASS

**Step 5: Commit**

```bash
git add src/domain/lingo/ast.ts src/domain/lingo/parser.ts src/domain/lingo/semantic.ts src/domain/lingo/symbolTable.ts src/domain/lingo/compileLingoModel.ts src/domain/lingo/compileLingoModel.test.ts
git commit -m "feat: add 2d product-set syntax and semantic validation"
```

---

### Task 7: Extend editor intelligence for 2D symbols and iterators

**Files:**
- Modify: `src/features/editor/lpSymbolAnalysis.ts`
- Modify: `src/features/editor/lpHover.ts`
- Modify: `src/features/editor/lpCompletion.ts`
- Modify: `src/features/editor/lpSymbolAnalysis.test.ts`
- Modify: `src/features/editor/lpCompletion.test.ts`
- Modify: `src/features/editor/lpHover.test.ts`
- Modify: `src/features/editor/lpDefinition.test.ts`
- Modify: `src/features/editor/lpReferences.test.ts`

**Step 1: Write the failing tests**

```ts
it('tracks 2d attributes and iterators in editor symbol analysis', () => {
  const analysis = analyzeLpSource(transportSource);

  expect(analysis.diagnostics).toEqual([]);
  expect(analysis.symbolTable.get('ROUTES')).toBeDefined();
  expect(analysis.symbolTable.get('X')?.indexSet).toBe('WH × ST');
  expect(analysis.variableCount).toBe(4);
});
```

```ts
expect(getHoverInfoAtPosition(transportSource, 10, 28)?.indexSet).toBe('WH × ST');
expect(findDefinitionAtPosition(transportSource, 10, 24)?.line).toBe(5);
```

**Step 2: Run tests to verify RED**

Run:
- `npx vitest run src/features/editor/lpSymbolAnalysis.test.ts src/features/editor/lpCompletion.test.ts src/features/editor/lpHover.test.ts src/features/editor/lpDefinition.test.ts src/features/editor/lpReferences.test.ts`

Expected:
- FAIL because editor analysis currently assumes one-dimensional sets and single-index attributes only

**Step 3: Write the minimal implementation**

Update `lpSymbolAnalysis.ts` so it can:
- record product-set symbols
- format index-set display as `WH × ST`
- count flattened 2D variables for editor stats
- collect declaration/reference spans for two-index attributes and iterators

Then adjust hover/completion text to present the richer symbol metadata without changing editor UI chrome.

**Step 4: Run tests to verify GREEN**

Run:
- `npx vitest run src/features/editor/lpSymbolAnalysis.test.ts src/features/editor/lpCompletion.test.ts src/features/editor/lpHover.test.ts src/features/editor/lpDefinition.test.ts src/features/editor/lpReferences.test.ts`

Expected:
- PASS

**Step 5: Commit**

```bash
git add src/features/editor/lpSymbolAnalysis.ts src/features/editor/lpHover.ts src/features/editor/lpCompletion.ts src/features/editor/lpSymbolAnalysis.test.ts src/features/editor/lpCompletion.test.ts src/features/editor/lpHover.test.ts src/features/editor/lpDefinition.test.ts src/features/editor/lpReferences.test.ts
git commit -m "feat: extend editor tooling for 2d product sets"
```

---

### Task 8: Lower continuous 2D transportation and assignment models into the current simplex path

**Files:**
- Modify: `src/domain/lingo/instantiateToInternalModel.ts`
- Modify: `src/domain/lingo/compileLingoModel.ts`
- Modify: `src/domain/lingo/compileLingoModel.test.ts`
- Modify: `src/domain/solver/simplexSolver.test.ts`
- Modify: `src/domain/solver/solverSensitivity.test.ts`
- Modify: `src/features/run/runCurrentModel.test.ts`

**Step 1: Write the failing tests**

```ts
it('flattens a 2d transportation model into a stable legacy LP', () => {
  const result = compileCurrentLingoSource(transportSource);
  if (!result.ok) throw new Error('expected compile to succeed');

  expect(result.model.variableNames).toEqual(['X(A,1)', 'X(A,2)', 'X(B,1)', 'X(B,2)']);
  expect(result.model.constraintLabels).toEqual(['WH[A]', 'WH[B]', 'ST[1]', 'ST[2]']);
});

it('solves the continuous 2d transportation model through the existing simplex engine', async () => {
  const result = await runCurrentModel(transportSource);

  expect(result.status).toBe('OPTIMAL');
  expect(result.solveInfo?.solverName).toBe('内置单纯形求解器');
  expect(result.analysisReport?.kind).toBe('optimal');
});
```

**Step 2: Run tests to verify RED**

Run:
- `npx vitest run src/domain/lingo/compileLingoModel.test.ts src/domain/solver/simplexSolver.test.ts src/domain/solver/solverSensitivity.test.ts src/features/run/runCurrentModel.test.ts`

Expected:
- FAIL because 2D attributes cannot yet be instantiated into coefficients, labels, and constraints

**Step 3: Write the minimal implementation**

In `instantiateToInternalModel.ts`:
- add deterministic flattening for product-set attributes in parent-set order
- expand `X(I, J)` into `X(A,1)` style variable labels
- expand `@SUM(ROUTES(I, J): ...)` and nested primitive-set loops into linear forms
- preserve direct nonnegativity-row stripping for flattened 2D variables

Constraint label rules:
- `@FOR(WH(I): ...)` => `WH[A]`, `WH[B]`
- `@FOR(ST(J): ...)` => `ST[1]`, `ST[2]`
- unlabeled standalone constraints keep existing `R1`, `R2` behavior

**Step 4: Run tests to verify GREEN**

Run:
- `npx vitest run src/domain/lingo/compileLingoModel.test.ts src/domain/solver/simplexSolver.test.ts src/domain/solver/solverSensitivity.test.ts src/features/run/runCurrentModel.test.ts`

Expected:
- PASS

**Step 5: Commit**

```bash
git add src/domain/lingo/instantiateToInternalModel.ts src/domain/lingo/compileLingoModel.ts src/domain/lingo/compileLingoModel.test.ts src/domain/solver/simplexSolver.test.ts src/domain/solver/solverSensitivity.test.ts src/features/run/runCurrentModel.test.ts
git commit -m "feat: solve continuous 2d transportation models with simplex"
```

---

### Task 9: Add transportation/assignment samples and concise syntax help

**Files:**
- Create: `samples/transport-problem.lpi`
- Create: `samples/assignment-problem.lpi`
- Modify: `src/features/files/sampleDocuments.ts`
- Modify: `src/features/welcome/welcomeContent.ts`
- Modify: `src/features/welcome/SyntaxReferencePage.test.tsx`
- Modify: `src/features/welcome/WelcomePage.test.tsx`
- Modify: `docs/2026-03-27-current-core-features.md`
- Modify: `README.md`

**Step 1: Write the failing tests**

```tsx
it('mentions 2d product-set transportation syntax in the syntax reference', () => {
  const markup = renderToStaticMarkup(<SyntaxReferencePage />);

  expect(markup).toContain('ROUTES(WH, ST): COST, X;');
  expect(markup).toContain('@SUM(ROUTES(I, J): COST(I, J) * X(I, J))');
});
```

```tsx
it('keeps classroom-friendly samples discoverable on the welcome path', () => {
  expect(sampleDocuments.map((sample) => sample.id)).toEqual(
    expect.arrayContaining(['transport-problem', 'assignment-problem']),
  );
});
```

**Step 2: Run tests to verify RED**

Run:
- `npx vitest run src/features/welcome/SyntaxReferencePage.test.tsx src/features/welcome/WelcomePage.test.tsx`

Expected:
- FAIL because no 2D samples or syntax snippets are exposed yet

**Step 3: Write the minimal implementation**

Add two classroom-ready examples:
- `transport-problem.lpi`
- `assignment-problem.lpi`

Update `welcomeContent.ts` supported syntax/examples so the docs mention:
- 2D product-set declaration
- transportation objective with `@SUM(ROUTES(I, J): ...)`
- continuous assignment-style model using the same product-set pattern

Keep copy terse; do not add long tutorial prose.

**Step 4: Run tests to verify GREEN**

Run:
- `npx vitest run src/features/welcome/SyntaxReferencePage.test.tsx src/features/welcome/WelcomePage.test.tsx`

Expected:
- PASS

**Step 5: Commit**

```bash
git add samples/transport-problem.lpi samples/assignment-problem.lpi src/features/files/sampleDocuments.ts src/features/welcome/welcomeContent.ts src/features/welcome/SyntaxReferencePage.test.tsx src/features/welcome/WelcomePage.test.tsx docs/2026-03-27-current-core-features.md README.md
git commit -m "docs: add transportation and assignment modeling examples"
```

---

## Verification Sweep Before Claiming Completion

Run:
- `npx vitest run src/domain/solver/solverAnalysis.test.ts src/domain/solver/solverSensitivity.test.ts src/domain/solver/simplexSolver.test.ts src/features/results/ResultDetails.test.tsx src/features/results/buildTextReport.test.ts src/features/welcome/ArchitectureOverviewPage.test.tsx src/domain/lingo/compileLingoModel.test.ts src/features/editor/lpSymbolAnalysis.test.ts src/features/editor/lpCompletion.test.ts src/features/editor/lpHover.test.ts src/features/editor/lpDefinition.test.ts src/features/editor/lpReferences.test.ts src/features/run/runCurrentModel.test.ts src/features/welcome/SyntaxReferencePage.test.tsx src/features/welcome/WelcomePage.test.tsx`
- `npx playwright test e2e/result-pane.spec.ts`

Expected:
- PASS
- right-side result pane shows new analysis sections without shell/layout regressions
- continuous 2D transportation source compiles and solves through the existing simplex path

---

## Deferred Follow-Up: External File Import Recommended Path

Not part of this implementation plan, but the next correct direction is:

1. Keep `DATA:` as the only user-facing import entry.
2. Add declarative source specs such as `@CSV(...)` / `@EXCEL(...)` instead of ad-hoc upload widgets.
3. Let the front end handle file picking and mapping preview only.
4. Let Tauri / Rust resolve file contents into scalar / vector / matrix payloads.
5. Insert a `data-resolution` phase between parse/semantic and `instantiateToInternalModel`.

Phase order recommendation:
- first `CSV`
- then `.xlsx`
- then `SQLite`

This keeps the modeling language stable and avoids coupling import logic to the current UI shell.
