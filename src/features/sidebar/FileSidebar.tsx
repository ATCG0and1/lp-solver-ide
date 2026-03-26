import { useEffect } from 'react';
import * as ScrollArea from '@radix-ui/react-scroll-area';
import { loadSampleDocument, openFile, sampleDocuments } from '../files/fileManager';
import { useRecentFilesStore } from '../files/recentFilesStore';
import { useWorkspaceStore } from '../../stores/workspaceStore';

export function FileSidebar() {
  const recentFiles = useRecentFilesStore((state) => state.recentFiles);
  const hydrateRecentFiles = useRecentFilesStore((state) => state.hydrateRecentFiles);
  const replaceDocument = useWorkspaceStore((state) => state.replaceDocument);

  useEffect(() => {
    void hydrateRecentFiles();
  }, [hydrateRecentFiles]);

  const handleOpen = async (path?: string) => {
    const document = await openFile(path);

    if (!document) {
      return;
    }

    replaceDocument({
      content: document.content,
      fileName: document.name,
      filePath: document.path,
    });
    await hydrateRecentFiles();
  };

  const handleLoadSample = (sampleId: string) => {
    const sample = loadSampleDocument(sampleId);
    replaceDocument({
      content: sample.content,
      fileName: sample.fileName,
      filePath: null,
    });
  };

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
                <button className="ghost-button" onClick={() => void handleOpen()} type="button">
                  Open
                </button>
                <button
                  className="ghost-button"
                  onClick={() => handleLoadSample(sampleDocuments[0].id)}
                  type="button"
                >
                  Sample
                </button>
              </div>
            </section>

            <section className="sidebar-section">
              <p className="section-label">Recent</p>
              {recentFiles.length > 0 ? (
                <ul className="nav-list">
                  {recentFiles.map((file) => (
                    <li key={file.path}>
                      <button
                        className="nav-item nav-button"
                        onClick={() => void handleOpen(file.path)}
                        type="button"
                      >
                        <span className="nav-item-title">{file.name}</span>
                        <span className="nav-item-meta">{file.path}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="empty-copy">No recent files yet.</p>
              )}
            </section>

            <section className="sidebar-section">
              <p className="section-label">Samples</p>
              <ul className="nav-list">
                {sampleDocuments.map((sample) => (
                  <li key={sample.id}>
                    <button
                      className="nav-item nav-button nav-item-compact"
                      onClick={() => handleLoadSample(sample.id)}
                      type="button"
                    >
                      <span className="nav-item-title">{sample.title}</span>
                      <span className="nav-item-meta">{sample.fileName}</span>
                    </button>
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
