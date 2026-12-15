// main.js — Twin Lanterns game flow: menu, 24 scenes across 8 worlds,
// Story / Blitz / Zen / Daily modes, marking differences, hints, lens,
// combo scoring, lantern timer, scene-clear stars and saved progress.

import { WORLDS, MODES, PANEL, TOTAL_SCENES, worldForScene, sceneTitle } from './worlds.js';
import { buildScene, hitDifference } from './differences.js';
import { drawTwinPanels, drawWrongMarks, drawKeyboardCursor, Particles } from './render.js';
import { LanternTimer, ComboScore, renderLanternRow, starRating } from './lantern-timer.js';
import { HintGlow, LanternLens } from './hint-lens.js';
import { bindInput, KeyboardCursor } from './input.js';
import { shotPlanFromUrl } from './shots.js';
import * as sfx from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const sceneCanvas = document.createElement('canvas');
sceneCanvas.width = canvas.width; sceneCanvas.height = canvas.height;
const sceneCtx = sceneCanvas.getContext('2d');

const el = (id) => document.getElementById(id);
const hud = {
  sceneLabel: el('sceneLabel'), left: el('leftCount'), found: el('foundCount'),
  combo: el('comboCount'), score: el('scoreCount'), timerText: el('timerText'),
  lanternRow: el('lanternRow'), hintBtn: el('hintBtn'), lensBtn: el('lensBtn'),
  ticker: el('tickerMsg'), progress: el('progressLanterns'),
  menu: el('menuOverlay'), end: el('endOverlay'),
  endTitle: el('endTitle'), endStars: el('endStars'), endText: el('endText'),
  nextBtn: el('nextBtn'),
};

const state = {
  screen: 'menu', // menu | playing | complete | gameover
  mode: 'story',
  sceneIndex: 0,
  scene: null,
  timer: new LanternTimer(180),
  score: new ComboScore(),
  hintsLeft: 3,
  paused: false,
  frozen: false, // staged screenshot: timer and particles hold still
  scenesCleared: 0,
  wrongMarks: [],
  shakeUntil: 0,
  stars: loadStars(),
};
const particles = new Particles();
const hintGlow = new HintGlow();
const lens = new LanternLens();
const cursor = new KeyboardCursor();

function loadStars() {
  try { return JSON.parse(localStorage.getItem('twin-lanterns-stars') || '{}'); }
  catch { return {}; }
}

function saveStars() {
  try { localStorage.setItem('twin-lanterns-stars', JSON.stringify(state.stars)); }
  catch { /* private mode: progress simply does not persist */ }
}

function tierFor(sceneIndex) {
  const worldIndex = Math.floor(sceneIndex / 3);
  return worldIndex < 2 ? 0 : worldIndex < 5 ? 1 : 2;
}

function seedFor(sceneIndex, mode) {
  if (mode === 'daily') {
    const d = new Date();
    return d.getFullYear() * 372 + (d.getMonth() + 1) * 31 + d.getDate();
  }
  return 20261215 + sceneIndex * 7919;
}

export function startScene(sceneIndex, mode = state.mode, keepRun = false) {
  state.mode = mode;
  state.sceneIndex = ((sceneIndex % TOTAL_SCENES) + TOTAL_SCENES) % TOTAL_SCENES;
  const world = worldForScene(state.sceneIndex);
  state.scene = buildScene(world, seedFor(state.sceneIndex, mode), tierFor(state.sceneIndex));
  if (!keepRun) {
    state.timer = new LanternTimer(MODES[mode].seconds);
    state.score = new ComboScore();
    state.hintsLeft = MODES[mode].hints;
    state.scenesCleared = 0;
  }
  state.screen = 'playing';
  state.paused = false;
  state.wrongMarks = [];
  hud.menu.classList.remove('show');
  hud.end.classList.remove('show');
  say(`${sceneTitle(state.sceneIndex)} — find ${world.differences} differences! ${world.blurb}`);
  updateHud();
}

