# LINGO Capability Expansion Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Add course-grade LINGO capability expansions to the app: `@BIN / @GIN / @FREE` variable domains, transportation-style 2D modeling syntax, and Excel/SQLite-backed external data inputs, while preserving the current teaching-oriented simplex workflow for plain continuous LP.

**Architecture:** Keep the TypeScript compiler as the single source of truth for syntax, diagnostics, and editor intelligence, but split runtime execution into a dual-engine architecture. The compiler should emit a richer native solve model plus an optional legacy `InternalLPModel`; a new external-data hydration phase resolves Excel/SQLite-backed `DATA` values before instantiation; `runCurrentModel` then routes plain continuous LP to the built-in simplex engine and everything else to a new Tauri/Rust HiGHS bridge.

**Tech Stack:** TypeScript, React, Tauri 2, Rust 2021, Vitest, Playwright, `fraction.js`, `serde`, `calamine`, `rusqlite`, `highs`

---

## Assumptions locked for this plan

- **Excel** means local `.xlsx` files in phase 1
- **Database** means local SQLite in phase 1
- full ODBC / MySQL / SQL Server are explicitly deferred
- transportation syntax means **2D product-set support**, not full general LINGO derived-set algebra
- `@BND` ships together with `@BIN / @GIN / @FREE`, even though the user only explicitly requested the latter three
- browser-only mode remains available for the UI, but external data and native solving show a clear unsupported message outside Tauri

---

### Task 1: Introduce a native solve contract and engine compatibility layer

**Files:**
- Create: `src/domain/model/nativeModel.ts`
- Create: `src/domain/model/nativeModel.test.ts`
- Modify: `src/domain/model/types.ts`
- Modify: `src/domain/lingo/compileLingoModel.ts`
- Modify: `src/domain/lingo/currentLingoSource.ts`
- Test: `src/domain/model/nativeModel.test.ts`
- Test: `src/domain/lingo/compileLingoModel.test.ts`

**Step 1: Write the failing tests**

Add tests that lock the new compiler result shape before implementation:
- compile success returns `nativeModel`
- compile success returns `compatibility`
- plain continuous LP is marked `builtinSimplex: true`
- expanded-domain placeholders can still compile to native-only results later

**Step 2: Run tests to verify RED**

Run:
- `npx vitest run src/domain/model/nativeModel.test.ts src/domain/lingo/compileLingoModel.test.ts`

Expected:
- FAIL because `nativeModel` and `compatibility` do not exist yet

**Step 3: Write the minimal implementation**

Introduce solver-agnostic contracts:
- `NativeSolveModel`
- `NativeVariableSpec`
- `NativeConstraintSpec`
- `SolverCompatibility`

Update compiler success results so they can carry:
- `nativeModel`
- `compatibility`
- `model?: InternalLPModel`

Keep the legacy path valid for current LP tests.

**Step 4: Run tests to verify GREEN**

Run:
- `npx vitest run src/domain/model/nativeModel.test.ts src/domain/lingo/compileLingoModel.test.ts`

Expected:
- PASS

**Step 5: Commit**

```bash
git add src/domain/model/nativeModel.ts src/domain/model/nativeModel.test.ts src/domain/model/types.ts src/domain/lingo/compileLingoModel.ts src/domain/lingo/currentLingoSource.ts src/domain/lingo/compileLingoModel.test.ts
git commit -m "refactor: add native solver contract and compatibility flags"
```

---

### Task 2: Add variable-domain directives to the LINGO front-end

**Files:**
- Modify: `src/domain/lingo/tokenTypes.ts`
- Modify: `src/domain/lingo/lexer.ts`
- Modify: `src/domain/lingo/ast.ts`
- Modify: `src/domain/lingo/parser.ts`
- Modify: `src/domain/lingo/semantic.ts`
- Modify: `src/domain/lingo/symbolTable.ts`
- Create: `src/domain/lingo/instantiateToNativeModel.ts`
- Modify: `src/domain/lingo/instantiateToInternalModel.ts`
- Modify: `src/domain/lingo/compileLingoModel.ts`
- Modify: `src/features/editor/lpLanguage.ts`
- Test: `src/domain/lingo/compileLingoModel.test.ts`
- Test: `src/features/editor/lpLanguage.test.ts`
- Test: `src/features/editor/lpSymbolAnalysis.test.ts`

