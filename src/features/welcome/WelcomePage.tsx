import { useEffect, type CSSProperties } from 'react';
import {
  BookOpen,
  FilePlus,
  FileText,
  FolderOpen,
  LayoutDashboard,
  Settings,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { APP_THEMES } from '../../app/themeCatalog';
import { useIdeCommands } from '../../app/useIdeCommands';
import { useSettingsStore } from '../../stores/settingsStore';
import { scheduleNonCriticalTask } from '../editor/editorLoadScheduler';
import { preloadEditorRuntime } from '../editor/editorRuntimeWarmup';
import { useRecentFilesStore } from '../files/recentFilesStore';

interface QuickAction {
  title: string;
  description: string;
  icon: LucideIcon;
  onClick: () => void;
  prewarmEditor?: boolean;
}

interface ReferenceCard {
  title: string;
  description: string;
  icon: LucideIcon;
  onClick: () => void;
}

export function WelcomePage() {
  const {
    createNewModel,
    openModel,
    insertCompleteExample,
    showArchitectureOverview,
    showSyntaxReference,
  } = useIdeCommands();
  const recentFiles = useRecentFilesStore((state) => state.recentFiles);
  const themeId = useSettingsStore((state) => state.themeId);
  const setThemeId = useSettingsStore((state) => state.setThemeId);

  const startActions: QuickAction[] = [
    {
      title: '新建空模型',
      description: '从最小 LP 模板开始，直接进入 Monaco 编辑器。',
      icon: FilePlus,
      onClick: createNewModel,
      prewarmEditor: true,
    },
    {
      title: '载入本地模型',
      description: '读取已有 .lpi 或 .txt 文件，继续调试与求解。',
      icon: FolderOpen,
      onClick: () => void openModel(),
      prewarmEditor: true,
    },
    {
      title: '注入测试案例',
      description: '快速打开课程里的生产计划示例，直接观察求解链路。',
      icon: FileText,
      onClick: insertCompleteExample,
      prewarmEditor: true,
    },
  ];

  const referenceCards: ReferenceCard[] = [
    {
      title: '技术栈与架构',
      description: '看清前端壳层、状态管理、求解链路和 Tauri 宿主的真实关系。',
      icon: LayoutDashboard,
      onClick: showArchitectureOverview,
    },
    {
      title: 'LINGO 语法速查',
      description: '查看当前支持的 LINGO-LP 子集、示例模板和数学映射。',
      icon: BookOpen,
      onClick: showSyntaxReference,
    },
  ];

  const warmEditorRuntime = () => {
    void preloadEditorRuntime();
  };

  useEffect(() => {
    void useRecentFilesStore.getState().hydrateRecentFiles();

    const cancel = scheduleNonCriticalTask(() => {
      void preloadEditorRuntime();
    });

    return cancel;
  }, []);

  return (
    <div className="doc-page welcome-page bg-app-bg text-text-main">
      <div className="doc-page-shell welcome-page-shell">
        <header className="doc-page-hero welcome-hero-card">
          <div className="doc-page-hero-copy">
            <p className="doc-page-kicker">LP Solver IDE</p>
            <h1 className="doc-page-title">本地线性规划建模与求解工作台</h1>
            <p className="doc-page-summary">
              当前版本把模型编辑、语法诊断、单纯形求解、结果查看和文件管理收在同一个桌面式界面里，适合课程演示、作业实验和本地调试。
            </p>
          </div>
          <div className="welcome-highlight-grid">
            <article className="welcome-highlight-card">
              <h2>Monaco 编辑器</h2>
              <p>中心区负责源码编辑、标签切换和运行入口，欢迎页阶段按需预热编辑器运行时。</p>
            </article>
            <article className="welcome-highlight-card">
              <h2>内置求解链路</h2>
              <p>前端直接完成 LINGO-LP 编译与单纯形求解，结果同步驱动 Problems、Output 和 Tableau。</p>
            </article>
            <article className="welcome-highlight-card">
              <h2>Tauri 桌面壳</h2>
              <p>文件对话框、文本读写和 recent files 持久化可接入桌面原生能力，浏览器预览也能保持同路体验。</p>
            </article>
          </div>
        </header>

        <div className="welcome-main-grid">
          <div className="welcome-main-column">
            <section className="doc-section welcome-section-card">
              <div className="doc-section-head">
                <div>
                  <p className="doc-section-kicker">Get Started</p>
                  <h2 className="doc-section-title">开始</h2>
                </div>
                <p className="doc-section-summary">先创建、打开或注入一个模型，再进入编辑器继续工作。</p>
              </div>
              <div className="welcome-action-list">
                {startActions.map((action) => {
                  const Icon = action.icon;
                  return (
                    <button
                      key={action.title}
                      type="button"
                      className="welcome-action-button"
                      onClick={action.onClick}
                      onMouseEnter={action.prewarmEditor ? warmEditorRuntime : undefined}
                    >
                      <span className="welcome-action-icon-shell" aria-hidden="true">
                        <Icon className="welcome-action-icon" size={18} />
                      </span>
                      <span className="welcome-action-copy">
                        <span className="welcome-action-title">{action.title}</span>
                        <span className="welcome-action-description">{action.description}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            <section className="doc-section welcome-section-card">
              <div className="doc-section-head">
                <div>
                  <p className="doc-section-kicker">Recent Files</p>
                  <h2 className="doc-section-title">最近打开的模型</h2>
                </div>
                <p className="doc-section-summary">最近文件会在浏览器或 Tauri 本地存储中保留，方便回到上次调试现场。</p>
              </div>
              {recentFiles.length > 0 ? (
                <div className="welcome-recent-list">
                  {recentFiles.slice(0, 5).map((file) => (
                    <button
                      key={file.path}
                      type="button"
                      className="welcome-recent-item"
                      onClick={() => void openModel(file.path)}
                    >
                      <span className="welcome-recent-icon-shell" aria-hidden="true">
                        <FileText className="welcome-recent-icon" size={16} />
                      </span>
                      <span className="welcome-recent-copy">
                        <span className="welcome-recent-name">{file.name}</span>
                        <span className="welcome-recent-path mono">{file.path}</span>
                      </span>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="welcome-empty-state">
                  <p className="welcome-empty-title">暂无最近打开的模型。</p>
                  <p className="welcome-empty-copy">你可以先从左侧新建、打开文件，或注入一个测试案例。</p>
                </div>
              )}
            </section>
          </div>

          <div className="welcome-side-column">
            <section className="doc-section welcome-section-card">
              <div className="doc-section-head">
                <div>
                  <p className="doc-section-kicker">Docs</p>
                  <h2 className="doc-section-title">学习与参考</h2>
                </div>
                <p className="doc-section-summary">两个入口分别解释“怎么写”和“系统是怎么搭起来的”。</p>
              </div>
              <div className="welcome-reference-list">
                {referenceCards.map((card) => {
                  const Icon = card.icon;
                  return (
                    <button
                      key={card.title}
                      type="button"
                      onClick={card.onClick}
                      className="welcome-reference-card"
                    >
                      <span className="welcome-reference-icon-shell" aria-hidden="true">
                        <Icon className="welcome-reference-icon" size={18} />
                      </span>
                      <span className="welcome-reference-copy">
                        <span className="welcome-reference-title">{card.title}</span>
                        <span className="welcome-reference-description">{card.description}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            <section className="doc-section welcome-section-card">
              <div className="doc-section-head">
                <div>
                  <p className="doc-section-kicker">Appearance</p>
                  <h2 className="doc-section-title">外观与主题</h2>
                </div>
                <p className="doc-section-summary">主题切换会同步到界面 token 与 Monaco 颜色方案。</p>
              </div>
              <div className="welcome-theme-list" role="list" aria-label="主题选择">
                {APP_THEMES.map((theme) => {
                  const themeVars = {
                    ['--welcome-theme-swatch-1' as string]: theme.previewSwatches[0],
                    ['--welcome-theme-swatch-2' as string]: theme.previewSwatches[1],
                    ['--welcome-theme-swatch-3' as string]: theme.previewSwatches[2],
                  } as CSSProperties;

                  return (
                    <button
                      key={theme.id}
                      type="button"
                      className="welcome-theme-button"
                      data-active={theme.id === themeId}
                      onClick={() => setThemeId(theme.id)}
                    >
                      <span className="welcome-theme-preview" style={themeVars} aria-hidden="true">
                        <span className="welcome-theme-preview-swatch welcome-theme-preview-swatch-1" />
                        <span className="welcome-theme-preview-swatch welcome-theme-preview-swatch-2" />
                        <span className="welcome-theme-preview-swatch welcome-theme-preview-swatch-3" />
                      </span>
                      <span className="welcome-theme-copy">
                        <span className="welcome-theme-title-row">
                          <Settings className="welcome-theme-title-icon" size={14} aria-hidden="true" />
                          <span className="welcome-theme-title">{theme.label}</span>
                          {theme.id === themeId ? <span className="welcome-theme-badge">当前</span> : null}
                        </span>
                        <span className="welcome-theme-description">{theme.description}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
