// Vocab sprint: a timed run of quick questions from recent Daily Core words. Two question types:
// "def" (pick the word for this meaning) and "blank" (pick the word that fits the example sentence).
import { shuffle } from './rounds.mjs';
export const SPRINT_SECONDS = 45, WRONG_PENALTY = 2;
const escRe = t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
export const blankSentence = w => { const re = new RegExp(`\\b${escRe(w.term)}\\w*`, 'i'); return re.test(w.example || '') ? w.example.replace(re, '_____') : null; };
export function sprintQuestion(words, rng = Math.random, lastTerm = null) {
  if (words.length < 3) return null;
  const pool = words.length > 3 ? words.filter(w => w.term !== lastTerm) : words;
  const target = pool[Math.floor(rng() * pool.length)];
  const others = shuffle(words.filter(w => w.term !== target.term), rng).slice(0, 3);
  const options = shuffle([target, ...others], rng), blank = blankSentence(target);
  const useBlank = blank && rng() < 0.5;
  return { type: useBlank ? 'blank' : 'def', prompt: useBlank ? blank : target.definition, options: options.map(o => o.term), answer: options.indexOf(target), term: target.term };
}
export const comboMultiplier = streak => 1 + Math.min(3, Math.floor(streak / 3));
export const pointsFor = streak => 10 * comboMultiplier(streak);
