# Ultimate UI & Theme Architecture Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Establish a world-class, 120fps physics-driven UI and a Single-Source-of-Truth theming engine that synchronizes React DOM environments seamlessly with Monaco Editor.
**Architecture:** 
1. **Design Tokens**: A robust JSON/TS token registry injected dynamically as CSS variables to the `:root`.
2. **Animation Physics**: Framer Motion for layout springs and layout-id sharing, plus Radix UI for unstlyed primitive semantics.
3. **Typography & Scroll Polish**: SF Pro / Tailwind default sans, JetBrains Mono, tabular numbers for status bars, and hidden-until-hover scrollbars.
**Tech Stack:** React 19, Tailwind CSS v4, Zustand, Monaco Editor, Framer Motion, Radix UI.

---

## Part 1: The Design & Interaction Specifications

### 1.1 Micro-Interaction Physics & Layout
*   **The "Magic Tab" Slider**: Active Editor tabs use `framer-motion`'s `<motion.div layoutId="active-tab">`. Instead of jumping, the background highlights glide smoothly between tabs with spring physics (`stiffness: 500, damping: 35`).
*   **Tactile Active States**: All buttons, file tree items, and icons trigger a micro-scale effect on click (`active:scale-[0.97] transition-all duration-150 ease-out`).
*   **Glassmorphism Command Palette**: Hover menus, tooltips, and the command palette use an inner glow (`shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)]` in dark mode) paired with `backdrop-blur-xl` and a deep outer shadow (`shadow-2xl shadow-black/50`).
*   **Minimal Scrollbars**: Scrollbars are strictly 4px wide, semi-transparent (`bg-white/5`), and only transition to 6px (`bg-white/20`) when hovered.

### 1.2 The Three Flagship Themes

#### 🔴 Theme 1: Zed Midnight (The Absolute Focus Dark)
*Designed for deep coding sessions without eye strain.*
*   `--app-bg`: `#050608` (Void black)
*   `--panel-bg`: `#0D1015` (Slightly elevated dark slate)
*   `--border-subtle`: `rgba(255, 255, 255, 0.04)` (Phantom lines)
*   `--text-main`: `#E2E8F0`, `--text-muted`: `#64748B`
*   `--accent`: `#3B82F6` (Electric Blue)

#### ⚪ Theme 2: Vercel Geist (The Presentation Light)
*Designed for bright environments, academic writing, and sharp contrast.*
*   `--app-bg`: `#FAFAFA` (Paper white)
*   `--panel-bg`: `#FFFFFF`
*   `--border-subtle`: `#EAEAEA`
*   `--text-main`: `#171717`, `--text-muted`: `#666666`
*   `--accent`: `#000000` (Monochrome high-contrast)
*   `--shadow-elevated`: `0 8px 30px rgba(0,0,0,0.12)`

#### 🌸 Theme 3: Rosé Pine (The Aesthetic Pastel)
*Designed for visual warmth and relaxation.*
*   `--app-bg`: `#191724` (Deep warm aubergine)
*   `--panel-bg`: `#1F1D2E` (Dusty elevated purple)
*   `--border-subtle`: `#26233A`
*   `--text-main`: `#E0DEF4`, `--text-muted`: `#908CAA`
*   `--accent`: `#C4A7E7` (Soft Iris)

---

## Part 2: Step-by-Step Implementation TDD Plan

### Task 1: Package Integration & Architecture Groundwork
**Files:**
- Modify: `package.json`
- Modify: `src/app/themeCatalog.ts`
- Create: `src/stores/themeEngine.test.ts`

**Step 1:** Install dependencies
`npm install framer-motion @radix-ui/react-tooltip @radix-ui/react-dialog clsx tailwind-merge`

**Step 2: Write basic registry & DOM Injector test**
```typescript
it('maps app background into css custom properties format', () => {
    const vars = generateCssVariables(APP_THEMES[0].tokens);
    expect(vars['--app-bg']).toBeDefined();
});
```

**Step 3:** Implement `SemanticTokens` interface and the 3 static themes in `themeCatalog.ts`.

### Task 2: Root Injection & Tailwind Synchronization
**Files:**
- Modify: `src/App.tsx`
- Modify: `src/stores/settingsStore.ts`
- Modify: `src/styles/base.css`

**Step 1:** Create `ThemeProvider` component wrapping `<AppShell />`. Using a `useEffect` on `themeId` change to write mappings array directly to `document.documentElement.style.setProperty(key, value)`.
**Step 2:** Clear hardcoded colors from `:root` in `base.css` and use `@theme` block referencing the new variables so Tailwind v4 dynamically exposes them (e.g. `bg-panel-bg`).

### Task 3: Monaco Synchronization
**Files:**
- Modify: `src/features/editor/monacoSetup.ts`

**Step 1:** Update `monacoSetup` to expose a reactive setter:
```typescript
export function syncMonacoTheme(theme: AppThemeDef) {
   monaco.editor.defineTheme('dynamic-theme', {
      base: theme.type === 'dark' ? 'vs-dark' : 'vs',
      inherit: true,
      colors: {
         'editor.background': theme.tokens.appBg,
         'editor.foreground': theme.tokens.textMain,
         // Map critical tokens seamlessly
      },
      rules: theme.monacoRules || []
   });
   monaco.editor.setTheme('dynamic-theme');
}
```

### Task 4: Advanced Component Polish (The "Magic Tab" & Cleaning)
**Files:**
- Modify: `src/features/editor/EditorPane.tsx`
- Modify: `src/features/welcome/WelcomePage.tsx`
- Modify: `src/app/AppShell.tsx`

**Step 1:** Refactor Tabs using `<LayoutGroup>` and `<motion.div layoutId="active-tab">`.
**Step 2:** Globally search for `text-neutral-300`, `bg-neutral-800` and replace with `@apply text-text-muted` and `bg-panel-bg`.
**Step 3:** Overhaul ResizableHandle to use ultra-thin `--border-subtle` and pulse `--accent` on hover/drag.
**Step 4:** Run manual visual inspection + `npm run test:e2e` to verify responsive layouts hold.

---
*End of Blueprint. Execute task-by-task to bring the UI to industry-leading standards.*