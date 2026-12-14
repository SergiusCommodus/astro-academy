// Body diagram regions for the anatomy track. Coordinates are in a 200x320 viewBox (same silhouette front and back):
// head circle (100,28 r18), torso (64,60)-(136,60)-(128,160)-(72,160), arms from the shoulders to y=140, legs from y=160 to y=305.
// A shape is [cx, cy, rx, ry] or [cx, cy, rx, ry, rotationDegrees]. id matches the anatomy lesson id.
// pair() mirrors a left-side shape across the midline (x=100) and negates its rotation; mid() is a single midline shape.
const pair = (cx, cy, rx, ry, rot = 0) => [[cx, cy, rx, ry, rot], [200 - cx, cy, rx, ry, -rot]];
const mid = (cx, cy, rx, ry, rot = 0) => [[cx, cy, rx, ry, rot]];

export const REGIONS = [
  // ---- front view
  { id: 'masseter-temporalis', label: 'Masseter and temporalis', view: 'front', shapes: [...pair(85, 36, 4.5, 6.5, 8), ...pair(86, 21, 5, 6, -10)] },
  { id: 'platysma', label: 'Platysma', view: 'front', shapes: mid(100, 54, 13, 4.5) },
  { id: 'sternocleidomastoid', label: 'Sternocleidomastoid', view: 'front', shapes: pair(92, 54, 3.5, 9, -24) },
  { id: 'deltoid', label: 'Deltoid', view: 'front', shapes: pair(56, 80, 11, 13) },
  { id: 'pectoralis-major', label: 'Pectoralis major', view: 'front', shapes: pair(80, 96, 20, 14) },
  { id: 'pectoralis-minor', label: 'Pectoralis minor', view: 'front', shapes: pair(77, 85, 7, 5, 28) },
  { id: 'serratus-anterior', label: 'Serratus anterior', view: 'front', shapes: pair(72, 114, 4.5, 14, 6) },
  { id: 'diaphragm', label: 'Diaphragm', view: 'front', shapes: mid(100, 116, 24, 7) },
  { id: 'biceps', label: 'Biceps brachii', view: 'front', shapes: pair(46, 118, 8, 20) },
  { id: 'brachialis', label: 'Brachialis', view: 'front', shapes: pair(45, 133, 6, 8) },
  { id: 'brachioradialis', label: 'Brachioradialis', view: 'front', shapes: pair(43, 144, 5, 9) },
  { id: 'rectus-abdominis', label: 'Rectus abdominis', view: 'front', shapes: [...pair(94, 134, 5.5, 24), ] },
  { id: 'external-oblique', label: 'External oblique', view: 'front', shapes: pair(79, 138, 8, 15, -12) },
  { id: 'internal-oblique', label: 'Internal oblique', view: 'front', shapes: pair(85, 152, 7, 8, 24) },
  { id: 'iliopsoas', label: 'Iliopsoas', view: 'front', shapes: pair(88, 166, 8, 14) },
  { id: 'tensor-fasciae-latae', label: 'Tensor fasciae latae', view: 'front', shapes: pair(74, 178, 5, 10, 8) },
  { id: 'sartorius', label: 'Sartorius', view: 'front', shapes: pair(83, 205, 3.2, 38, -10) },
  { id: 'adductor-longus', label: 'Adductor longus', view: 'front', shapes: pair(93, 190, 5, 16, -8) },
  { id: 'quadriceps', label: 'Quadriceps femoris', view: 'front', shapes: pair(82, 216, 13, 32) },
  { id: 'tibialis-anterior', label: 'Tibialis anterior', view: 'front', shapes: pair(82, 268, 4.5, 20) },
  { id: 'fibularis-longus', label: 'Fibularis longus', view: 'front', shapes: pair(75, 262, 3.5, 17) },
  // ---- back view
  { id: 'levator-scapulae', label: 'Levator scapulae', view: 'back', shapes: pair(88, 67, 3.5, 12, 34) },
  { id: 'trapezius', label: 'Trapezius', view: 'back', shapes: [...pair(86, 66, 15, 6.5, -18), ...pair(90, 90, 12, 9), ...mid(100, 112, 7, 11)] },
  { id: 'rhomboids', label: 'Rhomboids', view: 'back', shapes: pair(93, 97, 5.5, 9, -22) },
  { id: 'rotator-cuff', label: 'Rotator cuff', view: 'back', shapes: pair(78, 86, 13, 12) },
  { id: 'teres-major', label: 'Teres major', view: 'back', shapes: pair(71, 97, 8, 4, 22) },
  { id: 'triceps-brachii', label: 'Triceps brachii', view: 'back', shapes: pair(48, 112, 8, 22) },
  { id: 'latissimus-dorsi', label: 'Latissimus dorsi', view: 'back', shapes: pair(80, 122, 15, 26) },
  { id: 'erector-spinae', label: 'Erector spinae', view: 'back', shapes: pair(94, 128, 4.5, 34) },
  { id: 'gluteus-medius-minimus', label: 'Gluteus medius and minimus', view: 'back', shapes: pair(74, 158, 10, 7, -18) },
  { id: 'gluteus-maximus', label: 'Gluteus maximus', view: 'back', shapes: pair(84, 172, 15, 14) },
  { id: 'hamstrings', label: 'Hamstrings', view: 'back', shapes: pair(82, 222, 12, 30) },
  { id: 'gastrocnemius', label: 'Gastrocnemius', view: 'back', shapes: pair(82, 276, 10, 17) },
  { id: 'soleus', label: 'Soleus', view: 'back', shapes: pair(82, 296, 8, 8) },
];

// The silhouette every region is placed on (shared with the renderer so drawing and tests cannot drift).
export const SILHOUETTE = {
  head: { cx: 100, cy: 28, r: 18 },
  neck: { x1: 92, y1: 44, x2: 108, y2: 62 },
  torso: [[64, 60], [136, 60], [128, 160], [72, 160]],
  limbs: [[58, 62, 44, 140, 16], [142, 62, 156, 140, 16], [86, 160, 82, 305, 26], [114, 160, 118, 305, 26]], // x1,y1,x2,y2,width
};
const segDist = (px, py, [x1, y1, x2, y2]) => { const dx = x2 - x1, dy = y2 - y1, t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / (dx * dx + dy * dy))); return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy)); };
const inPoly = (px, py, poly) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if ((yi > py) !== (yj > py) && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) c = !c; } return c; };
// True when a point lies on the drawn body (within `tol` of its edge).
export function onBody(px, py, tol = 2) {
  const { head, neck, torso, limbs } = SILHOUETTE;
  if (Math.hypot(px - head.cx, py - head.cy) <= head.r + tol) return true;
  if (px >= neck.x1 - tol && px <= neck.x2 + tol && py >= neck.y1 - tol && py <= neck.y2 + tol) return true;
  if (inPoly(px, py, torso)) return true;
  const edge = torso.some((a, i) => { const b = torso[(i + 1) % torso.length]; return segDist(px, py, [a[0], a[1], b[0], b[1]]) <= tol; });
  return edge || limbs.some(l => segDist(px, py, l) <= l[4] / 2 + tol);
}

// Anatomy lessons about structures that are not muscles. They keep a diagram spec instead of a body region.
export const NON_MUSCLE_LESSONS = ['knee-ligaments', 'pelvis-femur-landmarks'];

export const regionByLesson = id => REGIONS.find(r => r.id === id) || null;
export const shapeAttr = ([cx, cy, rx, ry, rot = 0]) => `cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"${rot ? ` transform="rotate(${rot} ${cx} ${cy})"` : ''}`;
