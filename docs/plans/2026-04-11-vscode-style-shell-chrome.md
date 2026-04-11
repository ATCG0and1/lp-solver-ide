# VS Code-Style Shell Chrome Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** 在不改求解器、诊断链、欢迎页主体内容和主题体系的前提下，把主工作台补成更像 VS Code 的全局壳层：顶部右侧主题选择器、最左侧 Activity Bar、以及左侧 Primary Sidebar。

**Architecture:** 采用“全局壳层 + 中心视图切换”的实现方式。`AppShell` 负责三栏布局与活动模式状态，`EditorPane` 继续保留中心标签页和页面切换，`ThemeSelector` 复用现有 `settingsStore` 与 `APP_THEMES`。新的 Activity Bar 只驱动壳层视图，不触碰业务模型；Primary Sidebar 只展示当前工作台信息与页面结构，不把任何求解逻辑塞回布局层。

**Tech Stack:** React 19, TypeScript, Zustand, Radix UI, Framer Motion, lucide-react, Tailwind CSS v4, Vitest, Playwright, Vite, Tauri

---

## Task 1: Freeze the new shell chrome contract with failing tests

**Files:**
- Create: `src/app/AppShell.test.tsx`
- Create: `src/app/ActivityBar.test.tsx`
- Create: `src/app/ThemeSelector.test.tsx`
- Modify: `src/features/editor/EditorPane.test.tsx`
- Modify: `e2e/ide-chrome.spec.ts`

**Step 1: Write the failing tests**

Add assertions for the new global chrome:

```ts
expect(markup).toContain('activity-bar');
expect(markup).toContain('primary-sidebar');
expect(markup).toContain('theme-selector');
expect(markup).toContain('Palette:');
expect(markup).toContain('EXPLORER');
expect(markup).toContain('STRUCTURE');
```

In `EditorPane.test.tsx`, add one explicit assertion that the editor chrome now exposes the compact theme selector alongside the tab strip.

In `e2e/ide-chrome.spec.ts`, add a smoke check that the top-right selector, Activity Bar, and Primary Sidebar are visible on first paint and stay visible after switching center views.

**Step 2: Run the tests to verify they fail**

Run:

```bash
npx vitest run src/app/AppShell.test.tsx src/app/ActivityBar.test.tsx src/app/ThemeSelector.test.tsx src/features/editor/EditorPane.test.tsx
```

Expected: FAIL because the new shell chrome does not exist yet.

**Step 3: Commit after implementation lands**

```bash
git add src/app/AppShell.test.tsx src/app/ActivityBar.test.tsx src/app/ThemeSelector.test.tsx src/features/editor/EditorPane.test.tsx e2e/ide-chrome.spec.ts
# commit only after the corresponding implementation task passes
```

---

## Task 2: Add the compact theme selector to the editor chrome

**Files:**
- Create: `src/app/ThemeSelector.tsx`
- Modify: `src/features/editor/EditorPane.tsx`
- Modify: `src/app/themeCatalog.ts` only if a tiny label helper is needed
- Modify: `src/app/ThemeSelector.test.tsx`

**Step 1: Write the failing test**

Assert that the selector shows the active theme label in the compact `Palette: ... ▾` form and that clicking it exposes the registered theme list.

**Step 2: Run the focused test to verify it fails**

Run:

```bash
npx vitest run src/app/ThemeSelector.test.tsx src/features/editor/EditorPane.test.tsx
```

Expected: FAIL because the selector is not implemented yet.

**Step 3: Write the minimal implementation**

Implement a compact dropdown using the existing theme registry:

- Read `themeId` from `useSettingsStore`
- Resolve the label from `APP_THEMES`
- Call `setThemeId` on selection
- Keep the button text visually aligned with the editor tab text
- Keep hover subtle and borderless

**Step 4: Run the focused test to verify it passes**

Run:

```bash
npx vitest run src/app/ThemeSelector.test.tsx src/features/editor/EditorPane.test.tsx
```

Expected: PASS.

**Step 5: Commit**

```bash
git add src/app/ThemeSelector.tsx src/features/editor/EditorPane.tsx src/app/ThemeSelector.test.tsx
 git commit -m "feat(shell): add compact theme selector"
```

---

## Task 3: Add the Activity Bar and Primary Sidebar components

**Files:**
- Create: `src/app/ActivityBar.tsx`
- Create: `src/app/PrimarySidebar.tsx`
- Modify: `src/app/AppShell.tsx`
- Modify: `src/app/ActivityBar.test.tsx`
- Create: `src/app/PrimarySidebar.test.tsx`

**Step 1: Write the failing tests**

Assert that the Activity Bar renders the minimal icon set and active state, and that the sidebar renders two collapsible groups with the expected labels:

```ts
expect(markup).toContain('Explorer');
expect(markup).toContain('Structure');
expect(markup).toContain('EXPLORER');
expect(markup).toContain('STRUCTURE');
```

**Step 2: Run the tests to verify they fail**

Run:

