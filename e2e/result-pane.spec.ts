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

test('shows reduced costs and shadow prices after solving the current model', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: /注入测试案例/ }).click();
  await waitForEditor(page);

  await page.locator('button[title="运行当前模型"]').click();

  await expect(page.getByText('最优', { exact: true })).toBeVisible();
  await expect(page.getByText('分析摘要', { exact: true })).toBeVisible();
  await expect(page.getByText('灵敏度报告', { exact: true })).toBeVisible();
  await expect(page.getByText('最终基变量', { exact: false })).toBeVisible();
  await expect(page.getByText('变量灵敏度', { exact: true })).toBeVisible();
  await expect(page.getByText('约束灵敏度', { exact: true })).toBeVisible();
  await expect(page.getByRole('columnheader', { name: /检验数/, exact: false }).first()).toBeVisible();
  await expect(page.getByRole('columnheader', { name: /影子价格/, exact: false }).first()).toBeVisible();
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

  expect(resultMathAnnotations.some((value) => /^X_\{/.test(value ?? ''))).toBe(true);
  expect(resultMathAnnotations.some((value) => /^R_\{/.test(value ?? ''))).toBe(true);
  expect(resultValueMathAnnotations.length).toBeGreaterThan(0);

  const alignment = await page.evaluate(() => {
    const resultSections = Array.from(
      document.querySelectorAll('.result-pane-shell .result-section'),
    ) as HTMLElement[];
    const variableSection = resultSections.find(
      (section) => section.querySelector('.section-label')?.textContent?.trim() === '变量',
    );
    const constraintSection = resultSections.find(
      (section) => section.querySelector('.section-label')?.textContent?.trim() === '约束',
    );
    const variableValueCell = variableSection?.querySelector(
      '.result-table tbody tr td:nth-child(2)',
    ) as HTMLElement | null;
    const constraintRelationCell = constraintSection?.querySelector(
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
  const tableauAnnotations = await page.evaluate(() =>
    Array.from(
      document.querySelectorAll('.tableau-shell annotation[encoding="application/x-tex"]'),
    ).map((node) => node.textContent ?? ''),
  );

  expect(tableauAnnotations).toEqual(
    expect.arrayContaining(['c_j', 'C_B', 'X_B', 'b', '\\theta', '\\sigma_j']),
  );
  expect(tableauAnnotations.some((value) => /^X_\{/.test(value))).toBe(true);
  expect(tableauAnnotations.length).toBeGreaterThan(10);
  await expect(page.locator('.tableau-shell .katex').first()).toBeVisible();
});
