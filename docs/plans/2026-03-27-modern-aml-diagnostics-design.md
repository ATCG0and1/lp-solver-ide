# 现代 AML 语法与实时诊断模块设计

## 目标

将当前的 V1 行式 LP DSL，升级为一套更现代、更适合 IDE 的代数建模语言前端。

该模块的直接目标不是“支持更多语法糖”，而是同时解决两个核心问题：

- 为后续的集合、参数、外部数据导入提供稳定语法骨架
- 为 Monaco 提供接近 VSCode 的实时语法/语义诊断基础

## 设计结论

本项目下一阶段采用：

- 方向 A：现代代数建模 DSL
- 不采用老式 LINGO 风格
- 不采用真 Python 缩进脚本风格
- 不采用 C/JSON 式大括号配置语言

这一路线的核心理由是：

- 显式声明更适合建立符号表
- 符号表是实时诊断、补全、悬停、跳转等 IDE 能力的前提
- 数学表达式仍保持建模语言的可读性
- 解析与错误恢复成本显著低于脚本语言式设计

## 当前基线

当前系统已经具备：

- Monaco 编辑器与自定义语言高亮
- DSL 解析器
- 两阶段单纯形求解器
- 求解结果展示与文本报告
- 运行后错误 marker 回写

当前系统还不具备：

- 词法分析器与语法树
- 容错型解析器
- 语义分析器
- 符号表
- 模型展开器
- 输入时实时诊断
- 集合/参数/外部数据导入

因此，下一阶段的工作重点应是“补前端编译链”，而不是继续在旧 DSL 上打补丁。

## 方案对比

### 方案 A：现代代数 DSL

典型风格：

```txt
set Products = [A, B]
param profit[Products] = [60, 40]
var x[Products] >= 0

maximize objective:
  sum(p in Products) profit[p] * x[p]
```

优点：

- 声明清晰
- 语义边界明确
- 容易做实时诊断
- 容易扩展到 CSV、表格、二维索引、补全、hover

缺点：

- 比当前 V1 DSL 更正式，学习成本略高

### 方案 B：更像 Python 的建模脚本

优点：

- 对脚本用户更亲切

缺点：

- 不完整输入时错误恢复差
- 语法边界容易模糊
- IDE 诊断与补全复杂度明显上升

### 方案 C：块式配置语言

优点：

- 结构最规整

缺点：

- 数学表达感较弱
- 写起来啰嗦
- 不利于保持“建模语言”的专业质感

## 选择结果

采用方案 A。

## 语言设计原则

### 1. 显式声明优先

以下符号必须显式声明：

- `table`
- `set`
- `param`
- `var`

目标函数和约束中不再允许完全依赖“出现即定义”的旧式推导。

### 2. 数学表达保持简洁

表达式层继续保留数学建模风格：

- `sum(i in I) ...`
- `a[i] * x[i]`
- `x[i, j]`

### 3. 语法必须服务于 IDE

新语法必须适配：

- 部分输入也能解析
- 错误节点可恢复
- 增量诊断
- 可建立稳定符号表

### 4. 分阶段交付

不在第一阶段同时落地全部高级能力。

建议分三阶段推进：

- Phase 1：内联集合/参数/变量 + 实时诊断
- Phase 2：外部表格与 CSV 导入
- Phase 3：补全、悬停、跳转定义等高级 IDE 能力

## 推荐语法骨架

### Phase 1：内联数据 AML

```txt
model ProductionPlan

set Products = [A, B]

param profit[Products] = [60, 40]
param labor[Products] = [1, 2]
param machine[Products] = [1, 1]

param labor_cap = 6
param machine_cap = 9

var x[Products] >= 0

maximize objective:
  sum(p in Products) profit[p] * x[p]

subject to labor_limit:
  sum(p in Products) labor[p] * x[p] <= labor_cap

subject to machine_limit:
  sum(p in Products) machine[p] * x[p] <= machine_cap
```

### Phase 2：模型与数据分离

```txt
model ProductionPlan

table products = import "products.csv"

set Products = column(products, "product")

param profit[Products] = keyed(products, key: "product", value: "profit")
param labor[Products] = keyed(products, key: "product", value: "labor")
param machine[Products] = keyed(products, key: "product", value: "machine")

param labor_cap = 6
param machine_cap = 9

var x[Products] >= 0

maximize objective:
  sum(p in Products) profit[p] * x[p]

subject to labor_limit:
  sum(p in Products) labor[p] * x[p] <= labor_cap

subject to machine_limit:
  sum(p in Products) machine[p] * x[p] <= machine_cap
```

## 核心语法元素

### 顶层声明

- `model Name`
- `table name = import "file.csv"`
- `set Name = ...`
- `param name = ...`
- `param name[IndexSet] = ...`
- `var name[IndexSet] >= 0`
- `maximize name:`
- `minimize name:`
- `subject to name:`

### 表达式能力

第一阶段仅支持：

