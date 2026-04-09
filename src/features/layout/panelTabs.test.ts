import { describe, expect, it } from 'vitest';
import { bottomPanelTabs } from './panelTabs';

describe('panelTabs', () => {
  it('defines an icon-backed tab model for each bottom workspace view', () => {
    expect(bottomPanelTabs.map((tab) => tab.value)).toEqual([
      'problems',
      'output',
      'tableau',
    ]);

    bottomPanelTabs.forEach((tab) => {
      expect(tab.label.length).toBeGreaterThan(0);
      expect(tab.iconName).toBeTruthy();
    });
  });
});
