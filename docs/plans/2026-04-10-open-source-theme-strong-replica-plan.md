# Open Source Theme Strong Replica Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** 在不改布局、字体、信息架构与核心逻辑的前提下，把现有 5 个主题改造成强复刻的开源编辑器主题，并让 UI token、CSS variable、Monaco 配色保持统一。

**Architecture:** 保留现有主题切换链路（`themeCatalog -> ThemeProvider -> CSS variables -> Monaco theme`），不新增大依赖、不改页面结构。为满足“强复刻”要求，允许在 `themeCatalog.ts` 内扩充少量语法高亮专用 token（仅供 Monaco 使用），避免把 UI accent 和 syntax keyword 强绑在一起。同步删除 `AppShell` 中的背景特效挂载，让主题观感只由 token 决定。

**Tech Stack:** React 19, Vite, Tailwind CSS v4, Monaco Editor, Vitest, Tauri

---

## Fixed mapping (approved)

Keep internal ids and storage keys unchanged; rename only the visible labels and theme descriptions:

- `crimson-matrix` -> `Gruvbox Material Dark Hard`
- `aether-aurora` -> `Catppuccin Latte`
- `zed-midnight` -> `Tokyo Night`
- `vercel-geist` -> `GitHub Light`
- `rose-pine` -> `Rosé Pine Moon`

## Guardrails

- Do not change any layout, grid, panel split, spacing system, radius system, font stack, or copy structure.
- Do not hardcode colors in TSX.
- Theme work must stay in `src/app/themeCatalog.ts`, CSS custom properties, and Monaco theme mapping.
- Do not touch solver / parser / file I/O logic.
- Remove ambient background effect components instead of retheming them.
- Keep commits reviewable and phase them by concern.

## Reference targets

Use official palettes as the primary source of truth when filling tokens:

- Tokyo Night: `#1a1b26 #1f2335 #24283b #7aa2f7 #bb9af7 #9ece6a #e0af68 #c0caf5 #565f89`
- GitHub Light: `#ffffff #f6f8fa #d0d7de #24292f #57606a #0969da #1a7f37 #9a6700 #cf222e`
- Catppuccin Latte: `#eff1f5 #e6e9ef #ccd0da #4c4f69 #6c6f85 #1e66f5 #40a02b #df8e1d #d20f39`
- Rosé Pine Moon: `#232136 #2a273f #393552 #6e6a86 #c4a7e7 #ea9a97 #3e8fb0 #9ccfd8 #e0def4`
- Gruvbox Material Dark Hard: `#1d2021 #282828 #32302f #504945 #d4be98 #7daea3 #89b482 #d8a657 #ea6962`

Preview swatches should use `[appBg, panelBg, accent]` so the welcome-page theme list reflects the actual theme identity.

---

### Task 1: Freeze the renamed registry and token invariants with failing tests

**Files:**
- Modify: `src/app/themeCatalog.test.ts`
- Modify: `src/features/welcome/WelcomePage.test.tsx`
- Modify: `src/stores/themeEngine.test.ts`

**Step 1: Write the failing tests**

Add assertions for the approved visible labels and for new syntax-token serialization support.

```ts
expect(APP_THEMES.map((theme) => theme.label)).toEqual([
  'Gruvbox Material Dark Hard',
  'Catppuccin Latte',
  'Tokyo Night',
  'GitHub Light',
  'Rosé Pine Moon',
]);

expect(APP_THEMES.every((theme) => theme.previewSwatches[0] === theme.tokens.appBg)).toBe(true);
expect(APP_THEMES.every((theme) => theme.previewSwatches[1] === theme.tokens.panelBg)).toBe(true);
expect(APP_THEMES.every((theme) => theme.previewSwatches[2] === theme.tokens.accent)).toBe(true);
```

In `themeEngine.test.ts`, add one assertion for any new syntax token key you introduce, for example:

```ts
expect(vars['--syntax-keyword']).toBe(APP_THEMES[0].tokens.syntaxKeyword);
```

In `WelcomePage.test.tsx`, keep the existing loop over `APP_THEMES`, but add an explicit assertion that the old `God Tier:` labels no longer appear.

**Step 2: Run tests to verify they fail**

Run:
```bash
npx vitest run src/app/themeCatalog.test.ts src/features/welcome/WelcomePage.test.tsx src/stores/themeEngine.test.ts
```

Expected: FAIL because old theme labels and current token schema do not match the new contract.

**Step 3: Commit after implementation lands**

