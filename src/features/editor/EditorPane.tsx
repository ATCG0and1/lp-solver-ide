import * as Tooltip from '@radix-ui/react-tooltip';
import { useWorkspaceStore } from '../../stores/workspaceStore';

export function EditorPane() {
  const editorContent = useWorkspaceStore((state) => state.editorContent);
  const setEditorContent = useWorkspaceStore((state) => state.setEditorContent);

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
        <div className="editor-gutter">
          {Array.from({ length: 9 }, (_, index) => (
            <span key={index + 1}>{index + 1}</span>
          ))}
        </div>
        <textarea
          aria-label="LP model editor"
          className="editor-placeholder mono"
          onChange={(event) => setEditorContent(event.target.value)}
          spellCheck={false}
          value={editorContent}
        />
      </div>
    </section>
  );
}
