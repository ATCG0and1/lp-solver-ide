# LP Solver IDE Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build a Tauri desktop LP Solver IDE with a Monaco-based editor, local file operations, a compact LP DSL, a two-phase simplex solver, and an IDE-style results/history workspace.

**Architecture:** The app is a Tauri 2 desktop shell around a React 19 + TypeScript SPA. The frontend parses a compact LP DSL into a matrix-based internal model, solves it with a pure TypeScript two-phase simplex engine using `fraction.js`, and renders summaries, logs, and tableau history in a JetBrains-style IDE layout.

**Tech Stack:** Tauri 2, React 19, TypeScript, Vite, Zustand, Monaco Editor, Tailwind CSS, Radix UI, fraction.js, Vitest

---

### Task 1: Initialize Repository And Frontend Toolchain

**Files:**
- Create: `.gitignore`
- Create: `package.json`
- Create: `tsconfig.json`
- Create: `tsconfig.app.json`
- Create: `tsconfig.node.json`
- Create: `vite.config.ts`
- Create: `index.html`
- Create: `src/main.tsx`
- Create: `src/App.tsx`
- Create: `src/styles/base.css`

**Step 1: Initialize git and npm in the current workspace**

Run:

```bash
git init
npm init -y
```

Expected: `.git/` and `package.json` exist.

**Step 2: Install the base frontend dependencies**

Run:

```bash
npm install react react-dom zustand fraction.js
npm install -D typescript vite @vitejs/plugin-react-swc vitest @types/node @types/react @types/react-dom eslint prettier
```

Expected: `node_modules/` and `package-lock.json` exist.

**Step 3: Write the minimal Vite + React scaffold**

```tsx
// src/main.tsx
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './styles/base.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
```

```tsx
// src/App.tsx
export default function App() {
  return <div>LP Solver IDE</div>;
}
```

**Step 4: Verify the frontend boots**

Run:

```bash
npm exec vite -- --host 127.0.0.1 --clearScreen false
```

Expected: terminal shows a local dev server URL without TypeScript or Vite errors.

**Step 5: Commit**

```bash
git add .gitignore package.json package-lock.json tsconfig.json tsconfig.app.json tsconfig.node.json vite.config.ts index.html src
git commit -m "chore: initialize frontend toolchain"
```

### Task 2: Add Tauri Shell And File Plugins

**Files:**
- Create: `src-tauri/Cargo.toml`
- Create: `src-tauri/tauri.conf.json`
- Create: `src-tauri/src/main.rs`
- Modify: `package.json`

**Step 1: Install Tauri CLI and official file-related plugins**

Run:

```bash
npm install -D @tauri-apps/cli
npm install @tauri-apps/api @tauri-apps/plugin-dialog @tauri-apps/plugin-fs @tauri-apps/plugin-store @tauri-apps/plugin-persisted-scope
```

Expected: Tauri packages appear in `package.json`.

**Step 2: Initialize Tauri for the existing Vite app**

Run:

```bash
npx tauri init
```

Prompt answers:

```txt
App name: LP Solver IDE
Window title: LP Solver IDE
Web assets location: ../dist
Dev server URL: http://localhost:5173
Frontend dev command: npm run dev
Frontend build command: npm run build
```

Expected: `src-tauri/` exists.

**Step 3: Register the Tauri plugins**

Update `src-tauri/src/main.rs` to register dialog, fs, store, and persisted-scope plugins.

```rust
fn main() {
  tauri::Builder::default()
    .plugin(tauri_plugin_dialog::init())
    .plugin(tauri_plugin_fs::init())
    .plugin(tauri_plugin_store::Builder::default().build())
    .plugin(tauri_plugin_persisted_scope::init())
    .run(tauri::generate_context!())
    .expect("error while running tauri application");
}
```

**Step 4: Verify the desktop shell opens**

Run:

```bash
npm run tauri dev
```

Expected: a desktop window opens and renders `LP Solver IDE`.

**Step 5: Commit**

```bash
git add package.json package-lock.json src-tauri
git commit -m "chore: add tauri desktop shell"
```

