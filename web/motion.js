// One place that decides whether motion is reduced: the OS preference, or the in-app "Calm mode" switch (Settings).
const mq = matchMedia('(prefers-reduced-motion: reduce)');
export const reduced = () => mq.matches || document.documentElement.dataset.motion === 'calm';
export const applyMotion = on => { if (on) document.documentElement.dataset.motion = 'calm'; else delete document.documentElement.dataset.motion; };
