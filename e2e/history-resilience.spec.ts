import { expect, test } from '@playwright/test';

test('opening tableau before any run does not crash the client', async ({ page }) => {
  const pageErrors: string[] = [];
  page.on('pageerror', (error) => {
    pageErrors.push(error.message);
  });

  await page.goto('/', { waitUntil: 'domcontentloaded' });

  await page.getByRole('button', { name: '新建空模型...', exact: true }).click();
  await page.getByRole('button', { name: '查看(V)', exact: true }).click();
  await page.getByText('打开单纯形表', { exact: true }).click();

  await expect(page.getByRole('tab', { name: '单纯形表', exact: true })).toBeVisible();
  await expect(page.getByText('单纯形工作台', { exact: true })).toBeVisible();
  await expect(page.getByText('运行模型后在这里查看单纯形迭代、主元与检验比。', { exact: true })).toBeVisible();
  expect(pageErrors).toEqual([]);
});

test('tableau tab stays rendered when history snapshot references drift out of bounds', async ({
  page,
}) => {
  const pageErrors: string[] = [];
  page.on('pageerror', (error) => {
    pageErrors.push(error.message);
  });

  await page.goto('/', { waitUntil: 'domcontentloaded' });

  await page.evaluate(async () => {
    const [{ useLayoutStore }, { useRunStore }, { useWorkspaceStore }] = await Promise.all([
      import('/src/stores/layoutStore.ts'),
      import('/src/stores/runStore.ts'),
      import('/src/stores/workspaceStore.ts'),
    ]);

    useWorkspaceStore.getState().ensureCenterTab('editor');
    useLayoutStore.getState().showBottomPanel('tableau');
    useRunStore.setState({
      solveStatus: 'OPTIMAL',
      currentStep: 0,
      result: {
        status: 'OPTIMAL',
        history: [
          {
            step: 0,
            phase: 2,
            status: 'RUNNING',
            tableau: [
              [1, 2, 6],
              [0, 0, 0],
            ],
            basisCols: [4],
            enteringVar: 3,
            leavingVar: 4,
            pivotRow: 0,
            pivotCol: 3,
            columnLabels: ['X1', 's1'],
            rowLabels: [],
            objectiveCoefficients: [1, 0],
            basisCostValues: [0],
            rhsValues: [6],
            sigmaValues: [0, 0],
            thetaValues: [6],
            objectiveValue: 0,
            objectiveRowLabel: 'σj',
            description: 'history incomplete',
          },
        ],
        logs: ['history incomplete'],
      },
    });
  });

  await expect(page.getByRole('tab', { name: '单纯形表', exact: true })).toBeVisible({ timeout: 10000 });
  await expect(page.getByText('暂无单纯形表', { exact: true })).toBeVisible();
  await expect(page.getByText('暂无步骤详情', { exact: true })).toBeVisible();
  expect(pageErrors).toEqual([]);
});

test('tableau workbench stays rendered when history contains an empty slot', async ({
  page,
}) => {
  const pageErrors: string[] = [];
  page.on('pageerror', (error) => {
    pageErrors.push(error.message);
  });

  await page.goto('/', { waitUntil: 'domcontentloaded' });

  await page.evaluate(async () => {
    const [{ useLayoutStore }, { useRunStore }, { useWorkspaceStore }] = await Promise.all([
      import('/src/stores/layoutStore.ts'),
      import('/src/stores/runStore.ts'),
      import('/src/stores/workspaceStore.ts'),
    ]);

    useWorkspaceStore.getState().ensureCenterTab('editor');
    useLayoutStore.getState().showBottomPanel('tableau');

    const history = new Array(1);
    useRunStore.setState({
      solveStatus: 'OPTIMAL',
      currentStep: 0,
      result: {
        status: 'OPTIMAL',
        history,
        logs: ['history malformed'],
      },
    });
  });

  await expect(page.getByRole('tab', { name: '单纯形表', exact: true })).toBeVisible({ timeout: 10000 });
  await expect(page.getByText('暂无历史步骤', { exact: true })).toBeVisible();
  await expect(page.getByText('暂无步骤详情', { exact: true })).toBeVisible();
  await expect(page.getByText('暂无单纯形表', { exact: true })).toBeVisible();
  expect(pageErrors).toEqual([]);
});
