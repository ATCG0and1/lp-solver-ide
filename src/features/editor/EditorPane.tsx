import Editor, { type BeforeMount, type Monaco, type OnMount } from '@monaco-editor/react';
import { useRef } from 'react';
import type { editor as MonacoEditor } from 'monaco-editor';
import { loadSampleDocument, saveFile, saveFileAs } from '../files/fileManager';
import { useRecentFilesStore } from '../files/recentFilesStore';
import { useWorkspaceStore } from '../../stores/workspaceStore';
import { useRunStore } from '../../stores/runStore';
import { runCurrentModel } from '../run/runCurrentModel';
import { configureMonaco, setupMonaco } from './monacoSetup';
import { LP_LANGUAGE_ID } from './lpLanguage';

configureMonaco();

export function EditorPane() {
  const editorRef = useRef<MonacoEditor.IStandaloneCodeEditor | null>(null);
  const monacoRef = useRef<Monaco | null>(null);
  const currentFileName = useWorkspaceStore((state) => state.currentFileName);
  const currentFilePath = useWorkspaceStore((state) => state.currentFilePath);
  const editorContent = useWorkspaceStore((state) => state.editorContent);
  const replaceDocument = useWorkspaceStore((state) => state.replaceDocument);
  const setEditorContent = useWorkspaceStore((state) => state.setEditorContent);
  const hydrateRecentFiles = useRecentFilesStore((state) => state.hydrateRecentFiles);
  const startRun = useRunStore((state) => state.startRun);
  const setResult = useRunStore((state) => state.setResult);
  const handleBeforeMount: BeforeMount = (monaco) => {
    monacoRef.current = monaco;
    setupMonaco(monaco);
  };
  const handleMount: OnMount = (editor) => {
    editorRef.current = editor;
  };

  const applyMarkers = (markers: Array<{ line: number; column?: number; message: string }>) => {
    const editor = editorRef.current;
    const monaco = monacoRef.current;
    const model = editor?.getModel();

    if (!editor || !monaco || !model) {
      return;
    }

    monaco.editor.setModelMarkers(
      model,
      LP_LANGUAGE_ID,
      markers.map((marker) => ({
        startLineNumber: marker.line,
        endLineNumber: marker.line,
        startColumn: marker.column ?? 1,
        endColumn: (marker.column ?? 1) + 1,
        message: marker.message,
        severity: monaco.MarkerSeverity.Error,
      })),
    );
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

  const handleRun = async () => {
    applyMarkers([]);
    startRun();
    const result = await runCurrentModel(editorContent);
    setResult(result);

    if (result.status === 'PARSE_ERROR' && result.parseErrors) {
      applyMarkers(result.parseErrors);
    }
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
          <button className="primary-button" onClick={() => void handleRun()} type="button">
            Run
          </button>
        </div>
      </header>
      <div className="editor-surface">
        <Editor
          beforeMount={handleBeforeMount}
          defaultLanguage={LP_LANGUAGE_ID}
          onMount={handleMount}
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