```bash
git add src/app/themeCatalog.test.ts src/features/welcome/WelcomePage.test.tsx src/stores/themeEngine.test.ts
# commit only after the corresponding implementation task passes
```

---

### Task 2: Expand the theme schema just enough to support strong Monaco replication

**Files:**
- Modify: `src/app/themeCatalog.ts`
- Modify: `src/stores/themeEngine.test.ts`

**Step 1: Add syntax-specific semantic tokens**

Extend `SemanticTokens` with Monaco-facing keys only. Keep names explicit and token-driven:

```ts
syntaxKeyword: string;
syntaxNumber: string;
syntaxType: string;
syntaxIdentifier: string;
syntaxComment: string;
syntaxOperator: string;
```

Do **not** add these colors in TSX. Let `themeEngine.ts` continue to derive CSS variables generically.

**Step 2: Route Monaco rules through the new syntax tokens**

Update `createThemeDefinition()` so Monaco rules no longer depend on UI accent/text colors where that would block strong replication.

```ts
{
  token: 'comment',
  foreground: toMonacoTokenForeground(tokens.syntaxComment),
  fontStyle: 'italic',
},
{
  token: 'keyword',
  foreground: toMonacoTokenForeground(tokens.syntaxKeyword),
},
{
  token: 'number',
  foreground: toMonacoTokenForeground(tokens.syntaxNumber),
},
{
  token: 'type.identifier',
  foreground: toMonacoTokenForeground(tokens.syntaxType),
},
{
  token: 'identifier',
  foreground: toMonacoTokenForeground(tokens.syntaxIdentifier),
},
{
  token: 'operator',
  foreground: toMonacoTokenForeground(tokens.syntaxOperator),
},
```

**Step 3: Keep Monaco chrome mapped from UI tokens**

Keep `editor.background`, selection, line highlight, suggest widget, hover widget, gutter, scrollbar, status contrast, and border colors mapped from existing UI tokens. This preserves the one-registry architecture while decoupling syntax colors from UI accent.

**Step 4: Run focused tests**

Run:
```bash
npx vitest run src/app/themeCatalog.test.ts src/stores/themeEngine.test.ts
```

Expected: PASS once the schema and CSS variable serialization are updated.

**Step 5: Commit**

```bash
git add src/app/themeCatalog.ts src/stores/themeEngine.test.ts src/app/themeCatalog.test.ts
git commit -m "refactor(theme): add syntax tokens for strong monaco replication"
```

---

### Task 3: Rebuild `zed-midnight` as Tokyo Night and `rose-pine` as Rosé Pine Moon

**Files:**
- Modify: `src/app/themeCatalog.ts`
- Test: `src/app/themeCatalog.test.ts`

**Step 1: Rewrite visible metadata**

Update these entries only:

- `zed-midnight.label = 'Tokyo Night'`
- `rose-pine.label = 'Rosé Pine Moon'`
- rewrite `description`
- set `previewSwatches` to `[tokens.appBg, tokens.panelBg, tokens.accent]`

**Step 2: Fill Tokyo Night UI tokens from the official palette**

Target relationships:

- `appBg`: `#1a1b26`
- `editorBg`: `#1a1b26`
- `panelBg`: `#1f2335`
- `panelBg2`: `#24283b`
- `panelBorderStrong`: color mixed from `#565f89`
- `textMain`: `#c0caf5`
- `textMuted`: `#7a84a8` or equivalent palette-muted value
- `accent`: `#7aa2f7`
- `run/success`: `#9ece6a`
- `warning`: `#e0af68`
- `danger`: `#f7768e` or nearest official red
- `selection`: blue-violet translucent selection matching Tokyo Night editor behavior

Set Monaco syntax tokens close to Tokyo Night’s code theme:

```ts
syntaxKeyword: '#bb9af7',
syntaxNumber: '#ff9e64',
syntaxType: '#2ac3de',
syntaxIdentifier: '#c0caf5',
syntaxComment: '#565f89',
syntaxOperator: '#89ddff',
```

**Step 3: Fill Rosé Pine Moon UI tokens from the official palette**

Target relationships:

- `appBg`: `#232136`
- `panelBg`: `#2a273f`
- `panelBg2`: `#393552`
- `textMain`: `#e0def4`
- `textMuted`: `#908caa`
- `accent`: `#c4a7e7`
- `run/success`: `#9ccfd8`
- `warning`: `#f6c177`
- `danger`: `#ea9a97`

Set Monaco syntax tokens close to Rosé Pine Moon:

