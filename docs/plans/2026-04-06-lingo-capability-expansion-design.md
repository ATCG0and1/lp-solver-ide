# LINGO Capability Expansion Design

**Date:** 2026-04-06

## Goal

Extend the current `LINGO-LP` teaching subset into a practical course-grade LINGO-like modeling surface that supports three missing capability groups:

1. external data inputs from Excel and databases
2. variable-domain directives such as `@BIN`, `@GIN`, and `@FREE`
3. two-dimensional transportation-style modeling syntax

The key constraint is that the current product is not a full LINGO clone. The design must preserve the existing strengths of the app:

- simple local desktop workflow
- transparent teaching-oriented simplex/tableau history for plain continuous LP
- predictable compile diagnostics in TypeScript
- low-risk, testable boundaries

## Current Reality

The current codebase only supports a `LINGO-LP` subset:

- primitive one-dimensional sets
- scalar and one-dimensional attributes
- `@SUM(SET(I): ...)`
- `@FOR(SET(I): constraint)`
- continuous nonnegative LP variables only
- TypeScript-only compilation to `InternalLPModel`
- built-in two-phase simplex solver

This means the requested features do **not** fit as small patches. They require a broader capability split between:

- a richer front-end compiler
- an external-data resolution layer
- a solver-routing layer with a native engine for models the teaching simplex engine cannot represent

## Scope Assumptions for the First Pass

To keep the implementation finite and shippable, this design assumes the following first-pass boundaries.

### External data

- **Excel support:** local `.xlsx` files only in phase 1
- **Database support:** local SQLite files only in phase 1
- the architecture must allow future adapters for ODBC / MySQL / SQL Server, but those are **not** part of the first pass
- browser-only mode will not support these features; it should show a clear “Tauri desktop only” message

### Variable-domain syntax

Phase 1 will support:

- `@BIN(...)`
- `@GIN(...)`
- `@FREE(...)`
- `@BND(...)` as a companion bound directive, because it is the cleanest way to complete the variable-domain model

These directives will be compiled into a new native solve model. The built-in simplex solver remains available only when the compiled model is compatible with plain continuous LP.

### Transportation syntax

Phase 1 will support **targeted two-dimensional modeling**, not full high-dimensional LINGO.

Supported shape:

```txt
SETS:
  WH /A, B/: SUPPLY;
  ST /1, 2/: DEMAND;
  ROUTES(WH, ST): COST, X;
ENDSETS
```

Supported usage patterns:

```txt
MIN = @SUM(ROUTES(I, J): COST(I, J) * X(I, J));
@FOR(WH(I): @SUM(ST(J): X(I, J)) <= SUPPLY(I));
@FOR(ST(J): @SUM(WH(I): X(I, J)) >= DEMAND(J));
@FOR(ROUTES(I, J): @BIN(X(I, J)));
```

Explicitly deferred in the first pass:

- general derived-set filters
- arbitrary 3D+ tensors
- full `@FOR` body generality matching real LINGO
- full set algebra / membership predicates

## Approaches Considered

### Approach A — Full LINGO compatibility push

Implement a much more general AML parser and semantic layer now, then add Excel/DB and MIP on top.

**Pros**
- highest long-term compatibility
- closest to real LINGO syntax

**Cons**
- too large for the current architecture
- very high parser/semantic risk
- likely to destabilize the current teaching LP path
- delays usable shipping of the requested features

**Verdict:** not recommended.

### Approach B — Dual-engine phased expansion

Keep the current TypeScript compiler front-end, but enrich it to emit:

- a richer solver-agnostic native model
- an optional legacy `InternalLPModel`
- unresolved external-data requirements

Then route execution as follows:

- built-in simplex for plain continuous LP that fits the current teaching model
- native HiGHS path for `@BIN / @GIN / @FREE / @BND`, transportation models using the expanded structure, and any model that cannot cleanly lower to the existing internal LP shape

**Pros**
- preserves existing teaching mode
- unlocks MIP and freer variable domains cleanly
- contains complexity behind explicit compatibility flags
- aligns with the existing 2026-04-04 HiGHS migration direction already documented in the repo

**Cons**
- introduces a second solver engine
- requires a new native bridge and result-shape normalization

**Verdict:** recommended.

### Approach C — UI-assisted imports + manual modeling only

Keep the current DSL almost unchanged. Add import dialogs that paste values into `DATA:` and ask users to manually expand transportation models or integer declarations.

**Pros**
- fastest to prototype
- least parser work

**Cons**
- does not actually satisfy the requested syntax expansion
- still leaves `@BIN/@GIN/@FREE` unsupported
- transportation remains awkward and not LINGO-like

**Verdict:** acceptable as a fallback, but not enough for the requested feature set.

## Recommended Design

Use **Approach B**.

### 1. Compilation becomes a two-target pipeline

The TypeScript compiler should produce:

