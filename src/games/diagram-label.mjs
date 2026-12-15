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
export function diagramLabelRound(lessons, rng = Math.random) {
  const pool = labelableLessons(lessons);
  if (!pool.length) return null;
  const lesson = pool[Math.floor(rng() * pool.length)], parts = diagramParts(lesson.diagram);
  const index = Math.floor(rng() * parts.length), target = parts[index];
  const others = shuffle(parts.filter((_, i) => i !== index), rng).slice(0, 2);
  const options = shuffle([target, ...others], rng);
  return { lessonId: lesson.id, lessonTitle: lesson.title, spec: lesson.diagram, index, options, answer: options.indexOf(target) };
}
