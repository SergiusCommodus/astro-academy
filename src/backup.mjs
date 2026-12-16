// Progress export and import. Pure functions: the browser handles the file, this checks what is inside it.
export const BACKUP_APP = 'astro-academy';
export const BACKUP_VERSION = 1;
export const MAX_BYTES = 2_000_000;
// Fields every key of the saved state may hold, by kind. Unknown keys are dropped so a hand-edited file cannot add junk.
const ARRAYS = ['completed'];
const NUMBERS = ['streak', 'best', 'mastered', 'gameBest', 'focusBest', 'wordBest', 'labelBest', 'scenarioBest', 'timelineBest', 'sprintBest', 'diagramBest', 'mixedBest', 'bossBest', 'tfBest', 'typedBest'];
const BOOLS = ['aura', 'calm'];
const OBJECTS = ['tracks', 'reviews', 'certs', 'spaced', 'boss', 'achievements', 'finished', 'notes', 'explain', 'played'];
const STRINGS = ['mode'];

export function exportProgress(state, now = new Date()) {
  return JSON.stringify({ app: BACKUP_APP, version: BACKUP_VERSION, exportedAt: now.toISOString(), state }, null, 2);
}
export const exportFileName = (now = new Date()) => `astro-academy-progress-${now.toISOString().slice(0, 10)}.json`;

export function cleanState(raw) {
  const out = {}, isObj = v => v && typeof v === 'object' && !Array.isArray(v);
  if (!isObj(raw)) return out;
  for (const k of ARRAYS) if (Array.isArray(raw[k])) out[k] = raw[k].filter(x => typeof x === 'string').slice(0, 5000);
  for (const k of NUMBERS) if (Number.isFinite(raw[k])) out[k] = raw[k];
  for (const k of BOOLS) if (typeof raw[k] === 'boolean') out[k] = raw[k];
  for (const k of OBJECTS) if (isObj(raw[k])) out[k] = raw[k];
  for (const k of STRINGS) if (typeof raw[k] === 'string' && raw[k].length < 40) out[k] = raw[k];
  if (Array.isArray(raw.assessments)) out.assessments = raw.assessments.filter(isObj).slice(0, 5000);
  return out;
}

// Returns { ok: true, state, summary } or { ok: false, error } with a message fit to show the learner.
export function parseImport(text) {
  if (typeof text !== 'string' || !text.trim()) return { ok: false, error: 'That file is empty.' };
  if (text.length > MAX_BYTES) return { ok: false, error: 'That file is too large to be a progress backup.' };
  let data; try { data = JSON.parse(text); } catch { return { ok: false, error: 'That file is not valid JSON, so it cannot be a progress backup.' }; }
  if (!data || data.app !== BACKUP_APP || typeof data.version !== 'number') return { ok: false, error: 'That does not look like an Astro Academy progress backup.' };
  if (data.version > BACKUP_VERSION) return { ok: false, error: 'That backup was made by a newer version of the app.' };
  const state = cleanState(data.state);
  if (!Object.keys(state).length) return { ok: false, error: 'That backup has no progress in it.' };
  const lessons = Object.values(state.tracks || {}).reduce((n, a) => n + (Array.isArray(a) ? a.length : 0), 0);
  return { ok: true, state, summary: { days: (state.completed || []).length, lessons, streak: state.streak || 0 } };
}
export const RESET_WORD = 'RESET';
export const resetConfirmed = typed => typeof typed === 'string' && typed.trim().toUpperCase() === RESET_WORD;
