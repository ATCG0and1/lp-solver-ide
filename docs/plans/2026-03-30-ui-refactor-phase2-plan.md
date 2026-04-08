# VS Code Style Welcome Page Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** 将现有英雄页风格的 WelcomePage.tsx 拆解替换为标准的 VS Code 左/右双栏极简欢迎屏（操作区+文档入口）。

**Architecture:** 纯前端组件重构。清理主题相关的 Store 依赖，并基于 Tailwind v4 实现 `grid-cols-2` 弹性架构。利用 `lucide-react` 作为矢量切片补充。

**Tech Stack:** React 19, Tailwind CSS v4, Lucide React

---

### Task 1: 抹除旧壳与清理多余状态依赖

**Files:**
- Modify: `src/features/welcome/WelcomePage.tsx`
- Modify: `src/styles/base.css` (可选清理)

**Step 1: 剥离状态绑定**
删除对 `useSettingsStore` 中 `themeId` / `setThemeId` 的获取。
删除相关的 `<section className="welcome-theme-section">` 渲染块。

**Step 2: 重构主框架 DOM**
从老的 `.welcome-shell` 改为内联的 Tailwind 容器：
`<div className="flex flex-col h-full w-full bg-app-bg overflow-y-auto p-12 lg:p-20 text-neutral-300">`
内部嵌套 `<div className="max-w-5xl mx-auto w-full">`

**Step 3: Commit**
```bash
git add src/features/welcome/WelcomePage.tsx
git commit -m "refactor: remove legacy theme hooks and layout shell from welcome UI"
```

---

### Task 2: 构建“Start”与“Recent”左列控制区

**Files:**
- Modify: `src/features/welcome/WelcomePage.tsx`
- Modify: `src/features/welcome/welcomeContent.ts`（增删遗留配置）

**Step 1: 建立双列容器极简排版**
写入头部说明后，切出 `<div className="grid grid-cols-1 md:grid-cols-2 gap-16">`。

**Step 2: 左列入口绑定实体接口**
引入 `FilePlus`, `FolderOpen`。接驳真实的 `createNewModel`, `openModel` 动作钩子。
采用 `hover:bg-hover-bg` 和极简 `border-none` 按钮样式。

**Step 3: 填充静态占位 Recent 列表**
制作两个虚拟文件 `production-plan.lpi` 这种带路径尾缀的记录占位，为之后的持久层预留结构。

**Step 4: Commit**
```bash
git add src/features/welcome/WelcomePage.tsx
git commit -m "feat(ui): implement minimalist left action column akin to vs code"
```

---

### Task 3: 构建右侧纯文字极客文档区 (Walkthroughs)

**Files:**
- Modify: `src/features/welcome/WelcomePage.tsx`

**Step 1: 渲染右列文本链接卡片**
右列使用 `flex-col`，设置 `帮助与文档` 小标题。
下挂三个功能性卡片组（IDE 核心功能集锦、LINGO 语法速查册、集合与外部数据），使用低亮度的 `text-neutral-400` 与 hover 时的 `text-accent` 提升交互感。
（可将“语法速查测”绑定至现成的 `showSyntaxReference` 指令上）

**Step 2: Commit**
```bash
git add src/features/welcome/WelcomePage.tsx
git commit -m "feat(ui): complete right hand walkthrough document layout"
```

---

### Task 4: 单纯形表 (Tableau) Notion风 UI 改造

**Files:**
- Modify: `src/features/history/TableauView.tsx`

**Step 1: 渲染前瞻态高亮（解决时序错配）**
计算：`const nextSnapshot = history[Math.min(currentStep + 1, history.length - 1)];` 
使用 `nextSnapshot.pivotRow` 和 `nextSnapshot.enteringVar`（即 `pivotCol`）替换当前的 `is-pivot-focus` 行列判定，确切指向**即将被运算**的原始数值。当前步数触顶则不高亮。

**Step 2: 修复表头层级与 $x$ 位置漂移**
不再使用暴力的 `colSpan={3}` 给变量区打笼统的 $C_j$。
重构为经典清华教材两行表头：
- 第 1 行：最左侧给极细双线边界留空，准确将代价数组 $c$ 对标到对应业务变量 $x_j$ 列上方。
- 第 2 行：确立 $C_B, X_B, b$ 为左侧独立区栏，严格对齐。

