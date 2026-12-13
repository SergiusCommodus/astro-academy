// Local progress tracking: streaks and quiz scoring. Pure functions; storage is injected (localStorage in the browser).
const DAY = 86400000;
export const dayKey = (d = new Date()) => d.toISOString().slice(0, 10);
export function recordCompletion(state, date = new Date()) {
  const today = dayKey(date);
  const s = { completed: [], streak: 0, best: 0, ...state };
  if (s.completed.includes(today)) return s;
  const yesterday = dayKey(new Date(date.getTime() - DAY));
  const streak = s.completed.includes(yesterday) ? s.streak + 1 : 1;
  return { ...s, completed: [...s.completed, today], streak, best: Math.max(s.best, streak) };
}
export const currentStreak = (state, date = new Date()) => {
  const s = { completed: [], streak: 0, ...state };
  const t = dayKey(date), y = dayKey(new Date(date.getTime() - DAY));
  return s.completed.includes(t) || s.completed.includes(y) ? s.streak : 0;
};
export const scoreQuiz = (checks, answers) => checks.filter((c, i) => answers[i] === c.answer).length;
export const load = (store, key = 'astro-academy') => JSON.parse(store.getItem(key) || '{}');
export const save = (store, state, key = 'astro-academy') => store.setItem(key, JSON.stringify(state));
