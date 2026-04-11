import { Folder, Search } from 'lucide-react';

export type ActivityMode = 'explorer' | 'search';

type ActivityItem = {
  id: ActivityMode;
  label: string;
  Icon: typeof Folder;
};

const ACTIVITY_ITEMS: ActivityItem[] = [
  { id: 'explorer', label: 'Explorer', Icon: Folder },
  { id: 'search', label: 'Search', Icon: Search },
];

export function ActivityBar({
  activeMode,
  onChange,
}: {
  activeMode: ActivityMode;
  onChange: (mode: ActivityMode) => void;
}) {
  return (
    <aside className="activity-bar" aria-label="Activity Bar">
      <div className="activity-bar-group">
        {ACTIVITY_ITEMS.map(({ id, label, Icon }) => {
          const isActive = activeMode === id;

          return (
            <button
              aria-label={label}
              className={`activity-button ui-pressable ${isActive ? 'is-active' : ''}`}
              data-active={isActive ? 'true' : 'false'}
              key={id}
              onClick={() => onChange(id)}
              type="button"
            >
              <Icon size={18} />
            </button>
          );
        })}
      </div>
    </aside>
  );
}
