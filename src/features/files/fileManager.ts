import { isTauri } from '@tauri-apps/api/core';
import { open, save } from '@tauri-apps/plugin-dialog';
import { readTextFile, writeTextFile } from '@tauri-apps/plugin-fs';
import { LazyStore } from '@tauri-apps/plugin-store';
import type { RecentFileEntry } from '../../domain/model/types';

const RECENT_FILES_KEY = 'recentFiles';
const STORE_PATH = 'workspace-store.json';
const MAX_RECENT_FILES = 8;
const browserRecentFilesKey = 'lp-solver-ide.recent-files';
const workspaceStore = new LazyStore(STORE_PATH, {
  autoSave: 100,
  defaults: { [RECENT_FILES_KEY]: [] },
});

export interface FileDocument {
  path: string;
  name: string;
  content: string;
}

export interface SampleDocument {
  id: string;
  title: string;
  fileName: string;
  content: string;
}

export const sampleDocuments: SampleDocument[] = [
  {
    id: 'production-plan',
    title: 'Production Plan',
    fileName: 'production-plan.lpi',
    content: `model ProductionPlan

max: 60x1 + 40x2

st:
c1: x1 + x2 <= 6
c2: 2x1 + x2 <= 9
c3: 2x1 + 3x2 <= 16

nonnegative: all`,
  },
  {
    id: 'mix-problem',
    title: 'Mix Problem',
    fileName: 'mix-problem.lpi',
    content: `model MixProblem

min: 4x1 + 6x2

st:
c1: 3x1 + 2x2 >= 12
c2: x1 + 4x2 >= 8

    nonnegative: all`,
  },
  {
    id: 'infeasible-demo',
    title: 'Infeasible Demo',
    fileName: 'infeasible-demo.lpi',
    content: `model InfeasibleDemo

max: x1

st:
c1: x1 <= 1
c2: x1 >= 3

nonnegative: all`,
  },
];

function getFileName(path: string) {
  return path.split(/[\\/]/).at(-1) || path;
}

function normalizeRecentFiles(entries: RecentFileEntry[]) {
  return entries
    .filter((entry) => Boolean(entry.path))
    .reduce<RecentFileEntry[]>((acc, entry) => {
      if (acc.some((candidate) => candidate.path === entry.path)) {
        return acc;
      }

      acc.push({
        path: entry.path,
        name: entry.name || getFileName(entry.path),
      });
      return acc;
    }, [])
    .slice(0, MAX_RECENT_FILES);
}

function loadBrowserRecentFiles() {
  if (typeof window === 'undefined') {
    return [];
  }

  try {
    const raw = window.localStorage.getItem(browserRecentFilesKey);
    return raw ? normalizeRecentFiles(JSON.parse(raw) as RecentFileEntry[]) : [];
  } catch {
    return [];
  }
}

function saveBrowserRecentFiles(entries: RecentFileEntry[]) {
  if (typeof window === 'undefined') {
    return;
  }

  window.localStorage.setItem(browserRecentFilesKey, JSON.stringify(entries));
}

async function writeRecentFiles(entries: RecentFileEntry[]) {
  const normalized = normalizeRecentFiles(entries);

  if (isTauri()) {
    await workspaceStore.set(RECENT_FILES_KEY, normalized);
    await workspaceStore.save();
  } else {
    saveBrowserRecentFiles(normalized);
  }

  return normalized;
}

export async function loadRecentFiles() {
  if (isTauri()) {
    const entries = (await workspaceStore.get<RecentFileEntry[]>(RECENT_FILES_KEY)) ?? [];
    return normalizeRecentFiles(entries);
  }

  return loadBrowserRecentFiles();
}

export async function rememberRecentFile(path: string) {
  const nextEntry = { path, name: getFileName(path) };
  const currentEntries = await loadRecentFiles();
  return writeRecentFiles([nextEntry, ...currentEntries]);
}

export async function openFile(pathOverride?: string) {
  if (!isTauri()) {
    return null;
  }

  const selectedPath =
    pathOverride ??
    (await open({
      title: 'Open LP Model',
      directory: false,
      multiple: false,
      fileAccessMode: 'scoped',
      filters: [{ name: 'LP Solver Model', extensions: ['lpi', 'txt'] }],
    }));

  if (!selectedPath || Array.isArray(selectedPath)) {
    return null;
  }

  const content = await readTextFile(selectedPath);
  await rememberRecentFile(selectedPath);

  return {
    path: selectedPath,
    name: getFileName(selectedPath),
    content,
  } satisfies FileDocument;
}

export async function saveFile(
  content: string,
  currentPath?: string | null,
  options?: { saveAs?: boolean },
) {
  if (!isTauri()) {
    return null;
  }

  const nextPath =
    !options?.saveAs && currentPath
      ? currentPath
      : await save({
          title: options?.saveAs ? 'Save LP Model As' : 'Save LP Model',
          defaultPath: currentPath ?? 'model.lpi',
          filters: [{ name: 'LP Solver Model', extensions: ['lpi'] }],
        });

  if (!nextPath) {
    return null;
  }

  await writeTextFile(nextPath, content);
  await rememberRecentFile(nextPath);

  return {
    path: nextPath,
    name: getFileName(nextPath),
  };
}

export async function saveFileAs(content: string, currentPath?: string | null) {
  return saveFile(content, currentPath, { saveAs: true });
}

export function loadSampleDocument(sampleId = sampleDocuments[0]?.id) {
  return sampleDocuments.find((sample) => sample.id === sampleId) ?? sampleDocuments[0];
}
