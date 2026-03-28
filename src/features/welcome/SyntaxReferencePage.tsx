import { useIdeCommands } from '../../app/useIdeCommands';
import { supportedSyntax, syntaxBlocks, unsupportedSyntax } from './welcomeContent';

export function SyntaxReferencePage() {
  const { createNewModel, showWelcomePage } = useIdeCommands();

  return (
    <div className="welcome-shell syntax-shell">
      <section className="welcome-hero">
        <p className="welcome-kicker">LINGO-LP</p>
        <h1 className="welcome-title">LINGO-LP 子集语法</h1>
        <p className="welcome-copy">
          当前阶段只聚焦标准线性规划。写法尽量贴近 LINGO，但范围严格收敛到可静态分析、可教学展示的 LP 子集。
        </p>
        <div className="welcome-actions">
          <button className="run-button" onClick={createNewModel} type="button">
            插入基础模板
          </button>
          <button className="ghost-button" onClick={showWelcomePage} type="button">
            返回欢迎页
          </button>
        </div>
      </section>

      <section className="syntax-summary-grid">
        <article className="welcome-panel">
          <h2 className="welcome-panel-title">支持项</h2>
          <ul className="syntax-list">
            {supportedSyntax.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </article>
        <article className="welcome-panel">
          <h2 className="welcome-panel-title">暂不支持</h2>
          <ul className="syntax-list">
            {unsupportedSyntax.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </article>
      </section>

      <section className="syntax-block-list">
        {syntaxBlocks.map((block) => (
          <article className="welcome-panel" key={block.title}>
            <h2 className="welcome-panel-title">{block.title}</h2>
            <p className="welcome-panel-copy">{block.description}</p>
            <pre className="syntax-code-block mono">
              <code>{block.code}</code>
            </pre>
          </article>
        ))}
      </section>
    </div>
  );
}
