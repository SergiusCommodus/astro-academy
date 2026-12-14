import test from 'node:test';
import assert from 'node:assert/strict';
import { reviewSpans, spanDone, reviewStatus, buildReview, scoreReview, passedReview, recordReview, reviewKey } from '../src/review.mjs';
import { completeLesson } from '../src/lessons.mjs';

const mk = n => ({ id: 't', lessons: Array.from({ length: n }, (_, i) => ({ id: 'l' + i, title: 'Lesson ' + i, check: { question: 'Q' + i, options: ['a' + i, 'b' + i, 'c' + i], answer: i % 3 } })) });
const seeded = () => { let x = 7; return () => (x = (x * 16807) % 2147483647) / 2147483647; };

test('spans are 10 lessons, a final span of 5 or more is kept, fewer is dropped', () => {
  assert.deepEqual(reviewSpans(mk(36).lessons).map(s => [s.from, s.to]), [[1, 10], [11, 20], [21, 30], [31, 36]]);
  assert.deepEqual(reviewSpans(mk(20).lessons).map(s => [s.from, s.to]), [[1, 10], [11, 20]]);
  assert.deepEqual(reviewSpans(mk(34).lessons).map(s => [s.from, s.to]), [[1, 10], [11, 20], [21, 30]]);
  assert.deepEqual(reviewSpans(mk(5).lessons).map(s => [s.from, s.to]), [[1, 5]]);
  assert.deepEqual(reviewSpans([]), []);
});

test('a review unlocks only when every lesson in its span is done', () => {
  const t = mk(22); let s = {};
  t.lessons.slice(0, 9).forEach(l => { s = completeLesson(s, 't', l.id); });
  assert.equal(reviewStatus(s, t)[0].unlocked, false);
  s = completeLesson(s, 't', 'l9');
  const st = reviewStatus(s, t);
  assert.equal(st[0].unlocked, true);
  assert.equal(st[1].unlocked, false);
  assert.equal(st.length, 2);
});

test('questions come only from the span own lessons, one each, answer index follows the shuffle', () => {
  const t = mk(22), span = reviewSpans(t.lessons)[1], qs = buildReview(span, seeded());
  assert.equal(qs.length, 10);
  const ids = new Set(span.lessons.map(l => l.id));
  assert.deepEqual(new Set(qs.map(q => q.lessonId)), ids);
  for (const q of qs) {
    const src = span.lessons.find(l => l.id === q.lessonId);
    assert.equal(q.options[q.answer], src.check.options[src.check.answer]);
    assert.deepEqual([...q.options].sort(), [...src.check.options].sort());
  }
});

test('scoring and pass mark', () => {
  const qs = [{ answer: 0 }, { answer: 1 }, { answer: 2 }, { answer: 0 }];
  assert.equal(scoreReview(qs, [0, 1, 2, 0]), 4);
  assert.equal(scoreReview(qs, [1, 1, 0, 0]), 2);
  assert.equal(passedReview(7, 10), true);
  assert.equal(passedReview(6, 10), false);
  assert.equal(passedReview(0, 0), false);
});

test('best score is kept and never lowered', () => {
  let s = recordReview({}, 't', 0, 6, 10);
  assert.equal(s.reviews[reviewKey('t', 0)].passed, false);
  s = recordReview(s, 't', 0, 8, 10);
  s = recordReview(s, 't', 0, 3, 10);
  assert.equal(s.reviews['t:0'].best, 8);
  assert.equal(s.reviews['t:0'].passed, true);
  assert.equal(reviewStatus(s, mk(10))[0].best, 8);
});
