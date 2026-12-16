// Small animated SVG diagrams for visual lessons. Every diagram is complete and readable as a static image;
// animation is added by CSS classes (.dg-*) only when the user has not asked for reduced motion.
import { REGIONS, SILHOUETTE, regionByLesson, shapeAttr } from '../src/anatomy-map.mjs';
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const wrap = (inner, label, vb = '0 0 300 180', masked = false) => masked
  ? `<figure class="diagram"><svg class="wide" viewBox="${vb}" role="img" aria-label="Diagram with one label hidden">${inner}</svg></figure>`
  : `<figure class="diagram"><svg class="wide" viewBox="${vb}" role="img" aria-label="${esc(label)}">${inner}</svg><figcaption class="muted">${esc(label)}</figcaption></figure>`;
const T = (x, y, s, o = '') => `<text x="${x}" y="${y}" fill="var(--muted)" font-size="11" text-anchor="middle" ${o}>${esc(s)}</text>`;

export const orbit = () => wrap(`<circle cx="150" cy="90" r="16" fill="var(--amber)"/>
  ${[[34, 'var(--cyan)', 6, 's1'], [56, 'var(--free)', 8, 's2'], [78, 'var(--logo-ring-mid)', 11, 's3']].map(([r, c, pr, k]) => `<circle cx="150" cy="90" r="${r}" fill="none" stroke="var(--line2)" stroke-dasharray="2 4"/><g class="dg-spin ${k}"><circle cx="${150 + r}" cy="90" r="${pr / 2 + 2}" fill="${c}"/></g>`).join('')}`, 'Planets orbit the Sun; closer planets move faster');

export const moon = () => wrap(`<circle cx="150" cy="90" r="18" fill="var(--violet-deep)"/>${T(150, 94, 'Earth', 'fill="var(--ink)"')}
  <circle cx="150" cy="90" r="58" fill="none" stroke="var(--line2)" stroke-dasharray="2 4"/>
  <g class="dg-spin s3"><circle cx="208" cy="90" r="9" fill="var(--ink)"/><path d="M208 81a9 9 0 0 0 0 18z" fill="var(--line2)"/></g>
  <path d="M10 70h40M10 90h40M10 110h40" stroke="var(--amber)" stroke-width="2"/>${T(30, 56, 'Sunlight')}`, 'Half the Moon is always lit; phases come from our viewing angle');

export const transit = () => wrap(`<circle cx="70" cy="62" r="26" fill="var(--amber)"/><g class="dg-cross"><circle cx="70" cy="62" r="7" fill="var(--bg)"/></g>
  <path d="M130 140h20" stroke="var(--line2)"/>
  <path class="dg-draw" pathLength="1" d="M20 130H110L125 148H175L190 130H280" fill="none" stroke="var(--cyan)" stroke-width="2.5"/>
  ${T(235, 122, 'brightness', 'font-size="10"')}`, 'Transit method: the star dims while a planet crosses in front of it');

export const flow = (steps, label, mask) => {
  const n = steps.length, w = Math.min(96, (280 - (n - 1) * 14) / n), x0 = (300 - (n * w + (n - 1) * 14)) / 2, fs = w < 60 ? 9.5 : 11;
  return wrap(steps.map((s, i) => {
    const x = x0 + i * (w + 14), words = String(i === mask ? '?' : s).split(' '), lines = [], maxc = Math.max(6, Math.floor((w - 8) / (fs * 0.56)));
    let cur = ''; for (const wd of words) { if ((cur + ' ' + wd).trim().length > maxc && cur) { lines.push(cur); cur = wd; } else cur = (cur + ' ' + wd).trim(); } lines.push(cur);
    const L = lines.slice(0, 4), y0 = 94 - (L.length - 1) * 6.5;
    return `<g class="dg-step${i === mask ? ' dg-mask' : ''}" style="--i:${i}"><rect x="${x}" y="52" width="${w}" height="76" rx="10" fill="var(--surface2)" stroke="var(--accent)"/>${L.map((ln, k) => `<text x="${x + w / 2}" y="${y0 + k * 13}" fill="var(--ink)" font-size="${fs}" text-anchor="middle"${ln.length * fs * 0.55 > w - 8 ? ` textLength="${Math.floor(w - 8)}" lengthAdjust="spacingAndGlyphs"` : ''}>${esc(ln)}</text>`).join('')}${i < n - 1 ? `<path d="M${x + w + 2} 90h10m-4-4l4 4-4 4" stroke="var(--cyan)" fill="none" stroke-width="2"/>` : ''}</g>`;
  }).join(''), label || steps.join(', '), '0 0 300 180', mask !== undefined);
};

