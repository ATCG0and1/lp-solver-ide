import type { WorkbenchIconName } from '../shared/WorkbenchIcon';

export interface PanelTabDefinition {
  value: string;
  label: string;
  iconName: WorkbenchIconName;
}

export const bottomPanelTabs: PanelTabDefinition[] = [
  {
    value: 'problems',
    label: '问题',
    iconName: 'diagnostics',
  },
  {
    value: 'output',
    label: '输出',
    iconName: 'terminalOutput',
  },
  {
    value: 'tableau',
    label: '单纯形表',
    iconName: 'tableau',
  },
];
