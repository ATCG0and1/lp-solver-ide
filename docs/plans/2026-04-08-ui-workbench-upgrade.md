# LP Solver IDE UI Workbench Upgrade Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Rebuild the current Tauri + React LP Solver IDE into a unified, premium desktop workbench with a stronger shell hierarchy, a disciplined token system, a more authoritative editor chrome, and higher-quality welcome/result/diagnostic surfaces.

**Architecture:** Keep the existing state stores, lazy-loading strategy, Monaco integration, and panel topology. Upgrade the product by first restructuring theme and UI primitives, then re-skinning shell chrome, then reworking feature surfaces module-by-module on top of the new primitives.

**Tech Stack:** React 19, Vite 8, Tailwind CSS v4, Monaco Editor, Framer Motion, Radix UI, Zustand, Vitest.

---

## Execution status (2026-04-09)

- [x] Existing foundation already landed in `8c8875b` (`feat: rebuild workbench shell and welcome launchpad`).
- [x] Editor / result / dock surface upgrade landed in `d897a03` (`feat: upgrade editor results and dock surfaces`).
- [x] Workbench icon registry and panel polish landed in `9e7e8c2` (`feat: unify workbench icons and panel polish`).
- [x] Build compatibility follow-up landed in `8c2fa09` (`fix: resolve build compatibility regressions`).
- [x] Final verification completed on 2026-04-09:
  - `npm test` → 42 passed files / 126 passed tests
  - `npm run build` → success

### Notes from continuation handoff

- Continued only inside `.worktrees/ui-workbench-upgrade` on `feat/ui-workbench-upgrade`.
- Preserved lazy loading for Monaco, `ResultPane`, and `BottomPanel`.
- Did not modify solver / parser / file IO core logic.
- Added a local `WorkbenchIcon` registry so editor/result/dock chrome no longer imports Lucide icons ad hoc.
- Normalized dock/result empty, active, focus, and loading states without reworking the already-landed welcome/shell structure.

## Guardrails

- Work only in `.worktrees/ui-workbench-upgrade` on branch `feat/ui-workbench-upgrade`.
- Do not modify solver logic, parser logic, or persistence behavior unless required by the new UI structure.
- Do not add hard-coded hex colors inside TSX files.
- Do not add new icon libraries directly into feature components. Centralize icon usage through a local icon wrapper.
- Preserve lazy loading of Monaco, ResultPane, and BottomPanel.
- Every phase ends with tests + build + git commit.

## Phase order

1. Theme and UI foundation
2. Shell chrome and panel hierarchy
3. Welcome launchpad and empty states
4. Editor chrome and document tabs
5. Result pane and diagnostic dock
6. Final polish, validation, and release hygiene

---

### Task 1: Theme/token foundation

**Files:**
- Modify: `src/app/themeCatalog.ts`
- Modify: `src/stores/themeEngine.ts`
- Modify: `src/styles/base.css`
- Test: `src/app/themeCatalog.test.ts`
- Test: `src/stores/themeEngine.test.ts`

**Step 1: Write the failing tests**
- Add expectations for a layered token contract: surface hierarchy, stroke scale, effect tokens, motion tokens, typography tokens.
- Add expectations that Monaco theme colors are still derivable from the app theme registry.

**Step 2: Run test to verify it fails**
- Run: `npm test -- src/app/themeCatalog.test.ts src/stores/themeEngine.test.ts`
- Expected: FAIL because the new token fields do not exist yet.

**Step 3: Write minimal implementation**
- Refactor `themeCatalog.ts` so each theme definition exposes:
  - neutral / accent / status primitives
  - semantic surfaces (`app`, `canvas`, `editor`, `panel`, `panelElevated`, `panelMuted`)
  - stroke scale (`subtle`, `default`, `strong`, `focus`)
  - typography (`ui`, `display`, `mono`, size aliases)
  - motion/effect tokens (`fast`, `normal`, `emphasis`, `noiseOpacity`, `panelGlow`)
- Keep theme ids and localStorage compatibility unchanged.
- Update `themeEngine.ts` to generate all CSS variables from the expanded token shape.
- Keep Monaco theme generation synchronized with the same semantic tokens.

