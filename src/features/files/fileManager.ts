import type { RecentFileEntry } from '../../domain/model/types';

const RECENT_FILES_KEY = 'recentFiles';
const STORE_PATH = 'workspace-store.json';
const MAX_RECENT_FILES = 8;
const browserRecentFilesKey = 'lp-solver-ide.recent-files';
type WorkspaceStoreAdapter = {
  get: <T>(key: string) => Promise<T | null>;
  set: (key: string, value: unknown) => Promise<void>;
  save: () => Promise<void>;
};
let tauriAvailabilityPromise: Promise<boolean> | null = null;
let workspaceStorePromise: Promise<WorkspaceStoreAdapter> | null = null;

export interface FileDocument {
  path: string | null;
  name: string;
  content: string;
}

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

async function isTauriEnvironment() {
  if (typeof window !== 'undefined' && !hasTauriRuntime()) {
    return false;
  }

  if (!tauriAvailabilityPromise) {
    tauriAvailabilityPromise = import('@tauri-apps/api/core')
      .then(({ isTauri }) => isTauri())
      .catch(() => false);
  }

  return tauriAvailabilityPromise;
}

function hasTauriRuntime() {
  if (typeof window === 'undefined') {
    return false;
  }

  const runtimeWindow = window as typeof window & {
    __TAURI__?: unknown;
    __TAURI_INTERNALS__?: unknown;
  };

  return Boolean(runtimeWindow.__TAURI__ || runtimeWindow.__TAURI_INTERNALS__);
}

async function getWorkspaceStore() {
  if (!workspaceStorePromise) {
    workspaceStorePromise = import('@tauri-apps/plugin-store').then(({ LazyStore }) => {
      const store = new LazyStore(STORE_PATH, {
        autoSave: 100,
        defaults: { [RECENT_FILES_KEY]: [] },
      });

      return {
        get: async <T>(key: string) => (await store.get<T>(key)) ?? null,
        set: (key: string, value: unknown) => store.set(key, value),
        save: () => store.save(),
      } satisfies WorkspaceStoreAdapter;
    });
  }

  return workspaceStorePromise;
}

async function writeRecentFiles(entries: RecentFileEntry[]) {
  const normalized = normalizeRecentFiles(entries);

  if (await isTauriEnvironment()) {
    const workspaceStore = await getWorkspaceStore();
    await workspaceStore.set(RECENT_FILES_KEY, normalized);
    await workspaceStore.save();
  } else {
    saveBrowserRecentFiles(normalized);
  }

  return normalized;
}

export async function loadRecentFiles() {
  if (await isTauriEnvironment()) {
    const workspaceStore = await getWorkspaceStore();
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
  if (typeof window !== 'undefined' && !hasTauriRuntime() && !pathOverride) {
    return openBrowserFile();
  }

  if (!(await isTauriEnvironment())) {
    return null;
  }

  const { open } = await import('@tauri-apps/plugin-dialog');
  const { readTextFile } = await import('@tauri-apps/plugin-fs');
  const selectedPath =
    pathOverride ??
    (await open({
      title: '打开 LP 模型',
      directory: false,
      multiple: false,
      fileAccessMode: 'scoped',
      filters: [{ name: 'LP 模型文件', extensions: ['lpi', 'txt'] }],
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

async function openBrowserFile(): Promise<FileDocument | null> {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return null;
  }

  return new Promise<FileDocument | null>((resolve) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.lpi,.txt,text/plain';
    input.style.position = 'fixed';
    input.style.left = '-9999px';
    input.style.opacity = '0';
    let settled = false;
    let focusTimeoutId = 0;

    const cleanup = () => {
      if (focusTimeoutId) {
        window.clearTimeout(focusTimeoutId);
      }
      input.removeEventListener('change', handleChange);
      input.removeEventListener('cancel', handleCancel as EventListener);
      window.removeEventListener('focus', handleWindowFocus);
      input.remove();
    };

    const finish = (value: FileDocument | null) => {
      if (settled) {
        return;
      }

      settled = true;
      cleanup();
      resolve(value);
    };

    const handleCancel = () => {
      finish(null);
    };

    const handleWindowFocus = () => {
      focusTimeoutId = window.setTimeout(() => {
        if (!input.files?.length) {
          finish(null);
        }
      }, 0);
    };

    const handleChange = async () => {
      const file = input.files?.[0] ?? null;
      if (!file) {
        finish(null);
        return;
      }

      try {
        const content = await file.text();
        finish({
          path: null,
          name: file.name,
          content,
        });
      } catch (error) {
        console.error('读取本地模型失败。', error);
        finish(null);
      }
    };

    input.addEventListener('change', handleChange, { once: true });
    input.addEventListener('cancel', handleCancel as EventListener, { once: true });
    window.addEventListener('focus', handleWindowFocus, { once: true });
    document.body.appendChild(input);
    input.click();
  });
}

export async function saveFile(
  content: string,
  currentPath?: string | null,
  options?: { saveAs?: boolean },
) {
  if (!(await isTauriEnvironment())) {
    return null;
  }

  const { save } = await import('@tauri-apps/plugin-dialog');
  const { writeTextFile } = await import('@tauri-apps/plugin-fs');
  const nextPath =
    !options?.saveAs && currentPath
      ? currentPath
      : await save({
          title: options?.saveAs ? '另存为 LP 模型' : '保存 LP 模型',
          defaultPath: currentPath ?? 'model.lpi',
          filters: [{ name: 'LP 模型文件', extensions: ['lpi'] }],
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

export async function exportTextReport(content: string, suggestedName = 'lp-report.txt') {
  if (await isTauriEnvironment()) {
    const { save } = await import('@tauri-apps/plugin-dialog');
    const { writeTextFile } = await import('@tauri-apps/plugin-fs');
    const targetPath = await save({
      title: '导出求解报告',
      defaultPath: suggestedName,
      filters: [{ name: '文本报告', extensions: ['txt'] }],
    });

    if (!targetPath) {
      return null;
    }

    await writeTextFile(targetPath, content);

    return {
      path: targetPath,
      name: getFileName(targetPath),
    };
  }

  if (typeof window !== 'undefined') {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const downloadUrl = window.URL.createObjectURL(blob);
    const link = window.document.createElement('a');
    link.href = downloadUrl;
    link.download = suggestedName;
    window.document.body.appendChild(link);
    link.click();
    window.document.body.removeChild(link);
    window.URL.revokeObjectURL(downloadUrl);

    return {
      path: suggestedName,
      name: suggestedName,
    };
  }

  return null;
}
