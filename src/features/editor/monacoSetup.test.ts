import { describe, expect, it } from 'vitest';
import { getMonacoWorkerKind } from './monacoRuntimePolicy';

describe('monacoSetup worker selection', () => {
  it('always falls back to the editor worker for current LP IDE labels', () => {
    expect(getMonacoWorkerKind('')).toBe('editor');
    expect(getMonacoWorkerKind('json')).toBe('editor');
    expect(getMonacoWorkerKind('css')).toBe('editor');
    expect(getMonacoWorkerKind('html')).toBe('editor');
    expect(getMonacoWorkerKind('typescript')).toBe('editor');
    expect(getMonacoWorkerKind('javascript')).toBe('editor');
  });
});
