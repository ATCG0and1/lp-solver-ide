import * as ScrollArea from '@radix-ui/react-scroll-area';
import * as Tabs from '@radix-ui/react-tabs';
import clsx from 'clsx';
import { lazy, Suspense } from 'react';
import type { BottomPanelTab } from '../../domain/model/types';
import { useLayoutStore } from '../../stores/layoutStore';
import { useRunStore } from '../../stores/runStore';
import { bottomPanelTabs } from '../layout/panelTabs';
import { PanelEmptyState } from '../shared/PanelEmptyState';
import { WorkbenchIcon } from '../shared/WorkbenchIcon';
import { ProblemsPanel } from './ProblemsPanel';
import { RunLogPanel } from './RunLogPanel';

const LazySimplexWorkbench = lazy(async () => {
  const module = await import('../history/SimplexWorkbench');
  return { default: module.SimplexWorkbench };
});

export function BottomPanel() {
  const bottomPanelTab = useLayoutStore((state) => state.bottomPanelTab);
  const setBottomPanelTab = useLayoutStore((state) => state.setBottomPanelTab);
  const hideBottomPanel = useLayoutStore((state) => state.hideBottomPanel);
  const problems = useRunStore((state) => state.problems);
  const runLogs = useRunStore((state) => state.runLogs);
  const historyCount = useRunStore((state) => state.result?.history.length ?? 0);

  const tabCounts: Record<BottomPanelTab, number> = {
    problems: problems.length,
    output: runLogs.length,
    tableau: historyCount,
  };

  function renderTabContent(tabValue: BottomPanelTab) {
    switch (tabValue) {
      case 'problems':
        return <ProblemsPanel />;
      case 'output':
        return <RunLogPanel />;
      case 'tableau':
        return (
          <Suspense fallback={<PanelLoadingMessage message="正在加载单纯形表..." />}>
            <LazySimplexWorkbench />
          </Suspense>
        );
      default:
        return null;
    }
  }

  return (
    <section className="panel-frame bottom-panel-shell">
      <Tabs.Root
        className="tab-root"
        onValueChange={(value) => setBottomPanelTab(value as BottomPanelTab)}
        value={bottomPanelTab}
      >
        <div className="bottom-panel-header">
          <div className="bottom-panel-heading">
            <div className="bottom-panel-heading-row">
              <p className="eyebrow">Dock</p>
              <span className="bottom-panel-summary mono">
                {getBottomPanelCountLabel(bottomPanelTab, tabCounts[bottomPanelTab])}
              </span>
            </div>
            <h2 className="panel-title">底部工作台</h2>
            <p className="bottom-panel-copy">{getBottomPanelDescription(bottomPanelTab)}</p>
          </div>
          <div className="bottom-panel-header-main">
            <Tabs.List className="tab-list bottom-tab-list" aria-label="Bottom panel tabs">
              {bottomPanelTabs.map((tab) => (
                <Tabs.Trigger
                  key={tab.value}
                  className={clsx('tab-trigger bottom-tab-trigger')}
                  value={tab.value}
                >
                  <WorkbenchIcon className="tab-trigger-icon" name={tab.iconName} size="sm" />
                  <span className="tab-trigger-label">{tab.label}</span>
                  <span className="tab-trigger-count mono">{tabCounts[tab.value as BottomPanelTab]}</span>
                </Tabs.Trigger>
              ))}
            </Tabs.List>
            <div className="panel-actions bottom-panel-actions">
              <button
                aria-label="关闭底部面板"
                className="icon-button"
                onClick={() => hideBottomPanel()}
                title="关闭底部面板"
                type="button"
              >
                <WorkbenchIcon name="close" size="sm" />
              </button>
            </div>
          </div>
        </div>
        {bottomPanelTabs.map((tab) => (
          <Tabs.Content key={tab.value} className="tab-content bottom-panel-content" value={tab.value}>
            <ScrollArea.Root className="panel-scroll-root panel-scroll-root-inset">
              <ScrollArea.Viewport className="panel-scroll-viewport">
                {renderTabContent(tab.value as BottomPanelTab)}
              </ScrollArea.Viewport>
              <ScrollArea.Scrollbar className="panel-scrollbar" orientation="vertical">
                <ScrollArea.Thumb className="panel-scrollbar-thumb" />
              </ScrollArea.Scrollbar>
            </ScrollArea.Root>
          </Tabs.Content>
        ))}
      </Tabs.Root>
    </section>
  );
}

function PanelLoadingMessage({ message }: { message: string }) {
  return (
    <div className="panel-body panel-body-compact">
      <PanelEmptyState
        compact
        description={message}
        iconName="workspace"
        title="底部工作台"
      />
    </div>
  );
}

function getBottomPanelDescription(tab: BottomPanelTab) {
  switch (tab) {
    case 'problems':
      return '聚焦编译与运行阶段的问题清单，并支持从列表直接回跳源码。';
    case 'output':
      return '顺序查看求解输出流，确认编译、路由与求解器反馈链路。';
    case 'tableau':
      return '进入教学型单纯形工作台，浏览每一步表变换与主元路径。';
    default:
      return '底部工作台。';
  }
}

function getBottomPanelCountLabel(tab: BottomPanelTab, count: number) {
  switch (tab) {
    case 'problems':
      return `${count} 项问题`;
    case 'output':
      return `${count} 行输出`;
    case 'tableau':
      return `${count} 步快照`;
    default:
      return `${count} 项`;
  }
}
