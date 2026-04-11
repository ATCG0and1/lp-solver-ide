# VS Code-Style Shell Chrome Implementation Plan (Revised)

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** 实现真正的 VS Code 风格 Explorer 文件树、可折叠侧边栏、可用的点击行为；移除 Structure；主题切换按钮放在右上角并改成 VS Code 胶囊样式。

**Architecture:** Activity Bar 仅保留 Explorer/Search，Primary Sidebar 只展示 Explorer 或 Search 面板。Explorer 用树形结构聚合当前文件、最近文件与样例文件。点击行为对接 `useIdeCommands`。侧边栏折叠由 AppShell 控制，点击当前 Activity 图标切换折叠。

**Tech Stack:** React 19, TypeScript, Zustand, lucide-react, Radix UI, Tailwind CSS v4, Vitest, Playwright

---

### Task 1: 先写测试（红）

**Files:**
- Modify: `src/app/ActivityBar.test.tsx`
- Modify: `src/app/PrimarySidebar.test.tsx`
- Modify: `src/app/ThemeSelector.test.tsx`
- Modify: `src/features/editor/EditorPane.test.tsx`
- Modify: `e2e/ide-chrome.spec.ts`

**Step 1: Update failing tests to new contract**

- Activity Bar 只包含 Explorer/Search（移除 Structure）。
- Primary Sidebar 只存在 EXPLORER，且支持折叠状态 data 属性。
- Theme selector 文案不再包含 `Palette:`，但有 `aria-label="主题: {label}"`。
- EditorPane 右上角顺序：Run → ThemeSelector（ThemeSelector 在右侧）。
- e2e：
  - Explorer/Search 按钮可见
  - Sidebar 可折叠（点击 Explorer 两次后侧栏隐藏）
  - 主题按钮在右上角，名称与当前主题一致

**Step 2: Run tests to verify they fail**

Run:

```bash
npx vitest run src/app/ActivityBar.test.tsx src/app/PrimarySidebar.test.tsx src/app/ThemeSelector.test.tsx src/features/editor/EditorPane.test.tsx
```

Expected: FAIL because new behaviors are not implemented.

---

### Task 2: Activity Bar 与侧边栏折叠逻辑

**Files:**
- Modify: `src/app/ActivityBar.tsx`
- Modify: `src/app/AppShell.tsx`
- Modify: `src/styles/base.css`

**Step 1: Implement collapse behavior**

- Activity Bar 只渲染 Explorer/Search。
- 点击当前激活图标切换 `isSidebarCollapsed`。
- 点击未激活图标切换模式并自动展开。

**Step 2: Apply layout changes**

- `workbench-row[data-sidebar-collapsed='true']` → 中间列宽度 0。
- Primary Sidebar 在折叠时隐藏内容与边框。

**Step 3: Run tests**

Run:

```bash
npx vitest run src/app/ActivityBar.test.tsx src/app/AppShell.test.tsx
```

Expected: PASS for Activity Bar & AppShell tests.

---

### Task 3: VS Code 风格 Explorer 文件树

**Files:**
- Modify: `src/app/PrimarySidebar.tsx`
- Create: `src/app/ExplorerTree.tsx`
- Modify: `src/styles/base.css`

**Step 1: Build tree data**

- 根节点：`WORKSPACE`
- 子节点：`Recent`（recentFiles）、`Samples`（sampleDocuments）、`Current File`
- Recent 点击 → `openModel(path)`
- Samples 点击 → `loadSample(sampleId)`
- Current File → 高亮，不触发动作

**Step 2: Render tree**

- Folder/leaf 节点可折叠
- 采用 VS Code 风格缩进与箭头
- 高亮当前文件

**Step 3: Run tests**

Run:

```bash
npx vitest run src/app/PrimarySidebar.test.tsx
```

Expected: PASS.

---

### Task 4: Search 模式面板

**Files:**
- Modify: `src/app/PrimarySidebar.tsx`
- Modify: `src/styles/base.css`

**Step 1: Add search panel**

- 当 `activityMode === 'search'`：显示搜索输入框 + 空结果占位文案。
- 输入框使用现有 UI 字体与颜色系统。

**Step 2: Run tests**

Run:

```bash
npx vitest run src/app/PrimarySidebar.test.tsx
```

Expected: PASS.

---

### Task 5: 主题按钮放到右上角并改成 VS Code 样式

**Files:**
- Modify: `src/app/ThemeSelector.tsx`
- Modify: `src/features/editor/EditorPane.tsx`
- Modify: `src/styles/base.css`
- Modify: `src/app/ThemeSelector.test.tsx`

**Step 1: Update UI**

- 去掉 `Palette:` 前缀
- 加 palette 图标与胶囊背景
- Run 按钮在左、主题按钮在右
- `aria-label="主题: {label}"`

**Step 2: Run tests**

Run:

```bash
npx vitest run src/app/ThemeSelector.test.tsx src/features/editor/EditorPane.test.tsx
```

Expected: PASS.

---

### Task 6: e2e 与全量验证

**Files:**
- Modify: `e2e/ide-chrome.spec.ts`

**Step 1: Update e2e expectations**

- Explorer/Search 可见
- Sidebar 折叠与展开可见
- 主题按钮右上角可见且文本正确

**Step 2: Run verification**

Run:

```bash
npx playwright test e2e/ide-chrome.spec.ts
npm test
npm run build
```

Expected: all pass.