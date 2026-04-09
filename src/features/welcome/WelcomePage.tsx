import { useEffect } from 'react';
import { APP_THEMES } from '../../app/themeCatalog';
import { useIdeCommands } from '../../app/useIdeCommands';
import { useSettingsStore } from '../../stores/settingsStore';
import { scheduleNonCriticalTask } from '../editor/editorLoadScheduler';
import { preloadEditorRuntime } from '../editor/editorRuntimeWarmup';
import { useRecentFilesStore } from '../files/recentFilesStore';
import {
  AtomAccentColorIcon,
  AtomDiagramIcon,
  AtomFileIcon,
  AtomFolderOpenIcon,
  AtomPlusIcon,
  AtomPsiIcon,
  AtomTestsIcon,
} from './AtomUiIcons';

interface QuickAction {
  title: string;
  icon: typeof AtomPlusIcon;
  onClick: () => void;
  prewarmEditor?: boolean;
}

interface ReferenceCard {
  title: string;
  icon: typeof AtomPlusIcon;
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
      title: '新建空模型...',
      icon: AtomPlusIcon,
      onClick: createNewModel,
      prewarmEditor: true,
    },
    {
      title: '载入本地模型...',
      icon: AtomFolderOpenIcon,
      onClick: () => void openModel(),
      prewarmEditor: true,
    },
    {
      title: '注入测试案例（生产计划）',
      icon: AtomTestsIcon,
      onClick: insertCompleteExample,
      prewarmEditor: true,
    },
  ];

  const referenceCards: ReferenceCard[] = [
    {
      title: '技术栈与架构',
      icon: AtomDiagramIcon,
      onClick: showArchitectureOverview,
    },
    {
      title: 'LINGO 语法速查',
      icon: AtomPsiIcon,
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
    <div className="welcome-vscode-page">
      <div className="welcome-vscode-shell">
        <header className="welcome-vscode-header">
          <h1 className="welcome-vscode-title">LP Solver IDE</h1>
          <p className="welcome-vscode-subtitle">本地线性规划建模与求解工作台</p>
        </header>

        <div className="welcome-vscode-grid">
          <div className="welcome-vscode-column">
            <section className="welcome-vscode-section">
              <p className="welcome-vscode-eyebrow">开始</p>
              <ul className="welcome-vscode-list">
                {startActions.map((action) => {
                  const Icon = action.icon;

                  return (
                    <li key={action.title}>
                      <button
                        type="button"
                        className="welcome-vscode-link"
                        onClick={action.onClick}
                        onMouseEnter={action.prewarmEditor ? warmEditorRuntime : undefined}
                      >
                        <span className="welcome-vscode-link-main">
                          <Icon className="welcome-vscode-link-icon" width={16} height={16} />
                          <span>{action.title}</span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>

            <section className="welcome-vscode-section">
              <p className="welcome-vscode-eyebrow">最近打开</p>
              {recentFiles.length > 0 ? (
                <ul className="welcome-vscode-list">
                  {recentFiles.slice(0, 5).map((file) => (
                    <li key={file.path}>
                      <button
                        type="button"
                        className="welcome-vscode-recent-link"
                        onClick={() => void openModel(file.path)}
                      >
                        <span className="welcome-vscode-recent-main">
                          <AtomFileIcon className="welcome-vscode-link-icon" width={16} height={16} />
                          <span className="welcome-vscode-recent-name">{file.name}</span>
                        </span>
                        <span className="welcome-vscode-recent-path mono">{file.path}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="welcome-vscode-empty">暂无最近打开的模型。</p>
              )}
            </section>
          </div>

          <div className="welcome-vscode-column">
            <section className="welcome-vscode-section">
              <p className="welcome-vscode-eyebrow">学习与参考</p>
              <ul className="welcome-vscode-list">
                {referenceCards.map((card) => {
                  const Icon = card.icon;

                  return (
                    <li key={card.title}>
                      <button
                        type="button"
                        onClick={card.onClick}
                        className="welcome-vscode-link"
                      >
                        <span className="welcome-vscode-link-main">
                          <Icon className="welcome-vscode-link-icon" width={16} height={16} />
                          <span>{card.title}</span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>

            <section className="welcome-vscode-section">
              <p className="welcome-vscode-eyebrow">外观与主题</p>
              <ul className="welcome-vscode-list" role="list" aria-label="主题选择">
                {APP_THEMES.map((theme) => (
                  <li key={theme.id}>
                    <button
                      type="button"
                      className="welcome-vscode-theme-link"
                      data-active={theme.id === themeId}
                      onClick={() => setThemeId(theme.id)}
                    >
                      <span className="welcome-vscode-theme-main">
                        <AtomAccentColorIcon className="welcome-vscode-link-icon" width={16} height={16} />
                        <span>{theme.label}</span>
                      </span>
                      {theme.id === themeId ? (
                        <span className="welcome-vscode-theme-current">当前</span>
                      ) : null}
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
