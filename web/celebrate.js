// Canvas celebrations: streak milestones, track completion, certificate reveal, Aura unlock, badge earned.
// No libraries. One full-screen overlay canvas, one rAF loop, removed when the last particle is gone.
// Colors come from the brand palette only. Under reduced motion nothing animates (callers show static text).
import { token, rgba } from './tokens.js';
// Brand colors, read from the CSS tokens each time a celebration starts.
let C = {}, PALETTE = [], RING = [];
const loadColors = () => {
  C = { start: token('--logo-ring-start'), mid: token('--logo-ring-mid'), end: token('--logo-ring-end'), free: token('--free'), amber: token('--amber'), accent: token('--accent'), ink: token('--ink') };
  PALETTE = [C.start, C.mid, C.end, C.free, C.amber, C.accent, C.ink]; RING = [C.start, C.mid, C.end];
};
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const rnd = (a, b) => a + Math.random() * (b - a);
const easeOut = t => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);
const easeOutExpo = t => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));

let canvas = null, ctx = null, W = 0, H = 0, parts = [], raf = 0, last = 0, clock = 0, timers = [];

function ensure() {
  if (canvas) return;
  canvas = document.createElement('canvas'); canvas.className = 'celebrate-canvas'; canvas.setAttribute('aria-hidden', 'true');
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  W = window.innerWidth; H = window.innerHeight;
  canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
  document.body.appendChild(canvas); ctx = canvas.getContext('2d'); ctx.scale(dpr, dpr);
}
function teardown() { cancelAnimationFrame(raf); raf = 0; if (canvas) canvas.remove(); canvas = ctx = null; parts = []; timers.forEach(clearTimeout); timers = []; }
function frame(t) {
  const dt = Math.min(0.05, (t - last) / 1000 || 0.016); last = t; clock += dt;
  ctx.clearRect(0, 0, W, H);
  parts = parts.filter(p => !p.dead);
  for (const p of parts) { if (p.delay > 0) { p.delay -= dt; continue; } p.update(dt); if (!p.dead) p.draw(ctx); }
  if (parts.length) raf = requestAnimationFrame(frame); else teardown();
}
function add(...ps) { ensure(); parts.push(...ps); if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } }
const later = (ms, fn) => { timers.push(setTimeout(fn, ms)); };

