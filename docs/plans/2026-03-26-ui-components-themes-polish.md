# UI Components, Themes & Iconography Polish Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** 彻底抛弃现有泥泞、廉价的过度设计主题。重置整套配色字典，对齐国际顶级 SaaS（如 Linear / Vercel）的色彩控制标准。同时全局注入 Lucide 图标体系，补全高级感所需的：定制无形滚动条、离地阴影、以及沉浸式的代码区融合。

**Architecture:** 
- **Theming**: 通过对 `base.css` 与关联驱动的严格改写，废除旧色系，建立起高对比度、纯净度极强的新色卡。
- **Icons**: 深入整合 `lucide-react`，在侧边栏、状态栏、空白页（Empty State）提供高辨识度的像素级图标。
- **Components**: 引入 Radix 的 ScrollArea，及 Tailwind 的复合毛玻璃（backdrop）与微光阴影（drop-shadow/ring）。

**Tech Stack:** React 19, Tailwind v4, Lucide React, Radix UI Primitives, Monaco Editor

---

### Task 1: 摧毁并重组全新顶级主题调色板 (Theme Reboot)

**Files:**
- Modify: `src/app/themeCatalog.ts` (如果有此文件) 
- Modify: `src/styles/base.css`
- Modify: `index.html` (启动屏的硬编码主题也需随之更新)

**Step 1: 重新定义CSS令牌结构**
删除所有的 muddy 色彩（如 `ivory-ledger`, `olive-foundry` 等）。
仅在此版本中锚定三个极致主题：
1. **Vercel Pitch Black**（默认）：纯正黑底 `#000000`，面板使用 `#0A0A0A`，辅以极轻量 `rgba(255,255,255,0.08)` 边框，冰蓝色高亮。
2. **Linear Midnight**：暗夜深蓝系为主，极具景深的 `#0E1015` 底色，面板用 `#16181D`。
3. **Minimalist Light**：极简高对比度亮色（供演示用），纯白底配合高质感灰边。

**Step 2: 改写 `base.css` 的 root 变量**
```css
/* 确保主题色严格收敛，消除所有过度发散的变量 */
:root {
  --app-bg: #000000;
  --panel-bg: #0A0A0A;
  --panel-border: rgba(255,255,255,0.08);
  --accent: #3b82f6; /* 深邃蓝 */
  --text-primary: #ededed;
  --text-muted: #888888;
}
/* 对其它 data-theme 应用极简映射 */
```

**Step 3: Commit**
```bash
git add src/styles/base.css index.html
git commit -m "style: reboot theme system into top-tier saas palettes"
```

---

### Task 2: 全局 Lucide Icon 注入与图文层级构建

**Files:**
- Modify: `src/features/sidebar/FileSidebar.tsx`
- Modify: `src/app/StatusBar.tsx`
- Modify: `src/features/panels/BottomPanel.tsx`

**Step 1: 侧边栏文件树图标增强**
在左侧工作区引入 `<FileCode2 className="w-4 h-4 text-cyan-500" />` 等图标以区分 `.lpi` 文件类型。

**Step 2: 状态栏与底栏 Tab 图标强化**
底部 “问题 / 输出 / 单纯形表” 按钮分别加上 `<AlertCircle>`, `<Terminal>`, `<Table2>` 图标，并采用 `gap-2` 让图文居中对齐，图标色调采用 `--text-muted`。

**Step 3: 空白状态 (Empty States) 注入**
当没结果时，中心居中放置一个大尺寸 (size 48)、低透明度 (opacity-20) 的 `<LayoutDashboard />` 作为水印级占位元素，替代纯文本“成功求解后显示单纯形表”。

**Step 4: Commit**
```bash
git add src/features/sidebar/FileSidebar.tsx src/app/StatusBar.tsx src/features/panels/BottomPanel.tsx
git commit -m "feat(ui): inject structural lucide icons for profound hierarchy"
```

---

### Task 3: 高定组件打磨 (Scrollbars, Hover & Data Table)

**Files:**
- Modify: `src/features/results/ResultPane.tsx` 
- Modify: `src/features/history/TableauView.tsx`
- Modify: `src/app/AppShell.tsx`

**Step 1: 引入 Radix 滚动条**
使用 `@radix-ui/react-scroll-area` 全局包裹 `ResultPane` 和底部表格区。让原本恶劣的原生滚动条变为 MacOS 级悬浮隐形带。

**Step 2: 悬浮层 (Overlays) 提升 Z轴**
如果有菜单或 tooltip，附加 `shadow-[0_10px_40px_rgba(0,0,0,0.8)]` 配合 `backdrop-blur-xl`。

**Step 3: 数据表格 (TableauView) 的光影化**
表头采用 `sticky top-0 bg-panel-bg/90 backdrop-blur z-10 border-b border-panel-border`。内容行加上 `hover:bg-white/[0.02]`，确保数字使用 `tabular-nums` 及 `text-right`。

**Step 4: Commit**
```bash
git add package.json src/features/results/ResultPane.tsx src/features/history/TableauView.tsx
git commit -m "style: polish data tables and dynamic scrollbars"
```

---

### Task 4: Monaco 编辑器背景的绝对融合

**Files:**
- Modify: `src/features/editor/monacoSetup.ts`

**Step 1: 抹平色差墙**
不要依赖默认的 `vs-dark`，利用 `monaco.editor.defineTheme` 强制将其背景颜色提取为当前的 `--app-bg`。
```typescript
monaco.editor.defineTheme('lp-dark', {
  base: 'vs-dark',
  inherit: true,
  rules: [],
  colors: {
    'editor.background': '#000000', // 与根变量保持绝对同步
    'editor.lineHighlightBackground': '#111111',
  }
});
monaco.editor.setTheme('lp-dark');
```

**Step 2: 彻底隐藏不必要的编辑边界**
关闭 minimap、隐藏无用的 glyph margin，确保输入框宛如在空中悬浮的一张黑纸上。

**Step 3: Commit**
```bash
git add src/features/editor/monacoSetup.ts
git commit -m "feat(editor): fully sync monaco background with pure pitch black theme"
```