**Step 1: Write the failing tests**

Add tests for:
- `@BIN(X1);`
- `@GIN(X2);`
- `@FREE(X3);`
- `@BND(-5, X4, 8);`
- conflicting directives on the same variable
- directive use inside `@FOR(...)`
- editor keyword highlighting and symbol counting with variable directives

**Step 2: Run tests to verify RED**

Run:
- `npx vitest run src/domain/lingo/compileLingoModel.test.ts src/features/editor/lpLanguage.test.ts src/features/editor/lpSymbolAnalysis.test.ts`

Expected:
- FAIL because the parser currently rejects all non-`@SUM` / non-`@FOR` at-words

**Step 3: Write the minimal implementation**

Extend the AST to include directive statements.

Implement semantic rules:
- one variable may not be both binary and free
- `@BIN` implies bounds `[0,1]`
- `@GIN` implies integer domain
- `@FREE` removes the default nonnegative bound
- `@BND` overrides lower/upper bounds for continuous or integer variables

Update native instantiation so these domains appear in `nativeModel.variables`.

Update legacy instantiation so only plain continuous LP remains `builtinSimplex`-compatible.

**Step 4: Run tests to verify GREEN**

Run:
- `npx vitest run src/domain/lingo/compileLingoModel.test.ts src/features/editor/lpLanguage.test.ts src/features/editor/lpSymbolAnalysis.test.ts`

Expected:
- PASS

**Step 5: Commit**

```bash
git add src/domain/lingo/tokenTypes.ts src/domain/lingo/lexer.ts src/domain/lingo/ast.ts src/domain/lingo/parser.ts src/domain/lingo/semantic.ts src/domain/lingo/symbolTable.ts src/domain/lingo/instantiateToNativeModel.ts src/domain/lingo/instantiateToInternalModel.ts src/domain/lingo/compileLingoModel.ts src/features/editor/lpLanguage.ts src/domain/lingo/compileLingoModel.test.ts src/features/editor/lpLanguage.test.ts src/features/editor/lpSymbolAnalysis.test.ts
git commit -m "feat: parse and validate lingo variable domain directives"
```

---

### Task 3: Add native solver execution through Tauri + HiGHS

**Files:**
- Modify: `src-tauri/Cargo.toml`
- Create: `src-tauri/src/highs_bridge.rs`
- Create: `src-tauri/src/native_solver_types.rs`
- Modify: `src-tauri/src/lib.rs`
- Modify: `src/domain/model/types.ts`
- Create: `src/domain/solver/solverRouter.ts`
- Modify: `src/features/run/runCurrentModel.ts`
- Test: `src/features/run/runCurrentModel.test.ts`
- Test: `src/features/results/buildTextReport.test.ts`
- Create: `src-tauri/tests/highs_bridge_smoke.rs`

**Step 1: Write the failing tests**

Add tests for:
- `runCurrentModel` routes `@BIN` / `@GIN` / `@FREE` models to native solve instead of builtin simplex
- native result shape maps back into `SolverResult`
- Rust smoke tests solve one LP and one binary model through HiGHS

**Step 2: Run tests to verify RED**

Run:
- `npx vitest run src/features/run/runCurrentModel.test.ts src/features/results/buildTextReport.test.ts`
- `cargo test --manifest-path src-tauri/Cargo.toml highs_bridge_smoke`

Expected:
- FAIL because there is no native bridge and no routing layer yet

**Step 3: Write the minimal implementation**

Add crates:
- `highs`
- `serde`
- any glue dependencies required by the chosen HiGHS API

