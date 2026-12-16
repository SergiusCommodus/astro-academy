// Phase 12 games, all tied to real content: Timeline (ordering), Vocab sprint (timed), Name the part (diagram labels).
import { timelineRound, scoreTimeline, moveItem } from '../src/games/timeline.mjs';
import { sprintQuestion, pointsFor, comboMultiplier, SPRINT_SECONDS, WRONG_PENALTY } from '../src/games/sprint.mjs';
import { diagramLabelRound } from '../src/games/diagram-label.mjs';
import { fromSpec } from './diagrams.js';
import { esc, REDUCED, gameShell, showResult } from './game-ui.js';

const EASE = 'cubic-bezier(.16,1,.3,1)';
// FLIP: animate list children from their old positions to their new ones.
function flip(list, before) {
  if (REDUCED()) return;
  for (const li of list.children) {
    const old = before.get(li.dataset.id); if (old === undefined || li.classList.contains('drag')) continue;
    const dy = old - li.getBoundingClientRect().top;
    if (Math.abs(dy) > 1) li.animate([{ transform: `translateY(${dy}px)` }, { transform: 'none' }], { duration: 300, easing: EASE });
  }
}
const tops = list => new Map([...list.children].map(li => [li.dataset.id, li.getBoundingClientRect().top]));

// ---- Timeline sequencing
// mountOrder draws one ordering round into `stage` (drag, or up/down buttons) and handles checking it. It is shared by the
// Timeline game and the Boss review. o = { nextLabel, onChecked(score, total), onNext() }.
export function mountOrder(stage, msg, r, o) {
  let order = [...r.items], checked = false;
  const slot = (it, i, n) => `<li class="slot" data-id="${esc(it.label)}" style="--n:${i}"><span class="num">${i + 1}</span><span class="txt">${esc(it.label)}<span class="when" hidden>${esc(it.when || '')}</span></span>
    <span class="mv"><button type="button" class="up" aria-label="Move up: ${esc(it.label)}" ${i === 0 ? 'disabled' : ''}>▲</button><button type="button" class="dn" aria-label="Move down: ${esc(it.label)}" ${i === n - 1 ? 'disabled' : ''}>▼</button></span><span class="grip" aria-hidden="true">⠿</span></li>`;
  const renumber = list => [...list.children].forEach((li, i) => { li.querySelector('.num').textContent = i + 1; li.querySelector('.up').disabled = i === 0; li.querySelector('.dn').disabled = i === list.children.length - 1; });
  stage.innerHTML = `<h3>${esc(r.title)}</h3><ol class="slots" id="slots">${order.map((it, i) => slot(it, i, order.length)).join('')}</ol><button id="check">Check order</button>`;
  msg.textContent = r.kind === 'dates' ? 'Which came first? Earliest at the top.' : 'What happens first? Step one at the top.';
  const list = stage.querySelector('#slots');
  const syncOrder = () => { order = [...list.children].map(li => r.items.find(x => x.label === li.dataset.id)); };
  const swap = (li, dir) => {
    const sib = dir < 0 ? li.previousElementSibling : li.nextElementSibling; if (!sib) return;
    const before = tops(list); dir < 0 ? list.insertBefore(li, sib) : list.insertBefore(sib, li); renumber(list); syncOrder(); flip(list, before);
  };
  list.querySelectorAll('li').forEach(li => {
    li.querySelector('.up').onclick = () => { if (!checked) { swap(li, -1); li.querySelector('.up').focus(); } };
    li.querySelector('.dn').onclick = () => { if (!checked) { swap(li, 1); li.querySelector('.dn').focus(); } };
    const grip = li.querySelector('.grip');
    grip.onpointerdown = e => {
      if (checked) return; e.preventDefault(); grip.setPointerCapture(e.pointerId);
      let startY = e.clientY; li.classList.add('drag');
      const move = ev => {
        li.style.transform = `translateY(${ev.clientY - startY}px)`;
        const ctr = el => { const r = el.getBoundingClientRect(); return r.top + r.height / 2; };
        const hop = (sib, upward) => { const oldTop = li.getBoundingClientRect().top, before = tops(list); upward ? list.insertBefore(li, sib) : list.insertBefore(sib, li); startY += li.getBoundingClientRect().top - oldTop; li.style.transform = `translateY(${ev.clientY - startY}px)`; renumber(list); flip(list, before); };
        for (let guard = 0; guard < 8; guard++) { // a fast drag can pass several rows in one event
          const mid = ctr(li), prev = li.previousElementSibling, next = li.nextElementSibling;
          if (prev && mid < ctr(prev)) hop(prev, true); else if (next && mid > ctr(next)) hop(next, false); else break;
        }
      };
      const up = () => {
        grip.removeEventListener('pointermove', move); grip.removeEventListener('pointerup', up); grip.removeEventListener('pointercancel', up);
        const dy = parseFloat(li.style.transform.replace(/[^-\d.]/g, '')) || 0; li.classList.remove('drag'); li.style.transform = '';
        if (!REDUCED() && Math.abs(dy) > 1) li.animate([{ transform: `translateY(${dy}px)` }, { transform: 'none' }], { duration: 260, easing: EASE });
        syncOrder();
      };
      grip.addEventListener('pointermove', move); grip.addEventListener('pointerup', up); grip.addEventListener('pointercancel', up);
    };
  });
  stage.querySelector('#check').onclick = () => {
    checked = true; const s = scoreTimeline(r, order); o.onChecked(s, r.answer.length);
    [...list.children].forEach((li, i) => { li.classList.add(order[i].label === r.answer[i].label ? 'right' : 'wrong'); li.querySelectorAll('.mv button').forEach(b => b.disabled = true); li.querySelector('.grip').style.visibility = 'hidden'; });
    msg.textContent = s === r.answer.length ? 'Perfect order!' : `${s} of ${r.answer.length} in the right place. Watch them slide into place.`;
    stage.querySelector('#check').remove();
    const settle = () => {
      const before = tops(list);
      r.answer.forEach(it => list.appendChild([...list.children].find(li => li.dataset.id === it.label)));
      [...list.children].forEach((li, i) => { li.querySelector('.num').textContent = i + 1; const w = li.querySelector('.when'); if (w.textContent) w.hidden = false; });
      flip(list, before);
      const nx = document.createElement('button'); nx.textContent = o.nextLabel; nx.onclick = o.onNext; stage.appendChild(nx); nx.focus({ preventScroll: true });
    };
    s === r.answer.length ? settle() : setTimeout(settle, REDUCED() ? 0 : 900);
  };
}

