# Monaco Startup Slimming Design

## 目标

在不改变课程作业当前功能边界的前提下，继续缩短编辑器可用时间，并降低 Monaco 对首屏与延迟加载阶段的负担。

本轮只做两件事：

1. 去掉当前版本根本没用到的 Monaco 内建语言负载
2. 建立一套轻量启动阶段观测，后续优化不再只靠体感

## 当前问题

上一轮已经把 Monaco 从首屏主链上拆走，但构建结果仍然显示两个明显热点：

- `editor.api2-*.js` 仍然很大
- `ts.worker-*.js` 仍然被打包进来

结合现有实现可确认：

- 我们当前只使用自定义 LP 语言
- 没有用到 TypeScript / JavaScript / JSON / HTML / CSS 的语言服务
- `monacoSetup.ts` 仍然导入了这些 worker
- `loader.config({ monaco })` 使用的是 `monaco-editor` 默认入口，这会把 `editor.main` 及其大量默认语言贡献一起带进来

这意味着我们已经做了懒加载，但懒加载到的编辑器块本身仍然偏重。

## 方案

### 一、切到更轻的 Monaco 入口

将运行时导入从：

- `monaco-editor`

切换为：

- `monaco-editor/esm/vs/editor/editor.api`

这样保留编辑器核心 API，但不再默认拉入整套内建基础语言贡献。

### 二、只保留编辑器基础 worker

当前只需要编辑器核心 worker，因此移除：

- `json.worker`
- `css.worker`
- `html.worker`
- `ts.worker`

`MonacoEnvironment.getWorker` 统一回退到 `editor.worker` 即可。

### 三、补启动阶段观测

增加一个极轻量的启动观测模块，记录至少这些节点：

- Boot Shell 可见
- React AppShell 已挂载
- Monaco 请求装载
- Monaco 编辑器 ready

记录结果放到全局 `window` 上，便于：

- Playwright 做自动化验证
- 后续性能迭代对比

本轮不把这些数字强行显示到 UI 上，避免污染当前界面。

## 预期效果

### 用户体感

- 编辑器懒加载阶段的等待更短
- 桌面端启动到可编辑状态更快
- 黑屏 / 白屏后的“编辑器空转等待”进一步减少

### 工程指标

- 构建产物中不再出现多余的 `ts/json/html/css` worker 大块
- Monaco 相关懒加载块进一步缩小
- 启动阶段具备可重复观测的数据点

## 风险与控制

### 风险 1：切轻入口后编辑器缺少必要能力

控制：

- 只保留我们当前确实使用到的编辑器基础 API
- 通过现有补全 / Hover / 定义 / 引用 / marker / E2E 全量验证兜底

### 风险 2：启动观测代码污染生产逻辑

控制：

- 观测逻辑独立成小模块
- 只做写时间戳，不介入业务状态

## 本轮明确不做

- 继续改 DSL / AML 功能
- 接入外部求解器
- 引入 CSV / 数据面板
- 做更激进的 Monaco 自建编辑器替换
- 对 Tauri Rust 启动链做重构
