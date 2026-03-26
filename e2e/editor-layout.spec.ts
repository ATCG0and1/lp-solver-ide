import { expect, test } from '@playwright/test';

test('editor pane keeps the Monaco viewport visible', async ({ page }) => {
  await page.goto('/');
  await page.waitForLoadState('networkidle');

  const layout = await page.evaluate(() => {
    const editorPane = document.querySelector('.panel-frame.panel-frame-editor');
    const editorSurface = document.querySelector('.panel-frame.panel-frame-editor .editor-surface');
    const viewLines = document.querySelector('.panel-frame.panel-frame-editor .view-lines');

    if (!editorPane || !editorSurface || !viewLines) {
      return null;
    }

    const paneRect = editorPane.getBoundingClientRect();
    const surfaceRect = editorSurface.getBoundingClientRect();
    const linesRect = viewLines.getBoundingClientRect();

    return {
      paneHeight: paneRect.height,
      surfaceHeight: surfaceRect.height,
      surfaceTop: surfaceRect.top,
      linesTop: linesRect.top,
      linesHeight: linesRect.height,
    };
  });

  expect(layout).not.toBeNull();
  expect(layout?.paneHeight ?? 0).toBeGreaterThan(200);
  expect(layout?.surfaceHeight ?? 0).toBeGreaterThan(200);
  expect(layout?.linesTop ?? 0).toBeGreaterThanOrEqual(layout?.surfaceTop ?? 0);
});
