import { expect, test } from '@playwright/test';

const VALID_LINGO_SOURCE = `MODEL:
SETS:
  PRODUCTS /A, B/: PROFIT, LABOR, X;
ENDSETS
DATA:
  PROFIT = 60 40;
  LABOR = 1 2;
  LABOR_CAP = 6;
ENDDATA
MAX = @SUM(PRODUCTS(I): PROFIT(I) * X(I));
@SUM(PRODUCTS(I): LABOR(I) * X(I)) <= LABOR_CAP;
@FOR(PRODUCTS(I): X(I) >= 0);
END`;

async function prepareSolvedModel(page: Parameters<typeof test>[0]['page']) {
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  await page.getByRole('button', { name: '插入基础模板', exact: true }).click();
  await page.locator('.panel-frame.panel-frame-editor .view-lines').waitFor({ timeout: 10000 });

  await page.locator('.monaco-editor .view-lines').first().click();
  await page.keyboard.press('Control+A');
  await page.keyboard.press('Delete');
  await page.keyboard.insertText(VALID_LINGO_SOURCE);

  await page.locator('button[title="运行当前模型"]').click();
  await expect(page.getByText('最优', { exact: true })).toBeVisible({
    timeout: 5000,
  });
  await page.getByRole('tab', { name: '单纯形表', exact: true }).click();
}

test('tableau numbers are center-aligned in the bottom panel', async ({ page }) => {
  await prepareSolvedModel(page);

  const alignment = await page.locator('.tableau-table tbody td').first().evaluate((cell) => {
    return window.getComputedStyle(cell).textAlign;
  });

  expect(alignment).toBe('center');
});
