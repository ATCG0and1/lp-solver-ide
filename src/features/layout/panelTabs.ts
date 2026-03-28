export interface PanelTabDefinition {
  value: string;
  label: string;
}

export const bottomPanelTabs: PanelTabDefinition[] = [
  {
    value: 'problems',
    label: '问题',
  },
  {
    value: 'output',
    label: '输出',
  },
  {
    value: 'tableau',
    label: '单纯形表',
  },
];
