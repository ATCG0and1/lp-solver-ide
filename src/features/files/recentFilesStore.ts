import { create } from 'zustand';
import type { RecentFileEntry } from '../../domain/model/types';

interface RecentFilesState {
  recentFiles: RecentFileEntry[];
  hydrateRecentFiles: () => Promise<void>;
  rememberRecentFile: (path: string) => Promise<void>;
}

export const useRecentFilesStore = create<RecentFilesState>((set) => ({
  recentFiles: [],
  hydrateRecentFiles: async () => {
    const { loadRecentFiles } = await import('./fileManager');
    const recentFiles = await loadRecentFiles();
    set({ recentFiles });
  },
  rememberRecentFile: async (path) => {
    const { rememberRecentFile } = await import('./fileManager');
    const recentFiles = await rememberRecentFile(path);
    set({ recentFiles });
  },
}));
