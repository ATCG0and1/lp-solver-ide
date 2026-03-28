# LP Solver IDE Design

## Goal

构建一个本地桌面版线性规划求解程序，定位为“比 LINGO 更现代的 LP Solver IDE”。第一版优先完成完整可用的软件闭环，而不是教学动画或算法扩展展示。

## Product Positioning

- 交付形态：`Tauri` 本地桌面程序
- 视觉定位：`JetBrains / VSCode` 风格的专业工具界面
- 使用方式：用户打开本地模型文件，在中心编辑器中编辑 LP 模型，点击运行后查看求解结果、日志和 tableau 历史
- 核心差异：在保留专业建模与求解能力的同时，提供比 LINGO 更现代的界面结构、更清晰的结果摘要和更好的本地文件体验

## V1 Scope

### In Scope

- 支持 `max / min`
- 支持 `<= / >= / =`
- 支持 `x_i >= 0`
- 支持松弛变量、剩余变量、人工变量
- 支持两阶段法
- 支持 `OPTIMAL / INFEASIBLE / UNBOUNDED / PARSE_ERROR / SOLVER_ERROR`
- 支持本地文件 `打开 / 保存 / 另存为 / 最近文件`
- 支持样例题加载
- 支持结果摘要、非零变量优先显示、全部变量切换
- 支持步骤日志、tableau 历史、基变量信息
- 单文件工作区
- 单页 IDE 工作台布局

### Out of Scope

- 表单建模器
- 多标签页
- Dual Simplex
- 敏感性分析
- 二维可行域动画
- 实时语法编译器级别的 AST / LSP
- Web Worker 并行计算
- 跨平台细节打磨

## User Experience

### Primary Workflow

1. 用户打开本地 `.lpi` 模型文件，或从样例库载入一个问题。
2. 用户在 Monaco 编辑器中修改模型文本。
3. 用户点击 `Run`。
4. 程序解析 DSL，若失败则在底部 Problems / Run Log 中显示行号错误。
5. 若解析成功，程序运行两阶段单纯形法并生成完整历史快照。
6. 右侧默认显示摘要结果，底部面板显示日志、tableau 和历史步骤。

### Layout

- 左侧边栏：文件信息、最近文件、样例题
- 中央主区：Monaco 编辑器
- 右侧面板：结果摘要、变量解、约束状态
- 底部面板：Problems / Run Log / Tableau / History
- 底部状态栏：当前文件名、修改状态、求解状态、变量数、约束数

## Technical Stack

- 宿主：`Tauri 2`
- 前端：`React 19 + TypeScript + Vite`
- 状态管理：`Zustand`
- 编辑器：`@monaco-editor/react`
- UI：`Tailwind CSS + Radix UI`
- 数值库：`fraction.js`
- 测试：`Vitest`

## Why Desktop Instead of Pure Browser

- “最近文件、打开、保存、另存为” 是硬需求，本地程序比浏览器更一致
- 需要更接近 IDE 的系统级体验
- 用户目标是“专业工具”，不是单纯网页演示页

## DSL Design

### V1 Decision

第一版主 DSL 采用“紧凑行式”文本模型，而不是矩阵块写法。

原因：

- 比矩阵块更适合人类编写和排错
- 比完整 LINGO 语法更容易解析
- 对稀疏问题更友好，不要求把大量 `0` 写出来
- 仍可稳定转换为内部矩阵模型

### Example

```txt
model ProductionPlan

max: 60x1 + 40x2

st:
c1: x1 + x2 <= 6
c2: 2x1 + x2 <= 9
c3: 2x1 + 3x2 <= 16

nonnegative: all
```

### DSL Rules

- `model` 可选，但若存在则用于文件标题和状态栏展示
- `max:` / `min:` 必须恰好出现一条
- `st:` 之后每一行是一条约束
- 约束可带标签，例如 `c1:`，也可不带
- 未出现的变量默认系数为 `0`
- 第一版仅支持 `nonnegative: all` 或显式变量列表

## Internal Domain Model

统一将 DSL 转换为矩阵化的内部表示。

```ts
import Fraction from 'fraction.js';

export interface InternalLPModel {
  name?: string;
  objectiveSense: 'max' | 'min';
  variableNames: string[];
  c: Fraction[];
  A: Fraction[][];
  b: Fraction[];
  constraintTypes: ('<=' | '>=' | '=')[];
  nonNegative: boolean[];
}
```

