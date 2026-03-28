import { describe, expect, it } from 'vitest';
import { shouldHydrateDeferredPane } from './startupLoadPolicy';

describe('startupLoadPolicy', () => {
  it('keeps deferred panes cold on the welcome screen before the user needs them', () => {
    expect(
      shouldHydrateDeferredPane({
        centerView: 'welcome',
        hasResult: false,
        hasRuntimeActivity: false,
      }),
    ).toBe(false);
  });

  it('hydrates deferred panes after the editor becomes active', () => {
    expect(
      shouldHydrateDeferredPane({
        centerView: 'editor',
        hasResult: false,
        hasRuntimeActivity: false,
      }),
    ).toBe(true);
  });

  it('hydrates deferred panes when results or diagnostics already exist', () => {
    expect(
      shouldHydrateDeferredPane({
        centerView: 'welcome',
        hasResult: true,
        hasRuntimeActivity: false,
      }),
    ).toBe(true);

    expect(
      shouldHydrateDeferredPane({
        centerView: 'welcome',
        hasResult: false,
        hasRuntimeActivity: true,
      }),
    ).toBe(true);
  });
});
