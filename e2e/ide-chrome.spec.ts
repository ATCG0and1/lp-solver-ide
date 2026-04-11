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

async function readEditorFirstLine(page: Page) {
  return page.evaluate(() => {
    const runtimeWindow = window as typeof window & {
      __LP_EDITOR__?: {
        getModel: () => { getLineContent: (lineNumber: number) => string } | null;
      };
    };

    const model = runtimeWindow.__LP_EDITOR__?.getModel?.();
    return model?.getLineContent(1) ?? '';
  });
}

test('renders the compact Chinese IDE chrome', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' });

  await expect(page.getByRole('button', { name: '文件(F)', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: '编辑(E)', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: '查看(V)', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: '求解(R)', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: '帮助(H)', exact: true })).toBeVisible();

  await expect(page.getByRole('button', { name: 'Explorer', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Search', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Structure', exact: true })).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'EXPLORER', exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'STRUCTURE', exact: true })).toHaveCount(0);
  await expect(page.getByRole('button', { name: /主题:/ })).toBeVisible();

  await page.getByRole('button', { name: 'Explorer', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'EXPLORER', exact: true })).toHaveCount(0);
  await page.getByRole('button', { name: 'Explorer', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'EXPLORER', exact: true })).toBeVisible();

  await page.getByRole('button', { name: '文件(F)', exact: true }).click();
  await expect(page.getByText('新建模型', { exact: true })).toBeVisible();
  await expect(page.getByText('打开样例 · 生产计划', { exact: true })).toBeVisible();
  await page.keyboard.press('Escape');

  await page.getByRole('button', { name: '编辑(E)', exact: true }).click();
  await expect(page.getByText('插入示例 · 生产计划', { exact: true })).toHaveCount(0);
  await page.keyboard.press('Escape');

  await expect(page.getByRole('button', { name: /注入测试案例/ })).toBeVisible();
  await expect(page.getByRole('tab', { name: '问题', exact: true })).toHaveCount(0);
  await expect(page.getByRole('tab', { name: '输出', exact: true })).toHaveCount(0);
  await expect(page.getByRole('tab', { name: '单纯形表', exact: true })).toHaveCount(0);
  await expect(page.getByRole('tab', { name: '历史', exact: true })).toHaveCount(0);
  await expect(page.locator('.status-bar')).toBeVisible();
  await expect(page.locator('.status-item').first()).toBeVisible();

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
  await expect(page.getByRole('heading', { name: '语法速查', exact: true })).toBeVisible();
  await expect(page.locator('.syntax-math-formula .katex-display').first()).toBeVisible();
  await expect(page.getByRole('button', { name: 'Explorer', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Search', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Structure', exact: true })).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'EXPLORER', exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'STRUCTURE', exact: true })).toHaveCount(0);
  await expect(page.getByRole('button', { name: /主题:/ })).toBeVisible();
  await page.getByRole('button', { name: '关闭标签页：语法速查', exact: true }).click();
  await expect(page.getByRole('heading', { name: '语法速查', exact: true })).toHaveCount(0);

  await page.getByRole('button', { name: '文件(F)', exact: true }).click();
  await page.getByText('打开样例 · 生产计划', { exact: true }).click();
  await waitForEditor(page);
  await expect.poll(async () => readEditorFirstLine(page), { timeout: 10000 }).toContain('MODEL:');

  await expect(page.getByRole('tab', { name: '问题', exact: true })).toBeVisible();
  await page.getByRole('button', { name: '运行当前模型', exact: true }).click();
  await expect(page.getByText('最优', { exact: true })).toBeVisible();
  await expect(page.getByText('求解结果', { exact: true })).toBeVisible();
  await expect(page.getByRole('tab', { name: '输出', exact: true })).toBeVisible();
});

test('welcome page exposes a direct local import action', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' });

  const fileChooserPromise = page.waitForEvent('filechooser');
  await page.getByRole('button', { name: /载入本地模型/ }).click();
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

  await waitForEditor(page);
  await expect
    .poll(async () => readEditorFirstLine(page), { timeout: 10000 })
    .toContain('MODEL:');
  await expect(page.locator('.status-bar')).toContainText('demo-import.lpi');
});

test('switches application theme and keeps Monaco in sync', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' });

  await page.getByRole('button', { name: '查看(V)', exact: true }).click();
  await page.getByRole('menuitemradio', { name: 'Rose Pine', exact: true }).click();

  const themeState = await page.evaluate(() => ({
    appTheme: document.documentElement.dataset.appTheme ?? null,
  }));

  expect(themeState.appTheme).toBe('rose-pine');

  await page.getByRole('button', { name: /注入测试案例/ }).click();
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
    .toBe('lp-ide-rose-pine');
});
