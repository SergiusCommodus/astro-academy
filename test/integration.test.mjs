// Integration tests: real content, real saved-state shape, several modules working together (no browser needed).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { recordMiss, recordExplainPass, recordReviewResult, dueCount, dueKeys, sessionKeys, queuedCount, splitKey, addDays, nextDue } from '../src/spaced.mjs';
import { checkQuestion } from '../src/games/finale.mjs';
import { completeLesson } from '../src/lessons.mjs';
import { evaluate, BADGES } from '../src/achievements.mjs';
import { exportProgress, parseImport } from '../src/backup.mjs';
import { tfRound, tfJudge, tfPoints, TF_MIN_LESSONS } from '../src/games/truefalse.mjs';
import { typedRound, judgeTyped, maskTerm, typedPoints, TYPED_ROUNDS } from '../src/games/typed.mjs';

const root = new URL('../', import.meta.url);
const json = p => JSON.parse(readFileSync(new URL(p, root), 'utf8'));
const idx = json('content/index.json');
const tracks = Object.fromEntries(idx.map(t => [t.id, json(`content/tracks/${t.id}/track.json`)]));
const glossary = json('content/glossary.json');
const words = readdirSync(new URL('content/days/', root)).filter(f => f.endsWith('.json')).sort().map(f => json(`content/days/${f}`).word);
const lessonOf = key => { const { trackId, lessonId } = splitKey(key); return tracks[trackId].lessons.find(l => l.id === lessonId); };
const seeded = () => { let s = 11; return () => (s = (s * 16807) % 2147483647) / 2147483647; };
const answerRight = q => q.answer; // a perfect learner picks the keyed option

// ---------- review queue ----------
test('review queue: a miss climbs the 1, 3, 7 day ladder on real lessons and graduates to mastered', () => {
  let s = {};
  const miss = [['space', 'light-year'], ['business', 'margins'], ['finance', 'apr'], ['us-history', 'marbury'], ['anatomy', 'biceps'], ['field-pt', 'pt-soap']];
  for (const [t, l] of miss) s = completeLesson(recordMiss(s, t, l, 'check', '2026-12-01'), t, l);
  assert.equal(queuedCount(s), 6);
  assert.equal(dueCount(s, '2026-12-01'), 0, 'nothing due the same day');
  assert.equal(dueCount(s, '2026-12-02'), 6);
  assert.equal(nextDue(s, '2026-12-01'), '2026-12-02');
  // day 2: all six answered right, so the next gap is 3 days
  let day = '2026-12-02';
  for (const k of sessionKeys(s, day)) { const q = checkQuestion(lessonOf(k), seeded()); assert.ok(q.options[answerRight(q)]); s = recordReviewResult(s, k, true, day); }
  assert.equal(dueCount(s, '2026-12-04'), 0); assert.equal(dueCount(s, '2026-12-05'), 6);
  // day 5: right again, next gap is 7 days; one slip resets that item to tomorrow
  day = '2026-12-05'; const [slip, ...rest] = dueKeys(s, day);
  s = recordReviewResult(s, slip, false, day); for (const k of rest) s = recordReviewResult(s, k, true, day);
  assert.equal(s.spaced[slip].stage, 0); assert.equal(s.spaced[slip].due, addDays(day, 1));
  assert.equal(dueCount(s, '2026-12-06'), 1, 'the slip is back tomorrow'); assert.equal(dueCount(s, '2026-12-11'), 1); assert.equal(dueCount(s, '2026-12-12'), 6);
  // day 12: the five finish the ladder and graduate; the slipped item restarts its climb
  day = '2026-12-12'; for (const k of dueKeys(s, day)) s = recordReviewResult(s, k, true, day);
  assert.equal(s.mastered, 5); assert.equal(queuedCount(s), 1); assert.equal(s.spaced[slip].stage, 1);
  assert.ok(evaluate(s).fresh.some(b => b.id === 'recall-5'), 'mastering five questions earns the badge');
});
test('review queue: session size is capped and oldest items come first', () => {
  let s = {}; for (let i = 0; i < 12; i++) s = recordMiss(s, 'space', `l${i}`, 'check', `2026-11-${String(10 + i).padStart(2, '0')}`);
  const keys = sessionKeys(s, '2026-12-31'); assert.equal(keys.length, 8); assert.equal(keys[0], 'space/l0');
});
test('review queue: explain-only items clear on a pass, check misses do not', () => {
  let s = recordMiss({}, 'space', 'sun', 'explain', '2026-12-01'); s = recordMiss(s, 'space', 'orbits', 'check', '2026-12-01');
  s = recordExplainPass(recordExplainPass(s, 'space', 'sun'), 'space', 'orbits');
  assert.deepEqual(Object.keys(s.spaced), ['space/orbits']);
});
test('review queue survives export, import and a corrupt file', () => {
  let s = recordMiss({ completed: ['2026-12-01'], streak: 1 }, 'space', 'light-year', 'check', '2026-12-01'); s = { ...s, mastered: 2 };
  const back = parseImport(exportProgress(s));
  assert.equal(back.ok, true); assert.deepEqual(back.state.spaced, s.spaced); assert.equal(back.state.mastered, 2);
  assert.equal(parseImport(exportProgress(s).slice(0, 40)).ok, false);
});
test('review queue: every lesson in every track can be turned into a question', () => {
  for (const t of Object.values(tracks)) for (const l of t.lessons) { const q = checkQuestion(l, seeded()); assert.equal(q.options.length, l.check.options.length); assert.equal(q.options[q.answer], l.check.options[l.check.answer]); }
});

