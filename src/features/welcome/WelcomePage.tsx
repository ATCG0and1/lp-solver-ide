import { useEffect } from 'react';
import { BookOpen, FilePlus, FileText, FolderOpen, Settings } from 'lucide-react';
import { APP_THEMES } from '../../app/themeCatalog';
import { useIdeCommands } from '../../app/useIdeCommands';
import { useSettingsStore } from '../../stores/settingsStore';
import { scheduleNonCriticalTask } from '../editor/editorLoadScheduler';
import { preloadEditorRuntime } from '../editor/editorRuntimeWarmup';
import { useRecentFilesStore } from '../files/recentFilesStore';

export function WelcomePage() {
  const { createNewModel, openModel, insertCompleteExample, showSyntaxReference } = useIdeCommands();
  const recentFiles = useRecentFilesStore((state) => state.recentFiles);
  const themeId = useSettingsStore((state) => state.themeId);
  const setThemeId = useSettingsStore((state) => state.setThemeId);

  const startActions = [
    {
      title: '新建空模型...',
      icon: FilePlus,
      onClick: createNewModel,
      prewarmEditor: true,
    },
    {
      title: '载入本地模型...',
      icon: FolderOpen,
      onClick: () => void openModel(),
      prewarmEditor: true,
    },
    {
      title: '注入测试案例 (生产计划)',
      icon: FileText,
      onClick: insertCompleteExample,
      prewarmEditor: true,
    },
  ];

  const walkthroughCards = [
    {
      title: '本项目技术栈与架构介绍',
      icon: Settings,
      onClick: showSyntaxReference,
    },
    {
      title: 'LINGO 语法参考手册',
      icon: BookOpen,
      onClick: showSyntaxReference,
    }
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
    <div className="flex flex-col h-full w-full bg-app-bg text-neutral-300 overflow-y-auto px-16 py-20">
      <div className="max-w-4xl max-h-full flex flex-col w-full mx-auto space-y-12">
        <header className="flex flex-col gap-2">
          <h1 className="text-[28px] font-light text-neutral-100 tracking-wide">LP Solver IDE</h1>
          <p className="text-[13px] text-neutral-500 font-mono tracking-tight">Version 1.0.0-preview</p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-[2fr_1fr] gap-x-24 gap-y-12">
          <div className="flex flex-col space-y-10">
            <section className="flex flex-col gap-3">
              <h2 className="text-[11px] font-semibold text-neutral-500 uppercase tracking-widest mb-1">开始</h2>
              <ul className="flex flex-col gap-1">
                {startActions.map((action) => {
                  const Icon = action.icon;
                  return (
                    <li key={action.title}>
                      <button
                        type="button"
                        className="group flex items-center gap-3 w-full px-2 py-1.5 -ml-2 rounded text-neutral-300 hover:bg-white/[0.04] hover:text-accent transition-colors outline-none cursor-pointer"
                        onClick={action.onClick}
                        onMouseEnter={action.prewarmEditor ? warmEditorRuntime : undefined}
                      >
                        <Icon size={16} className="text-neutral-500 group-hover:text-accent transition-colors" />
                        <span className="text-[13px] font-medium">{action.title}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>

            <section className="flex flex-col gap-3">
              <h2 className="text-[11px] font-semibold text-neutral-500 uppercase tracking-widest mb-1">最近打开</h2>
              {recentFiles.length > 0 ? (
                <ul className="flex flex-col gap-1">
                  {recentFiles.slice(0, 5).map((file) => (
                    <li key={file.path}>
                      <button
                        type="button"
                        className="group flex items-center justify-between w-full px-2 py-1.5 -ml-2 rounded text-[13px] hover:bg-white/[0.04] transition-colors cursor-pointer"
                        onClick={() => void openModel(file.path)}
                      >
                        <span className="text-accent hover:underline">{file.name}</span>
                        <span className="text-neutral-600 font-mono text-[11px] truncate max-w-[200px]">
                          {file.path}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-[13px] text-neutral-600 italic">暂无最近打开的模型。你可以从左侧载入一个。 </p>
              )}
            </section>
          </div>

          <div className="flex flex-col space-y-10">
            <section className="flex flex-col gap-3">
              <h2 className="text-[11px] font-semibold text-neutral-500 uppercase tracking-widest mb-1">学习与参考</h2>
              <ul className="flex flex-col gap-1">
                {walkthroughCards.map((card) => {
                  const Icon = card.icon;
                  return (
                    <li key={card.title}>
                      <button
                        type="button"
                        onClick={card.onClick}
                        className="group flex items-center gap-3 w-full px-2 py-1.5 -ml-2 rounded text-[13px] text-neutral-400 hover:bg-white/[0.04] hover:text-neutral-100 transition-colors cursor-pointer"
                      >
                        <Icon size={14} className="text-neutral-600 group-hover:text-neutral-400" />
                        <span>{card.title}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>

            <section className="flex flex-col gap-3">
              <h2 className="text-[11px] font-semibold text-neutral-500 uppercase tracking-widest mb-1">外观与主题</h2>
              <ul className="flex flex-col gap-1">
                {APP_THEMES.map((theme) => (
                  <li key={theme.id}>
                    <button
                      type="button"
                      onClick={() => setThemeId(theme.id)}
                      className="group flex items-center gap-3 w-full px-2 py-1.5 -ml-2 rounded text-[13px] text-neutral-400 hover:bg-white/[0.04] hover:text-neutral-100 transition-colors cursor-pointer"
                    >
                      <span
                        className={`w-2.5 h-2.5 rounded-full ${
                          theme.id === themeId
                            ? 'bg-accent shadow-[0_0_8px_rgba(var(--accent-rgb),0.5)]'
                            : 'border border-neutral-600'
                        }`}
                      />
                      <span>颜色主题： {theme.label}</span>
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
