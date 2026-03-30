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

const TALL_TABLEAU_SOURCE = `MODEL:
SETS:
  PRODUCTS /${Array.from({ length: 20 }, (_, index) => `P${index + 1}`).join(', ')}/: PROFIT, LIMIT, X;
ENDSETS
DATA:
  PROFIT = ${Array.from({ length: 20 }, (_, index) => `${20 - index}`).join(' ')};
  LIMIT = ${Array.from({ length: 20 }, () => '1').join(' ')};
  CAP = 20;
ENDDATA
MAX = @SUM(PRODUCTS(I): PROFIT(I) * X(I));
@SUM(PRODUCTS(I): X(I)) <= CAP;
@FOR(PRODUCTS(I): X(I) <= LIMIT(I));
@FOR(PRODUCTS(I): X(I) >= 0);
END`;

async function prepareSolvedModel(page: Parameters<typeof test>[0]['page']) {
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  await page.getByRole('button', { name: '插入基础模板', exact: true }).click();
  await page.locator('.monaco-editor .view-lines').waitFor({ timeout: 10000 });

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

  const mathAnnotations = await page.evaluate(() =>
    Array.from(
      document.querySelectorAll('.tableau-math-label annotation[encoding="application/x-tex"]'),
    ).map((node) => node.textContent),
  );
  const dynamicMathAnnotations = await page.evaluate(() =>
    Array.from(
      document.querySelectorAll('.tableau-shell .symbol-math-label annotation[encoding="application/x-tex"]'),
    ).map((node) => node.textContent),
  );
  const valueMathAnnotations = await page.evaluate(() =>
    Array.from(
      document.querySelectorAll('.tableau-shell .math-value annotation[encoding="application/x-tex"]'),
    ).map((node) => node.textContent),
  );

  expect(alignment).toBe('center');
  await expect(page.locator('.tableau-math-label .katex').first()).toBeVisible();
  expect(mathAnnotations).toEqual(['c_j', 'C_B', 'X_B', 'b', '\\theta', '\\sigma_j']);
  expect(dynamicMathAnnotations).toEqual(expect.arrayContaining(['X_{A}', 'X_{B}', 's_{1}']));
  expect(valueMathAnnotations.length).toBeGreaterThan(10);
});

test('tableau highlight topology isolates the pivot focus from row and column hints', async ({
  page,
}) => {
  await prepareSolvedModel(page);
  await page.getByRole('button', { name: '上一步', exact: true }).click();

  const highlightCounts = await page.evaluate(() => ({
    pivotFocus: document.querySelectorAll('.tableau-cell.is-pivot-focus').length,
    axisColumn: document.querySelectorAll('.tableau-cell.is-axis-col, .tableau-cell-header.is-axis-col').length,
    axisRowLabel: document.querySelectorAll('.tableau-row-label.is-axis-row-label').length,
    legacyPivotColumn: document.querySelectorAll('.is-pivot-col').length,
    legacyPivotRow: document.querySelectorAll('.is-pivot-row').length,
  }));

  expect(highlightCounts).toEqual({
    pivotFocus: 1,
    axisColumn: 0,
    axisRowLabel: 0,
    legacyPivotColumn: 0,
    legacyPivotRow: 0,
  });
});

test('bottom panel viewport supports vertical scrolling for tall tableau content', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 560 });
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  await page.getByRole('button', { name: '插入基础模板', exact: true }).click();
  await page.locator('.monaco-editor .view-lines').waitFor({ timeout: 10000 });

  await page.locator('.monaco-editor .view-lines').first().click();
  await page.keyboard.press('Control+A');
  await page.keyboard.press('Delete');
  await page.keyboard.insertText(TALL_TABLEAU_SOURCE);

  await page.locator('button[title="运行当前模型"]').click();
  await expect(page.getByText('最优', { exact: true })).toBeVisible({ timeout: 5000 });
  await page.getByRole('tab', { name: '单纯形表', exact: true }).click();
  await page.locator('.tableau-table').waitFor({ timeout: 10000 });

  const before = await page.evaluate(() => {
    const viewport = document.querySelector(
      '.bottom-panel-shell .tab-content[data-state="active"] [data-radix-scroll-area-viewport]',
    ) as HTMLElement | null;

    if (!viewport) {
      return null;
    }

    return {
      clientHeight: viewport.clientHeight,
      scrollHeight: viewport.scrollHeight,
      scrollTop: viewport.scrollTop,
    };
  });

  expect(before).not.toBeNull();
  expect((before?.scrollHeight ?? 0) - (before?.clientHeight ?? 0)).toBeGreaterThan(100);

  const viewportBox = await page
    .locator('.bottom-panel-shell .tab-content[data-state="active"] [data-radix-scroll-area-viewport]')
    .boundingBox();
  if (!viewportBox) {
    throw new Error('expected bottom panel viewport bounding box');
  }

  await page.mouse.move(
    viewportBox.x + viewportBox.width / 2,
    viewportBox.y + viewportBox.height / 2,
  );
  await page.mouse.wheel(0, 900);

  await expect
    .poll(
      async () =>
        page.evaluate(() => {
          const viewport = document.querySelector(
            '.bottom-panel-shell .tab-content[data-state="active"] [data-radix-scroll-area-viewport]',
          ) as HTMLElement | null;

          return viewport?.scrollTop ?? -1;
        }),
      { timeout: 3000 },
    )
    .toBeGreaterThan(before?.scrollTop ?? 0);
});