function foundCount() {
  return state.scene.differences.filter((d) => d.found).length;
}

function leftCount() {
  return state.scene.differences.length - foundCount();
}

function say(message) { hud.ticker.textContent = message; }

function updateHud() {
  const total = state.scene.differences.length;
  hud.sceneLabel.textContent =
    `${sceneTitle(state.sceneIndex).toUpperCase()} · SCENE ${state.sceneIndex + 1}/${TOTAL_SCENES} · ${MODES[state.mode].label.toUpperCase()}`;
  hud.left.textContent = `${leftCount()} LEFT`;
  hud.found.textContent = `${foundCount()}/${total}`;
  hud.combo.textContent = `×${Math.max(1, state.score.combo)}`;
  hud.score.textContent = String(state.score.score);
  hud.timerText.textContent = state.timer.label();
  hud.hintBtn.textContent = `💡 HINT ×${state.hintsLeft}`;
  hud.lensBtn.classList.toggle('on', lens.on);
  hud.progress.textContent =
    '🏮'.repeat(foundCount()) + '○'.repeat(leftCount());
  renderLanternRow(hud.lanternRow, state.timer);
}

function markDifference(panel, x, y) {
  if (state.screen !== 'playing' || state.paused) return;
  const diff = hitDifference(state.scene, x, y);
  const now = performance.now();
  if (!diff) {
    state.score.wrong();
    state.timer.penalise(3);
    const ox = panel === 'left' ? PANEL.leftX : PANEL.rightX;
    state.wrongMarks.push({ x: ox + x, y: PANEL.topY + y, at: now });
    state.shakeUntil = now + 220;
    sfx.playWrong();
    say(state.mode === 'zen'
      ? '✗ Not there — combo reset. Keep hunting!'
      : '✗ Not there — combo reset and 3 seconds burned!');
    updateHud();
    return;
  }
  diff.found = true;
  const points = state.score.find();
  for (const ox of [PANEL.leftX, PANEL.rightX]) {
    particles.burst(ox + diff.x, PANEL.topY + diff.y);
  }
  sfx.playFind(state.score.combo);
  say(`✓ ${diff.label} +${points} pts · combo ×${state.score.combo} · ${leftCount()} to go`);
  updateHud();
  if (leftCount() === 0) sceneClear();
}

function sceneClear() {
  state.scenesCleared += 1;
  const bonus = state.score.clearBonus(state.timer.left);
  if (state.mode === 'blitz') {
    state.timer.bonus(15);
    sfx.playClear();
    say(`🎉 Scene clear! +${bonus} time bonus, +15s on the lanterns — next scene!`);
    const keep = { timer: state.timer, score: state.score, hints: state.hintsLeft, cleared: state.scenesCleared };
    startScene(state.sceneIndex + 1, 'blitz', true);
    state.timer = keep.timer; state.score = keep.score;
    state.hintsLeft = keep.hints; state.scenesCleared = keep.cleared;
    updateHud();
    return;
  }
  state.screen = 'complete';
  const stars = starRating({
    mistakes: state.score.mistakes,
    hintsUsed: state.score.hintsUsed,
    fractionLeft: state.timer.fraction,
  });
  state.stars[state.sceneIndex] = Math.max(state.stars[state.sceneIndex] || 0, stars);
  saveStars();
  sfx.playClear();
  hud.endTitle.textContent = `🎉 ${sceneTitle(state.sceneIndex)} CLEAR!`;
  hud.endStars.textContent = '★★★'.slice(0, stars) + '☆☆☆'.slice(0, 3 - stars);
  hud.endText.textContent =
    `All ${state.scene.differences.length} differences found · score ${state.score.score} ` +
    `(time bonus +${bonus}) · best combo ×${state.score.bestCombo} · ` +
    `${state.score.mistakes} mistakes · ${state.score.hintsUsed} hints. ` +
    `Scene ${state.sceneIndex + 1} of ${TOTAL_SCENES} done — ${TOTAL_SCENES - state.sceneIndex - 1} scenes to go!`;
  hud.nextBtn.textContent = state.sceneIndex + 1 >= TOTAL_SCENES ? '🏆 FESTIVAL COMPLETE — PLAY AGAIN' : 'NEXT SCENE ▶';
  hud.end.classList.add('show');
  buildWorldGrid();
  updateHud();
}

