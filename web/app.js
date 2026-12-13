import { recordCompletion, currentStreak, scoreQuiz, load, save } from './progress.mjs';
const app = document.getElementById('app');
const STEPS = ['word', 'drill', 'concept', 'business', 'combined'];
const NUM_DAYS = 5;
let state = load(localStorage);
const next = () => Math.min((state.completed || []).length + 1, NUM_DAYS);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const refreshStreak = () => document.getElementById('streak').textContent = `🔥 ${currentStreak(state)} day streak`;
async function start() {
  refreshStreak();
  const n = next();
  const day = await (await fetch(`../content/days/day${String(n).padStart(2, '0')}.json`)).json();
  run(day, 0, []);
}
function run(day, i, answers) {
  const step = STEPS[i];
  if (!step) return done(day, answers);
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
  app.innerHTML = `<div class="card"><h2>Day ${day.day} complete</h2><p>Quiz: ${score}/2. Streak: ${state.streak}.</p></div>`;
}
start();
