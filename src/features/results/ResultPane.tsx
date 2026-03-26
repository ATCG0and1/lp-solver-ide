import * as ScrollArea from '@radix-ui/react-scroll-area';
import { useRunStore } from '../../stores/runStore';
import { ConstraintStatusTable } from './ConstraintStatusTable';
import { ResultSummary } from './ResultSummary';
import { VariableTable } from './VariableTable';

export function ResultPane() {
  const result = useRunStore((state) => state.result);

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
            <ResultSummary />
            <VariableTable result={result} />
            <ConstraintStatusTable result={result} />
          </div>
        </ScrollArea.Viewport>
        <ScrollArea.Scrollbar className="scrollbar" orientation="vertical">
          <ScrollArea.Thumb className="scrollbar-thumb" />
        </ScrollArea.Scrollbar>
      </ScrollArea.Root>
    </aside>
  );
}
