import { readdirSync, readFileSync } from 'node:fs';
const dir = new URL('../content/days/', import.meta.url);
const files = readdirSync(dir).filter(f => f.endsWith('.json')).sort();
let bad = 0;
const need = (c, ok, msg, f) => { if (!ok) { console.error(`${f}: ${msg}`); bad++; } };
const str = v => typeof v === 'string' && v.trim().length > 0;
const check = (c, f, p) => need(c, c && str(c.question) && Array.isArray(c.options) && c.options.length >= 3 && Number.isInteger(c.answer) && c.answer >= 0 && c.answer < c.options.length, `${p}.check invalid`, f);
files.forEach((f, i) => {
  const d = JSON.parse(readFileSync(new URL(f, dir), 'utf8'));
  need(d, d.day === i + 1, `day should be ${i + 1}`, f);
  need(d, str(d.theme), 'theme missing', f);
  need(d, d.word && ['term','pos','definition','example'].every(k => str(d.word[k])), 'word invalid', f);
  need(d, d.drill && str(d.drill.title) && str(d.drill.instructions) && d.drill.seconds > 0, 'drill invalid', f);
  need(d, d.concept && ['math','science','finance','stock'].includes(d.concept.subject) && str(d.concept.title) && str(d.concept.explanation), 'concept invalid', f);
  check(d.concept?.check, f, 'concept');
  need(d, d.business && ['business','ai'].includes(d.business.kind) && str(d.business.title) && str(d.business.explanation), 'business invalid', f);
  check(d.business?.check, f, 'business');
  need(d, d.combined && str(d.combined.title) && str(d.combined.instructions), 'combined invalid', f);
});
if (bad) process.exit(1);
console.log(`${files.length} day(s) valid`);

// Tracks
import { readdirSync as rd, readFileSync as rf, existsSync } from 'node:fs';
const tdir = new URL('../content/tracks/', import.meta.url);
let tbad = 0;
for (const d of rd(tdir, { withFileTypes: true }).filter(e => e.isDirectory())) {
  const f = new URL(`${d.name}/track.json`, tdir);
  if (!existsSync(f)) continue;
  const t = JSON.parse(rf(f, 'utf8'));
  const ok = str(t.id) && t.id === d.name && str(t.title) && ['knowledge', 'field', 'aura'].includes(t.segment) && Array.isArray(t.lessons) && t.lessons.length > 0 &&
    t.lessons.every(l => str(l.id) && str(l.title) && str(l.body) && l.check && str(l.check.question) && l.check.options?.length >= 3 && Number.isInteger(l.check.answer) && l.check.answer < l.check.options.length);
  if (!ok) { console.error(`track ${d.name} invalid`); tbad++; }
}
if (tbad) process.exit(1);
console.log('tracks valid');

// Phase 7 guards: unique lesson ids per track, and the 12 main tracks meet the depth target.
let dbad = 0;
for (const d of rd(tdir, { withFileTypes: true }).filter(e => e.isDirectory())) {
  const t = JSON.parse(rf(new URL(`${d.name}/track.json`, tdir), 'utf8'));
  const ids = t.lessons.map(l => l.id);
  if (new Set(ids).size !== ids.length) { console.error(`track ${d.name} has duplicate lesson ids`); dbad++; }
  const min = t.segment === 'aura' ? 20 : 35;
  if (t.lessons.length < min) { console.error(`track ${d.name} has only ${t.lessons.length} lessons (target ${min}+)`); dbad++; }
}
if (dbad) process.exit(1);
console.log('track depth ok');

// Daily words must be unique across days.
const words = files.map(f => JSON.parse(readFileSync(new URL(f, dir), 'utf8')).word.term.toLowerCase());
const dupes = words.filter((w, i) => words.indexOf(w) !== i);
if (dupes.length) { console.error(`duplicate daily words: ${dupes.join(', ')}`); process.exit(1); }
console.log('daily words unique');

// Phase 9: every lesson must teach before it tests (worked example, why it matters, explain-it-back prompt).
let tbad2 = 0;
for (const d of rd(tdir, { withFileTypes: true }).filter(e => e.isDirectory())) {
  const t = JSON.parse(rf(new URL(`${d.name}/track.json`, tdir), 'utf8'));
  for (const l of t.lessons) {
    if (!(str(l.why) && str(l.example) && str(l.explain))) { console.error(`${d.name}/${l.id}: missing why/example/explain`); tbad2++; }
    else if (l.example.trim().length < 60) { console.error(`${d.name}/${l.id}: example too short to be a worked example`); tbad2++; }
  }
}
if (tbad2) process.exit(1);
console.log('lessons teach before they test');

