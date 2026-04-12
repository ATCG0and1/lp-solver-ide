import { useCallback, useEffect, useMemo, useState } from 'react';
import { ChevronDown, ChevronRight, FileText, Folder } from 'lucide-react';
import { useIdeCommands } from './useIdeCommands';
import { useRecentFilesStore } from '../features/files/recentFilesStore';
import { sampleDocuments } from '../features/files/sampleDocuments';
import { useLayoutStore } from '../stores/layoutStore';
import { useWorkspaceStore } from '../stores/workspaceStore';

interface ExplorerNode {
  id: string;
  label: string;
  type: 'folder' | 'file';
  meta?: string;
  isCurrent?: boolean;
  onOpen?: () => void;
  children?: ExplorerNode[];
}

interface ExplorerEntry {
  path: string;
  meta?: string;
  isCurrent?: boolean;
  onOpen?: () => void;
}

const WORKSPACE_EXCLUDE_PREFIXES = [
  '/node_modules/',
  '/dist/',
  '/.git/',
  '/.vscode/',
  '/.idea/',
  '/.worktrees/',
  '/src-tauri/target/',
];

const WORKSPACE_TEXT_EXTENSIONS = new Set([
  '.md',
  '.txt',
  '.lpi',
  '.ts',
  '.tsx',
  '.js',
  '.jsx',
  '.json',
  '.css',
  '.html',
  '.yml',
  '.yaml',
  '.toml',
  '.ini',
  '.csv',
  '.xml',
  '.svg',
]);

const WORKSPACE_LOADERS = getWorkspaceLoaders();
const WORKSPACE_PATHS = Array.from(WORKSPACE_LOADERS.keys());

export function ExplorerTree() {
  const currentFileName = useWorkspaceStore((state) => state.currentFileName);
  const currentFilePath = useWorkspaceStore((state) => state.currentFilePath);
  const recentFiles = useRecentFilesStore((state) => state.recentFiles);
  const hydrateRecentFiles = useRecentFilesStore((state) => state.hydrateRecentFiles);
  const { openModel, loadSample } = useIdeCommands();
  const [expandedIds, setExpandedIds] = useState<string[]>(() => ['samples']);

  useEffect(() => {
    void hydrateRecentFiles();
  }, [hydrateRecentFiles]);

  const openWorkspaceFile = useCallback(async (path: string, loader: () => Promise<string>) => {
    try {
      const content = await loader();
      useWorkspaceStore.getState().replaceDocument({
        content,
        fileName: path.split('/').at(-1) ?? path,
        filePath: path,
      });
      useLayoutStore.getState().showBottomPanel('problems');
    } catch (error) {
      console.error('读取工作区文件失败。', error);
    }
  }, []);

  const tree = useMemo<ExplorerNode[]>(() => {
    const entries = new Map<string, ExplorerEntry>();
    const normalizedCurrentPath = currentFilePath
      ? normalizePath(currentFilePath)
      : currentFileName;

    const upsertEntry = (entry: ExplorerEntry) => {
      const existing = entries.get(entry.path);
      entries.set(entry.path, {
        path: entry.path,
        meta: entry.meta ?? existing?.meta,
        isCurrent: Boolean(entry.isCurrent || existing?.isCurrent),
        onOpen: entry.onOpen ?? existing?.onOpen,
      });
    };

    if (WORKSPACE_PATHS.length > 0) {
      WORKSPACE_PATHS.forEach((path) => {
        const loader = WORKSPACE_LOADERS.get(path);
        upsertEntry({
          path,
          onOpen: loader ? () => void openWorkspaceFile(path, loader) : undefined,
        });
      });
    }

    for (const sample of sampleDocuments) {
      upsertEntry({
        path: normalizePath(`samples/${sample.fileName}`),
        meta: sample.title,
        onOpen: () => loadSample(sample.id),
        isCurrent: sample.fileName === currentFileName,
      });
    }

    for (const file of recentFiles) {
      upsertEntry({
        path: normalizePath(file.path),
        meta: file.path,
        isCurrent: file.name === currentFileName,
        onOpen: () => void openModel(file.path),
      });
    }

    if (normalizedCurrentPath) {
      upsertEntry({
        path: normalizedCurrentPath,
        meta: currentFilePath ?? undefined,
        isCurrent: true,
      });
    }

    const rootNodes: ExplorerNode[] = [];

    for (const entry of entries.values()) {
      insertPath(rootNodes, entry.path, entry);
    }

    sortNodes(rootNodes);
    return rootNodes;
  }, [currentFileName, currentFilePath, loadSample, openModel, openWorkspaceFile, recentFiles]);

  const toggleFolder = (id: string) => {
    setExpandedIds((prev) =>
      prev.includes(id) ? prev.filter((entry) => entry !== id) : [...prev, id],
    );
  };

  const isExpanded = (id: string) => expandedIds.includes(id);

  return (
    <div className="explorer-tree" role="tree">
      {tree.map((node) => (
        <TreeNode
          depth={0}
          isExpanded={isExpanded}
          key={node.id}
          node={node}
          onToggle={toggleFolder}
        />
      ))}
    </div>
  );
}

