import { beforeEach, describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { useSettingsStore } from '../../stores/settingsStore';
import { useRecentFilesStore } from '../files/recentFilesStore';
import { WelcomePage } from './WelcomePage';

describe('WelcomePage', () => {
  beforeEach(() => {
    useSettingsStore.setState({ themeId: 'zed-midnight' });
    useRecentFilesStore.setState({
      recentFiles: [],
      hydrateRecentFiles: async () => {},
      rememberRecentFile: async () => {},
    });
  });

  it('renders recent files inside semantic shell sections', () => {
    const markup = renderToStaticMarkup(<WelcomePage />);

    expect(markup).toContain('welcome-shell');
    expect(markup).toContain('最近打开的模型');
    expect(markup).toContain('暂无最近打开的模型文件');
  });

  it('uses native button elements for walkthrough cards instead of div role=button', () => {
    const markup = renderToStaticMarkup(<WelcomePage />);

    expect(markup).not.toContain('role="button"');
    expect(markup).toMatch(/<button[^>]*>[\s\S]*IDE 核心功能集锦/);
    expect(markup).toMatch(/<button[^>]*>[\s\S]*LINGO 语法速查册/);
  });

  it('exposes theme preview controls without hardcoded neutral utility classes', () => {
    const markup = renderToStaticMarkup(<WelcomePage />);

    expect(markup).toContain('welcome-theme-grid');
    expect(markup).toContain('theme-preview-card ui-pressable is-active');
    expect(markup).not.toContain('text-neutral-');
  });
});
