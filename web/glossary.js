// Glossary screen and read-only lesson view. Terms link to the lesson that introduces them; opening one never changes progress.
import { icon } from './icons.js';
import { esc } from './game-ui.js';
import { filterTerms, groupByLetter } from '../src/glossary.mjs';

export async function glossaryScreen({ show, getJson, getIndex, go, my, token, query = '' }) {
  const [terms, idx] = await Promise.all([getJson('../content/glossary.json'), getIndex()]);
  if (my !== token()) return;
  const title = (t, l) => { const tr = idx.find(x => x.id === t); return { track: tr?.title || t, lesson: tr?.lessons.find(x => x.id === l)?.title || l }; };
  const list = q => {
    const g = groupByLetter(filterTerms(terms, q));
    if (!g.length) return `<div class="card state">${icon('search')}<h2>No matches</h2><p class="muted">Nothing in the glossary matches that. Try a shorter word.</p></div>`;
    return g.map(([letter, items]) => `<div class="step" id="gl-${letter}">${letter}</div><div class="card gloss">${items.map(e => { const n = title(e.track, e.lesson); return `<div class="gloss-row"><strong>${esc(e.term)}</strong><p>${esc(e.def)}</p><button class="ghost sm" data-lesson="${esc(e.track)}/${esc(e.lesson)}" aria-label="Open lesson ${esc(n.lesson)} in ${esc(n.track)}">${icon('book', 'sm')} ${esc(n.lesson)} <span class="muted">${esc(n.track)}</span></button></div>`; }).join('')}</div>`).join('');
  };
  show(`<button class="ghost back" data-go="home">${icon('arrow', 'sm')} Home</button><div class="card hero"><div class="eyebrow">Glossary</div><h2>Key terms</h2><p class="lead">${terms.length} terms from across the tracks. Each links to the lesson that teaches it.</p>
    <label class="muted blk" for="gl-q">Search terms</label><input id="gl-q" type="search" placeholder="Try: margin, orbit, tendon" autocomplete="off" value="${esc(query)}"></div><div id="gl-list">${list(query)}</div>`);
  const box = document.getElementById('gl-list'), q = document.getElementById('gl-q');
  const wireLessons = () => box.querySelectorAll('[data-lesson]').forEach(b => b.onclick = () => go('lesson', b.dataset.lesson));
  q.oninput = () => { box.innerHTML = list(q.value); wireLessons(); };
  wireLessons();
}

export function lessonReadScreen({ show, t, l, done, diagram, go }) {
  show(`<button class="ghost back" data-go="glossary">${icon('arrow', 'sm')} Glossary</button>
    <div class="card"><div class="step">${esc(t.title)} · ${done ? 'finished lesson' : 'preview, not yet reached'}</div><h2>${esc(l.title)}</h2><p>${esc(l.body)}</p>${diagram}
    ${l.example ? `<div class="learn-block ex"><div class="step">Worked example</div>${esc(l.example)}</div>` : ''}
    ${l.why ? `<div class="learn-block why"><div class="step">Why it matters</div>${esc(l.why)}</div>` : ''}
    ${t.disclaimer ? `<p class="muted"><em>${esc(t.disclaimer)}</em></p>` : ''}
    <button data-go="track" data-arg="${esc(t.id)}">${done ? 'Open the track' : 'Continue this track'} ${icon('arrow', 'sm')}</button></div>`);
}