- diagnostics
- symbol table
- `nativeModel` for the native solver path
- optional `legacyModel` (`InternalLPModel`) when the model is a plain continuous LP compatible with the teaching simplex engine
- `compatibility` flags that explain which engine can be used and why
- unresolved external-data requests gathered from the `DATA` section

This keeps the editor intelligence in TypeScript while moving unsupported mathematical domains out of the built-in simplex implementation.

### 2. Add a data-resolution phase before instantiation

The current `DATA:` section is compile-time-only. That no longer works once values can live in Excel or SQLite.

New flow:

1. parse `DATA:` assignments into literals or external-source specs
2. if external-source specs exist, resolve them through Tauri commands
3. hydrate the symbol table with resolved scalar/vector/matrix values
4. instantiate native and optional legacy models

This lets editor diagnostics remain lightweight while keeping runtime data access explicit and testable.

### 3. Extend set semantics just enough for transportation models

The first-pass syntax extension should introduce a **product-set** concept:

- primitive set: `WH /A, B/: SUPPLY;`
- product set: `ROUTES(WH, ST): COST, X;`

Semantic rules:

- primitive-set attributes accept one index
- product-set attributes accept two indices
- product-set iteration may use `@SUM(ROUTES(I, J): ...)` and `@FOR(ROUTES(I, J): ...)`
- nested primitive-set iteration stays valid

This gives a clean course-level transportation / assignment / network-flow path without promising full LINGO set algebra.

### 4. Expand statement support for variable directives

The AST must no longer treat only objectives and constraints as top-level executable statements. It needs a small directive family:

- objective statements
- constraint statements
- loop statements
- variable-domain directives

Those directives must be valid both at top level and inside `@FOR(...)` loops.

### 5. Use native solving for expanded domains

The built-in simplex solver cannot honestly represent:

- binary variables
- integer variables
- free variables without extra transformation logic
- bounded variables with mixed domain types

Therefore the runtime must route these models to a native solver. HiGHS is the most natural choice because it already appears in the repo’s migration plan, and it covers LP/MIP well.

### 6. Normalize result surfaces

The UI should receive one normalized `SolverResult` shape regardless of engine. When the native path is used, the app should still populate as much of the existing result surface as possible:

- objective value
- primal solution
- row duals / shadow prices when meaningful
- reduced costs when available
- slack/surplus and binding status
- logs and engine name

Only the tableau-history view remains specific to the built-in simplex path.

## Error Handling Principles

- unsupported browser-mode usage of Excel/DB imports should produce a clear product-boundary error
- invalid external paths or SQL should surface as runtime diagnostics attached to the data assignment that triggered them
- shape mismatches must be explicit:
  - scalar expected, matrix received
  - vector length mismatch with set size
  - matrix dimensions mismatch with product-set cardinality
- conflicting domain directives on the same variable must be rejected in the semantic phase
- legacy simplex compatibility failures should explain why routing switched to HiGHS

## Testing Strategy

The implementation should be TDD-first and split across four levels:

1. **compiler unit tests** — lexer/parser/semantic/instantiation
2. **solver routing tests** — native vs legacy compatibility behavior
3. **Rust unit/integration tests** — HiGHS bridge, Excel loader, SQLite loader
4. **UI integration tests** — syntax reference, result labeling, sample models, browser/Tauri guardrails

## Success Criteria

The first pass is successful when all of the following are true:

1. `@BIN`, `@GIN`, `@FREE`, and `@BND` compile and solve through the native path
2. plain continuous LP still uses the built-in simplex path and preserves tableau/history
3. the following transportation-style model compiles and solves without manual expansion:

```txt
MODEL:
SETS:
  WH /A, B/: SUPPLY;
  ST /1, 2/: DEMAND;
  ROUTES(WH, ST): COST, X;
ENDSETS

DATA:
  SUPPLY = 20 30;
  DEMAND = 25 25;
  COST = 2 3 4 1;
ENDDATA

MIN = @SUM(ROUTES(I, J): COST(I, J) * X(I, J));
@FOR(WH(I): @SUM(ST(J): X(I, J)) = SUPPLY(I));
@FOR(ST(J): @SUM(WH(I): X(I, J)) = DEMAND(J));
@FOR(ROUTES(I, J): X(I, J) >= 0);
END
```

4. equivalent models can source `SUPPLY`, `DEMAND`, and `COST` from `.xlsx` or SQLite inputs
5. docs and syntax help accurately describe the new phase boundary without claiming full LINGO compatibility

## Recommended Execution Order

1. land native model + solver routing foundation
2. land variable-domain directives and native solve path
3. land 2D product-set + transportation syntax
4. land Excel/SQLite data sources on top of the richer symbol model
5. refresh help, samples, and result copy

This sequence keeps the risk on the critical path low and avoids trying to bolt Excel/DB support onto a compiler that still only understands one-dimensional LP models.
