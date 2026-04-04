# LP Solver IDE 当前核心能力与迁移边界（2026-04-04）

> 这份文档回答四个问题：现在界面已经做到什么程度、当前语法边界是什么、当前双引擎迁移进行到哪一步、以及 Phase 1 明确不做什么。

---

## 1. 当前产品定位

LP Solver IDE 当前是一套围绕课程建模场景打磨的本地桌面工作台：

- 前端以 `React + Monaco + TypeScript` 提供 LINGO-LP 风格编辑体验
- 编译前端负责词法、语法、语义分析与模型实例化
- 求解路径采用 **双引擎设计**：
  - **内置单纯形**：保留教学型 tableau / history
  - **HiGHS 原生路线**：承接 LP / IP / MIP 与变量域扩展

它不是完整 LINGO，不是通用 OR 平台，也不是 Phase 1 就要吞下 NLP / QCP 的“大而全”产品。

---

## 2. 当前工作台界面

### 2.1 中心标签与帮助面

当前中心区已经明确拆成四类视图：

- `欢迎`
- `技术栈与架构`
- `语法参考`
- `当前模型`

这比早期“多个入口共用同一张语法页”的方式更清晰：

- **欢迎页** 负责入口、样例注入、主题切换、学习路径导航
- **技术栈与架构页** 负责真实展示 UI 层、语言层、编译层、求解路由与原生桥
- **语法参考页** 负责 LINGO-LP 子集、变量域指令、求解边界与明确不支持项
- **当前模型** 则保持 IDE 的主编辑面

### 2.2 主工作台骨架

当前主界面已经固定为 LP 专用桌面工作台：

- 顶部菜单栏：
  - `文件(F)`
  - `编辑(E)`
  - `查看(V)`
  - `求解(R)`
  - `帮助(H)`
- 右侧结果面板：结果摘要、变量值、约束状态、日志
- 底部教学区：问题、输出、单纯形表
- 状态栏：文件、保存状态、问题数、求解状态、显示模式

布局重点仍然是：**中央编辑/帮助区 + 右侧结果区 + 底部过程区**。

### 2.3 启动与壳层稳定性

当前壳层已经完成一轮稳定性与性能优化：

- 欢迎页阶段优先渲染轻量内容，不急着挂 Monaco
- Monaco、诊断桥、结果详情、底部重型教学组件按需装载
- 主题在 React 挂载前预应用，降低闪屏与皮肤跳变
- 最近文件、文件 IO、运行入口、报告导出都已拆成按需模块

这意味着当前版本的主风险不再是“能不能打开”，而是“如何在不破坏教学路径的前提下完成双引擎迁移”。

---

## 3. 当前技术栈与架构分层

### 3.1 技术栈

- 宿主：`Tauri 2`
- 前端：`React 19 + TypeScript + Vite`
- 编辑器：`Monaco Editor`
- 状态管理：`Zustand`
- UI 基础：`Radix UI`
- 数值与教学路径：`fraction.js`
- 测试：`Vitest + Playwright`
- 原生求解迁移方向：`Rust + HiGHS`

### 3.2 架构分层

#### UI / Workbench 层

负责欢迎页、帮助页、中心标签、结果面板、底部教学区与主题系统。

#### Language Tooling 层

负责高亮、补全、Hover、引用高亮、转到定义与 Problems 面板联动。

#### Compile Pipeline 层

负责：

- lexer
- parser
- semantic analysis
- symbol table
- instantiate to native solve model
- optional instantiate to legacy simplex model

这里的关键变化是：**语法前端已经和求解后端正式解耦。**

#### Solve Routing 层

当前设计不是“所有模型都硬塞给一个求解器”，而是按用途分流：

- plain continuous LP → 内置单纯形
- 带变量域/边界的 LP / IP / MIP → HiGHS 原生路线

#### Result Mapping 层

负责把底层结果统一回写成：

- 目标值
- 变量值
- 约束状态
- 影子价格 / 检验数
- 求解日志
- 教学型历史步骤（仅内置单纯形）

---

## 4. 当前语法边界：LINGO-LP 子集

### 4.1 当前主路径示例

