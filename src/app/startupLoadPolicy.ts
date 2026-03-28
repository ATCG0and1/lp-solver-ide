import type { CenterView } from '../stores/workspaceStore';

export interface DeferredPaneHydrationInput {
  centerView: CenterView;
  hasResult: boolean;
  hasRuntimeActivity: boolean;
}

export function shouldHydrateDeferredPane({
  centerView,
  hasResult,
  hasRuntimeActivity,
}: DeferredPaneHydrationInput) {
  return centerView === 'editor' || hasResult || hasRuntimeActivity;
}