### Solver Snapshot

```ts
export interface TableauSnapshot {
  step: number;
  phase: 1 | 2;
  status: 'RUNNING' | 'OPTIMAL' | 'INFEASIBLE' | 'UNBOUNDED';
  tableau: Fraction[][];
  basisCols: number[];
  enteringVar: number;
  leavingVar: number;
  pivotRow: number;
  pivotCol: number;
  columnLabels: string[];
  rowLabels: string[];
  description: string;
}
```

### Final Result

```ts
export interface SolverResult {
  status: 'OPTIMAL' | 'INFEASIBLE' | 'UNBOUNDED' | 'PARSE_ERROR' | 'SOLVER_ERROR';
  objectiveValue?: Fraction;
  solution?: Record<string, Fraction>;
  slackValues?: Record<string, Fraction>;
  history: TableauSnapshot[];
  logs: string[];
  parseErrors?: ParseIssue[];
}
```

## Execution Pipeline

### Parser

- 逐行解析
- 用正则提取系数、变量名、比较符
- 发现语法错误时返回行号、列号、错误消息

### Validator

- 校验目标函数是否存在
- 校验约束区块是否存在
- 校验变量集合一致性
- 校验比较符是否合法

### Normalizer

- 将 `min` 统一转为内部处理约定
- 为每个约束引入 slack / surplus / artificial 变量
- 构造 Phase I / Phase II 所需初始 tableau

### Solver

- 使用 `fraction.js` 做精确计算
- 第一阶段寻找可行基
- 第二阶段求最优解
- 每次 pivot 前后生成快照并写入 history

### Presenter

- 将 `Fraction` 转为分数或小数格式
- 生成变量列表、约束满足情况、摘要卡片内容

## App State Design

使用 Zustand 拆分为四类状态：

- `workspaceSlice`
  - 当前文件路径
  - 编辑器内容
  - dirty 状态
  - 最近文件
- `layoutSlice`
  - 当前底部面板 tab
  - 边栏开关
  - 面板尺寸
- `runSlice`
  - 解析中 / 求解中
  - 最新结果
  - 当前查看步骤
  - 错误信息
- `settingsSlice`
  - 主题
  - 分数 / 小数显示
  - 非零变量优先开关

## File System Strategy

### Model Files

- 默认扩展名：`.lpi`
- 内容：文本 DSL

### Tauri Plugins

- `dialog`：打开 / 保存 / 另存为
- `fs`：读取和写入模型文件
- `store`：记录最近文件和设置
- `persisted-scope`：恢复文件系统访问范围

### Persistence Rules

- 持久化最近文件路径和显示名
- 不持久化 `Fraction` 实例
- 不把完整求解历史写入设置存储

## Visual Design Rules

- 以深色工具界面为默认主题
- 高密度、紧凑间距
- 小圆角或无圆角
- 明确的边框和分隔线
- 不使用 shadcn 默认的 SaaS 风格样式

## Testing Strategy

### Must Test

- DSL 解析器
- 两阶段单纯形求解器
- 历史快照生成逻辑
- 非法输入与异常状态

### Can Skip in V1

- 全量 UI 单测
- 视觉快照测试
- 端到端自动化桌面测试

## Risks And Mitigations

### Risk 1: DSL Over-Engineering

- 风险：时间被解析器吞掉
- 控制：第一版只做逐行解析，不做 AST 框架

### Risk 2: Fraction Persistence Bugs

- 风险：`Fraction` 进入持久化后丢失方法
- 控制：只持久化原始文本、路径和简单设置

### Risk 3: Snapshot Schema Too Thin

- 风险：后续 UI 无法精确高亮 pivot 和 basis
- 控制：在 V1 一开始就把 `pivotRow/pivotCol/labels/status` 放进快照结构

## V1 Backlog

- 表单建模器
- 矩阵块导入导出
- LINGO 风格语法兼容层
- Dual Simplex
- 敏感性分析
- 二维可行域图形
- 多文件标签页

## Workspace Note

当前工作目录还不是 git 仓库，因此本设计文档先以本地文件形式落盘。后续若初始化仓库，可将该文档纳入版本管理。
