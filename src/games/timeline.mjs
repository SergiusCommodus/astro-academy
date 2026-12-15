// Timeline sequencing: put events or process steps in the right order. Pure logic; sets come from content/timelines.json.
import { shuffle } from './rounds.mjs';
export const ROUND_SIZE = 5;
export function setProblems(set) {
  const p = [];
  if (!set.id || !set.title || !['dates', 'steps'].includes(set.kind)) p.push(`${set.id}: needs id, title and kind`);
  const items = set.items || [];
  if (items.length < 4) p.push(`${set.id}: needs at least 4 items`);
  const labels = items.map(i => i.label);
  if (new Set(labels).size !== labels.length || labels.some(l => !l)) p.push(`${set.id}: labels must be unique and non-empty`);
  if (set.kind === 'dates') {
    for (let i = 0; i < items.length; i++) {
      if (!Number.isInteger(items[i].year) || String(items[i].year) !== items[i].when) p.push(`${set.id}: item ${i + 1} needs a year matching "when"`);
      if (i && !(items[i].year > items[i - 1].year)) p.push(`${set.id}: years must strictly increase at item ${i + 1}`);
    }
  }
  return p;
}
// A round is a random run of up to `size` items from one set, shuffled so it never starts solved.
export function timelineRound(sets, rng = Math.random, size = ROUND_SIZE, exceptId = null) {
  const pool = sets.filter(s => s.items.length >= 4 && s.id !== exceptId);
  if (!pool.length) return null;
  const set = pool[Math.floor(rng() * pool.length)], n = Math.min(size, set.items.length);
  const start = Math.floor(rng() * (set.items.length - n + 1)), answer = set.items.slice(start, start + n);
  let items = shuffle(answer, rng), guard = 0;
  while (items.every((it, i) => it === answer[i]) && guard++ < 20) items = shuffle(answer, rng);
  if (items.every((it, i) => it === answer[i])) items = [...answer.slice(1), answer[0]];
  return { id: set.id, title: set.title, kind: set.kind, track: set.track, items, answer };
}
export const scoreTimeline = (round, order) => round.answer.reduce((n, it, i) => n + (order[i] && order[i].label === it.label ? 1 : 0), 0);
export const isSolved = (round, order) => scoreTimeline(round, order) === round.answer.length;
export const moveItem = (arr, from, to) => { if (to < 0 || to >= arr.length || from === to) return arr; const a = [...arr], [x] = a.splice(from, 1); a.splice(to, 0, x); return a; };
