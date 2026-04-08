# HiGHS-First Course Solver Migration Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Replace the current TypeScript-only solver path with a HiGHS-backed native solve path for course-level operations research models, while preserving the existing in-app simplex engine for teaching/tableau history on plain continuous LPs.

**Architecture:** Keep the current LINGO front-end in TypeScript, but split compilation from solver execution. The compiler should emit a richer solver-agnostic native model plus an optional legacy `InternalLPModel`; `runCurrentModel` then routes either to the existing `simplexSolver.ts` (teaching mode for plain LP) or to a new Tauri/Rust HiGHS bridge (LP/IP/MIP fast mode). Variable-domain syntax (`@BIN`, `@GIN`, `@FREE`, `@BND`) will be parsed and validated in TypeScript, then enforced in HiGHS through the Rust bridge.

**Tech Stack:** TypeScript, React, Tauri 2, Rust 2021, `highs` crate, `serde`, Vitest, Playwright, fraction.js

---

## Execution Snapshot (2026-04-04)

### Resume workspace
- Continue code changes only in clean worktree: `D:\Course\DAZUOYE\.worktrees\highs-course-solver-migration`
- Active branch: `feat/highs-course-solver-migration`
- This handoff note lives in the main docs folder because the plan file is not present inside the worktree: `D:\Course\DAZUOYE\docs\plans\2026-04-04-highs-course-solver-migration.md`
- Do **not** switch code implementation back to the original dirty workspace for this migration

### Non-negotiable constraints
- Use `superpowers:executing-plans`
- Follow strict TDD: failing test first, then minimal implementation, then verification
- Keep the built-in simplex solver for teaching LP tableau/history on plain continuous LP
- Add HiGHS as the native solver path for `@BIN / @GIN / @FREE / @BND` and LP / IP / MIP
- Do **not** expand Phase 1 into NLP / QCP / full LINGO compatibility

### Already completed and committed
- Task 1 complete — native solver model contract (`0be200f`)
- Task 2 complete — variable-domain directive parsing/semantics (`b5acdbb`)
- Task 3 complete — native/legacy model instantiation split (`e4abdf8`)

### Implemented ahead of schedule but still uncommitted
- Help surface split: `技术栈与架构` and `语法参考` are now separate pages
- New `ArchitectureOverviewPage` and separate help/menu routing
- Center view enum expanded to `welcome | architecture | syntax | editor`
- Welcome/help copy rewritten to honestly describe the dual-engine architecture and Phase 1 boundary
- `README.md` and `docs/2026-03-27-current-core-features.md` refreshed to match current architecture
- Regression fix: `lpSymbolAnalysis` now handles variable-domain directives inside `@FOR` without treating them as constraints

> Note: this ahead-of-plan docs/help batch should not be mistaken for final completion of Task 7 / Task 10. A final docs pass is still required after the HiGHS bridge and result routing land.

### Verification already green for the current uncommitted batch
- `npx vitest run src/app/startupLoadPolicy.test.ts src/stores/workspaceStore.test.ts src/app/useIdeCommands.test.tsx src/features/editor/EditorPane.test.tsx src/features/editor/lpSymbolAnalysis.test.ts src/features/welcome/WelcomePage.test.tsx src/features/welcome/SyntaxReferencePage.test.tsx src/features/editor/lpLanguage.test.ts src/features/editor/lpCompletion.test.ts src/domain/lingo/compileLingoModel.test.ts src/domain/solver/simplexSolver.test.ts src/domain/solver/solverSensitivity.test.ts`
  - Result: 12 files, 41 tests passed
- `npm run build`
  - Result: passed

### Exact resume order
1. Run `git status` in the clean worktree
2. Commit the current uncommitted help/docs batch first
   - Suggested message: `docs: split architecture and syntax help surfaces`
3. Start **Task 4** and follow TDD strictly
   - First add failing Rust smoke tests for LP and MIP
   - Then implement the HiGHS bridge in `src-tauri`

### Ready-to-paste resume prompt

