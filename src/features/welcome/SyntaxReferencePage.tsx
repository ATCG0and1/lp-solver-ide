import { useIdeCommands } from '../../app/useIdeCommands';
import { MathFormula, MathText } from '../math/MathText';
import { MATH_NOTATION } from '../math/mathNotation';
import { solverRoutingNotes, supportedSyntax, syntaxBlocks, unsupportedSyntax } from './welcomeContent';

export function SyntaxReferencePage() {
  const { createNewModel, showWelcomePage } = useIdeCommands();

  return (
    <div className="welcome-shell syntax-shell">
      <section className="welcome-hero">
        <p className="welcome-kicker">LINGO-LP Phase 1</p>
        <h1 className="welcome-title">LINGO 语法参考手册</h1>
        <p className="welcome-copy">
          当前文法收敛在课程级 LINGO-LP 子集：既保留 MODEL / SETS / DATA / @SUM / @FOR 的可读性，
          也纳入 @BIN / @GIN / @FREE / @BND 这类变量域指令，并明确标出哪些模型继续走内置单纯形，
          哪些属于 HiGHS 原生桌面求解迁移路径。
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
        <article className="welcome-panel">
          <h2 className="welcome-panel-title">求解路由边界</h2>
          <ul className="syntax-list">
            {solverRoutingNotes.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </article>
      </section>

      <section className="welcome-panel syntax-math-panel">
        <div className="syntax-math-head">
          <div>
            <h2 className="welcome-panel-title">线性模型的数学视图</h2>
            <MathText
              as="p"
              className="welcome-panel-copy"
              value="语法页同时给出数学视图：plain LP 可映射到标准教学形式，带变量域与边界的模型则会额外携带整数、二元或自由变量约束。"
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
              formula={'l \\le x \\le u,\\; x_j \\in \\{0,1\\} \\; / \\; \\mathbb{Z} \\; / \\; \\mathbb{R}'}
            />
            <MathText
              as="p"
              className="welcome-panel-copy"
              value="用 @BIN / @GIN / @FREE / @BND 明确变量域与上下界，比“默认全部非负”更接近真实课程模型。"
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
