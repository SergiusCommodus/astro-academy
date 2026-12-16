import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { filterTerms, groupByLetter, glossaryProblems } from '../src/glossary.mjs';

const terms = [
  { term: 'Orbit', def: 'The curved path of one body around another, held by gravity.' },
  { term: 'Margin', def: 'The share of each sales dollar left after a stated cost.' },
  { term: 'Éclat', def: 'Brilliant success, here to test accent folding in sorting.' },
  { term: '401(k)', def: 'A workplace retirement account that may include an employer match.' },
];
test('search ranks term-start, then term-contains, then definition matches', () => {
  assert.deepEqual(filterTerms(terms, 'or').map(t => t.term), ['Orbit', 'Éclat', '401(k)']);
  assert.deepEqual(filterTerms(terms, 'gravity').map(t => t.term), ['Orbit']);
  assert.equal(filterTerms(terms, 'zzz').length, 0);
  assert.equal(filterTerms(terms, '  ').length, 4);
  assert.equal(filterTerms(terms, 'eclat')[0].term, 'Éclat');
});
test('groups A to Z with digits last', () => {
  assert.deepEqual(groupByLetter(terms).map(g => g[0]), ['E', 'M', 'O', '#']);
});
test('real glossary points at real lessons, with sane definitions', () => {
  const g = JSON.parse(readFileSync(new URL('../content/glossary.json', import.meta.url), 'utf8'));
  const idx = JSON.parse(readFileSync(new URL('../content/index.json', import.meta.url), 'utf8'));
  assert.deepEqual(glossaryProblems(g, idx), []);
  assert.ok(g.length >= 20);
});
test('problems are reported', () => {
  const idx = [{ id: 'space', lessons: [{ id: 'sun' }] }];
  const p = glossaryProblems([{ term: 'x', def: 'short', track: 'nope', lesson: 'sun' }, { term: 'Sun', def: 'The star at the centre of our solar system.', track: 'space', lesson: 'gone' }], idx);
  assert.equal(p.length, 4);
});
