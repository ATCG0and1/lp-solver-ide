import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { ArchitectureOverviewPage } from './ArchitectureOverviewPage';

describe('ArchitectureOverviewPage', () => {
  it('renders a concise architecture diagram for classroom presentation', () => {
    const markup = renderToStaticMarkup(<ArchitectureOverviewPage />);

    expect(markup).toContain('aria-label="LP Solver IDE 架构图"');
    expect(markup).toContain('前端壳层');
    expect(markup).toContain('Monaco 编辑器');
    expect(markup).toContain('内置单纯形求解器');
  });

  it('avoids meta explanatory copy in the page hero', () => {
    const markup = renderToStaticMarkup(<ArchitectureOverviewPage />);

    expect(markup).not.toContain('这个版本的 LP Solver IDE');
    expect(markup).not.toContain('Reading Guide');
    expect(markup).not.toContain('建议阅读顺序');
  });

  it('lists compiler diagnostics and analysis-report strengths as short bullets', () => {
    const markup = renderToStaticMarkup(<ArchitectureOverviewPage />);

    expect(markup).toContain('词法 / 语法 / 语义诊断');
    expect(markup).toContain('LINGO 风格结果分析报告');
    expect(markup).toContain('2D product-set 运输/指派建模');
  });
});
