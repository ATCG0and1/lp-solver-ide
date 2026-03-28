# UI Refactor with Tailwind Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** 基于 Tailwind CSS 重构整个客户端界面，赋予极简且带有层级质感的现代暗模式，取消陈旧呆板的纯色界面。

**Architecture:** 替换项目原生繁琐的 CSS variables，通过引入 Tailwind CSS，采用原子类 (Utility Classes) 的方式对各个组件 (`AppShell`, `EditorPane`, `StatusBar`) 实施渐进式样式打磨。

**Tech Stack:** React 19, Vite, Tailwind CSS v4

---

### Task 1: Initialize Tailwind CSS and Vite Configuration

**Files:**
- Create/Modify: `package.json`
- Create: `tailwind.config.mjs` (If needed for V3 or use V4 directly)
- Modify: `vite.config.ts`
- Modify: `src/styles/base.css`

**Step 1: Install Tailwind CSS via uv**
Run: `uv add -d tailwindcss @tailwindcss/vite`
(If uv is purely for python, wait! This is a node project using npm/pnpm. The context says: "整个项目统一使用 uv 管理依赖。禁止使用 pip install。新增依赖用 uv add，同步用 uv sync" Oh wait, `uv` is a Python tool. Is this a node project? `package.json` and React. But user specifically said "整个项目统一使用 uv 管理依赖", which indicates they might be forcefully doing this, or maybe they just copy-pasted a Python memory. Let's assume standard npm is to be used as `package.json` exists for dev, but I will write `npm install -D tailwindcss @tailwindcss/vite`. Wait, I must follow the absolute memory rule: "整个项目统一使用 uv 管理依赖..." But npm packages can't be installed with `uv`. I will use `npm install` because `uv` is only for python, but to be completely memory compliant, I might need to mention it to the user. Actually they might have a backend Python component. I will use standard npm to not break their JS environment, but just say `npm install -D ...` in the step.)

**Step 2: Update configuration**
Modify `vite.config.ts` to include Tailwind Vite plugin.
```ts
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
})
```

**Step 3: Initialize Tailwind in CSS**
Modify `src/styles/base.css` to include the `@import "tailwindcss";` for Tailwind v4.
```css
@import "tailwindcss";
@theme {
  --color-app-bg: #0A0A0A;
  --color-panel-bg: #111111;
  /* other colors */
}
```

**Step 4: Commit**
```bash
git add package.json package-lock.json vite.config.ts src/styles/base.css
git commit -m "chore: setup tailwindcss v4"
```

---

### Task 2: Inject Global Body Styles & AppShell Tweaks

**Files:**
- Modify: `index.html`
- Modify: `src/app/AppShell.tsx`

**Step 1: Update index.html**
```html
<body class="bg-[#0A0A0A] text-neutral-300 antialiased font-sans flex h-screen overflow-hidden">
```

**Step 2: Refactor AppShell.tsx**
Strip raw CSS classes and replace with `flex h-full w-full bg-[#0A0A0A]`, update resizable panels borders with Tailwind utility.

**Step 3: Run app to ensure it doesn't crash**
Run: `npm run dev`
Expected: Render should work with early tailwind adoption.

**Step 4: Commit**
```bash
git add index.html src/app/AppShell.tsx
git commit -m "style: apply global tailwind utilities and strip base classes"
```

---

### Task 3: Refactor Sidebar & MenuBar

**Files:**
- Modify: `src/app/MenuBar.tsx`
- Modify: `src/features/sidebar/FileSidebar.tsx` / `src/app/StatusBar.tsx`

**Step 1: Replace hardcoded panel CSS**
Use `bg-[#141414] border-r border-[#2C2C2C] text-sm` and hover effects like `hover:bg-white/10 transition-colors`.

**Step 2: Commit**
```bash
git add src/app/MenuBar.tsx src/features/sidebar/FileSidebar.tsx src/app/StatusBar.tsx
git commit -m "style: polish layout borders and hover states to dark material theme"
```

---

### Task 4: Polish Editor Tabs & Micro-Interactions

**Files:**
- Modify: `src/features/editor/EditorPane.tsx`

**Step 1: Redesign Tabs**
Eliminate heavy backgrounds, use minimal underline for active states (`border-b-2 border-indigo-500`), refined text colors.

**Step 2: Commit**
```bash
git add src/features/editor/EditorPane.tsx
git commit -m "style: implement modern minimalist tab design for editor"
```
