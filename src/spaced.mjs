// Spaced review: questions a learner missed (and weak explain-it-back grades) come back after 1, 3, then 7 days.
// This is separate from the every-10-lessons mixed review. Pure functions over the saved progress state.
//   state.spaced = { "trackId/lessonId": { stage, due, misses, src } }   stage indexes INTERVALS; due is a YYYY-MM-DD day key
//   state.mastered = number of items that came back right after the longest gap and graduated
export const INTERVALS = [1, 3, 7];
export const SESSION_CAP = 8;
const DAY = 86400000;
const toMs = key => Date.parse(`${key}T00:00:00Z`);
export const addDays = (key, n) => new Date(toMs(key) + n * DAY).toISOString().slice(0, 10);
export const todayKey = (d = new Date()) => d.toISOString().slice(0, 10);
export const itemKey = (trackId, lessonId) => `${trackId}/${lessonId}`;
export const splitKey = key => { const i = key.indexOf('/'); return { trackId: key.slice(0, i), lessonId: key.slice(i + 1) }; };
const items = s => s.spaced || {};

// A wrong check answer or a failed explain-it-back: (re)start the item at the shortest gap.
export function recordMiss(state, trackId, lessonId, src = 'check', today = todayKey()) {
  const k = itemKey(trackId, lessonId), prev = items(state)[k];
  const entry = { stage: 0, due: addDays(today, INTERVALS[0]), misses: (prev?.misses || 0) + 1, src: prev && prev.src !== src ? 'both' : src };
  return { ...state, spaced: { ...items(state), [k]: entry } };
}

// A passed explain-it-back clears an item that was queued only because of a weak explanation.
export function recordExplainPass(state, trackId, lessonId) {
  const k = itemKey(trackId, lessonId), prev = items(state)[k];
  if (!prev || prev.src !== 'explain') return state;
  const { [k]: _gone, ...rest } = items(state);
  return { ...state, spaced: rest };
}

// Answer a due item. Right: step to the next gap, or graduate after the last one. Wrong: back to the shortest gap.
export function recordReviewResult(state, key, correct, today = todayKey()) {
  const prev = items(state)[key]; if (!prev) return state;
  if (!correct) return { ...state, spaced: { ...items(state), [key]: { ...prev, stage: 0, due: addDays(today, INTERVALS[0]), misses: prev.misses + 1 } } };
  const stage = prev.stage + 1;
  if (stage >= INTERVALS.length) { const { [key]: _gone, ...rest } = items(state); return { ...state, spaced: rest, mastered: (state.mastered || 0) + 1 }; }
  return { ...state, spaced: { ...items(state), [key]: { ...prev, stage, due: addDays(today, INTERVALS[stage]) } } };
}

export const dueKeys = (state, today = todayKey()) => Object.entries(items(state)).filter(([, v]) => v.due <= today).sort((a, b) => a[1].due.localeCompare(b[1].due) || a[0].localeCompare(b[0])).map(([k]) => k);
export const dueCount = (state, today = todayKey()) => dueKeys(state, today).length;
export const queuedCount = state => Object.keys(items(state)).length;
export const nextDue = (state, today = todayKey()) => { const later = Object.values(items(state)).map(v => v.due).filter(d => d > today).sort(); return later[0] || null; };
export const sessionKeys = (state, today = todayKey(), cap = SESSION_CAP) => dueKeys(state, today).slice(0, cap);
export const daysUntil = (key, today = todayKey()) => Math.round((toMs(key) - toMs(today)) / DAY);
export const whenLabel = (key, today = todayKey()) => { const n = daysUntil(key, today); return n <= 0 ? 'today' : n === 1 ? 'tomorrow' : `in ${n} days`; };