```text
Continue in D:\Course\DAZUOYE\.worktrees\highs-course-solver-migration on branch feat/highs-course-solver-migration.

Use superpowers:executing-plans on D:\Course\DAZUOYE\docs\plans\2026-04-04-highs-course-solver-migration.md and follow the plan task-by-task.

Non-negotiable constraints:
- follow strict TDD
- keep builtin simplex for teaching LP tableau/history on plain continuous LP
- add HiGHS as native solver for @BIN/@GIN/@FREE/@BND and LP/IP/MIP
- do not expand Phase 1 to NLP/QCP/full LINGO

Important current state:
- Task 1/2/3 are already done and committed: 0be200f, b5acdbb, e4abdf8
- there is an uncommitted help/docs batch already implemented in the clean worktree
- that batch splits “技术栈与架构” from “语法参考”, adds ArchitectureOverviewPage, refreshes README/docs, and includes a regression fix for lpSymbolAnalysis handling variable directives inside @FOR
- verification for that uncommitted batch is already green: the targeted vitest suite passed (12 files, 41 tests) and npm run build passed

Execution order:
1. inspect git status
2. commit the current uncommitted help/docs batch first
3. begin Task 4 with failing Rust tests first
4. continue the plan from there

Do not touch the original dirty workspace.
```

---

## Scope Guardrails

### In scope for this plan
- `@BIN`, `@GIN`, `@FREE`, `@BND`
- LP / IP / MIP through HiGHS
- Existing LP teaching tableau path stays available
- Solver engine routing (`builtin-simplex` vs `highs`)
- Objective value, primal solution, reduced costs, shadow prices, slack/surplus, constraint status, solve logs
- Status mapping for `OPTIMAL / INFEASIBLE / UNBOUNDED / SOLVER_ERROR`
- Updated syntax reference, docs, and result/report surfaces

### Explicitly out of scope for the first pass
- Full LINGO compatibility
- `INIT`, `SUBMODEL`, `@IF`, external Excel/DB imports
- NLP / QCP
- Full sensitivity ranging UI
- Reproducing step-by-step HiGHS pivot history inside the current tableau UI

### Important design decision
Keep a **dual-engine design**:
- **Built-in simplex**: only for plain continuous LPs where tableau/history matters
- **HiGHS**: for all models using new domain/bounds directives, and optionally for any future “fast solve” path

This avoids breaking the current teaching UX while unlocking MIP support quickly.

---

### Task 1: Introduce a solver-agnostic native model contract

**Files:**
- Create: `src/domain/model/nativeModel.ts`
- Create: `src/domain/model/nativeModel.test.ts`
- Modify: `src/domain/model/types.ts`
- Modify: `src/domain/lingo/compileLingoModel.ts`
- Modify: `src/domain/lingo/currentLingoSource.ts`
- Test: `src/domain/model/nativeModel.test.ts`
- Test: `src/domain/lingo/compileLingoModel.test.ts`

**Step 1: Write the failing test**

Add a new test file that locks the native contract before implementation.

```ts
import { describe, expect, it } from 'vitest';
import { compileCurrentLingoSource } from '../lingo/currentLingoSource';

describe('native solve model contract', () => {
  it('emits a native model and marks plain LP models as builtin-compatible', () => {
    const result = compileCurrentLingoSource(`
MODEL:
MAX = 3 * X1 + 2 * X2;
X1 + X2 <= 4;
X1 >= 0;
X2 >= 0;
END
`);

    expect(result.ok).toBe(true);
    if (!result.ok) throw new Error('expected compile success');

    expect(result.nativeModel.variables.map((v) => v.kind)).toEqual(['continuous', 'continuous']);
    expect(result.compatibility.builtinSimplex).toBe(true);
    expect(result.compatibility.highs).toBe(true);
  });
});
```

**Step 2: Run test to verify it fails**

Run:
- `npx vitest run src/domain/model/nativeModel.test.ts src/domain/lingo/compileLingoModel.test.ts`

Expected: FAIL because `nativeModel` / `compatibility` do not exist yet.

