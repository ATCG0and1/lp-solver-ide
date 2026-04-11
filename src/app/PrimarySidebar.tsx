import { useMemo, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import type { ActivityMode } from './ActivityBar';
import { sampleDocuments } from '../features/files/sampleDocuments';
import { architectureFocusAreas } from '../features/welcome/architectureContent';
import { syntaxBlocks, supportedSyntax, unsupportedSyntax } from '../features/welcome/welcomeContent';
import { useWorkspaceStore } from '../stores/workspaceStore';

const WELCOME_OUTLINE = ['开始', '最近打开', '学习与参考', '外观与主题'];

const SYNTAX_OUTLINE = [
  '支持项',
  '暂不支持',
  '标准 LP 数学对应',
  ...syntaxBlocks.map((block) => `模板 · ${block.title}`),
];

const STRUCTURE_LABELS = [
  { label: 'MODEL', pattern: /^\s*MODEL\b/im },
  { label: 'SETS', pattern: /^\s*SETS\b/im },
  { label: 'DATA', pattern: /^\s*DATA\b/im },
  { label: 'END', pattern: /^\s*END\b/im },
];

export function PrimarySidebar({ activityMode }: { activityMode: ActivityMode }) {
  const currentFileName = useWorkspaceStore((state) => state.currentFileName);
  const recentFiles = useWorkspaceStore((state) => state.recentFiles);
  const centerView = useWorkspaceStore((state) => state.centerView);
  const editorContent = useWorkspaceStore((state) => state.editorContent);
  const [isExplorerOpen, setIsExplorerOpen] = useState(true);
  const [isStructureOpen, setIsStructureOpen] = useState(true);

  const structureItems = useMemo(() => {
    if (centerView === 'editor') {
      return STRUCTURE_LABELS.filter((entry) => entry.pattern.test(editorContent)).map(
        (entry) => entry.label,
      );
    }

    if (centerView === 'architecture') {
      return architectureFocusAreas.map((area) => area.title);
    }

    if (centerView === 'syntax') {
      return SYNTAX_OUTLINE;
    }

    return WELCOME_OUTLINE;
  }, [centerView, editorContent]);

  return (
    <aside className="primary-sidebar" data-mode={activityMode} aria-label="Primary Sidebar">
      <div className="panel-body">
        <SidebarSection
          isOpen={isExplorerOpen}
          onToggle={() => setIsExplorerOpen((open) => !open)}
          title="EXPLORER"
        >
          <div className="sidebar-section-body">
            <div>
              <p className="section-label">当前文件</p>
              <ul className="nav-list">
                <li>
                  <button className="tree-item tree-item-action" type="button">
                    <span className="tree-item-leading">
                      <span className="tree-item-title">{currentFileName}</span>
                    </span>
                  </button>
                </li>
              </ul>
            </div>
            <div>
              <p className="section-label">最近打开</p>
              {recentFiles.length > 0 ? (
                <ul className="nav-list">
                  {recentFiles.map((file) => (
                    <li key={file.path}>
                      <button className="tree-item tree-item-action" type="button">
                        <span className="tree-item-leading">
                          <span className="tree-item-title">{file.name}</span>
                        </span>
                        <span className="tree-item-meta">{file.path}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="empty-copy">暂无最近文件。</p>
              )}
            </div>
            <div>
              <p className="section-label">内置样例</p>
              <ul className="nav-list">
                {sampleDocuments.map((sample) => (
                  <li key={sample.id}>
                    <button className="tree-item tree-item-action" type="button">
                      <span className="tree-item-leading">
                        <span className="tree-item-title">{sample.title}</span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </SidebarSection>
        <SidebarSection
          isOpen={isStructureOpen}
          onToggle={() => setIsStructureOpen((open) => !open)}
          title="STRUCTURE"
        >
          <div className="sidebar-section-body">
            <ul className="nav-list">
              {structureItems.length > 0 ? (
                structureItems.map((item) => (
                  <li key={item}>
                    <button className="tree-item tree-item-action" type="button">
                      <span className="tree-item-leading">
                        <span className="tree-item-title">{item}</span>
                      </span>
                    </button>
                  </li>
                ))
              ) : (
                <li>
                  <p className="empty-copy">暂无结构信息。</p>
                </li>
              )}
            </ul>
            {centerView === 'syntax' ? (
              <div>
                <p className="section-label">语法清单</p>
                <ul className="nav-list">
                  {supportedSyntax.map((item) => (
                    <li key={item}>
                      <button className="tree-item tree-item-action" type="button">
                        <span className="tree-item-leading">
                          <span className="tree-item-title">{item}</span>
                        </span>
                      </button>
                    </li>
                  ))}
                  {unsupportedSyntax.map((item) => (
                    <li key={item}>
                      <button className="tree-item tree-item-action" type="button">
                        <span className="tree-item-leading">
                          <span className="tree-item-title">{item}</span>
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        </SidebarSection>
      </div>
    </aside>
  );
}

function SidebarSection({
  title,
  isOpen,
  onToggle,
  children,
}: {
  title: string;
  isOpen: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}) {
  return (
    <section className="sidebar-section">
      <div className="sidebar-section-heading">
        <button
          aria-expanded={isOpen}
          className="sidebar-section-toggle ui-pressable"
          data-expanded={isOpen ? 'true' : 'false'}
          onClick={onToggle}
          type="button"
        >
          <h2 className="section-label">{title}</h2>
          <ChevronDown className="sidebar-section-caret" size={14} />
        </button>
      </div>
      {isOpen ? children : null}
    </section>
  );
}
