import { useEffect } from 'react';
import {
  BookOpen,
  FilePlus,
  FileText,
  FolderOpen,
  GraduationCap,
  Palette,
  Settings,
} from 'lucide-react';
import { APP_THEMES } from '../../app/themeCatalog';
import { useIdeCommands } from '../../app/useIdeCommands';
import { useSettingsStore } from '../../stores/settingsStore';
import { scheduleNonCriticalTask } from '../editor/editorLoadScheduler';
import { preloadEditorRuntime } from '../editor/editorRuntimeWarmup';
import { useRecentFilesStore } from '../files/recentFilesStore';
import { welcomeActionCards } from './welcomeContent';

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

  const walkthroughCards = [
    {
      title: '本项目技术栈与架构介绍',
      description:
        '从 React / Tauri / Monaco / Rust / HiGHS 到编译流水线与双引擎路由，一页看清这个工作台如何兼顾课程教学与桌面原生求解迁移。',
      icon: Settings,
      onClick: showArchitectureOverview,
    },
    {
      title: 'LINGO 语法参考手册',
      description:
        '覆盖 MODEL / SETS / DATA / @SUM / @FOR 以及 @BIN / @GIN / @FREE / @BND，并明确哪些模型走内置单纯形，哪些进入 HiGHS 路线。',
      icon: BookOpen,
      onClick: showSyntaxReference,
    },
    {
      title: '集合与外部数据注入',
      description:
        '直接注入一套包含集合、数据卡片与工厂产能约束的标准样例，快速感受语义展开、模型实例化与结果联动。',
      icon: FileText,
      onClick: insertCompleteExample,
      prewarmEditor: true,
    },
  ];

  const startActions = [
    {
      title: '新建运筹学模型',
      description: '从空白模板开始，直接进入编辑器和诊断联动工作流。',
      meta: '空白文档 · 直接进入编辑器',
      icon: FilePlus,
      onClick: createNewModel,
      prewarmEditor: true,
    },
    {
      title: '载入题目案例',
      description: '打开本地 `.lpi` 文件，并自动加入最近打开列表。',
      meta: '本地文件 · 最近打开可追溯',
      icon: FolderOpen,
      onClick: () => void openModel(),
      prewarmEditor: true,
    },
    {
      title: '插入完整样例',
      description: '一键注入集合、数据与约束俱全的标准生产计划模型。',
      meta: '集合数据 + 约束联动 + 结果映射',
      icon: FileText,
      onClick: insertCompleteExample,
      prewarmEditor: true,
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
    <div className="welcome-shell">
      <section className="welcome-hero">
        <div className="welcome-hero-grid">
          <div className="welcome-hero-main">
            <div className="welcome-hero-headline">
              <p className="welcome-kicker">LP Solver IDE Workbench</p>
              <span className="status-pill is-running">Desktop modeling studio</span>
            </div>
            <h1 className="welcome-title">把建模、编译、求解与单纯形推演，收束到一个连续的课程工作台里。</h1>
            <p className="welcome-copy">
              项目采用“前端 LINGO 编译器 + 双引擎求解路线”的结构：plain continuous LP
              保留内置单纯形与教学型 tableau，变量域与边界则沿着 HiGHS 原生桌面通道继续推进。
            </p>
            <div className="welcome-actions">
              <button
                className="welcome-primary-action ui-pressable"
                onClick={createNewModel}
                onFocus={warmEditorRuntime}
                onMouseEnter={warmEditorRuntime}
                type="button"
              >
                <FilePlus className="welcome-inline-icon" />
                新建运筹学模型
              </button>
              <button
                className="welcome-secondary-action ui-pressable"
                onClick={() => void openModel()}
                onFocus={warmEditorRuntime}
                onMouseEnter={warmEditorRuntime}
                type="button"
              >
                <FolderOpen className="welcome-inline-icon" />
                打开本地模型
              </button>
              <button
                className="welcome-secondary-action ui-pressable"
                onClick={showArchitectureOverview}
                type="button"
              >
                <Settings className="welcome-inline-icon" />
                查看技术栈与架构
              </button>
              <button className="ghost-button ui-pressable" onClick={showSyntaxReference} type="button">
                <BookOpen className="welcome-inline-icon" />
                打开语法参考
              </button>
            </div>
          </div>
          <div className="welcome-hero-metrics">
            {welcomeActionCards.map((card, index) => (
              <article className="welcome-hero-metric-card" key={card.title}>
                <span className="welcome-hero-metric-index">0{index + 1}</span>
                <div className="welcome-hero-metric-body">
                  <h2 className="welcome-panel-title">{card.title}</h2>
                  <p className="welcome-panel-copy">{card.description}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="welcome-panel welcome-launchpad">
        <div className="section-header welcome-section-header">
          <div>
            <p className="eyebrow">Launchpad</p>
            <h2 className="welcome-panel-title">工作台启动</h2>
          </div>
          <p className="welcome-section-copy">从空白模型、课程样例和最近文件进入同一条建模—求解—诊断主路径。</p>
        </div>
        <div className="welcome-launchpad-grid">
          <section className="welcome-subpanel">
            <div className="section-header">
              <div>
                <p className="eyebrow">开始</p>
                <h3 className="welcome-panel-title">进入求解主工作流</h3>
              </div>
            </div>
            <div className="welcome-action-list">
              {startActions.map((action) => {
                const Icon = action.icon;

                return (
                  <button
                    className="welcome-action-row ui-pressable"
                    key={action.title}
                    onClick={action.onClick}
                    onFocus={action.prewarmEditor ? warmEditorRuntime : undefined}
                    onMouseEnter={action.prewarmEditor ? warmEditorRuntime : undefined}
                    type="button"
                  >
                    <span className="welcome-action-icon">
                      <Icon size={16} />
                    </span>
                    <span className="welcome-action-copy">
                      <span className="welcome-action-title">{action.title}</span>
                      <span className="welcome-action-description">{action.description}</span>
                    </span>
                    <span className="welcome-action-meta mono">{action.meta}</span>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="welcome-subpanel">
            <div className="section-header">
              <div>
                <p className="eyebrow">最近</p>
                <h3 className="welcome-panel-title">最近打开的模型</h3>
              </div>
            </div>
            {recentFiles.length > 0 ? (
              <div className="welcome-file-list">
                {recentFiles.slice(0, 4).map((file) => (
                  <button
                    className="welcome-file-row ui-pressable"
                    key={file.path}
                    onClick={() => void openModel(file.path)}
                    onFocus={warmEditorRuntime}
                    onMouseEnter={warmEditorRuntime}
                    title={file.path}
                    type="button"
                  >
                    <FileText className="welcome-inline-icon" />
                    <span className="welcome-action-copy">
                      <span className="welcome-action-title">{file.name}</span>
                      <span className="welcome-file-meta">{file.path}</span>
                    </span>
                  </button>
                ))}
              </div>
            ) : (
              <p className="welcome-panel-copy">暂无最近打开的模型文件。打开一次本地 `.lpi` 文件后会自动进入这里。</p>
            )}
          </section>
        </div>
      </section>

      <div className="welcome-grid">
        <section className="welcome-panel">
          <div className="section-header">
            <div>
              <p className="eyebrow">学习路径</p>
              <h2 className="welcome-panel-title">从架构到语法再到可视化调试</h2>
            </div>
            <GraduationCap size={16} />
          </div>
          <div className="syntax-summary-grid">
            {walkthroughCards.map((card) => {
              const Icon = card.icon;

              return (
                <button
                  className="welcome-action-tile ui-pressable"
                  key={card.title}
                  onClick={card.onClick}
                  onFocus={card.prewarmEditor ? warmEditorRuntime : undefined}
                  onMouseEnter={card.prewarmEditor ? warmEditorRuntime : undefined}
                  type="button"
                >
                  <div className="section-header">
                    <h3 className="welcome-panel-title">{card.title}</h3>
                    <Icon size={16} />
                  </div>
                  <p className="welcome-panel-copy">{card.description}</p>
                </button>
              );
            })}
          </div>
        </section>

        <section className="welcome-panel">
          <div className="section-header">
            <div>
              <p className="eyebrow">主题</p>
              <h2 className="welcome-panel-title">同一套主题，同时驱动 UI 与编辑器</h2>
            </div>
            <Palette size={16} />
          </div>
          <p className="welcome-panel-copy">
            这里的主题卡片已经接入新主题引擎。切换后会立即同步到整个工作台和 Monaco。
          </p>
          <div className="welcome-theme-grid">
            {APP_THEMES.map((theme) => (
              <button
                className={`theme-preview-card ui-pressable ${theme.id === themeId ? 'is-active' : ''}`}
                key={theme.id}
                onClick={() => setThemeId(theme.id)}
                type="button"
              >
                <div className="theme-preview-swatches" aria-hidden="true">
                  {theme.previewSwatches.map((swatch) => (
                    <span
                      className="theme-preview-swatch"
                      key={`${theme.id}-${swatch}`}
                      style={{ background: swatch }}
                    />
                  ))}
                </div>
                <div className="welcome-theme-meta">
                  <span className="theme-preview-title">{theme.label}</span>
                  {theme.id === themeId ? <span className="status-pill">当前主题</span> : null}
                </div>
                <p className="theme-preview-copy">{theme.description}</p>
              </button>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
