import * as ScrollArea from '@radix-ui/react-scroll-area';

const variables = [
  ['x1', '3'],
  ['x2', '0'],
  ['slack_c1', '1'],
];

export function ResultPane() {
  return (
    <aside className="panel-frame">
      <header className="panel-header">
        <div>
          <p className="eyebrow">Result</p>
          <h2 className="panel-title">Summary</h2>
        </div>
      </header>
      <ScrollArea.Root className="scroll-root">
        <ScrollArea.Viewport className="scroll-viewport">
          <div className="panel-body">
            <section className="result-grid">
              <article className="summary-card">
                <span className="summary-label">Status</span>
                <strong>Ready</strong>
              </article>
              <article className="summary-card">
                <span className="summary-label">Objective</span>
                <strong>120</strong>
              </article>
            </section>

            <section className="sidebar-section">
              <p className="section-label">Variables</p>
              <div className="data-table">
                {variables.map(([name, value]) => (
                  <div key={name} className="data-row">
                    <span>{name}</span>
                    <span className="mono">{value}</span>
                  </div>
                ))}
              </div>
            </section>

            <section className="sidebar-section">
              <p className="section-label">Constraints</p>
              <ul className="nav-list">
                <li className="nav-item nav-item-compact">
                  <span className="nav-item-title">c1 satisfied</span>
                  <span className="nav-item-meta">slack = 1</span>
                </li>
                <li className="nav-item nav-item-compact">
                  <span className="nav-item-title">c2 active</span>
                  <span className="nav-item-meta">binding</span>
                </li>
                <li className="nav-item nav-item-compact">
                  <span className="nav-item-title">c3 active</span>
                  <span className="nav-item-meta">binding</span>
                </li>
              </ul>
            </section>
          </div>
        </ScrollArea.Viewport>
        <ScrollArea.Scrollbar className="scrollbar" orientation="vertical">
          <ScrollArea.Thumb className="scrollbar-thumb" />
        </ScrollArea.Scrollbar>
      </ScrollArea.Root>
    </aside>
  );
}
