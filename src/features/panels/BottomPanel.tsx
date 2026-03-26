import * as ScrollArea from '@radix-ui/react-scroll-area';
import * as Tabs from '@radix-ui/react-tabs';
import clsx from 'clsx';
import { bottomPanelTabs } from '../layout/panelTabs';

export function BottomPanel() {
  return (
    <section className="panel-frame">
      <Tabs.Root className="tab-root" defaultValue="problems">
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
                <div className="panel-body panel-body-compact">
                  <div className="terminal-line terminal-line-strong">{tab.label}</div>
                  <div className="terminal-line">{tab.description}</div>
                  <div className="terminal-line">
                    IDE wiring continues in the next tasks.
                  </div>
                </div>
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
