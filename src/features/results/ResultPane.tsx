import * as ScrollArea from '@radix-ui/react-scroll-area';
import { FileOutput, LayoutDashboard, X } from 'lucide-react';
import { lazy, Suspense } from 'react';
import { useIdeCommands } from '../../app/useIdeCommands';
import { useLayoutStore } from '../../stores/layoutStore';
import { useRunStore } from '../../stores/runStore';
import { PanelEmptyState } from '../shared/PanelEmptyState';

const LazyResultDetails = lazy(async () => {
  const module = await import('./ResultDetails');
  return { default: module.ResultDetails };
});

export function ResultPane() {
  const result = useRunStore((state) => state.result);
  const hideResultPane = useLayoutStore((state) => state.hideResultPane);
  const { exportReport } = useIdeCommands();

  return (
    <aside className="panel-frame result-pane-shell">
      <header className="panel-header">
        <div>
          <p className="eyebrow">结果</p>
          <h2 className="panel-title">求解结果</h2>
        </div>
        <div className="panel-actions">
          <button
            className="icon-button"
            disabled={!result}
            onClick={() => void exportReport()}
            title={result ? '导出报告' : '暂无结果可导出'}
            type="button"
          >
            <FileOutput size={14} />
          </button>
          <button
            aria-label="关闭结果面板"
            className="icon-button"
            onClick={() => hideResultPane()}
            title="关闭结果面板"
            type="button"
          >
            <X size={14} />
          </button>
        </div>
      </header>
      <ScrollArea.Root className="panel-scroll-root panel-scroll-root-inset">
        <ScrollArea.Viewport className="panel-scroll-viewport">
          <div className="panel-body">
            {result ? (
              <Suspense fallback={<p className="empty-copy">正在加载结果视图...</p>}>
                <LazyResultDetails result={result} />
              </Suspense>
            ) : (
              <PanelEmptyState
                compact
                description="运行当前模型后，在这里查看目标值、变量解、影子价格与报告导出。"
                icon={LayoutDashboard}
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
