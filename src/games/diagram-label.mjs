// Diagram label game: take a lesson's diagram spec, hide one label, ask which label belongs there.
import { shuffle } from './rounds.mjs';
export const LABEL_TYPES = ['flow', 'cycle', 'bars', 'timeline'];
export function diagramParts(spec) {
  if (!spec || typeof spec !== 'object') return [];
  if (spec.type === 'flow' || spec.type === 'cycle') return (spec.steps || []).map(String);
  if (spec.type === 'bars') return (spec.bars || []).map(b => String(b.label));
  if (spec.type === 'timeline') return (spec.events || []).map(e => String(e.what));
  return [];
}
export const labelableLessons = lessons => lessons.filter(l => LABEL_TYPES.includes(l.diagram?.type) && new Set(diagramParts(l.diagram)).size >= 3 && new Set(diagramParts(l.diagram)).size === diagramParts(l.diagram).length);
// Distractors come from OTHER diagrams (same track first), never from this one: parts of this diagram are visible
// on screen, so using them would let a player answer by elimination.
const norm = x => String(x).trim().toLowerCase();
function distractorPool(lesson, lessons, mine) {
  const others = lessons.filter(l => l.id !== lesson.id && LABEL_TYPES.includes(l.diagram?.type));
  const labels = ls => [...new Set(ls.flatMap(l => diagramParts(l.diagram)))].filter(x => !mine.has(norm(x)));
  const same = labels(others.filter(l => l._track && l._track === lesson._track));
  return same.length >= 2 ? same : labels(others);
}
export function diagramLabelRound(lessons, rng = Math.random) {
  const pool = labelableLessons(lessons);
  for (let tries = 0; tries < 12 && pool.length; tries++) {
    const lesson = pool[Math.floor(rng() * pool.length)], parts = diagramParts(lesson.diagram);
    const index = Math.floor(rng() * parts.length), target = parts[index];
    const mine = new Set(parts.map(norm)), fake = shuffle(distractorPool(lesson, lessons, mine), rng).slice(0, 2);
    if (fake.length < 2) continue;
    const options = shuffle([target, ...fake], rng);
    return { lessonId: lesson.id, lessonTitle: lesson.title, spec: lesson.diagram, index, options, answer: options.indexOf(target) };
  }
  return null;
}
