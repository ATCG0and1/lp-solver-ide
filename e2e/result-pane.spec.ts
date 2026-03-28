import { expect, test } from '@playwright/test';

test('shows reduced costs and shadow prices after solving the current model', async ({ page }) => {
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  await page.getByRole('button', { name: '插入基础模板', exact: true }).click();
  await page.locator('.panel-frame.panel-frame-editor .view-lines').waitFor({ timeout: 10000 });

  await page.locator('button[title="运行当前模型"]').click();

  await expect(page.getByText('最优', { exact: true })).toBeVisible();
  await expect(page.getByRole('columnheader', { name: '检验数', exact: true })).toBeVisible();
  await expect(page.getByRole('columnheader', { name: '影子价格', exact: true })).toBeVisible();

  await page.getByRole('tab', { name: '单纯形表', exact: true }).click();
  await expect(page.getByRole('columnheader', { name: 'Cb', exact: true })).toBeVisible();
  await expect(page.getByRole('columnheader', { name: 'Xb', exact: true })).toBeVisible();
  await expect(page.getByRole('columnheader', { name: 'θ', exact: true })).toBeVisible();
  await expect(page.getByText('σj', { exact: true })).toBeVisible();
});
