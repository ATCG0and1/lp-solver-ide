import * as Tooltip from '@radix-ui/react-tooltip';

const starterModel = `model ProductionPlan

max: 60x1 + 40x2

st:
c1: x1 + x2 <= 6
c2: 2x1 + x2 <= 9
c3: 2x1 + 3x2 <= 16

nonnegative: all`;

export function EditorPane() {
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
          defaultValue={starterModel}
          spellCheck={false}
        />
      </div>
    </section>
  );
}