// ---- particle kinds
function confetto(x, y, vx, vy, delay = 0) {
  const c = PALETTE[Math.floor(Math.random() * PALETTE.length)], w = rnd(6, 10), h = rnd(9, 15), life = rnd(2.4, 3.6);
  const p = { delay, age: 0, x, y, vx, vy, rot: rnd(0, 6.28), vr: rnd(-7, 7), flip: rnd(0, 6.28), vf: rnd(5, 11), dead: false };
  p.update = dt => {
    p.age += dt; if (p.age > life) { p.dead = true; return; }
    const drag = Math.pow(0.2, dt); // air drag: a cannon shot decelerates hard, then floats
    p.vx *= drag; p.vy = p.vy * drag + 620 * dt * (1 - drag * 0.3);
    p.vy = Math.min(p.vy, 210); p.x += p.vx * dt + Math.sin(p.age * 3 + p.flip) * 18 * dt; p.y += p.vy * dt; p.rot += p.vr * dt; p.flip += p.vf * dt;
  };
  p.draw = g => {
    const fade = p.age > life - 0.7 ? (life - p.age) / 0.7 : 1;
    g.save(); g.globalAlpha = Math.max(0, fade); g.translate(p.x, p.y); g.rotate(p.rot); g.scale(1, Math.cos(p.flip)); g.fillStyle = c;
    g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 1.5); g.fill(); g.restore();
  };
  return p;
}
function spark(x, y, vx, vy, color, size = 3, life = rnd(0.7, 1.3), delay = 0, gravity = 260) {
  const p = { delay, age: 0, x, y, vx, vy, dead: false };
  p.update = dt => { p.age += dt; if (p.age > life) { p.dead = true; return; } const d = Math.pow(0.25, dt); p.vx *= d; p.vy = p.vy * d + gravity * dt; p.x += p.vx * dt; p.y += p.vy * dt; };
  p.draw = g => { const k = 1 - p.age / life; g.save(); g.globalAlpha = k; g.fillStyle = color; g.shadowColor = color; g.shadowBlur = 8; g.beginPath(); g.arc(p.x, p.y, size * (0.4 + k * 0.6), 0, 6.28); g.fill(); g.restore(); };
  return p;
}
function ring(x, y, maxR, dur = 1.1, delay = 0, colors = RING, width = 3) {
  const p = { delay, age: 0, dead: false };
  p.update = dt => { p.age += dt; if (p.age > dur) p.dead = true; };
  p.draw = g => {
    const k = p.age / dur, r = easeOutExpo(k) * maxR, grad = g.createLinearGradient(x - r, y - r, x + r, y + r);
    colors.forEach((c, i) => grad.addColorStop(i / (colors.length - 1 || 1), c));
    g.save(); g.globalAlpha = (1 - k) * 0.9; g.strokeStyle = grad; g.lineWidth = width * (1 - k * 0.6) + 0.5; g.beginPath(); g.arc(x, y, r, 0, 6.28); g.stroke(); g.restore();
  };
  return p;
}
function star(x, y, size, delay, color = C.ink, life = 1.1) {
  const p = { delay, age: 0, dead: false };
  p.update = dt => { p.age += dt; if (p.age > life) p.dead = true; };
  p.draw = g => {
    const k = p.age / life, s = size * Math.sin(Math.PI * Math.min(1, k)) , a = s * 0.18;
    g.save(); g.translate(x, y); g.rotate(k * 0.9); g.globalAlpha = Math.sin(Math.PI * k); g.fillStyle = color; g.shadowColor = color; g.shadowBlur = 10;
    g.beginPath(); g.moveTo(0, -s); g.quadraticCurveTo(a, -a, s, 0); g.quadraticCurveTo(a, a, 0, s); g.quadraticCurveTo(-a, a, -s, 0); g.quadraticCurveTo(-a, -a, 0, -s); g.fill(); g.restore();
  };
  return p;
}
function rays(x, y, len, dur = 1.5, delay = 0) {
  const p = { delay, age: 0, dead: false }, n = 18, off = rnd(0, 6.28);
  p.update = dt => { p.age += dt; if (p.age > dur) p.dead = true; };
  p.draw = g => {
    const k = p.age / dur, e = easeOut(k * 1.4);
    g.save(); g.translate(x, y); g.rotate(off + k * 0.5); g.globalAlpha = Math.sin(Math.PI * Math.min(1, k)) * 0.5;
    for (let i = 0; i < n; i++) { g.rotate((Math.PI * 2) / n); const grad = g.createLinearGradient(0, 0, len * e, 0); grad.addColorStop(0, rgba(C.amber, 0)); grad.addColorStop(0.35, rgba(C.amber, 0.9)); grad.addColorStop(1, rgba(C.accent, 0)); g.fillStyle = grad; g.beginPath(); g.moveTo(len * 0.12 * e, -1.2); g.lineTo(len * e, 0); g.lineTo(len * 0.12 * e, 1.2); g.fill(); }
    g.restore();
  };
  return p;
}
function orbiter(cx, cy, r0, angle, color, delay) {
  const p = { delay, age: 0, dead: false, a: angle }, dur = 1.35;
  p.update = dt => { p.age += dt; if (p.age > dur) { p.dead = true; return; } p.a += dt * (4 + p.age * 5); };
  p.draw = g => { const k = p.age / dur, r = r0 * (1 - easeOut(k)) + 4; g.save(); g.globalAlpha = Math.min(1, k * 4) * (1 - k * 0.4); g.fillStyle = color; g.shadowColor = color; g.shadowBlur = 10; g.beginPath(); g.arc(cx + Math.cos(p.a) * r, cy + Math.sin(p.a) * r, 3.2, 0, 6.28); g.fill(); g.restore(); };
  return p;
}