### Task 3: Build The IDE Layout Skeleton

**Files:**
- Create: `src/app/AppShell.tsx`
- Create: `src/app/StatusBar.tsx`
- Create: `src/features/sidebar/FileSidebar.tsx`
- Create: `src/features/editor/EditorPane.tsx`
- Create: `src/features/results/ResultPane.tsx`
- Create: `src/features/panels/BottomPanel.tsx`
- Create: `src/features/layout/panelTabs.ts`
- Modify: `src/App.tsx`
- Modify: `src/styles/base.css`

**Step 1: Add layout dependencies**

Run:

```bash
npm install react-resizable-panels @radix-ui/react-tabs @radix-ui/react-scroll-area @radix-ui/react-tooltip clsx
```

Expected: packages install cleanly.

**Step 2: Write the shell components with placeholder content**

`src/App.tsx`:

```tsx
import { AppShell } from './app/AppShell';

export default function App() {
  return <AppShell />;
}
```

`src/app/AppShell.tsx` should compose:
- left sidebar
- center editor pane
- right result pane
- bottom tabbed panel
- status bar

**Step 3: Add IDE-style visual tokens**

In `src/styles/base.css`, define:

```css
:root {
  --bg: #1e1f22;
  --panel: #25262b;
  --panel-2: #2b2d31;
  --border: #3b3d45;
  --text: #d7dae0;
  --muted: #9aa0aa;
  --accent: #4c8dff;
}
```

Also add compact typography, small radius, and thin borders.

**Step 4: Verify layout rendering**

Run:

```bash
npm run dev
```

Expected: app shows a clear 4-zone IDE layout with placeholders and no console errors.

**Step 5: Commit**

```bash
git add src/app src/features src/styles/base.css src/App.tsx package.json package-lock.json
git commit -m "feat: add ide shell layout"
```

### Task 4: Add Workspace Store And UI State Slices

**Files:**
- Create: `src/stores/workspaceStore.ts`
- Create: `src/stores/layoutStore.ts`
- Create: `src/stores/runStore.ts`
- Create: `src/stores/settingsStore.ts`
- Create: `src/domain/model/types.ts`

**Step 1: Define the domain and workspace types**

```ts
export interface RecentFileEntry {
  path: string;
  name: string;
}

export type DisplayMode = 'fraction' | 'decimal';
```

Include:
- file path
- editor content
- dirty state
- current panel tab
- result
- current step
- display mode

**Step 2: Implement Zustand slices**

Each store should expose only minimal actions:
- `setEditorContent`
- `markSaved`
- `setResult`
- `setCurrentStep`
- `toggleShowAllVariables`
- `setBottomPanelTab`

**Step 3: Wire one component to the stores**

Use `workspaceStore` in `StatusBar.tsx` to show:
- current file name
- dirty marker
- current solve status

**Step 4: Verify store-driven rendering**

Run:

```bash
npm run dev
```

Expected: editing placeholder content updates status bar state without prop drilling.

**Step 5: Commit**

```bash
git add src/stores src/domain/model/types.ts src/app/StatusBar.tsx
git commit -m "feat: add workspace and ui state stores"
```

### Task 5: Integrate Monaco Editor

**Files:**
- Modify: `src/features/editor/EditorPane.tsx`
- Create: `src/features/editor/monacoSetup.ts`
- Create: `src/features/editor/lpLanguage.ts`

**Step 1: Install Monaco**

Run:

```bash
npm install @monaco-editor/react monaco-editor
```

Expected: editor packages install without peer dependency conflicts.

**Step 2: Register a minimal LP language**

In `src/features/editor/lpLanguage.ts`, register:
- keywords: `model`, `max`, `min`, `st`, `nonnegative`, `all`
- operators: `<=`, `>=`, `=`, `+`, `-`
- comments: `#` and `//`

**Step 3: Render Monaco in the center pane**

Use:

```tsx
<Editor
  theme="vs-dark"
  defaultLanguage="lpdsl"
  value={editorContent}
  onChange={(value) => setEditorContent(value ?? '')}
  options={{
    minimap: { enabled: false },
    fontSize: 13,
    lineNumbers: 'on',
    wordWrap: 'off',
    scrollBeyondLastLine: false,
  }}
/>
```

