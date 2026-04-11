import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { LayoutDashboard } from 'lucide-react';
import { Group, Panel, Separator } from 'react-resizable-panels';
import { ActivityBar, type ActivityMode } from './ActivityBar';
import { PrimarySidebar } from './PrimarySidebar';
import { MenuBar } from './MenuBar';
import { EditorPane } from '../features/editor/EditorPane';
import { StatusBar } from './StatusBar';
import { shouldHydrateDeferredPane } from './startupLoadPolicy';
import { markStartupMetric } from './startupMetrics';
import { useLayoutStore } from '../stores/layoutStore';
import { useRunStore } from '../stores/runStore';
import { useWorkspaceStore } from '../stores/workspaceStore';
import { scheduleNonCriticalTask } from '../features/editor/editorLoadScheduler';
import { bottomPanelTabs } from '../features/layout/panelTabs';
import { PanelEmptyState } from '../features/shared/PanelEmptyState';
import { CrimsonMatrix } from '../features/themes/CrimsonMatrix';
import { EtherealSnow } from '../features/themes/EtherealSnow';
import { useSettingsStore } from '../stores/settingsStore';

const LazyResultPane = lazy(async () => {
  const module = await import('../features/results/ResultPane');
  return { default: module.ResultPane };
});

const LazyBottomPanel = lazy(async () => {
  const module = await import('../features/panels/BottomPanel');
  return { default: module.BottomPanel };
});

export function AppShell() {
  const themeId = useSettingsStore((state: any) => state.themeId);
  const centerView = useWorkspaceStore((state) => state.centerView);
  const isResultPaneVisible = useLayoutStore((state) => state.isResultPaneVisible);
  const isBottomPaneVisible = useLayoutStore((state) => state.isBottomPaneVisible);
  const result = useRunStore((state) => state.result);
  const problems = useRunStore((state) => state.problems);
  const runLogs = useRunStore((state) => state.runLogs);
  const solveStatus = useRunStore((state) => state.solveStatus);
  const [shouldLoadResultPane, setShouldLoadResultPane] = useState(false);
  const [shouldLoadBottomPanel, setShouldLoadBottomPanel] = useState(false);
  const [activityMode, setActivityMode] = useState<ActivityMode>('explorer');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const shellSettledRef = useRef(false);
  const shouldHydrateDeferredChrome = shouldHydrateDeferredPane({
    centerView,
    hasResult: result !== null,
    hasRuntimeActivity:
      problems.length > 0 || runLogs.length > 0 || solveStatus !== 'IDLE',
  });

  useEffect(() => {
    markStartupMetric('app-shell');
    const cancel = scheduleNonCriticalTask(() => {
      shellSettledRef.current = true;
    });

    return cancel;
  }, []);

  useEffect(() => {
    if (!isResultPaneVisible || shouldLoadResultPane || !shouldHydrateDeferredChrome) {
      return;
    }

    if (shellSettledRef.current) {
      setShouldLoadResultPane(true);
      return;
    }

    const cancel = scheduleNonCriticalTask(() => {
      setShouldLoadResultPane(true);
    });

    return cancel;
  }, [isResultPaneVisible, shouldHydrateDeferredChrome, shouldLoadResultPane]);

  useEffect(() => {
    if (!isBottomPaneVisible || shouldLoadBottomPanel || !shouldHydrateDeferredChrome) {
      return;
    }

    if (shellSettledRef.current) {
      setShouldLoadBottomPanel(true);
      return;
    }

    const cancel = scheduleNonCriticalTask(() => {
      setShouldLoadBottomPanel(true);
    });

    return cancel;
  }, [isBottomPaneVisible, shouldHydrateDeferredChrome, shouldLoadBottomPanel]);

  const handleActivityChange = (nextMode: ActivityMode) => {
    if (nextMode === activityMode) {
      setIsSidebarCollapsed((collapsed) => !collapsed);
      return;
    }

    setActivityMode(nextMode);
    setIsSidebarCollapsed(false);
  };

  return (
    <div className="app-shell text-sm">
      {themeId === 'crimson-matrix' && <CrimsonMatrix />}
      {themeId === 'aether-aurora' && <EtherealSnow />}
      <MenuBar />
      <div className="workspace-shell workspace-shell-static">
        <div
          className="workbench-row"
          data-sidebar-collapsed={isSidebarCollapsed ? 'true' : 'false'}
        >
          <ActivityBar activeMode={activityMode} onChange={handleActivityChange} />
          <PrimarySidebar activityMode={activityMode} isCollapsed={isSidebarCollapsed} />
          <div className="workspace-main">
            {isBottomPaneVisible ? (
              <Group className="min-h-0 min-w-0" orientation="vertical">
                <Panel className="workspace-main" defaultSize={73} minSize={48}>
                  <WorkbenchMain
                    isResultPaneVisible={isResultPaneVisible}
                    shouldHydrateDeferredChrome={shouldHydrateDeferredChrome}
                    shouldLoadResultPane={shouldLoadResultPane}
                  />
                </Panel>
                <Separator className="resize-handle resize-handle-row" />
                <Panel
                  defaultSize={27}
                  minSize={18}
                  className="workspace-main border-t border-panel-border"
                >
                  {shouldLoadBottomPanel ? (
                    <Suspense fallback={<PanelLoadingFrame message="正在加载底部面板..." />}>
                      <LazyBottomPanel />
                    </Suspense>
                  ) : (
                    <BottomPanelPlaceholder
                      message={
                        shouldHydrateDeferredChrome
                          ? '正在准备底部面板...'
                          : '欢迎页阶段暂不加载底部工作台。进入编辑器后再激活。'
                      }
                    />
                  )}
                </Panel>
              </Group>
            ) : (
              <div className="workspace-main workspace-main-single">
                <WorkbenchMain
                  isResultPaneVisible={isResultPaneVisible}
                  shouldHydrateDeferredChrome={shouldHydrateDeferredChrome}
                  shouldLoadResultPane={shouldLoadResultPane}
                />
              </div>
            )}
          </div>
        </div>
      </div>
      <StatusBar />
    </div>
  );
}