Create a Tauri command that accepts a serialized `NativeSolveModel` and returns:
- objective value
- primal variable values
- row duals / shadow prices when available
- reduced costs when available
- slacks
- solver status
- engine logs

In TypeScript, add `solverRouter.ts`:
- builtin simplex path for `compatibility.builtinSimplex === true`
- native path otherwise

Update result formatting so native runs still populate the current summary/detail surfaces.

**Step 4: Run tests to verify GREEN**

Run:
- `npx vitest run src/features/run/runCurrentModel.test.ts src/features/results/buildTextReport.test.ts`
- `cargo test --manifest-path src-tauri/Cargo.toml highs_bridge_smoke`

Expected:
- PASS

**Step 5: Commit**

```bash
git add src-tauri/Cargo.toml src-tauri/src/highs_bridge.rs src-tauri/src/native_solver_types.rs src-tauri/src/lib.rs src/domain/model/types.ts src/domain/solver/solverRouter.ts src/features/run/runCurrentModel.ts src/features/run/runCurrentModel.test.ts src/features/results/buildTextReport.test.ts src-tauri/tests/highs_bridge_smoke.rs
git commit -m "feat: add highs native solver routing"
```

---

### Task 4: Extend sets, references, and iterators for 2D transportation syntax

**Files:**
- Modify: `src/domain/lingo/ast.ts`
- Modify: `src/domain/lingo/parser.ts`
- Modify: `src/domain/lingo/semantic.ts`
- Modify: `src/domain/lingo/symbolTable.ts`
- Modify: `src/domain/lingo/tokenTypes.ts`
- Modify: `src/domain/lingo/lexer.ts`
- Test: `src/domain/lingo/compileLingoModel.test.ts`
- Test: `src/features/editor/lpCompletion.test.ts`
- Test: `src/features/editor/lpHover.test.ts`
- Test: `src/features/editor/lpDefinition.test.ts`
- Test: `src/features/editor/lpReferences.test.ts`

**Step 1: Write the failing tests**

Add tests that lock the minimum supported 2D syntax:
- product set declaration: `ROUTES(WH, ST): COST, X;`
- two-index references: `X(I, J)` and `COST(I, J)`
- `@SUM(ROUTES(I, J): ...)`
- `@FOR(ROUTES(I, J): @BIN(X(I, J)))`
- nested primitive loops remain valid
- hover/definition/reference tooling works on product-set attributes and iterators

**Step 2: Run tests to verify RED**

Run:
- `npx vitest run src/domain/lingo/compileLingoModel.test.ts src/features/editor/lpCompletion.test.ts src/features/editor/lpHover.test.ts src/features/editor/lpDefinition.test.ts src/features/editor/lpReferences.test.ts`

Expected:
- FAIL because the current grammar only supports primitive sets and one-index references

**Step 3: Write the minimal implementation**

Extend the set model:
- primitive set definition: members + attributes
- product set definition: parent sets + attributes

Extend iteration headers to allow multiple iterators for product-set iteration.

Extend semantic checks:
- attribute arity must match reference arity
- iterator-to-dimension binding must match the declared product set order
- matrix-shaped data targets must align with product-set cardinality

Update editor symbol analysis to understand 2D variables and attributes.

**Step 4: Run tests to verify GREEN**

Run:
- `npx vitest run src/domain/lingo/compileLingoModel.test.ts src/features/editor/lpCompletion.test.ts src/features/editor/lpHover.test.ts src/features/editor/lpDefinition.test.ts src/features/editor/lpReferences.test.ts`

Expected:
- PASS

**Step 5: Commit**

```bash
git add src/domain/lingo/ast.ts src/domain/lingo/parser.ts src/domain/lingo/semantic.ts src/domain/lingo/symbolTable.ts src/domain/lingo/tokenTypes.ts src/domain/lingo/lexer.ts src/domain/lingo/compileLingoModel.test.ts src/features/editor/lpCompletion.test.ts src/features/editor/lpHover.test.ts src/features/editor/lpDefinition.test.ts src/features/editor/lpReferences.test.ts
git commit -m "feat: add 2d product-set lingo syntax"
```

