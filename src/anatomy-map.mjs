// Body diagram regions for the anatomy track. Coordinates are in a 200x320 viewBox (same silhouette front and back).
// id matches the anatomy lesson id. Each region lists left/right ellipses.
export const REGIONS = [
  { id: 'pectoralis-major', label: 'Pectoralis major', view: 'front', shapes: [[80, 96, 20, 14], [120, 96, 20, 14]] },
  { id: 'deltoid', label: 'Deltoid', view: 'front', shapes: [[56, 80, 11, 13], [144, 80, 11, 13]] },
  { id: 'biceps', label: 'Biceps brachii', view: 'front', shapes: [[46, 118, 8, 20], [154, 118, 8, 20]] },
  { id: 'iliopsoas', label: 'Iliopsoas', view: 'front', shapes: [[88, 166, 8, 14], [112, 166, 8, 14]] },
  { id: 'quadriceps', label: 'Quadriceps femoris', view: 'front', shapes: [[82, 216, 13, 32], [118, 216, 13, 32]] },
  { id: 'rotator-cuff', label: 'Rotator cuff', view: 'back', shapes: [[78, 86, 13, 12], [122, 86, 13, 12]] },
  { id: 'latissimus-dorsi', label: 'Latissimus dorsi', view: 'back', shapes: [[80, 122, 15, 26], [120, 122, 15, 26]] },
  { id: 'gluteus-maximus', label: 'Gluteus maximus', view: 'back', shapes: [[84, 170, 15, 15], [116, 170, 15, 15]] },
  { id: 'hamstrings', label: 'Hamstrings', view: 'back', shapes: [[82, 220, 12, 30], [118, 220, 12, 30]] },
  { id: 'gastrocnemius', label: 'Gastrocnemius', view: 'back', shapes: [[82, 280, 10, 20], [118, 280, 10, 20]] },
];
export const regionByLesson = id => REGIONS.find(r => r.id === id) || null;
