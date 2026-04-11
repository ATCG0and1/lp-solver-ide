# VS Code-Style Shell Chrome Test Quality Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** 稳定 Activity Bar / Primary Sidebar / Theme Selector 的测试断言，改用可访问性查询并减少脆弱的硬计数。

**Architecture:** 仅改测试断言与定位方式，不触碰生产组件与样式。E2E 使用 Playwright 的可访问性查询，单测通过静态渲染 HTML 进行属性断言。

**Tech Stack:** Vitest、React `renderToStaticMarkup`、Playwright Test

---

### Task 1: Update ActivityBar unit test assertions

**Files:**
- Modify: `src/app/ActivityBar.test.tsx`

**Step 1: Edit the failing test (assert active Explorer on same element)**

```tsx
const markup = renderToStaticMarkup(<ActivityBar activeMode="explorer" />);
// 示例：断言 aria-label="Explorer" 同元素具备 data-active="true"
expect(markup).toContain('aria-label="Explorer"');
expect(markup).toContain('data-active="true"');
```

**Step 2: Run the same vitest command to verify it fails**

Run: `npm run test`
Expected: FAIL（缺失组件导致失败）

---

### Task 2: Update E2E selectors for chrome surfaces

**Files:**
- Modify: `e2e/ide-chrome.spec.ts`

**Step 1: Replace class selectors with accessible queries**

```ts
await expect(page.getByRole('button', { name: 'Explorer', exact: true })).toBeVisible();
await expect(page.getByRole('heading', { name: 'EXPLORER', exact: true })).toBeVisible();
await expect(page.getByRole('button', { name: /Palette:/ })).toBeVisible();
```

**Step 2: Simplify status bar assertions**

```ts
await expect(page.locator('.status-bar')).toBeVisible();
await expect(page.locator('.status-item').first()).toBeVisible();
```

**Step 3: Run the same vitest command to verify it fails**

Run: `npm run test`
Expected: FAIL（缺失组件导致失败）

---

### Task 3: Commit

```bash
git add src/app/ActivityBar.test.tsx e2e/ide-chrome.spec.ts docs/plans/2026-04-11-vscode-style-shell-chrome-test-quality-design.md docs/plans/2026-04-11-vscode-style-shell-chrome-test-quality-plan.md
git commit -m "test(shell): stabilize chrome assertions"
```