export const beforeAfter = (before, after, label) => wrap(`
  <g class="dg-step" style="--i:0"><rect x="14" y="40" width="130" height="100" rx="12" fill="var(--surface2)" stroke="var(--danger)"/>${T(79, 62, 'BEFORE', 'fill="var(--danger)" font-weight="700"')}${wrapText(79, 84, before)}</g>
  <path d="M148 90h6m-3-4l4 4-4 4" stroke="var(--cyan)" fill="none" stroke-width="2"/>
  <g class="dg-step" style="--i:1"><rect x="156" y="40" width="130" height="100" rx="12" fill="var(--surface2)" stroke="var(--free)"/>${T(221, 62, 'AFTER', 'fill="var(--free)" font-weight="700"')}${wrapText(221, 84, after)}</g>`, label);
function wrapText(cx, y, s) {
  const lines = []; let cur = '';
  for (const w of String(s).split(' ')) { if ((cur + ' ' + w).trim().length > 20) { lines.push(cur); cur = w; } else cur = (cur + ' ' + w).trim(); } lines.push(cur);
  return lines.slice(0, 4).map((l, i) => `<text x="${cx}" y="${y + i * 14}" fill="var(--ink)" font-size="10.5" text-anchor="middle">${esc(l)}</text>`).join('');
}

export const funnel = () => wrap(['Awareness', 'Interest', 'Decision', 'Purchase'].map((s, i) => {
  const w = 260 - i * 55, x = (300 - w) / 2, y = 14 + i * 38;
  return `<g class="dg-step" style="--i:${i}"><rect x="${x}" y="${y}" width="${w}" height="32" rx="8" fill="var(--surface2)" stroke="var(--accent)" opacity="${1 - i * 0.12}"/><text x="150" y="${y + 21}" fill="var(--ink)" font-size="12" text-anchor="middle">${s}</text></g>`;
}).join(''), 'Marketing funnel: fewer people at each step');

export const compound = () => {
  const vals = [0, 5, 10, 15, 20, 25, 30].map(t => [t, 1000 * 1.07 ** t]), mx = vals.at(-1)[1];
  const pts = vals.map(([t, v]) => `${30 + t * 8} ${150 - (v / mx) * 120}`).join(' L');
  return wrap(`<path d="M30 150H270M30 30V150" stroke="var(--line2)"/><path class="dg-draw" pathLength="1" d="M${pts}" fill="none" stroke="var(--free)" stroke-width="3"/>
    <path d="M30 ${150 - (1000 / mx) * 120} L270 ${150 - (1000 / mx) * 120}" stroke="var(--dim)" stroke-dasharray="4 4"/>
    ${T(30, 168, 'Year 0')}${T(270, 168, 'Year 30')}${T(240, 40, '$7,612', 'fill="var(--free)" font-weight="700"')}${T(205, 126, 'dashed line: $1,000 start')}`, '$1,000 growing at 7 percent a year for 30 years becomes about $7,612');
};
export const budget = () => wrap(`${[['Needs 50%', 50, 'var(--violet-deep)'], ['Wants 30%', 30, 'var(--cyan)'], ['Savings 20%', 20, 'var(--free)']].map(([l, p, c], i, a) => { const x = 20 + a.slice(0, i).reduce((s, q) => s + q[1], 0) * 2.6; return `<g class="dg-grow" style="--i:${i}"><rect x="${x}" y="60" width="${p * 2.6}" height="50" fill="${c}"/><text x="${x + p * 1.3}" y="83" fill="${c.includes('violet') ? 'var(--ink)' : 'var(--bg)'}" font-size="11" font-weight="700" text-anchor="middle"><tspan x="${x + p * 1.3}">${l.split(' ')[0]}</tspan><tspan x="${x + p * 1.3}" dy="14">${l.split(' ')[1]}</tspan></text></g>`; }).join('')}${T(150, 140, 'Of after-tax income')}`, '50/30/20 budget split of after-tax income');
export const inflation = () => wrap(`<g class="dg-grow" style="--i:0"><rect x="60" y="30" width="60" height="100" fill="var(--accent)"/></g><g class="dg-grow" style="--i:1"><rect x="180" y="${130 - 74.4}" width="60" height="74.4" fill="var(--amber)"/></g>
  ${T(90, 146, 'Today: $100')}${T(210, 146, 'In 10 years at 3%: buys about $74')}${T(150, 16, 'Same $100, less buying power')}`, 'Inflation shrinks what $100 can buy: about $74 of today\'s purchasing power after 10 years at 3 percent');
