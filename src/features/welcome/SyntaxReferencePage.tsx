import { useIdeCommands } from '../../app/useIdeCommands';
import { MathFormula, MathText } from '../math/MathText';
import { MATH_NOTATION } from '../math/mathNotation';
import { supportedSyntax, syntaxBlocks, unsupportedSyntax } from './welcomeContent';

export function SyntaxReferencePage() {
  const { createNewModel, showWelcomePage } = useIdeCommands();

  return (
    <div className="flex flex-col h-full w-full bg-app-bg text-neutral-300 overflow-y-auto px-12 py-16 lg:px-24">
      <section className="flex flex-col gap-4 mb-16 max-w-4xl">
        <p className="text-accent uppercase tracking-widest text-[11px] font-bold">LINGO-LP</p>
        <h1 className="text-3xl font-light text-neutral-50 mb-2">LINGO-LP 子集语法</h1>
        <p className="text-[13px] text-neutral-400 leading-relaxed max-w-2xl">
          当前阶段只聚焦标准线性规划。写法尽量贴近 LINGO，但范围严格收敛到可静态分析、可教学展示的 LP 子集。
        </p>
        <div className="flex items-center gap-4 mt-4">
          <button className="px-4 py-2 bg-accent text-white rounded text-[13px] hover:bg-accent/80 transition-colors" onClick={createNewModel} type="button">
            插入基础模板
          </button>
          <button className="px-4 py-2 hover:bg-white/5 text-neutral-300 rounded text-[13px] transition-colors" onClick={showWelcomePage} type="button">
            返回欢迎页
          </button>
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16 max-w-4xl">
        <article className="flex flex-col gap-4">
          <h2 className="text-lg font-medium text-neutral-200 border-b border-panel-border pb-2">支持项</h2>
          <ul className="flex flex-col gap-2 pl-4 list-disc text-[13px] text-neutral-400">
            {supportedSyntax.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </article>
        <article className="flex flex-col gap-4">
          <h2 className="text-lg font-medium text-neutral-200 border-b border-panel-border pb-2">暂不支持</h2>
          <ul className="flex flex-col gap-2 pl-4 list-disc text-[13px] text-neutral-400">
            {unsupportedSyntax.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </article>
      </section>

      <section className="flex flex-col gap-6 mb-16 max-w-5xl rounded-xl border border-white/5 p-8 bg-white/[0.02]">
        <div className="syntax-math-head">
          <div>
            <h2 className="text-lg font-medium text-neutral-200 border-b border-panel-border pb-2">标准 LP 数学视图</h2>
            <MathText
              as="p"
              className="welcome-panel-copy"
              value="语法说明现在支持 LaTeX 公式渲染，便于把 LINGO-LP 写法直接映射到标准形式。"
            />
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <article className="flex flex-col gap-2 p-4 bg-black/20 rounded border border-white/5">
            <p className="text-[11px] font-bold uppercase tracking-widest text-neutral-500 mb-2">目标函数</p>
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
          <article className="flex flex-col gap-2 p-4 bg-black/20 rounded border border-white/5">
            <p className="text-[11px] font-bold uppercase tracking-widest text-neutral-500 mb-2">主约束</p>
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
          <article className="flex flex-col gap-2 p-4 bg-black/20 rounded border border-white/5">
            <p className="text-[11px] font-bold uppercase tracking-widest text-neutral-500 mb-2">变量域</p>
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
          <article className="flex flex-col gap-2 p-4 bg-black/20 rounded border border-white/5">
            <p className="text-[11px] font-bold uppercase tracking-widest text-neutral-500 mb-2">集合求和</p>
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

      <section className="flex flex-col gap-12 max-w-4xl pb-20">
        {syntaxBlocks.map((block) => (
          <article className="flex flex-col gap-4" key={block.title}>
            <h2 className="text-lg font-medium text-neutral-200 border-b border-panel-border pb-2">{block.title}</h2>
            <p className="welcome-panel-copy">{block.description}</p>
            <pre className="p-4 bg-black/40 rounded border border-white/5 overflow-x-auto text-[13px] text-neutral-300 mt-3 font-mono">
              <code>{block.code}</code>
            </pre>
          </article>
        ))}
      </section>
    </div>
  );
}