// ---------- true or false ----------
test('true or false: a perfect player scores the maximum combo run, a contrary player scores nothing', () => {
  const lessons = Object.values(tracks).flatMap(t => t.lessons.map(l => ({ ...l, _track: t.id })));
  const round = tfRound(lessons, 40, seeded()); assert.equal(round.length, 40);
  let score = 0, streak = 0; for (const q of round) if (tfJudge(q, q.truth)) { score += tfPoints(streak); streak++; }
  assert.equal(streak, 40); assert.ok(score > 40 * 10);
  assert.ok(round.every(q => !tfJudge(q, !q.truth)));
  assert.ok(round.every(q => q.truth ? q.proposed === q.correct : q.proposed !== q.correct));
});
test('true or false: needs a handful of lessons, and works per track', () => {
  assert.deepEqual(tfRound([], 10), []);
  for (const t of Object.values(tracks)) { const r = tfRound(t.lessons, 40, seeded()); assert.ok(r.length >= TF_MIN_LESSONS, t.id); }
});

// ---------- typed answers ----------
test('typed answers: the prompt never contains the answer, for every glossary term and daily word', () => {
  const pool = [...glossary.map(e => ({ term: e.term, def: e.def })), ...words.map(w => ({ term: w.term, def: w.definition }))];
  const leaks = pool.filter(e => { const p = maskTerm(e.def, e.term).toLowerCase(); const bare = e.term.replace(/\s*\([^)]*\)/g, '').trim().toLowerCase(); return bare.length > 3 && p.includes(bare); });
  assert.deepEqual(leaks.map(e => e.term), []);
});
test('typed answers: a perfect typist gets full marks, hints cost a point, wrong or skipped is zero', () => {
  const pool = [...glossary.map(e => ({ term: e.term, def: e.def, source: 'g' })), ...words.map(w => ({ term: w.term, def: w.definition, source: 'w' }))];
  const round = typedRound(pool, TYPED_ROUNDS, seeded());
  assert.equal(round.length, TYPED_ROUNDS); assert.equal(new Set(round.map(q => q.term.toLowerCase())).size, TYPED_ROUNDS);
  assert.equal(round.reduce((n, q) => n + typedPoints(judgeTyped(q.term, q.term), false), 0), TYPED_ROUNDS * 2);
  assert.equal(round.reduce((n, q) => n + typedPoints(judgeTyped(q.term, q.term), true), 0), TYPED_ROUNDS);
  assert.equal(round.reduce((n, q) => n + typedPoints(judgeTyped('no idea', q.term), false), 0), 0);
});
test('typed answers: acronyms and brackets from the real glossary are accepted', () => {
  assert.equal(judgeTyped('cac', 'Customer acquisition cost (CAC)'), 'exact');
  assert.equal(judgeTyped('roth ira', 'Roth IRA'), 'exact');
  assert.equal(judgeTyped('401k', '401(k)'), 'exact');
});

// ---------- achievements for the new games ----------
test('new game badges unlock at their thresholds and never repeat', () => {
  assert.ok(BADGES.some(b => b.id === 'quick-judge') && BADGES.some(b => b.id === 'typist'));
  assert.equal(evaluate({ tfBest: 149, typedBest: 11 }).fresh.length, 0);
  const r = evaluate({ tfBest: 150, typedBest: 12 }); assert.deepEqual(r.fresh.map(b => b.id).sort(), ['quick-judge', 'typist']);
  assert.equal(evaluate(r.state).fresh.length, 0);
});
