import { create } from 'zustand';
import type { RecentFileEntry } from '../../domain/model/types';
import {
  loadRecentFiles as loadRecentFileEntries,
  rememberRecentFile as persistRecentFile,
} from './fileManager';

interface RecentFilesState {
  recentFiles: RecentFileEntry[];
  hydrateRecentFiles: () => Promise<void>;
  rememberRecentFile: (path: string) => Promise<void>;
}

export const useRecentFilesStore = create<RecentFilesState>((set) => ({
  recentFiles: [],
  hydrateRecentFiles: async () => {
    const recentFiles = await loadRecentFileEntries();
    set({ recentFiles });
  },
  rememberRecentFile: async (path) => {
    const recentFiles = await persistRecentFile(path);
    set({ recentFiles });
  },
}));