export const breakEven = () => wrap(`<path d="M30 150H270M30 30V150" stroke="var(--line2)"/>
  <path d="M30 120H270" stroke="var(--danger)" stroke-width="2"/><path class="dg-draw" pathLength="1" d="M30 120L270 40" stroke="var(--free)" stroke-width="3" fill="none"/>
  <path d="M30 150L270 70" stroke="var(--dim)" stroke-dasharray="3 3" fill="none"/>
  <circle cx="150" cy="80" r="5" fill="var(--amber)"/>${T(150, 70, 'break-even', 'fill="var(--amber)"')}${T(150, 168, 'Units sold')}${T(262, 112, 'fixed cost', 'fill="var(--danger)" font-size="9"')}${T(250, 36, 'revenue', 'fill="var(--free)" font-size="9"')}`, 'Break-even: where revenue crosses total cost');

// Labeled body diagram (front and back silhouettes) with the region for this lesson highlighted.
const LIMBS = SILHOUETTE.limbs.map(([x1, y1, x2, y2, w]) => [`M${x1} ${y1}L${x2} ${y2}`, w]);
const FIG = x => `<g transform="translate(${x} 0)" fill="none" stroke-linecap="round" stroke-linejoin="round"><rect x="92" y="44" width="16" height="18" fill="var(--surface2)" stroke="var(--line2)" stroke-width="2"/><circle cx="100" cy="28" r="18" fill="var(--surface2)" stroke="var(--line2)" stroke-width="2"/>
  <path d="M64 60h72l-8 100H72z" fill="var(--surface2)" stroke="var(--line2)" stroke-width="2"/>
  ${LIMBS.map(([d, w]) => `<path d="${d}" stroke="var(--line2)" stroke-width="${w + 3}"/>`).join('')}${LIMBS.map(([d, w]) => `<path d="${d}" stroke="var(--surface2)" stroke-width="${w}"/>`).join('')}</g>`;
export function body(regionId, highlightAll = false) {
  const r = regionByLesson(regionId); if (!r) return '';
  const view = r.view, off = view === 'front' ? 0 : 0;
  const shapes = (reg, on) => reg.shapes.map(sh => `<ellipse ${shapeAttr(sh)} class="${on ? 'dg-pulse' : ''}" fill="${on ? 'var(--cyan)' : 'var(--line2)'}" opacity="${on ? 0.85 : 0.25}" stroke="${on ? 'var(--ink)' : 'none'}"/>`).join('');
  const all = REGIONS.filter(x => x.view === view);
  return `<figure class="diagram"><svg class="tall" viewBox="0 0 200 320" role="img" aria-label="${esc(r.label)} highlighted on the ${view} of the body">${FIG(0)}${all.filter(x => x.id !== r.id).map(x => shapes(x, false)).join('')}${shapes(r, true)}
    <text x="100" y="316" fill="var(--muted)" font-size="10" text-anchor="middle">${view === 'front' ? 'Front view' : 'Back view'}</text></svg><figcaption class="muted">${esc(r.label)} (${view} view)</figcaption></figure>`;
}
export const bodyPlain = (view, highlightId) => {
  const all = REGIONS.filter(x => x.view === view);
  return `<svg class="tall" viewBox="0 0 200 320" role="img" aria-label="Body ${view} view">${FIG(0)}${all.map(x => x.shapes.map(sh => `<ellipse ${shapeAttr(sh)} class="${x.id === highlightId ? 'dg-pulse' : ''}" fill="${x.id === highlightId ? 'var(--cyan)' : 'var(--line2)'}" opacity="${x.id === highlightId ? 0.9 : 0.3}" stroke="${x.id === highlightId ? 'var(--ink)' : 'none'}"/>`).join('')).join('')}</svg>`;
};