```ts
syntaxKeyword: '#c4a7e7',
syntaxNumber: '#f6c177',
syntaxType: '#9ccfd8',
syntaxIdentifier: '#e0def4',
syntaxComment: '#6e6a86',
syntaxOperator: '#ea9a97',
```

**Step 4: Run focused tests**

Run:
```bash
npx vitest run src/app/themeCatalog.test.ts src/features/welcome/WelcomePage.test.tsx
```

Expected: PASS for renamed labels and preview swatches.

**Step 5: Commit**

```bash
git add src/app/themeCatalog.ts src/app/themeCatalog.test.ts src/features/welcome/WelcomePage.test.tsx
git commit -m "feat(theme): replicate tokyo night and rose pine moon palettes"
```

---

### Task 4: Rebuild `vercel-geist` as GitHub Light and `aether-aurora` as Catppuccin Latte

**Files:**
- Modify: `src/app/themeCatalog.ts`
- Test: `src/app/themeCatalog.test.ts`

**Step 1: Rewrite visible metadata**

Update these entries only:

- `vercel-geist.label = 'GitHub Light'`
- `aether-aurora.label = 'Catppuccin Latte'`
- replace the current “glass / ethereal” descriptions with source-accurate descriptions
- set `previewSwatches` from live tokens

**Step 2: Remove the washed-out translucency from Catppuccin Latte**

Do **not** keep the current semi-transparent white surfaces. Replace with opaque Latte surfaces:

- `appBg`: `#eff1f5`
- `panelBg`: `#e6e9ef`
- `panelBg2`: `#ccd0da`
- `textMain`: `#4c4f69`
- `textMuted`: `#6c6f85`
- `accent`: `#1e66f5`
- `run/success`: `#40a02b`
- `warning`: `#df8e1d`
- `danger`: `#d20f39`

Monaco syntax tokens:

```ts
syntaxKeyword: '#8839ef',
syntaxNumber: '#fe640b',
syntaxType: '#179299',
syntaxIdentifier: '#4c4f69',
syntaxComment: '#9ca0b0',
syntaxOperator: '#1e66f5',
```

**Step 3: Push GitHub Light toward Primer, not Vercel marketing white**

Use Primer-like neutrals and borders:

- `appBg`: `#ffffff`
- `panelBg`: `#f6f8fa`
- `panelBg2`: `#eef2f6` or nearest neutral step
- `panelBorder`: `#d0d7de`
- `textMain`: `#24292f`
- `textMuted`: `#57606a`
- `accent`: `#0969da`
- `run/success`: `#1a7f37`
- `warning`: `#9a6700`
- `danger`: `#cf222e`

Monaco syntax tokens:

```ts
syntaxKeyword: '#cf222e',
syntaxNumber: '#0550ae',
syntaxType: '#953800',
syntaxIdentifier: '#24292f',
syntaxComment: '#6e7781',
syntaxOperator: '#0550ae',
```

**Step 4: Run focused tests**

Run:
```bash
npx vitest run src/app/themeCatalog.test.ts src/features/welcome/WelcomePage.test.tsx
```

Expected: PASS.

**Step 5: Commit**

```bash
git add src/app/themeCatalog.ts src/app/themeCatalog.test.ts src/features/welcome/WelcomePage.test.tsx
git commit -m "feat(theme): replicate github light and catppuccin latte palettes"
```

---

### Task 5: Rebuild `crimson-matrix` as Gruvbox Material Dark Hard

**Files:**
- Modify: `src/app/themeCatalog.ts`
- Test: `src/app/themeCatalog.test.ts`

**Step 1: Rename and replace the current red-black novelty palette**

Update metadata:

- `crimson-matrix.label = 'Gruvbox Material Dark Hard'`
- remove “Deep hacker aesthetics” wording
- `previewSwatches = [tokens.appBg, tokens.panelBg, tokens.accent]`

**Step 2: Fill UI tokens using Gruvbox Material Dark Hard relationships**

Use a warm, earthy dark palette instead of pure red/black:

- `appBg`: `#1d2021`
- `panelBg`: `#282828`
- `panelBg2`: `#32302f`
- `panelBorderStrong`: derived from `#504945`
- `textMain`: `#d4be98`
- `textMuted`: `#928374` or nearest official muted neutral
- `accent`: `#7daea3`
- `run/success`: `#89b482`
- `warning`: `#d8a657`
- `danger`: `#ea6962`

Monaco syntax tokens:

