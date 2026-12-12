// Builds dist/lumencarta-importer.zip, which Foundry installs, and copies module.json next to it:
// the two files of a release. The zip holds only what Foundry needs, in the module's root.
import { copyFileSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { storedZip } from './stored-zip.mjs';

const root = join(import.meta.dirname, '..');
const sources = [
  'module.json',
  'README.md',
  'LICENSE',
  ...readdirSync(join(root, 'scripts'))
    .filter((f) => f.endsWith('.mjs'))
    .sort()
    .map((f) => `scripts/${f}`),
];
mkdirSync(join(root, 'dist'), { recursive: true });
writeFileSync(
  join(root, 'dist/lumencarta-importer.zip'),
  storedZip(
    sources.map((path) => ({ path, bytes: new Uint8Array(readFileSync(join(root, path))) })),
  ),
);
copyFileSync(join(root, 'module.json'), join(root, 'dist/module.json'));
console.log(`dist/lumencarta-importer.zip: ${sources.join(', ')}`);
