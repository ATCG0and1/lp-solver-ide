import { expect, test } from '@playwright/test';

function buildOverflowLingoSource(productCount: number) {
  const products = Array.from({ length: productCount }, (_, index) => `P${index + 1}`).join(', ');
  const profit = Array.from({ length: productCount }, (_, index) => `${productCount - index}`).join(
    ' ',
  );
  const limit = Array.from({ length: productCount }, () => '1').join(' ');

  return `MODEL:
SETS:
  PRODUCTS /${products}/: PROFIT, LIMIT, X;
ENDSETS
DATA:
  PROFIT = ${profit};
  LIMIT = ${limit};
  CAP = ${productCount};
ENDDATA
MAX = @SUM(PRODUCTS(I): PROFIT(I) * X(I));
@SUM(PRODUCTS(I): X(I)) <= CAP;
@FOR(PRODUCTS(I): X(I) <= LIMIT(I));
@FOR(PRODUCTS(I): X(I) >= 0);
END`;
}

const OVERFLOW_LINGO_SOURCE = buildOverflowLingoSource(20);

test('result pane keeps a right-side gutter when overflowing', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 500 });
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  await page.getByRole('button', { name: '插入基础模板', exact: true }).click();
  await page.locator('.monaco-editor .view-lines').waitFor({ timeout: 10000 });

  await page.locator('.monaco-editor .view-lines').first().click();
  await page.keyboard.press('Control+A');
  await page.keyboard.press('Delete');
  await page.keyboard.insertText(OVERFLOW_LINGO_SOURCE);

  await page.locator('button[title="运行当前模型"]').click();
  await expect(page.getByText('最优', { exact: true })).toBeVisible({ timeout: 5000 });
  await page.locator('aside .result-table').last().waitFor({ timeout: 10000 });

  const geometry = await page.evaluate(() => {
    const resultPane = document.querySelector('.result-pane-shell');
    const viewport = resultPane?.querySelector(
      '[data-radix-scroll-area-viewport]',
    ) as HTMLElement | null;
    const resultTables = resultPane?.querySelectorAll('.result-table') ?? [];
    const lastResultTable = resultTables[resultTables.length - 1] as HTMLTableElement | undefined;
    const lastHeaderCell = lastResultTable?.querySelector('thead th:last-child') as HTMLElement | null;
    const lastBodyCell = lastResultTable?.querySelector('tbody tr td:last-child') as HTMLElement | null;

    if (!viewport || !lastHeaderCell || !lastBodyCell) {
      return null;
    }

    return {
      viewportRight: viewport.getBoundingClientRect().right,
      headerRight: lastHeaderCell.getBoundingClientRect().right,
      bodyRight: lastBodyCell.getBoundingClientRect().right,
      scrollHeight: viewport.scrollHeight,
      clientHeight: viewport.clientHeight,
    };
  });

  expect(geometry).not.toBeNull();
  expect((geometry?.scrollHeight ?? 0) - (geometry?.clientHeight ?? 0)).toBeGreaterThan(100);
  expect((geometry?.viewportRight ?? 0) - (geometry?.headerRight ?? 0)).toBeGreaterThanOrEqual(6);
  expect((geometry?.viewportRight ?? 0) - (geometry?.bodyRight ?? 0)).toBeGreaterThanOrEqual(6);
});

test('solved workspace still avoids page-level overflow when panels are visible', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 500 });
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  await page.getByRole('button', { name: '插入基础模板', exact: true }).click();
  await page.locator('.monaco-editor .view-lines').waitFor({ timeout: 10000 });

  await page.locator('.monaco-editor .view-lines').first().click();
  await page.keyboard.press('Control+A');
  await page.keyboard.press('Delete');
  await page.keyboard.insertText(OVERFLOW_LINGO_SOURCE);

  await page.locator('button[title="运行当前模型"]').click();
  await expect(page.getByText('最优', { exact: true })).toBeVisible({ timeout: 5000 });

  const layout = await page.evaluate(() => ({
    innerWidth: window.innerWidth,
    innerHeight: window.innerHeight,
    scrollWidth: document.documentElement.scrollWidth,
    scrollHeight: document.documentElement.scrollHeight,
  }));

  expect(layout.scrollWidth).toBeLessThanOrEqual(layout.innerWidth + 2);
  expect(layout.scrollHeight).toBeLessThanOrEqual(layout.innerHeight + 2);
});
