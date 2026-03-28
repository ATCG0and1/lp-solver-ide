import { APP_THEMES } from '../../app/themeCatalog';
import { useIdeCommands } from '../../app/useIdeCommands';
import { useSettingsStore } from '../../stores/settingsStore';
import { welcomeActionCards } from './welcomeContent';

export function WelcomePage() {
  const { createNewModel, openModel, insertCompleteExample, showSyntaxReference } = useIdeCommands();
  const themeId = useSettingsStore((state) => state.themeId);
  const setThemeId = useSettingsStore((state) => state.setThemeId);

  return (
    <div className="welcome-shell">
      <section className="welcome-hero">
        <p className="welcome-kicker">LP Solver IDE</p>
        <h1 className="welcome-title">快速开始</h1>
        <p className="welcome-copy">
          面向标准线性规划的本地求解 IDE。先插入模板或完整示例，再在编辑区中修改目标函数、约束与数据。
        </p>
        <div className="welcome-actions">
          <button className="run-button" onClick={createNewModel} type="button">
            插入基础模板
          </button>
          <button className="ghost-button" onClick={() => void openModel()} type="button">
            打开本地模型
          </button>
          <button className="ghost-button" onClick={insertCompleteExample} type="button">
            插入完整示例
          </button>
          <button className="ghost-button" onClick={showSyntaxReference} type="button">
            查看语法速查
          </button>
        </div>
      </section>

      <section className="welcome-grid">
        {welcomeActionCards.map((card) => (
          <article className="welcome-panel" key={card.title}>
            <h2 className="welcome-panel-title">{card.title}</h2>
            <p className="welcome-panel-copy">{card.description}</p>
          </article>
        ))}
      </section>

      <section className="welcome-theme-section">
        <div className="section-header">
          <p className="section-label">主题</p>
        </div>
        <div className="welcome-theme-grid">
          {APP_THEMES.map((theme) => (
            <button
              className={`theme-preview-card ${themeId === theme.id ? 'is-active' : ''}`}
              key={theme.id}
              onClick={() => setThemeId(theme.id)}
              type="button"
            >
              <span className="theme-preview-swatches" aria-hidden="true">
                {theme.previewSwatches.map((swatch) => (
                  <span
                    key={`${theme.id}-${swatch}`}
                    className="theme-preview-swatch"
                    style={{ background: swatch }}
                  />
                ))}
              </span>
              <span className="theme-preview-title">{theme.label}</span>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
