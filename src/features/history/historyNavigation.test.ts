import { describe, expect, it } from 'vitest';
import { clampStepIndex } from './historyNavigation';

describe('clampStepIndex', () => {
  it('keeps step index inside history bounds', () => {
    expect(clampStepIndex(10, 3)).toBe(3);
  });

  it('normalizes non-finite and non-integer step indexes', () => {
    expect(clampStepIndex(Number.NaN, 3)).toBe(0);
    expect(clampStepIndex(2.8, 3)).toBe(2);
  });
});
