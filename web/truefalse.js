// True or false speed round and Typed answers. DOM based, brand tokens only, shared game shell and result panel.
import { esc, gameShell, showResult } from './game-ui.js';
import { TF_SECONDS, TF_WRONG_PENALTY, tfPoints, tfJudge } from '../src/games/truefalse.mjs';
import { judgeTyped, patternOf, typedPoints, firstLetterHint } from '../src/games/typed.mjs';

// ---- True or false: 40 seconds, combo points, wrong answers cost time. Keys: T or Right arrow = true, F or Left arrow = false.
export function playTrueFalse(container, round, onDone, api = {}) {
  if (!round.length) { container.innerHTML = gameShell('True or false', 'Finish a few lessons first (or pick a track) so there are real questions to judge.', ''); container.querySelector('#gquit').onclick = () => onDone(0); return; }
  let i = 0, score = 0, streak = 0, right = 0, asked = 0, left = TF_SECONDS, penalty = 0, running = false, alive = true, locked = false, raf = 0, t0 = 0, lastShown = -1;
  container.innerHTML = gameShell('True or false', `${TF_SECONDS} seconds. Is the proposed answer right? Wrong answers cost ${TF_WRONG_PENALTY}s. Keys: T or F.`, '<div class="timer" aria-hidden="true"><i id="tbar"></i></div><div id="stage" class="fast"><button id="go">Start the round</button></div>');
  const stage = container.querySelector('#stage'), msg = container.querySelector('#gmsg'), stats = container.querySelector('#gstats'), bar = container.querySelector('#tbar'), timer = container.querySelector('.timer');
  const mult = () => tfPoints(streak) / 10;
  const hud = bump => { stats.innerHTML = `<span>Score <b>${score}</b></span><span>Combo <b class="combo ${bump ? 'pulse' : ''}">x${mult()}</b></span><span>Time <b>${Math.ceil(left)}</b></span>`; };
  const stop = () => { alive = false; running = false; cancelAnimationFrame(raf); document.removeEventListener('keydown', key); observer.disconnect(); };
  container.querySelector('#gquit').onclick = () => { stop(); onDone(score); };
  const tick = t => {
    if (!alive) return; left = Math.max(0, TF_SECONDS - (t - t0) / 1000 - penalty); bar.style.transform = `scaleX(${left / TF_SECONDS})`; timer.classList.toggle('low', left < 10);
    if (Math.ceil(left) !== lastShown) { lastShown = Math.ceil(left); hud(); }
    if (left <= 0) return end(); raf = requestAnimationFrame(tick);
  };
  function ask() {
    const q = round[i % round.length]; locked = false;
    stage.innerHTML = `<div class="step">${esc(q.title)}</div><p class="big-prompt">${esc(q.question)}</p><p class="tf-answer"><span class="muted">Proposed answer:</span> <strong>${esc(q.proposed)}</strong></p>
      <div class="row tf-row"><button class="opt tf" data-v="1"><span class="muted">T</span>&nbsp; True</button><button class="opt tf" data-v="0"><span class="muted">F</span>&nbsp; False</button></div>`;
    stage.querySelectorAll('.tf').forEach(b => b.onclick = () => judge(b.dataset.v === '1'));
  }
  function judge(said) {
    if (locked || !running) return; locked = true; asked++;
    const q = round[i % round.length], ok = tfJudge(q, said);
    stage.querySelectorAll('.tf').forEach(x => { x.disabled = true; if ((x.dataset.v === '1') === q.truth) x.classList.add('good'); });
    if (ok) { right++; score += tfPoints(streak); streak++; msg.textContent = 'Right!'; }
    else { stage.querySelector(`.tf[data-v="${said ? 1 : 0}"]`).classList.add('bad'); streak = 0; penalty += TF_WRONG_PENALTY; msg.textContent = q.truth ? 'That answer was right.' : `Not that one. The answer is: ${q.correct}.`; }
    hud(ok && streak % 3 === 0 && streak > 0);
    i++; setTimeout(() => { if (alive && running) { if (i >= round.length) end(); else ask(); } }, ok ? 260 : 1100);
  }
  const key = e => {
    if (!running || e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
    const k = e.key.toLowerCase(); if (k === 't' || k === 'arrowright') judge(true); else if (k === 'f' || k === 'arrowleft') judge(false);
  };
  document.addEventListener('keydown', key);
  container.querySelector('#go').onclick = () => { running = true; msg.textContent = 'Go!'; t0 = performance.now(); ask(); hud(); raf = requestAnimationFrame(tick); };
  function end() {
    if (!alive) return; stop(); const rec = api.record ? api.record(score) : {};
    showResult(container, { title: 'True or false', score, max: Math.max(score, 300), rec, again: api.again, onDone, doneLabel: api.again ? 'Back to games' : 'Continue', lines: [`${right} of ${asked} judged right in ${TF_SECONDS} seconds`] });
  }
  const observer = new MutationObserver(() => { if (!container.isConnected || !document.body.contains(container.firstElementChild)) stop(); });
  observer.observe(container, { childList: true });
  hud();
}

// ---- Typed answers: type the hidden term. Hint shows the first letter and costs a point. Enter submits.
export function playTyped(container, round, onDone, api = {}) {
  if (round.length < 3) { container.innerHTML = gameShell('Typed answers', 'There are not enough terms yet. Finish a few Daily sessions or lessons and try again.', ''); container.querySelector('#gquit').onclick = () => onDone(0); return; }
  let i = 0, score = 0, hints = 0, exact = 0;
  const max = round.length * 2;
  container.innerHTML = gameShell('Typed answers', 'Type the term that fits. Case and small typos are fine. A hint costs a point.', '<div id="stage"></div>');
  const stage = container.querySelector('#stage'), msg = container.querySelector('#gmsg'), stats = container.querySelector('#gstats');
  container.querySelector('#gquit').onclick = () => onDone(score);
  const hud = () => stats.innerHTML = `<span>Question <b>${Math.min(i + 1, round.length)}</b>/${round.length}</span><span>Score <b>${score}</b></span>`;
  function draw() {
    if (i >= round.length) { const rec = api.record ? api.record(score) : {}; return showResult(container, { title: 'Typed answers', score, max, rec, again: api.again, onDone, doneLabel: api.again ? 'Back to games' : 'Continue', lines: [`${exact} typed perfectly, ${hints} ${hints === 1 ? 'hint' : 'hints'} used`] }); }
    const q = round[i]; hud(); let used = false; msg.textContent = 'Type the term that fits.';
    stage.innerHTML = `<div class="step">${esc(q.source)}</div><p class="big-prompt">${esc(q.prompt)}</p><p class="muted" id="pat">Letters per word: ${esc(patternOf(q.term))}</p>
      <form id="tf" autocomplete="off"><label class="muted blk" for="ta">Your answer</label><input id="ta" type="text" autocomplete="off" autocapitalize="off" spellcheck="false"><div class="row mt"><button type="submit">Check</button><button type="button" class="ghost" id="hint">Hint: first letter</button><button type="button" class="ghost" id="skip">Skip</button></div></form><div id="out" role="status" aria-live="polite"></div>`;
    const inp = stage.querySelector('#ta'); inp.focus({ preventScroll: true });
    const finish = (verdict, said) => {
      const pts = typedPoints(verdict, used); score += pts; if (verdict === 'exact' && !used) exact++;
      stage.querySelectorAll('#tf input, #tf button').forEach(x => x.disabled = true);
      const good = verdict !== 'wrong';
      stage.querySelector('#out').innerHTML = `<div class="feedback ${good ? 'ok' : 'no'}">${good ? (verdict === 'close' ? `Close enough. The exact term is <strong>${esc(q.term)}</strong>.` : 'Correct!') : `${said ? 'Not quite. ' : ''}The term is <strong>${esc(q.term)}</strong>.`}${used && good ? ' (hint used, 1 point)' : ''}</div>`;
      hud(); const nx = document.createElement('button'); nx.textContent = i + 1 >= round.length ? 'Finish' : 'Next'; nx.onclick = () => { i++; draw(); }; stage.appendChild(nx); nx.focus({ preventScroll: true });
    };
    stage.querySelector('#tf').onsubmit = e => { e.preventDefault(); if (!inp.value.trim()) { inp.focus(); return; } finish(judgeTyped(inp.value, q.term), inp.value); };
    stage.querySelector('#hint').onclick = e => { if (used) return; used = true; hints++; e.target.disabled = true; stage.querySelector('#pat').textContent = `Letters per word: ${patternOf(q.term)}. Starts with ${firstLetterHint(q.term)}.`; inp.focus(); };
    stage.querySelector('#skip').onclick = () => finish('wrong', '');
  }
  hud(); draw();
}
