import { beforeEach, describe, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import type { CenterView } from '../../stores/workspaceStore';
import { EditorPane } from './EditorPane';

type MockWorkspaceState = {
  currentFilePath: string | null;
  currentFileName: string;
  editorContent: string;
  documentRevision: number;
  centerView: CenterView;
  openCenterTabs: CenterView[];
  isDirty: boolean;
  recentFiles: [];
  setCenterView: (view: CenterView) => void;
  ensureCenterTab: (view: CenterView) => void;
  activateCenterTab: (view: CenterView) => void;
  closeCenterTab: (view: CenterView) => void;
  replaceDocument: () => void;
  setEditorContent: () => void;
  markSaved: () => void;
};

const workspaceStoreMock = vi.hoisted(() => {
  let mockState: MockWorkspaceState;

  const DEFAULT_MODEL_TEMPLATE = `MODEL:
MAX = 60 * X1 + 40 * X2;

X1 + X2 <= 6;
2 * X1 + X2 <= 9;

X1 >= 0;
X2 >= 0;
END`;

  function ensureCenterTab(openCenterTabs: CenterView[], view: CenterView): CenterView[] {
    return openCenterTabs.includes(view) ? openCenterTabs : [...openCenterTabs, view];
  }

  function createState(
    overrides: Partial<
      Omit<
        MockWorkspaceState,
        | 'setCenterView'
        | 'ensureCenterTab'
        | 'activateCenterTab'
        | 'closeCenterTab'
        | 'replaceDocument'
        | 'setEditorContent'
        | 'markSaved'
      >
    > = {},
  ): MockWorkspaceState {
    return {
      currentFilePath: null,
      currentFileName: '未命名.lpi',
      editorContent: '',
      documentRevision: 0,
      centerView: 'welcome',
      openCenterTabs: ['welcome'],
      isDirty: false,
      recentFiles: [],
      setCenterView: (centerView) => {
        mockState = {
          ...mockState,
          centerView,
          openCenterTabs: ensureCenterTab(mockState.openCenterTabs, centerView),
        };
      },
      ensureCenterTab: (centerView) => {
        mockState = {
          ...mockState,
          centerView,
          openCenterTabs: ensureCenterTab(mockState.openCenterTabs, centerView),
        };
      },
      activateCenterTab: (centerView) => {
        mockState = {
          ...mockState,
          centerView,
          openCenterTabs: ensureCenterTab(mockState.openCenterTabs, centerView),
        };
      },
      closeCenterTab: (centerView) => {
        const nextOpenTabs = mockState.openCenterTabs.filter((tab) => tab !== centerView);
        const openCenterTabs: CenterView[] =
          nextOpenTabs.length > 0 ? nextOpenTabs : ['welcome'];
        const nextCenterView = openCenterTabs.includes(mockState.centerView)
          ? mockState.centerView
          : (openCenterTabs[0] ?? 'welcome');

        mockState = {
          ...mockState,
          openCenterTabs,
          centerView: nextCenterView,
        };
      },
      replaceDocument: () => {},
      setEditorContent: () => {},
      markSaved: () => {},
      ...overrides,
    };
  }

  return {
    DEFAULT_MODEL_TEMPLATE,
    createState,
    getState: () => mockState,
    setState: (nextState: MockWorkspaceState) => {
      mockState = nextState;
    },
  };
});

vi.mock('../../stores/workspaceStore', () => {
  const useWorkspaceStore = Object.assign(
    <T,>(selector: (state: MockWorkspaceState) => T) => selector(workspaceStoreMock.getState()),
    {
      getState: () => workspaceStoreMock.getState(),
      setState: (
        partial:
          | Partial<MockWorkspaceState>
          | ((state: MockWorkspaceState) => Partial<MockWorkspaceState>),
      ) => {
        const currentState = workspaceStoreMock.getState();
        const nextPartial = typeof partial === 'function' ? partial(currentState) : partial;
        workspaceStoreMock.setState({
          ...currentState,
          ...nextPartial,
        });
      },
    },
  );

  return {
    DEFAULT_MODEL_TEMPLATE: workspaceStoreMock.DEFAULT_MODEL_TEMPLATE,
    useWorkspaceStore,
  };
});

import { useWorkspaceStore } from '../../stores/workspaceStore';

describe('EditorPane', () => {
  beforeEach(() => {
    workspaceStoreMock.setState(workspaceStoreMock.createState());
    useWorkspaceStore.setState(workspaceStoreMock.getState());
  });

  it('renders semantic editor tabs with an animated active highlight hook', () => {
    const markup = renderToStaticMarkup(<EditorPane />);

    expect(markup).toContain('editor-tab-list');
    expect(markup).toContain('editor-tab ui-pressable is-active');
    expect(markup).toContain('editor-tab-highlight');
  });

  it('keeps the editor surface stretchable to avoid right-side black gaps', () => {
    const markup = renderToStaticMarkup(<EditorPane />);

    expect(markup).toContain('panel-frame panel-frame-editor editor-pane-shell');
    expect(markup).toContain('editor-surface');
  });

  it('surfaces the shell theme selector and removes the local import action', () => {
    useWorkspaceStore.getState().setCenterView('editor');

    const markup = renderToStaticMarkup(<EditorPane />);
    const runIndex = markup.indexOf('run-button');
    const themeIndex = markup.indexOf('theme-selector');

    expect(markup).toContain('theme-selector');
    expect(markup).not.toContain('打开本地模型');
    expect(runIndex).toBeGreaterThan(-1);
    expect(themeIndex).toBeGreaterThan(-1);
    expect(runIndex).toBeLessThan(themeIndex);
  });

  it('renders a dedicated architecture overview tab instead of reusing the syntax page', () => {
    useWorkspaceStore.getState().setCenterView('architecture');
    expect(useWorkspaceStore.getState()).toMatchObject({
      centerView: 'architecture',
      openCenterTabs: ['welcome', 'architecture'],
    });

    const markup = renderToStaticMarkup(<EditorPane />);

    expect(markup).toContain('技术架构');
    expect(markup).toContain('前端壳层');
    expect(markup).not.toContain('LINGO-LP 子集语法');
  });
});
