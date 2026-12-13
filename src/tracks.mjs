// Track unlock: a track unlocks after N completed days in a given theme (or in its prerequisite track).
export const TRACKS = [
  { id: 'speaking', title: 'Speaking and presenting', theme: null, unlockAfter: 0 },
  { id: 'math-science', title: 'Math and science thinking', requires: 'speaking', unlockAfter: 5 },
  { id: 'business-ai', title: 'Business and AI literacy', requires: 'speaking', unlockAfter: 5 },
];
// daysByTrack: { trackId: number of completed days }
export const isUnlocked = (track, daysByTrack = {}) =>
  !track.requires || (daysByTrack[track.requires] || 0) >= track.unlockAfter;
export const unlockedTracks = (daysByTrack, tracks = TRACKS) => tracks.filter(t => isUnlocked(t, daysByTrack));
