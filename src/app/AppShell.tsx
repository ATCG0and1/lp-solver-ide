import { Group, Panel, Separator } from 'react-resizable-panels';
import { FileSidebar } from '../features/sidebar/FileSidebar';
import { EditorPane } from '../features/editor/EditorPane';
import { ResultPane } from '../features/results/ResultPane';
import { BottomPanel } from '../features/panels/BottomPanel';
import { StatusBar } from './StatusBar';

export function AppShell() {
  return (
    <div className="app-shell">
      <Group className="workspace-shell" orientation="vertical">
        <Panel defaultSize={73} minSize={48}>
          <Group orientation="horizontal">
            <Panel defaultSize={18} minSize={14}>
              <FileSidebar />
            </Panel>
            <Separator className="panel-resize-handle" />
            <Panel defaultSize={55} minSize={30}>
              <EditorPane />
            </Panel>
            <Separator className="panel-resize-handle" />
            <Panel defaultSize={27} minSize={18}>
              <ResultPane />
            </Panel>
          </Group>
        </Panel>
        <Separator className="panel-resize-handle panel-resize-handle-horizontal" />
        <Panel defaultSize={27} minSize={18}>
          <BottomPanel />
        </Panel>
      </Group>
      <StatusBar />
    </div>
  );
}
