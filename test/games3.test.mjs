import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { setProblems, timelineRound, scoreTimeline, isSolved, moveItem } from '../src/games/timeline.mjs';
import { sprintQuestion, comboMultiplier, pointsFor, blankSentence } from '../src/games/sprint.mjs';
import { diagramParts, diagramLabelRound, labelableLessons } from '../src/games/diagram-label.mjs';

const sets = JSON.parse(readFileSync(new URL('../content/timelines.json', import.meta.url), 'utf8')).sets;
const seeded = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

test('every timeline set is valid, ordered and covers history, space and a business process', () => {
  for (const s of sets) assert.deepEqual(setProblems(s), [], s.id);
  assert.ok(sets.length >= 12);
  for (const track of ['us-history', 'space', 'business']) assert.ok(sets.some(s => s.track === track), track);
  assert.ok(sets.some(s => s.kind === 'steps') && sets.some(s => s.kind === 'dates'));
});
test('setProblems catches duplicate labels, short sets and out-of-order years', () => {
  assert.ok(setProblems({ id: 'x', title: 't', kind: 'steps', items: [{ label: 'a' }, { label: 'a' }, { label: 'b' }, { label: 'c' }] }).length);
  assert.ok(setProblems({ id: 'x', title: 't', kind: 'steps', items: [{ label: 'a' }] }).length);
  assert.ok(setProblems({ id: 'x', title: 't', kind: 'dates', items: [1900, 1800, 2000, 2100].map(y => ({ label: String(y), when: String(y), year: y })) }).length);
});
test('timeline rounds are shuffled (never pre-solved), scored by position, from one set', () => {
  for (let i = 1; i < 200; i++) {
    const r = timelineRound(sets, seeded(i));
    assert.ok(r.answer.length >= 4 && r.answer.length <= 5);
    assert.equal(r.items.length, r.answer.length);
    assert.ok(!isSolved(r, r.items), 'starts unsolved');
    assert.equal(scoreTimeline(r, r.answer), r.answer.length);
    const known = sets.find(s => s.id === r.id).items.map(x => x.label);
    for (const it of r.answer) assert.ok(known.includes(it.label));
    const idx = r.answer.map(it => known.indexOf(it.label));
    assert.deepEqual(idx, [...idx].sort((a, b) => a - b), 'answer keeps the true order');
  }
  assert.equal(timelineRound([], Math.random), null);
});
test('moveItem swaps neighbours and ignores out-of-range moves', () => {
  assert.deepEqual(moveItem(['a', 'b', 'c'], 0, 1), ['b', 'a', 'c']);
  assert.deepEqual(moveItem(['a', 'b', 'c'], 2, 0), ['c', 'a', 'b']);
  assert.deepEqual(moveItem(['a', 'b'], 0, -1), ['a', 'b']);
});
const WORDS = ['lucid', 'brisk', 'candid', 'terse', 'adept'].map(t => ({ term: t, pos: 'adj', definition: `meaning of ${t}`, example: `She was ${t} about it.` }));
test('sprint questions: answer index is the target, never leak the term in a definition prompt, mix both types', () => {
  const types = new Set();
  for (let i = 1; i < 300; i++) {
    const q = sprintQuestion(WORDS, seeded(i));
    assert.equal(q.options.length, 4); assert.equal(new Set(q.options).size, 4);
    assert.equal(q.options[q.answer], q.term);
    if (q.type === 'blank') assert.ok(q.prompt.includes('_____') && !new RegExp(q.term, 'i').test(q.prompt));
    types.add(q.type);
  }
  assert.deepEqual([...types].sort(), ['blank', 'def']);
  assert.equal(sprintQuestion(WORDS.slice(0, 2)), null);
  assert.notEqual(sprintQuestion(WORDS, seeded(3), 'lucid').term, 'lucid');
  assert.equal(blankSentence({ term: 'x', example: 'no match here' }), null);
});
test('sprint combo multiplier grows then caps', () => {
  assert.deepEqual([0, 2, 3, 6, 9, 30].map(comboMultiplier), [1, 1, 2, 3, 4, 4]);
  assert.equal(pointsFor(0), 10); assert.equal(pointsFor(9), 40);
});
test('diagram label rounds hide one real label of a real lesson diagram across the content', () => {
  const lessons = [];
  for (const id of ['space', 'finance', 'business', 'us-history', 'field-accounting', 'field-business-ops', 'field-pt', 'field-medicine', 'field-dentistry', 'field-gov-defense', 'field-general-office', 'anatomy'])
    lessons.push(...JSON.parse(readFileSync(new URL(`../content/tracks/${id}/track.json`, import.meta.url), 'utf8')).lessons.map(l => ({ ...l, _track: id })));
  const pool = labelableLessons(lessons);
  assert.ok(pool.length >= 40, `labelable lessons: ${pool.length}`);
  for (let i = 1; i < 300; i++) {
    const r = diagramLabelRound(lessons, seeded(i)), parts = diagramParts(r.spec);
    assert.equal(r.options.length, 3); assert.equal(new Set(r.options).size, 3);
    assert.equal(r.options[r.answer], parts[r.index]);
    const shown = new Set(parts.filter((_, i) => i !== r.index).map(x => x.toLowerCase()));
    r.options.forEach((o, k) => { if (k !== r.answer) assert.ok(!shown.has(o.toLowerCase()), `distractor "${o}" is visible in the diagram`); });
    assert.ok(parts.includes(r.options[r.answer]));
  }
  assert.equal(diagramLabelRound([{ id: 'a', title: 'a' }]), null);
});
