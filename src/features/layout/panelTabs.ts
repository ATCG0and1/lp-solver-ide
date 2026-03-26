export interface PanelTabDefinition {
  value: string;
  label: string;
  description: string;
}

export const bottomPanelTabs: PanelTabDefinition[] = [
  {
    value: 'problems',
    label: 'Problems',
    description: 'Parser and validation issues appear here.',
  },
  {
    value: 'run-log',
    label: 'Run Log',
    description: 'Execution messages and solver milestones.',
  },
  {
    value: 'tableau',
    label: 'Tableau',
    description: 'Phase and pivot history will render in this panel.',
  },
  {
    value: 'history',
    label: 'History',
    description: 'Step replay and basis snapshots land here.',
  },
];