```txt
MODEL:
SETS:
  PRODUCTS /A, B/: PROFIT, LABOR, X;
ENDSETS

DATA:
  PROFIT = 60 40;
  LABOR = 1 2;
  LABOR_CAP = 6;
ENDDATA

MAX = @SUM(PRODUCTS(I): PROFIT(I) * X(I));
@SUM(PRODUCTS(I): LABOR(I) * X(I)) <= LABOR_CAP;
@FOR(PRODUCTS(I): X(I) >= 0);
END
```

### 4.2 Phase 1 已支持

- `MODEL: ... END`
- `SETS: ... ENDSETS`
- `DATA: ... ENDDATA`
- `MAX = ...;` / `MIN = ...;`
- 线性表达式
- `<= / >= / =`
- `@SUM(SET(I): expr)`
- `@FOR(SET(I): constraint);`
- `@BIN(VAR);`
- `@GIN(VAR);`
- `@FREE(VAR);`
- `@BND(lb, VAR, ub);`
- 一维 primitive set / 一维属性数组 / 标量参数 / 裸变量最小 LP

### 4.3 当前明确不支持

- NLP / QCP / 非线性项
- 完整 LINGO 高级语法
- `INIT / SUBMODEL / @IF`
- 多维派生集合
- Excel / 数据库接口
- CSV / 文件导入联动

---

## 5. 双引擎迁移当前进度

截至 `2026-04-04`，本轮 HiGHS 迁移已完成的部分是：

### 5.1 已完成

- native solve model contract
- plain LP 的 builtin compatibility 标注
- `@BIN / @GIN / @FREE / @BND` 的解析与语义接入
- native model 与 legacy simplex model 的实例化拆分

### 5.2 仍在本次计划中继续推进

- Rust HiGHS bridge
- 前端运行入口自动路由到 Tauri 原生命令
- HiGHS 结果映射回当前 UI 结果契约
- 原生求解下的空 history / tableau UX 兜底

### 5.3 为什么必须保留内置单纯形

因为这个项目的一个核心任务不是“最快解题”，而是“把课堂上的推演过程讲清楚”。

因此：

- plain continuous LP 仍然优先保留教学型 tableau
- 原生求解负责把整数/二元/自由变量/显式边界带回桌面主路径
- Phase 1 不尝试伪造 HiGHS 内部 pivot history

---

## 6. 当前编辑器能力

Monaco 编辑器当前已切到 LINGO-LP 语义层，支持：

- 关键字高亮
- 实时诊断
- Problems 面板联动
- 集合/参数/变量补全
- Hover 定义信息
- 同文件转到定义
- 引用高亮

补全与高亮已经对齐到当前 Phase 1 关键字，包括：

- `@SUM / @FOR`
- `@BIN / @GIN / @FREE / @BND`

---

## 7. 当前结果与教学展示

### 7.1 右侧结果区

当前右侧结果区已经支持：

- 求解状态
- 目标值
- 变量最优值
- 检验数 `Reduced Cost`
- 约束松弛/剩余
- 影子价格 `Shadow Price`
- 约束绑定状态
- 文本日志与解释性信息

### 7.2 底部教学区

底部 `单纯形表` 仍是当前项目最有辨识度的部分之一：

- `cj / Cb / Xb / b / σj / θ`
- 主元、入基列、出基行高亮
- 历史时间线与步骤详情

它明确服务于 **内置单纯形教学路径**，而不是所有原生求解结果的通用历史界面。

---

## 8. 当前文件与报表能力

当前已支持：

- 打开本地模型文件
- 保存 / 另存为
- 最近文件
- 内置样例加载
- 纯文本报告导出

---

## 9. Phase 1 明确不做什么

以下能力当前仍不纳入 Phase 1：

- 完整 LINGO 兼容层
- NLP / QCP / 二次规划扩展
- Excel / DB / 外部数据源直连
- 多文件工程与跨文件重构
- IIS / 最小冲突集分析
- 全量敏感性范围报告

---

## 10. 当前版本最适合做什么

当前版本最适合：

- 课程作业中的 LP 建模、语义诊断与教学演示
- 对照课堂内容查看单纯形过程
- 作为“内置教学引擎 + 原生求解迁移架构”的稳定基座

如果下一步继续开发，请优先守住三条：

1. **TDD first**
2. **保留内置单纯形用于教学**
3. **Phase 1 不扩展到 NLP / QCP / 完整 LINGO**
