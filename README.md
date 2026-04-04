# LP Solver IDE

LP Solver IDE 是一个面向课程建模场景的本地桌面工作台：用 `React + TypeScript + Monaco` 承接 LINGO-LP 风格的编辑、诊断与结果展示，用 `Tauri + Rust` 承接原生能力，并保留内置单纯形引擎作为教学型 tableau 路径。

> 当前分支正在执行 **HiGHS-first course solver migration**。截至 `2026-04-04`，前端已完成 native model 契约、`@BIN / @GIN / @FREE / @BND` 语法接入，以及 native / legacy model 分流；HiGHS 原生求解桥仍在本次迁移计划中继续推进。

## 当前项目定位

这不是完整 LINGO，也不是通用 OR 平台。当前目标非常明确：

- 用 **LINGO-LP 课程子集**取代旧 V1 DSL
- 用 **Monaco + Problems** 做可读、可诊断的建模体验
- 用 **内置单纯形引擎**保留课程教学需要的 tableau / history
- 用 **HiGHS 原生路线**承接 LP / IP / MIP 与变量域/边界扩展
- 明确 Phase 1 边界，不扩展到 NLP / QCP / 完整 LINGO

## 技术栈与分层

| 层 | 技术 | 责任 |
|---|---|---|
| Workbench UI | React 19, TypeScript, Vite | 欢迎页、中心标签、结果区、底部工作台、主题系统 |
| IDE 能力 | Monaco Editor, Zustand, Radix UI | 编辑、补全、Hover、Problems、菜单与状态流 |
| 编译前端 | TypeScript domain pipeline | lexer / parser / semantic / instantiate |
| 教学引擎 | fraction.js + simplex solver | plain continuous LP、单纯形表、历史步骤 |
| 原生路线 | Tauri 2, Rust, HiGHS | 桌面原生命令桥、LP / IP / MIP 求解迁移方向 |
| 测试 | Vitest, Playwright | 单元/集成/端到端验证 |

## 当前主语法：LINGO-LP 子集

### 最小连续 LP

```txt
MODEL:
MAX = 60 * X1 + 40 * X2;

X1 + X2 <= 6;
2 * X1 + X2 <= 9;

X1 >= 0;
X2 >= 0;
END
```

### 集合 / 数据 / 变量域示例

```txt
MODEL:
SETS:
  PRODUCTS /A, B, C/: PROFIT, HOURS, BUILD, OPEN;
ENDSETS

DATA:
  PROFIT = 36 28 18;
  HOURS = 4 3 2;
  CAP = 10;
ENDDATA

MAX = @SUM(PRODUCTS(I): PROFIT(I) * BUILD(I));

@SUM(PRODUCTS(I): HOURS(I) * BUILD(I)) <= CAP;
@FOR(PRODUCTS(I): @GIN(BUILD(I)));
@FOR(PRODUCTS(I): @BIN(OPEN(I)));
@FREE(SURPLUS);
@BND(-2, SURPLUS, 6);
END
```

### 当前已纳入的语法边界

- `MODEL: ... END`
- `SETS: ... ENDSETS`
- `DATA: ... ENDDATA`
- `MAX = ...;` / `MIN = ...;`
- `@SUM(SET(I): expr)`
- `@FOR(SET(I): constraint);`
- `@BIN(VAR); / @GIN(VAR); / @FREE(VAR); / @BND(lb, VAR, ub);`
- 一维 primitive set、属性数组、线性表达式、`<= / >= / =`

### Phase 1 明确不做

- NLP / QCP / 非线性乘积项
- 完整 LINGO 高级语法
- `INIT / SUBMODEL / @IF`
- Excel / DB / 外部文件数据接口
- 多维派生集合与全量敏感性范围分析

## 双引擎迁移边界

### 1) 内置单纯形引擎

保留原因不是“历史包袱”，而是教学目标：

- 面向 **plain continuous LP**
- 支持 **单纯形表 / 历史步骤 / 精确分数**
- 用于课堂讲解“为什么这一步换基”

### 2) HiGHS 原生路线

这是当前迁移计划的核心扩展方向：

- 面向 **LP / IP / MIP**
- 承接 `@BIN / @GIN / @FREE / @BND`
- 通过 **Tauri + Rust + HiGHS** 建立桌面原生命令桥
- 不在 Phase 1 强行伪造 HiGHS 的 pivot history

## 开发环境

### Prerequisites

- Node.js 24+
- Rust toolchain with Cargo
- Windows WebView2 runtime

### Install

```bash
npm install
```

### Browser-only UI development

```bash
npm run dev
```

### Tauri desktop development

```bash
npm run tauri:dev
```

### Build

```bash
npm run build
npm run tauri:build
```

## 测试

### Unit / integration

```bash
npx vitest run
```

### E2E

```bash
npx playwright test
```

## 仓库中最值得关注的目录

- `src/features/editor`：Monaco 编辑器、语言服务、工作台中心区
- `src/features/welcome`：欢迎页、技术栈/架构介绍、语法参考
- `src/domain/lingo`：LINGO-LP 编译前端
- `src/domain/model`：solver contract、native model、legacy model 类型
- `src/features/run`：运行入口、求解路由、结果回写
- `src-tauri`：桌面宿主、原生命令桥、后续 HiGHS 集成

## 当前最适合做什么

- 课程作业中的线性规划建模与语义诊断
- 对照课堂内容观察单纯形过程与结果解释
- 作为“教学型 LP IDE + 原生求解迁移架构”的稳定基础

如果你要补做功能，请优先遵守这三条：

1. **TDD first**
2. **保留内置单纯形用于教学**
3. **Phase 1 不扩展到 NLP / QCP / 完整 LINGO**