**Step 4: Run tests to verify they pass**
- Run: `npm test -- src/app/themeCatalog.test.ts src/stores/themeEngine.test.ts`
- Expected: PASS.

**Step 5: Commit**
- `git add src/app/themeCatalog.ts src/stores/themeEngine.ts src/app/themeCatalog.test.ts src/stores/themeEngine.test.ts`
- `git commit -m "feat: rebuild theme token hierarchy"`

---

### Task 2: Shell chrome and shared UI primitives

**Files:**
- Modify: `src/app/AppShell.tsx`
- Modify: `src/app/MenuBar.tsx`
- Modify: `src/app/StatusBar.tsx`
- Modify: `src/styles/base.css`
- Test: `src/features/editor/EditorPane.test.tsx`
- Test: `src/features/welcome/WelcomePage.test.tsx`

**Step 1: Write the failing tests**
- Add assertions for:
  - global shell effect layers in `AppShell`
  - stronger semantic chrome containers
  - status bar cluster semantics
  - no regressions in editor/welcome shell class names

**Step 2: Run test to verify it fails**
- Run: `npm test -- src/features/editor/EditorPane.test.tsx src/features/welcome/WelcomePage.test.tsx`
- Expected: FAIL because the new shell structure and chrome hooks are not present.

**Step 3: Write minimal implementation**
- Add global theme scene layers to `AppShell`.
- Introduce clearer workspace stage wrappers so editor, result pane, and bottom dock sit inside a coherent shell.
- Rebuild menu bar proportions, trigger spacing, title treatment, and dropdown styling using the new token hierarchy.
- Rebuild the status bar into left/right clusters with selective emphasis only on meaningful states.
- Normalize shared primitives in `base.css`: panel headers, buttons, badges, segmented controls, scrollbars, resize handles, focus rings.

**Step 4: Run tests to verify they pass**
- Run: `npm test -- src/features/editor/EditorPane.test.tsx src/features/welcome/WelcomePage.test.tsx`
- Expected: PASS.

**Step 5: Commit**
- `git add src/app/AppShell.tsx src/app/MenuBar.tsx src/app/StatusBar.tsx src/styles/base.css src/features/editor/EditorPane.test.tsx src/features/welcome/WelcomePage.test.tsx`
- `git commit -m "feat: upgrade shell chrome and shared primitives"`

---

### Task 3: Welcome launchpad and shared empty states

**Files:**
- Modify: `src/features/welcome/WelcomePage.tsx`
- Modify: `src/features/welcome/welcomeContent.ts`
- Modify: `src/features/shared/PanelEmptyState.tsx`
- Modify: `src/styles/base.css`
- Test: `src/features/welcome/WelcomePage.test.tsx`

**Step 1: Write the failing test**
- Add assertions for:
  - launchpad hero groups
  - guided workflow sections
  - stronger theme gallery metadata
  - empty states exposing next-step copy and semantic action framing

**Step 2: Run test to verify it fails**
- Run: `npm test -- src/features/welcome/WelcomePage.test.tsx`
- Expected: FAIL.

**Step 3: Write minimal implementation**
- Restructure welcome page into:
  - hero / thesis / primary actions
  - workbench launcher surface
  - learning path surface
  - theme gallery surface
- Rebalance typography, spacing, and card hierarchy.
- Upgrade empty states so they look like intentional states rather than recycled placeholders.

**Step 4: Run test to verify it passes**
- Run: `npm test -- src/features/welcome/WelcomePage.test.tsx`
- Expected: PASS.

**Step 5: Commit**
- `git add src/features/welcome/WelcomePage.tsx src/features/welcome/welcomeContent.ts src/features/shared/PanelEmptyState.tsx src/styles/base.css src/features/welcome/WelcomePage.test.tsx`
- `git commit -m "feat: redesign welcome launchpad and empty states"`

---

### Task 4: Editor chrome and document tabs

**Files:**
- Modify: `src/features/editor/EditorPane.tsx`
- Modify: `src/features/editor/MonacoEditorSurface.tsx`
- Modify: `src/styles/base.css`
- Test: `src/features/editor/EditorPane.test.tsx`

