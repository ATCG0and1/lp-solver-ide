import { useIdeCommands } from '../../app/useIdeCommands';
import { MathFormula, MathText } from '../math/MathText';
import { MATH_NOTATION } from '../math/mathNotation';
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

      <section className="welcome-panel syntax-math-panel">
        <div className="syntax-math-head">
          <div>
            <h2 className="welcome-panel-title">标准 LP 数学视图</h2>
            <MathText
              as="p"
              className="welcome-panel-copy"
              value="语法说明现在支持 LaTeX 公式渲染，便于把 LINGO-LP 写法直接映射到标准形式。"
            />
          </div>
        </div>
        <div className="syntax-math-grid">
          <article className="syntax-math-card">
            <p className="section-label">目标函数</p>
            <MathFormula
              className="syntax-math-formula"
              displayMode
              formula={MATH_NOTATION.standardObjective}
            />
            <MathText
              as="p"
              className="welcome-panel-copy"
              value="在编辑器里通常写成 `$MAX = ...;$`。"
            />
          </article>
          <article className="syntax-math-card">
            <p className="section-label">主约束</p>
            <MathFormula
              className="syntax-math-formula"
              displayMode
              formula={MATH_NOTATION.standardConstraints}
            />
            <MathText
              as="p"
              className="welcome-panel-copy"
              value="集合展开后的每一行线性约束都会落到这个标准形里。"
            />
          </article>
          <article className="syntax-math-card">
            <p className="section-label">变量域</p>
            <MathFormula
              className="syntax-math-formula"
              displayMode
              formula={MATH_NOTATION.standardDomain}
            />
            <MathText
              as="p"
              className="welcome-panel-copy"
              value="当前求解器聚焦标准 LP，因此默认强调非负变量约束。"
            />
          </article>
          <article className="syntax-math-card">
            <p className="section-label">集合求和</p>
            <MathFormula
              className="syntax-math-formula"
              displayMode
              formula={MATH_NOTATION.indexedSum}
            />
            <MathText
              as="p"
              className="welcome-panel-copy"
              value="对应 LINGO-LP 里的 `@SUM(SET(I): expr)` 写法。"
            />
          </article>
        </div>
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
