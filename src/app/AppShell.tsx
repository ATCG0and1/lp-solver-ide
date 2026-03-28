import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Group, Panel, Separator } from 'react-resizable-panels';
import { MenuBar } from './MenuBar';
import { EditorPane } from '../features/editor/EditorPane';
import { StatusBar } from './StatusBar';
import { shouldHydrateDeferredPane } from './startupLoadPolicy';
import { markStartupMetric } from './startupMetrics';
import { useLayoutStore } from '../stores/layoutStore';
import { useRunStore } from '../stores/runStore';
import { useWorkspaceStore } from '../stores/workspaceStore';
import { scheduleNonCriticalTask } from '../features/editor/editorLoadScheduler';

const LazyResultPane = lazy(async () => {
  const module = await import('../features/results/ResultPane');
  return { default: module.ResultPane };
});

const LazyBottomPanel = lazy(async () => {
  const module = await import('../features/panels/BottomPanel');
  return { default: module.BottomPanel };
});

export function AppShell() {
  const centerView = useWorkspaceStore((state) => state.centerView);
  const isResultPaneVisible = useLayoutStore((state) => state.isResultPaneVisible);
  const isBottomPaneVisible = useLayoutStore((state) => state.isBottomPaneVisible);
  const result = useRunStore((state) => state.result);
  const problems = useRunStore((state) => state.problems);
  const runLogs = useRunStore((state) => state.runLogs);
  const solveStatus = useRunStore((state) => state.solveStatus);
  const [shouldLoadResultPane, setShouldLoadResultPane] = useState(false);
  const [shouldLoadBottomPanel, setShouldLoadBottomPanel] = useState(false);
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

  return (
    <div className="h-screen w-screen grid grid-rows-[34px_1fr_24px] bg-[#0A0A0A] overflow-hidden text-sm">
      <MenuBar />
      {isBottomPaneVisible ? (
        <Group className="min-h-0 min-w-0" orientation="vertical">
          <Panel defaultSize={73} minSize={48}>
            <WorkbenchMain
              isResultPaneVisible={isResultPaneVisible}
              shouldHydrateDeferredChrome={shouldHydrateDeferredChrome}
              shouldLoadResultPane={shouldLoadResultPane}
            />
          </Panel>
          <Separator className="h-[1px] data-[resize-handle-active]:h-[2px] bg-neutral-800/60 hover:bg-blue-500/50 data-[resize-handle-active]:bg-blue-500 transition-colors cursor-row-resize z-10 w-full" />
          <Panel defaultSize={27} minSize={18} className="bg-[#0f0f0f] border-t border-neutral-800/40">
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
        <div className="min-h-0 min-w-0 flex flex-col">
          <WorkbenchMain
            isResultPaneVisible={isResultPaneVisible}
            shouldHydrateDeferredChrome={shouldHydrateDeferredChrome}
            shouldLoadResultPane={shouldLoadResultPane}
          />
        </div>
      )}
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
      <Panel defaultSize={72} minSize={36} className="bg-[#0A0A0A]">
        <EditorPane />
      </Panel>
      <Separator className="w-[1px] data-[resize-handle-active]:w-[2px] bg-neutral-800/60 hover:bg-blue-500/50 data-[resize-handle-active]:bg-blue-500 transition-colors cursor-col-resize z-10 h-full" />
      <Panel defaultSize={28} minSize={18} className="bg-[#0f0f0f] border-l border-neutral-800/40">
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
    <section className="h-full flex flex-col bg-transparent text-neutral-300">
      <header className="flex-none px-4 py-3 border-b border-neutral-800/40 bg-[#0f0f0f]/80 backdrop-blur">
        <div>
          <p className="text-[11px] font-medium text-neutral-500 uppercase tracking-wider mb-1">结果</p>
          <h2 className="text-sm font-semibold text-neutral-200 m-0 leading-tight">求解结果</h2>
        </div>
      </header>
      <div className="flex-1 p-4 overflow-y-auto text-neutral-400 text-sm flex items-center justify-center">{message}</div>
    </section>
  );
}

function BottomPanelPlaceholder({ message }: { message: string }) {
  return (
    <section className="h-full flex flex-col bg-transparent text-neutral-300">
      <div className="flex-none flex items-center pl-2 pt-2 border-b border-neutral-800/40 bg-[#0A0A0A]">
        <div className="flex gap-1" aria-label="Bottom panel tabs" role="tablist">
          <button aria-selected="true" className="px-3 py-1.5 text-xs font-medium rounded-t-md text-neutral-400 hover:text-neutral-200 hover:bg-neutral-800/50 aria-selected:text-blue-400 aria-selected:bg-[#0f0f0f] aria-selected:border-t aria-selected:border-x aria-selected:border-neutral-800/40 translate-y-[1px]" role="tab" type="button">
            问题
          </button>
          <button aria-selected="false" className="px-3 py-1.5 text-xs font-medium rounded-t-md text-neutral-400 hover:text-neutral-200 hover:bg-neutral-800/50 aria-selected:text-blue-400 aria-selected:bg-[#0f0f0f] aria-selected:border-t aria-selected:border-x aria-selected:border-neutral-800/40 translate-y-[1px]" role="tab" type="button">
            输出
          </button>
          <button aria-selected="false" className="px-3 py-1.5 text-xs font-medium rounded-t-md text-neutral-400 hover:text-neutral-200 hover:bg-neutral-800/50 aria-selected:text-blue-400 aria-selected:bg-[#0f0f0f] aria-selected:border-t aria-selected:border-x aria-selected:border-neutral-800/40 translate-y-[1px]" role="tab" type="button">
            单纯形表
          </button>
        </div>
      </div>
      <div className="flex-1 p-4 overflow-y-auto text-neutral-400 text-sm flex items-center justify-center">{message}</div>
    </section>
  );
}

function PanelLoadingFrame({ message }: { message: string }) {
  return (
    <section className="h-full flex flex-col bg-transparent text-neutral-300">
      <div className="flex-1 p-4 overflow-y-auto text-neutral-400 text-sm flex items-center justify-center">{message}</div>
    </section>
  );
}