**Step 3: Write minimal implementation**

Create a native contract with string-safe numeric fields so it can cross the Tauri boundary cleanly.

```ts
export type NativeVariableKind = 'continuous' | 'integer' | 'binary';

export interface NativeVariableSpec {
  name: string;
  kind: NativeVariableKind;
  lowerBound: string | null;
  upperBound: string | null;
}

export interface NativeConstraintSpec {
  label: string;
  relation: '<=' | '>=' | '=';
  rhs: string;
  coefficients: Array<{ column: number; value: string }>;
}

export interface NativeSolveModel {
  name?: string;
  objectiveSense: 'max' | 'min';
  objective: string[];
  variables: NativeVariableSpec[];
  constraints: NativeConstraintSpec[];
}

export interface SolverCompatibility {
  builtinSimplex: boolean;
  highs: boolean;
  reason?: string;
}
```

Update the compile result shape so success returns:
- `nativeModel: NativeSolveModel`
- `compatibility: SolverCompatibility`
- `model?: InternalLPModel`

**Step 4: Run test to verify it passes**

Run:
- `npx vitest run src/domain/model/nativeModel.test.ts src/domain/lingo/compileLingoModel.test.ts`

Expected: PASS

**Step 5: Commit**

```bash
git add src/domain/model/nativeModel.ts src/domain/model/nativeModel.test.ts src/domain/model/types.ts src/domain/lingo/compileLingoModel.ts src/domain/lingo/currentLingoSource.ts src/domain/lingo/compileLingoModel.test.ts
git commit -m "refactor: add native solver model contract"
```

---

### Task 2: Extend the LINGO parser and semantic layer for variable domain directives

**Files:**
- Modify: `src/domain/lingo/tokenTypes.ts`
- Modify: `src/domain/lingo/lexer.ts`
- Modify: `src/domain/lingo/ast.ts`
- Modify: `src/domain/lingo/parser.ts`
- Modify: `src/domain/lingo/semantic.ts`
- Modify: `src/domain/lingo/symbolTable.ts`
- Modify: `src/domain/lingo/currentLingoSource.ts`
- Test: `src/domain/lingo/compileLingoModel.test.ts`
- Test: `src/features/editor/lpLanguage.test.ts`

**Step 1: Write the failing test**

Add parser/semantic tests for the first supported directive set:
- `@BIN(X1);`
- `@GIN(X2);`
- `@FREE(X3);`
- `@BND(-5, X4, 8);`
- `@FOR(PRODUCTS(I): @BIN(X(I)));`

Example:

```ts
it('accepts binary, integer, free, and bounded variable directives', () => {
  const result = compileCurrentLingoSource(`
MODEL:
MAX = X1 + X2 + X3 + X4;
@BIN(X1);
@GIN(X2);
@FREE(X3);
@BND(-5, X4, 8);
END
`);

  expect(result.ok).toBe(true);
  if (!result.ok) throw new Error('expected compile success');

  expect(result.nativeModel.variables).toEqual(
    expect.arrayContaining([
      expect.objectContaining({ name: 'X1', kind: 'binary', lowerBound: '0', upperBound: '1' }),
      expect.objectContaining({ name: 'X2', kind: 'integer' }),
      expect.objectContaining({ name: 'X3', lowerBound: null, upperBound: null }),
      expect.objectContaining({ name: 'X4', lowerBound: '-5', upperBound: '8' }),
    ]),
  );
});
```

Add negative tests for:
- duplicate conflicting directives
- `@BND` lower > upper
- `@BIN` on non-scalar symbol if not expanded through `@FOR`
- unknown symbol inside directives

**Step 2: Run test to verify it fails**

Run:
- `npx vitest run src/domain/lingo/compileLingoModel.test.ts src/features/editor/lpLanguage.test.ts`

Expected: FAIL because `@BND` is not recognized and directives are not lowered.

**Step 3: Write minimal implementation**

Update the AST so model statements can include variable-domain directives.

