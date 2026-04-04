import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { useWorkspaceStore } from '../stores/workspaceStore';
import { useIdeCommands } from './useIdeCommands';

describe('useIdeCommands', () => {
  it('opens a dedicated architecture view separately from syntax reference', () => {
    useWorkspaceStore.setState({
      currentFilePath: null,
      currentFileName: '未命名.lpi',
      editorContent: '',
      documentRevision: 0,
      centerView: 'welcome',
      openCenterTabs: ['welcome'],
      isDirty: false,
      recentFiles: [],
    });

    let commands: ReturnType<typeof useIdeCommands> | undefined;

    function CaptureCommands() {
      commands = useIdeCommands();
      return null;
    }

    renderToStaticMarkup(<CaptureCommands />);

    if (!commands) {
      throw new Error('expected commands to be captured');
    }

    expect(typeof (commands as any).showArchitectureOverview).toBe('function');

    (commands as any).showArchitectureOverview();
    expect(useWorkspaceStore.getState()).toMatchObject({
      centerView: 'architecture',
      openCenterTabs: ['welcome', 'architecture'],
    });

    commands.showSyntaxReference();
    expect(useWorkspaceStore.getState()).toMatchObject({
      centerView: 'syntax',
      openCenterTabs: ['welcome', 'architecture', 'syntax'],
    });
  });
});
