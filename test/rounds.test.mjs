import test from 'node:test';
import assert from 'node:assert/strict';
import { shuffle, wordMatchRound, wordMatchCorrect, scenarioRound, labelRound } from '../src/games/rounds.mjs';
import { REGIONS, regionByLesson, onBody, NON_MUSCLE_LESSONS } from '../src/anatomy-map.mjs';
import { readFileSync } from 'node:fs';
const seeded = () => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; };
test('shuffle keeps every item', () => { assert.deepEqual(shuffle([1, 2, 3, 4], seeded()).sort(), [1, 2, 3, 4]); });
test('word match pairs terms with their own definitions', () => {
  const words = ['a', 'b', 'c', 'd', 'e'].map(t => ({ term: t, definition: 'def-' + t }));
  const r = wordMatchRound(words, 4, seeded());
  assert.equal(r.terms.length, 4); assert.equal(r.defs.length, 4);
  for (const t of r.terms) { assert.ok(wordMatchCorrect(r, t, 'def-' + t)); assert.ok(!wordMatchCorrect(r, t, 'def-zzz')); }
});
test('scenario round points at the right concept', () => {
  const ls = ['x', 'y', 'z', 'w'].map(i => ({ id: i, title: 'T' + i, example: 'ex ' + i }));
  for (let k = 0; k < 20; k++) { const r = scenarioRound(ls); assert.equal(r.options[r.answer], 'T' + r.lessonId); assert.equal(r.prompt, 'ex ' + r.lessonId); }
  assert.equal(scenarioRound(ls.slice(0, 2)), null);
  assert.equal(scenarioRound([{ id: 'a', title: 'A' }, ...ls.slice(0, 2)]), null);
});
test('label round answer matches target region', () => {
  for (let k = 0; k < 20; k++) { const r = labelRound(REGIONS); assert.equal(r.options[r.answer], REGIONS.find(x => x.id === r.regionId).label); assert.equal(new Set(r.options).size, 3); const view = r.view; assert.ok(r.options.every(o => REGIONS.find(x => x.label === o).view === view), 'distractors share the view'); }
});
const anatomy = () => JSON.parse(readFileSync(new URL('../content/tracks/anatomy/track.json', import.meta.url), 'utf8'));
test('every anatomy muscle lesson has a body region, the others keep a diagram spec', () => {
  for (const l of anatomy().lessons) {
    if (NON_MUSCLE_LESSONS.includes(l.id)) { assert.ok(l.diagram, `${l.id} needs a diagram spec`); assert.equal(regionByLesson(l.id), null, `${l.id} is not a muscle`); }
    else assert.ok(regionByLesson(l.id), `no body region for muscle lesson ${l.id}`);
  }
});
test('every body region belongs to a real anatomy lesson, ids and labels are unique', () => {
  const ids = new Set(anatomy().lessons.map(l => l.id));
  for (const r of REGIONS) assert.ok(ids.has(r.id), `region ${r.id} has no lesson`);
  assert.equal(new Set(REGIONS.map(r => r.id)).size, REGIONS.length);
  assert.equal(new Set(REGIONS.map(r => r.label)).size, REGIONS.length);
});
test('region coordinates are real: on the drawn body, in bounds, mirrored left and right', () => {
  for (const r of REGIONS) {
    assert.ok(['front', 'back'].includes(r.view), r.id);
    assert.ok(r.shapes.length >= 1, r.id);
    for (const [cx, cy, rx, ry] of r.shapes) {
      assert.ok(rx > 0 && ry > 0, `${r.id} has an empty shape`);
      assert.ok(cx - rx >= 0 && cx + rx <= 200 && cy - ry >= 0 && cy + ry <= 320, `${r.id} leaves the canvas`);
      assert.ok(onBody(cx, cy), `${r.id} centre (${cx},${cy}) is not on the body`);
    }
    // symmetric about the midline: every shape has a mirror (or sits on x=100)
    for (const [cx, cy, rx, ry, rot = 0] of r.shapes) {
      if (cx === 100) continue;
      assert.ok(r.shapes.some(([x2, y2, rx2, ry2, r2 = 0]) => x2 === 200 - cx && y2 === cy && rx2 === rx && ry2 === ry && r2 === -rot), `${r.id} shape at ${cx},${cy} has no mirror`);
    }
  }
});
test('label rounds work for every muscle and the map covers both views', () => {
  assert.ok(REGIONS.filter(r => r.view === 'front').length >= 10 && REGIONS.filter(r => r.view === 'back').length >= 10);
  const seen = new Set();
  for (let k = 0; k < 400; k++) { const r = labelRound(REGIONS); seen.add(r.regionId); assert.equal(new Set(r.options).size, 3); }
  assert.equal(seen.size, REGIONS.length, 'every region can be asked');
});

test('scenarioRound hides the answer title inside the scenario text', () => {
  const lessons = [
    { id: 'a', title: 'Opportunity cost', example: 'Opportunity cost is what you give up: choosing a movie over a shift costs the wage.' },
    { id: 'b', title: 'Sunk cost', example: 'You paid 100 for a ticket you cannot refund.' },
    { id: 'c', title: 'Break even', example: 'Fixed costs of 500 divided by a margin of 5 gives 100 units.' }
  ];
  for (let i = 0; i < 30; i++) {
    const r = scenarioRound(lessons);
    const title = lessons.find(l => l.id === r.lessonId).title;
    assert.equal(r.prompt.toLowerCase().includes(title.toLowerCase()), false);
    assert.equal(r.options[r.answer], title);
  }
});