---

### Task 5: Lower 2D transportation models into native and legacy forms where possible

**Files:**
- Modify: `src/domain/lingo/instantiateToNativeModel.ts`
- Modify: `src/domain/lingo/instantiateToInternalModel.ts`
- Modify: `src/domain/lingo/compileLingoModel.ts`
- Test: `src/domain/lingo/compileLingoModel.test.ts`
- Test: `src/domain/solver/simplexSolver.test.ts`
- Test: `src/domain/solver/solverSensitivity.test.ts`
- Test: `src/features/run/runCurrentModel.test.ts`

**Step 1: Write the failing tests**

Add tests for:
- a 2D transportation model compiles without manual variable expansion
- continuous transportation models may still lower to legacy LP when compatible
- mixed-domain transportation models route to native solve
- legacy model variable naming is stable, e.g. `X(A,1)` / `X(B,2)`

**Step 2: Run tests to verify RED**

Run:
- `npx vitest run src/domain/lingo/compileLingoModel.test.ts src/domain/solver/simplexSolver.test.ts src/domain/solver/solverSensitivity.test.ts src/features/run/runCurrentModel.test.ts`

Expected:
- FAIL because 2D attributes cannot yet instantiate into rows and columns

**Step 3: Write the minimal implementation**

Implement deterministic expansion order for product-set attributes.

Rules:
- native model always receives explicit flattened variable/parameter vectors
- legacy model is emitted only for plain continuous LP that can still be represented honestly
- variable labels use a stable tuple format: `X(A,1)`

Do not promise tableau history for native runs.

**Step 4: Run tests to verify GREEN**

Run:
- `npx vitest run src/domain/lingo/compileLingoModel.test.ts src/domain/solver/simplexSolver.test.ts src/domain/solver/solverSensitivity.test.ts src/features/run/runCurrentModel.test.ts`

Expected:
- PASS

**Step 5: Commit**

```bash
git add src/domain/lingo/instantiateToNativeModel.ts src/domain/lingo/instantiateToInternalModel.ts src/domain/lingo/compileLingoModel.ts src/domain/lingo/compileLingoModel.test.ts src/domain/solver/simplexSolver.test.ts src/domain/solver/solverSensitivity.test.ts src/features/run/runCurrentModel.test.ts
git commit -m "feat: instantiate transportation-style 2d models"
```

---

### Task 6: Add external-data syntax and unresolved data contracts

**Files:**
- Create: `src/domain/model/externalData.ts`
- Create: `src/domain/model/externalData.test.ts`
- Modify: `src/domain/lingo/ast.ts`
- Modify: `src/domain/lingo/parser.ts`
- Modify: `src/domain/lingo/semantic.ts`
- Modify: `src/domain/lingo/symbolTable.ts`
- Modify: `src/domain/lingo/compileLingoModel.ts`
- Modify: `src/domain/lingo/currentLingoSource.ts`
- Test: `src/domain/model/externalData.test.ts`
- Test: `src/domain/lingo/compileLingoModel.test.ts`

**Step 1: Write the failing tests**

Lock a minimal declarative syntax in `DATA:`:

```txt
DATA:
  SUPPLY = @EXCEL("data/transport.xlsx", "Supply!B2:B3");
  DEMAND = @EXCEL("data/transport.xlsx", "Demand!B2:B3");
  COST = @SQLITE("data/transport.db", "SELECT cost FROM costs ORDER BY i, j");
ENDDATA
```

Add tests for:
- parser accepts these source specs
- semantic layer attaches expected target shapes (scalar/vector/matrix)
- compile result contains unresolved external-data requests
- shape mismatches produce clear diagnostics

**Step 2: Run tests to verify RED**

Run:
- `npx vitest run src/domain/model/externalData.test.ts src/domain/lingo/compileLingoModel.test.ts`

Expected:
- FAIL because `DATA:` currently only accepts numeric literals