// Diagram specs (optional per lesson) must be well formed so the UI can always render them.
let gbad = 0;
for (const d of rd(tdir, { withFileTypes: true }).filter(e => e.isDirectory())) {
  const t = JSON.parse(rf(new URL(`${d.name}/track.json`, tdir), 'utf8'));
  for (const l of t.lessons) {
    const g = l.diagram; if (g === undefined) continue;
    const arr = (a, lo, hi) => Array.isArray(a) && a.length >= lo && a.length <= hi && a.every(x => typeof x === 'string' ? x.trim() : true);
    const ok = g && ((g.type === 'flow' && arr(g.steps, 2, 5) && g.steps.every(str)) || (g.type === 'cycle' && arr(g.steps, 3, 6) && g.steps.every(str)) ||
      (g.type === 'timeline' && arr(g.events, 3, 6) && g.events.every(e => str(e.when) && str(e.what))) ||
      (g.type === 'beforeAfter' && str(g.before) && str(g.after)) ||
      (g.type === 'bars' && arr(g.bars, 2, 5) && g.bars.every(b => str(b.label) && typeof b.value === 'number')));
    if (!ok) { console.error(`${d.name}/${l.id}: invalid diagram spec`); gbad++; }
  }
}
if (gbad) process.exit(1);
console.log('diagram specs ok');

// Phase 10: Daily Core must be at least 30 days, with no repeated drills.
if (files.length < 90) { console.error(`only ${files.length} daily days (target 90)`); process.exit(1); }
const drills = files.map(f => JSON.parse(readFileSync(new URL(f, dir), 'utf8')).drill.instructions.trim().toLowerCase());
const dd = drills.filter((x, i) => drills.indexOf(x) !== i);
if (dd.length) { console.error(`repeated drill instructions: ${dd.length}`); process.exit(1); }
const dt = files.map(f => JSON.parse(readFileSync(new URL(f, dir), 'utf8')).drill.title.trim().toLowerCase());
const dtd = dt.filter((x, i) => dt.indexOf(x) !== i);
if (dtd.length) { console.error(`repeated drill titles (all 90 days must be unique): ${[...new Set(dtd)].join(', ')}`); process.exit(1); }
console.log('90+ days, drills unique');

// Concept and business topics must not repeat across daily days.
const topics = files.flatMap(f => { const d = JSON.parse(readFileSync(new URL(f, dir), 'utf8')); return [d.concept.title.toLowerCase(), d.business.title.toLowerCase()]; });
const tdupes = topics.filter((x, i) => topics.indexOf(x) !== i);
if (tdupes.length) { console.error(`repeated daily topics: ${[...new Set(tdupes)].join(', ')}`); process.exit(1); }
console.log('daily topics unique');

// Phase 11: every lesson carries a valid explain-it-back rubric, and no em or en dashes anywhere in lessons or days.
import { rubricProblems } from '../src/explain.mjs';
let rbad = 0;
const dash = /[\u2013\u2014]/;
for (const d of rd(tdir, { withFileTypes: true }).filter(e => e.isDirectory())) {
  const t = JSON.parse(rf(new URL(`${d.name}/track.json`, tdir), 'utf8'));
  for (const l of t.lessons) {
    const probs = rubricProblems(l.rubric, `${l.title} ${l.body} ${l.example || ''}`);
    if (probs.length) { console.error(`${d.name}/${l.id}: rubric ${probs[0]}`); rbad++; }
    if (dash.test(JSON.stringify(l))) { console.error(`${d.name}/${l.id}: has an em or en dash`); rbad++; }
  }
}
for (const f of files) if (dash.test(readFileSync(new URL(f, dir), 'utf8'))) { console.error(`${f}: has an em or en dash`); rbad++; }
if (rbad) process.exit(1);
console.log('rubrics valid, no dashes');

// Phase 14: length-bias guard. The right option must not be meaningfully longer than every wrong option, and across
// a track it may be the single longest option in at most half of the questions.
import { trackLengthReport, MAX_LONGEST_SHARE } from '../src/lengthbias.mjs';
let lbad = 0;
for (const d of rd(tdir, { withFileTypes: true }).filter(e => e.isDirectory())) {
  const t = JSON.parse(rf(new URL(`${d.name}/track.json`, tdir), 'utf8'));
  const r = trackLengthReport(t.lessons);
  if (r.biased.length) { console.error(`${d.name}: right answer is much longer than every distractor in ${r.biased.length} question(s): ${r.biased.slice(0, 8).join(', ')}${r.biased.length > 8 ? ', ...' : ''}`); lbad++; }
  if (r.overShare) { console.error(`${d.name}: right answer is the longest option in ${Math.round(r.share * 100)}% of questions (max ${MAX_LONGEST_SHARE * 100}%)`); lbad++; }
}
if (lbad) process.exit(1);
console.log('check questions: no length bias');

// Phase 15: optional "Did you know" facts on daily concepts/businesses must be short plain sentences with no dashes.
for (const f of files) {
  const d = JSON.parse(rf(new URL(f, dir), 'utf8'));
  for (const k of ['concept', 'business']) {
    const v = d[k]?.fact;
    if (v === undefined) continue;
    if (typeof v !== 'string' || v.length < 40 || v.length > 220 || /[\u2013\u2014]/.test(v)) { console.error(`${f}: ${k}.fact must be 40 to 220 characters, no em or en dashes`); process.exit(1); }
  }
}
console.log('daily facts ok');
