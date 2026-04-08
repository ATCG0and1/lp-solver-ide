import { beforeEach, describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { AppShell } from './AppShell';
import { useLayoutStore } from '../stores/layoutStore';
import { useRunStore } from '../stores/runStore';
import { useWorkspaceStore } from '../stores/workspaceStore';
import { useSettingsStore } from '../stores/settingsStore';

describe('AppShell', () => {
  beforeEach(() => {
    useSettingsStore.setState({
      displayMode: 'fraction',
      themeId: 'zed-midnight',
      showAllVariables: false,
    });
    useLayoutStore.setState({
      isResultPaneVisible: false,
      isBottomPaneVisible: false,
      bottomPanelTab: 'problems',
    });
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
    useRunStore.setState({
      solveStatus: 'IDLE',
      result: null,
      currentStep: 0,
      editorProblems: [],
      editorCompileSnapshot: null,
      runtimeProblems: [],
      problems: [],
      selectedProblemKey: null,
      problemNavigationRequest: null,
      runLogs: [],
    });
  });

  it('renders theme scene layers and clustered shell regions', () => {
    const markup = renderToStaticMarkup(<AppShell />);

    expect(markup).toContain('app-shell-scene');
    expect(markup).toContain('app-shell-noise');
    expect(markup).toContain('workspace-stage');
    expect(markup).toContain('status-group-left');
    expect(markup).toContain('status-group-right');
  });
});
