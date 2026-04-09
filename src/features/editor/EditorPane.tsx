import { LayoutGroup, motion } from 'framer-motion';
import { lazy, Suspense, useEffect, useState } from 'react';
import { markStartupMetric } from '../../app/startupMetrics';
import { useIdeCommands } from '../../app/useIdeCommands';
import type { CenterView } from '../../stores/workspaceStore';
import { useWorkspaceStore } from '../../stores/workspaceStore';
import { WorkbenchIcon } from '../shared/WorkbenchIcon';
import { scheduleNonCriticalTask } from './editorLoadScheduler';
import { preloadEditorRuntime } from './editorRuntimeWarmup';
import { ArchitectureOverviewPage } from '../welcome/ArchitectureOverviewPage';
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

const ACTIVE_TAB_SPRING = {
  type: 'spring',
  stiffness: 500,
  damping: 35,
} as const;

const EDITOR_LOADING_LINE_VARIANTS = ['is-long', 'is-medium', 'is-short', 'is-medium', 'is-long'] as const;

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
      <EditorChrome
        centerView={centerView}
        closeCenterTab={closeCenterTab}
        currentFileName={currentFileName}
        isDirty={isDirty}
        onOpenModel={openModel}
        onRunModel={runModel}
        openCenterTabs={openCenterTabs}
        setCenterView={setCenterView}
      />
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

interface EditorChromeProps {
  centerView: CenterView;
  closeCenterTab: (view: CenterView) => void;
  currentFileName: string;
  isDirty: boolean;
  onOpenModel: () => void | Promise<void>;
  onRunModel: () => void | Promise<void>;
  openCenterTabs: CenterView[];
  setCenterView: (view: CenterView) => void;
}

export function EditorChrome({
  centerView,
  closeCenterTab,
  currentFileName,
  isDirty,
  onOpenModel,
  onRunModel,
  openCenterTabs,
  setCenterView,
}: EditorChromeProps) {
  return (
    <div className="editor-chrome">
      <div className="editor-tab-rail">
        <LayoutGroup id="editor-center-tabs">
          <div className="editor-tab-list" role="tablist" aria-label="中心标签页">
            {openCenterTabs.map((tab) => {
              const label = getCenterTabLabel(tab, currentFileName);
              const meta = getCenterTabMeta(tab);
              const isActive = centerView === tab;
              const isClosable = openCenterTabs.length > 1;

              return (
                <div className="editor-tab-shell" key={tab}>
                  <button
                    aria-selected={isActive}
                    className={`editor-tab ui-pressable ${isActive ? 'is-active' : ''}`}
                    onClick={() => setCenterView(tab)}
                    role="tab"
                    tabIndex={isActive ? 0 : -1}
                    type="button"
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
                      <span className="editor-tab-meta">{meta}</span>
                    </div>
                    {tab === 'editor' && isDirty ? (
                      <span className="editor-tab-state mono" title="存在未保存修改">
                        dirty
                      </span>
                    ) : null}
                  </button>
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
                      <WorkbenchIcon name="close" size="xs" />
                    </button>
                  ) : null}
                </div>
              );
            })}
          </div>
        </LayoutGroup>
        <div className="editor-toolbar">
          {centerView === 'editor' ? (
            <>
              <span className="editor-toolbar-filename mono">{currentFileName}</span>
              <div className="editor-toolbar-group">
                <button
                  aria-label="打开本地模型"
                  className="icon-button ui-pressable"
                  onClick={() => void onOpenModel()}
                  title="打开本地模型"
                  type="button"
                >
                  <WorkbenchIcon name="openModel" size="sm" />
                </button>
                <button
                  aria-label="运行当前模型"
                  className="run-button run-button-icon ui-pressable editor-toolbar-run"
                  onClick={() => void onRunModel()}
                  title="运行当前模型"
                  type="button"
                >
                  <WorkbenchIcon name="runModel" size="sm" />
                </button>
              </div>
            </>
          ) : (
            <div className="editor-toolbar-meta">
              <span className="editor-toolbar-label">{getToolbarLabel(centerView)}</span>
              <span className="editor-toolbar-copy">{getToolbarCopy(centerView)}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function EditorLoadingPlaceholder() {
  return (
    <div className="editor-loading-state" aria-live="polite" role="status">
      <div aria-hidden="true" className="editor-loading-ruler">
        {Array.from({ length: 5 }, (_, index) => (
          <span className="editor-loading-number mono" key={index}>
            {String(index + 1).padStart(2, '0')}
          </span>
        ))}
      </div>
      <div className="editor-loading-body">
        <div className="editor-loading-banner">
          <span className="status-pill is-running">Monaco runtime</span>
          <p className="editor-loading-title">编辑器预热中</p>
          <p className="editor-loading-copy">正在挂载语言服务、主题同步与诊断桥。</p>
        </div>
        <div className="editor-loading-code" aria-hidden="true">
          {EDITOR_LOADING_LINE_VARIANTS.map((variant, index) => (
            <span className={`editor-loading-line ${variant}`} key={`${variant}-${index}`} />
          ))}
        </div>
      </div>
    </div>
  );
}

function getCenterTabLabel(tab: CenterView, currentFileName: string) {
  if (tab === 'welcome') {
    return '欢迎';
  }

  if (tab === 'syntax') {
    return '语法参考';
  }

  if (tab === 'architecture') {
    return '技术栈与架构';
  }

  return currentFileName;
}

function getCenterTabMeta(tab: CenterView) {
  if (tab === 'welcome') {
    return 'launchpad';
  }

  if (tab === 'architecture') {
    return 'system brief';
  }

  if (tab === 'syntax') {
    return 'reference';
  }

  return 'workspace';
}

function getToolbarLabel(tab: CenterView) {
  if (tab === 'welcome') {
    return '工作台入口';
  }

  if (tab === 'architecture') {
    return '系统蓝图';
  }

  if (tab === 'syntax') {
    return '语法手册';
  }

  return '当前文档';
}

function getToolbarCopy(tab: CenterView) {
  if (tab === 'welcome') {
    return '从样例、最近文件和主题画廊进入主工作流。';
  }

  if (tab === 'architecture') {
    return '查看编译、求解与结果映射如何穿过整个工作台。';
  }

  if (tab === 'syntax') {
    return '快速对照课程语法、变量域和路由边界。';
  }

  return '编辑当前模型并直接联动求解。';
}
