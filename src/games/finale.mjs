// Two games built from content the learner already has: Boss review (end-of-track finale) and Daily mixed bag.
// Pure logic, no DOM. Choice questions share one shape so one screen can play them all:
//   { kind: 'check'|'scenario'|'label', lessonId, lessonTitle, question?, prompt?, spec?, index?, options, answer }
import { shuffle, scenarioRound } from './rounds.mjs';
import { timelineRound } from './timeline.mjs';
import { diagramLabelRound, diagramParts } from './diagram-label.mjs';

export const BOSS_PASS = 0.6;
export const bossPassed = (score, total) => total > 0 && score / total >= BOSS_PASS;
const ORDERED = ['flow', 'timeline'];

export function checkQuestion(lesson, rng = Math.random) {
  const right = lesson.check.options[lesson.check.answer], options = shuffle(lesson.check.options, rng);
  return { kind: 'check', lessonId: lesson.id, lessonTitle: lesson.title, question: lesson.check.question, options, answer: options.indexOf(right) };
}
export function scenarioQuestion(lessons, rng = Math.random) {
  const r = scenarioRound(lessons, rng); if (!r) return null;
  return { kind: 'scenario', lessonId: r.lessonId, lessonTitle: lessons.find(l => l.id === r.lessonId)?.title || '', prompt: r.prompt, options: r.options, answer: r.answer };
}
export function labelQuestion(lessons, rng = Math.random) {
  const r = diagramLabelRound(lessons, rng); if (!r) return null;
  return { kind: 'label', lessonId: r.lessonId, lessonTitle: r.lessonTitle, spec: r.spec, index: r.index, options: r.options, answer: r.answer };
}

// An ordering set for a track: a hand-built timeline set of that track if there is one, else the steps of one of its flow or
// timeline diagrams (those are drawn in order, so the order is real content).
export function orderSetFor(track, sets, rng = Math.random) {
  const own = (sets || []).filter(s => s.track === track.id && s.items?.length >= 4);
  if (own.length) return own[Math.floor(rng() * own.length)];
  const pool = track.lessons.filter(l => ORDERED.includes(l.diagram?.type)).filter(l => { const p = diagramParts(l.diagram); return p.length >= 4 && new Set(p).size === p.length; });
  if (!pool.length) return null;
  const l = pool[Math.floor(rng() * pool.length)];
  const items = l.diagram.type === 'timeline' ? l.diagram.events.map(e => ({ label: String(e.what), when: e.when ? String(e.when) : '' })) : l.diagram.steps.map(s => ({ label: String(s) }));
  return { id: `${track.id}:${l.id}`, title: l.title, kind: 'steps', track: track.id, items };
}

// Boss: 1 ordering round, up to 3 diagram-label questions, up to 4 scenario questions; any stage the track cannot supply is
// topped up with extra scenario questions so every boss has the same weight (at least 8 points when the track has material).
export function bossPlan(track, sets, rng = Math.random) {
  const lessons = track.lessons.map(l => ({ ...l, _track: track.id }));
  const set = orderSetFor(track, sets, rng), order = set ? timelineRound([set], rng, 5) : null;
  const labels = []; const seen = new Set();
  for (let n = 0; n < 24 && labels.length < 3; n++) { const q = labelQuestion(lessons, rng); if (q && !seen.has(q.lessonId)) { seen.add(q.lessonId); labels.push(q); } }
  const scen = []; const used = new Set(seen);
  const want = 4 + (order ? 0 : 3) + (3 - labels.length);
  for (let n = 0; n < want * 6 && scen.length < want; n++) { const q = scenarioQuestion(lessons, rng); if (q && !used.has(q.lessonId)) { used.add(q.lessonId); scen.push(q); } }
  const total = (order ? order.answer.length : 0) + labels.length + scen.length;
  return { order, labels, scenarios: scen, total };
}

// Daily mixed bag: n questions from lessons already completed, rotating the mechanic so repeat visits stay varied.
const ROTATION = ['check', 'scenario', 'label', 'check', 'scenario', 'check', 'label', 'scenario'];
export const MIXED_MIN_LESSONS = 3;
export function mixedPlan(lessons, n = 8, rng = Math.random) {
  if (lessons.length < MIXED_MIN_LESSONS) return [];
  const out = [], used = new Set(); let fallback = shuffle(lessons, rng);
  for (let i = 0; out.length < n && i < n * 4; i++) {
    const kind = ROTATION[out.length % ROTATION.length];
    let q = null;
    if (kind === 'scenario') q = scenarioQuestion(lessons, rng);
    else if (kind === 'label') q = labelQuestion(lessons, rng);
    if (!q) { const l = fallback.find(x => !used.has(x.id)); if (l) q = checkQuestion(l, rng); else if (out.length) break; }
    if (!q || used.has(q.lessonId)) continue;
    used.add(q.lessonId); out.push(q);
  }
  return out;
}
