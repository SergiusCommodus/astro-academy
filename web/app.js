import { recordCompletion, currentStreak, scoreQuiz, load, save } from '../src/progress.mjs';
import { completeLesson, trackProgress, nextLesson } from '../src/lessons.mjs';
import { gradeExplanation } from '../src/explain.mjs';
import { reviewStatus, buildReview, scoreReview, passedReview, recordReview } from '../src/review.mjs';
import { certificateSvg, canIssueCertificate } from '../src/certificate.mjs';
import { checkCode } from '../src/aura.mjs';
import { GAMES } from './game.js';
import { icon } from './icons.js';
import { diagramFor } from './diagrams.js';
import { playWordMatch, playScenario, playLabel } from './games2.js';

const app = document.getElementById('app');
const STEPS = ['word', 'drill', 'concept', 'business', 'game', 'combined'];
const STEP_LABEL = { word: 'Word of the day', drill: 'Speaking drill', concept: 'Concept', business: 'Business and AI', game: 'Brain game', combined: 'Challenge' };
const NUM_DAYS = 90;
const TRACK_IDS = ['space', 'us-history', 'business', 'anatomy', 'finance', 'field-pt', 'field-dentistry', 'field-medicine', 'field-accounting', 'field-business-ops', 'field-gov-defense', 'field-general-office'];
const AURA_IDS = ['aura-styling', 'aura-fitness', 'aura-presence'];
const NAV = [['home', 'Home', 'home'], ['daily', 'Daily', 'daily'], ['tracks', 'Tracks', 'tracks'], ['games', 'Games', 'game'], ['aura', 'Aura', 'aura']];
const NAV_OF = { track: 'tracks', game: 'games' };

let state = load(localStorage);
let token = 0; // bumps on every navigation so a slow fetch can never paint over a newer screen
const next = () => Math.min((state.completed || []).length + 1, NUM_DAYS);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const setState = patch => { state = { ...state, ...patch }; save(localStorage, state); };
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const safe = fn => { try { fn(); } catch { /* animation is optional, never block the app */ } };

async function getJson(path) {
  const r = await fetch(path, { cache: "no-cache" }); // revalidate so content edits show up
  if (!r.ok) throw new Error(`${path}: ${r.status}`);
  return r.json();
}
const getTrack = id => getJson(`../content/tracks/${id}/track.json`);

