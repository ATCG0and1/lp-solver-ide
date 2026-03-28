import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

describe('index boot shell', () => {
  it('provides a visible startup shell before React mounts', () => {
    const indexHtml = readFileSync(join(process.cwd(), 'index.html'), 'utf8');

    expect(indexHtml).toContain('id="boot-shell"');
    expect(indexHtml).toContain('正在启动线性规划工作台');
  });
});
