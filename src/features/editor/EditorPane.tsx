import { FolderOpen, Play, X } from 'lucide-react';
import { LayoutGroup, motion } from 'framer-motion';
import { lazy, Suspense, useEffect, useState } from 'react';
import { markStartupMetric } from '../../app/startupMetrics';
import { useIdeCommands } from '../../app/useIdeCommands';
import type { CenterView } from '../../stores/workspaceStore';
import { useWorkspaceStore } from '../../stores/workspaceStore';
import { scheduleNonCriticalTask } from './editorLoadScheduler';
import { preloadEditorRuntime } from './editorRuntimeWarmup';
import { WelcomePage } from '../welcome/WelcomePage';
import { ArchitectureOverviewPage } from '../welcome/ArchitectureOverviewPage';
import { SyntaxReferencePage } from '../welcome/SyntaxReferencePage';

const LazyMonacoEditorSurface = lazy(async () => {
  const module = await import('./MonacoEditorSurface');
  return { default: module.MonacoEditorSurface };
});

const LazyRealtimeDiagnosticsBridge = lazy(async () => {
  const module = await import('./RealtimeDiagnosticsBridge');
  return { default: module.RealtimeDiagnosticsBridge };
});

const ACTIVE_TAB_SPRING = {
  type: 'spring',
  stiffness: 500,
  damping: 35,
} as const;

export function EditorPane() {
  const currentFileName = useWorkspaceStore((state) => state.currentFileName);
  const isDirty = useWorkspaceStore((state) => state.isDirty);
  const centerView = useWorkspaceStore((state) => state.centerView);
  const openCenterTabs = useWorkspaceStore((state) => state.openCenterTabs);
  const setCenterView = useWorkspaceStore((state) => state.setCenterView);
  const closeCenterTab = useWorkspaceStore((state) => state.closeCenterTab);
  const { openModel, runModel } = useIdeCommands();
  const [shouldLoadEditor, setShouldLoadEditor] = useState(false);
  const [shouldLoadDiagnostics, setShouldLoadDiagnostics] = useState(false);

  useEffect(() => {
    if (centerView !== 'editor' || shouldLoadEditor) {
      return;
    }

    markStartupMetric('editor-requested');
    setShouldLoadEditor(true);
  }, [centerView, shouldLoadEditor]);

  useEffect(() => {
    if (centerView !== 'editor' || shouldLoadDiagnostics) {
      return;
    }

    const cancel = scheduleNonCriticalTask(() => {
      setShouldLoadDiagnostics(true);
    });

    return cancel;
  }, [centerView, shouldLoadDiagnostics]);

  useEffect(() => {
    if (centerView === 'editor' || shouldLoadEditor) {
      return;
    }

    const cancel = scheduleNonCriticalTask(() => {
      void preloadEditorRuntime();
    });

    return cancel;
  }, [centerView, shouldLoadEditor]);

  return (
    <section className="panel-frame panel-frame-editor editor-pane-shell">
      <div className="editor-chrome">
        <div className="editor-tab-strip">
          <LayoutGroup id="editor-center-tabs">
            <div className="editor-tab-list" role="tablist" aria-label="中心标签页">
              {openCenterTabs.map((tab) => {
                const label = getCenterTabLabel(tab, currentFileName);
                const isActive = centerView === tab;
                const isClosable = openCenterTabs.length > 1;

                return (
                  <div className="editor-tab-shell" key={tab}>
                    <div
                      aria-selected={isActive}
                      className={`editor-tab ui-pressable ${isActive ? 'is-active' : ''}`}
                      onClick={() => setCenterView(tab)}
                      role="tab"
                      tabIndex={isActive ? 0 : -1}
                      onKeyDown={(event) => {
                        if (event.key === 'Enter' || event.key === ' ') {
                          event.preventDefault();
                          setCenterView(tab);
                        }
                      }}
                    >
                      {isActive ? (
                        <motion.div
                          className="editor-tab-highlight"
                          layoutId="active-editor-tab"
                          transition={ACTIVE_TAB_SPRING}
                        />
                      ) : null}
                      <div className="editor-tab-content">
                        <span className="editor-tab-title">{label}</span>
                        {tab === 'editor' && isDirty ? (
                          <span className="editor-tab-dirty" title="存在未保存修改">
                            ●
                          </span>
                        ) : null}
                      </div>
                    </div>
                    {isClosable ? (
                      <button
                        aria-label={`关闭标签页：${label}`}
                        className={`editor-tab-close ui-pressable ${isActive ? 'is-visible' : ''}`}
                        onClick={(event) => {
                          event.stopPropagation();
                          closeCenterTab(tab);
                        }}
                        type="button"
                      >
                        <X size={12} />
                      </button>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </LayoutGroup>
          {centerView === 'editor' ? (
            <div className="panel-actions">
              <button
                aria-label="打开本地模型"
                className="icon-button ui-pressable"
                onClick={() => void openModel()}
                title="打开本地模型"
                type="button"
              >
                <FolderOpen size={14} />
              </button>
              <button
                aria-label="运行当前模型"
                className="run-button run-button-icon ui-pressable"
                onClick={() => void runModel()}
                title="运行当前模型"
                type="button"
              >
                <Play size={14} fill="currentColor" />
              </button>
            </div>
          ) : null}
        </div>
      </div>
      <div className="editor-surface">
        {centerView === 'editor' && shouldLoadDiagnostics ? (
          <Suspense fallback={null}>
            <LazyRealtimeDiagnosticsBridge />
          </Suspense>
        ) : null}
        {centerView === 'welcome' ? (
          <WelcomePage />
        ) : centerView === 'architecture' ? (
          <ArchitectureOverviewPage />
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
  return <div className="editor-loading-placeholder mono">正在加载编辑器...</div>;
}

function getCenterTabLabel(tab: CenterView, currentFileName: string) {
  if (tab === 'welcome') {
    return '欢迎';
  }

  if (tab === 'architecture') {
    return '技术架构';
  }

  if (tab === 'syntax') {
    return '语法速查';
  }

  return currentFileName;
}
