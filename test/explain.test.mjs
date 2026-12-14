import test from 'node:test';
import assert from 'node:assert/strict';
import { gradeExplanation, copiedRatio, wordsOf, stemHits, needed, rubricProblems } from '../src/explain.mjs';

const RUBRIC = [
  { point: 'light travels a distance', any: ['distan', 'travel', 'kilomet', 'trillion'] },
  { point: 'measures distance not time', any: ['time', 'year', 'length', 'measur'] },
  { point: 'starlight is old', any: ['past', 'earlier', 'history', 'back'] }
];
const GOOD = 'A light-year is a measure of distance, because it is how far light can travel in one year. So when we look at a far star we see light from the past.';
const BODY = 'A light-year is a distance, not a time. It is how far light travels in one year, about 9.46 trillion kilometers.';

test('wordsOf lowercases and drops punctuation', () => {
  assert.deepEqual(wordsOf("Light-year, it's 9.46!"), ['light', 'year', 'it', 's', '9', '46']);
  assert.deepEqual(wordsOf(null), []);
});

test('stems match by word prefix, not substring', () => {
  assert.deepEqual(stemHits(['orbits', 'around'], ['orbit', 'moon']), ['orbit']);
  assert.deepEqual(stemHits(['reorbit'], ['orbit']), []);
});

test('needed is 60 percent rounded up, at least one', () => {
  assert.equal(needed(3), 2);
  assert.equal(needed(4), 3);
  assert.equal(needed(1), 1);
});

test('a real explanation in own words passes', () => {
  const r = gradeExplanation(GOOD, RUBRIC, { source: BODY });
  assert.equal(r.passed, true);
  assert.equal(r.score, 3);
  assert.equal(r.missed.length, 0);
});

test('covering two of three ideas passes and names the missing one', () => {
  const r = gradeExplanation('It tells you how far something is, the distance light covers, and that is not the same thing as time itself.', RUBRIC);
  assert.equal(r.passed, true);
  assert.equal(r.missed.length, 1);
  assert.match(r.message, /starlight is old/);
});

test('too short fails even with every keyword', () => {
  const r = gradeExplanation('distance travel year past', RUBRIC);
  assert.equal(r.passed, false);
  assert.match(r.message, /at least 12 words/);
});

test('a bare keyword list is rejected', () => {
  const r = gradeExplanation('distance travel kilometers trillion time year length measured past earlier history back', RUBRIC);
  assert.equal(r.passed, false);
  assert.match(r.message, /list of key words/);
});

test('an off topic answer of enough length fails', () => {
  const r = gradeExplanation('I went to the shop yesterday and bought some bread and a carton of milk before heading home for dinner.', RUBRIC);
  assert.equal(r.passed, false);
  assert.equal(r.score, 0);
});

test('pasting the lesson text is flagged as copied', () => {
  assert.ok(copiedRatio(BODY, BODY) > 0.9);
  const r = gradeExplanation(BODY, RUBRIC, { source: BODY });
  assert.equal(r.passed, false);
  assert.match(r.message, /own words/);
  assert.equal(copiedRatio(GOOD, BODY) < 0.6, true);
});

test('no rubric means not graded, never a false pass', () => {
  assert.equal(gradeExplanation(GOOD, undefined).graded, false);
  assert.equal(gradeExplanation(GOOD, []).passed, false);
});

test('rubricProblems accepts a good rubric and flags bad ones', () => {
  assert.deepEqual(rubricProblems(RUBRIC, BODY + ' past'), []);
  assert.ok(rubricProblems([{ point: 'x', any: ['a'] }]).length > 0);
  assert.ok(rubricProblems(RUBRIC, 'nothing relevant here at all').some(p => /never appears/.test(p)));
  assert.ok(rubricProblems([{ point: 'a', any: ['Light', 'two', 'three', 'four'] }, RUBRIC[0], RUBRIC[1]]).some(p => /bad stem/.test(p)));
});

// Data-driven: the grader works against every real lesson rubric.
import { readdirSync, readFileSync } from 'node:fs';
const tdir = new URL('../content/tracks/', import.meta.url);
const allTracks = readdirSync(tdir, { withFileTypes: true }).filter(e => e.isDirectory()).map(e => JSON.parse(readFileSync(new URL(`${e.name}/track.json`, tdir), 'utf8')));
const own = l => `${l.body} ${l.example || ''}`;
const opts = { minWords: 1, maxCopied: 1, maxKeywordShare: 1 };

test('every lesson has a valid rubric and passes when its own text is the answer', () => {
  let n = 0;
  for (const t of allTracks) for (const l of t.lessons) {
    n++;
    assert.deepEqual(rubricProblems(l.rubric, `${l.title} ${own(l)}`), [], `${t.id}/${l.id}`);
    const r = gradeExplanation(own(l), l.rubric, opts);
    assert.ok(r.passed, `${t.id}/${l.id} own text should pass (${r.score}/${r.total})`);
  }
  assert.ok(n >= 400);
});

test('a typical-length (30 word) answer taken from another lesson in the same track almost never passes (under 6 percent of pairs)', () => {
  let pairs = 0, falsePass = 0;
  for (const t of allTracks) t.lessons.forEach((l, i) => {
    const other = t.lessons[(i + 7) % t.lessons.length]; if (other.id === l.id) return;
    pairs++; if (gradeExplanation(own(other).split(/\s+/).slice(0, 30).join(' '), l.rubric, opts).passed) falsePass++;
  });
  assert.ok(falsePass / pairs < 0.06, `${falsePass} of ${pairs} off-topic answers passed`);
});

test('a lesson title alone or a copied lesson with default settings is not accepted as an explanation', () => {
  const l = allTracks[0].lessons[0];
  assert.equal(gradeExplanation(l.title, l.rubric).passed, false);
  assert.equal(gradeExplanation(own(l), l.rubric, { source: own(l) }).passed, false, 'verbatim copy is rejected');
});