Implementation rules:
- default domain: continuous, lower bound `0`, upper bound `+∞`
- `@FREE(X)` => lower `null`, upper `null`
- `@GIN(X)` => kind `integer`
- `@BIN(X)` => kind `binary`, lower `0`, upper `1`
- `@BND(l, X, u)` => override lower/upper with exact parsed values
- when directives appear inside `@FOR`, expand them per instantiated member
- semantic layer must reject contradictory or malformed bounds early

Also extend `LINGO_SOURCE_PATTERN` to include `@BND`.

**Step 4: Run test to verify it passes**

Run:
- `npx vitest run src/domain/lingo/compileLingoModel.test.ts src/features/editor/lpLanguage.test.ts`

Expected: PASS

**Step 5: Commit**

```bash
git add src/domain/lingo/tokenTypes.ts src/domain/lingo/lexer.ts src/domain/lingo/ast.ts src/domain/lingo/parser.ts src/domain/lingo/semantic.ts src/domain/lingo/symbolTable.ts src/domain/lingo/currentLingoSource.ts src/domain/lingo/compileLingoModel.test.ts src/features/editor/lpLanguage.test.ts
git commit -m "feat: parse lingo variable domain directives"
```

---

### Task 3: Instantiate native models and keep the legacy LP path only when valid

**Files:**
- Create: `src/domain/lingo/instantiateToNativeModel.ts`
- Modify: `src/domain/lingo/instantiateToInternalModel.ts`
- Modify: `src/domain/lingo/compileLingoModel.ts`
- Test: `src/domain/lingo/compileLingoModel.test.ts`
- Test: `src/features/run/runCurrentModel.test.ts`

**Step 1: Write the failing test**

Add tests asserting:
- plain continuous LP emits both `nativeModel` and legacy `model`
- model with `@BIN/@GIN/@FREE/@BND` emits `nativeModel` but sets `compatibility.builtinSimplex = false`
- compile succeeds even when the built-in solver cannot represent the model

```ts
it('marks integer/free/bounded models as native-only', () => {
  const result = compileCurrentLingoSource(`
MODEL:
MAX = X1 + X2;
X1 + X2 <= 5;
@GIN(X1);
@FREE(X2);
END
`);

  expect(result.ok).toBe(true);
  if (!result.ok) throw new Error('expected compile success');

  expect(result.compatibility.builtinSimplex).toBe(false);
  expect(result.model).toBeUndefined();
  expect(result.nativeModel.variables.map((v) => v.kind)).toEqual(['integer', 'continuous']);
});
```

**Step 2: Run test to verify it fails**

Run:
- `npx vitest run src/domain/lingo/compileLingoModel.test.ts src/features/run/runCurrentModel.test.ts`

Expected: FAIL because compile currently assumes one solver shape.

**Step 3: Write minimal implementation**

Implement a new instantiation flow:
- `instantiateToNativeModel(program, symbolTable)` always runs on successful semantic analysis
- `instantiateToInternalModel(...)` only runs when all variables are continuous and all bounds remain representable by the current simplex engine
- `compileLingoModel(...)` computes compatibility flags centrally

Compatibility rules for the built-in solver:
- only continuous variables
- no free variables
- all lower bounds must be zero
- no upper bounds other than `+∞`

**Step 4: Run test to verify it passes**

Run:
- `npx vitest run src/domain/lingo/compileLingoModel.test.ts src/features/run/runCurrentModel.test.ts`

Expected: PASS

**Step 5: Commit**

```bash
git add src/domain/lingo/instantiateToNativeModel.ts src/domain/lingo/instantiateToInternalModel.ts src/domain/lingo/compileLingoModel.ts src/domain/lingo/compileLingoModel.test.ts src/features/run/runCurrentModel.test.ts
git commit -m "refactor: split native and legacy model instantiation"
```

---

### Task 4: Add a Rust HiGHS bridge that can solve smoke-test LP and MIP models

