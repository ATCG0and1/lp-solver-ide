interface EditorRuntimeWarmupLoaders {
  loadDiagnosticsBridge: () => Promise<unknown>;
  loadEditorSurface: () => Promise<unknown>;
}

export function createEditorRuntimeWarmup(loaders: EditorRuntimeWarmupLoaders) {
  let warmupPromise: Promise<unknown[]> | null = null;

  return () => {
    warmupPromise ??= Promise.all([
      loaders.loadEditorSurface(),
      loaders.loadDiagnosticsBridge(),
    ]);

    return warmupPromise;
  };
}

export const preloadEditorRuntime = createEditorRuntimeWarmup({
  loadEditorSurface: () => import('./MonacoEditorSurface'),
  loadDiagnosticsBridge: () => import('./RealtimeDiagnosticsBridge'),
});