function TreeNode({
  node,
  depth,
  isExpanded,
  onToggle,
}: {
  node: ExplorerNode;
  depth: number;
  isExpanded: (id: string) => boolean;
  onToggle: (id: string) => void;
}) {
  const hasChildren = node.type === 'folder';
  const expanded = hasChildren ? isExpanded(node.id) : false;

  return (
    <div className="explorer-node" role="treeitem" aria-expanded={hasChildren ? expanded : undefined}>
      <button
        className={`tree-item tree-item-action ${node.isCurrent ? 'tree-item-current' : ''}`}
        onClick={() => {
          if (hasChildren) {
            onToggle(node.id);
            return;
          }
          node.onOpen?.();
        }}
        style={{ paddingLeft: 12 + depth * 14 }}
        type="button"
      >
        <span className="tree-item-leading">
          {hasChildren ? (
            expanded ? (
              <ChevronDown size={14} />
            ) : (
              <ChevronRight size={14} />
            )
          ) : (
            <span className="tree-item-spacer" aria-hidden="true" />
          )}
          {hasChildren ? <Folder size={14} /> : <FileText size={14} />}
          <span className="tree-item-title">{node.label}</span>
        </span>
        {node.meta && node.meta !== node.label ? (
          <span className="tree-item-meta">{node.meta}</span>
        ) : null}
      </button>
      {hasChildren && expanded ? (
        node.children && node.children.length > 0 ? (
          node.children.map((child) => (
            <TreeNode
              depth={depth + 1}
              isExpanded={isExpanded}
              key={child.id}
              node={child}
              onToggle={onToggle}
            />
          ))
        ) : (
          <div className="explorer-empty" style={{ paddingLeft: 26 + depth * 14 }}>
            <p className="empty-copy">暂无内容。</p>
          </div>
        )
      ) : null}
    </div>
  );
}

function normalizePath(path: string) {
  return path
    .replace(/\\/g, '/')
    .replace(/^\.\//, '')
    .replace(/^\/+/, '')
    .replace(/\/+$/, '');
}

function isTauriRuntime() {
  if (typeof window === 'undefined') {
    return false;
  }

  const runtimeWindow = window as typeof window & {
    __TAURI__?: unknown;
    __TAURI_INTERNALS__?: unknown;
  };

  return Boolean(runtimeWindow.__TAURI__ || runtimeWindow.__TAURI_INTERNALS__);
}

function getWorkspaceLoaders() {
  if (typeof window === 'undefined') {
    return new Map<string, () => Promise<string>>();
  }

  if (isTauriRuntime()) {
    return new Map<string, () => Promise<string>>();
  }

  // Limit browser-mode workspace hydration to authored project files. A root-wide
  // glob causes Vite to materialize the entire repository into the build graph.
  const glob = import.meta.glob(
    [
      '/src/**/*',
      '/samples/**/*',
      '/docs/**/*',
      '/README.md',
      '/index.html',
      '/package.json',
      '/vite.config.ts',
      '/tsconfig*.json',
      '!/src/**/*.test.*',
      '!/src/**/*.spec.*',
      '!/test-results/**',
    ],
    { query: '?raw', import: 'default' },
  );
  const loaders = new Map<string, () => Promise<string>>();

  Object.entries(glob)
    .filter(([path]) => !WORKSPACE_EXCLUDE_PREFIXES.some((prefix) => path.startsWith(prefix)))
    .filter(([path]) => !path.endsWith('.map'))
    .filter(([path]) => isTextWorkspaceFile(path))
    .forEach(([path, loader]) => {
      loaders.set(normalizePath(path), loader as () => Promise<string>);
    });

  return loaders;
}

function isTextWorkspaceFile(path: string) {
  const lower = path.toLowerCase();
  if (lower.endsWith('/.gitignore') || lower.endsWith('/.gitattributes')) {
    return true;
  }

  return Array.from(WORKSPACE_TEXT_EXTENSIONS).some((ext) => lower.endsWith(ext));
}

function insertPath(
  nodes: ExplorerNode[],
  rawPath: string,
  entry: ExplorerEntry,
  parentPath = '',
) {
  const segments = rawPath.split('/').filter(Boolean);
  if (segments.length === 0) {
    return;
  }

  const [head, ...rest] = segments;
  if (!head) {
    return;
  }

  const currentPath = parentPath ? `${parentPath}/${head}` : head;

  if (rest.length === 0) {
    nodes.push({
      id: entry.path,
      label: head,
      type: 'file',
      meta: entry.meta,
      isCurrent: entry.isCurrent,
      onOpen: entry.onOpen,
    });
    return;
  }

  let folder = nodes.find((node) => node.type === 'folder' && node.label === head);
  if (!folder) {
    folder = {
      id: currentPath,
      label: head,
      type: 'folder',
      children: [],
    };
    nodes.push(folder);
  }

  if (!folder.children) {
    folder.children = [];
  }

  insertPath(folder.children, rest.join('/'), entry, currentPath);
}

function sortNodes(nodes: ExplorerNode[]) {
  nodes.sort((a, b) => {
    if (a.type !== b.type) {
      return a.type === 'folder' ? -1 : 1;
    }
    return a.label.localeCompare(b.label, 'zh-CN');
  });

  nodes.forEach((node) => {
    if (node.children) {
      sortNodes(node.children);
    }
  });
}