// ---- Data-driven diagrams: a lesson may carry { diagram: { type, ... } } in its JSON (validated by scripts/validate-content.mjs).
export const DIAGRAM_TYPES = ['flow', 'timeline', 'beforeAfter', 'bars', 'cycle'];
const lines = (str, n) => { const out = []; let cur = ''; for (const w of String(str).split(' ')) { if ((cur + ' ' + w).trim().length > n && cur) { out.push(cur); cur = w; } else cur = (cur + ' ' + w).trim(); } out.push(cur); return out.slice(0, 3); };
// Squeeze text that would cross the diagram edge (keeps every label readable and unclipped).
const fitAttr = (x, str, anchor, fs = 10) => { const est = String(str).length * fs * 0.55, room = anchor === 'start' ? 296 - x : anchor === 'end' ? x - 4 : 2 * Math.min(x - 4, 296 - x); return est > room && room > 20 ? ` textLength="${Math.floor(room)}" lengthAdjust="spacingAndGlyphs"` : ''; };
const label = (x, y, str, n, o = '', anchor = 'middle') => lines(str, n).map((l, i) => `<text x="${x}" y="${y + i * 12}" fill="var(--ink)" font-size="10" text-anchor="${anchor}" ${o}${fitAttr(x, l, anchor)}>${esc(l)}</text>`).join('');
export const timeline = (events, caption, mask) => {
  const n = events.length, x0 = 50, step = 200 / Math.max(1, n - 1);
  return wrap(`<path d="M20 90H280" stroke="var(--line2)" stroke-width="2"/>` + events.map((e, i) => {
    const x = n === 1 ? 150 : x0 + i * step, up = i % 2 === 0;
    return `<g class="dg-step${i === mask ? ' dg-mask' : ''}" style="--i:${i}"><circle cx="${x}" cy="90" r="${i === mask ? 8 : 6}" fill="var(--cyan)"/><text x="${x}" y="${up ? 72 : 112}" fill="var(--amber)" font-size="11" font-weight="700" text-anchor="middle"${fitAttr(x, e.when, 'middle', 11)}>${esc(e.when)}</text>${label(x, up ? 56 - (lines(i === mask ? '?' : e.what, 15).length - 1) * 12 : 126, i === mask ? '?' : e.what, 15)}</g>`;
  }).join(''), caption || events.map(e => `${e.when}: ${e.what}`).join('; '), '0 0 300 180', mask !== undefined);
};
export const bars = (items, unit, caption, mask) => {
  const mx = Math.max(...items.map(b => b.value)) || 1, n = items.length, w = Math.min(56, 240 / n - 10), gap = (280 - n * w) / (n + 1), slot = Math.floor(280 / n / 5.5);
  const short = String(unit || '').length <= 3, note = !short && unit ? `<text x="20" y="14" fill="var(--muted)" font-size="10">${esc(unit)}</text>` : '';
  return wrap(`<path d="M20 140H290" stroke="var(--line2)"/>${note}` + items.map((b, i) => {
    const h = Math.max(4, (b.value / mx) * 96), x = gap + 10 + i * (w + gap);
    return `<g class="dg-grow${i === mask ? ' dg-mask' : ''}" style="--i:${i}"><rect x="${x}" y="${140 - h}" width="${w}" height="${h}" rx="4" fill="${['var(--accent)', 'var(--cyan)', 'var(--free)', 'var(--amber)', 'var(--logo-ring-mid)'][i % 5]}"/><text x="${x + w / 2}" y="${134 - h}" fill="var(--ink)" font-size="10" font-weight="700" text-anchor="middle">${esc(b.value)}${short ? esc(unit || '') : ''}</text>${label(x + w / 2, 154, i === mask ? '?' : b.label, Math.max(6, slot))}</g>`;
  }).join(''), caption || items.map(b => `${b.label} ${b.value}${unit ? (short ? unit : ' ' + unit) : ''}`).join(', '), '0 0 300 180', mask !== undefined);
};
export const cycle = (steps, caption, mask) => {
  const n = steps.length, cx = 150, cy = 100, r = 46;
  return wrap(`<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="var(--line2)" stroke-dasharray="3 5"/>` + steps.map((s, i) => {
    const a = -Math.PI / 2 + (i / n) * 2 * Math.PI, x = cx + r * Math.cos(a), y = cy + r * Math.sin(a);
    return `<g class="dg-step${i === mask ? ' dg-mask' : ''}" style="--i:${i}"><circle cx="${x}" cy="${y}" r="13" fill="var(--surface2)" stroke="var(--accent)"/><text x="${x}" y="${y + 4}" fill="var(--cyan)" font-size="11" font-weight="700" text-anchor="middle">${i + 1}</text></g>`;
  }).join('') + steps.map((s, i) => {
    const a = -Math.PI / 2 + (i / n) * 2 * Math.PI, c = Math.cos(a), sn = Math.sin(a), right = c > 0.3, left = c < -0.3, anchor = right ? 'start' : left ? 'end' : 'middle';
    const x = cx + (r + 20) * c, ls = lines(i === mask ? '?' : s, anchor === 'middle' ? 18 : 13), y0 = cy + (r + 20) * sn + 4 - (anchor === 'middle' ? (sn < 0 ? (ls.length - 1) * 12 + 6 : -6) : (ls.length - 1) * 6);
    return ls.map((l, k) => `<text x="${x}" y="${y0 + k * 12}" fill="var(--ink)" font-size="10" text-anchor="${anchor}"${fitAttr(x, l, anchor)}>${esc(l)}</text>`).join('');
  }).join(''), caption || steps.join(' then '), '0 0 300 200', mask !== undefined);
};
export function fromSpec(d, mask) {
  if (!d || typeof d !== 'object') return '';
  if (d.type === 'flow') return flow(d.steps, d.caption, mask);
  if (d.type === 'timeline') return timeline(d.events, d.caption, mask);
  if (d.type === 'beforeAfter') return beforeAfter(d.before, d.after, d.caption);
  if (d.type === 'bars') return bars(d.bars, d.unit, d.caption, mask);
  if (d.type === 'cycle') return cycle(d.steps, d.caption, mask);
  return '';
}

