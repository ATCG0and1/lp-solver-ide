import { describe, expect, it } from 'vitest';
import { getMonacoVsBasePath } from './monacoSetup';

describe('monacoSetup static asset configuration', () => {
  it('loads the AMD build from the vendored public path', () => {
    expect(getMonacoVsBasePath()).toBe('/vendor/monaco/vs');
  });
});
