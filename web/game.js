// Canvas mini games (vanilla JS, no dependencies). Motion only, no sound.
// One rAF loop per game eases every visual value (glow, scale, flash) toward its target, so nothing snaps.
// Under prefers-reduced-motion the eased values jump straight to their targets and particles are skipped.
import { newGame, press, score } from '../src/games/memory.mjs';
import { newFocus, makeRound, judge, focusScore, focusMax, CELLS } from '../src/games/focus.mjs';
import { gameShell } from './game-ui.js';
import { token } from './tokens.js';
import { reduced as REDUCED } from './motion.js';
// Brand colors come from the CSS tokens (read once when a game starts, see initColors).
let COLORS = [], INK, SURFACE2, LINE2, FREE, DANGER, CYAN, AMBER, HOVER;
const initColors = () => { COLORS = [token('--logo-ring-mid'), token('--cyan'), token('--free'), token('--amber')]; INK = token('--ink'); SURFACE2 = token('--surface2'); LINE2 = token('--line2'); FREE = token('--free'); DANGER = token('--danger'); CYAN = token('--cyan'); AMBER = token('--amber'); HOVER = token('--line'); };
const wait = ms => new Promise(r => setTimeout(r, ms));
const shell = (title, hint) => gameShell(title, hint, '<div class="game-stage"><canvas id="gc" aria-label="game board"></canvas><div class="game-banner" id="gbanner" aria-hidden="true"></div></div>', 'Done');
const approach = (cur, target, dt, rate = 16) => (REDUCED() ? target : cur + (target - cur) * (1 - Math.exp(-dt * rate)));
function setupCanvas(canvas) {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = canvas.height = 320 * dpr; canvas.style.width = '320px';
  const ctx = canvas.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); return ctx;
}
// Particle bursts drawn inside the game loop.
function makeParticles() {
  let ps = [];
  return {
    burst(x, y, n = 24, colors = COLORS) { if (REDUCED()) return; for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, s = 60 + Math.random() * 240; ps.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 60, life: 0.5 + Math.random() * 0.5, age: 0, c: colors[i % colors.length], r: 2 + Math.random() * 2.5 }); } },
    step(dt, ctx) { ps = ps.filter(p => (p.age += dt) < p.life); for (const p of ps) { p.vy += 380 * dt; p.vx *= Math.pow(0.3, dt); p.x += p.vx * dt; p.y += p.vy * dt; const k = 1 - p.age / p.life; ctx.save(); ctx.globalAlpha = k; ctx.fillStyle = p.c; ctx.shadowColor = p.c; ctx.shadowBlur = 8; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (0.4 + k * 0.6), 0, 6.28); ctx.fill(); ctx.restore(); } },
    clear() { ps = []; },
  };
}
function runLoop(frame, el, onGone) {
  let raf = 0, last = performance.now(), on = true;
  const tick = t => { if (!on) return; if (!el.isConnected) { on = false; if (onGone) onGone(); return; } const dt = Math.min(0.05, (t - last) / 1000); last = t; frame(dt, t); raf = requestAnimationFrame(tick); };
  raf = requestAnimationFrame(tick);
  return () => { on = false; cancelAnimationFrame(raf); };
}
function banner(el, text) { el.innerHTML = text ? `<b>${text}</b>` : ''; }
const rrect = (ctx, x, y, w, h, r) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); };

