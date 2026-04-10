import {
  BookOpen,
  CircleAlert,
  FileOutput,
  FileText,
  FolderOpen,
  LayoutDashboard,
  Rows3,
  Settings,
  Sigma,
  Table2,
  Terminal,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { Fragment } from 'react';
import { useIdeCommands } from '../../app/useIdeCommands';
import { architectureFocusAreas, architecturePanelCards } from './architectureContent';

const focusAreaIcons: Record<(typeof architectureFocusAreas)[number]['id'], LucideIcon> = {
  shell: LayoutDashboard,
  editor: FileText,
  state: Rows3,
  pipeline: Sigma,
  desktop: FolderOpen,
};

const panelIcons: Record<(typeof architecturePanelCards)[number]['id'], LucideIcon> = {
  welcome: LayoutDashboard,
  architecture: Settings,
  syntax: BookOpen,
  editor: FileText,
  result: FileOutput,
  problems: CircleAlert,
  output: Terminal,
  tableau: Table2,
};

const architectureDiagramNodes = [
  {
    id: 'shell',
    kicker: 'UI',
    title: '前端壳层',
    detail: 'React + Vite',
  },
  {
    id: 'editor',
    kicker: 'Edit',
    title: 'Monaco 编辑器',
    detail: '源码编辑 + 实时诊断',
  },
  {
    id: 'compile',
    kicker: 'Compile',
    title: 'LINGO-LP 编译器',
    detail: '词法 / 语法 / 语义',
  },
  {
    id: 'solve',
    kicker: 'Solve',
    title: '内置单纯形求解器',
    detail: 'TypeScript / solveLp',
  },
  {
    id: 'present',
    kicker: 'Present',
    title: '结果与工作台',
    detail: 'Result / Problems / Output / Tableau',
  },
] as const;

const architectureSupportNodes = [
  {
    title: 'Zustand 状态层',
    detail: 'workspace · layout · run · settings',
  },
  {
    title: 'Tauri / Rust 宿主',
    detail: 'fs · dialog · store',
  },
] as const;

export function ArchitectureOverviewPage() {
  const { createNewModel, showSyntaxReference, showWelcomePage } = useIdeCommands();

  return (
    <div className="doc-page architecture-page">
      <div className="doc-page-shell architecture-page-shell">
        <header className="doc-page-hero architecture-hero-card">
          <div className="doc-page-hero-copy">
            <p className="doc-page-kicker">项目结构</p>
            <h1 className="doc-page-title">技术栈与架构</h1>
            <p className="doc-page-summary">
              前端负责编辑、编译、求解与结果展示；Tauri 提供桌面宿主和原生文件能力。
            </p>
          </div>
          <div className="doc-action-list" aria-label="文档导航与快捷操作">
            <button className="doc-action-button" onClick={showWelcomePage} type="button">
              <LayoutDashboard aria-hidden="true" className="doc-action-icon" size={16} />
              <span>返回欢迎页</span>
            </button>
            <button className="doc-action-button" onClick={showSyntaxReference} type="button">
              <BookOpen aria-hidden="true" className="doc-action-icon" size={16} />
              <span>查看语法速查</span>
            </button>
            <button className="doc-action-button doc-action-button-primary" onClick={createNewModel} type="button">
              <FileText aria-hidden="true" className="doc-action-icon" size={16} />
              <span>新建模型</span>
            </button>
          </div>
        </header>

        <section className="doc-section architecture-diagram-section">
          <div className="doc-section-head">
            <div>
              <p className="doc-section-kicker">架构图</p>
              <h2 className="doc-section-title">运行结构</h2>
            </div>
          </div>

          <figure className="architecture-diagram" aria-label="LP Solver IDE 架构图">
            <div className="architecture-diagram-main">
              {architectureDiagramNodes.map((node, index) => (
                <Fragment key={node.id}>
                  <article className="architecture-diagram-node">
                    <p className="architecture-diagram-node-kicker">{node.kicker}</p>
                    <h3>{node.title}</h3>
                    <p>{node.detail}</p>
                  </article>
                  {index < architectureDiagramNodes.length - 1 ? (
                    <span aria-hidden="true" className="architecture-diagram-arrow">
                      →
                    </span>
                  ) : null}
                </Fragment>
              ))}
            </div>

            <div className="architecture-diagram-support">
              {architectureSupportNodes.map((node) => (
                <article className="architecture-diagram-support-card" key={node.title}>
                  <h3>{node.title}</h3>
                  <p>{node.detail}</p>
                </article>
              ))}
            </div>
          </figure>
        </section>

        <section className="doc-section">
          <div className="doc-section-head">
            <div>
              <p className="doc-section-kicker">层级</p>
              <h2 className="doc-section-title">关键层职责</h2>
            </div>
          </div>
          <div className="architecture-focus-grid">
            {architectureFocusAreas.map((area) => {
              const Icon = focusAreaIcons[area.id];

              return (
                <article className="architecture-focus-card" key={area.id}>
                  <div className="architecture-focus-head">
                    <span className="architecture-focus-icon-shell" aria-hidden="true">
                      <Icon className="architecture-focus-icon" size={18} />
                    </span>
                    <div>
                      <h3>{area.title}</h3>
                      <p>{area.description}</p>
                    </div>
                  </div>
                  <ul className="architecture-bullet-list">
                    {area.points.map((point) => (
                      <li key={point}>{point}</li>
                    ))}
                  </ul>
                </article>
              );
            })}
          </div>
        </section>

        <section className="doc-section">
          <div className="doc-section-head">
            <div>
              <p className="doc-section-kicker">界面</p>
              <h2 className="doc-section-title">页面与面板职责</h2>
            </div>
          </div>
          <div className="architecture-panel-grid">
            {architecturePanelCards.map((panel) => {
              const Icon = panelIcons[panel.id];

              return (
                <article className="architecture-panel-card" key={panel.id}>
                  <div className="architecture-panel-card-head">
                    <Icon aria-hidden="true" className="architecture-panel-icon" size={16} />
                    <div>
                      <h3>{panel.title}</h3>
                      <p>{panel.description}</p>
                    </div>
                  </div>
                  <p className="architecture-panel-responsibility">{panel.responsibility}</p>
                </article>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
