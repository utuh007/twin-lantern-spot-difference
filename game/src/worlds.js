// worlds.js — the 8 festival worlds, their palettes, prop pools and the
// difficulty ladder. 8 worlds x 3 acts = 24 scenes; the difference counts
// below add up to 267 differences across the whole story.

export const PANEL = { w: 618, h: 520, leftX: 6, rightX: 636, topY: 30 };
export const CANVAS = { w: 1260, h: 560 };

export const WORLDS = [
  {
    id: 'market', name: 'Lantern Market', icon: '🏮', tier: 'Easy', differences: 10,
    sky: ['#2b1b5e', '#7b2d8b', '#ff8c42'], ground: '#4a235a', band: '#5e2b73',
    silhouette: '#341a52', accent: '#ffd166',
    props: ['lantern', 'balloon', 'flag', 'cat', 'jar', 'hat', 'sign', 'cup', 'star', 'bell'],
    blurb: 'Stalls, strings of light and one very smug cat.',
  },
  {
    id: 'harbor', name: 'Firefly Harbor', icon: '⛵', tier: 'Easy', differences: 10,
    sky: ['#0b2a5b', '#14608f', '#f4a261'], ground: '#0d3b66', band: '#12608f',
    silhouette: '#0a2547', accent: '#90e0ef',
    props: ['boat', 'fish', 'lantern', 'bird', 'shell', 'flag', 'star', 'bell', 'cup', 'sign'],
    blurb: 'Boats bobbing under a sky full of fireflies.',
  },
  {
    id: 'garden', name: 'Moon Garden', icon: '🌸', tier: 'Medium', differences: 11,
    sky: ['#123524', '#1e6f50', '#b7e4c7'], ground: '#1b4332', band: '#2d6a4f',
    silhouette: '#0d2b1d', accent: '#ffb7c5',
    props: ['flower', 'bird', 'lantern', 'cat', 'balloon', 'star', 'jar', 'bell', 'hat', 'flag'],
    blurb: 'Blossom trees, stone lanterns and hidden birds.',
  },
  {
    id: 'station', name: 'Starlight Station', icon: '🚂', tier: 'Medium', differences: 11,
    sky: ['#1d3557', '#457b9d', '#f1fa8c'], ground: '#2b2d42', band: '#3d405b',
    silhouette: '#16213e', accent: '#ffd166',
    props: ['clock', 'sign', 'lantern', 'hat', 'cup', 'flag', 'star', 'bell', 'jar', 'book'],
    blurb: 'The night train leaves when the clock says so.',
  },
  {
    id: 'kitchen', name: 'Festival Kitchen', icon: '🧁', tier: 'Medium', differences: 11,
    sky: ['#5c1a1b', '#9d2c2c', '#ffb703'], ground: '#6a040f', band: '#8d0801',
    silhouette: '#43060c', accent: '#ffe5b4',
    props: ['cup', 'jar', 'lantern', 'cat', 'sign', 'bell', 'star', 'hat', 'flower', 'balloon'],
    blurb: 'Cakes, teapots and a cat who wants both.',
  },
  {
    id: 'beach', name: 'Sunset Beach', icon: '🏖️', tier: 'Hard', differences: 12,
    sky: ['#3a0ca3', '#f72585', '#ffb703'], ground: '#e9c46a', band: '#2a9d8f',
    silhouette: '#4361ee', accent: '#ffffff',
    props: ['umbrella', 'shell', 'fish', 'bird', 'balloon', 'star', 'hat', 'cup', 'flag', 'cat'],
    blurb: 'Umbrellas, shells and the last swim of the day.',
  },
  {
    id: 'library', name: 'Whisper Library', icon: '📚', tier: 'Hard', differences: 12,
    sky: ['#2d1b0e', '#6f4518', '#e0a458'], ground: '#3e2723', band: '#5d4037',
    silhouette: '#211208', accent: '#ffd166',
    props: ['book', 'lantern', 'clock', 'cat', 'key', 'sign', 'cup', 'star', 'bell', 'jar'],
    blurb: 'Tall shelves, warm lamps and one missing key.',
  },
  {
    id: 'rooftops', name: 'Rooftop City', icon: '🌃', tier: 'Expert', differences: 12,
    sky: ['#0f0c29', '#302b63', '#ff6b9d'], ground: '#1b1b3a', band: '#252550',
    silhouette: '#12122b', accent: '#7bf1c8',
    props: ['lantern', 'cat', 'bird', 'star', 'sign', 'flag', 'balloon', 'clock', 'key', 'bell'],
    blurb: 'Chimneys, antennas and cats above the city.',
  },
];

export const ACTS_PER_WORLD = 3;
export const TOTAL_SCENES = WORLDS.length * ACTS_PER_WORLD;
export const TOTAL_DIFFERENCES =
  WORLDS.reduce((sum, w) => sum + w.differences, 0) * ACTS_PER_WORLD;

export const MODES = {
  story: { label: 'Story', seconds: 180, hints: 3 },
  blitz: { label: 'Blitz', seconds: 90, hints: 2 },
  zen: { label: 'Zen', seconds: 0, hints: 5 },
  daily: { label: 'Daily Seed', seconds: 180, hints: 3 },
};

// Difference kinds, in the order the game teaches them. Later worlds use
// the subtler kinds more often (see differences.js).
export const DIFFERENCE_KINDS = [
  'color', 'missing', 'extra', 'count', 'sign', 'lit', 'flip', 'pattern', 'size', 'shade',
];

export function worldForScene(sceneIndex) {
  return WORLDS[Math.floor(sceneIndex / ACTS_PER_WORLD) % WORLDS.length];
}

export function actForScene(sceneIndex) {
  return (sceneIndex % ACTS_PER_WORLD) + 1;
}

export function sceneTitle(sceneIndex) {
  const w = worldForScene(sceneIndex);
  return `${w.icon} ${w.name} · Act ${['I', 'II', 'III'][actForScene(sceneIndex) - 1]}`;
}
