import { BookOpen, FileText, LayoutDashboard } from 'lucide-react';
import { useIdeCommands } from '../../app/useIdeCommands';
import { MathFormula, MathText } from '../math/MathText';
import { MATH_NOTATION } from '../math/mathNotation';
import { supportedSyntax, syntaxBlocks, unsupportedSyntax } from './welcomeContent';

export function SyntaxReferencePage() {
  const { createNewModel, showArchitectureOverview, showWelcomePage } = useIdeCommands();

  return (
    <div className="doc-page syntax-reference-page">
      <div className="doc-page-shell syntax-reference-shell">
        <section className="doc-page-hero syntax-reference-hero">
          <div className="doc-page-hero-copy">
            <p className="doc-page-kicker">LINGO-LP</p>
            <h1 className="doc-page-title">语法速查</h1>
            <p className="doc-page-summary">
              当前阶段聚焦标准线性规划。写法尽量贴近 LINGO，但范围严格收敛到可静态分析、可教学展示的 LP 子集。
            </p>
          </div>
          <div className="doc-action-list" aria-label="语法文档导航">
            <button className="doc-action-button doc-action-button-primary" onClick={createNewModel} type="button">
              <FileText aria-hidden="true" className="doc-action-icon" size={16} />
              <span>插入基础模板</span>
            </button>
            <button className="doc-action-button" onClick={showArchitectureOverview} type="button">
              <BookOpen aria-hidden="true" className="doc-action-icon" size={16} />
              <span>查看技术架构</span>
            </button>
            <button className="doc-action-button" onClick={showWelcomePage} type="button">
              <LayoutDashboard aria-hidden="true" className="doc-action-icon" size={16} />
              <span>返回欢迎页</span>
            </button>
          </div>
        </section>

        <section className="doc-section syntax-reference-section">
          <div className="syntax-reference-grid syntax-reference-grid-2up">
            <article className="syntax-reference-card">
              <h2 className="syntax-reference-card-title">支持项</h2>
              <ul className="syntax-reference-list">
                {supportedSyntax.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </article>
            <article className="syntax-reference-card">
              <h2 className="syntax-reference-card-title">暂不支持</h2>
              <ul className="syntax-reference-list">
                {unsupportedSyntax.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </article>
          </div>
        </section>

        <section className="doc-section syntax-reference-section">
          <div className="doc-section-head">
            <div>
              <p className="doc-section-kicker">Math View</p>
              <h2 className="doc-section-title">标准 LP 数学视图</h2>
            </div>
            <MathText
              as="p"
              className="doc-section-summary"
              value="语法说明支持 LaTeX 公式渲染，便于把 LINGO-LP 写法直接映射到标准形式。"
            />
          </div>
          <div className="syntax-reference-grid syntax-reference-math-grid">
            <article className="syntax-reference-card syntax-reference-math-card">
              <p className="syntax-reference-card-eyebrow">目标函数</p>
              <MathFormula
                className="syntax-math-formula"
                displayMode
                formula={MATH_NOTATION.standardObjective}
              />
              <MathText as="p" className="welcome-panel-copy" value="在编辑器里通常写成 `$MAX = ...;$`。" />
            </article>
            <article className="syntax-reference-card syntax-reference-math-card">
              <p className="syntax-reference-card-eyebrow">主约束</p>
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
            <article className="syntax-reference-card syntax-reference-math-card">
              <p className="syntax-reference-card-eyebrow">变量域</p>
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
            <article className="syntax-reference-card syntax-reference-math-card">
              <p className="syntax-reference-card-eyebrow">集合求和</p>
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

        <section className="doc-section syntax-reference-section syntax-reference-blocks">
          {syntaxBlocks.map((block) => (
            <article className="syntax-reference-card syntax-reference-code-card" key={block.title}>
              <div className="doc-section-head">
                <div>
                  <p className="doc-section-kicker">Template</p>
                  <h2 className="doc-section-title">{block.title}</h2>
                </div>
                <p className="doc-section-summary">{block.description}</p>
              </div>
              <pre className="syntax-reference-code-shell mono">
                <code>{block.code}</code>
              </pre>
            </article>
          ))}
        </section>
      </div>
    </div>
  );
}
