import { BookOpen, FilePlus, Settings } from 'lucide-react';
import { useIdeCommands } from '../../app/useIdeCommands';
import {
  architectureBoundaries,
  architectureEngineTracks,
  architectureMetrics,
  architecturePipeline,
  architectureSections,
} from './welcomeContent';

export function ArchitectureOverviewPage() {
  const { createNewModel, showSyntaxReference, showWelcomePage } = useIdeCommands();

  return (
    <div className="welcome-shell syntax-shell">
      <section className="welcome-hero">
        <p className="welcome-kicker">Architecture / Stack / Solve Path</p>
        <h1 className="welcome-title">本项目技术栈与架构介绍</h1>
        <p className="welcome-copy">
          这不是“把一个求解器塞进编辑器”的玩具壳层，而是一条围绕课程建模场景搭建的
          IDE 流水线：前端负责语法、诊断和模型实例化，后端负责按教学需求与求解能力分流，
          让单纯形教学路径与 HiGHS 原生路径在同一工作台里各司其职。
        </p>
        <div className="welcome-actions">
          <button className="welcome-primary-action ui-pressable" onClick={createNewModel} type="button">
            <FilePlus className="welcome-inline-icon" />
            新建运筹学模型
          </button>
          <button className="welcome-secondary-action ui-pressable" onClick={showSyntaxReference} type="button">
            <BookOpen className="welcome-inline-icon" />
            打开语法参考
          </button>
          <button className="ghost-button ui-pressable" onClick={showWelcomePage} type="button">
            <Settings className="welcome-inline-icon" />
            返回欢迎页
          </button>
        </div>
      </section>

      <section className="architecture-metric-grid">
        {architectureMetrics.map((metric) => (
          <article className="architecture-metric-card" key={metric.label}>
            <p className="section-label">{metric.label}</p>
            <h2 className="welcome-panel-title">{metric.value}</h2>
            <p className="welcome-panel-copy">{metric.description}</p>
          </article>
        ))}
      </section>

      <section className="welcome-grid">
        {architectureSections.map((section) => (
          <article className="welcome-panel" key={section.title}>
            <div className="section-header">
              <div>
                <p className="eyebrow">{section.eyebrow}</p>
                <h2 className="welcome-panel-title">{section.title}</h2>
              </div>
            </div>
            <p className="welcome-panel-copy">{section.description}</p>
            <ul className="syntax-list">
              {section.bullets.map((bullet) => (
                <li key={bullet}>{bullet}</li>
              ))}
            </ul>
          </article>
        ))}
      </section>

      <section className="welcome-panel">
        <div className="section-header">
          <div>
            <p className="eyebrow">Dual-engine strategy</p>
            <h2 className="welcome-panel-title">双引擎求解路线</h2>
          </div>
        </div>
        <div className="syntax-summary-grid">
          {architectureEngineTracks.map((track) => (
            <article className="architecture-track-card" key={track.title}>
              <div className="section-header">
                <h3 className="welcome-panel-title">{track.title}</h3>
                <span className="status-pill is-running">{track.badge}</span>
              </div>
              <p className="welcome-panel-copy">{track.description}</p>
              <ul className="syntax-list">
                {track.bullets.map((bullet) => (
                  <li key={bullet}>{bullet}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      <section className="welcome-panel">
        <div className="section-header">
          <div>
            <p className="eyebrow">Execution flow</p>
            <h2 className="welcome-panel-title">从源码到结果的执行链路</h2>
          </div>
        </div>
        <div className="architecture-flow-grid">
          {architecturePipeline.map((step, index) => (
            <article className="architecture-flow-step" key={step.title}>
              <span className="status-pill">{String(index + 1).padStart(2, '0')}</span>
              <h3 className="welcome-panel-title">{step.title}</h3>
              <p className="welcome-panel-copy">{step.detail}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="syntax-summary-grid">
        <article className="welcome-panel">
          <h2 className="welcome-panel-title">Phase 1 已纳入</h2>
          <ul className="syntax-list">
            {architectureBoundaries.inScope.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </article>
        <article className="welcome-panel">
          <h2 className="welcome-panel-title">Phase 1 明确不做</h2>
          <ul className="syntax-list">
            {architectureBoundaries.outOfScope.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </article>
      </section>
    </div>
  );
}
