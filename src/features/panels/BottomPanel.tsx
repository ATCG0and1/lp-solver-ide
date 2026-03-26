import * as ScrollArea from '@radix-ui/react-scroll-area';
import * as Tabs from '@radix-ui/react-tabs';
import clsx from 'clsx';
import type { BottomPanelTab } from '../../domain/model/types';
import { HistoryTimeline } from '../history/HistoryTimeline';
import { StepInspector } from '../history/StepInspector';
import { TableauView } from '../history/TableauView';
import { bottomPanelTabs } from '../layout/panelTabs';
import { ProblemsPanel } from './ProblemsPanel';
import { RunLogPanel } from './RunLogPanel';
import { useLayoutStore } from '../../stores/layoutStore';

export function BottomPanel() {
  const bottomPanelTab = useLayoutStore((state) => state.bottomPanelTab);
  const setBottomPanelTab = useLayoutStore((state) => state.setBottomPanelTab);

  return (
    <section className="panel-frame">
      <Tabs.Root
        className="tab-root"
        onValueChange={(value) => setBottomPanelTab(value as BottomPanelTab)}
        value={bottomPanelTab}
      >
        <div className="panel-header panel-header-tight">
          <div>
            <p className="eyebrow">Diagnostics</p>
            <h2 className="panel-title">Bottom Panel</h2>
          </div>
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
        </div>
        {bottomPanelTabs.map((tab) => (
          <Tabs.Content key={tab.value} className="tab-content" value={tab.value}>
            <ScrollArea.Root className="scroll-root">
              <ScrollArea.Viewport className="scroll-viewport">
                {tab.value === 'problems' ? (
                  <ProblemsPanel />
                ) : tab.value === 'run-log' ? (
                  <RunLogPanel />
                ) : tab.value === 'tableau' ? (
                  <div className="panel-body panel-body-compact">
                    <TableauView />
                  </div>
                ) : tab.value === 'history' ? (
                  <div className="history-layout">
                    <HistoryTimeline />
                    <StepInspector />
                  </div>
                ) : (
                  <div className="panel-body panel-body-compact">
                    <div className="terminal-line terminal-line-strong">{tab.label}</div>
                    <div className="terminal-line">{tab.description}</div>
                    <div className="terminal-line">
                      IDE wiring continues in the next tasks.
                    </div>
                  </div>
                )}
              </ScrollArea.Viewport>
              <ScrollArea.Scrollbar className="scrollbar" orientation="vertical">
                <ScrollArea.Thumb className="scrollbar-thumb" />
              </ScrollArea.Scrollbar>
            </ScrollArea.Root>
          </Tabs.Content>
        ))}
      </Tabs.Root>
    </section>
  );
}
