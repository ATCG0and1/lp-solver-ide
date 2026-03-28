import * as ScrollArea from '@radix-ui/react-scroll-area';
import * as Tabs from '@radix-ui/react-tabs';
import clsx from 'clsx';
import { X } from 'lucide-react';
import { lazy, Suspense } from 'react';
import type { BottomPanelTab } from '../../domain/model/types';
import { bottomPanelTabs } from '../layout/panelTabs';
import { ProblemsPanel } from './ProblemsPanel';
import { RunLogPanel } from './RunLogPanel';
import { useLayoutStore } from '../../stores/layoutStore';

const LazyHistoryTimeline = lazy(async () => {
  const module = await import('../history/HistoryTimeline');
  return { default: module.HistoryTimeline };
});

const LazyStepInspector = lazy(async () => {
  const module = await import('../history/StepInspector');
  return { default: module.StepInspector };
});

const LazyTableauView = lazy(async () => {
  const module = await import('../history/TableauView');
  return { default: module.TableauView };
});

export function BottomPanel() {
  const bottomPanelTab = useLayoutStore((state) => state.bottomPanelTab);
  const setBottomPanelTab = useLayoutStore((state) => state.setBottomPanelTab);
  const hideBottomPanel = useLayoutStore((state) => state.hideBottomPanel);

  function renderTabContent(tabValue: BottomPanelTab) {
    switch (tabValue) {
      case 'problems':
        return <ProblemsPanel />;
      case 'output':
        return <RunLogPanel />;
      case 'tableau':
        return (
          <Suspense fallback={<PanelLoadingMessage message="正在加载单纯形表..." />}>
            <div className="panel-body panel-body-compact simplex-workspace">
              <LazyHistoryTimeline />
              <LazyStepInspector />
              <LazyTableauView />
            </div>
          </Suspense>
        );
      default:
        return null;
    }
  }

  return (
    <section className="panel-frame">
      <Tabs.Root
        className="tab-root"
        onValueChange={(value) => setBottomPanelTab(value as BottomPanelTab)}
        value={bottomPanelTab}
      >
        <div className="bottom-panel-header">
          <Tabs.List className="tab-list" aria-label="Bottom panel tabs">
            {bottomPanelTabs.map((tab) => (
              <Tabs.Trigger
                key={tab.value}
                className={clsx('tab-trigger')}
                value={tab.value}
              >
                {tab.label}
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
              <X size={14} />
            </button>
          </div>
        </div>
        {bottomPanelTabs.map((tab) => (
          <Tabs.Content key={tab.value} className="tab-content" value={tab.value}>
            <ScrollArea.Root className="panel-scroll-root">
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
  return <div className="panel-body panel-body-compact empty-copy">{message}</div>;
}