export function playMemoryGame(container, onDone, api = {}) {
  initColors();
  container.innerHTML = shell('Sequence memory', 'Watch the tiles, then repeat the order. Tap the tiles, or press 1 to 4 (top left, top right, bottom left, bottom right).');
  const canvas = container.querySelector('#gc'), ctx = setupCanvas(canvas), msg = container.querySelector('#gmsg'), bn = container.querySelector('#gbanner'), stats = container.querySelector('#gstats');
  let state = newGame(), lit = -1, hover = -1, pressed = -1, locked = true, alive = true, over = false;
  const glow = [0, 0, 0, 0], press01 = [0, 0, 0, 0], fx = makeParticles();
  const rects = [0, 1, 2, 3].map(i => ({ x: (i % 2) * 160 + 8, y: Math.floor(i / 2) * 160 + 8, w: 144, h: 144 }));
  const stop = runLoop(dt => {
    ctx.clearRect(0, 0, 320, 320);
    rects.forEach((r, i) => {
      glow[i] = approach(glow[i], lit === i ? 1 : (!locked && hover === i ? 0.3 : 0), dt, lit === i ? 30 : 12);
      press01[i] = approach(press01[i], pressed === i ? 1 : 0, dt, 30);
      const g = glow[i], inset = press01[i] * 7 - g * 2;
      ctx.save(); ctx.globalAlpha = 0.3 + 0.7 * g; ctx.fillStyle = COLORS[i]; ctx.shadowColor = COLORS[i]; ctx.shadowBlur = 30 * g;
      rrect(ctx, r.x + inset, r.y + inset, r.w - inset * 2, r.h - inset * 2, 18); ctx.fill(); ctx.restore();
      if (g > 0.55) { ctx.save(); ctx.globalAlpha = (g - 0.55) * 2.2; ctx.lineWidth = 3; ctx.strokeStyle = INK; rrect(ctx, r.x + inset, r.y + inset, r.w - inset * 2, r.h - inset * 2, 18); ctx.stroke(); ctx.restore(); }
    });
    fx.step(dt, ctx);
  }, canvas, () => { alive = false; });
  const hud = () => stats.innerHTML = `<span>Level <b>${state.level}</b></span><span>Cleared <b>${score(state)}</b></span>`;
  async function show() {
    locked = true; hud(); msg.textContent = `Level ${state.level}: watch...`;
    await wait(500);
    for (const t of state.seq) { if (!alive) return; lit = t; await wait(480); lit = -1; await wait(200); }
    if (!alive) return; locked = false; msg.textContent = 'Your turn';
  }
  const at = e => { const b = canvas.getBoundingClientRect(), x = (e.clientX - b.left) * 320 / b.width, y = (e.clientY - b.top) * 320 / b.height; return rects.findIndex(r => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h); };
  canvas.addEventListener('pointermove', e => { hover = at(e); });
  canvas.addEventListener('pointerleave', () => { hover = -1; pressed = -1; });
  canvas.addEventListener('pointerup', () => { pressed = -1; });
  const tapTile = t => {
    if (locked || t < 0 || !alive) return;
    lit = t; pressed = t; setTimeout(() => { lit = -1; }, 160);
    const { state: ns, result } = press(state, t); state = ns; hud();
    if (result === 'wrong') { locked = true; over = true; const rec = api.record ? api.record(score(state)) : null; msg.textContent = `Game over. ${score(state) === 0 ? 'You did not clear a level this time.' : `You cleared ${score(state)} ${score(state) === 1 ? 'level' : 'levels'}.`}${rec && rec.isNew && score(state) > 0 ? ' New best!' : ''}`; banner(bn, `Game over · ${score(state)}`); fx.burst(rects[t].x + 72, rects[t].y + 72, 14, [DANGER]); }
    if (result === 'next') { const r = rects[t]; fx.burst(r.x + r.w / 2, r.y + r.h / 2); banner(bn, `Level ${state.level - 1} cleared`); setTimeout(() => banner(bn, ''), 750); show(); }
    setTimeout(() => { if (pressed === t) pressed = -1; }, 160);
  };
  canvas.addEventListener('pointerdown', e => tapTile(at(e)));
  const keys = e => { if (e.ctrlKey || e.metaKey || e.altKey || !alive) return; if (/^[1-4]$/.test(e.key)) { e.preventDefault(); tapTile(+e.key - 1); } };
  document.addEventListener('keydown', keys);
  const unkey = () => document.removeEventListener('keydown', keys);
  canvas.tabIndex = 0; canvas.setAttribute('role', 'application'); canvas.setAttribute('aria-label', 'Sequence memory board. Press 1 to 4 to tap a tile.');
  container.querySelector('#gquit').onclick = () => { alive = false; unkey(); stop(); fx.clear(); onDone(score(state)); };
  new MutationObserver((_, ob) => { if (!canvas.isConnected) { unkey(); ob.disconnect(); } }).observe(container, { childList: true, subtree: true });
  show();
  void over;
}