**Files:**
- Modify: `src-tauri/Cargo.toml`
- Modify: `src-tauri/src/lib.rs`
- Create: `src-tauri/src/highs_types.rs`
- Create: `src-tauri/src/highs_mapper.rs`
- Create: `src-tauri/src/highs_solver.rs`
- Create: `src-tauri/src/highs_bridge.rs`
- Test: `src-tauri/tests/highs_lp_smoke.rs`
- Test: `src-tauri/tests/highs_mip_domains.rs`

**Step 1: Write the failing test**

Create Rust integration tests that prove the bridge can solve:
- one continuous LP
- one MIP with an integer variable
- one model with a free variable and explicit bounds

Example test skeleton:

```rust
#[test]
fn solves_basic_lp() {
    let request = sample_lp_request();
    let response = solve_native_highs(request).expect("solve should succeed");
    assert_eq!(response.status, "OPTIMAL");
    assert_eq!(response.variable_values[0].name, "X1");
}
```

**Step 2: Run test to verify it fails**

Run:
- `cargo test --manifest-path src-tauri/Cargo.toml highs_lp_smoke -- --nocapture`
- `cargo test --manifest-path src-tauri/Cargo.toml highs_mip_domains -- --nocapture`

Expected: FAIL because the solver bridge does not exist yet.

**Step 3: Write minimal implementation**

Add dependencies:
- `highs = "2.0.0"`
- `serde = { version = "1", features = ["derive"] }`
- `thiserror = "2"` (if needed for clean error mapping)

Implement request/response structs in Rust:

```rust
#[derive(Deserialize)]
pub struct NativeSolveRequest {
    pub model: NativeSolveModel,
    pub want_duals: bool,
}

#[derive(Serialize)]
pub struct NativeSolveResponse {
    pub status: String,
    pub objective_value: Option<f64>,
    pub variable_values: Vec<NamedValue>,
    pub reduced_costs: Vec<NamedValue>,
    pub row_values: Vec<NamedValue>,
    pub row_duals: Vec<NamedValue>,
    pub logs: Vec<String>,
    pub solver_name: String,
}
```

Use `highs::RowProblem` as the builder because the compiler already produces row-wise constraints naturally.

Implementation requirements:
- convert objective sense `max/min`
- set variable bounds from native model
- use integer columns for `integer` and `binary`
- derive row lower/upper bounds from `<=`, `>=`, `=`
- set HiGHS quiet by default, but keep important status lines in `logs`

Expose one Tauri command:
- `solve_with_highs(request: NativeSolveRequest) -> Result<NativeSolveResponse, String>`

**Step 4: Run test to verify it passes**

Run:
- `cargo test --manifest-path src-tauri/Cargo.toml highs_lp_smoke -- --nocapture`
- `cargo test --manifest-path src-tauri/Cargo.toml highs_mip_domains -- --nocapture`

Expected: PASS

**Step 5: Commit**

```bash
git add src-tauri/Cargo.toml src-tauri/src/lib.rs src-tauri/src/highs_types.rs src-tauri/src/highs_mapper.rs src-tauri/src/highs_solver.rs src-tauri/src/highs_bridge.rs src-tauri/tests/highs_lp_smoke.rs src-tauri/tests/highs_mip_domains.rs
git commit -m "feat: add highs native solver bridge"
```

---

### Task 5: Wire the frontend solve path to Tauri and auto-route models to the correct engine

**Files:**
- Create: `src/infrastructure/tauri/invokeTauri.ts`
- Create: `src/features/run/solveWithHighs.ts`
- Modify: `src/features/run/runCurrentModel.ts`
- Test: `src/features/run/runCurrentModel.test.ts`

**Step 1: Write the failing test**

Add tests that prove routing behavior:
- plain LP without directives uses built-in simplex
- model with `@GIN/@BIN/@FREE/@BND` uses HiGHS
- if Tauri is unavailable in browser-only mode, native-only models fail with a clear message

```ts
it('routes integer models to highs', async () => {
  const invoke = vi.fn().mockResolvedValue(sampleNativeResponse);
  setInvokeMock(invoke);

  await runCurrentModel(`
