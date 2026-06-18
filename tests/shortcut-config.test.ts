import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

describe('shortcut configuration', () => {
  it('uses Alt+Shift+F for full page capture command', () => {
    const manifestPath = resolve(process.cwd(), 'public/manifest.json');
    const manifestRaw = readFileSync(manifestPath, 'utf-8');
    const manifest = JSON.parse(manifestRaw) as {
      commands?: {
        'capture-fullpage'?: {
          suggested_key?: {
            default?: string;
          };
        };
      };
    };

    expect(manifest.commands?.['capture-fullpage']?.suggested_key?.default).toBe('Alt+Shift+F');
  });

  it('shows Alt+Shift+F in popup full page button hint', () => {
    const popupPath = resolve(process.cwd(), 'src/popup/popup.html');
    const popupHtml = readFileSync(popupPath, 'utf-8');

    expect(popupHtml).toContain('<kbd>Alt+Shift+F</kbd>');
    expect(popupHtml).not.toContain('<kbd>Ctrl+Alt+F</kbd>');
  });
});

