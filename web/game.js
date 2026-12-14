// Canvas mini games (vanilla JS, no dependencies). Motion only, no sound.
// Juice (hover/press states, level-up bursts, win/lose banner) is skipped when prefers-reduced-motion is set,
// and every animation is optional: the games work with plain redraws if requestAnimationFrame never fires.
import { newGame, press, score } from '../src/games/memory.mjs';
import { newFocus, makeRound, judge, focusScore, focusMax, CELLS } from '../src/games/focus.mjs';
const REDUCED = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const COLORS = ['#7C5CFF', '#3FD0F0', '#3FD99A', '#F2C15A'];
const wait = ms => new Promise(r => setTimeout(r, ms));
const shell = (title, hint) => `<div class="card"><div class="step">Brain game · ${title}</div>
  <p id="gmsg" class="muted" role="status">${hint}</p>
  <div class="stats" id="gstats"></div>
  <div class="game-stage"><canvas id="gc" width="320" height="320" aria-label="${title} game board"></canvas><div class="game-banner" id="gbanner" aria-hidden="true"></div></div>
  <div><button id="gquit">Done</button></div></div>`;
// Tiny particle system used for win bursts. Runs on rAF; cleans itself up.
function makeFx(ctx, draw) {
  let ps = [], raf = 0;
  const step = () => {
    draw(); ps = ps.filter(p => p.life > 0);
    for (const p of ps) { p.x += p.vx; p.y += p.vy; p.vy += 0.15; p.life--; ctx.globalAlpha = Math.max(0, p.life / 40); ctx.fillStyle = p.c; ctx.fillRect(p.x, p.y, 5, 5); }
    ctx.globalAlpha = 1;
    raf = ps.length ? requestAnimationFrame(step) : 0;
  };
  return { burst(x, y, n = 28) { if (REDUCED()) return; for (let i = 0; i < n; i++) ps.push({ x, y, vx: (Math.random() - .5) * 8, vy: -Math.random() * 6, life: 30 + Math.random() * 20, c: COLORS[i % 4] }); if (!raf) raf = requestAnimationFrame(step); }, stop() { cancelAnimationFrame(raf); ps = []; } };
}
function banner(el, text) { el.innerHTML = text ? `<b>${text}</b>` : ''; }

export function playMemoryGame(container, onDone) {
  container.innerHTML = `<div class="view">${shell('Sequence memory', 'Watch the tiles, then repeat the order.')}</div>`;
  const canvas = container.querySelector('#gc'), ctx = canvas.getContext('2d'), msg = container.querySelector('#gmsg'), bn = container.querySelector('#gbanner'), stats = container.querySelector('#gstats');
  let state = newGame(), lit = -1, hover = -1, pressed = -1, locked = true, alive = true;
  const rects = [0, 1, 2, 3].map(i => ({ x: (i % 2) * 160 + 8, y: Math.floor(i / 2) * 160 + 8, w: 144, h: 144 }));
  const draw = () => {
    ctx.clearRect(0, 0, 320, 320);
    rects.forEach((r, i) => {
      const on = lit === i, lift = !locked && hover === i && !on ? 0.5 : 0.35;
      ctx.globalAlpha = on ? 1 : lift; ctx.fillStyle = COLORS[i];
      const inset = pressed === i ? 6 : 0;
      ctx.beginPath(); ctx.roundRect(r.x + inset, r.y + inset, r.w - inset * 2, r.h - inset * 2, 16); ctx.fill();
      if (on) { ctx.globalAlpha = 1; ctx.lineWidth = 4; ctx.strokeStyle = '#F2F4FF'; ctx.stroke(); }
    });
    ctx.globalAlpha = 1;
  };
  const fx = makeFx(ctx, draw);
  const hud = () => stats.innerHTML = `<span>Level <b>${state.level}</b></span><span>Best this round <b>${score(state)}</b></span>`;
  async function show() {
    locked = true; hud(); msg.textContent = `Level ${state.level}: watch...`;
    await wait(500);
    for (const t of state.seq) { if (!alive) return; lit = t; draw(); await wait(500); lit = -1; draw(); await wait(200); }
    if (!alive) return; locked = false; msg.textContent = 'Your turn';
  }
  const at = e => { const b = canvas.getBoundingClientRect(), x = (e.clientX - b.left) * 320 / b.width, y = (e.clientY - b.top) * 320 / b.height; return { x, y, t: rects.findIndex(r => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) }; };
  canvas.addEventListener('pointermove', e => { const h = at(e).t; if (h !== hover) { hover = h; draw(); } });
  canvas.addEventListener('pointerleave', () => { hover = -1; pressed = -1; draw(); });
  canvas.addEventListener('pointerup', () => { pressed = -1; draw(); });
  canvas.addEventListener('pointerdown', e => {
    const { t } = at(e);
    if (locked || t < 0) return;
    lit = t; pressed = t; draw(); setTimeout(() => { lit = -1; draw(); }, 150);
    const { state: ns, result } = press(state, t); state = ns; hud();
    if (result === 'wrong') { locked = true; msg.textContent = `Game over. You reached ${score(state)} level(s).`; banner(bn, `Game over · ${score(state)}`); }
    if (result === 'next') { const r = rects[t]; fx.burst(r.x + r.w / 2, r.y + r.h / 2); banner(bn, `Level ${state.level - 1} cleared`); setTimeout(() => banner(bn, ''), 700); show(); }
  });
  container.querySelector('#gquit').onclick = () => { alive = false; fx.stop(); onDone(score(state)); };
  draw(); show();
}

