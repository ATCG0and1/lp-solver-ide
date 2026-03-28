import { beforeEach, describe, expect, it } from 'vitest';
import {
  getStartupMetricsSnapshot,
  markStartupMetric,
  resetStartupMetricsForTest,
} from './startupMetrics';

describe('startupMetrics', () => {
  beforeEach(() => {
    resetStartupMetricsForTest();
  });

  it('records startup milestones in chronological order', () => {
    markStartupMetric('boot-shell', 5);
    markStartupMetric('app-shell', 12);
    markStartupMetric('editor-requested', 24);
    markStartupMetric('editor-ready', 40);

    expect(getStartupMetricsSnapshot()).toEqual({
      'app-shell': 12,
      'boot-shell': 5,
      'editor-ready': 40,
      'editor-requested': 24,
    });
  });
});
