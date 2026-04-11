import { useState } from 'react';
import { ChevronDown, Search } from 'lucide-react';
import type { ActivityMode } from './ActivityBar';
import { ExplorerTree } from './ExplorerTree';

export function PrimarySidebar({
  activityMode,
  isCollapsed = false,
}: {
  activityMode: ActivityMode;
  isCollapsed?: boolean;
}) {
  const [isExplorerOpen, setIsExplorerOpen] = useState(true);
  const isSearchMode = activityMode === 'search';
  const sectionTitle = isSearchMode ? 'SEARCH' : 'EXPLORER';

  return (
    <aside
      aria-hidden={isCollapsed}
      className="primary-sidebar"
      data-collapsed={isCollapsed ? 'true' : 'false'}
      data-mode={activityMode}
    >
      <div className="panel-body">
        <section className="sidebar-section">
          <div className="sidebar-section-heading">
            <button
              aria-expanded={isExplorerOpen}
              className="sidebar-section-toggle ui-pressable"
              data-expanded={isExplorerOpen ? 'true' : 'false'}
              onClick={() => setIsExplorerOpen((open) => !open)}
              type="button"
            >
              <h2 className="section-label">{sectionTitle}</h2>
              <ChevronDown className="sidebar-section-caret" size={14} />
            </button>
          </div>
          {isExplorerOpen ? (
            <div className="sidebar-section-body">
              {isSearchMode ? <SearchPanel /> : <ExplorerTree />}
            </div>
          ) : null}
        </section>
      </div>
    </aside>
  );
}

function SearchPanel() {
  return (
    <div className="sidebar-search">
      <div className="sidebar-search-field">
        <Search className="sidebar-search-icon" size={14} />
        <input
          className="sidebar-search-input"
          placeholder="搜索文件或模型..."
          type="text"
        />
      </div>
      <p className="empty-copy">暂无搜索结果。</p>
    </div>
  );
}
