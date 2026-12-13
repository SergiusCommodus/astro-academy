import { recordCompletion, currentStreak, scoreQuiz, load, save } from '../src/progress.mjs';
import { completeLesson, trackProgress, nextLesson } from '../src/lessons.mjs';
import { certificateSvg, canIssueCertificate } from '../src/certificate.mjs';
import { checkCode } from '../src/aura.mjs';
import { playMemoryGame } from './game.js';
const app = document.getElementById('app');
const STEPS = ['word', 'drill', 'concept', 'business', 'game', 'combined'];
const NUM_DAYS = 5;
let state = load(localStorage);
const next = () => Math.min((state.completed || []).length + 1, NUM_DAYS);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const refreshStreak = () => document.getElementById('streak').textContent = `🔥 ${currentStreak(state)} day streak`;
const TRACK_IDS = ['space', 'us-history', 'business', 'anatomy', 'finance', 'field-pt', 'field-dentistry', 'field-medicine', 'field-accounting', 'field-business-ops', 'field-gov-defense', 'field-general-office'];
const getTrack = async id => (await fetch(`../content/tracks/${id}/track.json`)).json();
const setState = patch => { state = { ...state, ...patch }; save(localStorage, state); };
const nav = () => `<nav><button data-go="home">Home</button><button data-go="daily">Daily</button><button data-go="tracks">Tracks</button><button data-go="game">Games</button><button data-go="aura">Aura</button></nav>`;
function wireNav() { app.querySelectorAll('[data-go]').forEach(b => b.onclick = () => go(b.dataset.go)); }
async function go(view, arg) {
  refreshStreak();
  if (view === 'home') return home();
  if (view === 'daily') return daily();
  if (view === 'tracks') return tracks();
  if (view === 'track') return trackView(arg);
  if (view === 'game') return playMemoryGame(app, best => { setState({ gameBest: Math.max(state.gameBest || 0, best) }); go('home'); });
  if (view === 'aura') return aura();
}
function home() {
  const mode = state.mode || 'habit';
  app.innerHTML = `${nav()}<div class="card"><h2>How do you want to learn?</h2><p class="muted">Your call, you can switch any time.</p>
    <button class="opt ${mode === 'habit' ? 'good' : ''}" data-mode="habit">Daily habit: one short session a day</button>
    <button class="opt ${mode === 'deep' ? 'good' : ''}" data-mode="deep">Dive in: browse tracks and go deep</button></div>`;
  wireNav();
  app.querySelectorAll('[data-mode]').forEach(b => b.onclick = () => { setState({ mode: b.dataset.mode }); go(b.dataset.mode === 'habit' ? 'daily' : 'tracks'); });
}
async function daily() {
  const n = next();
  const day = await (await fetch(`../content/days/day${String(n).padStart(2, '0')}.json`)).json();
  run(day, 0, []);
}
async function tracks() {
  const ts = await Promise.all(TRACK_IDS.map(getTrack));
  const group = seg => ts.filter(t => t.segment === seg).map(t => { const p = trackProgress(state, t); return `<button class="opt" data-t="${t.id}"><strong>${esc(t.title)}</strong> <span class="muted">${p.done}/${p.total}</span><br><span class="muted">${esc(t.description)}</span></button>`; }).join('');
  app.innerHTML = `${nav()}<div class="step">Knowledge tracks</div>${group('knowledge')}<div class="step">Field tracks (certificate at the end)</div>${group('field')}`;
  wireNav(); app.querySelectorAll('[data-t]').forEach(b => b.onclick = () => go('track', b.dataset.t));
}
async function trackView(id) {
  const t = await getTrack(id), l = nextLesson(state, t), p = trackProgress(state, t);
  if (!l) {
    const cert = canIssueCertificate(t, p);
    app.innerHTML = `${nav()}<div class="card"><h2>${esc(t.title)} complete</h2>${cert ? '<p>Enter your name for your completion certificate (not an accredited credential).</p><input id="nm" placeholder="Your name"><button id="mk">Make certificate</button><div id="cert"></div>' : '<p>All lessons done.</p>'}</div>`;
    wireNav();
    if (cert) document.getElementById('mk').onclick = () => { const name = document.getElementById('nm').value.trim(); if (name) document.getElementById('cert').innerHTML = certificateSvg({ name, trackTitle: t.title, date: new Date().toISOString().slice(0, 10) }) + '<button onclick="print()">Print</button>'; };
    return;
  }
  app.innerHTML = `${nav()}<div class="card"><div class="step">${esc(t.title)} � lesson ${p.done + 1} of ${p.total}</div><h2>${esc(l.title)}</h2><p>${esc(l.body)}</p>${t.disclaimer ? `<p class="muted"><em>${esc(t.disclaimer)}</em></p>` : ''}<p><strong>${esc(l.check.question)}</strong></p>${l.check.options.map((o, k) => `<button class="opt" data-k="${k}">${esc(o)}</button>`).join('')}<p><button data-go="game">Take a quick brain game break</button></p></div>`;
  wireNav();
  app.querySelectorAll('.opt').forEach(b => b.onclick = () => {
    app.querySelectorAll('.opt').forEach(x => { x.disabled = true; if (+x.dataset.k === l.check.answer) x.classList.add('good'); });
    if (+b.dataset.k !== l.check.answer) b.classList.add('bad');
    setTimeout(() => { setState(completeLesson(state, t.id, l.id)); go('track', t.id); }, 900);
  });
}
async function aura() {
  if (state.aura) {
    const ts = await Promise.all(['aura-styling', 'aura-fitness', 'aura-presence'].map(getTrack));
    app.innerHTML = `${nav()}<div class="step">Aura</div>` + ts.map(t => { const p = trackProgress(state, t); return `<button class="opt" data-t="${t.id}"><strong>${esc(t.title)}</strong> <span class="muted">${p.done}/${p.total}</span><br><span class="muted">${esc(t.description)}</span></button>`; }).join('');
    wireNav(); app.querySelectorAll('[data-t]').forEach(b => b.onclick = () => go('track', b.dataset.t));
    return;
  }
  app.innerHTML = `${nav()}<div class="card"><h2>Aura (invite only)</h2><input id="code" placeholder="Invite code"><button id="enter">Enter</button><p id="msg" class="muted"></p></div>`;
  wireNav();
  document.getElementById('enter').onclick = async () => {
    const { hashes } = await (await fetch('../content/aura-codes.json')).json();
    if (await checkCode(document.getElementById('code').value, hashes)) { setState({ aura: true }); aura(); } else document.getElementById('msg').textContent = 'That code did not work.';
  };
}
const start = () => go(state.mode ? (state.mode === 'habit' ? 'daily' : 'tracks') : 'home');
function run(day, i, answers) {
  const step = STEPS[i];
  if (!step) return done(day, answers);
  if (step === 'game') return playMemoryGame(app, best => { setState({ gameBest: Math.max(state.gameBest || 0, best) }); run(day, i + 1, answers); });
  const pct = (i / STEPS.length) * 100;
  let body = '';
  if (step === 'word') body = `<h2>${esc(day.word.term)} <small class="muted">${esc(day.word.pos)}</small></h2><p>${esc(day.word.definition)}</p><p class="muted">"${esc(day.word.example)}"</p>`;
  if (step === 'drill') body = `<h2>${esc(day.drill.title)}</h2><p>${esc(day.drill.instructions)}</p><p class="muted">${day.drill.seconds} seconds</p><p><strong>Rate yourself (1 low, 3 high)</strong></p>` +
    ['clarity', 'pace', 'no fillers'].map(k => `<label>${k} <select data-r="${k}"><option>1</option><option>2</option><option selected>3</option></select></label> `).join('');
  if (step === 'concept' || step === 'business') {
    const c = day[step];
    body = `<h2>${esc(c.title)}</h2><p>${esc(c.explanation)}</p><p><strong>${esc(c.check.question)}</strong></p>` +
      c.check.options.map((o, k) => `<button class="opt" data-k="${k}">${esc(o)}</button>`).join('');
  }
  if (step === 'combined') body = `<h2>${esc(day.combined.title)}</h2><p>${esc(day.combined.instructions)}</p>`;
  app.innerHTML = `<div class="bar"><i style="width:${pct}%"></i></div><div class="card"><div class="step">Day ${day.day}: ${esc(day.theme)} · ${step}</div>${body}${step === 'concept' || step === 'business' ? '' : '<button id="go">Done, next</button>'}</div>`;
  const go = document.getElementById('go');
  if (go) go.onclick = () => {
    if (step === 'drill') {
      const r = {}; app.querySelectorAll('[data-r]').forEach(x => r[x.dataset.r] = +x.value);
      state = { ...state, assessments: [...(state.assessments || []), { day: day.day, ...r }] }; save(localStorage, state);
    }
    run(day, i + 1, answers);
  };
  app.querySelectorAll('.opt').forEach(b => b.onclick = () => {
    const k = +b.dataset.k, c = day[step].check;
    app.querySelectorAll('.opt').forEach(x => { x.disabled = true; if (+x.dataset.k === c.answer) x.classList.add('good'); });
    if (k !== c.answer) b.classList.add('bad');
    setTimeout(() => run(day, i + 1, [...answers, k]), 900);
  });
}
function done(day, answers) {
  state = recordCompletion(state); save(localStorage, state); refreshStreak();
  const score = scoreQuiz([day.concept.check, day.business.check], answers);
  app.innerHTML = `${nav()}<div class="card"><h2>Day ${day.day} complete</h2><p>Quiz: ${score}/2. Streak: ${state.streak}.</p></div>`; wireNav();
}
start();