```ts
syntaxKeyword: '#ea6962',
syntaxNumber: '#d8a657',
syntaxType: '#7daea3',
syntaxIdentifier: '#d4be98',
syntaxComment: '#7c6f64',
syntaxOperator: '#a9b665',
```

**Step 3: Keep the dark theme stable**

Avoid returning to absolute black or oversaturated red overlays. Borders, hover, selection, and tooltip layers should be warm-neutral, not neon.

**Step 4: Run focused tests**

Run:
```bash
npx vitest run src/app/themeCatalog.test.ts src/features/welcome/WelcomePage.test.tsx
```

Expected: PASS.

**Step 5: Commit**

```bash
git add src/app/themeCatalog.ts src/app/themeCatalog.test.ts src/features/welcome/WelcomePage.test.tsx
git commit -m "feat(theme): replicate gruvbox material dark hard palette"
```

---

### Task 6: Remove ambient background effects from the shell

**Files:**
- Modify: `src/app/AppShell.tsx`
- Delete: `src/features/themes/CrimsonMatrix.tsx`
- Delete: `src/features/themes/EtherealSnow.tsx`

**Step 1: Remove theme-effect imports and mounts**

Delete:

```tsx
import { CrimsonMatrix } from '../features/themes/CrimsonMatrix';
import { EtherealSnow } from '../features/themes/EtherealSnow';
```

Delete the render branches:

```tsx
{themeId === 'crimson-matrix' && <CrimsonMatrix />}
{themeId === 'aether-aurora' && <EtherealSnow />}
```

**Step 2: Delete the now-unused theme effect component files**

Expected repository state after cleanup:

```bash
rg -n "CrimsonMatrix|EtherealSnow" src
```

Expected: no results.

**Step 3: Run tests**

Run:
```bash
npm test
```

Expected: PASS; no component import errors.

**Step 4: Commit**

```bash
git add src/app/AppShell.tsx
git rm src/features/themes/CrimsonMatrix.tsx src/features/themes/EtherealSnow.tsx
git commit -m "refactor(theme): remove ambient background effect components"
```

---

### Task 7: Fix CSS token consumers so the replicated palettes actually show up correctly

**Files:**
- Modify: `src/styles/base.css`

**Step 1: Fix the broken camelCase token usage**

Replace the invalid CSS variable reference:

```css
background: color-mix(in srgb, var(--overlaySoft) 90%, transparent);
```

with:

```css
background: color-mix(in srgb, var(--overlay-soft) 90%, transparent);
```

**Step 2: Audit only the theme-sensitive consumers**

Use `rg` to inspect the following selectors and adjust only if the new palettes reveal contrast issues:

- `.welcome-vscode-link:hover`
- `.welcome-vscode-theme-link[data-active='true']`
- `.menu-content`
- `.panel-frame-editor`
- `.result` / table header / stripe sections
- `.status-bar`

Rule: adjust consumers with token usage only; do not change spacing, layout, font, or component structure.

**Step 3: Verify the bad token name is gone**

Run:
```bash
rg -n "overlaySoft" src/styles/base.css
```

Expected: no results.

**Step 4: Commit**

```bash
git add src/styles/base.css
git commit -m "fix(theme): align css token consumers with replicated palettes"
```

---

### Task 8: Final verification, review, and handoff

**Files:**
- No new source files expected
- Verify all modified files from Tasks 1-7

**Step 1: Run the full test suite**

Run:
```bash
npm test
```

Expected: PASS.

**Step 2: Run production build**

Run:
```bash
npm run build
```

Expected: PASS with Vite bundle output and no type errors.

**Step 3: Sanity-scan the diff**

Run:
```bash
git status --short
git diff --stat
```

Expected: only theme catalog/tests/CSS/AppShell/theme component deletions; no solver/parser/file I/O files touched.

**Step 4: Optional UI spot-check (recommended before final commit/push)**

Run:
```bash
npm run dev
```

Manual check list:
- Welcome page theme names show the new source names.
- Dark themes have clear editor/panel/status separation.
- Light themes are no longer washed out.
- Monaco syntax colors match each source theme family.
- Result pane, bottom panel, tables, and status bar remain readable in all 5 themes.

**Step 5: Final commit if all earlier commits were squashed locally**

```bash
git add src/app/themeCatalog.ts src/app/themeCatalog.test.ts src/features/welcome/WelcomePage.test.tsx src/stores/themeEngine.test.ts src/styles/base.css src/app/AppShell.tsx
git commit -m "feat(theme): strong-replica open source editor palettes"
```

