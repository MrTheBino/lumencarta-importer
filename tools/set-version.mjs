// Sets the module's version in module.json, also in the address of this version's zip:
// `npm run version:set 0.2.0`.
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const version = process.argv[2];
if (!version || !/^\d+\.\d+\.\d+$/.test(version)) {
  console.error('Usage: npm run version:set <major.minor.patch>, e.g. 0.2.0');
  process.exit(1);
}
const path = join(import.meta.dirname, '../module.json');
writeFileSync(
  path,
  readFileSync(path, 'utf8')
    .replace(/("version": )"[^"]*"/, `$1"${version}"`)
    .replace(/releases\/download\/v[^/]*\//, `releases/download/v${version}/`),
);
console.log(`Lumencarta Importer ${version}: run npm run check, commit, then tag v${version}.`);
