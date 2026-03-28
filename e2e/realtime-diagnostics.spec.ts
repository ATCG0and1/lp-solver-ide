import { expect, test, type Page } from '@playwright/test';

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

async function ensureEditorReady(page: Page) {
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  await page.getByRole('button', { name: '插入基础模板', exact: true }).click();
  await page.locator('.panel-frame.panel-frame-editor .view-lines').waitFor({ timeout: 10000 });
  await page.getByRole('button', { name: '查看(V)', exact: true }).click();
  const showBottomPanel = page.getByText('显示底部面板', { exact: true });
  if (await showBottomPanel.count()) {
    await showBottomPanel.click();
  } else {
    await page.keyboard.press('Escape');
  }
}

async function replaceEditorContent(page: Page, source: string) {
  await page.locator('.monaco-editor .view-lines').first().click();
  await page.keyboard.press('Control+A');
  await page.keyboard.press('Delete');
  await page.keyboard.insertText(source);
}

test('shows realtime diagnostics, clears them after fix, and solves valid LINGO-LP', async ({
  page,
}) => {
  await ensureEditorReady(page);
  await page.getByRole('tab', { name: '问题', exact: true }).click();

  await replaceEditorContent(
    page,
    `MODEL:
MAX = @SUM(PRODUCTS(I): PROFIT(I) * X(I));
END`,
  );

  await expect(page.getByText('未声明集合 "PRODUCTS"。')).toBeVisible({ timeout: 3000 });

  await replaceEditorContent(page, VALID_LINGO_SOURCE);
  await expect(page.getByText('未声明集合 "PRODUCTS"。')).not.toBeVisible({ timeout: 3000 });

  await page.locator('button[title="运行当前模型"]').click();

  await expect(page.locator('.status-pill').filter({ hasText: '最优' })).toBeVisible({
    timeout: 5000,
  });
});

test('clears stale parse-error state after fixing the model source', async ({ page }) => {
  await ensureEditorReady(page);
  await page.getByRole('tab', { name: '问题', exact: true }).click();

  await replaceEditorContent(
    page,
    `MODEL:
MAX = @SUM(PRODUCTS(I): PROFIT(I) * X(I));
END`,
  );

  await page.locator('button[title="运行当前模型"]').click();
  await expect(page.getByText('未声明集合 "PRODUCTS"。')).toBeVisible({ timeout: 3000 });
  await expect(page.getByText('状态: 解析错误')).toBeVisible({ timeout: 3000 });

  await replaceEditorContent(page, VALID_LINGO_SOURCE);

  await expect(page.getByText('未声明集合 "PRODUCTS"。')).not.toBeVisible({ timeout: 3000 });
  await expect(page.getByText('未发现问题。', { exact: true })).toBeVisible({ timeout: 3000 });
  await expect(page.locator('.status-item-value').filter({ hasText: '空闲' })).toBeVisible({
    timeout: 3000,
  });
});

test('suggests declared sets inside @SUM(', async ({ page }) => {
  await ensureEditorReady(page);

  await replaceEditorContent(
    page,
    `MODEL:
SETS:
  PRODUCTS /A, B/: PROFIT, X;
ENDSETS
MAX = @SUM(`,
  );

  await page.locator('.monaco-editor .view-lines').first().click();
  await page.keyboard.press('Control+Space');

  await expect(page.locator('.suggest-widget')).toBeVisible({ timeout: 3000 });
  await expect(page.locator('.suggest-widget')).toContainText('PRODUCTS');
});

test('keeps expression completion focused on usable math symbols', async ({ page }) => {
  await ensureEditorReady(page);
  await replaceEditorContent(page, VALID_LINGO_SOURCE);
  await page.waitForTimeout(150);

  await page.evaluate(() => {
    const editor = (
      window as typeof window & {
        __LP_EDITOR__?: {
          setPosition: (position: { lineNumber: number; column: number }) => void;
          focus: () => void;
        };
      }
    ).__LP_EDITOR__;

    editor?.setPosition({ lineNumber: 9, column: 7 });
    editor?.focus();
  });

  await page.keyboard.press('Control+Space');

  await expect(page.locator('.suggest-widget')).toBeVisible({ timeout: 3000 });
  await expect(page.locator('.suggest-widget')).toContainText('PROFIT');
  await expect(page.locator('.suggest-widget')).toContainText('X');
  await expect(page.locator('.suggest-widget')).not.toContainText('PRODUCTS');
});

