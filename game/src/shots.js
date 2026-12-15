// shots.js — deterministic staged scenes for the four screenshots, so each
// one shows the game mid-hunt: markers found, several still hiding, the
// counter, the lantern timer, combo, hint glow and the Lantern Lens.

export const SHOT_PLANS = {
  cover: {
    scene: 2, mode: 'story', found: 4, combo: 4, score: 1150,
    secondsLeft: 141, hintsLeft: 3,
    message: '🏮 Lantern Market · Act III — 4 found, 6 still hiding. Chain finds for combo!',
  },
  harbor: {
    scene: 4, mode: 'story', found: 4, combo: 3, score: 980,
    secondsLeft: 118, hintsLeft: 2, hint: true, lens: true,
    message: '💡 Hint glows over one quadrant · 🔍 Lantern Lens zooms ×1.9',
  },
  blitz: {
    scene: 16, mode: 'blitz', found: 7, combo: 7, score: 2640,
    secondsLeft: 14, hintsLeft: 1,
    message: '⚡ BLITZ — lanterns nearly out! +15s for every scene cleared',
  },
  complete: {
    scene: 7, mode: 'story', found: 99, combo: 11, score: 3210,
    secondsLeft: 96, hintsLeft: 2, complete: true,
    message: '🎉 Moon Garden clear — every difference found!',
  },
};

export function shotPlanFromUrl() {
  const params = new URLSearchParams(window.location.search);
  const name = params.get('shot');
  return name && SHOT_PLANS[name] ? { name, ...SHOT_PLANS[name] } : null;
}