**Step 1: Write the failing test**
- Add assertions for:
  - stronger document/reference tab semantics
  - editor action cluster hooks
  - richer loading placeholder shell

**Step 2: Run test to verify it fails**
- Run: `npm test -- src/features/editor/EditorPane.test.tsx`
- Expected: FAIL.

**Step 3: Write minimal implementation**
- Refine tab strip structure: tab scroller, action cluster, stronger active state, consistent close affordance.
- Improve file/document identity styling.
- Tune Monaco surface options only where necessary for visual fit with the new shell.
- Replace plain text loading placeholder with a structured editor skeleton state.

**Step 4: Run test to verify it passes**
- Run: `npm test -- src/features/editor/EditorPane.test.tsx`
- Expected: PASS.

**Step 5: Commit**
- `git add src/features/editor/EditorPane.tsx src/features/editor/MonacoEditorSurface.tsx src/styles/base.css src/features/editor/EditorPane.test.tsx`
- `git commit -m "feat: upgrade editor chrome and tabs"`

---

### Task 5: Result pane and bottom diagnostic dock

**Files:**
- Modify: `src/features/results/ResultPane.tsx`
- Modify: `src/features/results/ResultSummary.tsx`
- Modify: `src/features/results/SolveInfoPanel.tsx`
- Modify: `src/features/results/VariableTable.tsx`
- Modify: `src/features/results/ConstraintStatusTable.tsx`
- Modify: `src/features/results/MetricGlyph.tsx`
- Modify: `src/features/panels/BottomPanel.tsx`
- Modify: `src/features/panels/ProblemsPanel.tsx`
- Modify: `src/features/panels/RunLogPanel.tsx`
- Modify: `src/features/history/SimplexWorkbench.tsx`
- Modify: `src/features/history/HistoryTimeline.tsx`
- Modify: `src/features/history/StepInspector.tsx`
- Modify: `src/features/history/TableauView.tsx`
- Modify: `src/styles/base.css`

**Step 1: Write the failing tests**
- Add or update render tests to assert:
  - stronger result summary hierarchy
  - structured diagnostic dock tabs
  - no loss of semantic headings and control affordances

**Step 2: Run test to verify it fails**
- Run: `npm test`
- Expected: FAIL in the touched UI tests.

**Step 3: Write minimal implementation**
- Turn the result pane into a true inspector: stronger summary band, clearer section dividers, denser but more legible tables.
- Normalize domain glyphs and table affordances.
- Turn the bottom panel into a diagnostic dock with stronger tab states and better console/problem styling.
- Restyle simplex workbench so it visually belongs to the same workbench family.

**Step 4: Run test to verify it passes**
- Run: `npm test`
- Expected: PASS.

**Step 5: Commit**
- `git add src/features/results src/features/panels src/features/history src/styles/base.css`
- `git commit -m "feat: redesign results and diagnostic dock"`

---

### Task 6: Validation, docs, and release hygiene

**Files:**
- Create: `agent.md`
- Modify: `README.md` (only if UI usage or screenshots need updating)
- Modify: `docs/plans/2026-04-08-ui-workbench-upgrade.md` (mark execution notes if needed)

**Step 1: Verification pass**
- Run: `npm test`
- Run: `npm run build`
- If needed: smoke-run Vite and capture final screenshots.

**Step 2: Release hygiene**
- Ensure `git status` is clean except intended changes.
- Add `agent.md` with project-specific engineering rules for future autonomous sessions.
- Update plan doc with completed phases if useful.

**Step 3: Final commit**
- `git add agent.md README.md docs/plans/2026-04-08-ui-workbench-upgrade.md`
- `git commit -m "docs: add ui upgrade execution rules"`

**Step 4: Push branch**
- `git push -u origin feat/ui-workbench-upgrade`

---

## Completion checklist

- [x] Theme tokens layered and Monaco-synced
- [x] Shell chrome visually unified
- [x] Welcome page upgraded to launchpad quality
- [x] Editor tabs and action chrome upgraded
- [x] Result pane and bottom dock redesigned
- [x] Empty states and icons normalized
- [x] Tests passing
- [x] Build passing
- [ ] Branch pushed
- [x] `agent.md` added