**Step 4: Verify editor behavior**

Run:

```bash
npm run dev
```

Expected: Monaco shows line numbers, syntax coloring, current-line highlight, and updates the store.

**Step 5: Commit**

```bash
git add src/features/editor package.json package-lock.json
git commit -m "feat: integrate monaco editor"
```

### Task 6: Implement Local File Operations And Recent Files

**Files:**
- Create: `src/features/files/fileManager.ts`
- Create: `src/features/files/recentFilesStore.ts`
- Modify: `src/features/sidebar/FileSidebar.tsx`
- Modify: `src/features/editor/EditorPane.tsx`
- Modify: `src/app/StatusBar.tsx`

**Step 1: Write the file service wrappers**

Implement:
- `openFile()`
- `saveFile(content, currentPath?)`
- `loadRecentFiles()`
- `rememberRecentFile(path)`

Use Tauri plugins:
- dialog
- fs
- store

**Step 2: Add open/save commands to the UI**

Add buttons or menu actions for:
- Open
- Save
- Save As
- Load Sample

**Step 3: Load and render recent files**

The sidebar should render clickable recent file entries from the persistent store.

**Step 4: Verify file round-trip**

Run:

```bash
npm run tauri dev
```

Manual check:
- open a `.lpi` file
- edit the content
- save it
- restart the app
- verify the recent files list persists

**Step 5: Commit**

```bash
git add src/features/files src/features/sidebar/FileSidebar.tsx src/features/editor/EditorPane.tsx src/app/StatusBar.tsx
git commit -m "feat: add local file operations"
```

### Task 7: Build The DSL Parser And Parser Tests

**Files:**
- Create: `src/domain/parser/parseLpDsl.ts`
- Create: `src/domain/parser/tokenizeTerm.ts`
- Create: `src/domain/parser/parseErrors.ts`
- Create: `src/domain/parser/parseLpDsl.test.ts`
- Modify: `src/domain/model/types.ts`

**Step 1: Write the failing parser tests**

```ts
import { describe, expect, it } from 'vitest';
import { parseLpDsl } from './parseLpDsl';

describe('parseLpDsl', () => {
  it('parses a valid maximization model', () => {
    const model = parseLpDsl(`
model Demo
max: 3x1 + 2x2
st:
c1: x1 + x2 <= 4
c2: 2x1 + x2 <= 5
nonnegative: all
`);

    expect(model.objectiveSense).toBe('max');
    expect(model.variableNames).toEqual(['x1', 'x2']);
    expect(model.A).toHaveLength(2);
  });

  it('reports the line number for malformed constraints', () => {
    expect(() =>
      parseLpDsl(`
max: 3x1 + 2x2
st:
c1 x1 + x2 <= 4
nonnegative: all
`),
    ).toThrowError(/line 3/i);
  });
});
```

**Step 2: Run the parser tests and confirm failure**

Run:

```bash
npm exec vitest run src/domain/parser/parseLpDsl.test.ts
```

Expected: FAIL because `parseLpDsl` does not exist yet.

**Step 3: Write the minimal parser**

Support only:
- optional `model`
- `max:` or `min:`
- `st:` block
- line-style constraints
- `nonnegative: all`

Convert terms directly into `Fraction` coefficients.

**Step 4: Run the parser tests and make them pass**

Run:

```bash
npm exec vitest run src/domain/parser/parseLpDsl.test.ts
```

Expected: PASS.

**Step 5: Commit**

```bash
git add src/domain/parser src/domain/model/types.ts
git commit -m "feat: add v1 lp dsl parser"
```

### Task 8: Implement The Matrix Normalizer And Two-Phase Solver

**Files:**
- Create: `src/domain/solver/normalizeLpModel.ts`
- Create: `src/domain/solver/simplexSolver.ts`
- Create: `src/domain/solver/solverTypes.ts`
- Create: `src/domain/solver/simplexSolver.test.ts`
- Modify: `src/domain/model/types.ts`

