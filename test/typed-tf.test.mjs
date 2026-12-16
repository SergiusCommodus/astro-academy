import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { tfStatement, tfRound, tfJudge, tfPoints, TF_MIN_LESSONS } from '../src/games/truefalse.mjs';
import { answerVariants, judgeTyped, maskTerm, typedRound, editDistance, patternOf, typedPoints } from '../src/games/typed.mjs';

const lesson = (i, ans = 1) => ({ id: `l${i}`, title: `Lesson ${i}`, check: { question: `Q${i}?`, options: ['wrong a', 'right', 'wrong b'], answer: ans } });
const seeded = () => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; };

test('true statements propose the right answer, false ones a real wrong option', () => {
  const t = tfStatement(lesson(1), true), f = tfStatement(lesson(1), false, seeded());
  assert.equal(t.proposed, 'right'); assert.equal(t.truth, true);
  assert.notEqual(f.proposed, 'right'); assert.ok(['wrong a', 'wrong b'].includes(f.proposed)); assert.equal(f.truth, false);
  assert.equal(tfStatement({ id: 'x', check: { options: ['a'], answer: 0 } }, true), null);
});
test('a round uses distinct lessons, mixes true and false, and needs enough lessons', () => {
  const ls = Array.from({ length: 20 }, (_, i) => lesson(i));
  const r = tfRound(ls, 12, seeded());
  assert.equal(r.length, 12);
  assert.equal(new Set(r.map(q => q.lessonId)).size, 12);
  const trues = r.filter(q => q.truth).length; assert.ok(trues >= 5 && trues <= 7);
  assert.deepEqual(tfRound(ls.slice(0, TF_MIN_LESSONS - 1)), []);
});
test('judging and combo points', () => {
  const q = tfStatement(lesson(1), true);
  assert.equal(tfJudge(q, true), true); assert.equal(tfJudge(q, false), false);
  assert.deepEqual([0, 3, 6, 9, 30].map(tfPoints), [10, 20, 30, 40, 40]);
});
test('every real check question can make a statement of both kinds', () => {
  const idx = JSON.parse(readFileSync(new URL('../content/index.json', import.meta.url), 'utf8'));
  for (const t of idx) {
    const tr = JSON.parse(readFileSync(new URL(`../content/tracks/${t.id}/track.json`, import.meta.url), 'utf8'));
    for (const l of tr.lessons) { assert.ok(tfStatement(l, true), `${t.id}/${l.id} true`); assert.ok(tfStatement(l, false), `${t.id}/${l.id} false`); }
  }
});

test('answer variants accept names and acronyms', () => {
  assert.deepEqual(answerVariants('Customer acquisition cost (CAC)').sort(), ['cac', 'customer acquisition cost']);
  assert.ok(answerVariants('Price to earnings ratio (P/E)').includes('pe'));
  assert.deepEqual(answerVariants('The Moat'), ['moat']);
});
test('typed answers are forgiving but not loose', () => {
  assert.equal(judgeTyped('  Gross MARGIN ', 'Gross margin'), 'exact');
  assert.equal(judgeTyped('CAC', 'Customer acquisition cost (CAC)'), 'exact');
  assert.equal(judgeTyped('a moat', 'Moat'), 'exact');
  assert.equal(judgeTyped('Gross margn', 'Gross margin'), 'close');
  assert.equal(judgeTyped('cat', 'cap'), 'wrong');
  assert.equal(judgeTyped('', 'Moat'), 'wrong');
  assert.equal(judgeTyped('revenue', 'Gross margin'), 'wrong');
  assert.equal(editDistance('kitten', 'sitting'), 3);
});
test('the term is masked in the prompt, brackets and all', () => {
  assert.equal(maskTerm('A moat is a lasting advantage.', 'Moat'), 'A _____ is a lasting advantage.');
  assert.ok(!/cac|acquisition/i.test(maskTerm('CAC is spend divided by customers. Customer acquisition cost matters.', 'Customer acquisition cost (CAC)')));
});
test('typed rounds skip prompts that give nothing to find and never repeat a term', () => {
  const pool = [{ term: 'Orbit', def: 'An orbit is a constant fall around a body.', source: 'g' }, { term: 'orbit', def: 'Another orbit sentence.', source: 'g' }, { term: 'Moat', def: 'A lasting advantage that protects profit.', source: 'g' }];
  const r = typedRound(pool, 8, seeded());
  assert.equal(r.length, 2);
  assert.ok(r.every(q => !/orbit|moat/i.test(q.prompt) || q.prompt.includes('_____')));
});
test('pattern, points', () => {
  assert.equal(patternOf('Gross margin'), '5 + 6'); assert.equal(patternOf('Customer acquisition cost (CAC)'), '8 + 11 + 4');
  assert.deepEqual([typedPoints('exact', false), typedPoints('close', true), typedPoints('wrong', false)], [2, 1, 0]);
});
test('every real glossary term masks cleanly and accepts itself', () => {
  const g = JSON.parse(readFileSync(new URL('../content/glossary.json', import.meta.url), 'utf8'));
  for (const e of g) { assert.equal(judgeTyped(e.term, e.term), 'exact', e.term); const m = maskTerm(e.def, e.term); assert.ok(m.length > 10); }
});
