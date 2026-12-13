import test from 'node:test';
import assert from 'node:assert/strict';
import { newFocus, makeRound, judge, focusScore, ROUNDS, CELLS } from '../src/games/focus.mjs';
test('makeRound stays in range and respects rng', () => {
  const r = makeRound(() => 0.99); assert.equal(r.cell, CELLS - 1); assert.equal(r.kind, 'nogo');
  assert.equal(makeRound(() => 0).kind, 'go');
});
test('judge scores each outcome', () => {
  const go = { cell: 1, kind: 'go' }, no = { cell: 2, kind: 'nogo' };
  assert.equal(judge(newFocus(), go, true).result, 'hit');
  assert.equal(judge(newFocus(), go, false).result, 'miss');
  assert.equal(judge(newFocus(), no, true).result, 'false-alarm');
  assert.equal(judge(newFocus(), no, false).result, 'skip');
});
test('game ends after ROUNDS and score never goes negative', () => {
  let s = newFocus();
  for (let i = 0; i < ROUNDS; i++) s = judge(s, { cell: 0, kind: 'nogo' }, true).state;
  assert.ok(s.over); assert.equal(focusScore(s), 0);
  assert.equal(judge(s, { cell: 0, kind: 'go' }, true).result, 'over');
});
