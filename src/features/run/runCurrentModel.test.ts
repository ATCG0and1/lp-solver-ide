import { describe, expect, it } from 'vitest';
import { runCurrentModel } from './runCurrentModel';

describe('runCurrentModel', () => {
  it('returns parse issues for invalid source', async () => {
    const result = await runCurrentModel('max: 3x1\nst:\ninvalid');
    expect(result.status).toBe('PARSE_ERROR');
  });
});
