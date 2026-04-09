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
  TableProperties,
  Terminal,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useIdeCommands } from '../../app/useIdeCommands';
import {
  architectureFlowSteps,
  architectureFocusAreas,
  architecturePanelCards,
} from './architectureContent';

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

export function ArchitectureOverviewPage() {
  const { createNewModel, showSyntaxReference, showWelcomePage } = useIdeCommands();

  return (
    <div className="doc-page architecture-page">
      <div className="doc-page-shell architecture-page-shell">
        <header className="doc-page-hero architecture-hero-card">
          <div className="doc-page-hero-copy">
            <p className="doc-page-kicker">Project Overview</p>
            <h1 className="doc-page-title">技术栈与架构</h1>
            <p className="doc-page-summary">
              这个版本的 LP Solver IDE 采用 Tauri + React + Vite + Tailwind CSS v4 + Monaco Editor
              组合。桌面壳和原生文件能力由 Tauri 提供，模型编译与单纯形求解仍在前端 TypeScript
              域层完成，因此课程演示、浏览器预览和桌面打包可以共享同一条求解路径。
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

        <section className="doc-section architecture-system-section">
          <div className="doc-section-head">
            <div>
              <p className="doc-section-kicker">System Map</p>
              <h2 className="doc-section-title">整体关系</h2>
            </div>
            <p className="doc-section-summary">
              目前的实现并不是“Rust 后端 + Web 前端”双端求解，而是前端完成主要业务逻辑，Tauri 负责宿主能力。
            </p>
          </div>
          <div className="architecture-system-grid">
            <article className="architecture-system-card">
              <div className="architecture-system-card-head">
                <LayoutDashboard aria-hidden="true" className="architecture-system-icon" size={18} />
                <h3>前端工作台</h3>
              </div>
              <p>
                React 组件树承载欢迎页、技术架构页、语法速查、编辑器、结果面板和底部工作台，开发与预览由 Vite 驱动。
              </p>
              <ul className="architecture-system-list">
                <li>AppShell 组织整体布局</li>
                <li>EditorPane 管理中心标签和 Monaco 载入</li>
                <li>Tailwind + CSS token 统一视觉层</li>
              </ul>
            </article>

            <article className="architecture-system-card">
              <div className="architecture-system-card-head">
                <Sigma aria-hidden="true" className="architecture-system-icon" size={18} />
                <h3>编译与求解域层</h3>
              </div>
              <p>
                LINGO-LP 编译器与单纯形求解器位于 src/domain，运行时由 runCurrentModel 串起完整链路。
              </p>
              <ul className="architecture-system-list">
                <li>compileCurrentLingoSource 生成内部模型</li>
                <li>solveLp 执行标准 LP 求解</li>
                <li>runStore 回流诊断、日志与结果</li>
              </ul>
            </article>

            <article className="architecture-system-card">
              <div className="architecture-system-card-head">
                <FolderOpen aria-hidden="true" className="architecture-system-icon" size={18} />
                <h3>Tauri / Rust 桌面宿主</h3>
              </div>
              <p>
                Rust 侧当前主要注册原生插件，文件对话框、文本读写和持久化 recent files 通过 Tauri 接入前端。
              </p>
              <ul className="architecture-system-list">
                <li>src-tauri/src/lib.rs 注册 fs、dialog、store 插件</li>
                <li>fileManager.ts 在浏览器与 Tauri 环境间自动切换</li>
                <li>前端与桌面壳共享同一份业务状态与页面结构</li>
              </ul>
            </article>
          </div>
        </section>

        <section className="doc-section">
          <div className="doc-section-head">
            <div>
              <p className="doc-section-kicker">Core Layers</p>
              <h2 className="doc-section-title">关键层职责</h2>
            </div>
            <p className="doc-section-summary">
              下面这些层次直接对应当前代码结构，面向课程读者可以快速定位入口文件与职责边界。
            </p>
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
                  <div className="architecture-file-list" aria-label={`${area.title} 相关文件`}>
                    {area.fileHints.map((fileHint) => (
                      <code className="architecture-file-chip mono" key={fileHint}>
                        {fileHint}
                      </code>
                    ))}
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        <section className="doc-section">
          <div className="doc-section-head">
            <div>
              <p className="doc-section-kicker">Execution Path</p>
              <h2 className="doc-section-title">求解主路径</h2>
            </div>
            <p className="doc-section-summary">
              从欢迎页进入编辑器，到结果回流 UI，大部分逻辑都走同一条前端链路，便于课程展示和调试。
            </p>
          </div>
          <ol className="architecture-flow-list">
            {architectureFlowSteps.map((step, index) => (
              <li className="architecture-flow-step" key={step.id}>
                <div className="architecture-flow-index mono">0{index + 1}</div>
                <div className="architecture-flow-copy">
                  <h3>{step.title}</h3>
                  <p>{step.description}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="doc-section">
          <div className="doc-section-head">
            <div>
              <p className="doc-section-kicker">Pages & Panels</p>
              <h2 className="doc-section-title">页面与面板职责</h2>
            </div>
            <p className="doc-section-summary">
              关键页面和工作台都在这里：中心标签负责入口与编辑，右侧和底部负责反馈与教学展示。
            </p>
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

        <section className="doc-section architecture-reference-section">
          <div className="doc-section-head">
            <div>
              <p className="doc-section-kicker">Reading Guide</p>
              <h2 className="doc-section-title">建议阅读顺序</h2>
            </div>
          </div>
          <div className="architecture-reference-grid">
            <article className="architecture-reference-card">
              <Settings aria-hidden="true" className="architecture-reference-icon" size={18} />
              <h3>先看本页</h3>
              <p>先建立“壳层—状态—求解—展示”四段关系，再回头看代码会更快理解目录划分。</p>
            </article>
            <article className="architecture-reference-card">
              <BookOpen aria-hidden="true" className="architecture-reference-icon" size={18} />
              <h3>再看语法速查</h3>
              <p>理解当前支持的 LINGO-LP 子集后，再去读 parser 和 solver 相关文件不会迷路。</p>
            </article>
            <article className="architecture-reference-card">
              <TableProperties aria-hidden="true" className="architecture-reference-icon" size={18} />
              <h3>最后跑一个样例</h3>
              <p>从欢迎页注入生产计划样例，观察 Problems、Output 和单纯形表如何一起更新。</p>
            </article>
          </div>
        </section>
      </div>
    </div>
  );
}
