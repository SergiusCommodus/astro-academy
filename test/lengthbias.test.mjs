import test from 'node:test';
import assert from 'node:assert/strict';
import { lengthBiased, strictlyLongest, trackLengthReport } from '../src/lengthbias.mjs';

const q = (right, w1, w2, answer = 0) => { const o = [w1, w2]; o.splice(answer, 0, right); return { options: o, answer }; };

test('flags a right option that is much longer than every wrong one', () => {
  assert.equal(lengthBiased(q('Check policy and remove identifiers first', 'Paste it as is', 'Post it widely')), true);
});
test('allows similar lengths and short questions', () => {
  assert.equal(lengthBiased(q('Remove names first', 'Keep every name in', 'Send it to anyone')), false);
  assert.equal(lengthBiased(q('Yes, always', 'No', 'Maybe')), false); // longer, but under the gap
});
test('a longer wrong option cannot trigger it', () => {
  assert.equal(lengthBiased(q('Short right', 'A much longer wrong option here', 'Another wrong one', 2)), false);
});
test('strictlyLongest', () => {
  assert.equal(strictlyLongest(q('abcd', 'abc', 'ab')), true);
  assert.equal(strictlyLongest(q('abc', 'abc', 'ab')), false);
});
test('track report flags biased ids and a high longest share', () => {
  const lessons = Array.from({ length: 10 }, (_, i) => ({ id: 'l' + i, check: i < 7 ? q('a clearly much longer right option', 'wrong', 'nope') : q('x', 'wrong', 'nope') }));
  const r = trackLengthReport(lessons);
  assert.equal(r.share, 0.7);
  assert.equal(r.overShare, true);
  assert.ok(r.biased.length >= 1);
  assert.equal(trackLengthReport(lessons.slice(0, 3)).overShare, false); // too few questions
});
