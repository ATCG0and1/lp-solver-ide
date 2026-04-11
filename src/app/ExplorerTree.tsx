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

export function ExplorerTree() {
  const currentFileName = useWorkspaceStore((state) => state.currentFileName);
  const currentFilePath = useWorkspaceStore((state) => state.currentFilePath);
  const recentFiles = useRecentFilesStore((state) => state.recentFiles);
  const hydrateRecentFiles = useRecentFilesStore((state) => state.hydrateRecentFiles);
  const { openModel, loadSample } = useIdeCommands();
  const [expandedIds, setExpandedIds] = useState<string[]>([
    'workspace-root',
    'recent-root',
    'samples-root',
  ]);

  useEffect(() => {
    void hydrateRecentFiles();
  }, [hydrateRecentFiles]);

  const tree = useMemo<ExplorerNode>(() => {
    const recentNodes: ExplorerNode[] = recentFiles.map((file) => ({
      id: `recent-${file.path}`,
      label: file.name,
      meta: file.path,
      type: 'file',
      onOpen: () => void openModel(file.path),
      isCurrent: file.name === currentFileName,
    }));

    const sampleNodes: ExplorerNode[] = sampleDocuments.map((sample) => ({
      id: `sample-${sample.id}`,
      label: sample.title,
      meta: sample.fileName,
      type: 'file',
      onOpen: () => loadSample(sample.id),
      isCurrent: sample.fileName === currentFileName,
    }));

    const rootChildren: ExplorerNode[] = [];

    if (currentFileName) {
      rootChildren.push({
        id: 'current-file',
        label: currentFileName,
        meta: currentFilePath ?? undefined,
        type: 'file',
        isCurrent: true,
      });
    }

    rootChildren.push({
      id: 'recent-root',
      label: 'RECENT',
      type: 'folder',
      children: recentNodes,
    });

    rootChildren.push({
      id: 'samples-root',
      label: 'SAMPLES',
      type: 'folder',
      children: sampleNodes,
    });

    return {
      id: 'workspace-root',
      label: 'WORKSPACE',
      type: 'folder',
      children: rootChildren,
    };
  }, [currentFileName, currentFilePath, loadSample, openModel, recentFiles]);

  const toggleFolder = (id: string) => {
    setExpandedIds((prev) =>
      prev.includes(id) ? prev.filter((entry) => entry !== id) : [...prev, id],
    );
  };

  const isExpanded = (id: string) => expandedIds.includes(id);

  return (
    <div className="explorer-tree" role="tree">
      <TreeNode
        depth={0}
        isExpanded={isExpanded}
        node={tree}
        onToggle={toggleFolder}
      />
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
        style={{ paddingLeft: 10 + depth * 14 }}
        type="button"
      >
        <span className="tree-item-leading">
          {hasChildren ? (
            expanded ? (
              <ChevronDown size={14} />
            ) : (
              <ChevronRight size={14} />
            )
          ) : null}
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
          <div className="explorer-empty" style={{ paddingLeft: 24 + depth * 14 }}>
            <p className="empty-copy">暂无内容。</p>
          </div>
        )
      ) : null}
    </div>
  );
}
