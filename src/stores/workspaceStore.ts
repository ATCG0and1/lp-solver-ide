import { create } from 'zustand';
import type { RecentFileEntry } from '../domain/model/types';

const defaultEditorContent = `model ProductionPlan

max: 60x1 + 40x2

st:
c1: x1 + x2 <= 6
c2: 2x1 + x2 <= 9
c3: 2x1 + 3x2 <= 16

nonnegative: all`;

interface WorkspaceState {
  currentFilePath: string | null;
  currentFileName: string;
  editorContent: string;
  isDirty: boolean;
  recentFiles: RecentFileEntry[];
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
    return 'Untitled.lpi';
  }

  return path.split(/[\\/]/).at(-1) || 'Untitled.lpi';
}

export const useWorkspaceStore = create<WorkspaceState>((set) => ({
  currentFilePath: null,
  currentFileName: 'Untitled.lpi',
  editorContent: defaultEditorContent,
  isDirty: false,
  recentFiles: [],
  replaceDocument: ({ content, fileName, filePath = null }) =>
    set({
      currentFilePath: filePath,
      currentFileName: fileName,
      editorContent: content,
      isDirty: false,
    }),
  setEditorContent: (editorContent) =>
    set((state) => ({
      editorContent,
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