- 标量与索引访问
- 二元运算 `+ - *`
- 聚合 `sum(i in Set) expr`
- 关系运算 `<= >= =`

第一阶段暂不支持：

- 条件表达式
- `if`
- 用户函数
- 嵌套导入转换
- 高阶脚本逻辑

## 编译流水线设计

新模块采用五阶段流水线：

1. `Lexer`
2. `Parser`
3. `Semantic Analyzer`
4. `Instantiator`
5. `Solver Bridge`

### 1. Lexer

职责：

- 将文本切分为 token
- 保留行列号
- 给出词法错误

作用：

- 支撑语法解析
- 支撑 IDE 诊断定位

### 2. Parser

职责：

- 生成 AST
- 允许部分输入
- 遇到错误时执行恢复而不是直接中断

策略：

- 手写递归下降解析器
- 使用同步词进行 panic-mode 恢复
- 为未完成节点保留错误信息

### 3. Semantic Analyzer

职责：

- 建立符号表
- 检查重复声明
- 检查未定义引用
- 检查索引集是否合法
- 检查参数维度与访问形式

### 4. Instantiator

职责：

- 将集合/参数/变量声明展开成具体变量域
- 将 `sum(i in Set)` 展开成具体线性组合
- 将现代 AML AST 转换为当前求解器可接受的 `InternalLPModel`

这一步是新 DSL 与现有 `simplexSolver.ts` 的桥。

### 5. Solver Bridge

职责：

- 调用既有解析后端接口
- 保持结果区、日志区和单纯形历史尽量不改动

## 实时诊断设计

### 诊断分层

实时诊断分三层：

- 词法错误
- 语法错误
- 语义错误

### 诊断触发方式

编辑器输入后，进行 `debounce` 解析。

建议：

- 触发间隔：`250ms ~ 400ms`
- 只在当前编辑内容变化后重算
- 先在主线程完成 MVP
- 后续若性能不足，再评估 Worker 化

### 诊断呈现

- Monaco 红色波浪线
- 底部“问题”面板同步显示
- 未阻塞求解时显示 warning
- 阻塞求解时显示 error

### 第一阶段必须支持的诊断类型

- 缺少 `:`
- 缺少比较符
- 顶层关键字拼写错误
- 未声明的 `set / param / var`
- 重复声明
- 参数索引集不存在
- 变量索引集不存在
- `sum(i in Set)` 中集合不存在
- `profit[p]` 访问维度错误

## IDE 能力演进路线

### 第一阶段必须做

- 实时 marker
- 问题面板实时刷新
- 顶层关键字高亮更新到新语法
- 单纯形表主元/入基/出基高亮强化
- 检验数与影子价格解释型 Tooltip
- 工具栏图标化收敛
- 右侧结果表格数字右对齐、等宽字体、紧凑斑马线
- 状态栏分区化

### 第二阶段建议做

- 基于符号表的 hover
- 关键字和标识符补全
- 片段补全，例如 `sum(i in Set)`
- 引用高亮

### 第三阶段可选做

- 跳转定义
- 重命名符号
- 参数/变量更深层的引用分析

## 向旧 DSL 的兼容策略

下一阶段不建议同时维护两套完整语法并长期并行。

建议策略：

- 在新模块开发期间，保留旧 DSL 作为兼容入口
- 但新实时诊断系统优先服务新 AML 语法
- 在新语法可完整求解后，再决定是否保留旧 DSL 为“兼容模式”

## 主要风险

### 1. 一次性范围过大

风险：

- 语法、诊断、数据导入、补全一起做，极易拖慢进度

控制策略：

- 严格按 Phase 1 -> Phase 2 -> Phase 3 推进

### 2. 解析器不支持错误恢复

风险：

- 无法做到实时 Linter

控制策略：

- 将“容错型 parser”列为核心设计目标，而不是附属优化

### 3. AST 与求解器桥接不稳定

风险：

- 新前端语言做出来了，但无法稳定产出矩阵

控制策略：

- 在 Phase 1 先做“内联数据 -> InternalLPModel”完整闭环

## 下一阶段建议范围

下一阶段开发建议只做以下内容：

- 新 AML Phase 1 语法
- 词法/语法/语义三层诊断
- Monaco 实时 marker
- AST 到 `InternalLPModel` 的展开桥
- 轻量补全、Hover、引用高亮
- 与教学解释直接相关的 UI 强化

下一阶段先不做：

- 真正的 CSV 导入
- 数据面板与热更新
- 外部求解器切换
- IIS / 最小冲突集合
- 重命名重构
- 多维集合复杂运算

## 结论

下一阶段的本质不是“加几条新语法”。

它是把当前 LP Solver IDE，从“带求解器的编辑器”，升级为“带轻量编译前端的现代建模 IDE”。

如果这一层做稳，后面的模型与数据分离、实时报错、补全、悬停、导入数据、复杂建模，都会变成顺势扩展，而不是继续在旧 DSL 上堆补丁。