**Step 1: Write the failing solver tests**

```ts
import { describe, expect, it } from 'vitest';
import { parseLpDsl } from '../parser/parseLpDsl';
import { solveLp } from './simplexSolver';

describe('solveLp', () => {
  it('solves a standard maximization problem', () => {
    const model = parseLpDsl(`
max: 3x1 + 2x2
st:
c1: x1 + x2 <= 4
c2: 2x1 + x2 <= 5
nonnegative: all
`);

    const result = solveLp(model);
    expect(result.status).toBe('OPTIMAL');
    expect(result.history.length).toBeGreaterThan(0);
  });

  it('detects infeasible problems', () => {
    const model = parseLpDsl(`
max: x1
st:
c1: x1 <= 1
c2: x1 >= 3
nonnegative: all
`);

    const result = solveLp(model);
    expect(result.status).toBe('INFEASIBLE');
  });
});
```

**Step 2: Run the solver tests and confirm failure**

Run:

```bash
npm exec vitest run src/domain/solver/simplexSolver.test.ts
```

Expected: FAIL because solver files do not exist yet.

**Step 3: Implement normalization and two-phase simplex**

Requirements:
- convert inequalities into tableau form
- add slack / surplus / artificial variables
- build Phase I objective when needed
- capture `TableauSnapshot` for each pivot
- produce final variable solution map

Use `fraction.js` everywhere for row operations and comparisons.

**Step 4: Run the solver tests and make them pass**

Run:

```bash
npm exec vitest run src/domain/solver/simplexSolver.test.ts
```

Expected: PASS.

**Step 5: Commit**

```bash
git add src/domain/solver src/domain/model/types.ts
git commit -m "feat: add two-phase simplex solver"
```

### Task 9: Wire Run Flow, Problems, And Error Markers

**Files:**
- Create: `src/features/run/runCurrentModel.ts`
- Create: `src/features/panels/ProblemsPanel.tsx`
- Create: `src/features/panels/RunLogPanel.tsx`
- Modify: `src/features/editor/EditorPane.tsx`
- Modify: `src/features/panels/BottomPanel.tsx`
- Modify: `src/stores/runStore.ts`

**Step 1: Add a failing run-flow test**

Create `src/features/run/runCurrentModel.test.ts`:

```ts
import { describe, expect, it } from 'vitest';
import { runCurrentModel } from './runCurrentModel';

describe('runCurrentModel', () => {
  it('returns parse issues for invalid source', async () => {
    const result = await runCurrentModel('max: 3x1\nst:\ninvalid');
    expect(result.status).toBe('PARSE_ERROR');
  });
});
```

**Step 2: Run the run-flow test and confirm failure**

Run:

```bash
npm exec vitest run src/features/run/runCurrentModel.test.ts
```

Expected: FAIL because the run pipeline does not exist yet.

**Step 3: Implement the run pipeline**

Flow:
- clear previous markers
- parse editor content
- on parse failure: set Monaco markers + write Problems entry + write Run Log entry
- on parse success: call solver + store `SolverResult`

**Step 4: Run the run-flow test and a parser/solver regression pass**

Run:

```bash
npm exec vitest run src/features/run/runCurrentModel.test.ts src/domain/parser/parseLpDsl.test.ts src/domain/solver/simplexSolver.test.ts
```

Expected: PASS.

**Step 5: Commit**

```bash
git add src/features/run src/features/panels src/features/editor/EditorPane.tsx src/stores/runStore.ts
git commit -m "feat: add run flow and error reporting"
```

### Task 10: Build Result Summary And Variable Views

**Files:**
- Create: `src/features/results/ResultSummary.tsx`
- Create: `src/features/results/VariableTable.tsx`
- Create: `src/features/results/ConstraintStatusTable.tsx`
- Modify: `src/features/results/ResultPane.tsx`
- Modify: `src/stores/settingsStore.ts`

**Step 1: Add a failing presentation test**

Create `src/features/results/formatResultSummary.test.ts`:

