// Length-bias guard for check questions. Pure functions, no DOM.
// A learner can guess a question without knowing the lesson if the right option is visibly longer than the others.
export const RATIO = 1.25;     // right option more than 25% longer than the longest wrong one ...
export const MIN_GAP = 10;     // ... and at least this many characters longer: "meaningfully longer"
export const MAX_LONGEST_SHARE = 0.5; // across a track, the right option may be strictly the longest in at most half the questions
export const MIN_TRACK_QUESTIONS = 10;

const len = s => String(s ?? '').trim().length;

export function longestWrong(check) {
  return Math.max(...check.options.filter((_, i) => i !== check.answer).map(len));
}

export function lengthBiased(check) {
  const a = len(check.options[check.answer]);
  const m = longestWrong(check);
  return a > m * RATIO && a - m >= MIN_GAP;
}

export function strictlyLongest(check) {
  return len(check.options[check.answer]) > longestWrong(check);
}

// Returns { biased: [ids], share, overShare } for a list of lessons with .check.
export function trackLengthReport(lessons) {
  const biased = lessons.filter(l => lengthBiased(l.check)).map(l => l.id);
  const longest = lessons.filter(l => strictlyLongest(l.check)).length;
  const share = lessons.length ? longest / lessons.length : 0;
  return { biased, share, overShare: lessons.length >= MIN_TRACK_QUESTIONS && share > MAX_LONGEST_SHARE };
}
