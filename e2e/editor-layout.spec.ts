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

async function setEditorSource(page: Page, source: string) {
  await waitForEditor(page);
  await page.evaluate((nextSource) => {
    const runtimeWindow = window as typeof window & {
      __LP_EDITOR__?: {
        getModel: () => { setValue: (value: string) => void } | null;
        setPosition?: (position: { lineNumber: number; column: number }) => void;
        setScrollTop?: (value: number) => void;
        focus?: () => void;
      };
    };

    const editor = runtimeWindow.__LP_EDITOR__;
    const model = editor?.getModel?.();

    if (!model) {
      throw new Error('Monaco model is not ready');
    }

    model.setValue(nextSource);
    editor?.setPosition?.({ lineNumber: 1, column: 1 });
    editor?.setScrollTop?.(0);
    editor?.focus?.();
  }, source);
}

test('editor pane keeps the Monaco viewport visible', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: /注入测试案例/ }).click();
  await waitForEditor(page);

  const layout = await page.evaluate(() => {
    const editorPane = document.querySelector('.monaco-editor');
    const editorSurface = document.querySelector('.monaco-scrollable-element');
    const editor = (
      window as typeof window & {
        __LP_EDITOR__?: {
          getContentHeight: () => number;
          getModel: () => { getLineContent: (lineNumber: number) => string } | null;
        };
      }
    ).__LP_EDITOR__;

    if (!editorPane || !editorSurface || !editor) {
      return null;
    }

    const paneRect = editorPane.getBoundingClientRect();
    const surfaceRect = editorSurface.getBoundingClientRect();
    const model = editor.getModel();

    return {
      paneHeight: paneRect.height,
      surfaceHeight: surfaceRect.height,
      contentHeight: editor.getContentHeight(),
      firstLineText: model?.getLineContent(1) ?? '',
    };
  });

  expect(layout).not.toBeNull();
  expect(layout?.paneHeight ?? 0).toBeGreaterThan(200);
  expect(layout?.surfaceHeight ?? 0).toBeGreaterThan(200);
  expect(layout?.contentHeight ?? 0).toBeGreaterThan(100);
  expect(layout?.firstLineText ?? '').toMatch(/MODEL:|model/i);
});

test('editor supports vertical scrolling for long models', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: /注入测试案例/ }).click();
  await waitForEditor(page);

  const longSource = `MODEL:
MAX = X1;
${Array.from({ length: 120 }, (_, index) => `X1 <= ${index + 1};`).join('\n')}
X1 >= 0;
END`;

  await setEditorSource(page, longSource);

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
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: /注入测试案例/ }).click();
  await waitForEditor(page);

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

  await setEditorSource(page, longSource);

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
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: /注入测试案例/ }).click();
  await waitForEditor(page);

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
      appTheme: document.documentElement.dataset.appTheme ?? null,
      options: runtimeWindow.__LP_EDITOR__?.getRawOptions?.() ?? null,
    };
  });

  expect(editorChrome.appTheme).toBeTruthy();
  expect(editorChrome.theme).toBe(`lp-ide-${editorChrome.appTheme}`);
  expect(editorChrome.options?.renderLineHighlight).toBe('none');
  expect(editorChrome.options?.lineNumbersMinChars).toBe(2);
  expect(editorChrome.options?.scrollbar?.verticalScrollbarSize).toBe(10);
  expect(editorChrome.options?.scrollbar?.horizontalScrollbarSize).toBe(10);
  expect(editorChrome.options?.scrollbar?.useShadows).toBe(false);
});