// Focus Tap: a 3x3 grid. Cyan cell = tap fast, amber cell = leave it. 20 rounds.
export function playFocusGame(container, onDone) {
  container.innerHTML = `<div class="view">${shell('Focus tap', 'Tap the cyan cell. Leave the amber cell alone.')}</div>`;
  const canvas = container.querySelector('#gc'), ctx = canvas.getContext('2d'), msg = container.querySelector('#gmsg'), bn = container.querySelector('#gbanner'), stats = container.querySelector('#gstats');
  let state = newFocus(), round = null, flash = null, hover = -1, pressed = -1, alive = true, tapped = false, timer = 0, started = false;
  const S = 93, G = 10; // cell size, gap: 3*93 + 4*10 = 319, fits the 320 canvas
  const cellRect = i => ({ x: G + (i % 3) * (S + G), y: G + Math.floor(i / 3) * (S + G) });
  const draw = () => {
    ctx.clearRect(0, 0, 320, 320);
    for (let i = 0; i < CELLS; i++) {
      const { x, y } = cellRect(i), inset = pressed === i ? 5 : 0;
      let fill = hover === i && round ? '#232840' : '#181B26', stroke = '#2F3550';
      if (round && round.cell === i) { fill = round.kind === 'go' ? '#6FD8FF' : '#F2C15A'; stroke = '#F2F4FF'; }
      if (flash && flash.cell === i) { fill = flash.good ? '#3FD99A' : '#FF8A73'; }
      ctx.fillStyle = fill; ctx.strokeStyle = stroke; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(x + inset, y + inset, S - inset * 2, S - inset * 2, 14); ctx.fill(); ctx.stroke();
    }
  };
  const fx = makeFx(ctx, draw);
  const hud = () => stats.innerHTML = `<span>Round <b>${Math.min(state.round + 1, 20)}</b>/20</span><span>Score <b>${focusScore(state)}</b></span>`;
  const resolve = (didTap) => {
    clearTimeout(timer); if (!round) return;
    const { state: ns, result } = judge(state, round, didTap);
    const good = result === 'hit' || result === 'skip';
    flash = { cell: round.cell, good: didTap ? good : false };
    if (!didTap && good) flash = null;
    if (result === 'hit') { const c = cellRect(round.cell); fx.burst(c.x + S / 2, c.y + S / 2, 14); }
    state = ns; round = null; hud(); draw();
    msg.textContent = { hit: 'Nice!', miss: 'Too slow', 'false-alarm': 'That one was amber', skip: 'Good restraint', over: '' }[result];
    setTimeout(() => { flash = null; draw(); }, 220);
    if (state.over) return finish();
    setTimeout(nextRound, 450);
  };
  function nextRound() {
    if (!alive) return;
    round = makeRound(); tapped = false; draw();
    timer = setTimeout(() => resolve(false), 1100);
  }
  function finish() {
    const sc = focusScore(state);
    msg.textContent = `Finished. Score ${sc} of ${focusMax()}.`;
    banner(bn, sc >= focusMax() * 0.6 ? `Sharp focus · ${sc}` : `Score ${sc}`);
    if (sc >= focusMax() * 0.6) fx.burst(160, 160, 40);
  }
  const at = e => { const b = canvas.getBoundingClientRect(), x = (e.clientX - b.left) * 320 / b.width, y = (e.clientY - b.top) * 320 / b.height; return [...Array(CELLS).keys()].find(i => { const c = cellRect(i); return x >= c.x && x <= c.x + S && y >= c.y && y <= c.y + S; }) ?? -1; };
  canvas.addEventListener('pointermove', e => { const h = at(e); if (h !== hover) { hover = h; draw(); } });
  canvas.addEventListener('pointerleave', () => { hover = -1; pressed = -1; draw(); });
  canvas.addEventListener('pointerup', () => { pressed = -1; draw(); });
  canvas.addEventListener('pointerdown', e => {
    const i = at(e);
    if (!started) { started = true; banner(bn, ''); hud(); nextRound(); return; }
    if (i < 0) return; pressed = i; draw();
    if (round && i === round.cell && !tapped) { tapped = true; resolve(true); }
  });
  container.querySelector('#gquit').onclick = () => { alive = false; clearTimeout(timer); fx.stop(); onDone(focusScore(state)); };
  banner(bn, 'Tap to start'); hud(); draw();
}
export const GAMES = { memory: playMemoryGame, focus: playFocusGame };