// ---- public celebrations
function cannons(n = 80) {
  const out = [];
  for (let i = 0; i < n; i++) {
    const left = i % 2 === 0, speed = H * rnd(1.15, 1.85), spread = 0.25 + 0.7 * Math.min(1, (W / H) * 1.2), a = -Math.PI / 2 + (left ? 1 : -1) * rnd(0.25, spread); // aimed up and in; speed scales with screen height so the apex stays on screen
    out.push(confetto(left ? -8 : W + 8, H + 8, Math.cos(a) * speed, Math.sin(a) * speed, i < n / 2 ? 0 : 0.2 + Math.random() * 0.12));
  }
  return out;
}
function track() { add(...cannons(80), ring(W / 2, H * 0.42, Math.min(W, 460) * 0.38, 1.2, 0.05, RING, 4)); }
function streak({ from } = {}) {
  const r = from || { x: W - 70, y: 30 };
  const ps = [ring(r.x, r.y, 120, 1.0, 0, [C.amber, C.start, C.amber], 3), ring(r.x, r.y, 70, 0.8, 0.12, [C.amber, C.ink], 2)];
  for (let i = 0; i < 42; i++) { const a = rnd(0, 6.28), sp = rnd(60, 280); ps.push(spark(r.x, r.y, Math.cos(a) * sp, Math.sin(a) * sp - 90, i % 3 ? C.amber : C.ink, rnd(2, 3.6), rnd(0.8, 1.5), rnd(0, 0.15), 180)); }
  add(...ps);
}
function certificate({ rect } = {}) {
  const x = rect ? rect.left + rect.width / 2 : W / 2, y = rect ? rect.top + rect.height / 2 : H / 2, w = rect ? rect.width : 320, h = rect ? rect.height : 220;
  const ps = [rays(x, y, Math.max(w, h) * 0.75, 1.8, 1.55), ring(x, y, Math.max(w, h) * 0.6, 1.2, 1.7, [C.amber, C.accent, C.amber], 2.5)];
  for (let i = 0; i < 16; i++) {
    const edge = Math.floor(Math.random() * 4), t = Math.random(); // sparkles twinkle around the frame
    const sx = edge < 2 ? x - w / 2 + t * w : (edge === 2 ? x - w / 2 : x + w / 2), sy = edge < 2 ? (edge === 0 ? y - h / 2 : y + h / 2) : y - h / 2 + t * h;
    ps.push(star(sx, sy, rnd(7, 13), 1.4 + Math.random() * 1.3, i % 3 ? C.ink : C.amber, rnd(0.9, 1.4)));
  }
  for (let i = 0; i < 40; i++) ps.push(confetto(x + rnd(-w / 3, w / 3), y - h / 2, rnd(-120, 120), rnd(-520, -240), 1.7 + Math.random() * 0.3));
  add(...ps);
}
function aura({ rect } = {}) {
  const x = rect ? rect.left + rect.width / 2 : W / 2, y = rect ? rect.top + rect.height / 2 : H * 0.3;
  const ps = [ring(x, y, 220, 1.5, 0.55), ring(x, y, 150, 1.3, 0.75, [C.end, C.mid, C.start]), ring(x, y, 300, 1.7, 0.95, [C.start, C.end, C.mid], 2)];
  for (let i = 0; i < 18; i++) ps.push(orbiter(x, y, rnd(110, 190), (i / 18) * 6.28, RING[i % 3], 0.05 * i * 0.3));
  for (let i = 0; i < 30; i++) { const a = rnd(0, 6.28), sp = rnd(120, 360); ps.push(spark(x, y, Math.cos(a) * sp, Math.sin(a) * sp, RING[i % 3], rnd(2, 3.5), rnd(0.9, 1.6), 1.25, 60)); }
  add(...ps);
}
function badge({ rect, at } = {}) {
  const x = at ? at.x : rect ? rect.left + 36 : W / 2, y = at ? at.y : rect ? rect.top + rect.height / 2 : 90;
  const ps = [ring(x, y, 60, 0.9, 0.1, [C.end, C.start], 2)];
  for (let i = 0; i < 16; i++) { const a = rnd(0, 6.28), sp = rnd(60, 200); ps.push(spark(x, y, Math.cos(a) * sp, Math.sin(a) * sp, PALETTE[i % PALETTE.length], rnd(2, 3), rnd(0.6, 1.1), 0.08, 120)); }
  add(...ps);
}
const KINDS = { track, streak, certificate, aura, badge };
// Returns true if a celebration started (false under reduced motion or on error: callers keep their static text).
export function celebrate(kind, opts = {}) {
  if (reduced() || !KINDS[kind]) return false;
  try { loadColors(); KINDS[kind](opts); return true; } catch { teardown(); return false; }
}
export const stopCelebration = teardown;
