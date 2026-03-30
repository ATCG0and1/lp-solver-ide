import { expect, test } from '@playwright/test';

test('editor pane keeps the Monaco viewport visible', async ({ page }) => {
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  await page.getByRole('button', { name: '插入基础模板', exact: true }).click();
  await page.locator('.monaco-editor .view-lines').waitFor({ timeout: 10000 });

  const layout = await page.evaluate(() => {
    const editorPane = document.querySelector('.monaco-editor');
    const editorSurface = document.querySelector('.monaco-scrollable-element');
    const viewLines = document.querySelector('.monaco-editor .view-lines');

    if (!editorPane || !editorSurface || !viewLines) {
      return null;
    }

    const paneRect = editorPane.getBoundingClientRect();
    const surfaceRect = editorSurface.getBoundingClientRect();
    const linesRect = viewLines.getBoundingClientRect();

    return {
      paneHeight: paneRect.height,
      surfaceHeight: surfaceRect.height,
      linesHeight: linesRect.height,
      firstLineText: document.querySelector('.monaco-editor .view-line')?.textContent ?? '',
    };
  });

  expect(layout).not.toBeNull();
  expect(layout?.paneHeight ?? 0).toBeGreaterThan(200);
  expect(layout?.surfaceHeight ?? 0).toBeGreaterThan(200);
  expect(layout?.linesHeight ?? 0).toBeGreaterThan(100);
  expect(layout?.firstLineText ?? '').toMatch(/MODEL:|model/i);
});

test('editor supports vertical scrolling for long models', async ({ page }) => {
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  await page.getByRole('button', { name: '插入基础模板', exact: true }).click();
  await page.locator('.monaco-editor .view-lines').waitFor({ timeout: 10000 });

  const longSource = `MODEL:
MAX = X1;
${Array.from({ length: 120 }, (_, index) => `X1 <= ${index + 1};`).join('\n')}
X1 >= 0;
END`;

  await page.locator('.monaco-editor .view-lines').first().click();
  await page.keyboard.press('Control+A');
  await page.keyboard.press('Delete');
  await page.keyboard.insertText(longSource);

  await page.evaluate(() => {
    const editor = (
      window as typeof window & {
        __LP_EDITOR__?: {
          setScrollTop: (value: number) => void;
          setPosition: (position: { lineNumber: number; column: number }) => void;
        };
      }
    ).__LP_EDITOR__;

    editor?.setPosition({ lineNumber: 1, column: 1 });
    editor?.setScrollTop(0);
  });

  const beforeScrollTop = await page.evaluate(() => {
    const editor = (
      window as typeof window & {
        __LP_EDITOR__?: { getScrollTop: () => number };
      }
    ).__LP_EDITOR__;

    return editor?.getScrollTop?.() ?? -1;
  });

  const editorBox = await page.locator('.monaco-editor').boundingBox();
  if (!editorBox) {
    throw new Error('expected monaco editor bounding box');
  }

  await page.mouse.move(editorBox.x + editorBox.width / 2, editorBox.y + editorBox.height / 2);
  await page.mouse.wheel(0, 2200);

  await expect
    .poll(
      async () =>
        page.evaluate(() => {
          const editor = (
            window as typeof window & {
              __LP_EDITOR__?: { getScrollTop: () => number };
            }
          ).__LP_EDITOR__;

          return editor?.getScrollTop?.() ?? -1;
        }),
      { timeout: 3000 },
    )
    .toBeGreaterThan(beforeScrollTop);
});

