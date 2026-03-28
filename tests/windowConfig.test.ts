import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

describe('desktop window defaults', () => {
  it('opens with an IDE-sized desktop window', () => {
    const tauriConfig = JSON.parse(
      readFileSync(join(process.cwd(), 'src-tauri', 'tauri.conf.json'), 'utf8'),
    ) as {
      app?: {
        windows?: Array<{
          width?: number;
          height?: number;
          minWidth?: number;
          minHeight?: number;
        }>;
      };
    };

    const mainWindow = tauriConfig.app?.windows?.[0];

    expect(mainWindow?.width).toBeGreaterThanOrEqual(1280);
    expect(mainWindow?.height).toBeGreaterThanOrEqual(800);
    expect(mainWindow?.minWidth).toBeGreaterThanOrEqual(960);
    expect(mainWindow?.minHeight).toBeGreaterThanOrEqual(640);
  });
});