**Step 3: Write the minimal implementation**

Introduce external-data contracts:
- `ExternalDataRequest`
- `ExternalDataTargetShape`
- `ResolvedExternalDataValue`

Teach the parser to accept `@EXCEL(...)` and `@SQLITE(...)` as `DATA` assignment sources.

Keep editor-time compilation lightweight: collect requests, do not resolve them during syntax-only analysis.

**Step 4: Run tests to verify GREEN**

Run:
- `npx vitest run src/domain/model/externalData.test.ts src/domain/lingo/compileLingoModel.test.ts`

Expected:
- PASS

**Step 5: Commit**

```bash
git add src/domain/model/externalData.ts src/domain/model/externalData.test.ts src/domain/lingo/ast.ts src/domain/lingo/parser.ts src/domain/lingo/semantic.ts src/domain/lingo/symbolTable.ts src/domain/lingo/compileLingoModel.ts src/domain/lingo/currentLingoSource.ts src/domain/model/externalData.test.ts src/domain/lingo/compileLingoModel.test.ts
git commit -m "feat: add external data source syntax"
```

---

### Task 7: Resolve Excel and SQLite data through Tauri and hydrate compilation

**Files:**
- Modify: `src-tauri/Cargo.toml`
- Create: `src-tauri/src/data_sources.rs`
- Create: `src-tauri/src/data_source_types.rs`
- Modify: `src-tauri/src/lib.rs`
- Create: `src/domain/lingo/resolveExternalData.ts`
- Modify: `src/features/run/runCurrentModel.ts`
- Test: `src/features/run/runCurrentModel.test.ts`
- Create: `src-tauri/tests/data_sources_smoke.rs`

**Step 1: Write the failing tests**

Add tests for:
- resolving vector values from `.xlsx`
- resolving matrix values from `.xlsx`
- resolving ordered scalar/vector values from SQLite query results
- compile+run hydrates external data before instantiation
- browser-only mode returns a clean unsupported error for external data

**Step 2: Run tests to verify RED**

Run:
- `npx vitest run src/features/run/runCurrentModel.test.ts`
- `cargo test --manifest-path src-tauri/Cargo.toml data_sources_smoke`

Expected:
- FAIL because there is no resolution command and no hydration phase

**Step 3: Write the minimal implementation**

Add Rust crates:
- `calamine` for `.xlsx`
- `rusqlite` for SQLite

Add Tauri commands:
- `resolve_external_data_batch`

In TypeScript:
- call the resolver before final instantiation
- inject resolved literal values into the symbol table / compile pipeline
- surface runtime data errors as parse-style diagnostics with source `runtime`

**Step 4: Run tests to verify GREEN**

Run:
- `npx vitest run src/features/run/runCurrentModel.test.ts`
- `cargo test --manifest-path src-tauri/Cargo.toml data_sources_smoke`

Expected:
- PASS

**Step 5: Commit**

```bash
git add src-tauri/Cargo.toml src-tauri/src/data_sources.rs src-tauri/src/data_source_types.rs src-tauri/src/lib.rs src/domain/lingo/resolveExternalData.ts src/features/run/runCurrentModel.ts src/features/run/runCurrentModel.test.ts src-tauri/tests/data_sources_smoke.rs
git commit -m "feat: resolve excel and sqlite data sources"
```

---

### Task 8: Refresh samples, syntax help, result copy, and guardrails

**Files:**
- Modify: `src/features/files/sampleDocuments.ts`
- Modify: `src/features/welcome/welcomeContent.ts`
- Modify: `src/features/welcome/SyntaxReferencePage.tsx`
- Modify: `src/features/welcome/WelcomePage.tsx`
- Modify: `README.md`
- Modify: `docs/2026-03-27-current-core-features.md`
- Modify: `src/features/results/ResultDetails.tsx`
- Modify: `src/features/results/SolveInfoPanel.tsx`
- Test: `src/features/welcome/SyntaxReferencePage.test.tsx`
- Test: `src/features/welcome/WelcomePage.test.tsx`
- Test: `src/features/results/buildTextReport.test.ts`

