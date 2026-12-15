// Shared game UI: end-of-game result panel with an animated score ring. DOM based, brand tokens only.
import { celebrate } from './celebrate.js';
export const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const REDUCED = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export function scoreRing(score, max) {
  const R = 54, C = +(2 * Math.PI * R).toFixed(2), off = +(C * (1 - (max ? Math.min(1, score / max) : 0))).toFixed(2);
  return `<svg class="score-ring" viewBox="0 0 140 140" role="img" aria-label="${score} of ${max}"><defs><linearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="var(--logo-ring-start)"/><stop offset=".5" stop-color="var(--logo-ring-mid)"/><stop offset="1" stop-color="var(--logo-ring-end)"/></linearGradient></defs><circle class="track" cx="70" cy="70" r="${R}" fill="none" stroke-width="10"/><circle class="arc" cx="70" cy="70" r="${R}" fill="none" stroke-width="10" style="--full:${C};--off:${off}"/><text x="70" y="77" text-anchor="middle" font-size="30">${score}</text><text x="70" y="97" text-anchor="middle" font-size="12" style="fill:var(--muted);font-weight:400">of ${max}</text></svg>`;
}
const verdict = r => (r >= 0.9 ? 'Brilliant' : r >= 0.7 ? 'Strong round' : r >= 0.4 ? 'Solid effort' : 'Keep practicing');
// opts: { title, score, max, rec:{best,isNew}, again, onDone, doneLabel, lines:[extra text] }
export function showResult(container, o) {
  const { title, score, max, rec = {}, again, onDone, doneLabel = 'Done', lines = [] } = o;
  container.innerHTML = `<div class="view"><div class="card hero result"><div class="step">Brain game · ${esc(title)}</div>${scoreRing(score, max)}<h2>${verdict(max ? score / max : 0)}</h2>
    ${lines.map(l => `<p class="muted">${esc(l)}</p>`).join('')}
    <p class="best">${rec.isNew && score > 0 ? '<span class="new-best">New best!</span> ' : ''}Best: <b>${rec.best ?? score}</b></p>
    <div class="row" style="justify-content:center">${again ? '<button id="again">Play again</button>' : ''}<button id="gdone" class="${again ? 'ghost' : ''}">${esc(doneLabel)}</button></div></div></div>`;
  const ring = container.querySelector('.score-ring');
  if (rec.isNew && score > 0 && ring && !REDUCED()) setTimeout(() => { const b = ring.getBoundingClientRect(); celebrate('badge', { at: { x: b.left + b.width / 2, y: b.top + b.height / 2 } }); }, 650);
  const a = container.querySelector('#again'); if (a) a.onclick = again;
  container.querySelector('#gdone').onclick = () => onDone(score);
  (a || container.querySelector('#gdone')).focus({ preventScroll: true });
}
export const gameShell = (title, hint, body, quit = 'Quit') => `<div class="view"><div class="card"><div class="step">Brain game · ${esc(title)}</div><p id="gmsg" class="muted" role="status">${hint}</p><div class="stats" id="gstats"></div>${body}<div><button id="gquit" class="ghost">${quit}</button></div></div></div>`;