function gameOver() {
  state.screen = 'gameover';
  sfx.playGameOver();
  hud.endTitle.textContent = '🏮 THE LANTERNS WENT OUT';
  hud.endStars.textContent = state.mode === 'blitz' ? `⚡ ${state.scenesCleared} scenes cleared` : '☆☆☆';
  hud.endText.textContent =
    `${foundCount()} of ${state.scene.differences.length} found in ${sceneTitle(state.sceneIndex)} · ` +
    `score ${state.score.score} · best combo ×${state.score.bestCombo}. ` +
    'The twin pictures keep their secrets — this time.';
  hud.nextBtn.textContent = '↻ TRY AGAIN';
  hud.end.classList.add('show');
}

function useHint() {
  if (state.screen !== 'playing' || state.paused) return;
  if (state.hintsLeft <= 0) { say('💡 No hints left — trust your eyes!'); return; }
  const hiding = state.scene.differences.filter((d) => !d.found);
  if (!hiding.length) return;
  const target = hiding[Math.floor(Math.random() * hiding.length)];
  state.hintsLeft -= 1;
  state.score.hint();
  hintGlow.show(target, performance.now());
  sfx.playHint();
  say(`💡 Hint: one difference hides in the glowing quadrant (−50 pts, ${state.hintsLeft} hints left)`);
  updateHud();
}

function toggleLens() {
  lens.toggle();
  say(lens.on ? '🔍 Lantern Lens on — hover either picture to zoom ×1.9' : '🔍 Lantern Lens off');
  updateHud();
}

function togglePause() {
  if (state.screen !== 'playing') return;
  state.paused = !state.paused;
  say(state.paused ? '⏸ Paused — press P to keep hunting' : '▶ Back to the hunt!');
}

function showMenu() {
  state.screen = 'menu';
  buildWorldGrid();
  hud.menu.classList.add('show');
  hud.end.classList.remove('show');
}

function buildWorldGrid() {
  const grid = el('worldGrid');
  grid.innerHTML = '';
  WORLDS.forEach((world, i) => {
    const btn = document.createElement('button');
    btn.className = 'worldBtn ghost';
    const stars = [0, 1, 2].map((act) => state.stars[i * 3 + act] || 0);
    const starText = stars.map((s) => (s ? '★'.repeat(s) : '☆')).join(' ');
    btn.innerHTML = `${world.icon} ${world.name} <span class="stars">${starText}</span>` +
      `<small>${world.tier} · 3 acts · ${world.differences} differences each</small>`;
    btn.addEventListener('click', () => startScene(i * 3, 'story'));
    grid.appendChild(btn);
  });
}

document.querySelectorAll('[data-mode]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const mode = btn.dataset.mode;
    startScene(mode === 'daily' ? seedFor(0, 'daily') % TOTAL_SCENES : 0, mode);
  });
});
hud.hintBtn.addEventListener('click', useHint);
hud.lensBtn.addEventListener('click', toggleLens);
el('menuBtn').addEventListener('click', showMenu);
el('endMenuBtn').addEventListener('click', showMenu);
el('replayBtn').addEventListener('click', () => startScene(state.sceneIndex, state.mode));
hud.nextBtn.addEventListener('click', () => {
  if (state.screen === 'gameover') startScene(state.sceneIndex, state.mode);
  else startScene(state.sceneIndex + 1, state.mode);
});