// Focus Tap: a 3x3 grid. Cyan cell = tap fast, amber cell = leave it. 20 rounds.
export function playFocusGame(container, onDone, api = {}) {
  initColors();
  container.innerHTML = shell('Focus tap', 'Tap the cyan cell. Leave the amber cell alone. Keyboard: Enter starts, keys 1 to 9 tap the grid in reading order.');
  const canvas = container.querySelector('#gc'), ctx = setupCanvas(canvas), msg = container.querySelector('#gmsg'), bn = container.querySelector('#gbanner'), stats = container.querySelector('#gstats');
  let state = newFocus(), round = null, flash = null, hover = -1, pressed = -1, alive = true, tapped = false, timer = 0, started = false, roundAt = 0;
  const S = 93, G = 10; // cell size, gap: 3*93 + 4*10 = 319, fits the 320 canvas
  const cellRect = i => ({ x: G + (i % 3) * (S + G), y: G + Math.floor(i / 3) * (S + G) });
  const appear = Array(CELLS).fill(0), hov = Array(CELLS).fill(0), fl = Array(CELLS).fill(0), fx = makeParticles();
  const ROUND_MS = 1100;
  const stop = runLoop((dt, t) => {
    ctx.clearRect(0, 0, 320, 320);
    for (let i = 0; i < CELLS; i++) {
      const { x, y } = cellRect(i), act = round && round.cell === i;
      appear[i] = approach(appear[i], act ? 1 : 0, dt, act ? 22 : 40); hov[i] = approach(hov[i], hover === i && round ? 1 : 0, dt, 18); fl[i] = approach(fl[i], flash && flash.cell === i ? 1 : 0, dt, flash && flash.cell === i ? 40 : 9);
      const inset = pressed === i ? 5 : 0, pop = 1 + 0.06 * appear[i] * (act ? 1 : 0), cx = x + S / 2, cy = y + S / 2, sz = (S - inset * 2) * pop;
      ctx.save(); ctx.translate(cx, cy);
      ctx.fillStyle = hov[i] > 0.01 ? HOVER : SURFACE2; rrect(ctx, -sz / 2, -sz / 2, sz, sz, 16); ctx.fill();
      if (appear[i] > 0.01 && round) { const c = round.kind === 'go' ? CYAN : AMBER; ctx.globalAlpha = appear[i]; ctx.fillStyle = c; ctx.shadowColor = c; ctx.shadowBlur = 22 * appear[i]; rrect(ctx, -sz / 2, -sz / 2, sz, sz, 16); ctx.fill(); ctx.shadowBlur = 0; }
      if (fl[i] > 0.01 && flash) { ctx.globalAlpha = fl[i]; ctx.fillStyle = flash.good ? FREE : DANGER; rrect(ctx, -sz / 2, -sz / 2, sz, sz, 16); ctx.fill(); }
      ctx.globalAlpha = 1; ctx.lineWidth = 2; ctx.strokeStyle = act ? INK : LINE2; rrect(ctx, -sz / 2, -sz / 2, sz, sz, 16); ctx.stroke();
      ctx.restore();
    }
    if (round) { // a thin ring around the live cell drains over the response window
      const { x, y } = cellRect(round.cell), k = Math.max(0, 1 - (t - roundAt) / ROUND_MS);
      ctx.save(); ctx.strokeStyle = INK; ctx.globalAlpha = 0.9; ctx.lineWidth = 3; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(x + S / 2, y + S / 2, S / 2 + 1, -Math.PI / 2, -Math.PI / 2 + k * 6.283); ctx.stroke(); ctx.restore();
    }
    fx.step(dt, ctx);
  }, canvas, () => { alive = false; clearTimeout(timer); });
  const hud = () => stats.innerHTML = `<span>Round <b>${Math.min(state.round + 1, 20)}</b>/20</span><span>Score <b>${focusScore(state)}</b></span>`;
  const resolve = didTap => {
    clearTimeout(timer); if (!round) return;
    const { state: ns, result } = judge(state, round, didTap);
    const good = result === 'hit' || result === 'skip';
    flash = { cell: round.cell, good: didTap ? good : false };
    if (!didTap && good) flash = null;
    if (result === 'hit') { const c = cellRect(round.cell); fx.burst(c.x + S / 2, c.y + S / 2, 16, [CYAN, INK, FREE]); }
    state = ns; round = null; hud();
    msg.textContent = { hit: 'Nice!', miss: 'Too slow', 'false-alarm': 'That one was amber', skip: 'Good restraint', over: '' }[result];
    setTimeout(() => { flash = null; }, 240);
    if (state.over) return finish();
    setTimeout(nextRound, 450);
  };
  function nextRound() {
    if (!alive) return;
    round = makeRound(); tapped = false; roundAt = performance.now();
    timer = setTimeout(() => resolve(false), ROUND_MS);
  }
  function finish() {
    const sc = focusScore(state), rec = api.record ? api.record(sc) : null;
    msg.textContent = `Finished. Score ${sc} of ${focusMax()}.${rec && rec.isNew && sc > 0 ? ' New best!' : ''}`;
    banner(bn, sc >= focusMax() * 0.6 ? `Sharp focus · ${sc}` : `Score ${sc}`);
    if (sc >= focusMax() * 0.6) fx.burst(160, 160, 44);
  }
  const at = e => { const b = canvas.getBoundingClientRect(), x = (e.clientX - b.left) * 320 / b.width, y = (e.clientY - b.top) * 320 / b.height; return [...Array(CELLS).keys()].find(i => { const c = cellRect(i); return x >= c.x && x <= c.x + S && y >= c.y && y <= c.y + S; }) ?? -1; };
  canvas.addEventListener('pointermove', e => { hover = at(e); });
  canvas.addEventListener('pointerleave', () => { hover = -1; pressed = -1; });
  canvas.addEventListener('pointerup', () => { pressed = -1; });
  const tapCell = i => {
    if (!alive) return;
    if (!started) { started = true; banner(bn, ''); hud(); nextRound(); return; }
    if (i < 0) return; pressed = i; setTimeout(() => { if (pressed === i) pressed = -1; }, 140);
    if (round && i === round.cell && !tapped) { tapped = true; resolve(true); }
  };
  canvas.addEventListener('pointerdown', e => tapCell(at(e)));
  const keys = e => { if (e.ctrlKey || e.metaKey || e.altKey || !alive) return; if (/^[1-9]$/.test(e.key)) { e.preventDefault(); tapCell(+e.key - 1); } else if ((e.key === 'Enter' || e.key === ' ') && !started && document.activeElement?.tagName !== 'BUTTON') { e.preventDefault(); tapCell(-1); } };
  document.addEventListener('keydown', keys);
  const unkey = () => document.removeEventListener('keydown', keys);
  canvas.tabIndex = 0; canvas.setAttribute('role', 'application'); canvas.setAttribute('aria-label', 'Focus tap board. Press Enter to start, then 1 to 9 to tap a cell.');
  new MutationObserver((_, ob) => { if (!canvas.isConnected) { unkey(); ob.disconnect(); } }).observe(container, { childList: true, subtree: true });
  container.querySelector('#gquit').onclick = () => { alive = false; unkey(); clearTimeout(timer); stop(); fx.clear(); onDone(focusScore(state)); };
  banner(bn, 'Tap to start'); hud();
}
export const GAMES = { memory: playMemoryGame, focus: playFocusGame };
