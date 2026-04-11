import { useEffect, useMemo, useState } from 'react';
import { ChevronDown, ChevronRight, FileText, Folder } from 'lucide-react';
import { useIdeCommands } from './useIdeCommands';
import { useRecentFilesStore } from '../features/files/recentFilesStore';
import { sampleDocuments } from '../features/files/sampleDocuments';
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

const DEMO_PATHS = [
  'references/README.md',
  'samples/production-plan.lpi',
  'samples/mix-problem.lpi',
  'samples/infeasible-demo.lpi',
  'src/app/ActivityBar.test.tsx',
  'src/app/PrimarySidebar.tsx',
  'src/styles/base.css',
  'docs/plans/2026-03-27-current-core-features.md',
  'e2e/ide-chrome.spec.ts',
];

export function ExplorerTree() {
  const currentFileName = useWorkspaceStore((state) => state.currentFileName);
  const currentFilePath = useWorkspaceStore((state) => state.currentFilePath);
  const recentFiles = useRecentFilesStore((state) => state.recentFiles);
  const hydrateRecentFiles = useRecentFilesStore((state) => state.hydrateRecentFiles);
  const { openModel, loadSample } = useIdeCommands();
  const [expandedIds, setExpandedIds] = useState<string[]>([]);

  useEffect(() => {
    void hydrateRecentFiles();
  }, [hydrateRecentFiles]);

  const tree = useMemo<ExplorerNode[]>(() => {
    const entries: ExplorerEntry[] = [];
    const normalizedCurrentPath = currentFilePath
      ? normalizePath(currentFilePath)
      : currentFileName;

    if (normalizedCurrentPath) {
      entries.push({
        path: normalizedCurrentPath,
        meta: currentFilePath ?? undefined,
        isCurrent: true,
      });
    }

    for (const file of recentFiles) {
      entries.push({
        path: normalizePath(file.path),
        meta: file.path,
        isCurrent: file.name === currentFileName,
        onOpen: () => void openModel(file.path),
      });
    }

    for (const sample of sampleDocuments) {
      entries.push({
        path: `samples/${sample.fileName}`,
        meta: sample.fileName,
        onOpen: () => loadSample(sample.id),
        isCurrent: sample.fileName === currentFileName,
      });
    }

    if (!currentFilePath && recentFiles.length === 0) {
      DEMO_PATHS.forEach((path) => {
        entries.push({ path });
      });
    }

    const rootNodes: ExplorerNode[] = [];

    const seen = new Set<string>();
    for (const entry of entries) {
      if (seen.has(entry.path)) {
        continue;
      }
      seen.add(entry.path);
      insertPath(rootNodes, entry.path, entry);
    }

    sortNodes(rootNodes);
    return rootNodes;
  }, [currentFileName, currentFilePath, loadSample, openModel, recentFiles]);

  useEffect(() => {
    if (expandedIds.length === 0) {
      setExpandedIds(['samples']);
    }
  }, [expandedIds.length]);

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
        {node.meta ? <span className="tree-item-meta">{node.meta}</span> : null}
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
  const parts = path.split(/[\\/]/).filter(Boolean);
  return parts.slice(-3).join('/');
}

function insertPath(nodes: ExplorerNode[], rawPath: string, entry: ExplorerEntry) {
  const segments = rawPath.split('/').filter(Boolean);
  if (segments.length === 0) {
    return;
  }

  const [head, ...rest] = segments;
  if (!head) {
    return;
  }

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
      id: head,
      label: head,
      type: 'folder',
      children: [],
    };
    nodes.push(folder);
  }

  if (!folder.children) {
    folder.children = [];
  }

  insertPath(folder.children, rest.join('/'), entry);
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