bindInput(canvas, cursor, {
  onMark: markDifference,
  onHover: (x, y, panel) => lens.move(x, y, panel),
  onHint: useHint,
  onLens: toggleLens,
  onPause: togglePause,
  onMute: () => say(sfx.toggleMute() ? '🔇 Sound off' : '🔊 Sound on'),
  onMenu: showMenu,
});

// ---- staged screenshots: real game state, frozen mid-hunt ----
function applyShot(plan) {
  startScene(plan.scene, plan.mode);
  state.frozen = true;
  const diffs = state.scene.differences;
  const toFind = Math.min(plan.found, diffs.length);
  for (let i = 0; i < toFind; i++) diffs[i].found = true;
  state.score.score = plan.score;
  state.score.combo = plan.combo;
  state.score.bestCombo = plan.combo;
  state.hintsLeft = plan.hintsLeft;
  state.timer.left = plan.secondsLeft;
  state.timer.running = false;
  if (plan.hint) {
    const target = diffs.find((d) => !d.found);
    hintGlow.show(target, performance.now());
    hintGlow.until = performance.now() + 999999;
  }
  if (plan.lens) {
    lens.on = true;
    const target = diffs.find((d) => !d.found);
    lens.move(PANEL.rightX + target.x, PANEL.topY + target.y, 'right');
  }
  const last = diffs[toFind - 1];
  if (last) {
    for (const ox of [PANEL.leftX, PANEL.rightX]) {
      particles.frozenBurst(ox + last.x, PANEL.topY + last.y);
    }
  }
  say(plan.message);
  if (plan.complete) {
    state.screen = 'complete';
    hud.endTitle.textContent = `🎉 ${sceneTitle(state.sceneIndex)} CLEAR!`;
    hud.endStars.textContent = '★★★';
    hud.endText.textContent =
      `All ${diffs.length} differences found · score ${plan.score} · best combo ×${plan.combo} · ` +
      `0 mistakes · 1 hint. Scene ${state.sceneIndex + 1} of ${TOTAL_SCENES} done!`;
    hud.nextBtn.textContent = 'NEXT SCENE ▶';
    hud.end.classList.add('show');
  }
  updateHud();
}

let lastTime = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  if (state.screen === 'playing' && !state.paused && !state.frozen) {
    const crossed = state.timer.tick(dt);
    if (crossed) {
      if (state.timer.urgent && state.timer.left > 0) sfx.playTick();
      updateHud();
    }
    if (state.timer.expired) gameOver();
  }
  if (!state.frozen) particles.step(dt);
  state.wrongMarks = state.wrongMarks.filter((m) => now - m.at < 700);

  drawTwinPanels(sceneCtx, state.scene, state.frozen ? 1200 : now);
  ctx.save();
  if (now < state.shakeUntil) {
    ctx.translate((Math.random() - 0.5) * 7, (Math.random() - 0.5) * 5);
  }
  ctx.drawImage(sceneCanvas, 0, 0);
  ctx.restore();
  hintGlow.draw(ctx, PANEL, state.frozen ? 1200 : now);
  lens.draw(ctx, sceneCanvas, PANEL);
  particles.draw(ctx);
  drawWrongMarks(ctx, state.wrongMarks, now);
  drawKeyboardCursor(ctx, cursor);
  if (state.paused) {
    ctx.fillStyle = 'rgba(14,9,34,.55)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#ffd166';
    ctx.font = '900 54px Trebuchet MS, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('⏸ PAUSED', canvas.width / 2, canvas.height / 2);
  }
  window.__shotReady = true;
  requestAnimationFrame(frame);
}

// Boot: menu over a live market scene, or a staged screenshot scene.
startScene(0, 'story');
const plan = shotPlanFromUrl();
if (plan) applyShot(plan);
else showMenu();
requestAnimationFrame(frame);

// Small handle for automated playtests.
window.TwinLanterns = { state, startScene, markDifference, useHint };
