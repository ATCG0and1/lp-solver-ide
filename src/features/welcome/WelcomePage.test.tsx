import { beforeEach, describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { APP_THEMES } from '../../app/themeCatalog';
import { useSettingsStore } from '../../stores/settingsStore';
import { sampleDocuments } from '../files/sampleDocuments';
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

  it('renders current welcome shell with recent files copy', () => {
    const markup = renderToStaticMarkup(<WelcomePage />);

    expect(markup).toContain('welcome-vscode-page');
    expect(markup).toContain('最近打开');
    expect(markup).toContain('暂无最近打开的模型。');
  });

  it('uses native button elements for walkthrough cards instead of div role=button', () => {
    const markup = renderToStaticMarkup(<WelcomePage />);

    expect(markup).not.toContain('role="button"');
    expect(markup).toMatch(/<button[^>]*>[\s\S]*技术栈与架构/);
    expect(markup).toMatch(/<button[^>]*>[\s\S]*LINGO 语法速查/);
  });

  it('renders theme shortcut controls for all registered themes', () => {
    const markup = renderToStaticMarkup(<WelcomePage />);

    expect(markup).toContain('外观与主题');
    expect(markup).toContain('data-active="true"');

    for (const theme of APP_THEMES) {
      expect(markup).toContain(theme.label);
    }
  });

  it('keeps classroom-friendly samples discoverable on the welcome path', () => {
    expect(sampleDocuments.map((sample) => sample.id)).toEqual(
      expect.arrayContaining(['transport-problem', 'assignment-problem']),
    );
  });
});
