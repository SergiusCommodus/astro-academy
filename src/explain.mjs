// Explain-it-back grading. Pure functions, no DOM. A lesson carries a rubric:
//   rubric: [{ point: "short label of one idea", any: ["stem", "stem", ...] }, ...]
// A stem matches a word when the word starts with it ("orbit" matches orbits, orbital). The learner passes when they
// write enough words in their own words and cover enough of the rubric's ideas.
export const MIN_WORDS = 12;
export const NEED_RATIO = 0.6;

export const wordsOf = s => String(s ?? '').toLowerCase().match(/[a-z0-9]+/g) || [];
export const stemHits = (words, stems) => (stems || []).filter(st => words.some(w => w.startsWith(String(st).toLowerCase())));
export const needed = n => Math.max(1, Math.ceil(n * NEED_RATIO));

// Share of the answer's 5-word runs that also appear in the lesson text: high means it was copied, not explained.
export function copiedRatio(text, source, n = 5) {
  const a = wordsOf(text), b = wordsOf(source);
  if (a.length < n || b.length < n) return 0;
  const grams = new Set();
  for (let i = 0; i + n <= b.length; i++) grams.add(b.slice(i, i + n).join(' '));
  let hit = 0, total = 0;
  for (let i = 0; i + n <= a.length; i++) { total++; if (grams.has(a.slice(i, i + n).join(' '))) hit++; }
  return total ? hit / total : 0;
}

export function gradeExplanation(text, rubric, opts = {}) {
  const { minWords = MIN_WORDS, source = '', maxCopied = 0.6, maxKeywordShare = 0.7 } = opts;
  if (!Array.isArray(rubric) || !rubric.length) return { graded: false, passed: false, message: 'This lesson has no rubric yet.' };
  const words = wordsOf(text), unique = new Set(words);
  const points = rubric.map(r => ({ point: r.point, matched: stemHits(words, r.any), covered: stemHits(words, r.any).length > 0 }));
  const covered = points.filter(p => p.covered), missed = points.filter(p => !p.covered);
  const need = needed(rubric.length);
  // A list of keywords is not an explanation: most distinct words being rubric stems is a red flag.
  const allStems = rubric.flatMap(r => r.any || []);
  const keywordWords = [...unique].filter(w => allStems.some(st => w.startsWith(String(st).toLowerCase())));
  const keywordShare = unique.size ? keywordWords.length / unique.size : 0;
  const copied = copiedRatio(text, source);
  const problems = [];
  if (words.length < minWords) problems.push(`Write at least ${minWords} words (you wrote ${words.length}).`);
  else if (keywordShare > maxKeywordShare && unique.size < 40) problems.push('That reads like a list of key words. Explain it in full sentences.');
  if (copied > maxCopied) problems.push('That is very close to the lesson text. Put it in your own words.');
  const passed = !problems.length && covered.length >= need;
  const message = passed
    ? (missed.length ? `Good explanation. You could also mention: ${missed.map(m => m.point).join('; ')}.` : 'Excellent. You covered every key idea.')
    : problems.length ? problems[0] : `Not quite yet. Try to cover ${need - covered.length} more of the key ideas.`;
  return { graded: true, passed, score: covered.length, total: rubric.length, needed: need, covered, missed, words: words.length, problems, message };
}

// Checks a rubric is well formed (used by the validator and tests).
export function rubricProblems(rubric, lessonText = '') {
  const out = [];
  if (!Array.isArray(rubric) || rubric.length < 3 || rubric.length > 4) return ['rubric needs 3 or 4 points'];
  const words = wordsOf(lessonText);
  rubric.forEach((r, i) => {
    if (!r || typeof r.point !== 'string' || !r.point.trim()) out.push(`point ${i + 1} has no label`);
    if (!Array.isArray(r?.any) || r.any.length < 3 || r.any.length > 8) out.push(`point ${i + 1} needs 3 to 8 stems`);
    else {
      if (r.any.some(s => typeof s !== 'string' || !/^[a-z0-9]{4,}$/.test(s) && !/^[0-9]{1,}$/.test(s))) out.push(`point ${i + 1} has a bad stem (lowercase letters/digits, 4+ chars)`);
      if (lessonText && !stemHits(words, r.any).length) out.push(`point ${i + 1} ("${r.point}") never appears in the lesson text`);
    }
  });
  return out;
}
