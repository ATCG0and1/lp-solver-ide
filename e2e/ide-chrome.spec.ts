import { expect, test } from '@playwright/test';

test('renders the compact Chinese IDE chrome', async ({ page }) => {
  await page.goto('/');
  await page.waitForLoadState('networkidle');

  await expect(page.getByRole('button', { name: '文件(F)', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: '编辑(E)', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: '查看(V)', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: '求解(R)', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: '帮助(H)', exact: true })).toBeVisible();

  await page.getByRole('button', { name: '文件(F)', exact: true }).click();
  await expect(page.getByText('新建模型', { exact: true })).toBeVisible();
  await expect(page.getByText('打开样例 · 生产计划', { exact: true })).toBeVisible();
  await page.keyboard.press('Escape');

  await page.getByRole('button', { name: '编辑(E)', exact: true }).click();
  await expect(page.getByText('插入示例 · 生产计划', { exact: true })).toHaveCount(0);
  await page.keyboard.press('Escape');

  await expect(page.getByRole('button', { name: '资源', exact: true })).toHaveCount(0);
  await expect(page.getByRole('button', { name: '结果', exact: true })).toHaveCount(0);
  await expect(page.getByRole('button', { name: '输出', exact: true })).toHaveCount(0);
  await expect(page.getByRole('button', { name: '帮助', exact: true })).toHaveCount(0);
  await expect(page.getByText('资源管理器', { exact: true })).toHaveCount(0);
  await expect(page.getByText('求解结果', { exact: true })).toHaveCount(0);
  await expect(page.getByText('快速开始', { exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: '插入基础模板', exact: true })).toBeVisible();
  await expect(page.getByRole('tab', { name: '问题', exact: true })).toHaveCount(0);
  await expect(page.getByRole('tab', { name: '输出', exact: true })).toHaveCount(0);
  await expect(page.getByRole('tab', { name: '单纯形表', exact: true })).toHaveCount(0);
  await expect(page.getByRole('tab', { name: '历史', exact: true })).toHaveCount(0);
  await expect(page.locator('.status-bar')).toBeVisible();
  await expect(page.locator('.status-segment')).toHaveCount(0);
  await expect(page.locator('.status-item')).toHaveCount(9);

  await page.getByRole('button', { name: '查看(V)', exact: true }).click();
  await page.getByText('显示结果面板', { exact: true }).click();
  await expect(page.getByText('求解结果', { exact: true })).toBeVisible();

  await page.getByRole('button', { name: '查看(V)', exact: true }).click();
  await page.getByText('显示底部面板', { exact: true }).click();
  await expect(page.getByRole('tab', { name: '单纯形表', exact: true })).toBeVisible();

  await page.getByRole('button', { name: '查看(V)', exact: true }).click();
  await page.getByText('隐藏结果面板', { exact: true }).click();
  await expect(page.getByText('求解结果', { exact: true })).toHaveCount(0);

  await page.getByRole('button', { name: '查看(V)', exact: true }).click();
  await page.getByText('隐藏底部面板', { exact: true }).click();
  await expect(page.getByRole('tab', { name: '单纯形表', exact: true })).toHaveCount(0);

  await page.getByRole('button', { name: '帮助(H)', exact: true }).click();
  await page.getByText('语法速查', { exact: true }).click();
  await expect(page.getByText('LINGO-LP 子集语法', { exact: true })).toBeVisible();
  await expect(page.locator('.syntax-math-panel .katex-display').first()).toBeVisible();
  await page.getByRole('button', { name: '关闭标签页：语法速查', exact: true }).click();
  await expect(page.getByText('LINGO-LP 子集语法', { exact: true })).toHaveCount(0);
  await expect(page.getByText('快速开始', { exact: true })).toBeVisible();

  await page.getByRole('button', { name: '文件(F)', exact: true }).click();
  await page.getByText('打开样例 · 生产计划', { exact: true }).click();
  await page.locator('.monaco-editor .view-lines').waitFor({ timeout: 10000 });
  await expect(page.locator('.monaco-editor .view-lines')).toContainText('MODEL:');

  await expect(page.getByRole('tab', { name: '问题', exact: true })).toBeVisible();
  await page.getByRole('button', { name: '运行当前模型', exact: true }).click();
  await expect(page.getByText('最优', { exact: true })).toBeVisible();
  await expect(page.getByText('求解结果', { exact: true })).toBeVisible();
  await expect(page.getByRole('tab', { name: '输出', exact: true })).toBeVisible();
});

test('welcome page exposes a direct local import action', async ({ page }) => {
  await page.goto('/');
  await page.waitForLoadState('networkidle');

  const fileChooserPromise = page.waitForEvent('filechooser');
  await page.getByRole('button', { name: '打开本地模型', exact: true }).click();
  const fileChooser = await fileChooserPromise;

  await fileChooser.setFiles({
    name: 'demo-import.lpi',
    mimeType: 'text/plain',
    buffer: Buffer.from(`MODEL:
MAX = 3 * X1 + 2 * X2;
X1 + X2 <= 4;
X1 >= 0;
X2 >= 0;
END`),
  });

  await page.locator('.monaco-editor .view-lines').waitFor({ timeout: 10000 });
  await expect(page.locator('.monaco-editor .view-lines')).toContainText(
    'MAX = 3 * X1 + 2 * X2;',
  );
  await expect(page.locator('.status-bar')).toContainText('demo-import.lpi');
});

test('switches application theme and keeps Monaco in sync', async ({ page }) => {
  await page.goto('/');
  await page.waitForLoadState('networkidle');

  await page.getByRole('button', { name: '查看(V)', exact: true }).click();
  await page.getByRole('menuitemradio', { name: '午夜蓝', exact: true }).click();

  const themeState = await page.evaluate(() => ({
    appTheme: document.documentElement.dataset.appTheme ?? null,
  }));

  expect(themeState.appTheme).toBe('midnight-blue');

  await page.getByRole('button', { name: '插入基础模板', exact: true }).click();
  await expect
    .poll(
      async () =>
        page.evaluate(() => {
          return (
            (window as typeof window & {
              __LP_EDITOR_THEME__?: string;
            }).__LP_EDITOR_THEME__ ?? null
          );
        }),
      { timeout: 20000 },
    )
    .toBe('lp-ide-midnight-blue');
});