export function playTimeline(container, sets, onDone, api = {}) {
  const ROUNDS = 3; let round = 0, score = 0, max = 0, used = null, r;
  container.innerHTML = gameShell('Timeline', 'Put them in order, earliest or first at the top.', '<div id="stage"></div>');
  const stage = container.querySelector('#stage'), msg = container.querySelector('#gmsg'), stats = container.querySelector('#gstats');
  container.querySelector('#gquit').onclick = () => onDone(score);
  const hud = () => stats.innerHTML = `<span>Round <b>${Math.min(round + 1, ROUNDS)}</b>/${ROUNDS}</span><span>Score <b>${score}</b></span>`;
  function start() {
    r = timelineRound(sets, Math.random, 5, used); used = r.id; hud();
    mountOrder(stage, msg, r, { nextLabel: round + 1 >= ROUNDS ? 'Finish' : 'Next timeline', onChecked: (s, n) => { score += s; max += n; hud(); }, onNext: () => { round++; if (round >= ROUNDS) end(); else start(); } });
  }
  function end() { const rec = api.record ? api.record(score) : {}; showResult(container, { title: 'Timeline', score, max, rec, again: api.again, onDone, doneLabel: api.again ? 'Back to games' : 'Continue' }); }
  hud(); start();
}

// ---- Vocab sprint
export function playSprint(container, words, onDone, api = {}) {
  if (words.length < 4) { container.innerHTML = gameShell('Vocab sprint', 'Finish a few daily sessions to unlock the sprint.', ''); container.querySelector('#gquit').onclick = () => onDone(0); return; }
  let score = 0, streak = 0, asked = 0, right = 0, left = SPRINT_SECONDS, last = null, q = null, running = false, raf = 0, t0 = 0, alive = true, locked = false;
  container.innerHTML = gameShell('Vocab sprint', `${SPRINT_SECONDS} seconds. Pick the word for the meaning or the sentence. Wrong answers cost ${WRONG_PENALTY}s.`, '<div class="timer" aria-hidden="true"><i id="tbar"></i></div><div id="stage" class="fast"><button id="go">Start sprint</button></div>');
  const stage = container.querySelector('#stage'), msg = container.querySelector('#gmsg'), stats = container.querySelector('#gstats'), bar = container.querySelector('#tbar'), timer = container.querySelector('.timer');
  const hud = bump => { stats.innerHTML = `<span>Score <b>${score}</b></span><span>Combo <b class="combo ${bump ? 'pulse' : ''}">x${comboMultiplier(streak)}</b></span><span>Time <b>${Math.ceil(left)}</b></span>`; };
  container.querySelector('#gquit').onclick = () => { alive = false; cancelAnimationFrame(raf); onDone(score); };
  const tick = t => {
    if (!alive) return; left = Math.max(0, SPRINT_SECONDS - (t - t0) / 1000 - penalty); bar.style.transform = `scaleX(${left / SPRINT_SECONDS})`; timer.classList.toggle('low', left < 10);
    if (Math.ceil(left) !== lastShown) { lastShown = Math.ceil(left); hud(); }
    if (left <= 0) return end(); raf = requestAnimationFrame(tick);
  };
  let penalty = 0, lastShown = -1;
  function ask() {
    q = sprintQuestion(words, Math.random, last); last = q.term; locked = false;
    stage.innerHTML = `<div class="step">${q.type === 'blank' ? 'Fill the blank' : 'Which word means'}</div><p class="big-prompt">${esc(q.prompt)}</p>${q.options.map((o, k) => `<button class="opt" data-k="${k}"><span class="muted">${k + 1}</span>&nbsp; ${esc(o)}</button>`).join('')}`;
    stage.querySelectorAll('.opt').forEach(b => b.onclick = () => pick(+b.dataset.k));
  }
  function pick(k) {
    if (locked || !running) return; locked = true; asked++;
    const ok = k === q.answer; stage.querySelectorAll('.opt').forEach(x => { x.disabled = true; if (+x.dataset.k === q.answer) x.classList.add('good'); });
    if (ok) { right++; score += pointsFor(streak); streak++; } else { stage.querySelector(`.opt[data-k="${k}"]`).classList.add('bad'); streak = 0; penalty += WRONG_PENALTY; }
    hud(ok && streak % 3 === 0 && streak > 0); setTimeout(() => { if (alive && running) ask(); }, ok ? 260 : 750);
  }
  const key = e => { if (running && /^[1-4]$/.test(e.key)) pick(+e.key - 1); };
  document.addEventListener('keydown', key);
  container.querySelector('#go').onclick = () => { running = true; msg.textContent = 'Go!'; t0 = performance.now(); ask(); hud(); raf = requestAnimationFrame(tick); };
  function end() {
    running = false; alive = false; document.removeEventListener('keydown', key); const rec = api.record ? api.record(score) : {};
    showResult(container, { title: 'Vocab sprint', score, max: Math.max(score, 250), rec, again: api.again, onDone, doneLabel: api.again ? 'Back to games' : 'Continue', lines: [`${right} of ${asked} right in ${SPRINT_SECONDS} seconds`] });
  }
  const observer = new MutationObserver(() => { if (!document.body.contains(container.firstElementChild) || !container.isConnected) { alive = false; cancelAnimationFrame(raf); document.removeEventListener('keydown', key); observer.disconnect(); } });
  observer.observe(container, { childList: true });
  hud();
}

