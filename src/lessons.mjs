// Track lesson progress. state.tracks = { trackId: [lessonId, ...] }
export const completeLesson = (state, trackId, lessonId) => {
  const tracks = { ...(state.tracks || {}) };
  const done = tracks[trackId] || [];
  if (!done.includes(lessonId)) tracks[trackId] = [...done, lessonId];
  return { ...state, tracks };
};
export const trackProgress = (state, track) => {
  const done = (state.tracks?.[track.id] || []).filter(id => track.lessons.some(l => l.id === id));
  return { done: done.length, total: track.lessons.length, complete: track.lessons.length > 0 && done.length === track.lessons.length };
};
export const nextLesson = (state, track) => track.lessons.find(l => !(state.tracks?.[track.id] || []).includes(l.id));