**Step 3: 引入十字高亮与细线财务表格风格**
通过 Tailwind 为主元添加 `ring-1 ring-accent bg-accent/20`。为主元所在的整行、整列添加极其微弱的 `hover:bg-accent/5` 或者是程序态的 `bg-accent/5` 十字拖尾。
维持 `border-panel-border` 划定的全网格物理架构，保留全线条但使其极度柔和（财务报表感）。

**Step 4: Commit**
```bash
git add src/features/history/TableauView.tsx
git commit -m "feat(ui): implement notion style tableau with crosshair and predictive pivot highlight"
```

---

### Task 5: 现代化编辑器标签页与悬浮舱 (Pill Tabs)

**Files:**
- Modify: `src/features/editor/EditorPane.tsx`
- Modify: `src/styles/base.css` (清理旧编辑器相关)

**Step 1: 重构 `.editor-tab-strip`**
用 Tailwind 原子类替换：横向 `flex items-center gap-2 px-3 py-2 bg-transparent`，抛弃任何 bottom-border。

**Step 2: 注入 Pill 药丸式标签**
重写 map 出的 `div.editor-tab`。
如果 `isActive`：追加 `bg-accent/15 text-accent rounded-md px-3 py-1.5 shadow-sm text-sm font-medium`。
如果不是：追加 `text-neutral-500 hover:text-neutral-300 hover:bg-hover-bg rounded-md px-3 py-1.5 transition-colors cursor-pointer text-sm`。

**Step 3: 收尾关闭按钮与全局外框**
关闭按钮（图标 X）加上 `opacity-0 group-hover:opacity-100 transition-opacity` 隐藏机制。
针对整个包裹着 Editor 的 `section.panel-frame-editor`，追加 `ring-1 ring-panel-border/30 rounded-xl overflow-hidden m-2`（视外部布局适当添加微缝或留白）。

**Step 4: Commit**
```bash
git add src/features/editor/EditorPane.tsx src/styles/base.css
git commit -m "feat(ui): redesign editor tabs to modern floating pills and add container depth"
```

---

### Task 6: 重塑右侧 ResultPane (仪表盘与数据表)

**Files:**
- Modify: `src/features/results/ResultSummary.tsx`
- Modify: `src/features/results/VariableTable.tsx`
- Modify: `src/features/results/ConstraintStatusTable.tsx`
- Modify: `src/styles/base.css` (彻底清扫旧表格样式)

**Step 1: 升级求解摘要的徽章与骨架**
在 `ResultSummary.tsx` 中，剥离 `.status-pill` 的重底色。
如果是状态 `OPTIMAL`，绘制 `<div className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]"></span><span className="text-sm font-medium">最优</span></div>`。
为 6 个 Metric Card 强化数字字号、去除硬边框，营造 Linear 数字面板感。

**Step 2: 改造长表 (VariableTable & ConstraintTable)**
在表结构代码中：
表头部：使用 Tailwind 类 `uppercase tracking-widest text-[10px] text-neutral-500 font-bold border-b border-panel-border pb-2`。
内容行：去除原有全部垂直切分，将单行包裹为 `<tr className="hover:bg-hover-bg transition-colors border-b border-panel-border/30 last:border-0">` 极致通透法。
数值列：全部给予 `text-right tabular-nums` 对齐。

**Step 3: Commit**
```bash
git add src/features/results/ src/styles/base.css
git commit -m "feat(ui): transform result pane into state-of-the-art linear dashboard style"
```

---

### Task 7: 边角体验收敛 (Slim Scrollbar & Problems Panel)

**Files:**
- Modify: `src/styles/base.css` (全局滚动条替换)
- Modify: `src/features/panels/ProblemsPanel.tsx`

**Step 1: 注入浮空滚动条 (CSS)**
在 `base.css` 底部覆盖全局 WebKit 伪类。
使其变为极其纤细（如 `8px` 宽度）、轨道透明 (`background: transparent`)、滑块半透明 (`bg-neutral-600/50`) 且 `borderRadius: 4px`，hover时加深。

**Step 2: 改造 Problems & Logs 下方舱体**
在 `ProblemsPanel.tsx` 中取消红黄大背景。改为每一条警告项开头带一颗极其微小的呼吸灯（如红色报 `w-2 h-2 rounded-full bg-red-500`），文字转为纯净的 Mono 字体配合 `text-sm text-neutral-300`，保持类似 Cursor/Zed 控制台的冷峻。

**Step 3: Commit**
```bash
git add src/styles/base.css src/features/panels/
git commit -m "feat(ui): implement modern slim scrollbars and minimalist diagnostic logs"
```