// ---- chrome: streak chip and nav
let lastStreak = null;
function refreshStreak() {
  const el = document.getElementById('streak'), n = currentStreak(state);
  el.hidden = false;
  el.innerHTML = `${icon('flame', 'sm')}<span class="num">${n}</span> day streak`;
  if (lastStreak !== null && n > lastStreak) safe(() => { el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); animateCount(el.querySelector('.num'), lastStreak, n); });
  lastStreak = n;
}
function animateCount(el, from, to) {
  if (reduced()) return;
  const t0 = performance.now();
  const tick = t => { const k = Math.min(1, (t - t0) / 500); el.textContent = Math.round(from + (to - from) * k); if (k < 1) requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
}
function drawNav(view) {
  const cur = NAV_OF[view] || view;
  document.getElementById('tabs').innerHTML = NAV.map(([id, label, ic]) =>
    `<button data-go="${id}" ${id === cur ? 'aria-current="page"' : ''}>${icon(ic)}<span>${label}</span></button>`).join('');
  document.querySelectorAll('#tabs [data-go]').forEach(b => b.onclick = () => go(b.dataset.go));
}
const wire = () => app.querySelectorAll('[data-go]').forEach(b => b.onclick = () => go(b.dataset.go, b.dataset.arg));

// ---- render helpers: loading, empty, error states
const show = html => { app.innerHTML = `<div class="view">${html}</div>`; wire(); window.scrollTo(0, 0); };
const loading = () => { app.innerHTML = '<div class="card skeleton" role="status" aria-label="Loading"><i></i><i></i><i></i><i></i></div>'; };
const errorState = (retry, what = 'this screen') => {
  show(`<div class="card state err" role="alert">${icon('alert')}<h2>Something went wrong</h2><p class="muted">We could not load ${esc(what)}. Check your connection and try again. Your progress is safe on this device.</p><button id="retry">${icon('refresh', 'sm')} Try again</button></div>`);
  document.getElementById('retry').onclick = retry;
};
const empty = (title, msg) => `<div class="card state">${icon('inbox')}<h2>${esc(title)}</h2><p class="muted">${esc(msg)}</p></div>`;

async function go(view, arg) {
  const my = ++token;
  refreshStreak(); drawNav(view);
  const retry = () => go(view, arg);
  try {
    if (view === 'home') return home();
    if (view === 'game') return playGame(arg || 'memory', () => go('games'));
    loading();
    let html;
    if (view === 'daily') return await daily(my);
    if (view === 'tracks') html = await tracks();
    else if (view === 'track') return await trackView(arg, my);
    else if (view === 'games') html = gamesHub();
    else if (view === 'aura') return await aura(my);
    if (my === token && html !== undefined) { show(html); afterShow(view); }
  } catch (e) { if (my === token) errorState(retry); }
}
const afterShow = view => {
  if (view === 'tracks') app.querySelectorAll('[data-t]').forEach(b => b.onclick = () => go('track', b.dataset.t));
  if (view === 'games') { app.querySelectorAll('[data-g]').forEach(b => b.onclick = () => go('game', b.dataset.g)); const sg = document.getElementById('scen-go'); if (sg) sg.onclick = () => go('game', 'scenario:' + document.getElementById('scen-track').value); }
};

// ---- screens
function home() {
  const mode = state.mode, n = currentStreak(state), done = (state.completed || []).length;
  show(`<div class="card hero"><div class="step">Welcome back</div><h2>How do you want to learn?</h2><p class="muted">Your call, you can switch any time.</p>
    <button class="opt ${mode === 'habit' ? 'good' : ''}" data-mode="habit">${icon('daily', 'sm')} Daily habit<span class="meta">One short session a day, with a streak.</span></button>
    <button class="opt ${mode === 'deep' ? 'good' : ''}" data-mode="deep">${icon('tracks', 'sm')} Dive in<span class="meta">Browse tracks and go deep.</span></button></div>
    <div class="card"><div class="step">Your progress</div><div class="stats"><span>Streak <b>${n}</b></span><span>Sessions <b>${done}</b></span><span>Best game <b>${state.gameBest || 0}</b></span></div></div>`);
  app.querySelectorAll('[data-mode]').forEach(b => b.onclick = () => { setState({ mode: b.dataset.mode }); go(b.dataset.mode === 'habit' ? 'daily' : 'tracks'); });
}

async function daily(my) {
  const n = next();
  const day = await getJson(`../content/days/day${String(n).padStart(2, '0')}.json`);
  if (my !== token) return;
  run(day, 0, []);
}

const trackCard = (t, p, extra = '') => `<button class="opt ${extra}" data-t="${t.id}"><strong>${esc(t.title)}</strong> <span class="muted">${p.done}/${p.total}${p.complete ? ' · complete' : ''}</span><span class="meta">${esc(t.description)}</span><div class="bar mini" aria-hidden="true"><i style="width:${p.total ? (p.done / p.total) * 100 : 0}%"></i></div></button>`;

async function tracks() {
  const ts = await Promise.all(TRACK_IDS.map(getTrack));
  if (!ts.length) return empty('No tracks yet', 'New tracks are on the way.');
  const group = seg => ts.filter(t => t.segment === seg).map(t => trackCard(t, trackProgress(state, t))).join('');
  return `<div class="step">Knowledge tracks</div>${group('knowledge')}<div class="step">Field tracks ${icon('award', 'sm')} certificate at the end</div>${group('field')}`;
}

const SCEN_TRACKS = TRACK_IDS;
function gamesHub() {
  const best = k => state[k] || 0;
  return `<div class="card hero"><div class="step">Brain training</div><h2>Memory and focus</h2><p class="muted">Quick rounds you can play any time.</p>
    <button class="opt" data-g="memory"><strong>Sequence memory</strong><span class="meta">Watch the tiles light up, then repeat the order. Best: ${best('gameBest')}</span></button>
    <button class="opt" data-g="focus"><strong>Focus tap</strong><span class="meta">Tap cyan, ignore amber. Trains attention and self control. Best: ${best('focusBest')}</span></button></div>
    <div class="card"><div class="step">Practice what you learn</div>
    <button class="opt" data-g="words"><strong>Word match</strong><span class="meta">Match the vocabulary words from your daily sessions to their meanings. Best: ${best('wordBest')}</span></button>
    <button class="opt" data-g="label"><strong>Label the body</strong><span class="meta">Identify the highlighted muscle on a body diagram (anatomy track). Best: ${best('labelBest')}</span></button>
    <div class="opt" style="cursor:default"><strong>Scenario pick</strong><span class="meta">Read a real situation and pick the idea it shows. Best: ${best('scenarioBest')}</span>
    <div class="row" style="margin-top:8px"><select id="scen-track" aria-label="Track for scenario pick">${SCEN_TRACKS.map(id => `<option value="${id}">${esc(id.replace(/^field-/, 'field: ').replace(/-/g, ' '))}</option>`).join('')}</select><button id="scen-go">Play</button></div></div></div>`;
}
const BEST_KEY = { memory: 'gameBest', focus: 'focusBest', words: 'wordBest', label: 'labelBest', scenario: 'scenarioBest' };
let wordCache = null;
async function wordsUpTo(n) {
  wordCache = wordCache || {};
  const out = [];
  for (let d = Math.max(1, n - 11); d <= n; d++) { // the most recent 12 words keep rounds relevant and fetches few
    wordCache[d] = wordCache[d] || (await getJson(`../content/days/day${String(d).padStart(2, '0')}.json`)).word; out.push(wordCache[d]); }
  return out;
}
async function playGame(name, onDone) {
  const my = token, [kind, arg] = name.split(':'), finish = sc => { const k = BEST_KEY[kind] || 'gameBest'; setState({ [k]: Math.max(state[k] || 0, sc) }); onDone(); };
  app.innerHTML = '';
  try {
    if (kind === 'words') { const w = await wordsUpTo(next()); if (my === token) playWordMatch(app, w, finish); return; }
    if (kind === 'label') return playLabel(app, finish);
    if (kind === 'scenario') { const t = await getTrack(arg || 'space'); if (my === token) playScenario(app, t.lessons, finish); return; }
    (GAMES[kind] || GAMES.memory)(app, finish);
  } catch { if (my === token) errorState(() => go('game', name), 'this game'); }
}

// Quiz feedback shared by lessons and daily steps: animated state on buttons plus a feedback line.
function answer(container, q, picked, onContinue, last) {
  const right = picked === q.answer;
  container.querySelectorAll('.opt').forEach(x => { x.disabled = true; if (+x.dataset.k === q.answer) x.classList.add('good'); });
  if (!right) container.querySelector(`.opt[data-k="${picked}"]`).classList.add('bad');
  const fb = document.createElement('div');
  fb.className = `feedback ${right ? 'ok' : 'no'}`; fb.setAttribute('role', 'status');
  fb.innerHTML = `<strong>${right ? 'Correct!' : 'Not quite.'}</strong> ${right ? '' : `The answer is: ${esc(q.options[q.answer])}.`}<div><button id="cont">${last || 'Continue'} ${icon('arrow', 'sm')}</button></div>`;
  container.appendChild(fb);
  fb.querySelector('#cont').onclick = onContinue; fb.querySelector('#cont').focus({ preventScroll: true });
}

async function trackView(id, my, celebrate) {
  const t = await getTrack(id);
  if (my !== token) return;
  const l = nextLesson(state, t), p = trackProgress(state, t);
  const due = reviewStatus(state, t).find(r => r.unlocked && r.best === null && !skippedReviews.has(`${t.id}:${r.index}`));
  if (due) return offerReview(t, due);
  if (!l) {
    const cert = canIssueCertificate(t, p);
    show(`<div class="card hero"><div class="badge">${icon('check', 'sm')} Complete</div><h2>${esc(t.title)}</h2>${cert ? '<p>Enter your name for your completion certificate (not an accredited credential).</p><div class="row"><input id="nm" placeholder="Your name" aria-label="Your name" autocomplete="name"><button id="mk">Make certificate</button></div><div id="cert"></div>' : '<p class="muted">All lessons done. Nice work.</p>'}${reviewList(t)}<button class="ghost" data-go="tracks">Back to tracks</button></div>`);
    if (celebrate) safe(() => confetti());
    wireReviews(t);
    if (cert) document.getElementById('mk').onclick = () => {
      const name = document.getElementById('nm').value.trim();
      if (!name) { document.getElementById('nm').focus(); return; }
      document.getElementById('cert').innerHTML = `<div class="cert-wrap reveal">${certificateSvg({ name, trackTitle: t.title, date: new Date().toISOString().slice(0, 10) })}</div><button id="pr">${icon('print', 'sm')} Print</button>`;
      document.getElementById('pr').onclick = () => print();
      safe(() => confetti());
    };
    return;
  }
  learnScreen(t, l, p);
}

// Phase 9: every lesson is taught first (explanation, diagram, worked example, why it matters), then checked.
const noteKey = (t, l) => `${t.id}/${l.id}`;
function stepper(n) { return `<div class="stepper" aria-hidden="true"><span class="on"></span><span class="${n > 1 ? 'on' : ''}"></span></div>`; }
function learnScreen(t, l, p) {
  const notes = state.notes || {}, dg = safeStr(() => diagramFor(t.id, l.id, l));
  show(`<div class="bar" aria-hidden="true"><i style="width:${(p.done / p.total) * 100}%"></i></div>
    <div class="card">${stepper(1)}<div class="step">Step 1 of 2 · Learn · ${esc(t.title)} · lesson ${p.done + 1} of ${p.total}</div><h2>${esc(l.title)}</h2><p>${esc(l.body)}</p>${dg}
    ${l.example ? `<div class="learn-block ex"><div class="step">Worked example</div>${esc(l.example)}</div>` : ''}
    ${l.why ? `<div class="learn-block why"><div class="step">Why it matters</div>${esc(l.why)}</div>` : ''}
    ${t.disclaimer ? `<p class="muted"><em>${esc(t.disclaimer)}</em></p>` : ''}
    ${l.explain ? `<div class="learn-block"><div class="step">Explain it back</div><label for="ex" class="muted" style="display:block">${esc(l.explain)} (optional, saved on this device)</label><textarea id="ex" rows="3">${esc(notes[noteKey(t, l)] || '')}</textarea>${l.rubric ? `<button class="ghost" id="grade" type="button">Grade my answer</button><div id="graded" role="status" aria-live="polite">${gradedHtml(state.explain?.[noteKey(t, l)])}</div>` : ''}</div>` : ''}
    <button id="tocheck">Check my understanding ${icon('arrow', 'sm')}</button>
    <button class="ghost" id="practice">${icon('game', 'sm')} Practice with a game</button>${reviewList(t)}</div>`);
  wireReviews(t);
  const ta = document.getElementById('ex');
  const saveNote = () => { if (ta) setState({ notes: { ...(state.notes || {}), [noteKey(t, l)]: ta.value } }); };
  const gb = document.getElementById('grade');
  if (gb) gb.onclick = () => {
    const r = gradeExplanation(ta.value, l.rubric, { source: `${l.body} ${l.example || ''}` });
    saveNote(); if (r.graded) setState({ explain: { ...(state.explain || {}), [noteKey(t, l)]: { passed: r.passed, score: r.score, total: r.total } } });
    document.getElementById('graded').innerHTML = gradedHtml(r.graded ? { passed: r.passed, score: r.score, total: r.total } : null, r);
  };
  document.getElementById('tocheck').onclick = () => { saveNote(); checkScreen(t, l, p); };
  document.getElementById('practice').onclick = () => { saveNote(); go('game', t.id === 'anatomy' ? 'label' : `scenario:${t.id}`); };
}
function gradedHtml(saved, r) {
  if (r) {
    const list = (arr, cls) => arr.length ? `<ul class="${cls}">${arr.map(x => `<li>${esc(x.point)}</li>`).join('')}</ul>` : '';
    return `<div class="feedback ${r.passed ? 'ok' : 'no'}"><strong>${r.passed ? 'Nice explanation.' : 'Not there yet.'}</strong> ${esc(r.message || '')}${r.covered?.length ? '<div class="muted">You covered:</div>' + list(r.covered, 'cov') : ''}${r.missed?.length ? '<div class="muted">Try to include:</div>' + list(r.missed, 'mis') : ''}</div>`;
  }
  return saved ? `<p class="muted">Last graded: ${saved.score} of ${saved.total} ideas${saved.passed ? ', passed' : ''}.</p>` : '';
}
// Mixed review: a quiz per 10-lesson span, built from that span's own check questions.
const skippedReviews = new Set();
function reviewList(t) {
  const rs = reviewStatus(state, t).filter(r => r.unlocked);
  if (!rs.length) return '';
  return `<div class="learn-block"><div class="step">Mixed review</div>${rs.map(r => `<div class="row" style="align-items:center;justify-content:space-between"><span>Lessons ${r.from} to ${r.to}${r.best !== null ? ` · best ${r.best}/${r.total}` : ''}</span><button class="ghost" data-review="${r.index}">${r.best === null ? 'Take review' : 'Retake'}</button></div>`).join('')}</div>`;
}
function wireReviews(t) {
  app.querySelectorAll('[data-review]').forEach(b => b.onclick = () => { const span = reviewStatus(state, t)[+b.dataset.review]; reviewScreen(t, span); });
}
function offerReview(t, span) {
  show(`<div class="card hero"><div class="badge">${icon('check', 'sm')} Review time</div><h2>Mixed review: lessons ${span.from} to ${span.to}</h2><p>${span.lessons.length} questions from the lessons you just finished in ${esc(t.title)}. It is quick and it locks the ideas in.</p><button id="rv">Start the review</button><button class="ghost" id="rvn">Not now</button></div>`);
  document.getElementById('rv').onclick = () => reviewScreen(t, span);
  document.getElementById('rvn').onclick = () => { skippedReviews.add(`${t.id}:${span.index}`); const my = ++token; trackView(t.id, my).catch(() => errorState(() => go('track', t.id))); };
}
function reviewScreen(t, span) {
  const qs = buildReview(span), picks = [];
  const ask = i => {
    if (i >= qs.length) return reviewResult(t, span, qs, picks);
    const q = qs[i];
    show(`<div class="bar" aria-hidden="true"><i style="width:${(i / qs.length) * 100}%"></i></div><div class="card"><div class="step">Review · ${esc(t.title)} · question ${i + 1} of ${qs.length}</div><p><strong>${esc(q.question)}</strong></p><div id="opts">${q.options.map((o, k) => `<button class="opt" data-k="${k}">${esc(o)}</button>`).join('')}</div></div>`);
    const box = app.querySelector('.card');
    box.querySelectorAll('.opt').forEach(b => b.onclick = () => { picks[i] = +b.dataset.k; answer(box, q, picks[i], () => ask(i + 1), i + 1 === qs.length ? 'See my score' : 'Next question'); });
  };
  ask(0);
}
function reviewResult(t, span, qs, picks) {
  const score = scoreReview(qs, picks), total = qs.length, ok = passedReview(score, total);
  setState(recordReview(state, t.id, span.index, score, total));
  const missed = qs.filter((q, i) => picks[i] !== q.answer).map(q => q.lessonTitle);
  show(`<div class="card hero"><div class="badge">${icon('check', 'sm')} ${ok ? 'Review passed' : 'Review done'}</div><h2>${score} of ${total}</h2><p>${ok ? 'Strong recall. Keep going.' : 'A few ideas are still shaky. Worth a second look.'}</p>${missed.length ? `<p class="muted">Revisit: ${missed.map(esc).join(', ')}</p>` : ''}<button id="rvc">Continue</button><button class="ghost" id="rvr">Retake</button></div>`);
  document.getElementById('rvc').onclick = () => { skippedReviews.add(`${t.id}:${span.index}`); const my = ++token; trackView(t.id, my).catch(() => errorState(() => go('track', t.id))); };
  document.getElementById('rvr').onclick = () => reviewScreen(t, span);
}
const safeStr = fn => { try { return fn() || ''; } catch { return ''; } };
function checkScreen(t, l, p) {
  show(`<div class="bar" aria-hidden="true"><i style="width:${(p.done / p.total) * 100}%"></i></div>
    <div class="card">${stepper(2)}<div class="step">Step 2 of 2 · Check · ${esc(l.title)}</div>
    <p><strong>${esc(l.check.question)}</strong></p><div id="opts">${l.check.options.map((o, k) => `<button class="opt" data-k="${k}">${esc(o)}</button>`).join('')}</div>
    <button class="ghost" id="review">Back to the lesson</button></div>`);
  document.getElementById('review').onclick = () => learnScreen(t, l, p);
  const box = app.querySelector('.card');
  box.querySelectorAll('.opt').forEach(b => b.onclick = () => { const r = document.getElementById('review'); if (r) r.remove(); answer(box, l.check, +b.dataset.k, () => {
    setState(completeLesson(state, t.id, l.id));
    const done = trackProgress(state, t).complete, my2 = ++token;
    trackView(t.id, my2, done).catch(() => errorState(() => go('track', t.id)));
  }, 'Next lesson'); });
}

async function aura(my, justUnlocked) {
  if (state.aura) {
    const ts = await Promise.all(AURA_IDS.map(getTrack));
    if (my !== token) return;
    show(`${justUnlocked ? `<div class="card hero aura-hero"><div class="aura-glow reveal"><span>${icon('aura')}</span></div><h2>Welcome to Aura</h2><p class="muted">Styling, fitness and presence, unlocked.</p></div>` : '<div class="step">Aura</div>'}${ts.map(t => trackCard(t, trackProgress(state, t), justUnlocked ? 'unlocked' : '')).join('')}`);
    app.querySelectorAll('[data-t]').forEach(b => b.onclick = () => go('track', b.dataset.t));
    if (justUnlocked) safe(() => confetti(18));
    return;
  }
  show(`<div class="card hero aura-hero"><div class="aura-glow"><span>${icon('lock')}</span></div><h2>Aura (invite only)</h2><p class="muted">Enter your invite code to unlock styling, fitness and presence.</p>
    <div class="row" style="justify-content:center"><input id="code" placeholder="Invite code" aria-label="Invite code" autocomplete="off" autocapitalize="characters"><button id="enter">Enter</button></div><p id="msg" class="muted" role="status"></p></div>`);
  const submit = async () => {
    const msg = document.getElementById('msg');
    try {
      const { hashes } = await getJson('../content/aura-codes.json');
      if (await checkCode(document.getElementById('code').value, hashes)) { setState({ aura: true }); aura(++token, true).catch(() => errorState(() => go('aura'))); }
      else { msg.textContent = 'That code did not work. Check it and try again.'; msg.style.color = 'var(--danger)'; }
    } catch { msg.textContent = 'Could not check the code right now. Try again in a moment.'; msg.style.color = 'var(--danger)'; }
  };
  document.getElementById('enter').onclick = submit;
  document.getElementById('code').onkeydown = e => { if (e.key === 'Enter') submit(); };
}

// ---- celebration (pure DOM, removed after it finishes; does nothing under reduced motion)
function confetti(n = 36) {
  if (reduced()) return;
  const layer = document.createElement('div'); layer.className = 'confetti'; layer.setAttribute('aria-hidden', 'true');
  const cols = ['#B9A8FF', '#7C5CFF', '#3FD0F0', '#3FD99A', '#F2C15A', '#9DB4FF'];
  for (let i = 0; i < n; i++) {
    const p = document.createElement('i');
    p.style.cssText = `left:${Math.random() * 100}%;background:${cols[i % cols.length]};--dx:${(Math.random() - .5) * 160}px;--rot:${Math.random() * 720}deg;--dur:${1.6 + Math.random() * 1.4}s;animation-delay:${Math.random() * .4}s`;
    layer.appendChild(p);
  }
  document.body.appendChild(layer); setTimeout(() => layer.remove(), 3600);
}

// ---- daily session
function run(day, i, answers) {
  const step = STEPS[i];
  drawNav('daily');
  if (!step) return done(day, answers);
  if (step === 'game') return playGame(day.day >= 3 && day.day % 3 === 0 ? 'words' : day.day % 3 === 1 ? 'focus' : 'memory', () => run(day, i + 1, answers));
  const pct = (i / STEPS.length) * 100;
  let body = '';
  if (step === 'word') body = `<h2>${esc(day.word.term)} <small class="muted">${esc(day.word.pos)}</small></h2><p>${esc(day.word.definition)}</p><p class="muted">"${esc(day.word.example)}"</p>`;
  if (step === 'drill') body = `<h2>${esc(day.drill.title)}</h2><p>${esc(day.drill.instructions)}</p><p class="muted">${day.drill.seconds} seconds</p><p><strong>Rate yourself (1 low, 3 high)</strong></p>` +
    ['clarity', 'pace', 'no fillers'].map(k => `<label>${k} <select data-r="${k}" aria-label="${k}"><option>1</option><option>2</option><option selected>3</option></select></label>`).join('');
  const quiz = step === 'concept' || step === 'business';
  if (quiz) { const c = day[step]; body = `<h2>${esc(c.title)}</h2><p>${esc(c.explanation)}</p><p><strong>${esc(c.check.question)}</strong></p><div>${c.check.options.map((o, k) => `<button class="opt" data-k="${k}">${esc(o)}</button>`).join('')}</div>`; }
  if (step === 'combined') body = `<h2>${esc(day.combined.title)}</h2><p>${esc(day.combined.instructions)}</p>`;
  show(`<div class="bar" aria-hidden="true"><i class="live" style="width:${pct}%"></i></div><div class="card"><div class="step">Day ${day.day}: ${esc(day.theme)} · ${STEP_LABEL[step]}</div>${body}${quiz ? '' : `<button id="step-next">Done, next ${icon('arrow', 'sm')}</button>`}</div>`);
  const nx = document.getElementById('step-next');
  if (nx) nx.onclick = () => {
    if (step === 'drill') {
      const r = {}; app.querySelectorAll('[data-r]').forEach(x => r[x.dataset.r] = +x.value);
      setState({ assessments: [...(state.assessments || []), { day: day.day, ...r }] });
    }
    run(day, i + 1, answers);
  };
  const box = app.querySelector('.card');
  box.querySelectorAll('.opt').forEach(b => b.onclick = () => { const k = +b.dataset.k; answer(box, day[step].check, k, () => run(day, i + 1, [...answers, k])); });
}

function done(day, answers) {
  state = recordCompletion(state); save(localStorage, state); refreshStreak();
  const score = scoreQuiz([day.concept.check, day.business.check], answers);
  show(`<div class="card hero"><div class="badge">${icon('check', 'sm')} Day ${day.day} complete</div><h2>Nice work</h2><p>Quiz: <strong>${score}/2</strong> · Streak: <strong>${state.streak}</strong> day${state.streak === 1 ? '' : 's'}.</p><button data-go="tracks">Dive into a track</button><button class="ghost" data-go="games">Play a game</button></div>`);
  safe(() => confetti(score === 2 ? 30 : 12));
}

go(state.mode ? (state.mode === 'habit' ? 'daily' : 'tracks') : 'home');
