import { expect, test } from '@playwright/test';

test.use({ viewport: { width: 800, height: 600 } });

test('keeps the IDE viewport inside a small desktop window', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1400);

  const layout = await page.evaluate(() => ({
    innerWidth: window.innerWidth,
    innerHeight: window.innerHeight,
    scrollWidth: document.body.scrollWidth,
    scrollHeight: document.body.scrollHeight,
  }));

  const startupMetrics = await page.evaluate(() => {
    return (
      (window as typeof window & {
        __LP_STARTUP_METRICS__?: Record<string, number>;
      }).__LP_STARTUP_METRICS__ ?? null
    );
  });

  expect(layout.scrollWidth).toBeLessThanOrEqual(layout.innerWidth + 2);
  expect(layout.scrollHeight).toBeLessThanOrEqual(layout.innerHeight + 2);
  await expect(page.getByRole('button', { name: '文件(F)', exact: true })).toBeVisible();
  await expect(page.getByText('资源管理器', { exact: true })).toHaveCount(0);
  await expect(page.getByText('求解结果', { exact: true })).toHaveCount(0);
  await expect(page.getByRole('tab', { name: '问题', exact: true })).toHaveCount(0);
  await expect(page.locator('.status-bar')).toBeVisible();
  await expect(page.getByRole('heading', { name: '开始', exact: true })).toBeVisible();
  expect(startupMetrics).not.toBeNull();
  expect(startupMetrics?.['boot-shell']).toBeGreaterThanOrEqual(0);
  expect(startupMetrics?.['app-shell']).toBeGreaterThanOrEqual(startupMetrics?.['boot-shell'] ?? 0);
  expect(startupMetrics?.['editor-requested']).toBeUndefined();
  expect(startupMetrics?.['editor-ready']).toBeUndefined();
});
