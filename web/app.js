import { recordCompletion, currentStreak, scoreQuiz, load, save } from '../src/progress.mjs';
import { completeLesson, trackProgress, nextLesson } from '../src/lessons.mjs';
import { gradeExplanation, MIN_WORDS } from '../src/explain.mjs';
import { reviewStatus, buildReview, scoreReview, passedReview, recordReview } from '../src/review.mjs';
import { certificateSvg, canIssueCertificate } from '../src/certificate.mjs';
import { checkCode } from '../src/aura.mjs';
import { GAMES } from './game.js';
import { icon } from './icons.js';
import { diagramFor } from './diagrams.js';
import { playWordMatch, playScenario, playLabel } from './games2.js';
import { playTimeline, playSprint, playDiagramLabel } from './games3.js';
import { celebrate } from './celebrate.js';
import { BADGES, badgeProgress, evaluate, isStreakMilestone, lessonCount } from '../src/achievements.mjs';
import { recordMiss, recordExplainPass, recordReviewResult, dueCount, queuedCount, nextDue, sessionKeys, splitKey, whenLabel, itemKey } from '../src/spaced.mjs';
import { bossPlan, mixedPlan, bossPassed, checkQuestion } from '../src/games/finale.mjs';
import { playBoss, playMixed } from './finale.js';
import { reduced, applyMotion } from './motion.js';
import { howScreen, settingsScreen } from './info.js';
import { glossaryScreen, lessonReadScreen } from './glossary.js';
import { playTrueFalse, playTyped } from './truefalse.js';
import { tfRound, TF_MIN_LESSONS } from '../src/games/truefalse.mjs';
import { typedRound } from '../src/games/typed.mjs';

const app = document.getElementById('app');
const STEPS = ['word', 'drill', 'concept', 'business', 'game', 'combined'];
const STEP_LABEL = { word: 'Word of the day', drill: 'Speaking drill', concept: 'Concept', business: 'Business and AI', game: 'Brain game', combined: 'Challenge' };
const NUM_DAYS = 90;
const TRACK_IDS = ['space', 'us-history', 'business', 'anatomy', 'finance', 'field-pt', 'field-dentistry', 'field-medicine', 'field-accounting', 'field-business-ops', 'field-gov-defense', 'field-general-office'];
const AURA_IDS = ['aura-styling', 'aura-fitness', 'aura-presence'];
const NAV = [['home', 'Home', 'home'], ['daily', 'Daily', 'daily'], ['tracks', 'Tracks', 'tracks'], ['games', 'Games', 'game'], ['aura', 'Aura', 'aura']];
const NAV_OF = { track: 'tracks', game: 'games', badges: 'home', recall: 'home', how: 'home', settings: 'home', glossary: 'tracks' };

let state = load(localStorage);
let token = 0; // bumps on every navigation so a slow fetch can never paint over a newer screen
const next = () => Math.min((state.completed || []).length + 1, NUM_DAYS);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const setState = patch => { state = { ...state, ...patch }; save(localStorage, state); refreshDue(); };
const safe = fn => { try { fn(); } catch { /* animation is optional, never block the app */ } };

async function getJson(path) {
  const r = await fetch(path, { cache: "no-cache" }); // revalidate so content edits show up
  if (!r.ok) throw new Error(`${path}: ${r.status}`);
  return r.json();
}
// Tracks are large (36 lessons each) and never change while the page is open, so keep each one after its first load.
const trackCache = new Map();
const getTrack = id => {
  if (!trackCache.has(id)) trackCache.set(id, getJson(`../content/tracks/${id}/track.json`).catch(e => { trackCache.delete(id); throw e; }));
  return trackCache.get(id);
};

// List screens (tracks, Aura) only need titles and lesson ids, so they read one small manifest instead of every full track.
let indexPromise = null;
const getIndex = () => (indexPromise = indexPromise || getJson('../content/index.json').catch(e => { indexPromise = null; throw e; }));
const indexTracks = async ids => { const all = await getIndex(); return ids.map(id => all.find(t => t.id === id)).filter(Boolean); };

