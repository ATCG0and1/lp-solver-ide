import type { ComponentType, SVGProps } from 'react';

interface PanelEmptyStateProps {
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  title: string;
  description: string;
  compact?: boolean;
}

export function PanelEmptyState({
  icon: Icon,
  title,
  description,
  compact = false,
}: PanelEmptyStateProps) {
  return (
    <div className={`panel-empty ${compact ? 'panel-empty-compact' : ''}`.trim()}>
      <div aria-hidden="true" className="panel-empty-figure">
        <Icon className="panel-empty-icon" />
      </div>
      <div className="panel-empty-text">
        <p className="panel-empty-title">{title}</p>
        <p className="panel-empty-copy">{description}</p>
      </div>
    </div>
  );
}
