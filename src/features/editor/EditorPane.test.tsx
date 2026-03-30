import { beforeEach, describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { useWorkspaceStore } from '../../stores/workspaceStore';
import { EditorPane } from './EditorPane';

describe('EditorPane', () => {
  beforeEach(() => {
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
  });

  it('renders semantic editor tabs with an animated active highlight hook', () => {
    const markup = renderToStaticMarkup(<EditorPane />);

    expect(markup).toContain('editor-tab-list');
    expect(markup).toContain('editor-tab ui-pressable is-active');
    expect(markup).toContain('editor-tab-highlight');
    expect(markup).not.toContain('text-neutral-');
  });

  it('keeps the editor surface stretchable to avoid right-side black gaps', () => {
    const markup = renderToStaticMarkup(<EditorPane />);

    expect(markup).toContain('panel-frame panel-frame-editor editor-pane-shell');
    expect(markup).toContain('editor-surface');
  });
});
