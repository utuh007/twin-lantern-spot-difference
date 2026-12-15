// differences.js — builds one twin scene: a seeded field of props for the
// left picture, then a mutated copy for the right picture. Each mutation is
// one fair, findable difference (colour, missing, extra, count, sign, lit,
// flip, pattern, size or shade) with a hit circle and a name for the ticker.

import { mulberry32, PROP_COLORS } from './scene-art.js';
import { PANEL, DIFFERENCE_KINDS } from './worlds.js';

const SIGNS = ['7', '3', '9', 'A', 'K', '5', 'M', '2', 'R', '8'];
const SHADE_PAIRS = {
  '#ef476f': '#f15bb5', '#ffd166': '#fee440', '#06d6a0': '#43aa8b',
  '#118ab2': '#00bbf9', '#ff8c42': '#ffb703', '#9b5de5': '#b388eb',
};
const KIND_LABEL = {
  color: 'changed colour', missing: 'vanished', extra: 'appeared from nowhere',
  count: 'changed in number', sign: 'shows a different sign', lit: 'lit up (or went dark)',
  flip: 'turned the other way', pattern: 'gained a pattern', size: 'grew or shrank',
  shade: 'shifted shade, sneaky!',
};

function shuffled(rng, list) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function makeProp(rng, world, x, y, tier) {
  const type = world.props[Math.floor(rng() * world.props.length)];
  const color = PROP_COLORS[Math.floor(rng() * PROP_COLORS.length)];
  let color2 = PROP_COLORS[Math.floor(rng() * PROP_COLORS.length)];
  if (color2 === color) color2 = '#fff6e3';
  return {
    type, x, y,
    s: (tier >= 2 ? 34 : 40) + rng() * 16,
    color, color2,
    variant: rng(), flip: false, lit: rng() > 0.35,
    pattern: rng() > 0.72, count: 1,
    sign: SIGNS[Math.floor(rng() * SIGNS.length)],
  };
}

// Props live where they belong in a festival stall, never floating at
// random: lanterns/balloons/flags hang from two strings, jars/cups/books
// sit on two wooden shelves, and cats/flowers/boats stand on the counter
// or ground. Each row picks types from the world's own pool.
const ROWS = [
  { kind: 'hang', y: 104, count: 6, types: ['lantern', 'balloon', 'flag', 'star', 'bell', 'bird'] },
  { kind: 'hang', y: 180, count: 6, types: ['lantern', 'balloon', 'flag', 'star', 'bell', 'bird'] },
  { kind: 'shelf', baseline: 296, count: 6, types: ['jar', 'cup', 'book', 'clock', 'sign', 'key', 'hat', 'cat'] },
  { kind: 'shelf', baseline: 384, count: 5, types: ['jar', 'cup', 'book', 'clock', 'sign', 'key', 'hat', 'cat'] },
  { kind: 'ground', baseline: 490, count: 6, types: ['cat', 'flower', 'umbrella', 'shell', 'fish', 'boat', 'sign', 'hat'] },
];