// ---- chrome: streak chip and nav
let lastStreak = null;
function refreshStreak() {
  const el = document.getElementById('streak'), n = currentStreak(state);
  el.hidden = false;
  el.innerHTML = `${icon('flame', 'sm')}<span class="num">${n}</span> day streak`;
  if (lastStreak !== null && n > lastStreak) safe(() => { el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); animateCount(el.querySelector('.num'), lastStreak, n); });
  lastStreak = n;
}
// Review counter in the header: appears only when spaced-review items are due, and opens the review.
let lastDue = 0;
function refreshDue() {
  const el = document.getElementById('due'); if (!el) return;
  const n = dueCount(state); el.hidden = n === 0;
  if (n === 0) { lastDue = 0; return; }
  el.innerHTML = `${icon('refresh', 'sm')}<span class="num">${n}</span> to review`;
  el.setAttribute('aria-label', `${n} ${n === 1 ? 'item' : 'items'} due for review`);
  if (n > lastDue) safe(() => { el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); });
  lastDue = n;
}
function animateCount(el, from, to) {
  if (reduced()) return;
  const t0 = performance.now();
  const tick = t => { const k = Math.min(1, (t - t0) / 500); el.textContent = Math.round(from + (to - from) * k); if (k < 1) requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
}
function drawNav(view) {
  const nav = document.getElementById('tabs'), cur = NAV_OF[view] || view;
  if (!nav.firstChild) { // built once so the pill can slide between tabs instead of jumping
    nav.innerHTML = `<div class="tabs-in"><span class="pill" aria-hidden="true"></span>${NAV.map(([id, label, ic]) => `<button data-go="${id}">${icon(ic)}<span>${label}</span></button>`).join('')}</div>`;
    nav.querySelectorAll('[data-go]').forEach(b => b.onclick = () => go(b.dataset.go));
    addEventListener('resize', movePill);
  }
  nav.querySelectorAll('[data-go]').forEach(b => b.dataset.go === cur ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
  movePill();
}
function movePill() {
  const nav = document.getElementById('tabs'), pill = nav.querySelector('.pill'), b = nav.querySelector('[aria-current]');
  if (!pill) return;
  if (!b) { pill.classList.remove('ready'); return; }
  pill.style.setProperty('--x', `${b.offsetLeft}px`); pill.style.setProperty('--w', `${b.offsetWidth}px`);
  if (!pill.classList.contains('ready')) setTimeout(() => pill.classList.add('ready'), 40);
}
const wire = () => app.querySelectorAll('[data-go]').forEach(b => b.onclick = () => go(b.dataset.go, b.dataset.arg));

// ---- render helpers: loading, empty, error states
const barMemo = {};
const barFrom = (key, to) => { const f = barMemo[key] ?? 0; barMemo[key] = to; return f; };
const barHtml = (to, from, cls = '') => `<div class="bar ${cls}" aria-hidden="true"><i data-to="${to}" data-from="${from}" style="width:${to}%"></i></div>`;
function animateBars() {
  app.querySelectorAll('.bar i[data-to]').forEach(el => {
    if (reduced()) return;
    el.style.width = `${el.dataset.from}%`; void el.offsetWidth; // commit the start width, then transition to the target
    el.style.width = `${el.dataset.to}%`;
  });
}
const stagger = () => app.querySelectorAll('.view .card, .view .opt, .view .learn-block, .view .row > button').forEach((el, i) => el.style.setProperty('--n', Math.min(i, 7)));
const show = html => { app.innerHTML = `<div class="view">${html}</div>`; stagger(); animateBars(); wire(); window.scrollTo(0, 0); };
const loading = () => { app.innerHTML = '<div class="card skeleton" role="status" aria-label="Loading"><i></i><i></i><i></i><i></i></div>'; };
const errorState = (retry, what = 'this screen') => {
  show(`<div class="card state err" role="alert">${icon('alert')}<h2>Something went wrong</h2><p class="muted">We could not load ${esc(what)}. Check your connection and try again. Your progress is safe on this device.</p><button id="retry">${icon('refresh', 'sm')} Try again</button></div>`);
  document.getElementById('retry').onclick = retry;
};
const empty = (title, msg) => `<div class="card state">${icon('inbox')}<h2>${esc(title)}</h2><p class="muted">${esc(msg)}</p></div>`;

async function go(view, arg) {
  const my = ++token;
  refreshStreak(); refreshDue(); drawNav(view);
  const retry = () => go(view, arg);
  try {
    if (view === 'home') return home();
    if (view === 'badges') return badgesScreen();
    if (view === 'how') return howScreen({ show });
    if (view === 'settings') return settingsScreen({ show, getState: () => state, setState, go });
    if (view === 'game') return playGame(arg || 'memory', () => go('games'), false);
    loading();
    if (view === 'recall') return await recall(my);
    if (view === 'glossary') return await glossaryScreen({ show, getJson, getIndex, go, my, token: () => token });
    if (view === 'lesson') { const [tid, lid] = String(arg).split('/'), t = await getTrack(tid); if (my !== token) return; const l = t.lessons.find(x => x.id === lid); if (!l) return errorState(retry, 'that lesson'); return lessonReadScreen({ show, t, l, done: (state.tracks?.[tid] || []).includes(lid), diagram: safeStr(() => diagramFor(t.id, l.id, l)), go }); }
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
  if (view === 'games') { app.querySelectorAll('[data-g]').forEach(b => b.onclick = () => go('game', b.dataset.g)); const sg = document.getElementById('scen-go'); if (sg) sg.onclick = () => go('game', 'scenario:' + document.getElementById('scen-track').value); const dg = document.getElementById('dl-go'); if (dg) dg.onclick = () => go('game', 'diagram:' + document.getElementById('dl-track').value); const bg = document.getElementById('boss-go'); if (bg) bg.onclick = () => go('game', 'boss:' + document.getElementById('boss-track').value); const tg = document.getElementById('tf-go'); if (tg) tg.onclick = () => go('game', 'tf:' + document.getElementById('tf-track').value); }
};

// ---- screens
function weekStrip() {
  const done = new Set(state.completed || []), days = [];
  for (let k = 6; k >= 0; k--) { const d = new Date(Date.now() - k * 86400000); days.push({ on: done.has(d.toISOString().slice(0, 10)), today: k === 0, label: 'SMTWTFS'[d.getUTCDay()] }); }
  return `<div class="week" role="img" aria-label="Sessions in the last 7 days: ${days.filter(d => d.on).length}">${days.map(d => `<div class="${d.on ? 'on' : ''} ${d.today ? 'today' : ''}"><i></i>${d.label}</div>`).join('')}</div>`;
}
const badgeIcon = (b, cls = '') => `<span class="badge-ico ${cls}">${icon(b.icon)}</span>`;
const HOW = [['book', 'Learn it', 'Each lesson teaches first: a plain explanation, a picture and a worked example.'], ['check', 'Check it', 'A short question locks it in. Miss one and it comes back after 1, 3 and 7 days.'], ['flame', 'Come back', 'A few minutes a day builds a streak, badges and real certificates.']];
const howCard = () => `<div class="card"><div class="step">How it works</div><div class="how">${HOW.map(([ic, h, p]) => `<div class="how-row"><span class="badge-ico">${icon(ic)}</span><div><strong>${h}</strong><small class="blk muted">${p}</small></div></div>`).join('')}</div><button class="ghost" data-go="how">Learn more</button></div>`;
function reviewCard() {
  const due = dueCount(state), queued = queuedCount(state), won = state.mastered || 0, nd = nextDue(state);
  if (!queued && !won) return `<div class="card"><div class="step">Spaced review</div><p class="muted">Questions you miss and weak explanations come back here after 1, 3 and 7 days, so they stick. Nothing waiting yet.</p></div>`;
  return `<div class="card ${due ? 'due-card' : ''}"><div class="step">Spaced review</div>
    <div class="due-row"><b class="due-num">${due}</b><div><strong>${due === 1 ? 'item' : 'items'} due now</strong><small class="blk muted">${queued} waiting in all${won ? ` · ${won} mastered` : ''}${!due && nd ? ` · next ${whenLabel(nd)}` : ''}</small></div></div>
    ${due ? `<button data-go="recall">${icon('refresh', 'sm')} Review ${Math.min(due, 8)} now</button>` : '<p class="muted">All caught up. Come back when something is due.</p>'}</div>`;
}
function home() {
  const mode = state.mode, n = currentStreak(state), done = (state.completed || []).length, got = state.achievements || {};
  const fresh = !done && !lessonCount(state) && !Object.keys(state.played || {}).length;
  const earned = BADGES.filter(b => got[b.id]), next = BADGES.filter(b => !got[b.id]).map(b => ({ b, p: badgeProgress(b, state) })).sort((x, y) => y.p.have / y.p.need - x.p.have / x.p.need)[0];
  show(`<div class="card hero"><div class="eyebrow">${n ? `${n} day streak` : fresh ? 'Welcome to Astro Academy' : 'Welcome back'}</div><h2>${fresh ? 'Learn something real, a little each day' : 'How do you want to learn?'}</h2><p class="lead">${fresh ? 'Pick how you want to start. You can switch any time.' : 'Your call, you can switch any time.'}</p>
    <button class="opt ${mode === 'habit' ? 'picked' : ''}" data-mode="habit">${icon('daily', 'sm')} Daily habit<span class="meta">One short session a day, with a streak.</span></button>
    <button class="opt ${mode === 'deep' ? 'picked' : ''}" data-mode="deep">${icon('tracks', 'sm')} Dive in<span class="meta">Browse tracks and go deep.</span></button></div>
    ${fresh ? howCard() : reviewCard()}
    ${fresh ? '' : `<div class="card"><div class="step">Your progress</div><div class="tiles"><div class="tile"><b>${n}</b><span>Streak</span></div><div class="tile"><b>${done}</b><span>Sessions</span></div><div class="tile"><b>${lessonCount(state)}</b><span>Lessons</span></div></div>${weekStrip()}</div>`}
    <div class="card"><div class="step">Badges · ${earned.length} of ${BADGES.length}</div>${earned.length ? `<div class="shelf">${earned.slice(0, 8).map(b => `<span title="${esc(b.title)}">${badgeIcon(b)}</span>`).join('')}</div>` : '<p class="muted">Finish a session or a lesson to earn your first badge.</p>'}
    ${next ? `<p class="muted">Next: <strong class="ink">${esc(next.b.title)}</strong> · ${next.p.have} of ${next.p.need}</p>${barHtml((next.p.have / next.p.need) * 100, 0, 'mini')}` : '<p class="muted">Every badge earned. Legend.</p>'}
    <button class="ghost" data-go="badges">See all badges</button></div>
    <div class="card"><div class="step">Help</div><div class="row"><button class="ghost" data-go="how">How this works</button><button class="ghost" data-go="glossary">Glossary</button><button class="ghost" data-go="settings">Settings</button></div></div>`);
  app.querySelectorAll('[data-mode]').forEach(b => b.onclick = () => { setState({ mode: b.dataset.mode }); go(b.dataset.mode === 'habit' ? 'daily' : 'tracks'); });
}
function badgesScreen() {
  const got = state.achievements || {};
  show(`<button class="ghost back" data-go="home">${icon('arrow', 'sm')} Home</button><div class="card hero"><div class="eyebrow">Achievements</div><h2>${Object.keys(got).length} of ${BADGES.length} badges</h2><p class="lead">Earned by real milestones, not by tapping around.</p></div>
    <div class="badges">${BADGES.map(b => { const p = badgeProgress(b, state), on = !!got[b.id]; return `<div class="badge-tile ${on ? '' : 'off'}">${badgeIcon(b, on ? '' : 'locked')}<div><strong>${esc(b.title)}</strong><small>${esc(b.desc)}</small>${on ? `<small class="blk ok-text">Earned ${esc(got[b.id])}</small>` : `<small class="blk">${p.have} of ${p.need}</small>${barHtml((p.have / p.need) * 100, 0)}`}</div></div>`; }).join('')}</div>`);
}

// ---- badges: evaluate after any real milestone, show a toast per new badge (queued so they never overlap)
let toastChain = Promise.resolve();
function award() {
  const r = evaluate(state);
  if (!r.fresh.length) return;
  state = r.state; save(localStorage, state);
  r.fresh.forEach(b => { toastChain = toastChain.then(() => toast(b)); });
}
function toast(b) {
  return new Promise(res => {
    let box = document.querySelector('.toasts'); if (!box) { box = document.createElement('div'); box.className = 'toasts'; box.setAttribute('role', 'status'); document.body.appendChild(box); }
    const el = document.createElement('div'); el.className = 'toast'; el.innerHTML = `${badgeIcon(b)}<div><small>Badge earned</small><strong>${esc(b.title)}</strong><small>${esc(b.desc)}</small></div>`;
    box.appendChild(el); safe(() => celebrate('badge', { rect: el.getBoundingClientRect() }));
    const close = () => { if (!el.isConnected) return; el.classList.add('out'); setTimeout(() => { el.remove(); res(); }, reduced() ? 0 : 380); };
    el.onclick = close; setTimeout(close, 4200);
  });
}

async function daily(my) {
  const n = next();
  const day = await getJson(`../content/days/day${String(n).padStart(2, '0')}.json`);
  if (my !== token) return;
  run(day, 0, []);
}

const trackCard = (t, p, extra = '') => `<button class="opt ${extra}" data-t="${t.id}"><strong>${esc(t.title)}</strong> <span class="muted">${p.done}/${p.total}${p.complete ? ' · complete' : ''}</span><span class="meta">${esc(t.description)}</span>${barHtml(p.total ? (p.done / p.total) * 100 : 0, 0, 'mini')}</button>`;

async function tracks() {
  const ts = await indexTracks(TRACK_IDS);
  if (!ts.length) return empty('No tracks yet', 'New tracks are on the way.');
  const group = seg => ts.filter(t => t.segment === seg).map(t => trackCard(t, trackProgress(state, t))).join('');
  return `<div class="step">Knowledge tracks</div>${group('knowledge')}<div class="step">Field tracks ${icon('award', 'sm')} certificate at the end</div>${group('field')}`;
}

const SCEN_TRACKS = TRACK_IDS;
const trackLabel = id => id.replace(/^field-/, 'field: ').replace(/-/g, ' ');
function gamesHub() {
  const best = k => state[k] || 0;
  return `<div class="card hero"><div class="step">Brain training</div><h2>Memory and focus</h2><p class="muted">Quick rounds you can play any time.</p>
    <button class="opt" data-g="memory"><strong>Sequence memory</strong><span class="meta">Watch the tiles light up, then repeat the order. Best: ${best('gameBest')}</span></button>
    <button class="opt" data-g="focus"><strong>Focus tap</strong><span class="meta">Tap cyan, ignore amber. Trains attention and self control. Best: ${best('focusBest')}</span></button>
    <button class="opt" data-g="sprint"><strong>Vocab sprint</strong><span class="meta">45 seconds, as many right as you can. Meanings and fill-in-the-blank from your Daily words. Best: ${best('sprintBest')}</span></button></div>
    <div class="card"><div class="step">Practice what you learn</div>
    <button class="opt" data-g="mixed"><strong>Daily mixed bag</strong><span class="meta">${lessonCount(state) >= 3 ? 'Eight quick questions from lessons you have already finished, any track.' : 'Finish three lessons in any track to unlock it.'} Best: ${best('mixedBest')}</span></button>
    <div class="opt static"><strong>True or false</strong><span class="meta">Is the proposed answer right? A 40 second speed round built from real lesson questions. Keys: T and F. Best: ${best('tfBest')}</span>
    <div class="row mt"><select id="tf-track" aria-label="Lessons for true or false"><option value="mine">my finished lessons${lessonCount(state) >= TF_MIN_LESSONS ? '' : ' (finish 5 first)'}</option>${SCEN_TRACKS.map(id => `<option value="${id}">${esc(trackLabel(id))}</option>`).join('')}</select><button id="tf-go">Play</button></div></div>
    <button class="opt" data-g="typed"><strong>Typed answers</strong><span class="meta">Type the key term from its definition. Daily words and glossary terms. Best: ${best('typedBest')}</span></button>
    <button class="opt" data-g="timeline"><strong>Timeline</strong><span class="meta">Put real events and process steps in order: US history, space, business. Best: ${best('timelineBest')}</span></button>
    <div class="opt static"><strong>Name the part</strong><span class="meta">A diagram from a lesson with one label hidden. Pick what belongs there. Best: ${best('diagramBest')}</span>
    <div class="row mt"><select id="dl-track" aria-label="Track for name the part"><option value="any">any track</option>${SCEN_TRACKS.map(id => `<option value="${id}">${esc(trackLabel(id))}</option>`).join('')}</select><button id="dl-go">Play</button></div></div>
    <button class="opt" data-g="words"><strong>Word match</strong><span class="meta">Match the vocabulary words from your daily sessions to their meanings. Best: ${best('wordBest')}</span></button>
    <button class="opt" data-g="label"><strong>Label the body</strong><span class="meta">Identify the highlighted muscle on a body diagram (anatomy track). Best: ${best('labelBest')}</span></button>
    <div class="opt static boss-opt"><strong>Boss review</strong><span class="meta">The finale for a track: put steps in order, name diagram parts, read scenarios. Best: ${best('bossBest')}${Object.values(state.boss || {}).filter(b => b.passed).length ? ` · ${Object.values(state.boss).filter(b => b.passed).length} defeated` : ''}</span>
    <div class="row mt"><select id="boss-track" aria-label="Track for boss review">${SCEN_TRACKS.map(id => `<option value="${id}">${esc(trackLabel(id))}</option>`).join('')}</select><button id="boss-go">Face it</button></div></div>
    <div class="opt static"><strong>Scenario pick</strong><span class="meta">Read a real situation and pick the idea it shows. Best: ${best('scenarioBest')}</span>
    <div class="row mt"><select id="scen-track" aria-label="Track for scenario pick">${SCEN_TRACKS.map(id => `<option value="${id}">${esc(trackLabel(id))}</option>`).join('')}</select><button id="scen-go">Play</button></div></div></div>`;
}
const BEST_KEY = { memory: 'gameBest', focus: 'focusBest', words: 'wordBest', label: 'labelBest', scenario: 'scenarioBest', timeline: 'timelineBest', sprint: 'sprintBest', diagram: 'diagramBest', mixed: 'mixedBest', boss: 'bossBest', tf: 'tfBest', typed: 'typedBest' };
// Every lesson the learner has finished, across tracks, tagged with its track (for the Daily mixed bag and spaced review).
async function completedLessons() {
  const ids = Object.keys(state.tracks || {}).filter(id => (state.tracks[id] || []).length);
  const ts = await Promise.all(ids.map(getTrack));
  return ts.flatMap(t => t.lessons.filter(l => state.tracks[t.id].includes(l.id)).map(l => ({ ...l, _track: t.id })));
}
let wordCache = null;
async function wordsUpTo(n, count = 12) { // the most recent words keep rounds relevant; fetched in parallel and cached
  wordCache = wordCache || {};
  const days = []; for (let d = Math.max(1, n - count + 1); d <= n; d++) days.push(d);
  await Promise.all(days.map(async d => { wordCache[d] = wordCache[d] || (await getJson(`../content/days/day${String(d).padStart(2, '0')}.json`)).word; }));
  return days.map(d => wordCache[d]);
}
async function playGame(name, onDone, inDaily, opts = {}) {
  const my = token, [kind, arg] = name.split(':'), key = BEST_KEY[kind] || 'gameBest';
  // api: games call record() when a round ends (so a best is saved even if the player leaves), and offer "play again" outside the Daily flow.
  const api = {
    record: sc => { const prev = state[key] || 0; setState({ [key]: Math.max(prev, sc), played: { ...(state.played || {}), [kind]: true } }); award(); return { best: Math.max(prev, sc), prev, isNew: sc > prev }; },
    again: inDaily ? null : (opts.again || (() => go('game', name))),
    doneLabel: opts.doneLabel,
    bossDone: (score, total, passed) => { const prev = state.boss?.[arg]; setState({ boss: { ...(state.boss || {}), [arg]: { best: Math.max(prev?.best || 0, score), total, passed: !!(prev?.passed || passed) } } }); award(); },
  };
  const finish = sc => { api.record(sc); onDone(); };
  app.innerHTML = '';
  try {
    if (kind === 'words') { const w = await wordsUpTo(next()); if (my === token) playWordMatch(app, w, finish, api); return; }
    if (kind === 'sprint') { const w = await wordsUpTo(Math.max(next(), 12), 30); if (my === token) playSprint(app, w, finish, api); return; }
    if (kind === 'timeline') { const { sets } = await getJson('../content/timelines.json'); if (my === token) playTimeline(app, sets, finish, api); return; }
    if (kind === 'diagram') { const ids = arg && arg !== 'any' ? [arg] : TRACK_IDS; const ts = await Promise.all(ids.map(getTrack)); if (my === token) playDiagramLabel(app, ts.flatMap(t => t.lessons.map(l => ({ ...l, _track: t.id }))), finish, api); return; }
    if (kind === 'mixed') { const ls = await completedLessons(); if (my === token) playMixed(app, mixedPlan(ls, 8), finish, api); return; }
    if (kind === 'boss') { const [t, { sets }] = await Promise.all([getTrack(arg || 'space'), getJson('../content/timelines.json')]); if (my === token) playBoss(app, t, bossPlan(t, sets), finish, api); return; }
    if (kind === 'tf') { const ls = !arg || arg === 'mine' ? await completedLessons() : (await getTrack(arg)).lessons.map(l => ({ ...l, _track: arg })); if (my === token) playTrueFalse(app, tfRound(ls, 40), finish, api); return; }
    if (kind === 'typed') { const [g, w] = await Promise.all([getJson('../content/glossary.json'), next() >= 2 ? wordsUpTo(next(), 15) : []]); if (my === token) playTyped(app, typedRound([...g.map(e => ({ term: e.term, def: e.def, source: `Key term · ${trackLabel(e.track)}` })), ...w.map(x => ({ term: x.term, def: x.definition, source: 'Daily word' }))]), finish, api); return; }
    if (kind === 'label') return playLabel(app, finish, api);
    if (kind === 'scenario') { const t = await getTrack(arg || 'space'); if (my === token) playScenario(app, t.lessons, finish, api); return; }
    (GAMES[kind] || GAMES.memory)(app, finish, api);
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
    const cert = canIssueCertificate(t, p), boss = state.boss?.[t.id], unlocked = !cert || !!boss?.passed || !!state.certs?.[t.id];
    if (!(state.finished || {})[t.id]) { setState({ finished: { ...(state.finished || {}), [t.id]: new Date().toISOString().slice(0, 10) } }); award(); }
    show(`<div class="card hero"><div class="badge">${icon('check', 'sm')} Complete</div><h2>${esc(t.title)}</h2>${bossCard(t, boss, cert && !unlocked)}${cert ? (unlocked ? '<p>Enter your name for your completion certificate (not an accredited credential).</p><div class="row"><input id="nm" placeholder="Your name" aria-label="Your name" autocomplete="name"><button id="mk">Make certificate</button></div><div id="cert"></div>' : '<p class="muted">Your certificate unlocks when you defeat the boss review.</p>') : '<p class="muted">All lessons done. Nice work.</p>'}${reviewList(t)}<button class="ghost" data-go="tracks">Back to tracks</button></div>`);
    if (celebrate) safe(() => celebrateNow('track'));
    wireReviews(t);
    document.getElementById('boss').onclick = () => bossFromTrack(t.id);
    if (cert && unlocked) document.getElementById('mk').onclick = () => {
      const name = document.getElementById('nm').value.trim();
      if (!name) { document.getElementById('nm').focus(); return; }
      const date = new Date().toISOString().slice(0, 10);
      document.getElementById('cert').innerHTML = `<div class="cert-wrap reveal">${certificateSvg({ name, trackTitle: t.title, date })}</div><button id="pr">${icon('print', 'sm')} Print</button>`;
      document.getElementById('pr').onclick = () => print();
      document.getElementById('cert').scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'center' });
      setState({ certs: { ...(state.certs || {}), [t.id]: date } }); award();
      setTimeout(() => safe(() => celebrate('certificate', { rect: document.querySelector('.cert-wrap').getBoundingClientRect() })), 450);
    };
    return;
  }
  learnScreen(t, l, p);
}

const bossCard = (t, boss, gate) => `<div class="learn-block boss-card"><div class="step">${gate ? 'Final challenge' : 'Finale'}</div><strong>Boss review</strong><small class="blk muted">Order the steps, name the parts and read the scenarios, all from ${esc(t.title)}. ${gate ? 'Defeat it to unlock your certificate.' : 'Optional, and a good way to test yourself.'}${boss ? ` Best ${boss.best} of ${boss.total}${boss.passed ? ', defeated' : ''}.` : ''}</small><button id="boss">${icon('award', 'sm')} ${boss?.passed ? 'Fight again' : 'Face the boss'}</button></div>`;
function bossFromTrack(id) {
  const back = () => { const my = ++token; trackView(id, my).catch(() => errorState(() => go('track', id))); };
  ++token; playGame(`boss:${id}`, back, false, { again: () => bossFromTrack(id), doneLabel: 'Back to the track' });
}

// Phase 9: every lesson is taught first (explanation, diagram, worked example, why it matters), then checked.
const noteKey = (t, l) => `${t.id}/${l.id}`;
function stepper(n) { return `<div class="stepper" aria-hidden="true"><span class="on"></span><span class="${n > 1 ? 'on' : ''}"></span></div>`; }
function learnScreen(t, l, p) {
  const notes = state.notes || {}, dg = safeStr(() => diagramFor(t.id, l.id, l));
  show(`${barHtml((p.done / p.total) * 100, barFrom(t.id, (p.done / p.total) * 100))}
    <div class="card">${stepper(1)}<div class="step">Step 1 of 2 · Learn · ${esc(t.title)} · lesson ${p.done + 1} of ${p.total}</div><h2>${esc(l.title)}</h2><p>${esc(l.body)}</p>${dg}
    ${l.example ? `<div class="learn-block ex"><div class="step">Worked example</div>${esc(l.example)}</div>` : ''}
    ${l.why ? `<div class="learn-block why"><div class="step">Why it matters</div>${esc(l.why)}</div>` : ''}
    ${t.disclaimer ? `<p class="muted"><em>${esc(t.disclaimer)}</em></p>` : ''}
    ${l.explain ? `<div class="learn-block"><div class="step">Explain it back</div><label for="ex" class="muted blk">${esc(l.explain)} (optional, saved on this device)</label><textarea id="ex" rows="3">${esc(notes[noteKey(t, l)] || '')}</textarea>${l.rubric ? `<button class="ghost" id="grade" type="button">Grade my answer</button><div id="graded" role="status" aria-live="polite">${gradedHtml(state.explain?.[noteKey(t, l)])}</div>` : ''}</div>` : ''}
    <button id="tocheck">Check my understanding ${icon('arrow', 'sm')}</button>
    <button class="ghost" id="practice">${icon('game', 'sm')} Practice with a game</button>${reviewList(t)}</div>`);
  wireReviews(t);
  const ta = document.getElementById('ex');
  const saveNote = () => { if (ta) setState({ notes: { ...(state.notes || {}), [noteKey(t, l)]: ta.value } }); };
  const gb = document.getElementById('grade');
  if (gb) gb.onclick = () => {
    const r = gradeExplanation(ta.value, l.rubric, { source: `${l.body} ${l.example || ''}` });
    saveNote();
    if (r.graded) {
      setState({ explain: { ...(state.explain || {}), [noteKey(t, l)]: { passed: r.passed, score: r.score, total: r.total } } });
      if (r.passed) setState(recordExplainPass(state, t.id, l.id));
      else if (r.words >= MIN_WORDS && !['explain', 'both'].includes(state.spaced?.[itemKey(t.id, l.id)]?.src)) setState(recordMiss(state, t.id, l.id, 'explain'));
      award();
    }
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
  return `<div class="learn-block"><div class="step">Mixed review</div>${rs.map(r => `<div class="row between"><span>Lessons ${r.from} to ${r.to}${r.best !== null ? ` · best ${r.best}/${r.total}` : ''}</span><button class="ghost" data-review="${r.index}">${r.best === null ? 'Take review' : 'Retake'}</button></div>`).join('')}</div>`;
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
    show(`${barHtml((i / qs.length) * 100, barFrom('review', (i / qs.length) * 100))}<div class="card"><div class="step">Review · ${esc(t.title)} · question ${i + 1} of ${qs.length}</div><p><strong>${esc(q.question)}</strong></p><div id="opts">${q.options.map((o, k) => `<button class="opt" data-k="${k}">${esc(o)}</button>`).join('')}</div></div>`);
    const box = app.querySelector('.card');
    box.querySelectorAll('.opt').forEach(b => b.onclick = () => { picks[i] = +b.dataset.k; answer(box, q, picks[i], () => ask(i + 1), i + 1 === qs.length ? 'See my score' : 'Next question'); });
  };
  ask(0);
}
function reviewResult(t, span, qs, picks) {
  const score = scoreReview(qs, picks), total = qs.length, ok = passedReview(score, total);
  setState(recordReview(state, t.id, span.index, score, total)); award();
  const missed = qs.filter((q, i) => picks[i] !== q.answer).map(q => q.lessonTitle);
  show(`<div class="card hero"><div class="badge">${icon('check', 'sm')} ${ok ? 'Review passed' : 'Review done'}</div><h2>${score} of ${total}</h2><p>${ok ? 'Strong recall. Keep going.' : 'A few ideas are still shaky. Worth a second look.'}</p>${missed.length ? `<p class="muted">Revisit: ${missed.map(esc).join(', ')}</p>` : ''}<button id="rvc">Continue</button><button class="ghost" id="rvr">Retake</button></div>`);
  document.getElementById('rvc').onclick = () => { skippedReviews.add(`${t.id}:${span.index}`); const my = ++token; trackView(t.id, my).catch(() => errorState(() => go('track', t.id))); };
  document.getElementById('rvr').onclick = () => reviewScreen(t, span);
}
// ---- spaced review: questions missed earlier (and weak explanations) come back after 1, 3 and 7 days
async function recall(my) {
  const keys = sessionKeys(state);
  if (!keys.length) return show(`<button class="ghost back" data-go="home">${icon('arrow', 'sm')} Home</button><div class="card state">${icon('check')}<h2>Nothing due</h2><p class="muted">${queuedCount(state) ? `Your next review is ${whenLabel(nextDue(state))}.` : 'Questions you miss in lessons will come back here after 1, 3 and 7 days.'}</p><button data-go="home">Back home</button></div>`);
  const ids = [...new Set(keys.map(k => splitKey(k).trackId))], ts = await Promise.all(ids.map(getTrack));
  if (my !== token) return;
  const items = [], gone = [];
  for (const key of keys) { const { trackId, lessonId } = splitKey(key), t = ts[ids.indexOf(trackId)], l = t.lessons.find(x => x.id === lessonId); l ? items.push({ key, t, l, src: state.spaced[key].src }) : gone.push(key); }
  if (gone.length) setState({ spaced: Object.fromEntries(Object.entries(state.spaced).filter(([k]) => !gone.includes(k))) });
  recallRun(items, 0, 0, state.mastered || 0);
}
function recallRun(items, i, right, masteredBefore) {
  if (i >= items.length) return recallResult(items.length, right, masteredBefore);
  const { key, t, l, src } = items[i], bar = barHtml((i / items.length) * 100, barFrom('recall', (i / items.length) * 100));
  const head = `<div class="step">Spaced review · ${i + 1} of ${items.length} · ${esc(t.title)}</div>`;
  const recap = `<div class="learn-block why"><div class="step">Quick reminder · ${esc(l.title)}</div>${esc(l.body)}</div>`;
  const record = ok => setState(recordReviewResult(state, key, ok));
  const next = () => recallRun(items, i + 1, right + (items[i].ok ? 1 : 0), masteredBefore);
  if (src === 'explain') {
    show(`${bar}<div class="card">${head}<p><strong>Explain it in your own words</strong></p><p>${esc(l.explain || l.title)}</p><textarea id="rx" rows="4" aria-label="Your explanation"></textarea><div id="rg" role="status" aria-live="polite"></div><button id="rgo">Grade my answer</button><button class="ghost" id="rskip">Show me the lesson</button></div>`);
    const ta = document.getElementById('rx'), out = document.getElementById('rg');
    const finish = (ok, html) => { items[i].ok = ok; record(ok); award(); out.innerHTML = html; document.getElementById('rgo').remove(); document.getElementById('rskip')?.remove(); ta.disabled = true; const c = document.createElement('button'); c.textContent = i + 1 >= items.length ? 'See my results' : 'Next'; c.onclick = next; out.after(c); c.focus({ preventScroll: true }); };
    document.getElementById('rgo').onclick = () => {
      const r = gradeExplanation(ta.value, l.rubric || [], { source: `${l.body} ${l.example || ''}` });
      if (!r.graded || r.words < MIN_WORDS) { out.innerHTML = `<p class="muted">${esc(r.problems?.[0] || r.message || 'Write a little more.')}</p>`; return; } // too short is a retry, not a miss
      finish(r.passed, gradedHtml(null, r) + (r.passed ? '' : recap));
    };
    document.getElementById('rskip').onclick = () => finish(false, recap);
    return;
  }
  const q = checkQuestion(l);
  show(`${bar}<div class="card">${head}<p><strong>${esc(q.question)}</strong></p><div id="opts">${q.options.map((o, k) => `<button class="opt" data-k="${k}">${esc(o)}</button>`).join('')}</div></div>`);
  const box = app.querySelector('.card');
  box.querySelectorAll('.opt').forEach(b => b.onclick = () => {
    const picked = +b.dataset.k, ok = picked === q.answer; items[i].ok = ok; record(ok); award();
    answer(box, q, picked, next, i + 1 >= items.length ? 'See my results' : 'Next');
    if (!ok) box.querySelector('.feedback').insertAdjacentHTML('beforeend', recap);
  });
}
function recallResult(total, right, masteredBefore) {
  const won = (state.mastered || 0) - masteredBefore, more = dueCount(state), nd = nextDue(state);
  show(`<div class="card hero"><div class="badge">${icon('check', 'sm')} Review done</div><h2>${right} of ${total} remembered</h2>
    <p>${right === total ? 'Everything stuck. Those items move to a longer gap.' : 'The ones that slipped come back tomorrow, so they have another chance.'}</p>
    ${won ? `<p class="muted">${won} ${won === 1 ? 'item' : 'items'} mastered for good.</p>` : ''}
    ${more ? `<button data-go="recall">${icon('refresh', 'sm')} Review ${Math.min(more, 8)} more</button>` : `<p class="muted">${nd ? `Next review ${whenLabel(nd)}.` : 'Nothing left in your review queue.'}</p>`}
    <button class="${more ? 'ghost' : ''}" data-go="home">Done</button></div>`);
  if (right === total && total > 0) setTimeout(() => safe(() => { const r = app.querySelector('.badge').getBoundingClientRect(); celebrate('badge', { at: { x: r.left + 40, y: r.top + 10 } }); }), 400);
}
const safeStr = fn => { try { return fn() || ''; } catch { return ''; } };
function checkScreen(t, l, p) {
  show(`${barHtml((p.done / p.total) * 100, barFrom(t.id, (p.done / p.total) * 100))}
    <div class="card">${stepper(2)}<div class="step">Step 2 of 2 · Check · ${esc(l.title)}</div>
    <p><strong>${esc(l.check.question)}</strong></p><div id="opts">${l.check.options.map((o, k) => `<button class="opt" data-k="${k}">${esc(o)}</button>`).join('')}</div>
    <button class="ghost" id="review">Back to the lesson</button></div>`);
  document.getElementById('review').onclick = () => learnScreen(t, l, p);
  const box = app.querySelector('.card');
  box.querySelectorAll('.opt').forEach(b => b.onclick = () => {
    const r = document.getElementById('review'); if (r) r.remove();
    const picked = +b.dataset.k, wrong = picked !== l.check.answer;
    if (wrong) setState(recordMiss(state, t.id, l.id, 'check'));
    answer(box, l.check, picked, () => {
    setState(completeLesson(state, t.id, l.id)); award();
    const done = trackProgress(state, t).complete, my2 = ++token;
    trackView(t.id, my2, done).catch(() => errorState(() => go('track', t.id)));
    }, 'Next lesson');
    if (wrong) box.querySelector('.feedback')?.insertAdjacentHTML('beforeend', '<p class="muted note">We will ask this again tomorrow, then in a few days, until it sticks.</p>');
  });
}

async function aura(my, justUnlocked) {
  if (state.aura) {
    const ts = await indexTracks(AURA_IDS);
    if (my !== token) return;
    show(`${justUnlocked ? `<div class="card hero aura-hero"><div class="aura-glow reveal"><span>${icon('aura')}</span></div><h2>Welcome to Aura</h2><p class="muted">Styling, fitness and presence, unlocked.</p></div>` : '<div class="step">Aura</div>'}${ts.map(t => trackCard(t, trackProgress(state, t), justUnlocked ? 'unlocked' : '')).join('')}`);
    app.querySelectorAll('[data-t]').forEach(b => b.onclick = () => go('track', b.dataset.t));
    if (justUnlocked) setTimeout(() => safe(() => celebrate('aura', { rect: document.querySelector('.aura-glow').getBoundingClientRect() })), 350);
    return;
  }
  show(`<div class="card hero aura-hero"><div class="aura-glow"><span>${icon('lock')}</span></div><h2>Aura (invite only)</h2><p class="muted">Enter your invite code to unlock styling, fitness and presence.</p>
    <div class="row center"><input id="code" placeholder="Invite code" aria-label="Invite code" autocomplete="off" autocapitalize="characters"><button id="enter">Enter</button></div><p id="msg" class="muted" role="status"></p></div>`);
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

const celebrateNow = (kind, o) => celebrate(kind, o);

// ---- daily session
function run(day, i, answers) {
  const step = STEPS[i];
  drawNav('daily');
  if (!step) return done(day, answers);
  if (step === 'game') return playGame(day.day >= 3 && day.day % 3 === 0 ? 'words' : day.day % 3 === 1 ? 'focus' : 'memory', () => run(day, i + 1, answers), true);
  const pct = (i / STEPS.length) * 100;
  let body = '';
  if (step === 'word') body = `<h2>${esc(day.word.term)} <small class="muted">${esc(day.word.pos)}</small></h2><p>${esc(day.word.definition)}</p><p class="muted">"${esc(day.word.example)}"</p>`;
  if (step === 'drill') body = `<h2>${esc(day.drill.title)}</h2><p>${esc(day.drill.instructions)}</p><p class="muted">${day.drill.seconds} seconds</p><p><strong>Rate yourself (1 low, 3 high)</strong></p>` +
    ['clarity', 'pace', 'no fillers'].map(k => `<label>${k} <select data-r="${k}" aria-label="${k}"><option>1</option><option>2</option><option selected>3</option></select></label>`).join('');
  const quiz = step === 'concept' || step === 'business';
  if (quiz) { const c = day[step]; body = `<h2>${esc(c.title)}</h2><p>${esc(c.explanation)}</p>${c.fact ? `<div class="learn-block why"><div class="step">Did you know</div><p>${esc(c.fact)}</p></div>` : ''}<p><strong>${esc(c.check.question)}</strong></p><div>${c.check.options.map((o, k) => `<button class="opt" data-k="${k}">${esc(o)}</button>`).join('')}</div>`; }
  if (step === 'combined') body = `<h2>${esc(day.combined.title)}</h2><p>${esc(day.combined.instructions)}</p>`;
  show(`${barHtml(pct, barFrom('daily', pct))}<div class="card"><div class="step">Day ${day.day}: ${esc(day.theme)} · ${STEP_LABEL[step]}</div>${body}${quiz ? '' : `<button id="step-next">Done, next ${icon('arrow', 'sm')}</button>`}</div>`);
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
  const before = state.streak || 0;
  state = recordCompletion(state); save(localStorage, state); refreshStreak(); award();
  const score = scoreQuiz([day.concept.check, day.business.check], answers), n = state.streak, milestone = isStreakMilestone(n);
  show(`<div class="card hero"><div class="badge">${icon('check', 'sm')} Day ${day.day} complete</div><h2>${milestone ? `${n} day streak!` : 'Nice work'}</h2>
    <div class="done-streak"><div class="done-flame">${icon('flame')}</div><div><b id="sk">${n}</b><div class="muted">day${n === 1 ? '' : 's'} in a row${milestone ? ', a real milestone' : ''}</div></div></div>
    <p>Quiz: <strong>${score}/2</strong></p><button data-go="tracks">Dive into a track</button><button class="ghost" data-go="games">Play a game</button></div>`);
  const flame = app.querySelector('.done-flame'), num = document.getElementById('sk');
  if (n > before) safe(() => animateCount(num, Math.max(0, n - 1), n));
  setTimeout(() => safe(() => { const r = flame.getBoundingClientRect(); if (milestone) celebrate('streak', { from: { x: r.left + r.width / 2, y: r.top + r.height / 2 } }); else if (score === 2) celebrate('badge', { at: { x: r.left + r.width / 2, y: r.top + r.height / 2 } }); }), 500);
}

applyMotion(!!state.calm);
const gear = document.getElementById('gear'); if (gear) { gear.innerHTML = icon('gear'); gear.onclick = () => go('settings'); }
document.getElementById('due')?.addEventListener('click', () => go('recall'));
{ const r0 = evaluate(state); if (r0.fresh.length) { state = r0.state; save(localStorage, state); } } // existing progress earns its badges silently
go(state.mode ? (state.mode === 'habit' ? 'daily' : 'tracks') : 'home');
