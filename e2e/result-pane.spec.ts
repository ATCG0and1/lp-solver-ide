import { expect, test } from '@playwright/test';

test('shows reduced costs and shadow prices after solving the current model', async ({ page }) => {
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  await page.getByRole('button', { name: '插入基础模板', exact: true }).click();
  await page.locator('.monaco-editor .view-lines').waitFor({ timeout: 10000 });

  await page.locator('button[title="运行当前模型"]').click();

  await expect(page.getByText('最优', { exact: true })).toBeVisible();
  await expect(page.getByRole('columnheader', { name: /检验数/, exact: false })).toBeVisible();
  await expect(page.getByRole('columnheader', { name: /影子价格/, exact: false })).toBeVisible();
  await expect(page.locator('.result-pane-shell .katex').first()).toBeVisible();

  const resultMathAnnotations = await page.evaluate(() =>
    Array.from(
      document.querySelectorAll('.result-pane-shell .symbol-math-label annotation[encoding="application/x-tex"]'),
    ).map((node) => node.textContent),
  );
  const resultValueMathAnnotations = await page.evaluate(() =>
    Array.from(
      document.querySelectorAll('.result-pane-shell .math-value annotation[encoding="application/x-tex"]'),
    ).map((node) => node.textContent),
  );

  expect(resultMathAnnotations).toEqual(expect.arrayContaining(['X_{1}', 'X_{2}', 'R_{1}', 'R_{2}']));
  expect(resultValueMathAnnotations.length).toBeGreaterThan(0);

  const alignment = await page.evaluate(() => {
    const tableShells = document.querySelectorAll('.result-pane-shell .result-table-shell');
    const variableValueCell = tableShells[0]?.querySelector(
      '.result-table tbody tr td:nth-child(2)',
    ) as HTMLElement | null;
    const constraintRelationCell = tableShells[tableShells.length - 1]?.querySelector(
      '.result-table tbody tr td:nth-child(2)',
    ) as HTMLElement | null;

    return {
      variableValueAlign: variableValueCell ? window.getComputedStyle(variableValueCell).textAlign : null,
      constraintRelationAlign: constraintRelationCell ? window.getComputedStyle(constraintRelationCell).textAlign : null,
    };
  });

  expect(alignment.variableValueAlign).toBe('right');
  expect(alignment.constraintRelationAlign).toBe('center');

  await page.getByRole('tab', { name: '单纯形表', exact: true }).click();
  const tableauMathAnnotations = await page.evaluate(() =>
    Array.from(
      document.querySelectorAll('.tableau-math-label annotation[encoding="application/x-tex"]'),
    ).map((node) => node.textContent),
  );
  const tableauDynamicMathAnnotations = await page.evaluate(() =>
    Array.from(
      document.querySelectorAll('.tableau-shell .symbol-math-label annotation[encoding="application/x-tex"]'),
    ).map((node) => node.textContent),
  );
  const tableauValueMathAnnotations = await page.evaluate(() =>
    Array.from(
      document.querySelectorAll('.tableau-shell .math-value annotation[encoding="application/x-tex"]'),
    ).map((node) => node.textContent),
  );

  expect(tableauMathAnnotations).toEqual(['c_j', 'C_B', 'X_B', 'b', '\\theta', '\\sigma_j']);
  expect(tableauDynamicMathAnnotations).toEqual(expect.arrayContaining(['X_{1}', 'X_{2}', 's_{1}']));
  expect(tableauValueMathAnnotations.length).toBeGreaterThan(10);
  await expect(page.locator('.tableau-math-label .katex')).toHaveCount(6);
});
