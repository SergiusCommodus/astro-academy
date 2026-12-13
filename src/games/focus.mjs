// Focus Tap (pure logic): a go/no-go attention game. Cyan cell = tap it, amber cell = leave it alone.
export const CELLS = 9;
export const ROUNDS = 20;
export const newFocus = () => ({ round: 0, hits: 0, misses: 0, falseAlarms: 0, skips: 0, over: false });
export const makeRound = (rng = Math.random) => ({ cell: Math.floor(rng() * CELLS), kind: rng() < 0.7 ? 'go' : 'nogo' });
// tapped: true if the player tapped the lit cell before it timed out, false if the round timed out untouched
export function judge(state, round, tapped) {
  if (state.over) return { state, result: 'over' };
  let result, s = { ...state, round: state.round + 1 };
  if (round.kind === 'go') { result = tapped ? 'hit' : 'miss'; tapped ? s.hits++ : s.misses++; }
  else { result = tapped ? 'false-alarm' : 'skip'; tapped ? s.falseAlarms++ : s.skips++; }
  s.over = s.round >= ROUNDS;
  return { state: s, result };
}
export const focusScore = s => Math.max(0, s.hits * 5 + s.skips * 3 - s.falseAlarms * 4 - s.misses * 2);
export const focusMax = () => ROUNDS * 5;
