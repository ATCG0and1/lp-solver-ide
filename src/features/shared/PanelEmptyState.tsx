import type { ComponentType, SVGProps } from 'react';
import { WorkbenchIcon, type WorkbenchIconName } from './WorkbenchIcon';

interface PanelEmptyStateProps {
  icon?: ComponentType<SVGProps<SVGSVGElement>>;
  iconName?: WorkbenchIconName;
  title: string;
  description: string;
  compact?: boolean;
}

export function PanelEmptyState({
  icon: Icon,
  iconName,
  title,
  description,
  compact = false,
}: PanelEmptyStateProps) {
  return (
    <div className={`panel-empty ${compact ? 'panel-empty-compact' : ''}`.trim()}>
      <div aria-hidden="true" className="panel-empty-figure">
        {iconName ? <WorkbenchIcon className="panel-empty-icon" name={iconName} size="empty" /> : null}
        {!iconName && Icon ? <Icon className="panel-empty-icon" /> : null}
      </div>
      <div className="panel-empty-text">
        <p className="panel-empty-title">{title}</p>
        <p className="panel-empty-copy">{description}</p>
      </div>
    </div>
  );
}
