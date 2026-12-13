// Canvas renderer for the sequence memory game. Vanilla JS, no dependencies.
import { newGame, press, score, GRID } from '../src/games/memory.mjs';
const COLORS = ['#7C5CFF', '#3FD0F0', '#3FD99A', '#F2C15A'];
export function playMemoryGame(container, onDone) {
  container.innerHTML = '<div class="card"><div class="step">Brain game · Sequence memory</div><p id="gmsg" class="muted">Watch the tiles, then repeat the order.</p><canvas id="gc" width="320" height="320" style="max-width:100%;touch-action:manipulation"></canvas><div><button id="gquit">Done</button></div></div>';
  const canvas = container.querySelector('#gc'), ctx = canvas.getContext('2d'), msg = container.querySelector('#gmsg');
  let state = newGame(), lit = -1, locked = true, alive = true;
  const rects = [0, 1, 2, 3].map(i => ({ x: (i % 2) * 160 + 8, y: Math.floor(i / 2) * 160 + 8, w: 144, h: 144 }));
  const draw = () => { ctx.clearRect(0, 0, 320, 320); rects.forEach((r, i) => { ctx.globalAlpha = lit === i ? 1 : 0.35; ctx.fillStyle = COLORS[i]; ctx.beginPath(); ctx.roundRect(r.x, r.y, r.w, r.h, 16); ctx.fill(); }); ctx.globalAlpha = 1; };
  const wait = ms => new Promise(r => setTimeout(r, ms));
  async function show() {
    locked = true; msg.textContent = `Level ${state.level}: watch...`;
    await wait(500);
    for (const t of state.seq) { if (!alive) return; lit = t; draw(); await wait(500); lit = -1; draw(); await wait(200); }
    locked = false; msg.textContent = 'Your turn';
  }
  canvas.addEventListener('pointerdown', async e => {
    if (locked) return;
    const b = canvas.getBoundingClientRect(), x = (e.clientX - b.left) * 320 / b.width, y = (e.clientY - b.top) * 320 / b.height;
    const t = rects.findIndex(r => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h);
    if (t < 0) return;
    lit = t; draw(); setTimeout(() => { lit = -1; draw(); }, 150);
    const { state: ns, result } = press(state, t); state = ns;
    if (result === 'wrong') { locked = true; msg.textContent = `Game over. You reached ${score(state)} level(s).`; }
    if (result === 'next') show();
  });
  container.querySelector('#gquit').onclick = () => { alive = false; onDone(score(state)); };
  draw(); show();
}
