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

  it('renders a dedicated architecture tab instead of falling back to the editor placeholder', () => {
    useWorkspaceStore.setState({
      centerView: 'architecture' as never,
      openCenterTabs: ['welcome', 'architecture' as never],
    });

    const markup = renderToStaticMarkup(<EditorPane />);

    expect(markup).toContain('技术栈与架构');
    expect(markup).toContain('本项目技术栈与架构介绍');
    expect(markup).not.toContain('正在加载编辑器');
  });
});
