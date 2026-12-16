import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dueCount, queuedCount, sessionKeys, nextDue } from '../src/spaced.mjs';
import { evaluate, lessonCount } from '../src/achievements.mjs';
import { exportProgress, parseImport } from '../src/backup.mjs';
import { currentStreak } from '../src/progress.mjs';

// A heavy saved state: every lesson in every track done, a 2 year streak, a review item for every lesson.
const idx = JSON.parse(readFileSync(new URL('../content/index.json', import.meta.url), 'utf8'));
const heavy = () => {
  const tracks = {}, spaced = {}, notes = {}, completed = [];
  for (const t of idx) { tracks[t.id] = t.lessons.map(l => l.id); for (const l of t.lessons) { spaced[`${t.id}/${l.id}`] = { stage: 1, due: '2020-01-01', misses: 2, src: 'check' }; notes[`${t.id}/${l.id}`] = 'note '.repeat(60); } }
  for (let i = 0; i < 730; i++) completed.push(new Date(Date.UTC(2025, 0, 1) + i * 86400000).toISOString().slice(0, 10));
  return { tracks, spaced, notes, completed, streak: 730, best: 730, achievements: {} };
};
const ms = fn => { const t = performance.now(); const r = fn(); return [performance.now() - t, r]; };

test('review queue math stays fast with a review item for every lesson', () => {
  const s = heavy(), n = Object.keys(s.spaced).length;
  assert.ok(n >= 490);
  const [t1, due] = ms(() => dueCount(s, '2026-12-16'));
  assert.equal(due, n);
  const [t2, keys] = ms(() => sessionKeys(s, '2026-12-16'));
  assert.ok(keys.length > 0 && keys.length <= 8);
  const [t3] = ms(() => { queuedCount(s); nextDue(s); lessonCount(s); evaluate(s); currentStreak(s); });
  assert.ok(t1 + t2 + t3 < 100, `took ${Math.round(t1 + t2 + t3)}ms`);
});
test('export and import of a heavy state round-trips quickly', () => {
  const s = heavy();
  const [t, r] = ms(() => parseImport(exportProgress(s)));
  assert.equal(r.ok, true);
  assert.equal(Object.keys(r.state.spaced).length, Object.keys(s.spaced).length);
  assert.ok(t < 250, `took ${Math.round(t)}ms`);
});
