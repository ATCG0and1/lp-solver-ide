# Final Boutique UI Architecture & Polish Plan

> **For Claude (or Executing LLM):** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Maintain highest coding standards—no shortcuts, meticulous attention to pixel-perfect layouts.

**Goal:** 抛弃一切廉价感，实现真正意义上的「精品级（Boutique）」前端质感。整合全新高对比度主题盘、系统级 Lucide 图标、学术级 LaTeX 单纯形表渲染，以及基于 Radix 的全隐形滚动交互。不加业务冗余，只做最纯粹的视觉跨越。

**Architecture:** 
- **Design Tokens**: 依托原生 CSS 变量搭建底层色库，摒除浑浊的中间色，确立极致黑、午夜蓝、极简白三大护航主题。
- **Typography & Math**: `katex` 负责学术数学渲染，数据视图强制 `tabular-nums` 规整数字。
- **Micro-interactions**: 拖拽柄的延迟响应光带、行聚焦的物理透明度映射。

**Tech Stack:** React 19, Tailwind v4, Lucide React, KaTeX (react-katex), Radix UI Scroll-Area

---

### Task 1: 顶级主题调色板重构 (Theme Engine Reset)

**Files:**
- Modify: `src/app/themeCatalog.ts` (如有)
- Modify: `src/styles/base.css`
- Modify: `index.html` (启动屏底色)

**Step 1: 建立纯净无垢的 CSS 变量系统**
删除旧有复杂、起不到效果的主题。在 `base.css` 注入：
```css
:root {
  /* OLED Black (默认主题，极其深邃) */
  --app-bg: #000000;
  --panel-bg: #09090b; /* 极暗的 zinc-950 */
  --panel-border: rgba(255, 255, 255, 0.08); /* 取代生硬的边框 */
  --accent: #3b82f6; /* Blue 500 */
  --text-primary: #ededed;
  --text-muted: #888888;
  --hover-bg: rgba(255, 255, 255, 0.04);
}
/* 可按需扩展 [data-theme='midnight-blue'] 等 */
```

**Step 2: V4 Tailwind 配置收敛**
在 `@theme` 块内只做最基础的透传，不允许代码中再出现如 `bg-[#0A0A0A]` 等孤岛，全部要求使用映射词（如 `bg-app-bg` 或 `border-panel-border`）。

**Step 3: Commit**
```bash
git add src/styles/base.css index.html
git commit -m "style: establish pristine design tokens for boutique themes"
```

---

### Task 2: 精美图标系统与结构纵深构建 (Iconography)

**Files:**
- Modify: `src/features/sidebar/FileSidebar.tsx`
- Modify: `src/app/StatusBar.tsx`
- Modify: `src/features/panels/BottomPanel.tsx`

**Step 1: 左侧文件树图标分配**
引入 `import { FileCode2, Code } from 'lucide-react'`。为文件项前统一加入极简的 `<FileCode2 className="w-4 h-4 text-accent/80" />`。

**Step 2: 底部切换面板图标**
在 BottomPanel 中，问题/日志/单纯形表 Tab 头分别包裹 `<AlertTriangle className="w-3.5 h-3.5"/>`, `<Terminal>`, `<Table2>`。

**Step 3: 优雅的“空状态”水印 (Watermark Empty States)**
在没有记录时，渲染剧中的超大背景图标：`<LayoutDashboard className="w-32 h-32 text-neutral-800 opacity-30" />` 加上文本提示，形成高级占位感。

**Step 4: Commit**
```bash
git add src/features/sidebar/FileSidebar.tsx src/app/StatusBar.tsx src/features/panels/BottomPanel.tsx
git commit -m "feat(ui): implement refined lucide iconography and empty states"
```

---

### Task 3: 单纯形表外观重塑与色彩美化 (Tableau Visual Overhaul)

**Files:**
- Modify: `src/features/history/TableauView.tsx`

**Step 1: 剥离枯燥的传统黑白边框**
取消原先简单的 `border` 或带有老旧斑马线的逻辑。表格整体被 `bg-panel-bg` 包裹，边框切换为极细的 `border-panel-border`。表头一律使用 `text-neutral-400 font-medium` 拉开和数字的数据层级。

**Step 2: 极致数据网格 (High-end Data Grid)**
- **数据对齐**: `$X_1$`、`$\theta$` 列强制使用 `tabular-nums text-sm text-right text-neutral-200`，确保所有小数极度整齐。
- **隔行微光斑马纹**: 使用 `even:bg-white/[0.02] odd:bg-transparent` 提供极低饱和度的横向阅读对齐指引，去除瞎眼的黑白灰块。

**Step 3: 主元高亮 (Pivot Highlight) 重设计**
- 目前的 `is-entering-col` 和 `is-pivot-col` 可能是纯红或亮白，非常突兀丑陋。
- **重构**: 入基列打上一束柔光 `bg-accent/5`。主元（交叉点）彻底舍弃实体色块，重写为 `relative ring-1 ring-inset ring-accent bg-accent/20 font-bold transition-all duration-300`，实现“自发光扫描锁定”效果。

**Step 4: Commit**
```bash
git add src/features/history/TableauView.tsx
git commit -m "style: overhaul simplex tableau colors and pivot highlights"
```

---

### Task 4: 细节隐形战：滚动条与面板抓手 (Scrollbars & Resize Handles)

**Files:**
- Modify: `src/app/AppShell.tsx`
- Modify: `src/features/results/ResultPane.tsx` (以及任何溢出口)

**Step 1: 全盘植入 Radix 隐形滑块**
依靠 `@radix-ui/react-scroll-area` 全局包裹长文本区域与底层表格。常态下无边框，hover区域时缓出12px粗细带圆角的灰光滑块，永不挤压原本表格宽度。

**Step 2: 优化 React-Resizable-Panels 的分隔线**
在 `PanelResizeHandle` 上绑定微交互：常态透明，鼠标悬浮延迟150ms后，于中央渐变渲染出宽带为 2px 的亮蓝色拉柄线 (`bg-accent/60`)。

**Step 3: Commit**
```bash
git add src/app/AppShell.tsx
git commit -m "style: deploy invisible scrollbars and elegant resize handles"
```

---

### Task 5: 编辑器界面的绝对融合 (Monaco Theme Sync)

**Files:**
- Modify: `src/features/editor/monacoSetup.ts`

**Step 1: 提取变量生成动态 Monaco 主题**
使用 `monaco.editor.defineTheme('boutique-dark')`，将其环境背景色定死为 `#000000` (与 `--app-bg` 绝对对齐)，消除色差断层。

**Step 2: 剪灭杂余视窗**
关闭 Monaco 的 Minimap，将 `lineNumbersMinChars` 控制到最少，关闭高亮当前行的粗犷背板，仅保留悬浮游标，使其犹如在一张完整的暗夜画布上书写。

**Step 3: Commit**
```bash
git add src/features/editor/monacoSetup.ts
git commit -m "feat(editor): fully synthesize monaco context with boutique dark mode"
```