test('links problems and editor positions in both directions', async ({ page }) => {
  await ensureEditorReady(page);
  await page.getByRole('tab', { name: '问题', exact: true }).click();

  await replaceEditorContent(
    page,
    `MODEL:
MAX = @SUM(PRODUCTS(I): PROFIT(I) * X(I));
END`,
  );

  const missingSetProblem = page.getByText('未声明集合 "PRODUCTS"。');
  await expect(missingSetProblem).toBeVisible({ timeout: 3000 });
  await missingSetProblem.click();

  const clickedPosition = await page.evaluate(() => {
    const editor = (
      window as typeof window & {
        __LP_EDITOR__?: { getPosition: () => { lineNumber: number; column: number } | null };
      }
    ).__LP_EDITOR__;

    return editor?.getPosition?.() ?? null;
  });

  expect(clickedPosition).toMatchObject({ lineNumber: 2 });
  await expect(page.locator('.problem-item.is-selected')).toContainText('PRODUCTS');

  await page.evaluate(() => {
    const editor = (
      window as typeof window & {
        __LP_EDITOR__?: {
          setPosition: (position: { lineNumber: number; column: number }) => void;
          focus: () => void;
        };
      }
    ).__LP_EDITOR__;

    editor?.setPosition({ lineNumber: 2, column: 12 });
    editor?.focus();
  });

  await expect(page.getByRole('tab', { name: '问题', exact: true })).toHaveAttribute(
    'data-state',
    'active',
  );
  await expect(page.locator('.problem-item.is-selected')).toContainText('PRODUCTS');
});

test('filters problems by source and keeps the selected issue when switching back', async ({
  page,
}) => {
  await ensureEditorReady(page);
  await page.getByRole('tab', { name: '问题', exact: true }).click();

  await replaceEditorContent(
    page,
    `MODEL:
SETS:
  PRODUCTS /A, B/: PROFIT, X;
ENDSETS
MAX = @SUM(MISSING(I): PROFIT(I) * X(I));
@FOR(PRODUCTS(I): X(I) >= 0);
END`,
  );

  await expect(page.getByRole('button', { name: '全部 1', exact: true })).toBeVisible({
    timeout: 3000,
  });
  await expect(page.getByRole('button', { name: '语义 1', exact: true })).toBeVisible();

  const missingSetProblem = page.getByText('未声明集合 "MISSING"。');
  await expect(missingSetProblem).toBeVisible();
  await missingSetProblem.click();
  await expect(page.locator('.problem-item.is-selected')).toContainText('MISSING');

  await page.getByRole('button', { name: '词法 0', exact: true }).click();
  await expect(page.getByText('当前筛选下未发现问题。', { exact: true })).toBeVisible();

  await page.getByRole('button', { name: '全部 1', exact: true }).click();
  await expect(page.locator('.problem-item.is-selected')).toContainText('MISSING');
});

test('jumps to same-file definition from LINGO symbol usage', async ({ page }) => {
  await ensureEditorReady(page);
  await replaceEditorContent(page, VALID_LINGO_SOURCE);

  const definitionTarget = await page.evaluate(() => {
    const gotoDefinition = (
      window as typeof window & {
        __LP_EDITOR_GOTO_DEFINITION__?: (
          lineNumber?: number,
          column?: number,
        ) => { line: number; column: number } | null;
      }
    ).__LP_EDITOR_GOTO_DEFINITION__;

    return gotoDefinition?.(10, 21) ?? null;
  });
  expect(definitionTarget).toMatchObject({ line: 3 });
  await page.waitForTimeout(50);

  const jumpedPosition = await page.evaluate(() => {
    const editor = (
      window as typeof window & {
        __LP_EDITOR__?: { getPosition: () => { lineNumber: number; column: number } | null };
      }
    ).__LP_EDITOR__;

    return editor?.getPosition?.() ?? null;
  });

  expect(jumpedPosition).toMatchObject({ lineNumber: 3 });
});
