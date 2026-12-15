import test from 'node:test';
import assert from 'node:assert/strict';
import { BADGES, evaluate, badgeProgress, isStreakMilestone, earnedIds } from '../src/achievements.mjs';

test('badge ids are unique and every badge has a title, description and icon', () => {
  assert.equal(new Set(BADGES.map(b => b.id)).size, BADGES.length);
  for (const b of BADGES) assert.ok(b.title && b.desc && b.icon && b.need > 0, b.id);
});
test('a fresh state earns nothing', () => { const r = evaluate({}); assert.equal(r.fresh.length, 0); assert.deepEqual(earnedIds(r.state), []); });
test('real milestones earn their badges once, with the date', () => {
  const s = { completed: ['2026-12-01'], best: 7, tracks: { space: ['sun'] }, finished: { 'aura-fitness': '2026-12-02' }, certs: { space: 'x' }, reviews: { 'a:0': { best: 10, total: 10 } }, explain: { 'a/b': { passed: true } }, played: { memory: 1, focus: 1, words: 1 } };
  const r = evaluate(s, '2026-12-14');
  const ids = r.fresh.map(b => b.id);
  for (const id of ['first-session', 'first-lesson', 'streak-3', 'streak-7', 'first-track', 'first-cert', 'explainer', 'perfect-review', 'aura-finish', 'game-trio']) assert.ok(ids.includes(id), id);
  assert.ok(!ids.includes('streak-30') && !ids.includes('lessons-25'));
  assert.equal(r.state.achievements['streak-7'], '2026-12-14');
  assert.equal(evaluate(r.state).fresh.length, 0, 'no repeat awards');
});
test('an imperfect review and a non-aura finish do not count', () => {
  const r = evaluate({ reviews: { 'a:0': { best: 9, total: 10 } }, finished: { space: 'x' } });
  const ids = r.fresh.map(b => b.id);
  assert.ok(!ids.includes('perfect-review') && !ids.includes('aura-finish') && ids.includes('first-track'));
});
test('progress is capped and streak milestones are the celebrated ones', () => {
  const b = BADGES.find(x => x.id === 'lessons-25');
  assert.deepEqual(badgeProgress(b, { tracks: { a: Array(40).fill('x') } }), { have: 25, need: 25, done: true });
  assert.deepEqual(badgeProgress(b, { tracks: { a: ['x'] } }).have, 1);
  assert.ok(isStreakMilestone(7) && isStreakMilestone(30) && !isStreakMilestone(8));
});
