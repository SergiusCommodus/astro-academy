import test from 'node:test';
import assert from 'node:assert/strict';
import { newGame, press, score } from '../src/games/memory.mjs';
const rng = () => 0.3; // always tile 1
test('correct input advances levels and scores', () => {
  let s = newGame(rng);
  assert.deepEqual(s.seq, [1]);
  let r = press(s, 1, rng);
  assert.equal(r.result, 'next');
  assert.equal(r.state.seq.length, 2);
  r = press(r.state, 1, rng); assert.equal(r.result, 'continue');
  r = press(r.state, 1, rng); assert.equal(r.result, 'next');
  assert.equal(score(r.state), 2);
});
test('wrong tile ends the game', () => {
  const r = press(newGame(rng), 3, rng);
  assert.equal(r.result, 'wrong');
  assert.ok(r.state.over);
});
