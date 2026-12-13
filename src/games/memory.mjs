// Sequence memory game (pure logic). Watch a growing sequence of tiles, then repeat it.
export const GRID = 4; // 4 tiles
export const newGame = (rng = Math.random) => ({ seq: [randTile(rng)], input: [], level: 1, over: false });
const randTile = rng => Math.floor(rng() * GRID);
// returns { state, result: 'continue' | 'next' | 'wrong' }
export function press(state, tile, rng = Math.random) {
  if (state.over) return { state, result: 'wrong' };
  const i = state.input.length;
  if (state.seq[i] !== tile) return { state: { ...state, over: true }, result: 'wrong' };
  const input = [...state.input, tile];
  if (input.length === state.seq.length) {
    return { state: { seq: [...state.seq, randTile(rng)], input: [], level: state.level + 1, over: false }, result: 'next' };
  }
  return { state: { ...state, input }, result: 'continue' };
}
export const score = state => state.level - 1;
