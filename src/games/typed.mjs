// Typed answers: a definition or sentence with the term hidden, and the learner types the term.
// Answers are forgiving about case, spacing, a leading "the" or "a", the acronym in brackets, and one small typo in a long word.
import { shuffle } from './rounds.mjs';
export const TYPED_ROUNDS = 8;
const strip = s => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
const noArticle = s => s.replace(/^(the|a|an) /, '');
// "Customer acquisition cost (CAC)" accepts the full name or just CAC; "Price to earnings ratio (P/E)" accepts "pe" too.
export function answerVariants(term) {
  const out = new Set(), m = String(term).match(/^(.*?)\s*\(([^)]+)\)\s*$/);
  const add = s => { const v = noArticle(strip(s)); if (v) out.add(v); };
  if (m) { add(m[1]); add(m[2]); add(m[2].replace(/[^A-Za-z0-9]/g, '')); } else add(term);
  add(String(term).replace(/\(([^)]+)\)/g, ' '));
  if (!/\s/.test(String(term).trim())) add(String(term).replace(/[^A-Za-z0-9]/g, '')); // 401(k) -> 401k
  return [...out];
}
export function editDistance(a, b) {
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return dp[a.length][b.length];
}
// 'exact' | 'close' (one slip in a word of 6+ letters, still counts) | 'wrong'
export function judgeTyped(input, term) {
  const got = noArticle(strip(input));
  if (!got) return 'wrong';
  const vars = answerVariants(term);
  if (vars.includes(got) || got === noArticle(strip(term))) return 'exact';
  return vars.some(v => v.length >= 6 && editDistance(got, v) <= 1) ? 'close' : 'wrong';
}
const escRe = t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// Hide every form of the term inside a sentence so the prompt never gives the answer away.
export function maskTerm(text, term) {
  let out = String(text);
  for (const v of [String(term).replace(/\s*\([^)]*\)\s*/g, ' ').trim(), ...String(term).match(/\(([^)]+)\)/g)?.map(x => x.slice(1, -1)) || []]) {
    if (v.length < 2) continue;
    out = out.replace(new RegExp(`\\b${escRe(v)}\\w*`, 'gi'), '_____');
  }
  return out;
}
// pool items: { term, def, source } where def is a definition or a sentence using the term.
export function typedRound(pool, n = TYPED_ROUNDS, rng = Math.random) {
  const seen = new Set(), out = [];
  for (const e of shuffle(pool, rng)) {
    const k = strip(e.term); if (seen.has(k)) continue;
    const prompt = maskTerm(e.def, e.term);
    if (prompt === e.def && !/^[A-Z]/.test(prompt)) continue;
    seen.add(k); out.push({ term: e.term, prompt, source: e.source, hint: strip(e.term).replace(/\(.*$/, '').trim() });
    if (out.length >= n) break;
  }
  return out;
}
export const patternOf = term => String(term).replace(/\s*\([^)]*\)\s*/g, ' ').trim().split(/\s+/).map(w => w.length).join(' + ');
export const typedPoints = (verdict, usedHint) => verdict === 'wrong' ? 0 : usedHint ? 1 : 2;
export const firstLetterHint = term => String(term).trim()[0].toUpperCase();
