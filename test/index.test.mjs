import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildIndex } from '../scripts/build-index.mjs';

test('content/index.json matches the track files (run: node scripts/build-index.mjs)', () => {
  const onDisk = JSON.parse(readFileSync(new URL('../content/index.json', import.meta.url), 'utf8'));
  assert.deepEqual(onDisk, buildIndex());
});
test('manifest is small compared with the full tracks', () => {
  const size = readFileSync(new URL('../content/index.json', import.meta.url)).length;
  assert.ok(size < 60000, `index is ${size} bytes`);
});
