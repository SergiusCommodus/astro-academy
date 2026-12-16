// Lightweight achievements tied to real milestones. Pure functions over the saved progress state.
// State it reads: completed[], best (best streak), tracks{id:[lessonIds]}, finished{trackId:date}, certs{trackId:date},
// reviews{key:{best,total}}, explain{key:{passed}}, played{game:true}. State it writes: achievements{id:date}.
const bossesDown = s => Object.values(s.boss || {}).filter(b => b && b.passed).length;
export const AURA_TRACKS = ['aura-styling', 'aura-fitness', 'aura-presence'];
export const lessonCount = s => Object.values(s.tracks || {}).reduce((n, a) => n + (Array.isArray(a) ? a.length : 0), 0);
const sessions = s => (s.completed || []).length;
const bestStreak = s => Math.max(s.best || 0, s.streak || 0);
const count = o => Object.keys(o || {}).length;
const perfectReviews = s => Object.values(s.reviews || {}).filter(r => r && r.total > 0 && r.best === r.total).length;
const passedExplains = s => Object.values(s.explain || {}).filter(r => r && r.passed).length;
const auraDone = s => AURA_TRACKS.filter(id => (s.finished || {})[id]).length;

// icon names come from web/icons.js
export const BADGES = [
  { id: 'first-session', title: 'Day one', desc: 'Finish your first daily session.', icon: 'daily', have: sessions, need: 1 },
  { id: 'first-lesson', title: 'First lesson', desc: 'Complete a lesson in any track.', icon: 'book', have: lessonCount, need: 1 },
  { id: 'streak-3', title: 'Three in a row', desc: 'Reach a 3 day streak.', icon: 'flame', have: bestStreak, need: 3 },
  { id: 'streak-7', title: 'Week warrior', desc: 'Reach a 7 day streak.', icon: 'flame', have: bestStreak, need: 7 },
  { id: 'streak-30', title: 'Thirty strong', desc: 'Reach a 30 day streak.', icon: 'flame', have: bestStreak, need: 30 },
  { id: 'lessons-25', title: 'Deep reader', desc: 'Complete 25 lessons.', icon: 'tracks', have: lessonCount, need: 25 },
  { id: 'first-track', title: 'Track finished', desc: 'Finish every lesson in a track.', icon: 'check', have: s => count(s.finished), need: 1 },
  { id: 'first-cert', title: 'Certified', desc: 'Make your first completion certificate.', icon: 'award', have: s => count(s.certs), need: 1 },
  { id: 'explainer', title: 'Teach it back', desc: 'Pass a graded explain-it-back.', icon: 'book', have: passedExplains, need: 1 },
  { id: 'perfect-review', title: 'Flawless recall', desc: 'Score 100 percent on a mixed review.', icon: 'check', have: perfectReviews, need: 1 },
  { id: 'aura-finish', title: 'Aura complete', desc: 'Finish an Aura track.', icon: 'aura', have: auraDone, need: 1 },
  { id: 'boss-down', title: 'Boss down', desc: 'Defeat a track boss review.', icon: 'award', have: bossesDown, need: 1 },
  { id: 'recall-5', title: 'It stuck', desc: 'Master 5 questions through spaced review.', icon: 'refresh', have: s => s.mastered || 0, need: 5 },
  { id: 'quick-judge', title: 'Quick judgment', desc: 'Score 150 in a True or false round.', icon: 'check', have: s => s.tfBest || 0, need: 150 },
  { id: 'typist', title: 'Spelled out', desc: 'Score 12 in a Typed answers round.', icon: 'book', have: s => s.typedBest || 0, need: 12 },
  { id: 'game-trio', title: 'Brain gym', desc: 'Play 3 different games.', icon: 'game', have: s => count(s.played), need: 3 },
];
export const badgeProgress = (b, s) => { const have = Math.min(b.have(s), b.need); return { have, need: b.need, done: have >= b.need }; };
export const earnedIds = s => Object.keys(s.achievements || {});
// Returns { state, fresh: [badges newly earned] }. Never removes a badge once earned.
export function evaluate(state, today = new Date().toISOString().slice(0, 10)) {
  const have = { ...(state.achievements || {}) }, fresh = [];
  for (const b of BADGES) if (!have[b.id] && badgeProgress(b, state).done) { have[b.id] = today; fresh.push(b); }
  return { state: fresh.length ? { ...state, achievements: have } : state, fresh };
}
export const STREAK_MILESTONES = [3, 7, 14, 30, 60, 90];
export const isStreakMilestone = n => STREAK_MILESTONES.includes(n);
