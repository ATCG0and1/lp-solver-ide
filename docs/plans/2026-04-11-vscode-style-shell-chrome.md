# VS Code-Style Shell Chrome Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** 在不改求解器、诊断链、欢迎页主体内容和主题体系的前提下，补齐 VS Code 风格全局壳层：顶部右侧主题选择器、最左侧 Activity Bar、以及左侧 Primary Sidebar。

**Architecture:** 采用全局壳层 + 中央视图切换的实现方式。`AppShell` 负责三列布局与 Activity 模式状态；`EditorPane` 保持中心标签页与页面切换，只添加 Theme Selector；Activity Bar 与 Primary Sidebar 只做壳层展示，不承担业务逻辑。

**Tech Stack:** React 19, TypeScript, Zustand, Radix UI, lucide-react, Framer Motion, Tailwind CSS v4, Vitest, Playwright, Vite, Tauri

---

### Task 1: 写出新的壳层与选择器测试（先红）

**Files:**
- Create: `src/app/AppShell.test.tsx`
- Create: `src/app/ActivityBar.test.tsx`
- Create: `src/app/PrimarySidebar.test.tsx`
- Create: `src/app/ThemeSelector.test.tsx`
- Modify: `src/features/editor/EditorPane.test.tsx`
- Modify: `e2e/ide-chrome.spec.ts`

**Step 1: Write the failing tests**

在测试中加入以下最小断言（静态 markup 即可）：

```ts
expect(markup).toContain('activity-bar');
expect(markup).toContain('primary-sidebar');
expect(markup).toContain('theme-selector');
expect(markup).toContain('Palette:');
expect(markup).toContain('EXPLORER');
expect(markup).toContain('STRUCTURE');
```

在 `EditorPane.test.tsx` 中增加两条断言：

- 主题选择器存在
- FolderOpen 图标按钮不存在

在 `e2e/ide-chrome.spec.ts` 中增加壳层可见性断言：

- 首屏可见 Activity Bar、Primary Sidebar、Theme Selector
- 切换到语法页后仍可见这些壳层

**Step 2: Run test to verify it fails**

Run:

```bash
npx vitest run src/app/AppShell.test.tsx src/app/ActivityBar.test.tsx src/app/PrimarySidebar.test.tsx src/app/ThemeSelector.test.tsx src/features/editor/EditorPane.test.tsx
```

Expected: FAIL because the new shell chrome is not implemented.

**Step 3: Commit (after implementation passes)**

```bash
git add src/app/AppShell.test.tsx src/app/ActivityBar.test.tsx src/app/PrimarySidebar.test.tsx src/app/ThemeSelector.test.tsx src/features/editor/EditorPane.test.tsx e2e/ide-chrome.spec.ts
git commit -m "test(shell): lock chrome contract"
```

---

### Task 2: 实现 Theme Selector，并更新 EditorPane 右上角控制区

**Files:**
- Create: `src/app/ThemeSelector.tsx`
- Modify: `src/features/editor/EditorPane.tsx`
- Modify: `src/styles/base.css`
- Modify: `src/app/ThemeSelector.test.tsx`

**Step 1: Write minimal implementation**

创建 `ThemeSelector` 组件：

- 读取 `themeId` 与 `setThemeId`（`useSettingsStore`）
- 从 `APP_THEMES` 找到当前 label
- 使用 `DropdownMenu` 渲染下拉列表
- 触发时显示 `Palette: {ThemeLabel} ▾`

在 `EditorPane` 中：

- 删除 FolderOpen 按钮
- 将 `ThemeSelector` 放到 `Run` 左侧

**Step 2: Add minimal CSS**

为主题选择器补最小样式：

- 字体与 `.editor-tab-title` 对齐
- hover 使用 `--overlay-weak`
- 不添加显眼边框

**Step 3: Run tests**

Run:

```bash
npx vitest run src/app/ThemeSelector.test.tsx src/features/editor/EditorPane.test.tsx
```

Expected: PASS.

**Step 4: Commit**

```bash
git add src/app/ThemeSelector.tsx src/features/editor/EditorPane.tsx src/styles/base.css src/app/ThemeSelector.test.tsx
git commit -m "feat(shell): add compact theme selector"
```

---

### Task 3: 实现 Activity Bar

**Files:**
- Create: `src/app/ActivityBar.tsx`
- Modify: `src/app/AppShell.tsx`
- Modify: `src/styles/base.css`
- Modify: `src/app/ActivityBar.test.tsx`

**Step 1: Write minimal implementation**

- Activity Bar 使用 3 个图标按钮：`Folder` / `ListTree` / `Search`
- `AppShell` 内维护 `activityMode` 本地状态
- 选中态用左侧 2px 强调条

**Step 2: Run tests**

Run:

```bash
npx vitest run src/app/ActivityBar.test.tsx src/app/AppShell.test.tsx
```

Expected: PASS.

**Step 3: Commit**

```bash
git add src/app/ActivityBar.tsx src/app/AppShell.tsx src/styles/base.css src/app/ActivityBar.test.tsx
git commit -m "feat(shell): add activity bar"
```

---

### Task 4: 实现 Primary Sidebar（EXPLORER + STRUCTURE）

**Files:**
- Create: `src/app/PrimarySidebar.tsx`
- Modify: `src/app/AppShell.tsx`
- Modify: `src/styles/base.css`
- Modify: `src/app/PrimarySidebar.test.tsx`

**Step 1: Write minimal implementation**

- `EXPLORER`：
  - 当前文件（`useWorkspaceStore.currentFileName`）
  - 最近文件（`useWorkspaceStore.recentFiles`）
  - 内置样例（`sampleDocuments`）
- `STRUCTURE`：
  - 如果 `centerView === 'editor'`：从 `editorContent` 用正则提取结构段落
  - 其它中心视图：渲染固定的页面大纲列表
- 两个区块支持折叠（`aria-expanded`）

**Step 2: Run tests**

Run:

```bash
npx vitest run src/app/PrimarySidebar.test.tsx src/app/AppShell.test.tsx
```

Expected: PASS.

**Step 3: Commit**

```bash
git add src/app/PrimarySidebar.tsx src/app/AppShell.tsx src/styles/base.css src/app/PrimarySidebar.test.tsx
git commit -m "feat(shell): add primary sidebar"
```

---

### Task 5: 布局重排与 e2e 回归

**Files:**
- Modify: `src/app/AppShell.tsx`
- Modify: `src/styles/base.css`
- Modify: `e2e/ide-chrome.spec.ts`

**Step 1: Reflow the layout**

- `workbench-row` 改为三列：`48px 260px minmax(0, 1fr)`
- `workspace-shell` 作为主内容区域放在第三列

**Step 2: Update e2e checks**

- 确认首屏 `activity-bar` / `primary-sidebar` / `theme-selector` 存在
- 切换中心视图后仍存在

**Step 3: Run tests**

Run:

```bash
npx vitest run src/app/AppShell.test.tsx src/features/editor/EditorPane.test.tsx
npx playwright test e2e/ide-chrome.spec.ts
```

Expected: PASS.

**Step 4: Commit**

```bash
git add src/app/AppShell.tsx src/styles/base.css e2e/ide-chrome.spec.ts
git commit -m "refactor(shell): reflow vscode chrome"
```

---

### Task 6: 全量验证

**Files:**
- No additional source files

**Step 1: Run the full test suite**

Run:

```bash
npm test
npm run build
```

Expected: PASS.

**Step 2: Final diff check**

Run:

```bash
git status --short
git diff --stat
```

Expected: only shell chrome, selector, tests, and CSS changes.