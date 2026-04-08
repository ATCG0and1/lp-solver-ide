# Zed-Style Welcome Page Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** 完全推翻目前的“网页着陆页 (Landing Page)”风格极繁设计。去除所有冗余的描述性段落、毛玻璃大卡片、浮夸的动画。全面退回冷峻、极简的 VS Code / Zed 双栏工作流引导页风格。

**Architecture:** 
- 采用 Tailwind 原生 `grid-cols-[2fr_1fr]` 双散点非对称排版。
- 文本描述严格精简为一句话甚至纯标题。
- 取消所有大面积 `bg-panel-bg` 框体，取消任何可见的 `.border`。

**Tech Stack:** React 19, Tailwind CSS v4, Lucide React, Framer Motion (仅作为极弱的平滑渐变辅助)

---

### Task 1: 抹除旧壳与冗杂 CSS 类

**Files:**
- Modify: `src/styles/base.css:670-870` (估计大致位于此处)

**Step 1: Write the failing test**
不适用。这是样式大扫除。

**Step 2: 删除所有落地页样式**
全局搜索并在 `base.css` 中删除以下冗余内容：
- `.welcome-shell`, `.welcome-hero`, `.welcome-title`, `.welcome-copy`, `.welcome-kicker`
- `.welcome-grid`, `.welcome-stack`, `.welcome-panel`, `.welcome-panel-title`, `.welcome-panel-copy`
- 连带按钮的 `.welcome-primary-action`, `.welcome-action-row`

**Step 3: Commit**
```bash
git add src/styles/base.css
git commit -m "style: remove bulky landing page bespoke CSS classes"
```

---

### Task 2: WelcomePage 核心布局与顶部横幅重构

**Files:**
- Modify: `src/features/welcome/WelcomePage.tsx`

**Step 1: 重建纯净的外围容器结构**
使用 Tailwind 重新书写主框架。去掉 `h1` 下的各种啰嗦描述，不使用 `motion.section` 大幅度弹跳。

**Target Code:**
```tsx
// 替换当前的 welcome-shell 及其内部的所有英雄页文案
<div className="flex flex-col h-full w-full bg-app-bg text-neutral-300 overflow-y-auto px-16 py-20">
  <div className="max-w-4xl max-h-full flex flex-col w-full mx-auto space-y-12">
    {/* Header */}
    <header className="flex flex-col gap-2">
      <h1 className="text-3xl font-light text-neutral-100 tracking-tight">LP Solver IDE</h1>
      <p className="text-[13px] text-neutral-500 font-mono tracking-tight">Version 1.0.0-preview</p>
    </header>
    
    {/* Grid Area */}
    <div className="grid grid-cols-1 md:grid-cols-[2fr_1fr] gap-x-24 gap-y-12">
      {/* 留给 Task 3: 左侧栏 */}
      {/* 留给 Task 4: 右侧栏 */}
    </div>
  </div>
</div>
```

**Step 2: Commit**
```bash
git add src/features/welcome/WelcomePage.tsx
git commit -m "refactor: implement strict raw zed/vscode container grid"
```

---

### Task 3: 构建左侧 "开始 (Start)" 与 "最近 (Recent)" 列

**Files:**
- Modify: `src/features/welcome/WelcomePage.tsx`

**Step 1: 极简纯粹的列表项按钮**
丢掉所有的带有 `action.description` 的展示（用户抱怨“说明性文字”）。仅保留标题和图标！