function WorkbenchMain({
  isResultPaneVisible,
  shouldHydrateDeferredChrome,
  shouldLoadResultPane,
}: {
  isResultPaneVisible: boolean;
  shouldHydrateDeferredChrome: boolean;
  shouldLoadResultPane: boolean;
}) {
  if (!isResultPaneVisible) {
    return (
      <div className="h-full w-full flex">
        <EditorPane />
      </div>
    );
  }

  return (
    <Group className="h-full w-full" orientation="horizontal">
      <Panel defaultSize={72} minSize={36} className="workspace-main">
        <EditorPane />
      </Panel>
      <Separator className="resize-handle resize-handle-col" />
      <Panel defaultSize={28} minSize={18} className="workspace-main border-l border-panel-border">
        {shouldLoadResultPane ? (
          <Suspense fallback={<PanelLoadingFrame message="正在加载结果面板..." />}>
            <LazyResultPane />
          </Suspense>
        ) : (
          <ResultPanePlaceholder
            message={
              shouldHydrateDeferredChrome
                ? '正在准备结果面板...'
                : '欢迎页阶段暂不加载结果模块。进入编辑器或运行模型后再激活。'
            }
          />
        )}
      </Panel>
    </Group>
  );
}

function ResultPanePlaceholder({ message }: { message: string }) {
  return (
    <section className="panel-frame result-pane-shell">
      <header className="panel-header">
        <div>
          <p className="eyebrow">结果</p>
          <h2 className="panel-title">求解结果</h2>
        </div>
      </header>
      <div className="panel-body">
        <PanelEmptyState
          compact
          description={message}
          icon={LayoutDashboard}
          title="结果面板"
        />
      </div>
    </section>
  );
}

function BottomPanelPlaceholder({ message }: { message: string }) {
  return (
    <section className="panel-frame bottom-panel-shell">
      <div className="bottom-panel-header">
        <div className="tab-list" aria-label="Bottom panel tabs" role="tablist">
          {bottomPanelTabs.map((tab, index) => (
            <button
              aria-selected={index === 0}
              className="tab-trigger"
              data-state={index === 0 ? 'active' : 'inactive'}
              key={tab.value}
              role="tab"
              type="button"
            >
              <tab.icon aria-hidden="true" className="tab-trigger-icon" size={14} />
              <span className="tab-trigger-label">{tab.label}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="panel-body">
        <PanelEmptyState
          compact
          description={message}
          icon={LayoutDashboard}
          title="底部工作台"
        />
      </div>
    </section>
  );
}

function PanelLoadingFrame({ message }: { message: string }) {
  return (
    <section className="panel-frame">
      <div className="panel-body">
        <PanelEmptyState
          compact
          description={message}
          icon={LayoutDashboard}
          title="工作台"
        />
      </div>
    </section>
  );
}
