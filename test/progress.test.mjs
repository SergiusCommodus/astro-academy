import test from 'node:test';
import assert from 'node:assert/strict';
import { recordCompletion, currentStreak, scoreQuiz } from '../src/progress.mjs';
const d = s => new Date(s + 'T12:00:00Z');
test('streak grows on consecutive days and resets after a gap', () => {
  let s = recordCompletion({}, d('2026-12-01'));
  s = recordCompletion(s, d('2026-12-02'));
  assert.equal(s.streak, 2);
  s = recordCompletion(s, d('2026-12-05'));
  assert.equal(s.streak, 1);
  assert.equal(s.best, 2);
});
test('same day twice does not double count', () => {
  const s = recordCompletion(recordCompletion({}, d('2026-12-01')), d('2026-12-01'));
  assert.equal(s.streak, 1);
});
test('streak expires after a missed day', () => {
  const s = recordCompletion({}, d('2026-12-01'));
  assert.equal(currentStreak(s, d('2026-12-02')), 1);
  assert.equal(currentStreak(s, d('2026-12-04')), 0);
});
test('quiz scoring', () => assert.equal(scoreQuiz([{ answer: 1 }, { answer: 0 }], [1, 2]), 1));
test('empty state is safe', () => assert.equal(currentStreak({}, d('2026-12-01')), 0));
