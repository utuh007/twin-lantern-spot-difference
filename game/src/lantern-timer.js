// lantern-timer.js — time pressure you can see: a row of festival lanterns
// that burn out one by one, plus combo scoring and star ratings.

export const LANTERN_COUNT = 18;

export class LanternTimer {
  constructor(seconds) {
    this.total = seconds;
    this.left = seconds;
    this.running = seconds > 0;
    this.lastWholeSecond = Math.ceil(seconds);
  }

  tick(dt) {
    if (!this.running) return false;
    this.left = Math.max(0, this.left - dt);
    const whole = Math.ceil(this.left);
    const crossedSecond = whole !== this.lastWholeSecond;
    this.lastWholeSecond = whole;
    if (this.left <= 0) this.running = false;
    return crossedSecond;
  }

  penalise(seconds) {
    if (this.total > 0) this.left = Math.max(0, this.left - seconds);
  }

  bonus(seconds) {
    if (this.total > 0) this.left = Math.min(this.total, this.left + seconds);
  }

  get fraction() {
    return this.total > 0 ? this.left / this.total : 1;
  }

  get litLanterns() {
    return Math.ceil(this.fraction * LANTERN_COUNT);
  }

  get expired() {
    return this.total > 0 && this.left <= 0;
  }

  get urgent() {
    return this.total > 0 && this.left <= 15;
  }

  label() {
    if (this.total === 0) return 'ZEN ∞';
    const s = Math.ceil(this.left);
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  }
}

export function renderLanternRow(rowEl, timer) {
  if (rowEl.children.length !== LANTERN_COUNT) {
    rowEl.innerHTML = '';
    for (let i = 0; i < LANTERN_COUNT; i++) {
      const lamp = document.createElement('div');
      lamp.className = 'lamp';
      rowEl.appendChild(lamp);
    }
  }
  const lit = timer.litLanterns;
  [...rowEl.children].forEach((lamp, i) => {
    lamp.className = 'lamp' + (i >= lit ? ' out' : timer.urgent ? ' low' : '');
  });
}

export class ComboScore {
  constructor() {
    this.score = 0;
    this.combo = 0;
    this.bestCombo = 0;
    this.mistakes = 0;
    this.hintsUsed = 0;
  }

  find() {
    this.combo += 1;
    this.bestCombo = Math.max(this.bestCombo, this.combo);
    const points = 100 + (this.combo - 1) * 25;
    this.score += points;
    return points;
  }

  wrong() {
    this.combo = 0;
    this.mistakes += 1;
    this.score = Math.max(0, this.score - 25);
  }

  hint() {
    this.hintsUsed += 1;
    this.score = Math.max(0, this.score - 50);
  }

  clearBonus(secondsLeft) {
    const bonus = Math.round(secondsLeft) * 5;
    this.score += bonus;
    return bonus;
  }
}

export function starRating({ mistakes, hintsUsed, fractionLeft }) {
  let stars = 3;
  if (mistakes >= 3 || hintsUsed >= 2) stars -= 1;
  if (mistakes >= 6 || hintsUsed >= 3 || fractionLeft < 0.12) stars -= 1;
  return Math.max(1, stars);
}
