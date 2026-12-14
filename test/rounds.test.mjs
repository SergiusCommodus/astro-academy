import test from 'node:test';
import assert from 'node:assert/strict';
import { shuffle, wordMatchRound, wordMatchCorrect, scenarioRound, labelRound } from '../src/games/rounds.mjs';
import { REGIONS, regionByLesson } from '../src/anatomy-map.mjs';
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
test('every anatomy lesson has a body region or a diagram spec', () => {
  const t = JSON.parse(readFileSync(new URL('../content/tracks/anatomy/track.json', import.meta.url), 'utf8'));
  for (const l of t.lessons) assert.ok(regionByLesson(l.id) || l.diagram, `no body region or diagram spec for ${l.id}`);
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
