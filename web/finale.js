// Boss review and Daily mixed bag. DOM based, brand tokens only, reuses the shared game shell and result screen.
import { fromSpec } from './diagrams.js';
import { esc, REDUCED, gameShell, showResult } from './game-ui.js';
import { mountOrder } from './games3.js';
import { celebrate } from './celebrate.js';
import { bossPassed } from '../src/games/finale.mjs';

const KIND_LABEL = { check: 'Recall', scenario: 'Scenario', label: 'Name the part' };

// One multiple choice question of any kind. onAnswered(right) fires once; the caller adds its own next button via `next`.
function choiceStage(stage, msg, q, { next, nextLabel, onAnswered }) {
  const body = q.kind === 'label'
    ? `<div class="step">${KIND_LABEL.label} · from the lesson: ${esc(q.lessonTitle)}</div><div id="fig">${fromSpec(q.spec, q.index)}</div>`
    : q.kind === 'scenario'
      ? `<div class="learn-block ex"><div class="step">Scenario</div>${esc(q.prompt)}</div>`
      : `<div class="step">${KIND_LABEL.check} · ${esc(q.lessonTitle)}</div><p><strong>${esc(q.question)}</strong></p>`;
  msg.textContent = q.kind === 'label' ? 'Which label belongs where the ? is?' : q.kind === 'scenario' ? 'Which idea does this scenario show?' : 'Pick the best answer.';
  stage.innerHTML = `${body}${q.options.map((o, k) => `<button class="opt" data-k="${k}">${esc(o)}</button>`).join('')}`;
  stage.querySelectorAll('.opt').forEach(b => b.onclick = () => {
    const right = +b.dataset.k === q.answer;
    stage.querySelectorAll('.opt').forEach(x => { x.disabled = true; if (+x.dataset.k === q.answer) x.classList.add('good'); });
    if (!right) b.classList.add('bad');
    if (q.kind === 'label') stage.querySelector('#fig').innerHTML = fromSpec(q.spec);
    msg.textContent = right ? 'Correct!' : `Not quite. It was: ${q.options[q.answer]}.`;
    onAnswered(right);
    const nx = document.createElement('button'); nx.textContent = nextLabel; nx.onclick = next; stage.appendChild(nx); nx.focus({ preventScroll: true });
  });
}

const hpBar = () => '<div class="boss-hp" role="img" aria-label="Boss health"><i style="width:100%"></i></div>';
function setHp(container, left, total) {
  const i = container.querySelector('.boss-hp i'); if (!i) return;
  i.style.width = `${total ? Math.max(0, (left / total) * 100) : 0}%`;
  i.classList.remove('hit'); void i.offsetWidth; i.classList.add('hit');
}

// plan = bossPlan(track, sets). api.bossDone(score, total, passed) saves the result; api.again restarts.
export function playBoss(container, track, plan, onDone, api = {}) {
  const steps = [];
  if (plan.order) steps.push({ type: 'order', r: plan.order });
  for (const q of plan.labels) steps.push({ type: 'q', q });
  for (const q of plan.scenarios) steps.push({ type: 'q', q });
  if (plan.total < 4) { container.innerHTML = gameShell('Boss review', 'This track does not have enough material for a boss yet.', ''); container.querySelector('#gquit').onclick = () => onDone(0); return; }
  let i = 0, score = 0, done = 0;
  container.innerHTML = gameShell('Boss review', 'Hit the boss with right answers. Order the steps, name the parts, read the scenarios.', `${hpBar()}<div id="stage"></div>`, 'Retreat');
  const stage = container.querySelector('#stage'), msg = container.querySelector('#gmsg'), stats = container.querySelector('#gstats');
  container.querySelector('#gquit').onclick = () => onDone(score);
  const hud = () => stats.innerHTML = `<span>Stage <b>${Math.min(i + 1, steps.length)}</b>/${steps.length}</span><span>Hits <b>${score}</b>/${plan.total}</span>`;
  const hit = n => { score += n; done += n; setHp(container, plan.total - score, plan.total); hud(); };
  function draw() {
    if (i >= steps.length) return end();
    const st = steps[i], last = i + 1 >= steps.length; hud();
    if (st.type === 'order') mountOrder(stage, msg, st.r, { nextLabel: last ? 'Finish' : 'Next stage', onChecked: s => { if (s) hit(s); else hud(); }, onNext: () => { i++; draw(); } });
    else choiceStage(stage, msg, st.q, { nextLabel: last ? 'Finish' : 'Next stage', onAnswered: right => { if (right) hit(1); }, next: () => { i++; draw(); } });
  }
  function end() {
    const passed = bossPassed(score, plan.total); if (api.bossDone) api.bossDone(score, plan.total, passed);
    const rec = api.record ? api.record(score) : {};
    showResult(container, { title: 'Boss review', score, max: plan.total, rec, again: api.again, onDone, doneLabel: api.doneLabel || (api.again ? 'Back to games' : 'Continue'),
      lines: [passed ? `Boss defeated: ${track.title}.` : `The boss holds on. ${Math.ceil(plan.total * 0.6)} of ${plan.total} defeats it.`] });
    if (passed && !rec.isNew && !REDUCED()) setTimeout(() => { const r = container.querySelector('.score-ring')?.getBoundingClientRect(); if (r) celebrate('badge', { at: { x: r.left + r.width / 2, y: r.top + r.height / 2 } }); }, 650);
  }
  hud(); draw();
}

export function playMixed(container, questions, onDone, api = {}) {
  if (!questions.length) { container.innerHTML = gameShell('Daily mixed bag', 'Finish three lessons in any track to unlock this. It mixes questions from what you have already learned.', ''); container.querySelector('#gquit').onclick = () => onDone(0); return; }
  let i = 0, score = 0;
  container.innerHTML = gameShell('Daily mixed bag', 'A bit of everything you have learned.', '<div id="stage"></div>');
  const stage = container.querySelector('#stage'), msg = container.querySelector('#gmsg'), stats = container.querySelector('#gstats');
  container.querySelector('#gquit').onclick = () => onDone(score);
  const hud = () => stats.innerHTML = `<span>Question <b>${Math.min(i + 1, questions.length)}</b>/${questions.length}</span><span>Score <b>${score}</b></span>`;
  function draw() {
    if (i >= questions.length) { const rec = api.record ? api.record(score) : {}; return showResult(container, { title: 'Daily mixed bag', score, max: questions.length, rec, again: api.again, onDone, doneLabel: api.again ? 'Back to games' : 'Continue' }); }
    hud(); choiceStage(stage, msg, questions[i], { nextLabel: i + 1 >= questions.length ? 'Finish' : 'Next', onAnswered: right => { if (right) score++; hud(); }, next: () => { i++; draw(); } });
  }
  draw();
}
