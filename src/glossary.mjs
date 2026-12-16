// Glossary helpers: search and alphabetical grouping. Pure.
export const normalize = s => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
export function filterTerms(terms, query = '') {
  const q = normalize(query).trim();
  if (!q) return terms;
  const hit = t => normalize(t.term).includes(q), hitDef = t => normalize(t.def).includes(q);
  const starts = terms.filter(t => normalize(t.term).startsWith(q)), inTerm = terms.filter(t => hit(t) && !normalize(t.term).startsWith(q)), inDef = terms.filter(t => !hit(t) && hitDef(t));
  return [...starts, ...inTerm, ...inDef];
}
// Returns [[letter, entries[]], ...] sorted A to Z; terms starting with a digit sit under "#".
export function groupByLetter(terms) {
  const by = new Map();
  for (const t of [...terms].sort((a, b) => normalize(a.term).localeCompare(normalize(b.term)))) {
    const c = normalize(t.term)[0] || '#', k = /[a-z]/.test(c) ? c.toUpperCase() : '#';
    if (!by.has(k)) by.set(k, []);
    by.get(k).push(t);
  }
  return [...by.entries()].sort((a, b) => (a[0] === '#') - (b[0] === '#') || a[0].localeCompare(b[0]));
}
// Problems with a glossary file against the real lesson index; used by the validator.
export function glossaryProblems(terms, index) {
  const out = [], seen = new Set();
  for (const e of terms) {
    const where = `glossary "${e.term}"`;
    if (typeof e.term !== 'string' || e.term.length < 2 || e.term.length > 60) out.push(`${where}: term must be 2 to 60 characters`);
    if (typeof e.def !== 'string' || e.def.length < 25 || e.def.length > 240) out.push(`${where}: definition must be 25 to 240 characters`);
    if (/[–—]/.test(`${e.term}${e.def}`)) out.push(`${where}: has an em or en dash`);
    const key = String(e.term).toLowerCase();
    if (seen.has(key)) out.push(`${where}: duplicate term`); seen.add(key);
    const tr = index.find(t => t.id === e.track);
    if (!tr) out.push(`${where}: unknown track ${e.track}`);
    else if (!tr.lessons.some(l => l.id === e.lesson)) out.push(`${where}: lesson ${e.track}/${e.lesson} does not exist`);
  }
  return out;
}
