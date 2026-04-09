import { beforeEach, describe, expect, it } from 'vitest';
import { useWorkspaceStore } from './workspaceStore';

describe('workspaceStore center tabs', () => {
  beforeEach(() => {
    useWorkspaceStore.setState({
      currentFilePath: null,
      currentFileName: '未命名.lpi',
      editorContent: '',
      centerView: 'welcome',
      openCenterTabs: ['welcome'],
      isDirty: false,
      recentFiles: [],
    });
  });

  it('opens and activates syntax tab on demand', () => {
    useWorkspaceStore.getState().ensureCenterTab('syntax');

    expect(useWorkspaceStore.getState()).toMatchObject({
      centerView: 'syntax',
      openCenterTabs: ['welcome', 'syntax'],
    });
  });

  it('opens editor tab when replacing the document', () => {
    useWorkspaceStore.getState().replaceDocument({
      content: 'MODEL:\nEND',
      fileName: 'demo.lpi',
      filePath: null,
    });

    expect(useWorkspaceStore.getState()).toMatchObject({
      centerView: 'editor',
      openCenterTabs: ['welcome', 'editor'],
      currentFileName: 'demo.lpi',
    });
  });

  it('falls back to editor when closing syntax with an open document', () => {
    useWorkspaceStore.setState({
      centerView: 'syntax',
      openCenterTabs: ['welcome', 'editor', 'syntax'],
      currentFileName: 'demo.lpi',
      editorContent: 'MODEL:\nEND',
    });

    useWorkspaceStore.getState().closeCenterTab('syntax');

    expect(useWorkspaceStore.getState()).toMatchObject({
      centerView: 'editor',
      openCenterTabs: ['welcome', 'editor'],
    });
  });

  it('keeps welcome tab alive when closing the last remaining tab', () => {
    useWorkspaceStore.getState().closeCenterTab('welcome');

    expect(useWorkspaceStore.getState()).toMatchObject({
      centerView: 'welcome',
      openCenterTabs: ['welcome'],
    });
  });

  it('falls back to architecture when welcome closes but architecture is still open', () => {
    useWorkspaceStore.setState({
      centerView: 'welcome',
      openCenterTabs: ['welcome', 'architecture'],
      currentFileName: '未命名.lpi',
      editorContent: '',
    });

    useWorkspaceStore.getState().closeCenterTab('welcome');

    expect(useWorkspaceStore.getState()).toMatchObject({
      centerView: 'architecture',
      openCenterTabs: ['architecture'],
    });
  });
});