// ---- Name the part: a lesson diagram with one label hidden
export function playDiagramLabel(container, lessons, onDone, api = {}) {
  const ROUNDS = 8; let i = 0, score = 0, seen = new Set();
  const rounds = [];
  for (let n = 0; n < ROUNDS * 4 && rounds.length < ROUNDS; n++) { const r = diagramLabelRound(lessons); if (r && !seen.has(r.lessonId)) { seen.add(r.lessonId); rounds.push(r); } }
  if (!rounds.length) { container.innerHTML = gameShell('Name the part', 'This track has no labelable diagrams yet. Try another track.', ''); container.querySelector('#gquit').onclick = () => onDone(0); return; }
  container.innerHTML = gameShell('Name the part', 'Which label belongs where the ? is?', '<div id="stage"></div>');
  const stage = container.querySelector('#stage'), msg = container.querySelector('#gmsg'), stats = container.querySelector('#gstats');
  container.querySelector('#gquit').onclick = () => onDone(score);
  const hud = () => stats.innerHTML = `<span>Diagram <b>${Math.min(i + 1, rounds.length)}</b>/${rounds.length}</span><span>Score <b>${score}</b></span>`;
  function draw() {
    if (i >= rounds.length) { const rec = api.record ? api.record(score) : {}; return showResult(container, { title: 'Name the part', score, max: rounds.length, rec, again: api.again, onDone, doneLabel: api.again ? 'Back to games' : 'Continue' }); }
    const r = rounds[i]; hud(); msg.textContent = 'Which label belongs where the ? is?';
    stage.innerHTML = `<div class="step">From the lesson: ${esc(r.lessonTitle)}</div><div id="fig">${fromSpec(r.spec, r.index)}</div>${r.options.map((o, k) => `<button class="opt" data-k="${k}">${esc(o)}</button>`).join('')}`;
    stage.querySelectorAll('.opt').forEach(b => b.onclick = () => {
      const ok = +b.dataset.k === r.answer; if (ok) score++;
      stage.querySelectorAll('.opt').forEach(x => { x.disabled = true; if (+x.dataset.k === r.answer) x.classList.add('good'); });
      if (!ok) b.classList.add('bad');
      msg.textContent = ok ? 'Correct!' : `Not quite. It was: ${r.options[r.answer]}.`; hud();
      stage.querySelector('#fig').innerHTML = fromSpec(r.spec); // reveal the whole diagram
      const nx = document.createElement('button'); nx.textContent = i + 1 >= rounds.length ? 'Finish' : 'Next'; nx.onclick = () => { i++; draw(); }; stage.appendChild(nx); nx.focus({ preventScroll: true });
    });
  }
  hud(); draw();
}
