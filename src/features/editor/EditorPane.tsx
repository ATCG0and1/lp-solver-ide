import Editor, { type BeforeMount } from '@monaco-editor/react';
import * as Tooltip from '@radix-ui/react-tooltip';
import { loadSampleDocument, saveFile, saveFileAs } from '../files/fileManager';
import { useRecentFilesStore } from '../files/recentFilesStore';
import { useWorkspaceStore } from '../../stores/workspaceStore';
import { configureMonaco, setupMonaco } from './monacoSetup';
import { LP_LANGUAGE_ID } from './lpLanguage';

configureMonaco();

export function EditorPane() {
  const currentFileName = useWorkspaceStore((state) => state.currentFileName);
  const currentFilePath = useWorkspaceStore((state) => state.currentFilePath);
  const editorContent = useWorkspaceStore((state) => state.editorContent);
  const replaceDocument = useWorkspaceStore((state) => state.replaceDocument);
  const setEditorContent = useWorkspaceStore((state) => state.setEditorContent);
  const hydrateRecentFiles = useRecentFilesStore((state) => state.hydrateRecentFiles);
  const handleBeforeMount: BeforeMount = (monaco) => {
    setupMonaco(monaco);
  };

  const handleSave = async (saveAs = false) => {
    const savedFile = saveAs
      ? await saveFileAs(editorContent, currentFilePath)
      : await saveFile(editorContent, currentFilePath);

    if (!savedFile) {
      return;
    }

    replaceDocument({
      content: editorContent,
      fileName: savedFile.name,
      filePath: savedFile.path,
    });
    await hydrateRecentFiles();
  };

  const handleLoadSample = async () => {
    const sample = loadSampleDocument();
    replaceDocument({
      content: sample.content,
      fileName: sample.fileName,
      filePath: null,
    });
    await hydrateRecentFiles();
  };

  return (
    <section className="panel-frame panel-frame-editor">
      <header className="panel-header">
        <div>
          <p className="eyebrow">Editor</p>
          <h2 className="panel-title">{currentFileName}</h2>
        </div>
        <div className="panel-actions">
          <button
            className="ghost-button"
            onClick={() => void handleLoadSample()}
            type="button"
          >
            Load Sample
          </button>
          <button
            className="ghost-button"
            onClick={() => void handleSave(false)}
            type="button"
          >
            Save
          </button>
          <button
            className="ghost-button"
            onClick={() => void handleSave(true)}
            type="button"
          >
            Save As
          </button>
          <Tooltip.Provider delayDuration={150}>
            <Tooltip.Root>
              <Tooltip.Trigger asChild>
                <button className="primary-button" type="button">
                  Run
                </button>
              </Tooltip.Trigger>
              <Tooltip.Portal>
                <Tooltip.Content className="tooltip-content" sideOffset={8}>
                  Solver execution is wired in Task 9.
                  <Tooltip.Arrow className="tooltip-arrow" />
                </Tooltip.Content>
              </Tooltip.Portal>
            </Tooltip.Root>
          </Tooltip.Provider>
        </div>
      </header>
      <div className="editor-surface">
        <Editor
          beforeMount={handleBeforeMount}
          defaultLanguage={LP_LANGUAGE_ID}
          onChange={(value) => setEditorContent(value ?? '')}
          options={{
            automaticLayout: true,
            fontSize: 13,
            minimap: { enabled: false },
            scrollBeyondLastLine: false,
            wordWrap: 'off',
          }}
          theme="vs-dark"
          value={editorContent}
          wrapperProps={{ 'aria-label': 'LP model editor' }}
        />
      </div>
    </section>
  );
}