MODEL:
MAX = X1;
@GIN(X1);
END
`);

  expect(invoke).toHaveBeenCalledWith('solve_with_highs', expect.anything());
});
```

**Step 2: Run test to verify it fails**

Run:
- `npx vitest run src/features/run/runCurrentModel.test.ts`

Expected: FAIL because no native routing exists.

**Step 3: Write minimal implementation**

Create a thin wrapper around Tauri `invoke` so tests can mock one seam.

Implement routing policy in `runCurrentModel`:
- compile source
- if compile fails => existing parse flow
- if `compatibility.builtinSimplex === true` and no explicit native requirement => keep current simplex path
- otherwise => call `solveWithHighs(nativeModel)`

For browser-only runs without Tauri:
- return `SOLVER_ERROR`
- log: `该模型需要 HiGHS 原生求解器；请在桌面版 Tauri 环境中运行。`

**Step 4: Run test to verify it passes**

Run:
- `npx vitest run src/features/run/runCurrentModel.test.ts`

Expected: PASS

**Step 5: Commit**

```bash
git add src/infrastructure/tauri/invokeTauri.ts src/features/run/solveWithHighs.ts src/features/run/runCurrentModel.ts src/features/run/runCurrentModel.test.ts
git commit -m "feat: route native-only models to highs"
```

---

### Task 6: Normalize HiGHS results into the existing UI result contract

**Files:**
- Modify: `src/domain/model/types.ts`
- Modify: `src/features/run/solveWithHighs.ts`
- Modify: `src/features/results/buildTextReport.ts`
- Modify: `src/features/results/buildTextReport.test.ts`
- Modify: `src/features/results/formatSolveInfo.ts`
- Modify: `src/features/results/ResultSummary.tsx`
- Modify: `src/features/results/SolveInfoPanel.tsx`
- Modify: `src/features/results/VariableTable.tsx`
- Modify: `src/features/results/ConstraintStatusTable.tsx`
- Test: `src/domain/solver/solverSensitivity.test.ts`
- Test: `src/features/results/buildTextReport.test.ts`

**Step 1: Write the failing test**

Reuse the existing sensitivity fixtures and assert that the HiGHS path produces UI-compatible outputs:
- variable values
- reduced costs
- shadow prices
- slack/surplus
- constraint status labels
- solver name / method name / solve time logs

Add a result mapping test with an expected shape:

```ts
expect(result.solveInfo?.solverName).toBe('HiGHS');
expect(result.reducedCosts?.X1).toBeDefined();
expect(result.shadowPrices?.R1).toBeDefined();
expect(result.logs.some((line) => line.includes('HiGHS'))).toBe(true);
```

**Step 2: Run test to verify it fails**

Run:
- `npx vitest run src/domain/solver/solverSensitivity.test.ts src/features/results/buildTextReport.test.ts`

Expected: FAIL because native results are not mapped into `SolverResult` yet.

**Step 3: Write minimal implementation**

Map native response into the existing UI contract.

Rules:
- variable values => `solution`
- column duals => reduced-cost candidates
- row duals => shadow-price candidates
- row activity values + original rhs/relation => slack / surplus / binding status
- status mapping:
  - `Optimal` => `OPTIMAL`
  - `Infeasible` => `INFEASIBLE`
  - `Unbounded` => `UNBOUNDED`
  - `UnboundedOrInfeasible` => rerun once with presolve disabled; if still ambiguous, surface `SOLVER_ERROR` with an explanatory log
- `history` stays empty for HiGHS responses
- `solveInfo.solverName = 'HiGHS'`
- `solveInfo.methodName = 'Native LP/MIP solve'`

Important verification rule:
- use the existing LP fixtures from `solverSensitivity.test.ts` to calibrate reduced-cost and shadow-price sign conventions until the mapped results match current UI expectations

**Step 4: Run test to verify it passes**

Run:
- `npx vitest run src/domain/solver/solverSensitivity.test.ts src/features/results/buildTextReport.test.ts src/features/run/runCurrentModel.test.ts`

Expected: PASS

**Step 5: Commit**

