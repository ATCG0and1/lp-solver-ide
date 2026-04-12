# LP Solver IDE

Local `Tauri + React + Monaco` LP workbench for the current `LINGO-LP` subset. The runtime path is `compileCurrentLingoSource -> InternalLPModel -> built-in two-phase simplex`.

## Current Highlights

- 词法 / 语法 / 语义诊断，直接联动 Problems 面板
- 教学型单纯形 tableau history 与步骤回放
- LINGO 风格结果分析报告
- continuous LP + 内置两阶段单纯形
- 2D product-set transportation / assignment 建模
- `.txt` 文本报告导出

## Prerequisites

- Node.js 24+
- Rust toolchain with Cargo
- Windows WebView2 runtime

## Development

```bash
npm install
npm run tauri:dev
```

Browser-only UI work:

```bash
npm run dev
```

## Current Syntax

```txt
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
```

## Sample Models

- `samples/production-plan.lpi`
- `samples/mix-problem.lpi`
- `samples/infeasible-demo.lpi`
- `samples/transport-problem.lpi`
- `samples/assignment-problem.lpi`

## Current Scope Locks

- 只覆盖连续线性规划
- 不接 HiGHS / 商业求解器
- 不做外部文件导入
- 不支持 `@BIN / @GIN / @FREE / @BND`
- 不做多文件工程和 rename refactor
