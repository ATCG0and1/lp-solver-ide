import Editor, { type BeforeMount } from '@monaco-editor/react';
import * as Tooltip from '@radix-ui/react-tooltip';
import { useWorkspaceStore } from '../../stores/workspaceStore';
import { configureMonaco, setupMonaco } from './monacoSetup';
import { LP_LANGUAGE_ID } from './lpLanguage';

configureMonaco();

export function EditorPane() {
  const editorContent = useWorkspaceStore((state) => state.editorContent);
  const setEditorContent = useWorkspaceStore((state) => state.setEditorContent);
  const handleBeforeMount: BeforeMount = (monaco) => {
    setupMonaco(monaco);
  };

  return (
    <section className="panel-frame panel-frame-editor">
      <header className="panel-header">
        <div>
          <p className="eyebrow">Editor</p>
          <h2 className="panel-title">model.lpi</h2>
        </div>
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
