// Mixed-review quizzes: after every 10 lessons of a track the learner can review that span.
// Questions come only from the span's own lessons (their Check questions), so a review never asks about unseen material.
import { shuffle } from './games/rounds.mjs';

export const SPAN = 10;
export const MIN_LAST_SPAN = 5;
export const PASS_RATIO = 0.7;

// [{ index, from, to, lessons: [...] }] in lesson order. A final partial span is included when it has at least MIN_LAST_SPAN lessons.
export function reviewSpans(lessons, size = SPAN, minLast = MIN_LAST_SPAN) {
  const out = [];
  for (let i = 0; i < lessons.length; i += size) {
    const part = lessons.slice(i, i + size);
    if (part.length === size || part.length >= minLast) out.push({ index: out.length, from: i + 1, to: i + part.length, lessons: part });
  }
  return out;
}

export const reviewKey = (trackId, spanIndex) => `${trackId}:${spanIndex}`;
export const spanDone = (state, trackId, span) => span.lessons.every(l => (state.tracks?.[trackId] || []).includes(l.id));

// Spans the learner has unlocked (all of the span's lessons completed), with their best score if they have taken it.
export function reviewStatus(state, track) {
  return reviewSpans(track.lessons).map(span => {
    const r = state.reviews?.[reviewKey(track.id, span.index)] || null;
    return { ...span, unlocked: spanDone(state, track.id, span), best: r ? r.best : null, total: r ? r.total : span.lessons.length };
  });
}

// One question per lesson in the span, options shuffled, with the correct index recomputed.
export function buildReview(span, rng = Math.random) {
  return shuffle(span.lessons, rng).map(l => {
    const correct = l.check.options[l.check.answer];
    const options = shuffle(l.check.options, rng);
    return { lessonId: l.id, lessonTitle: l.title, question: l.check.question, options, answer: options.indexOf(correct) };
  });
}

export const scoreReview = (questions, picks) => questions.filter((q, i) => picks[i] === q.answer).length;
export const passedReview = (score, total) => total > 0 && score / total >= PASS_RATIO;

// Keeps the best score; never lowers it.
export function recordReview(state, trackId, spanIndex, score, total) {
  const key = reviewKey(trackId, spanIndex), prev = state.reviews?.[key];
  const best = Math.max(prev?.best ?? 0, score);
  return { ...state, reviews: { ...(state.reviews || {}), [key]: { best, total, passed: passedReview(best, total) } } };
}
