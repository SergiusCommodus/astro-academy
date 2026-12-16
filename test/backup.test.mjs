import test from 'node:test';
import assert from 'node:assert/strict';
import { exportProgress, parseImport, cleanState, resetConfirmed, exportFileName } from '../src/backup.mjs';

const sample = { completed: ['2026-12-01', '2026-12-02'], streak: 2, best: 4, tracks: { space: ['sun', 'light-year'] }, aura: true, mode: 'habit' };

test('export then import round-trips progress', () => {
  const r = parseImport(exportProgress(sample));
  assert.equal(r.ok, true);
  assert.deepEqual(r.state, sample);
  assert.deepEqual(r.summary, { days: 2, lessons: 2, streak: 2 });
});
test('rejects empty, non JSON, foreign and future files', () => {
  assert.equal(parseImport('').ok, false);
  assert.equal(parseImport('not json').ok, false);
  assert.equal(parseImport('{"hello":1}').ok, false);
  assert.equal(parseImport(JSON.stringify({ app: 'astro-academy', version: 99, state: sample })).ok, false);
  assert.equal(parseImport(JSON.stringify({ app: 'astro-academy', version: 1, state: {} })).ok, false);
  assert.equal(parseImport(JSON.stringify([1, 2])).ok, false);
});
test('unknown keys and wrong types are dropped', () => {
  const s = cleanState({ completed: ['a', 5, null], streak: 'x', best: 3, evil: { a: 1 }, tracks: [], aura: 'yes', calm: true });
  assert.deepEqual(s, { completed: ['a'], best: 3, calm: true });
  assert.deepEqual(cleanState(null), {});
});
test('reset needs the typed word', () => {
  assert.equal(resetConfirmed('reset'), true);
  assert.equal(resetConfirmed(' RESET '), true);
  assert.equal(resetConfirmed('res'), false);
  assert.equal(resetConfirmed(undefined), false);
});
test('file name carries the date', () => {
  assert.equal(exportFileName(new Date('2026-12-16T10:00:00Z')), 'astro-academy-progress-2026-12-16.json');
});
