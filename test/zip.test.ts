import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { crc32, readStoredZip, SceneFileError } from '../scripts/zip.mjs';
import { storedZip } from '../tools/stored-zip.mjs';

const text = (s: string) => new TextEncoder().encode(s);
const files = [
  { path: 'scene.json', bytes: text('{"format":"lumencarta-scene"}') },
  { path: 'levels/0.webp', bytes: Uint8Array.from({ length: 300 }, (_, i) => (i * 7) % 256) },
  { path: 'levels/1.webp', bytes: new Uint8Array(0) },
];

describe('readStoredZip: the stored zip of a scene package', () => {
  it('reads a package written by Lumencarta', () => {
    const bytes = new Uint8Array(readFileSync(join(import.meta.dirname, 'fixtures/house.lcscene')));
    const read = readStoredZip(bytes, 'house.lcscene');
    expect([...read.keys()]).toEqual(['scene.json', 'levels/0.webp', 'levels/1.webp']);
    expect(read.get('levels/1.webp')).toEqual(
      Uint8Array.from({ length: 64 }, (_, i) => (i + 31) % 256),
    );
  });

  it('reads every file of a stored zip, byte for byte', () => {
    const read = readStoredZip(storedZip(files), 'house.lcscene');
    expect([...read.keys()]).toEqual(files.map((f) => f.path));
    for (const f of files) expect(read.get(f.path)).toEqual(f.bytes);
  });

  it('computes the zip checksum (CRC-32, IEEE)', () => {
    expect(crc32(text('123456789'))).toBe(0xcbf43926);
    expect(crc32(new Uint8Array(0))).toBe(0);
  });

  it('names the file and the problem for broken packages', () => {
    const good = storedZip(files);
    const fail = (bytes: Uint8Array) => () => readStoredZip(bytes, 'house.lcscene');
    expect(fail(new Uint8Array(10))).toThrow(
      'house.lcscene is not a readable Lumencarta scene: the file is too small.',
    );
    expect(fail(new Uint8Array(100))).toThrow('no zip directory found');
    // A damaged image: one byte of levels/0.webp's data changed.
    const damaged = good.slice();
    const at =
      30 + 'scene.json'.length + (files[0]?.bytes.length ?? 0) + 30 + 'levels/0.webp'.length + 5;
    damaged[at] = ((damaged[at] ?? 0) + 1) % 256;
    expect(fail(damaged)).toThrow('levels/0.webp is damaged (checksum mismatch).');
    // Compressed: method 8 in the first directory entry.
    const compressed = good.slice();
    const cd = new DataView(compressed.buffer).getUint32(compressed.length - 22 + 16, true);
    new DataView(compressed.buffer).setUint16(cd + 10, 8, true);
    expect(fail(compressed)).toThrow('scene.json is compressed');
    // Cut off before the directory.
    expect(fail(good.subarray(0, cd + 20))).toThrow(SceneFileError);
  });

  it('never crashes on corrupt input: it reads or throws a SceneFileError (fuzzed)', () => {
    const good = storedZip(files);
    fc.assert(
      fc.property(
        fc.array(fc.record({ at: fc.nat(good.length - 1), value: fc.nat(255) }), { maxLength: 8 }),
        fc.nat(good.length),
        (changes, cut) => {
          const bytes = good.slice(0, Math.max(cut, 1));
          for (const c of changes) if (c.at < bytes.length) bytes[c.at] = c.value;
          try {
            readStoredZip(bytes, 'fuzz.lcscene');
          } catch (error) {
            expect(error).toBeInstanceOf(SceneFileError);
          }
        },
      ),
      { numRuns: 500 },
    );
  });
});
