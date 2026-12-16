import test from 'node:test';
import assert from 'node:assert/strict';
import { bossPlan, bossPassed, mixedPlan, orderSetFor, checkQuestion, BOSS_PASS } from '../src/games/finale.mjs';
import { readFileSync, readdirSync, existsSync } from 'node:fs';

const root = new URL('../content/tracks/', import.meta.url);
const tracks = readdirSync(root, { withFileTypes: true }).filter(e => e.isDirectory() && existsSync(new URL(`${e.name}/track.json`, root))).map(e => JSON.parse(readFileSync(new URL(`${e.name}/track.json`, root), 'utf8')));
const sets = JSON.parse(readFileSync(new URL('../content/timelines.json', import.meta.url), 'utf8')).sets;
const lcg = seed => () => (seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296;

test('pass mark', () => { assert.equal(bossPassed(6, 10), true); assert.equal(bossPassed(5, 10), false); assert.equal(bossPassed(0, 0), false); assert.equal(BOSS_PASS, 0.6); });

test('every track can field a full boss with valid questions', () => {
  for (const t of tracks) {
    const b = bossPlan(t, sets, lcg(7));
    assert.ok(b.total >= 8, `${t.id} boss too small: ${b.total}`);
    for (const q of [...b.labels, ...b.scenarios]) {
      assert.equal(q.options.length, 3); assert.ok(q.answer >= 0 && q.answer < 3, t.id);
      assert.equal(new Set(q.options).size, 3, `${t.id}: duplicate options`);
    }
    if (b.order) { assert.ok(b.order.answer.length >= 4); assert.equal(new Set(b.order.answer.map(i => i.label)).size, b.order.answer.length); }
    const ids = [...b.labels, ...b.scenarios].map(q => q.lessonId); assert.equal(new Set(ids).size, ids.length, `${t.id}: repeated lesson`);
  }
});
test('a track with its own timeline set uses it', () => { const h = tracks.find(t => t.id === 'us-history'); assert.equal(orderSetFor(h, sets, lcg(1)).track, 'us-history'); });
test('a track without one falls back to a diagram of its own lessons', () => { const a = tracks.find(t => t.id === 'field-dentistry'), s = orderSetFor(a, sets, lcg(1)); assert.ok(s && s.id.startsWith('field-dentistry:')); });

test('mixed bag needs a few completed lessons, then mixes mechanics without repeats', () => {
  const lessons = tracks.find(t => t.id === 'business').lessons.map(l => ({ ...l, _track: 'business' }));
  assert.deepEqual(mixedPlan(lessons.slice(0, 2), 8, lcg(3)), []);
  const three = mixedPlan(lessons.slice(0, 3), 8, lcg(3)); assert.equal(three.length, 3);
  const q = mixedPlan(lessons, 8, lcg(3)); assert.equal(q.length, 8);
  assert.equal(new Set(q.map(x => x.lessonId)).size, 8);
  assert.ok(new Set(q.map(x => x.kind)).size >= 2, 'more than one mechanic');
  for (const x of q) assert.ok(x.options[x.answer] !== undefined);
});
test('checkQuestion keeps the right answer when shuffling', () => {
  const l = tracks[0].lessons[0], q = checkQuestion(l, lcg(9));
  assert.equal(q.options[q.answer], l.check.options[l.check.answer]);
});
