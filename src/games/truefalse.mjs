// True or false speed round. Every statement comes from a real lesson check question: the question plus one proposed answer,
// either the right one or one of the lesson's own wrong options. Pure logic; the browser game lives in web/truefalse.js.
import { shuffle } from './rounds.mjs';
export const TF_SECONDS = 40, TF_WRONG_PENALTY = 3, TF_MIN_LESSONS = 5;
export const tfPoints = streak => 10 * (1 + Math.min(3, Math.floor(streak / 3)));

// lesson needs { id, title, check:{ question, options, answer } }. truth decides which answer is proposed.
export function tfStatement(lesson, truth, rng = Math.random) {
  const c = lesson?.check;
  if (!c || !Array.isArray(c.options) || c.options.length < 2 || !c.options[c.answer]) return null;
  const wrong = c.options.filter((_, i) => i !== c.answer);
  const proposed = truth ? c.options[c.answer] : wrong[Math.floor(rng() * wrong.length)];
  return { lessonId: lesson.id, title: lesson.title, question: c.question, proposed, truth: !!truth, correct: c.options[c.answer], _track: lesson._track };
}
// n statements from distinct lessons, about half true, in random order. Returns [] when there are too few lessons.
export function tfRound(lessons, n = 30, rng = Math.random) {
  const pool = shuffle(lessons.filter(l => l?.check?.options?.length >= 2), rng);
  if (pool.length < TF_MIN_LESSONS) return [];
  const out = pool.slice(0, n).map((l, i) => tfStatement(l, i % 2 === 0, rng)).filter(Boolean);
  return shuffle(out, rng);
}
export const tfJudge = (q, saidTrue) => q.truth === !!saidTrue;
