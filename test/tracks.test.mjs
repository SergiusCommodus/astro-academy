import test from 'node:test';
import assert from 'node:assert/strict';
import { unlockedTracks, TRACKS } from '../src/tracks.mjs';
test('only speaking at start, others unlock after 5 speaking days', () => {
  assert.deepEqual(unlockedTracks({}).map(t => t.id), ['speaking']);
  assert.equal(unlockedTracks({ speaking: 4 }).length, 1);
  assert.equal(unlockedTracks({ speaking: 5 }).length, TRACKS.length);
});
