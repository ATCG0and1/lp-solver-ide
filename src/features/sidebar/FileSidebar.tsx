import * as ScrollArea from '@radix-ui/react-scroll-area';

const recentFiles = [
  'samples/production-plan.lpi',
  'samples/transport-demo.lpi',
  'scratch/infeasible-case.lpi',
];

const sampleModels = ['Production Plan', 'Diet Blend', 'Phase I Demo'];

export function FileSidebar() {
  return (
    <aside className="panel-frame">
      <header className="panel-header">
        <div>
          <p className="eyebrow">Workspace</p>
          <h2 className="panel-title">Project Files</h2>
        </div>
      </header>
      <ScrollArea.Root className="scroll-root">
        <ScrollArea.Viewport className="scroll-viewport">
          <div className="panel-body">
            <section className="sidebar-section">
              <p className="section-label">Actions</p>
              <div className="action-grid">
                <button className="ghost-button" type="button">
                  Open
                </button>
                <button className="ghost-button" type="button">
                  Save
                </button>
                <button className="ghost-button" type="button">
                  Sample
                </button>
                <button className="ghost-button" type="button">
                  Run
                </button>
              </div>
            </section>

            <section className="sidebar-section">
              <p className="section-label">Recent</p>
              <ul className="nav-list">
                {recentFiles.map((file) => (
                  <li key={file} className="nav-item">
                    <span className="nav-item-title">{file.split('/').at(-1)}</span>
                    <span className="nav-item-meta">{file}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section className="sidebar-section">
              <p className="section-label">Samples</p>
              <ul className="nav-list">
                {sampleModels.map((sample) => (
                  <li key={sample} className="nav-item nav-item-compact">
                    <span className="nav-item-title">{sample}</span>
                  </li>
                ))}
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
