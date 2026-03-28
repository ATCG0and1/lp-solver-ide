import { FolderOpen, Play, X } from 'lucide-react';
import { lazy, Suspense, useEffect, useState } from 'react';
import { markStartupMetric } from '../../app/startupMetrics';
import { useIdeCommands } from '../../app/useIdeCommands';
import type { CenterView } from '../../stores/workspaceStore';
import { useWorkspaceStore } from '../../stores/workspaceStore';
import { scheduleEditorLoad } from './editorLoadScheduler';
import { WelcomePage } from '../welcome/WelcomePage';
import { SyntaxReferencePage } from '../welcome/SyntaxReferencePage';

const LazyMonacoEditorSurface = lazy(async () => {
  const module = await import('./MonacoEditorSurface');
  return { default: module.MonacoEditorSurface };
});

const LazyRealtimeDiagnosticsBridge = lazy(async () => {
  const module = await import('./RealtimeDiagnosticsBridge');
  return { default: module.RealtimeDiagnosticsBridge };
});

export function EditorPane() {
  const currentFileName = useWorkspaceStore((state) => state.currentFileName);
  const isDirty = useWorkspaceStore((state) => state.isDirty);
  const centerView = useWorkspaceStore((state) => state.centerView);
  const openCenterTabs = useWorkspaceStore((state) => state.openCenterTabs);
  const setCenterView = useWorkspaceStore((state) => state.setCenterView);
  const closeCenterTab = useWorkspaceStore((state) => state.closeCenterTab);
  const { openModel, runModel } = useIdeCommands();
  const [shouldLoadEditor, setShouldLoadEditor] = useState(false);

  useEffect(() => {
    if (centerView !== 'editor' || shouldLoadEditor) {
      return;
    }

    const cancel = scheduleEditorLoad(() => {
      markStartupMetric('editor-requested');
      setShouldLoadEditor(true);
    });

    return () => {
      cancel();
    };
  }, [centerView, shouldLoadEditor]);

  return (
    <section className="flex flex-col h-full w-full bg-[#0A0A0A] overflow-hidden">
      <div className="flex-none border-b border-neutral-800 bg-[#0A0A0A]">
        <div className="flex items-center justify-between pr-2">
          <div className="flex" role="tablist" aria-label="中心标签页">
            {openCenterTabs.map((tab) => {
              const label = getCenterTabLabel(tab, currentFileName);
              const isActive = centerView === tab;

              return (
                <div
                  aria-selected={isActive}
                  className={`flex items-center gap-2 px-4 py-2 cursor-pointer border-b-[2px] transition-colors select-none ${
                    isActive
                      ? 'border-indigo-500 text-white bg-[#0A0A0A]'
                      : 'border-transparent text-neutral-400 hover:text-white'
                  }`}
                  key={tab}
                  onClick={() => setCenterView(tab)}
                  role="tab"
                  tabIndex={0}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault();
                      setCenterView(tab);
                    }
                  }}
                >
                  <span className="text-sm">{label}</span>
                  {tab === 'editor' && isDirty ? <span className="text-xs text-indigo-400">●</span> : null}
                  <button
                    aria-label={`关闭标签页：${label}`}
                    className="flex items-center justify-center w-5 h-5 rounded hover:bg-neutral-800 text-neutral-500 hover:text-neutral-300 transition-colors"
                    onClick={(event) => {
                      event.stopPropagation();
                      closeCenterTab(tab);
                    }}
                    type="button"
                  >
                    <X size={12} />
                  </button>
                </div>
              );
            })}
          </div>
          {centerView === 'editor' ? (
            <div className="flex items-center gap-2">
              <button
                aria-label="打开本地模型"
                className="flex items-center justify-center w-7 h-7 rounded hover:bg-neutral-800 text-neutral-400 hover:text-white transition-colors"
                onClick={() => void openModel()}
                title="打开本地模型"
                type="button"
              >
                <FolderOpen size={14} />
              </button>
              <button
                aria-label="运行当前模型"
                className="flex items-center justify-center w-7 h-7 rounded bg-indigo-600/10 hover:bg-indigo-600/20 text-indigo-400 hover:text-indigo-300 transition-colors"
                onClick={() => void runModel()}
                title="运行当前模型"
                type="button"
              >
                <Play size={14} />
              </button>
            </div>
          ) : null}
        </div>
      </div>
      <div className="flex-1 relative overflow-hidden bg-[#0A0A0A]">
        {centerView === 'editor' ? (
          <Suspense fallback={null}>
            <LazyRealtimeDiagnosticsBridge />
          </Suspense>
        ) : null}
        {centerView === 'welcome' ? (
          <WelcomePage />
        ) : centerView === 'syntax' ? (
          <SyntaxReferencePage />
        ) : shouldLoadEditor ? (
          <Suspense fallback={<EditorLoadingPlaceholder />}>
            <LazyMonacoEditorSurface />
          </Suspense>
        ) : (
          <EditorLoadingPlaceholder />
        )}
      </div>
    </section>
  );
}

function EditorLoadingPlaceholder() {
  return (
    <div className="flex items-center justify-center h-full w-full bg-[#0A0A0A] text-neutral-500 font-mono text-sm">
      正在加载编辑器...
    </div>
  );
}

function getCenterTabLabel(tab: CenterView, currentFileName: string) {
  if (tab === 'welcome') {
    return '欢迎';
  }

  if (tab === 'syntax') {
    return '语法速查';
  }

  return currentFileName;
}