```bash
npx vitest run src/app/ActivityBar.test.tsx src/app/PrimarySidebar.test.tsx src/app/AppShell.test.tsx
```

Expected: FAIL because the components and shell wiring do not exist yet.

**Step 3: Write the minimal implementation**

- Keep the Activity Bar as a narrow fixed column on the far left
- Use local shell state in `AppShell` for the selected activity mode unless persistence proves necessary
- Render the sidebar as a fixed-width panel with a 1px divider to the main workbench
- Keep the sidebar content simple and deterministic:
  - `EXPLORER`: files, recent files, sample entry points
  - `STRUCTURE`: current model structure and center-view outline

**Step 4: Run the tests to verify they pass**

Run:

```bash
npx vitest run src/app/ActivityBar.test.tsx src/app/PrimarySidebar.test.tsx src/app/AppShell.test.tsx
```

Expected: PASS.

**Step 5: Commit**

```bash
git add src/app/ActivityBar.tsx src/app/PrimarySidebar.tsx src/app/AppShell.tsx src/app/ActivityBar.test.tsx src/app/PrimarySidebar.test.tsx src/app/AppShell.test.tsx
 git commit -m "feat(shell): add activity bar and primary sidebar"
```

---

## Task 4: Reflow the shell layout and keep the existing pages intact

**Files:**
- Modify: `src/app/AppShell.tsx`
- Modify: `src/styles/base.css`
- Modify: `src/app/AppShell.test.tsx`
- Modify: `e2e/ide-chrome.spec.ts`

**Step 1: Write the failing visual-contract assertions**

Add tests that check the shell still keeps the current pages reachable:

- welcome page still renders in the main workbench
- architecture and syntax pages still switch normally
- editor tabs still render normally
- the new shell chrome does not hide the existing `Run` button or current tab strip

**Step 2: Run the focused tests to verify they fail**

Run:

```bash
npx vitest run src/app/AppShell.test.tsx src/features/editor/EditorPane.test.tsx
```

Expected: FAIL while the layout is still the old one.

**Step 3: Write the minimal implementation**

Rework `AppShell` into a three-column grid without changing the central content behavior:

- left: Activity Bar
- middle: Primary Sidebar
- right: existing workbench

Then adjust `EditorPane` so the theme selector sits on the right side of the tab strip next to the current action buttons.

**Step 4: Run the tests to verify they pass**

Run:

```bash
npx vitest run src/app/AppShell.test.tsx src/features/editor/EditorPane.test.tsx e2e/ide-chrome.spec.ts
```

Expected: PASS.

**Step 5: Commit**

```bash
git add src/app/AppShell.tsx src/styles/base.css e2e/ide-chrome.spec.ts
 git commit -m "refactor(shell): reflow vscode-style chrome"
```

---

## Task 5: Polish the shell chrome styles and verify the full app

**Files:**
- Modify: `src/styles/base.css`
- Modify: `src/app/ThemeSelector.test.tsx`
- Modify: `src/app/ActivityBar.test.tsx`
- Modify: `src/app/PrimarySidebar.test.tsx`
- Modify: `e2e/ide-chrome.spec.ts`

**Step 1: Write the final style assertions**

Add checks for the final chrome feel:

- narrow Activity Bar on the far left
- Primary Sidebar separated by a low-contrast vertical line
- theme selector hover feels like a tab, not a pill
- no new borders, shadows, or card chrome on the selector

**Step 2: Run the focused checks to verify they fail until styles land**

Run:

```bash
npx vitest run src/app/ThemeSelector.test.tsx src/app/ActivityBar.test.tsx src/app/PrimarySidebar.test.tsx
```

Expected: FAIL until the CSS is complete.

**Step 3: Write the minimal CSS pass**

Update only theme-sensitive and shell-chrome-sensitive selectors. Do not alter spacing systems, fonts, or the main content hierarchy.

**Step 4: Run the full verification**

Run:

```bash
npm test
npm run build
npx playwright test e2e/ide-chrome.spec.ts
```

Expected: all pass.

**Step 5: Commit**

```bash
git add src/styles/base.css src/app/ThemeSelector.test.tsx src/app/ActivityBar.test.tsx src/app/PrimarySidebar.test.tsx e2e/ide-chrome.spec.ts
 git commit -m "style(shell): polish vscode chrome"
```

---

## Task 6: Final review and handoff

**Files:**
- Review all files changed in Tasks 1-5

**Step 1: Run a final diff sanity check**

Run:

```bash
git status --short
git diff --stat
```

Expected: only shell chrome, selector, tests, and CSS changes.

**Step 2: Optional UI smoke check**

Run:

```bash
npm run dev
```

Manual check list:

- Theme selector is visible on the top-right of the editor chrome
- Activity Bar sits flush against the far left edge
- Primary Sidebar shows `EXPLORER` and `STRUCTURE`
- Welcome / architecture / syntax views still work
- Run button remains visible and usable

**Step 3: Final commit if needed**

If earlier commits were squashed locally, create one final commit for the shell chrome work.