export function buildScene(world, seed, tier) {
  const rng = mulberry32(seed);
  const base = [];
  ROWS.forEach((row, rowIndex) => {
    const pool = row.types.filter((t) => world.props.includes(t));
    const types = pool.length >= 3 ? pool : row.types;
    const xs = [];
    for (let i = 0; i < row.count; i++) {
      xs.push(56 + i * ((PANEL.w - 112) / (row.count - 1)) + (rowIndex % 2 ? 14 : -8));
    }
    for (const slotX of shuffled(rng, xs)) {
      const type = types[Math.floor(rng() * types.length)];
      const prop = makeProp(rng, world, slotX + (rng() - 0.5) * 22, 0, tier);
      prop.type = type;
      prop.zone = row.kind;
      // Each kind rests on the shelf/counter by its own bottom edge, so
      // nothing floats and nothing sinks into the wood.
      const bottom = {
        hat: 0.36, umbrella: 0.68, flower: 0.64, sign: 0.48, cup: 0.38,
        jar: 0.54, book: 0.56, clock: 0.52, key: 0.34, cat: 0.54,
        shell: 0.58, fish: 0.32, boat: 0.54, lantern: 0.58,
      }[type] ?? 0.52;
      prop.y = row.kind === 'hang'
        ? row.y + (rng() - 0.5) * 16
        : row.baseline - prop.s * bottom;
      base.push(prop);
    }
  });
  // Signs in one picture never repeat a letter, so a changed sign is fair.
  const signPool = shuffled(rng, SIGNS);
  let signIndex = 0;
  for (const prop of base) {
    if (prop.type === 'sign') prop.sign = signPool[signIndex++ % signPool.length];
  }

  const left = base.map((p) => ({ ...p }));
  const right = base.map((p) => ({ ...p }));

  // Pick difference targets spread across the panel, never neighbours.
  const targets = [];
  for (const idx of shuffled(rng, base.map((_, i) => i))) {
    if (targets.length >= world.differences) break;
    const p = base[idx];
    if (targets.some((t) => Math.hypot(base[t].x - p.x, base[t].y - p.y) < 104)) continue;
    targets.push(idx);
  }
  for (const idx of shuffled(rng, base.map((_, i) => i))) {
    if (targets.length >= world.differences) break;
    if (!targets.includes(idx)) targets.push(idx);
  }

  // Easier worlds lean on obvious kinds; harder worlds add shade/pattern.
  const kindPool = tier === 0
    ? ['color', 'missing', 'extra', 'count', 'sign', 'lit', 'flip', 'size']
    : tier === 1
      ? ['color', 'missing', 'extra', 'count', 'sign', 'lit', 'flip', 'pattern', 'size']
      : DIFFERENCE_KINDS;
  const kinds = shuffled(rng, kindPool);

  const differences = targets.map((idx, i) => {
    const kind = kinds[i % kinds.length];
    const L = left[idx], R = right[idx];
    applyDifference(rng, kind, L, R);
    return {
      id: i, kind, x: L.x, y: L.y,
      r: Math.max(34, L.s * 0.95),
      label: `The ${L.type} ${KIND_LABEL[kind]}!`,
      found: false,
    };
  });

  return {
    world, seed, tier,
    left: left.filter(Boolean),
    right: right.filter(Boolean),
    differences,
  };
}

function applyDifference(rng, kind, L, R) {
  switch (kind) {
    case 'color': {
      const others = PROP_COLORS.filter((c) => c !== L.color);
      R.color = others[Math.floor(rng() * others.length)];
      break;
    }
    case 'shade': {
      if (!SHADE_PAIRS[L.color]) L.color = '#ef476f';
      R.color = SHADE_PAIRS[L.color];
      break;
    }
    case 'missing':
      R.gone = true;
      break;
    case 'extra':
      L.gone = true;
      break;
    case 'count': {
      const byZone = { hang: ['star', 'balloon', 'bell'], shelf: ['cup', 'jar', 'bell'], ground: ['flower', 'shell', 'star'] };
      const options = byZone[L.zone] || byZone.shelf;
      const type = options[Math.floor(rng() * options.length)];
      L.type = type; R.type = type;
      L.count = 3; R.count = rng() > 0.5 ? 4 : 2;
      L.s = Math.max(L.s, 46); R.s = L.s;
      break;
    }
    case 'sign': {
      if (L.zone === 'hang') { // a sign cannot hang mid-air: recolour instead
        const others = PROP_COLORS.filter((c) => c !== L.color);
        R.color = others[Math.floor(rng() * others.length)];
        break;
      }
      L.type = 'sign'; R.type = 'sign';
      const others = SIGNS.filter((s) => s !== L.sign);
      R.sign = others[Math.floor(rng() * others.length)];
      break;
    }
    case 'lit': {
      if (!['lantern', 'star', 'boat'].includes(L.type)) { L.type = 'lantern'; R.type = 'lantern'; }
      L.lit = true; R.lit = false;
      break;
    }
    case 'flip': {
      if (!['cat', 'bird', 'flag', 'fish', 'boat'].includes(L.type)) {
        const byZone = { hang: 'flag', shelf: 'cat', ground: 'cat' };
        L.type = byZone[L.zone] || 'cat'; R.type = L.type;
      }
      R.flip = true;
      break;
    }
    case 'pattern':
      L.pattern = false; R.pattern = true;
      break;
    case 'size':
      R.s = L.s * (rng() > 0.5 ? 1.38 : 0.68);
      break;
    default:
      R.color = '#ef476f';
  }
  if (L.gone) L.hidden = true;
  if (R.gone) R.hidden = true;
}

export function visibleProps(props) {
  return props.filter((p) => !p.hidden);
}

export function hitDifference(scene, x, y) {
  let best = null, bestDist = Infinity;
  for (const d of scene.differences) {
    if (d.found) continue;
    const dist = Math.hypot(d.x - x, d.y - y);
    if (dist <= d.r && dist < bestDist) { best = d; bestDist = dist; }
  }
  return best;
}
