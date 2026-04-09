import * as ScrollArea from '@radix-ui/react-scroll-area';
import { lazy, Suspense } from 'react';
import { useIdeCommands } from '../../app/useIdeCommands';
import { useLayoutStore } from '../../stores/layoutStore';
import { useRunStore } from '../../stores/runStore';
import { PanelEmptyState } from '../shared/PanelEmptyState';
import { WorkbenchIcon } from '../shared/WorkbenchIcon';
import { getResultStatusLabel, getResultStatusTone } from './resultStatus';

const LazyResultDetails = lazy(async () => {
  const module = await import('./ResultDetails');
  return { default: module.ResultDetails };
});

export function ResultPane() {
  const result = useRunStore((state) => state.result);
  const solveStatus = useRunStore((state) => state.solveStatus);
  const hideResultPane = useLayoutStore((state) => state.hideResultPane);
  const { exportReport } = useIdeCommands();
  const statusLabel = getResultStatusLabel(result?.status ?? solveStatus);
  const statusTone = getResultStatusTone(result?.status ?? solveStatus);
  const isRunning = solveStatus === 'RUNNING' && !result;

  return (
    <aside className="panel-frame result-pane-shell">
      <header className="panel-header result-pane-header">
        <div className="result-pane-heading">
          <div className="result-pane-title-row">
            <p className="eyebrow">结果</p>
            <span className={`status-pill ${statusTone}`}>{statusLabel}</span>
          </div>
          <h2 className="panel-title">求解结果</h2>
          <p className="result-pane-copy">目标值、变量解、敏感性信息与报告导出统一收束在这里。</p>
        </div>
        <div className="panel-actions result-pane-actions">
          <button
            className="icon-button"
            disabled={!result}
            onClick={() => void exportReport()}
            title={result ? '导出报告' : '暂无结果可导出'}
            type="button"
          >
            <WorkbenchIcon name="exportReport" size="sm" />
          </button>
          <button
            aria-label="关闭结果面板"
            className="icon-button"
            onClick={() => hideResultPane()}
            title="关闭结果面板"
            type="button"
          >
            <WorkbenchIcon name="close" size="sm" />
          </button>
        </div>
      </header>
      <ScrollArea.Root className="panel-scroll-root panel-scroll-root-inset">
        <ScrollArea.Viewport className="panel-scroll-viewport">
          <div className="panel-body result-pane-body">
            {result ? (
              <Suspense fallback={<ResultDetailsLoading />}>
                <LazyResultDetails result={result} />
              </Suspense>
            ) : isRunning ? (
              <ResultDetailsLoading />
            ) : (
              <PanelEmptyState
                compact
                description="运行当前模型后，在这里查看目标值、变量解、影子价格与报告导出。"
                iconName="workspace"
                title="等待求解结果"
              />
            )}
          </div>
        </ScrollArea.Viewport>
        <ScrollArea.Scrollbar className="panel-scrollbar" orientation="vertical">
          <ScrollArea.Thumb className="panel-scrollbar-thumb" />
        </ScrollArea.Scrollbar>
      </ScrollArea.Root>
    </aside>
  );
}

function ResultDetailsLoading() {
  return (
    <section className="result-loading" aria-live="polite" role="status">
      <div className="result-loading-summary">
        <span className="status-pill is-running">Solver pipeline</span>
        <p className="result-loading-title">结果面板正在同步</p>
        <p className="result-loading-copy">正在等待求解器回传目标值、解向量与敏感性信息。</p>
      </div>
      <div className="result-loading-grid" aria-hidden="true">
        {Array.from({ length: 5 }, (_, index) => (
          <span className="result-loading-card" key={index} />
        ))}
      </div>
      <div className="result-loading-table" aria-hidden="true">
        {Array.from({ length: 6 }, (_, index) => (
          <span className="result-loading-line" key={index} />
        ))}
      </div>
    </section>
  );
}