```bash
git add src/domain/model/types.ts src/features/run/solveWithHighs.ts src/features/results/buildTextReport.ts src/features/results/buildTextReport.test.ts src/features/results/formatSolveInfo.ts src/features/results/ResultSummary.tsx src/features/results/SolveInfoPanel.tsx src/features/results/VariableTable.tsx src/features/results/ConstraintStatusTable.tsx src/domain/solver/solverSensitivity.test.ts src/features/run/runCurrentModel.test.ts
git commit -m "feat: map highs results into ui solver contract"
```

---

### Task 7: Update editor/help/docs so the new syntax is visible and testable

**Files:**
- Modify: `src/features/editor/lpLanguage.ts`
- Modify: `src/features/editor/lpCompletion.ts`
- Modify: `src/features/welcome/SyntaxReferencePage.tsx`
- Modify: `src/features/welcome/welcomeContent.ts`
- Modify: `src/features/welcome/WelcomePage.test.tsx`
- Modify: `docs/2026-03-27-current-core-features.md`
- Test: `src/features/editor/lpLanguage.test.ts`
- Test: `src/features/welcome/WelcomePage.test.tsx`

**Step 1: Write the failing test**

Add checks that the help surfaces and editor keyword patterns include:
- `@BIN`
- `@GIN`
- `@FREE`
- `@BND`
- the phrase that integer/bounded models are solved by HiGHS in the desktop build

**Step 2: Run test to verify it fails**

Run:
- `npx vitest run src/features/editor/lpLanguage.test.ts src/features/welcome/WelcomePage.test.tsx`

Expected: FAIL because the docs and keyword lists still describe the old subset.

**Step 3: Write minimal implementation**

Update:
- keyword lists and completion suggestions
- syntax reference support/unsupported lists
- welcome-page copy describing dual-engine behavior
- current feature summary doc

Do not promise unsupported features such as NLP/QCP.

**Step 4: Run test to verify it passes**

Run:
- `npx vitest run src/features/editor/lpLanguage.test.ts src/features/welcome/WelcomePage.test.tsx`

Expected: PASS

**Step 5: Commit**

```bash
git add src/features/editor/lpLanguage.ts src/features/editor/lpCompletion.ts src/features/welcome/SyntaxReferencePage.tsx src/features/welcome/welcomeContent.ts src/features/welcome/WelcomePage.test.tsx docs/2026-03-27-current-core-features.md src/features/editor/lpLanguage.test.ts
git commit -m "docs: expose highs-backed syntax extensions"
```

---

### Task 8: Guard the UX for empty tableau/history on native solves

**Files:**
- Modify: `src/features/history/TableauView.tsx`
- Modify: `src/features/history/StepInspector.tsx`
- Modify: `src/features/results/ResultPane.tsx`
- Test: `e2e/result-pane.spec.ts`
- Test: `src/features/results/formatResultSummary.test.ts`

**Step 1: Write the failing test**

Add a test that loads a HiGHS-native result and verifies:
- result pane shows solver name `HiGHS`
- history/tableau tabs do not crash on empty `history`
- the UI explains that tableau history is only available in teaching mode / built-in simplex

**Step 2: Run test to verify it fails**

Run:
- `npx vitest run src/features/results/formatResultSummary.test.ts`
- `npx playwright test e2e/result-pane.spec.ts`

Expected: FAIL or flaky empty-state rendering.

**Step 3: Write minimal implementation**

Add a stable empty state for native solves:
- if `history.length === 0` and `solverName === 'HiGHS'`, show a message such as `当前结果来自 HiGHS 原生求解；教学型单纯形表仅在内置 LP 模式下提供。`
- keep all result tables and reports usable even with empty history

**Step 4: Run test to verify it passes**

Run:
- `npx vitest run src/features/results/formatResultSummary.test.ts`
- `npx playwright test e2e/result-pane.spec.ts`

Expected: PASS

**Step 5: Commit**

