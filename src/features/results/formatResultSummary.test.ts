import { describe, expect, it } from 'vitest';
import { formatObjectiveValue } from './formatResultSummary';

describe('formatObjectiveValue', () => {
  it('formats fractions in fraction mode', () => {
    expect(formatObjectiveValue('5/2', 'fraction')).toBe('5/2');
  });
});
