# VS Code-Style Shell Chrome Test Quality Design

**Goal:** 仅调整测试断言，改用可访问性查询以降低结构性变动带来的脆弱性，并保持既有 UI 行为验证。

**Scope:**
- 仅修改测试文件：`src/app/ActivityBar.test.tsx`、`e2e/ide-chrome.spec.ts`。
- ActivityBar 单测：精确匹配 Explorer 的可访问性标签，并断言同元素激活态属性。
- E2E：Explorer/Structure/Search 按钮与 EXPLORER/STRUCTURE 标题采用精确可访问性匹配；主题选择按钮采用正则匹配 `/Palette:/`；移除 status 硬数量断言。

**Non-goals:**
- 不修改生产代码/组件结构。
- 不新增 data-testid 或额外属性。
- 不改变除指定断言之外的测试逻辑。

---

## Selector Strategy

- **ActivityBar 单测**：通过 `aria-label="Explorer"` 精确定位，并在同一元素上断言激活态（优先 `data-active="true"`，若实际属性为 `aria-current` / `data-state` 等，则以真实属性为准）。
- **E2E（Activity Bar / Sidebar / Theme Selector）**：
  - Explorer/Structure/Search：`getByRole('button', { name: 'Explorer', exact: true })` 等精确匹配。
  - EXPLORER/STRUCTURE：`getByRole('heading', { name: 'EXPLORER', exact: true })` 等精确匹配。
  - Theme Selector：`getByRole('button', { name: /Palette:/ })`。
- **Status Bar**：保留 `.status-bar` 可见性；移除 `.status-segment`/`.status-item` 硬计数，改为至少一个 `.status-item` 可见。

---

## Error Handling

- 无新增错误处理；变更仅限断言方式。

---

## Testing Plan

- 运行 `npm run test`（vitest run）以验证断言仍按预期失败（组件缺失导致的失败），并确认失败信息符合预期。