**Target Code:**
```tsx
{/* 左侧大栏 */}
<div className="flex flex-col space-y-10">
  {/* Start */}
  <section className="flex flex-col gap-3">
    <h2 className="text-xs font-semibold text-neutral-500 uppercase tracking-widest mb-1">Start</h2>
    <ul className="flex flex-col gap-1">
      {startActions.map(action => {
        const Icon = action.icon;
        return (
          <li key={action.title}>
            <button
              type="button"
              className="group flex items-center gap-3 w-full px-2 py-1.5 -ml-2 rounded text-neutral-300 hover:bg-white/[0.04] hover:text-accent transition-colors outline-none cursor-pointer"
              onClick={action.onClick}
              onMouseEnter={action.prewarmEditor ? warmEditorRuntime : undefined}
            >
              <Icon size={16} className="text-neutral-500 group-hover:text-accent transition-colors" />
              <span className="text-sm font-medium">{action.title}</span>
            </button>
          </li>
        )
      })}
    </ul>
  </section>

  {/* Recent */}
  <section className="flex flex-col gap-3">
    <h2 className="text-xs font-semibold text-neutral-500 uppercase tracking-widest mb-1">Recent</h2>
    {recentFiles.length > 0 ? (
      <ul className="flex flex-col gap-1">
        {recentFiles.slice(0, 5).map(file => (
          <li key={file.path}>
            <button
              type="button"
              className="group flex items-center justify-between w-full px-2 py-1.5 -ml-2 rounded text-[13px] hover:bg-white/[0.04] transition-colors cursor-pointer"
              onClick={() => void openModel(file.path)}
            >
              <span className="text-accent hover:underline">{file.name}</span>
              <span className="text-neutral-600 font-mono text-[11px] truncate max-w-[200px]">{file.path}</span>
            </button>
          </li>
        ))}
      </ul>
    ) : (
      <p className="text-[13px] text-neutral-600 italic">No recent models opened.</p>
    )}
  </section>
</div>
```

**Step 2: Commit**
```bash
git add src/features/welcome/WelcomePage.tsx
git commit -m "feat(welcome): build minimalist start and recent columns"
```

---

### Task 4: 构建右侧 "功能漫游 (Walkthrough)" 与 "主题快捷切换" 列

**Files:**
- Modify: `src/features/welcome/WelcomePage.tsx`

**Step 1: 重新植入无感排版的右侧列**
同样，砍掉大段引导文本，仅留干净的标题条。

**Target Code:**
```tsx
{/* 右侧窄栏 */}
<div className="flex flex-col space-y-10">
  {/* Walkthrough */}
  <section className="flex flex-col gap-3">
    <h2 className="text-xs font-semibold text-neutral-500 uppercase tracking-widest mb-1">Walkthroughs</h2>
    <ul className="flex flex-col gap-1">
      {walkthroughCards.map(card => {
        const Icon = card.icon;
        return (
          <li key={card.title}>
            <button
              type="button"
              onClick={card.onClick}
              className="group flex items-center gap-3 w-full px-2 py-1.5 -ml-2 rounded text-[13px] text-neutral-400 hover:bg-white/[0.04] hover:text-neutral-100 transition-colors cursor-pointer"
            >
              <Icon size={14} className="text-neutral-600 group-hover:text-neutral-400" />
              <span>{card.title}</span>
            </button>
          </li>
        )
      })}
    </ul>
  </section>

  {/* Theme Shortcut */}
  <section className="flex flex-col gap-3">
    <h2 className="text-xs font-semibold text-neutral-500 uppercase tracking-widest mb-1">Customize</h2>
    <ul className="flex flex-col gap-1">
      {APP_THEMES.map(theme => (
        <li key={theme.id}>
           <button
             type="button"
             onClick={() => setThemeId(theme.id)}
             className="group flex items-center gap-3 w-full px-2 py-1.5 -ml-2 rounded text-[13px] text-neutral-400 hover:bg-white/[0.04] hover:text-neutral-100 transition-colors cursor-pointer"
           >
             <span className={`w-2 h-2 rounded-full ${theme.id === themeId ? 'bg-accent shadow-[0_0_8px_rgba(var(--accent-rgb),0.5)]' : 'bg-neutral-700'}`} />
             <span>Color Theme: {theme.name}</span>
           </button>
        </li>
      ))}
    </ul>
  </section>
</div>
```

**Step 2: Compile & Tests**
Run: `npx tsc --noEmit`
确认类型安全。

**Step 3: Commit**
```bash
git add src/features/welcome/WelcomePage.tsx
git commit -m "feat(welcome): assemble minimalist right-hand sidebar for hints and themes"
```