// Content-tied game logic (pure). Three round builders that practice the actual lesson material.
export const shuffle = (arr, rng = Math.random) => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = (arr, n, rng) => shuffle(arr, rng).slice(0, n);

// Word match: pairs of { term, definition } -> a board of n pairs, shuffled definitions.
export function wordMatchRound(words, n = 4, rng = Math.random) {
  const chosen = pick(words, Math.min(n, words.length), rng);
  return { terms: chosen.map(w => w.term), defs: shuffle(chosen.map(w => w.definition), rng), answer: Object.fromEntries(chosen.map(w => [w.term, w.definition])) };
}
export const wordMatchCorrect = (round, term, def) => round.answer[term] === def;

// Scenario pick: show a lesson's worked example, ask which concept it illustrates.
// lessons need { id, title, example }. Returns { prompt, options:[titles], answer:index, lessonId } or null.
export function scenarioRound(lessons, rng = Math.random) {
  const pool = lessons.filter(l => l.example && l.title);
  if (pool.length < 3) return null;
  const [target, ...others] = shuffle(pool, rng);
  const options = shuffle([target, ...others.slice(0, 2)], rng);
  const escRe = t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const prompt = target.example.replace(new RegExp(escRe(target.title), 'gi'), '___'); // never give the answer away
  return { prompt, options: options.map(o => o.title), answer: options.indexOf(target), lessonId: target.id };
}

// Label the diagram: regions [{ id, label, view }]. Ask to identify the highlighted region among 3 labels.
export function labelRound(regions, rng = Math.random) {
  if (regions.length < 3) return null;
  const [target] = shuffle(regions, rng);
  const sameView = regions.filter(r => r.view === target.view && r.id !== target.id);
  const others = shuffle(sameView.length >= 2 ? sameView : regions.filter(r => r.id !== target.id), rng);
  const options = shuffle([target, ...others.slice(0, 2)], rng);
  return { regionId: target.id, view: target.view, options: options.map(o => o.label), answer: options.indexOf(target) };
}
export const roundsOf = (n, make) => Array.from({ length: n }, () => make());
