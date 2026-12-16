import test from 'node:test';
import assert from 'node:assert/strict';
import { INTERVALS, addDays, recordMiss, recordExplainPass, recordReviewResult, dueKeys, dueCount, nextDue, sessionKeys, queuedCount, whenLabel, splitKey } from '../src/spaced.mjs';

const D0 = '2026-12-15';
test('intervals are about 1, 3 and 7 days', () => assert.deepEqual(INTERVALS, [1, 3, 7]));
test('addDays crosses month and year ends', () => { assert.equal(addDays('2026-12-30', 3), '2027-01-02'); assert.equal(addDays('2026-02-27', 2), '2026-03-01'); });

test('a miss queues the item for tomorrow, not today', () => {
  const s = recordMiss({}, 'space', 'moon', 'check', D0);
  assert.equal(s.spaced['space/moon'].due, '2026-12-16'); assert.equal(dueCount(s, D0), 0); assert.equal(dueCount(s, '2026-12-16'), 1);
});
test('the full ladder: right answers step 1, then 3, then 7 days, then graduate', () => {
  let s = recordMiss({}, 't', 'a', 'check', D0);                 // due +1
  s = recordReviewResult(s, 't/a', true, '2026-12-16');          // stage 1, due +3
  assert.equal(s.spaced['t/a'].due, '2026-12-19'); assert.equal(s.spaced['t/a'].stage, 1);
  s = recordReviewResult(s, 't/a', true, '2026-12-19');          // stage 2, due +7
  assert.equal(s.spaced['t/a'].due, '2026-12-26'); assert.equal(s.spaced['t/a'].stage, 2);
  s = recordReviewResult(s, 't/a', true, '2026-12-26');          // graduates
  assert.equal(s.spaced['t/a'], undefined); assert.equal(s.mastered, 1); assert.equal(queuedCount(s), 0);
});
test('a wrong review answer drops back to the one day gap and counts the miss', () => {
  let s = recordMiss({}, 't', 'a', 'check', D0);
  s = recordReviewResult(s, 't/a', true, '2026-12-16');
  s = recordReviewResult(s, 't/a', false, '2026-12-19');
  assert.equal(s.spaced['t/a'].stage, 0); assert.equal(s.spaced['t/a'].due, '2026-12-20'); assert.equal(s.spaced['t/a'].misses, 2);
});
test('missing an item again restarts it and keeps counting', () => {
  let s = recordMiss({}, 't', 'a', 'check', D0);
  s = recordReviewResult(s, 't/a', true, '2026-12-16');
  s = recordMiss(s, 't', 'a', 'check', '2026-12-17');
  assert.equal(s.spaced['t/a'].stage, 0); assert.equal(s.spaced['t/a'].due, '2026-12-18'); assert.equal(s.spaced['t/a'].misses, 2);
});
test('overdue items stay due and sort oldest first', () => {
  let s = recordMiss({}, 't', 'b', 'check', '2026-12-10'); s = recordMiss(s, 't', 'a', 'check', '2026-12-12'); s = recordMiss(s, 't', 'c', 'check', '2026-12-14');
  assert.deepEqual(dueKeys(s, '2026-12-20'), ['t/b', 't/a', 't/c']);
  assert.deepEqual(dueKeys(s, '2026-12-14'), ['t/b', 't/a']); assert.deepEqual(dueKeys(s, '2026-12-11'), ['t/b']);
});
test('a session is capped, the rest wait', () => {
  let s = {}; for (let i = 0; i < 12; i++) s = recordMiss(s, 't', 'l' + i, 'check', '2026-12-01');
  assert.equal(sessionKeys(s, D0).length, 8); assert.equal(dueCount(s, D0), 12);
});
test('answering an unknown key changes nothing', () => { const s = { spaced: {} }; assert.equal(recordReviewResult(s, 'x/y', true, D0), s); });
test('explain misses are tracked, and a later pass clears an explain-only item', () => {
  let s = recordMiss({}, 't', 'a', 'explain', D0);
  assert.equal(s.spaced['t/a'].src, 'explain');
  assert.equal(recordExplainPass(s, 't', 'a').spaced['t/a'], undefined);
  s = recordMiss(s, 't', 'a', 'check', D0);             // missed the check as well: now both
  assert.equal(s.spaced['t/a'].src, 'both');
  assert.ok(recordExplainPass(s, 't', 'a').spaced['t/a'], 'a check miss is not cleared by an explanation');
});
test('nextDue, whenLabel and splitKey', () => {
  const s = recordMiss(recordMiss({}, 't', 'a', 'check', D0), 't', 'b', 'check', '2026-12-17');
  assert.equal(nextDue(s, D0), '2026-12-16'); assert.equal(nextDue({}, D0), null);
  assert.equal(whenLabel('2026-12-15', D0), 'today'); assert.equal(whenLabel('2026-12-16', D0), 'tomorrow'); assert.equal(whenLabel('2026-12-19', D0), 'in 4 days');
  assert.deepEqual(splitKey('field-pt/pt-soap'), { trackId: 'field-pt', lessonId: 'pt-soap' });
});
