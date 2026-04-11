# VS Code-Style Shell Chrome Design

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** 在不改编辑器内容结构、欢迎页内容、求解核心与现有主题体系的前提下，补出一套更像 VS Code 的全局壳层：顶部右侧主题选择器、最左侧 Activity Bar、以及左侧 Primary Sidebar。

**Architecture:** 采用“全局壳层 + 中心视图切换”的布局。`AppShell` 负责把窗口切成 Activity Bar / Primary Sidebar / Main Workbench 三段，`EditorPane` 继续承载中心标签页和页面切换，主题选择器挂在中心工作区的右上角标签栏区域。主题状态继续复用现有 `settingsStore` 与 `themeCatalog`，新增壳层只读这些状态，不引入新的主题来源。

**Tech Stack:** React 19, TypeScript, Zustand, Radix UI, lucide-react, Framer Motion, Tailwind CSS v4, Vite, Tauri

---

## 范围确认

这次只做壳层，不碰这些内容：

- 不改求解器、解析器、文件 IO、诊断逻辑
- 不改欢迎页、语法页、架构页的文案与主体内容结构
- 不改底部面板与右侧结果面板的业务逻辑
- 不改现有主题集合的内部 id、存储键与配色策略
- 不把布局改成多窗口，也不引入侧边栏拖拽配置

这次要新增的只有三块：

1. 顶部右侧主题选择器
2. 最左侧 Activity Bar
3. 左侧 Primary Sidebar

---

## 推荐方案

### 方案 A：全局壳层，中心视图自适应内容

**做法：**
- Activity Bar、Primary Sidebar、Theme Selector 在所有中心视图下都可见
- 中央区域仍然按现有 `welcome / architecture / syntax / editor` 切换
- Sidebar 内容随当前 Activity 模式变化，但保持同一条壳层结构

**优点：**
- 最像真正的 VS Code
- 和用户最新要求完全一致
- 对现有页面内容侵入最小

**缺点：**
- 需要新增一个明确的壳层状态
- 需要把布局拆成更清晰的层级

### 方案 B：只在编辑器视图显示新壳层

**做法：**
- 欢迎页、语法页、架构页不显示 Activity Bar / Sidebar
- 只在 `editor` 视图显示新壳层

**优点：**
- 实现更快
- 欢迎页更纯粹

**缺点：**
- 不满足这次“都要”的要求
- 视觉叙事不够完整

### 方案 C：把 Sidebar 做成上下文抽屉

**做法：**
- Activity Bar 仍常驻
- Sidebar 只在需要时浮出或折叠

**优点：**
- 节省横向空间

**缺点：**
- 不像 VS Code
- 破坏稳定的桌面工作台观感

**采用方案：** 方案 A。

---

## 壳层结构

### 顶层布局

窗口按三列组织：

- **Activity Bar**：最左侧，极窄，纵向贯穿主工作区
- **Primary Sidebar**：中左侧，固定宽度，背景与主编辑区一致
- **Main Workbench**：右侧主区域，继续承载欢迎页、架构页、语法页、编辑器

顶部菜单栏与底部状态栏保持原有位置和功能，不重做为新导航系统。

### Activity Bar

只保留最小可用图标集：

- Explorer
- Structure
- Search

行为要求：

- 图标按钮是纯壳层切换，不改业务内容
- 选中态有左侧高亮条
- hover 只有轻微背景变化，不做厚重卡片化
- 图标风格使用线框、低噪点、窄栏布局

### Primary Sidebar

Sidebar 固定包含两个可折叠区块：

- `EXPLORER`：文件树 / 最近文件 / 示例入口
- `STRUCTURE`：模型结构大纲 / 页面结构 / 关键节点

布局要求：

- 背景色跟主编辑区保持一致
- 仅用 1px 低对比度竖向分割线与主区域隔开
- 标题排版与现有无衬线体系一致
- 折叠状态要简洁，不加多余装饰

如果 Activity Bar 当前是 Search 模式，Sidebar 仍保留这两个分组，只是在分组顶部额外提供轻量搜索入口或过滤入口，而不改变壳层结构。

### 顶部右侧主题选择器

放在中心标签栏右侧，靠近现有 Run 按钮所在区域。

视觉要求：

- 显示当前主题名称，例如 `Palette: Rosé Pine ▾`
- 文本颜色与字号和现有标签页文本保持一致
- hover 只加轻微背景变化
- 不加突兀边框
- 不破坏现有 Run 按钮的可见性

交互要求：

- 使用现有 `APP_THEMES`
- 使用现有 `setThemeId`
- 选择后即时生效
- 当前主题名要始终和状态同步

---

## 状态与数据流

### 复用现有状态

优先复用：

- `settingsStore`：主题、显示模式等
- `layoutStore`：面板显示与工作台布局状态
- `workspaceStore`：中心视图、文件与编辑器上下文

### 新增最小状态

建议新增一个轻量壳层状态，仅表达当前 Activity Bar 选中项：

- `explorer`
- `structure`
- `search`

Sidebar 内容直接读取该状态，不再额外派生复杂路由。

### 数据流

1. 用户点 Activity Bar 图标
2. 壳层状态切换
3. Sidebar 根据活动模式更新
4. 中央视图保持现有 `EditorPane` / `WelcomePage` / `ArchitectureOverviewPage` / `SyntaxReferencePage` 切换
5. 顶部右侧主题选择器读写 `settingsStore.themeId`
6. 主题变更沿现有 `ThemeProvider` 与 `themeEngine` 生效

---

## 组件拆分建议

### 新增或重构文件

- `src/app/AppShell.tsx`：负责三栏壳层布局
- `src/app/ActivityBar.tsx`：最左侧图标栏
- `src/app/PrimarySidebar.tsx`：左侧内容栏
- `src/app/ThemeSelector.tsx`：顶部右侧主题下拉
- `src/features/editor/EditorPane.tsx`：挂载主题选择器与保留标签栏右侧操作区
- `src/styles/base.css`：补壳层几何、分割线、hover、选中态样式

### 需要保留不动的内容

- `src/app/MenuBar.tsx` 的主菜单结构
- `src/features/welcome/*` 的页面主体内容
- `src/features/editor/MonacoEditorSurface.tsx`
- `src/stores/themeEngine.ts`
- `src/app/themeCatalog.ts` 的主题 id 与存储约定

---

## 验收标准

### 视觉验收

- 顶部右侧主题选择器出现在标签栏右侧
- 最左侧 Activity Bar 贴窗口边缘并贯穿上下
- Primary Sidebar 与主编辑区之间只有低对比度分割线
- 欢迎页、语法页、架构页、编辑器都能在同一套壳层中显示
- 整体观感更接近桌面版 VS Code，而不是网页后台

### 行为验收

- 切换主题后全局即时生效
- Activity Bar 切换不影响编辑器状态与中心视图内容
- Sidebar 分组可折叠，状态切换稳定
- Run 按钮继续可用，不被主题选择器挤压或覆盖

### 回归验收

- 不影响求解、诊断、文件打开/保存、结果区、底部面板
- 不破坏现有主题列表与欢迎页主题入口
- 不引入新的布局闪烁或首屏空白

---

## 下一步

这个设计确认后，再进入实现计划：先写壳层测试，再拆组件与样式，再补状态流，最后跑全量验证。
