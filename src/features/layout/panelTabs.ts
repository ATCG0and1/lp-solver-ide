import { CircleAlert, Table2, Terminal, type LucideIcon } from 'lucide-react';

export interface PanelTabDefinition {
  value: string;
  label: string;
  icon: LucideIcon;
}

export const bottomPanelTabs: PanelTabDefinition[] = [
  {
    value: 'problems',
    label: '问题',
    icon: CircleAlert,
  },
  {
    value: 'output',
    label: '输出',
    icon: Terminal,
  },
  {
    value: 'tableau',
    label: '单纯形表',
    icon: Table2,
  },
];
