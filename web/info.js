// Settings and "How this works" screens. Plain DOM, brand tokens only, no new motion.
import { icon } from './icons.js';
import { esc } from './game-ui.js';
import { exportProgress, exportFileName, parseImport, resetConfirmed, RESET_WORD } from '../src/backup.mjs';
import { applyMotion } from './motion.js';

const KEY = 'astro-academy';

export function howScreen({ show }) {
  const row = (ic, h, p) => `<div class="how-row"><span class="badge-ico">${icon(ic)}</span><div><strong>${h}</strong><small class="blk muted">${p}</small></div></div>`;
  show(`<button class="ghost back" data-go="home">${icon('arrow', 'sm')} Home</button>
    <div class="card hero"><div class="eyebrow">How this works</div><h2>Four ways to learn</h2><p class="lead">Astro Academy is built around short, real lessons. Everything saves on this device only.</p></div>
    <div class="card"><div class="step">The four segments</div><div class="how">
      ${row('daily', 'Daily', 'A short session each day: a vocabulary word, a speaking drill, a math or science idea, a business and AI idea, a brain game and a small challenge. Do one a day to build a streak.')}
      ${row('tracks', 'Knowledge tracks', 'Space, US history, business, anatomy and finance. Each track has 36 lessons that teach first, then check what you understood.')}
      ${row('award', 'Field tracks', 'Work-focused tracks for physical therapy, dentistry, medicine, accounting, business operations, government and defense, and general office work. Finish one to earn a completion certificate.')}
      ${row('aura', 'Aura', 'Styling, fitness and presence. Aura is invite only, see below.')}</div></div>
    <div class="card"><div class="step">How a lesson works</div><div class="how">
      ${row('book', 'Learn, then check', 'Read the idea, look at the picture and worked example, then answer one question. You can also explain it back in your own words for feedback.')}
      ${row('refresh', 'Missed it? It comes back', 'A question you miss, or an explanation that needs work, returns for review after 1, 3 and 7 days. The counter at the top shows how many are due.')}
      ${row('game', 'Games', 'Quick rounds that use real lessons: timelines, labels, scenarios, true or false and typed answers. Finish a track and face its Boss review.')}</div></div>
    <div class="card"><div class="step">The Aura invite</div><p>Aura unlocks with an invite code. Enter it on the Aura tab. The app only stores a scrambled fingerprint of valid codes, never the codes themselves, and checks yours on this device. Once unlocked, it stays unlocked.</p></div>
    <div class="card"><div class="step">Certificates</div><p>Complete every lesson in a Field track and defeat its Boss review to unlock a completion certificate with your name on it. You can print or save it. It shows that you finished the course here. It is not an accredited credential.</p></div>
    <div class="card"><button data-go="settings" class="ghost">${icon('gear', 'sm')} Settings</button> <button data-go="glossary" class="ghost">${icon('search', 'sm')} Glossary</button></div>`);
}

export function settingsScreen({ show, getState, setState, go, toast }) {
  const calm = !!getState().calm, os = matchMedia('(prefers-reduced-motion: reduce)').matches;
  show(`<button class="ghost back" data-go="home">${icon('arrow', 'sm')} Home</button>
    <div class="card hero"><div class="eyebrow">Settings</div><h2>Your settings</h2><p class="lead">All of this stays on this device.</p></div>
    <div class="card"><div class="step">Motion</div>
      <label class="switch"><input type="checkbox" id="calm" ${calm ? 'checked' : ''}${os ? ' disabled' : ''}><span><strong>Calm mode</strong><small class="blk muted">${os ? 'Your device already asks for reduced motion, so animations are off.' : 'Turns off animations and confetti. Results and messages still appear, just without the movement.'}</small></span></label></div>
    <div class="card"><div class="step">Your progress</div>
      <p class="muted">Save a copy of your streak, lessons, reviews and badges, or load one back in.</p>
      <div class="row"><button id="exp">${icon('download', 'sm')} Export to file</button><button class="ghost" id="imp">${icon('upload', 'sm')} Import from file</button><input type="file" id="file" accept="application/json,.json" hidden aria-label="Choose a progress file"></div>
      <div id="imp-box" role="status" aria-live="polite"></div></div>
    <div class="card danger-zone"><div class="step">Reset</div><p class="muted">This erases your streak, lessons, reviews, badges, certificates and notes from this device. It cannot be undone. Export first if you might want it back.</p>
      <button class="ghost danger" id="rst">Reset all progress</button><div id="rst-box"></div></div>`);
  const $ = id => document.getElementById(id);
  $('calm').onchange = e => { setState({ calm: e.target.checked }); applyMotion(e.target.checked); };
  $('exp').onclick = () => {
    const blob = new Blob([exportProgress(getState())], { type: 'application/json' }), a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = exportFileName(); document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    $('imp-box').innerHTML = `<p class="ok-text">${icon('check', 'sm')} Saved ${esc(exportFileName())}. Keep it somewhere safe.</p>`;
  };
  $('imp').onclick = () => $('file').click();
  $('file').onchange = async e => {
    const f = e.target.files[0]; if (!f) return;
    const r = parseImport(f.size > 2_000_000 ? '' + 'x'.repeat(2_000_001) : await f.text()), box = $('imp-box');
    if (!r.ok) { box.innerHTML = `<p class="err-text" role="alert">${icon('alert', 'sm')} ${esc(r.error)}</p>`; e.target.value = ''; return; }
    const s = r.summary;
    box.innerHTML = `<div class="learn-block why"><div class="step">Replace your progress?</div><p>This file has ${s.days} daily ${s.days === 1 ? 'session' : 'sessions'}, ${s.lessons} ${s.lessons === 1 ? 'lesson' : 'lessons'} and a streak of ${s.streak}. Importing replaces what is on this device now.</p><div class="row"><button id="imp-yes">Replace my progress</button><button class="ghost" id="imp-no">Cancel</button></div></div>`;
    $('imp-no').onclick = () => { box.innerHTML = ''; e.target.value = ''; };
    $('imp-yes').onclick = () => { localStorage.setItem(KEY, JSON.stringify(r.state)); location.reload(); };
  };
  $('rst').onclick = () => {
    const box = $('rst-box'); $('rst').hidden = true;
    box.innerHTML = `<div class="learn-block why"><div class="step">Are you sure?</div><p>Type <strong>${RESET_WORD}</strong> to erase everything on this device.</p><label class="muted blk" for="rst-in">Confirmation</label><input id="rst-in" autocomplete="off" autocapitalize="characters" placeholder="${RESET_WORD}"><div class="row mt"><button class="danger" id="rst-go" disabled>Erase everything</button><button class="ghost" id="rst-no">Keep my progress</button></div></div>`;
    const inp = $('rst-in'); inp.focus();
    inp.oninput = () => { $('rst-go').disabled = !resetConfirmed(inp.value); };
    $('rst-no').onclick = () => { box.innerHTML = ''; $('rst').hidden = false; $('rst').focus(); };
    $('rst-go').onclick = () => { if (!resetConfirmed(inp.value)) return; localStorage.removeItem(KEY); location.reload(); };
  };
}
