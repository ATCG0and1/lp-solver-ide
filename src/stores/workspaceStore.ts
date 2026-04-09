import { create } from 'zustand';
import type { RecentFileEntry } from '../domain/model/types';

export const DEFAULT_MODEL_TEMPLATE = `MODEL:
MAX = 60 * X1 + 40 * X2;

X1 + X2 <= 6;
2 * X1 + X2 <= 9;

X1 >= 0;
X2 >= 0;
END`;

export type CenterView = 'welcome' | 'architecture' | 'syntax' | 'editor';

interface WorkspaceState {
  currentFilePath: string | null;
  currentFileName: string;
  editorContent: string;
  documentRevision: number;
  centerView: CenterView;
  openCenterTabs: CenterView[];
  isDirty: boolean;
  recentFiles: RecentFileEntry[];
  setCenterView: (view: CenterView) => void;
  ensureCenterTab: (view: CenterView) => void;
  activateCenterTab: (view: CenterView) => void;
  closeCenterTab: (view: CenterView) => void;
  replaceDocument: (document: {
    content: string;
    fileName: string;
    filePath?: string | null;
  }) => void;
  setEditorContent: (content: string) => void;
  markSaved: (nextPath?: string | null) => void;
}

function getFileName(path: string | null) {
  if (!path) {
    return '未命名.lpi';
  }

  return path.split(/[\\/]/).at(-1) || '未命名.lpi';
}

function ensureCenterTab(openCenterTabs: CenterView[], view: CenterView): CenterView[] {
  return openCenterTabs.includes(view) ? openCenterTabs : [...openCenterTabs, view];
}

function getFallbackCenterView(openCenterTabs: CenterView[]) {
  if (openCenterTabs.includes('editor')) {
    return 'editor';
  }

  if (openCenterTabs.includes('architecture')) {
    return 'architecture';
  }

  if (openCenterTabs.includes('welcome')) {
    return 'welcome';
  }

  if (openCenterTabs.includes('syntax')) {
    return 'syntax';
  }

  return 'welcome';
}

export const useWorkspaceStore = create<WorkspaceState>((set) => ({
  currentFilePath: null,
  currentFileName: '未命名.lpi',
  editorContent: '',
  documentRevision: 0,
  centerView: 'welcome',
  openCenterTabs: ['welcome'],
  isDirty: false,
  recentFiles: [],
  setCenterView: (centerView) =>
    set((state) => ({
      centerView,
      openCenterTabs: ensureCenterTab(state.openCenterTabs, centerView),
    })),
  ensureCenterTab: (centerView) =>
    set((state) => ({
      centerView,
      openCenterTabs: ensureCenterTab(state.openCenterTabs, centerView),
    })),
  activateCenterTab: (centerView) =>
    set((state) => ({
      centerView,
      openCenterTabs: ensureCenterTab(state.openCenterTabs, centerView),
    })),
  closeCenterTab: (centerView) =>
    set((state) => {
      const nextOpenTabs = state.openCenterTabs.filter((tab) => tab !== centerView);
      const openCenterTabs: CenterView[] = nextOpenTabs.length > 0 ? nextOpenTabs : ['welcome'];
      const nextCenterView =
        state.centerView === centerView || !openCenterTabs.includes(state.centerView)
          ? getFallbackCenterView(openCenterTabs)
          : state.centerView;

      return {
        openCenterTabs,
        centerView: nextCenterView,
      };
    }),
  replaceDocument: ({ content, fileName, filePath = null }) =>
    set((state) => ({
      currentFilePath: filePath,
      currentFileName: fileName,
      editorContent: content,
      documentRevision: state.documentRevision + 1,
      centerView: 'editor',
      openCenterTabs: ensureCenterTab(state.openCenterTabs, 'editor'),
      isDirty: false,
    })),
  setEditorContent: (editorContent) =>
    set((state) => ({
      editorContent,
      centerView: 'editor',
      openCenterTabs: ensureCenterTab(state.openCenterTabs, 'editor'),
      isDirty: editorContent !== state.editorContent || state.isDirty,
    })),
  markSaved: (nextPath) =>
    set((state) => {
      const currentFilePath =
        typeof nextPath === 'undefined' ? state.currentFilePath : nextPath;

      return {
        currentFilePath,
        currentFileName: getFileName(currentFilePath),
        isDirty: false,
      };
    }),
}));