**Step 1: Write the failing tests**

Add tests that require:
- syntax help to mention `@BIN / @GIN / @FREE`
- syntax help to mention 2D product sets and transportation examples
- docs/help to mention Excel and SQLite support as desktop-only phase-1 data sources
- native solve results to show engine name and no tableau-history promise

**Step 2: Run tests to verify RED**

Run:
- `npx vitest run src/features/welcome/SyntaxReferencePage.test.tsx src/features/welcome/WelcomePage.test.tsx src/features/results/buildTextReport.test.ts`

Expected:
- FAIL because the help surface still documents the older LP-only boundary

**Step 3: Write the minimal implementation**

Refresh:
- welcome copy
- syntax reference
- sample models
- result labels
- README and core-features doc

Add at least these built-in samples:
- binary knapsack
- transportation model with inline data
- transportation model with external Excel data

**Step 4: Run tests to verify GREEN**

Run:
- `npx vitest run src/features/welcome/SyntaxReferencePage.test.tsx src/features/welcome/WelcomePage.test.tsx src/features/results/buildTextReport.test.ts`

Expected:
- PASS

**Step 5: Commit**

```bash
git add src/features/files/sampleDocuments.ts src/features/welcome/welcomeContent.ts src/features/welcome/SyntaxReferencePage.tsx src/features/welcome/WelcomePage.tsx README.md docs/2026-03-27-current-core-features.md src/features/results/ResultDetails.tsx src/features/results/SolveInfoPanel.tsx src/features/welcome/SyntaxReferencePage.test.tsx src/features/welcome/WelcomePage.test.tsx src/features/results/buildTextReport.test.ts
git commit -m "docs: expand lingo syntax help and samples"
```

---

### Task 9: Final verification pass before any merge or release claim

**Files:**
- No new files; verification only

**Step 1: Run the targeted TypeScript test suites**

Run:
- `npx vitest run src/domain/model/nativeModel.test.ts src/domain/model/externalData.test.ts src/domain/lingo/compileLingoModel.test.ts src/features/editor/lpLanguage.test.ts src/features/editor/lpCompletion.test.ts src/features/editor/lpHover.test.ts src/features/editor/lpDefinition.test.ts src/features/editor/lpReferences.test.ts src/features/editor/lpSymbolAnalysis.test.ts src/domain/solver/simplexSolver.test.ts src/domain/solver/solverSensitivity.test.ts src/features/run/runCurrentModel.test.ts src/features/results/buildTextReport.test.ts src/features/welcome/SyntaxReferencePage.test.tsx src/features/welcome/WelcomePage.test.tsx`

Expected:
- all targeted tests PASS

**Step 2: Run the Rust suites**

Run:
- `cargo test --manifest-path src-tauri/Cargo.toml`

Expected:
- PASS

**Step 3: Run the app build**

Run:
- `npm run build`

Expected:
- PASS

**Step 4: Manual smoke checklist in Tauri desktop mode**

Run:
- `npm run tauri:dev`

Verify manually:
- plain LP still shows tableau history
- binary model solves and reports native engine
- transportation sample compiles without manual expansion
- Excel-backed sample resolves data and solves
- SQLite-backed sample resolves data and solves
- browser-only mode shows a clear message if external data or native-only feature is attempted

**Step 5: Final commit / merge handoff**

Prepare a final handoff note summarizing:
- new supported syntax
- native vs builtin engine boundary
- phase-1 data source boundary
- known deferred items

---

## Deferred items (do not sneak into this plan)

- generic ODBC / ADO / MySQL / SQL Server
- arbitrary 3D+ tensor syntax
- full LINGO set algebra and filtering
- NLP / QCP
- reproducing HiGHS pivot history in the current tableau panel
- full sensitivity ranging UI for native solves

---

Plan complete and saved to `docs/plans/2026-04-06-lingo-capability-expansion.md`.