```bash
git add src/features/history/TableauView.tsx src/features/history/StepInspector.tsx src/features/results/ResultPane.tsx src/features/results/formatResultSummary.test.ts e2e/result-pane.spec.ts
git commit -m "fix: handle highs results without tableau history"
```

---

### Task 9: Run a focused advanced-analysis spike, then explicitly defer or implement

**Files:**
- Create: `docs/plans/2026-04-04-highs-advanced-followup.md`
- Optional Create: `src-tauri/src/highs_advanced.rs`
- Optional Test: `src-tauri/tests/highs_advanced_probe.rs`

**Step 1: Write the failing probe test**

Create one Rust probe that answers two questions only:
- can the current `highs` crate expose basis/ranging data directly?
- if not, is dropping to `highs-sys` for those APIs straightforward enough for a follow-up phase?

**Step 2: Run test/probe to verify the gap**

Run:
- `cargo test --manifest-path src-tauri/Cargo.toml highs_advanced_probe -- --nocapture`

Expected: either FAIL or produce a clear “not exposed in safe binding” result.

**Step 3: Write minimal implementation or explicit deferral note**

If the safe binding is insufficient, do **not** wedge partial ranging into the core migration. Instead document:
- what data is already available now (reduced costs, row duals, slacks)
- what still requires `highs-sys`
- whether QP should wait for the same lower-level binding pass

**Step 4: Re-run the probe**

Run:
- `cargo test --manifest-path src-tauri/Cargo.toml highs_advanced_probe -- --nocapture`

Expected: PASS or intentionally documented skip/defer status.

**Step 5: Commit**

```bash
git add docs/plans/2026-04-04-highs-advanced-followup.md src-tauri/src/highs_advanced.rs src-tauri/tests/highs_advanced_probe.rs
git commit -m "docs: record highs advanced analysis follow-up"
```

---

### Task 10: Full verification and rollout checklist

**Files:**
- Modify: `README.md`
- Modify: `docs/2026-03-27-current-core-features.md`

**Step 1: Update operator-facing docs**

Document:
- desktop build is required for HiGHS-native models
- plain continuous LP still supports teaching tableau mode
- integer/free/bounded models route to HiGHS automatically
- current stretch items (QP, full sensitivity ranging) remain follow-up work

**Step 2: Run unit/integration verification**

Run:
- `npx vitest run src/domain/model/nativeModel.test.ts src/domain/lingo/compileLingoModel.test.ts src/features/run/runCurrentModel.test.ts src/domain/solver/solverSensitivity.test.ts src/features/results/buildTextReport.test.ts src/features/editor/lpLanguage.test.ts src/features/welcome/WelcomePage.test.tsx`
- `cargo test --manifest-path src-tauri/Cargo.toml -- --nocapture`

Expected: PASS

**Step 3: Run end-to-end verification**

Run:
- `npx playwright test e2e/result-pane.spec.ts e2e/realtime-diagnostics.spec.ts e2e/startup-shell.spec.ts`

Expected: PASS

**Step 4: Run build verification**

Run:
- `npm run build`
- `npm run tauri:build`

Expected: PASS

**Step 5: Commit**

```bash
git add README.md docs/2026-03-27-current-core-features.md
git commit -m "chore: finalize highs course solver migration docs"
```

---

## Acceptance Criteria

The migration is complete when all of the following are true:
- `@BIN`, `@GIN`, `@FREE`, and `@BND` compile successfully
- plain LP models can still be solved with the built-in teaching simplex path
- native-only models solve through HiGHS in the desktop build
- result pane shows valid primal values, reduced costs, shadow prices, slack/surplus, and statuses
- history/tableau surfaces stay stable when a native solve returns no tableau snapshots
- browser-only mode fails gracefully for native-only models
- docs clearly describe the dual-engine behavior and current feature boundary

## Follow-up After This Plan

Only after this plan is green:
1. add a visible “Teaching / Fast Solve” engine toggle
2. add basis analysis and ranging if `highs-sys` integration is justified
3. evaluate QP support in a separate binding pass
4. reconsider whether pure LP should default to HiGHS or stay on the built-in simplex engine
