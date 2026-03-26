import { describe, expect, it } from 'vitest';
import { clampStepIndex } from './historyNavigation';

describe('clampStepIndex', () => {
  it('keeps step index inside history bounds', () => {
    expect(clampStepIndex(10, 3)).toBe(3);
  });
});