const PROMPT = () => flow(['Role', 'Task', 'Context', 'Format', 'Check'], 'A strong prompt: role, task, context, format, then check the result');
const VERIFY = () => flow(['AI draft', 'Check sources', 'Use your judgment', 'Use it'], 'Treat AI output as a draft you verify before using');
const ITER = () => beforeAfter('"Make it better"', 'Rewrite as 5 bullets for a beginner with one example', 'A vague follow-up versus a specific one');
const FLOWCHK = () => flow(['Role, task, context, format', 'No private data', 'Verify facts', 'Save the checklist'], 'A repeatable safe AI routine');
export function diagramFor(trackId, lessonId, lesson) {
  if (lesson?.diagram) { const h = fromSpec(lesson.diagram); if (h) return h; }
  const f = {
    space: { sun: orbit, 'planet-types': orbit, moon, exoplanets: transit, 'star-life': () => flow(['Gas cloud', 'Main sequence star', 'Red giant', 'White dwarf'], 'Life of a Sun-like star'), 'big-bang': () => flow(['Hot dense start', 'Expansion', 'First atoms', 'Stars and galaxies'], 'The universe expanding from a hot, dense start') },
    finance: { compound, 'budget-50-30-20': budget, inflation },
    business: { funnel, 'break-even': breakEven, 'unit-economics': () => flow(['Price', 'minus variable cost', 'Contribution per unit'], 'Contribution per unit = price minus variable cost'), swot: () => flow(['Strengths and weaknesses (inside)', 'Opportunities and threats (outside)', 'Choose actions'], 'SWOT sorts internal and external factors') },
    'field-pt': { 'pt-soap': () => flow(['Subjective', 'Objective', 'Assessment', 'Plan'], 'SOAP note order') },
    'field-business-ops': { 'ops-bottleneck': () => flow(['Intake', 'Review (slowest)', 'Approval', 'Ship'], 'The slowest step limits total output') },
  };
  if (trackId === 'anatomy') return body(lessonId);
  if (/prompt-basics$/.test(lessonId)) return PROMPT();
  if (/-iterate$/.test(lessonId)) return ITER();
  if (/-verify$/.test(lessonId)) return VERIFY();
  if (/-workflow$/.test(lessonId)) return FLOWCHK();
  return f[trackId]?.[lessonId]?.() || '';
}