test('editor keeps its own scroll behavior when result and bottom panels are open', async ({
  page,
}) => {
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  await page.getByRole('button', { name: '插入基础模板', exact: true }).click();
  await page.locator('.monaco-editor .view-lines').waitFor({ timeout: 10000 });

  await page.getByRole('button', { name: '查看(V)', exact: true }).click();
  await page.getByText('显示结果面板', { exact: true }).click();
  await page.getByRole('button', { name: '查看(V)', exact: true }).click();
  const showBottomPanel = page.getByText('显示底部面板', { exact: true });
  if (await showBottomPanel.count()) {
    await showBottomPanel.click();
  } else {
    await page.keyboard.press('Escape');
  }

  const longSource = `MODEL:
MAX = X1;
${Array.from({ length: 140 }, (_, index) => `X1 <= ${index + 1};`).join('\n')}
X1 >= 0;
END`;

  await page.locator('.monaco-editor .view-lines').first().click();
  await page.keyboard.press('Control+A');
  await page.keyboard.press('Delete');
  await page.keyboard.insertText(longSource);

  await page.evaluate(() => {
    const editor = (
      window as typeof window & {
        __LP_EDITOR__?: {
          setScrollTop: (value: number) => void;
          setPosition: (position: { lineNumber: number; column: number }) => void;
        };
      }
    ).__LP_EDITOR__;

    editor?.setPosition({ lineNumber: 1, column: 1 });
    editor?.setScrollTop(0);
  });

  const beforeScrollTop = await page.evaluate(() => {
    const editor = (
      window as typeof window & {
        __LP_EDITOR__?: { getScrollTop: () => number };
      }
    ).__LP_EDITOR__;

    return editor?.getScrollTop?.() ?? -1;
  });

  const editorBox = await page.locator('.monaco-editor').boundingBox();
  if (!editorBox) {
    throw new Error('expected monaco editor bounding box');
  }

  await page.mouse.move(editorBox.x + editorBox.width / 2, editorBox.y + editorBox.height / 2);
  await page.mouse.wheel(0, 2200);

  await expect
    .poll(
      async () =>
        page.evaluate(() => {
          const editor = (
            window as typeof window & {
              __LP_EDITOR__?: { getScrollTop: () => number };
            }
          ).__LP_EDITOR__;

          return editor?.getScrollTop?.() ?? -1;
        }),
      { timeout: 3000 },
    )
    .toBeGreaterThan(beforeScrollTop);

  const gutterGeometry = await page.evaluate(() => {
    const editorScrollbar = document.querySelector(
      '.monaco-editor .scrollbar.vertical',
    ) as HTMLElement | null;
    const resizeHandle = document.querySelector('.resize-handle-col') as HTMLElement | null;

    if (!editorScrollbar || !resizeHandle) {
      return null;
    }

    return {
      handleLeft: resizeHandle.getBoundingClientRect().left,
      scrollbarRight: editorScrollbar.getBoundingClientRect().right,
    };
  });

  expect(gutterGeometry).not.toBeNull();
  expect((gutterGeometry?.handleLeft ?? 0) - (gutterGeometry?.scrollbarRight ?? 0)).toBeGreaterThanOrEqual(2);
});

test('editor exposes the tuned Monaco theme and chrome options', async ({ page }) => {
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  await page.getByRole('button', { name: '插入基础模板', exact: true }).click();
  await page.locator('.monaco-editor .view-lines').waitFor({ timeout: 10000 });

  const editorChrome = await page.evaluate(() => {
    const runtimeWindow = window as typeof window & {
      __LP_EDITOR__?: {
        getRawOptions: () => {
          renderLineHighlight?: string;
          lineNumbersMinChars?: number;
          scrollbar?: {
            verticalScrollbarSize?: number;
            horizontalScrollbarSize?: number;
            useShadows?: boolean;
          };
        };
      };
      __LP_EDITOR_THEME__?: string;
    };

    return {
      theme: runtimeWindow.__LP_EDITOR_THEME__ ?? null,
      options: runtimeWindow.__LP_EDITOR__?.getRawOptions?.() ?? null,
    };
  });

  expect(editorChrome.theme).toBe('lp-ide-pitch-black');
  expect(editorChrome.options?.renderLineHighlight).toBe('none');
  expect(editorChrome.options?.lineNumbersMinChars).toBe(2);
  expect(editorChrome.options?.scrollbar?.verticalScrollbarSize).toBe(10);
  expect(editorChrome.options?.scrollbar?.horizontalScrollbarSize).toBe(10);
  expect(editorChrome.options?.scrollbar?.useShadows).toBe(false);
});
