import clsx from 'clsx';
import {
  CircleAlert,
  FileOutput,
  FolderOpen,
  Info,
  LayoutDashboard,
  Play,
  Table2,
  Terminal,
  X,
  type LucideIcon,
  type LucideProps,
} from 'lucide-react';

const WORKBENCH_ICON_REGISTRY = {
  close: X,
  openModel: FolderOpen,
  runModel: Play,
  exportReport: FileOutput,
  workspace: LayoutDashboard,
  diagnostics: CircleAlert,
  terminalOutput: Terminal,
  tableau: Table2,
  hint: Info,
} as const satisfies Record<string, LucideIcon>;

export type WorkbenchIconName = keyof typeof WORKBENCH_ICON_REGISTRY;
export type WorkbenchIconSize = 'xs' | 'sm' | 'md' | 'empty';

interface WorkbenchIconProps extends Omit<LucideProps, 'size'> {
  name: WorkbenchIconName;
  size?: WorkbenchIconSize;
}

export function WorkbenchIcon({
  name,
  size = 'sm',
  className,
  ...props
}: WorkbenchIconProps) {
  const Icon = WORKBENCH_ICON_REGISTRY[name];

  return (
    <Icon
      absoluteStrokeWidth
      aria-hidden
      className={clsx('workbench-icon', `workbench-icon-${size}`, className)}
      strokeWidth={1.75}
      {...props}
    />
  );
}

export function getWorkbenchIcon(name: WorkbenchIconName) {
  return WORKBENCH_ICON_REGISTRY[name];
}
