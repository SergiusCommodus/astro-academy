// Content-tied mini games (vanilla JS, DOM based so text stays readable and accessible).
// Each one practices the actual material: vocabulary, worked scenarios, or anatomy labels.
import { wordMatchRound, wordMatchCorrect, scenarioRound, labelRound, roundsOf } from '../src/games/rounds.mjs';
import { REGIONS } from '../src/anatomy-map.mjs';
import { bodyPlain } from './diagrams.js';
import { showResult } from './game-ui.js';
const endGame = (container, o, api, onDone, score, max) => showResult(container, { ...o, score, max, rec: api.record ? api.record(score) : {}, again: api.again, onDone, doneLabel: api.again ? 'Back to games' : 'Continue' });
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const shell = (title, hint, body) => `<div class="view"><div class="card"><div class="step">Brain game · ${esc(title)}</div><p id="gmsg" class="muted" role="status">${hint}</p><div class="stats" id="gstats"></div>${body}<div><button id="gquit" class="ghost">Quit</button></div></div></div>`;

export function playWordMatch(container, words, onDone, api = {}) {
  if (words.length < 3) { container.innerHTML = shell('Word match', 'Finish a few daily sessions to unlock vocabulary matching.', ''); container.querySelector('#gquit').onclick = () => onDone(0); return; }
  const ROUNDS = 3, PER = 4; let round = 0, score = 0, firstTry = new Set(), sel = null, matched = 0, r;
  container.innerHTML = shell('Word match', 'Tap a word, then tap its meaning.', '<div class="board" id="board"></div>');
  const msg = container.querySelector('#gmsg'), board = container.querySelector('#board'), stats = container.querySelector('#gstats');
  const hud = () => stats.innerHTML = `<span>Round <b>${Math.min(round + 1, ROUNDS)}</b>/${ROUNDS}</span><span>Score <b>${score}</b></span>`;
  function draw() {
    r = wordMatchRound(words, PER); matched = 0; sel = null; firstTry = new Set(); hud();
    board.innerHTML = `<div>${r.terms.map(t => `<button class="opt" data-term="${esc(t)}">${esc(t)}</button>`).join('')}</div><div>${r.defs.map(d => `<button class="opt" data-def="${esc(d)}">${esc(d)}</button>`).join('')}</div>`;
    board.querySelectorAll('[data-term]').forEach(b => b.onclick = () => { if (b.disabled) return; board.querySelectorAll('[data-term]').forEach(x => x.classList.remove('sel')); b.classList.add('sel'); sel = b; });
    board.querySelectorAll('[data-def]').forEach(b => b.onclick = () => {
      if (!sel || b.disabled) { msg.textContent = 'Pick a word first.'; return; }
      const term = sel.dataset.term;
      if (wordMatchCorrect(r, term, b.dataset.def)) {
        if (!firstTry.has(term)) score++; const sb = sel; sb.disabled = b.disabled = true; sb.classList.add('good'); b.classList.add('good'); setTimeout(() => { sb.classList.add('done'); b.classList.add('done'); }, 650); sel = null; matched++; msg.textContent = 'Match!'; hud();
        if (matched === r.terms.length) { round++; if (round >= ROUNDS) setTimeout(() => endGame(container, { title: 'Word match' }, api, onDone, score, ROUNDS * PER), 700); else setTimeout(draw, 800); }
      } else { firstTry.add(term); b.classList.add('bad'); setTimeout(() => b.classList.remove('bad'), 450); msg.textContent = 'Not that one. Re-read the meanings.'; }
    });
  }
  container.querySelector('#gquit').onclick = () => onDone(score);
  draw();
}

export function playScenario(container, lessons, onDone, api = {}) {
  const rounds = roundsOf(6, () => scenarioRound(lessons)).filter(Boolean);
  if (!rounds.length) { container.innerHTML = shell('Scenario pick', 'This track needs worked examples before this game works.', ''); container.querySelector('#gquit').onclick = () => onDone(0); return; }
  let i = 0, score = 0;
  container.innerHTML = shell('Scenario pick', 'Which idea does this scenario show?', '<div id="stage"></div>');
  const stage = container.querySelector('#stage'), msg = container.querySelector('#gmsg'), stats = container.querySelector('#gstats');
  const hud = () => stats.innerHTML = `<span>Scenario <b>${Math.min(i + 1, rounds.length)}</b>/${rounds.length}</span><span>Score <b>${score}</b></span>`;
  function draw() {
    if (i >= rounds.length) return endGame(container, { title: 'Scenario pick' }, api, onDone, score, rounds.length);
    const r = rounds[i]; hud();
    stage.innerHTML = `<div class="learn-block ex"><div class="step">Scenario</div>${esc(r.prompt)}</div>${r.options.map((o, k) => `<button class="opt" data-k="${k}">${esc(o)}</button>`).join('')}`;
    stage.querySelectorAll('.opt').forEach(b => b.onclick = () => {
      const right = +b.dataset.k === r.answer; if (right) score++;
      stage.querySelectorAll('.opt').forEach(x => { x.disabled = true; if (+x.dataset.k === r.answer) x.classList.add('good'); });
      if (!right) b.classList.add('bad');
      msg.textContent = right ? 'Correct!' : `Not quite. It shows: ${r.options[r.answer]}.`; hud();
      const nx = document.createElement('button'); nx.textContent = i + 1 >= rounds.length ? 'Finish' : 'Next'; nx.onclick = () => { i++; draw(); }; stage.appendChild(nx); nx.focus({ preventScroll: true });
    });
  }
  container.querySelector('#gquit').onclick = () => onDone(score);
  draw();
}

export function playLabel(container, onDone, api = {}) {
  const rounds = roundsOf(8, () => labelRound(REGIONS));
  let i = 0, score = 0;
  container.innerHTML = shell('Label the body', 'Which muscle is highlighted?', '<div id="stage"></div>');
  const stage = container.querySelector('#stage'), msg = container.querySelector('#gmsg'), stats = container.querySelector('#gstats');
  const hud = () => stats.innerHTML = `<span>Question <b>${Math.min(i + 1, rounds.length)}</b>/${rounds.length}</span><span>Score <b>${score}</b></span>`;
  function draw() {
    if (i >= rounds.length) return endGame(container, { title: 'Label the body' }, api, onDone, score, rounds.length);
    const r = rounds[i]; hud();
    stage.innerHTML = `<div class="diagram">${bodyPlain(r.view, r.regionId)}<figcaption class="muted">${r.view === 'front' ? 'Front' : 'Back'} view</figcaption></div>${r.options.map((o, k) => `<button class="opt" data-k="${k}">${esc(o)}</button>`).join('')}`;
    stage.querySelectorAll('.opt').forEach(b => b.onclick = () => {
      const right = +b.dataset.k === r.answer; if (right) score++;
      stage.querySelectorAll('.opt').forEach(x => { x.disabled = true; if (+x.dataset.k === r.answer) x.classList.add('good'); });
      if (!right) b.classList.add('bad');
      msg.textContent = right ? 'Correct!' : `Not quite. That is the ${r.options[r.answer]}.`; hud();
      const nx = document.createElement('button'); nx.textContent = i + 1 >= rounds.length ? 'Finish' : 'Next'; nx.onclick = () => { i++; draw(); }; stage.appendChild(nx); nx.focus({ preventScroll: true });
    });
  }
  container.querySelector('#gquit').onclick = () => onDone(score);
  draw();
}
