# LP Solver IDE

LP Solver IDE is a local Tauri desktop application for editing and solving linear programming models with a compact LP DSL, a two-phase simplex solver, and an IDE-style history workspace.

## Prerequisites

- Node.js 24+
- Rust toolchain with Cargo
- Windows WebView2 runtime

## Development

```bash
npm install
npm run tauri:dev
```

For browser-only UI work:

```bash
npm run dev
```

## Packaging

```bash
npm run tauri:build
```

## DSL Syntax

Supported V1 syntax:

```txt
model ProductionPlan

max: 60x1 + 40x2

st:
c1: x1 + x2 <= 6
c2: 2x1 + x2 <= 9

nonnegative: all
```

Rules:

- `model` is optional
- exactly one `max:` or `min:` line is required
- `st:` starts the constraint block
- constraints support `<=`, `>=`, and `=`
- `nonnegative: all` is required in V1

## Sample Models

- `samples/production-plan.lpi`: feasible maximization
- `samples/mix-problem.lpi`: phase-I-required model
- `samples/infeasible-demo.lpi`: infeasible model

## Current V1 Limitations

- single-document workspace only
- no multi-tab editing
- no sensitivity analysis
- no dual simplex
- no AST/LSP-grade language tooling
- nonnegativity currently supports `all` only
