import { expect, test, type Page } from '@playwright/test';

async function waitForEditor(page: Page) {
  await expect
    .poll(
      async () =>
        page.evaluate(() => {
          const runtimeWindow = window as typeof window & {
            __LP_EDITOR__?: unknown;
          };

          return Boolean(runtimeWindow.__LP_EDITOR__);
        }),
      { timeout: 10000 },
    )
    .toBe(true);
}

test('quantum-prism theme still allows clicking insert complete example', async ({ page }) => {
  await page.addInitScript(() => {
    window.localStorage.setItem('lp-solver-ide.theme', 'quantum-prism');
  });

  await page.goto('/', { waitUntil: 'domcontentloaded' });

  await page
    .getByRole('button', { name: '注入测试案例 (生产计划)', exact: true })
    .click({ timeout: 4000 });

  await waitForEditor(page);
  await expect(page.getByRole('tab', { name: 'production-plan.lpi', exact: true })).toBeVisible();
});
