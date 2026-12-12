import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = join(import.meta.dirname, '..');
const module = JSON.parse(readFileSync(join(root, 'module.json'), 'utf8')) as {
  id: string;
  version: string;
  download: string;
  esmodules: string[];
};

describe('module.json', () => {
  it('downloads the zip of its own version', () => {
    expect(module.version).toMatch(/^\d+\.\d+\.\d+$/);
    expect(module.download).toMatch(
      new RegExp(`/releases/download/v${module.version}/${module.id}\\.zip$`),
    );
  });

  it('names scripts that exist', () => {
    for (const script of module.esmodules) expect(existsSync(join(root, script))).toBe(true);
  });
});
