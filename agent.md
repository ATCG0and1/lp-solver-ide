# agent.md

## Mission
Deliver the LP Solver IDE as a premium desktop workbench without disturbing solver correctness, panel topology, or repository hygiene.

## Operating rules
1. Never work on `main` directly. Use an isolated worktree branch.
2. Before each non-trivial UI change, add or update a failing test when the behavior is renderable or structurally testable.
3. No hard-coded colors, shadows, or radii in TSX. Theme-driven values only.
4. Inline styles are allowed only for runtime values that cannot be expressed as stable classes or tokens (for example preview swatches).
5. Keep Monaco, ResultPane, and BottomPanel lazy loading intact unless a test proves otherwise.
6. Do not touch parser / solver / file IO logic for visual-only work.
7. Commit by phase. Each commit must leave the branch in a test-passing state.
8. After every phase run:
   - `npm test`
   - targeted visual smoke check if the phase is UI-heavy
9. Before finalizing run:
   - `npm test`
   - `npm run build`
10. Keep the worktree clean. Delete temporary screenshots, logs, and scratch files before commit.

## UI rules
- Dark-first, low-saturation, high-order desktop IDE tone.
- One accent per theme. Accent is for focus, run state, and active selection only.
- Typography hierarchy must come from scale and weight before color.
- Chrome density is compact; welcome and empty states get more breathing room.
- Tables, numbers, timings, and counts always use tabular numeric treatment.
- Status colors are semantic, not decorative.
- Hover states only on interactive elements; passive status text should not pretend to be clickable.

## CSS structure rules
- `src/styles/base.css` owns reset, tokens, shell primitives, shared components, and third-party overrides.
- Feature components own structure and state classes, not ad hoc theme math.
- Prefer extending existing semantic class families over introducing one-off names.

## Icon rules
- Centralize chrome icon usage through a local wrapper or registry.
- Use `src/features/shared/WorkbenchIcon.tsx` as the single entry for workbench chrome icons.
- Keep domain metric glyphs on a consistent 16px grid.
- Maintain consistent stroke weight and icon sizing bands.

## Git rules
- Keep commits focused and reviewable.
- Push branch after the implementation is stable.
- Never rewrite unrelated files just because they are nearby.