```ts
import { describe, expect, it } from 'vitest';
import { formatObjectiveValue } from './formatResultSummary';

describe('formatObjectiveValue', () => {
  it('formats fractions in fraction mode', () => {
    expect(formatObjectiveValue('5/2', 'fraction')).toBe('5/2');
  });
});
```

**Step 2: Run the presentation test and confirm failure**

Run:

```bash
npm exec vitest run src/features/results/formatResultSummary.test.ts
```

Expected: FAIL because the formatter does not exist yet.

**Step 3: Implement result summary and display-mode formatting**

UI requirements:
- summary cards for status and objective value
- variable table defaulting to non-zero variables
- toggle to show all variables
- constraint status list
- fraction / decimal formatting mode

**Step 4: Run the presentation test and a manual UI check**

Run:

```bash
npm exec vitest run src/features/results/formatResultSummary.test.ts
npm run tauri dev
```

Expected: test passes and the result pane updates after solving a sample model.

**Step 5: Commit**

```bash
git add src/features/results src/stores/settingsStore.ts
git commit -m "feat: add result summary views"
```

### Task 11: Build History, Tableau, And Step Navigation

**Files:**
- Create: `src/features/history/HistoryTimeline.tsx`
- Create: `src/features/history/TableauView.tsx`
- Create: `src/features/history/StepInspector.tsx`
- Modify: `src/features/panels/BottomPanel.tsx`
- Modify: `src/stores/runStore.ts`

**Step 1: Add the failing history-navigation test**

Create `src/features/history/historyNavigation.test.ts`:

```ts
import { describe, expect, it } from 'vitest';
import { clampStepIndex } from './historyNavigation';

describe('clampStepIndex', () => {
  it('keeps step index inside history bounds', () => {
    expect(clampStepIndex(10, 3)).toBe(3);
  });
});
```

**Step 2: Run the history test and confirm failure**

Run:

```bash
npm exec vitest run src/features/history/historyNavigation.test.ts
```

Expected: FAIL because the helper does not exist yet.

**Step 3: Implement step navigation and tableau views**

Requirements:
- next / previous step
- step list on the left of the history panel
- current snapshot description
- tableau table with pivot row/column highlight
- basis information for the selected step

**Step 4: Run the history test and manually verify step replay**

Run:

```bash
npm exec vitest run src/features/history/historyNavigation.test.ts
npm run tauri dev
```

Expected: the history panel lets you switch steps and the tableau updates correctly.

**Step 5: Commit**

```bash
git add src/features/history src/features/panels/BottomPanel.tsx src/stores/runStore.ts
git commit -m "feat: add tableau history viewer"
```

### Task 12: Final Hardening, Samples, And Windows Packaging

**Files:**
- Create: `samples/production-plan.lpi`
- Create: `samples/mix-problem.lpi`
- Create: `README.md`
- Modify: `package.json`
- Modify: `src/features/sidebar/FileSidebar.tsx`

**Step 1: Add sample models and sidebar actions**

Include at least:
- feasible maximization sample
- infeasible sample
- sample requiring Phase I

**Step 2: Add QA scripts**

Update `package.json` with:

```json
{
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "test": "vitest run",
    "tauri:dev": "tauri dev",
    "tauri:build": "tauri build"
  }
}
```

**Step 3: Run the full verification pass**

Run:

```bash
npm run test
npm run build
npm run tauri build
```

Expected:
- all Vitest tests pass
- frontend build succeeds
- Tauri build produces a Windows desktop bundle

**Step 4: Document local usage**

In `README.md`, document:
- prerequisites
- how to run dev mode
- how to package
- supported DSL syntax
- current V1 limitations

**Step 5: Commit**

```bash
git add samples README.md package.json src/features/sidebar/FileSidebar.tsx
git commit -m "chore: finalize v1 deliverable"
```

## Notes

- The current workspace did not start as a git repository, so Task 1 intentionally initializes it before the first implementation commit.
- Keep `Fraction` instances in runtime memory only. Do not serialize them into persisted stores.
- If the tableau history becomes visibly slow in manual testing, the first optimization should be history virtualization in the UI, not a solver rewrite.
