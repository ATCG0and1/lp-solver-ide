import { describe, expect, it, vi } from 'vitest';
import { createEditorRuntimeWarmup } from './editorRuntimeWarmup';

describe('editorRuntimeWarmup', () => {
  it('loads editor runtime only once across repeated calls', async () => {
    const loadEditorSurface = vi.fn(async () => ({ default: 'editor-surface' }));
    const loadDiagnosticsBridge = vi.fn(async () => ({ default: 'diagnostics-bridge' }));
    const warmup = createEditorRuntimeWarmup({
      loadEditorSurface,
      loadDiagnosticsBridge,
    });

    const [first, second] = await Promise.all([warmup(), warmup()]);

    expect(first).toEqual(second);
    expect(loadEditorSurface).toHaveBeenCalledTimes(1);
    expect(loadDiagnosticsBridge).toHaveBeenCalledTimes(1);
  });
});
