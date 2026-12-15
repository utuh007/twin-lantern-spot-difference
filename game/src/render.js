// render.js — draws the twin panels: backdrop, props, found markers with
// numbered badges on BOTH pictures, particle bursts, wrong-click crosses
// and the keyboard cursor. The HUD itself lives in the DOM (index.html).

import { drawBackdrop, drawProp, drawCountProp } from './scene-art.js';
import { visibleProps } from './differences.js';
import { PANEL } from './worlds.js';

function rounded(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export class Particles {
  constructor() { this.bits = []; }

  burst(x, y, color = '#ffd166') {
    for (let i = 0; i < 26; i++) {
      const a = (i / 26) * Math.PI * 2 + Math.random() * 0.3;
      const speed = 60 + Math.random() * 150;
      this.bits.push({
        x, y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed - 60,
        life: 0, max: 0.75 + Math.random() * 0.5,
        r: 2.5 + Math.random() * 4,
        color: [color, '#fff3b0', '#7bf1c8', '#f15bb5'][i % 4],
      });
    }
  }

  // Deterministic burst for staged screenshots: same sparks every render.
  frozenBurst(x, y) {
    for (let i = 0; i < 22; i++) {
      const a = (i / 22) * Math.PI * 2;
      const d = 34 + (i % 5) * 13;
      this.bits.push({
        x: x + Math.cos(a) * d, y: y + Math.sin(a) * d - 8,
        vx: 0, vy: 0, life: 0.3, max: 999, r: 3 + (i % 3) * 1.6,
        color: ['#ffd166', '#fff3b0', '#7bf1c8', '#f15bb5'][i % 4],
      });
    }
  }

  step(dt) {
    for (const b of this.bits) {
      b.life += dt; b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 260 * dt;
    }
    this.bits = this.bits.filter((b) => b.life < b.max);
  }

  draw(ctx) {
    for (const b of this.bits) {
      ctx.globalAlpha = Math.max(0, 1 - b.life / b.max);
      ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fillStyle = b.color; ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
}

// The stall itself: hanging strings, a scalloped awning, two wooden
// shelves and a striped counter — so every prop visibly sits somewhere.
function drawStallFrame(ctx, world) {
  const w = PANEL.w, h = PANEL.h;
  for (const stringY of [66, 142]) {
    ctx.strokeStyle = 'rgba(20,12,40,.75)'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(10, stringY);
    ctx.quadraticCurveTo(w / 2, stringY + 26, w - 10, stringY); ctx.stroke();
  }
  // awning: soft stripes with a gentle scalloped hem
  for (let i = 0; i < 12; i++) {
    ctx.fillStyle = i % 2 ? 'rgba(255,246,227,.94)' : world.accent;
    const ax = 16 + i * ((w - 32) / 12);
    ctx.fillRect(ax, 208, (w - 32) / 12, 15);
    ctx.beginPath();
    ctx.arc(ax + (w - 32) / 24, 223, (w - 32) / 24, 0, Math.PI);
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(24,12,44,.35)';
  ctx.fillRect(16, 202, w - 32, 5);
  // posts
  ctx.fillStyle = '#5a3a1a';
  ctx.fillRect(14, 206, 11, 284);
  ctx.fillRect(w - 25, 206, 11, 284);
  // shelves the props stand on
  for (const baseline of [296, 384]) {
    ctx.fillStyle = '#7a4a21';
    ctx.fillRect(24, baseline, w - 48, 11);
    ctx.fillStyle = '#96622e';
    ctx.fillRect(24, baseline, w - 48, 4);
    ctx.fillStyle = 'rgba(20,12,40,.35)';
    ctx.fillRect(24, baseline + 11, w - 48, 5);
  }
  // striped counter front
  ctx.fillStyle = '#7a4a21';
  ctx.fillRect(14, 488, w - 28, 7);
  for (let i = 0; i < 14; i++) {
    ctx.fillStyle = i % 2 ? 'rgba(255,246,227,.92)' : world.accent;
    ctx.fillRect(14 + i * ((w - 28) / 14), 495, (w - 28) / 14, h - 495);
  }
}

// Seeded set dressing, identical on both panels: crates and potted plants
// at the row ends, bunting under the awning, tufts along the counter and
// fireflies in the air — so no corner of the stall looks empty or staged.
function drawSetDressing(ctx, world, seed) {
  let a = (seed + 99991) >>> 0;
  const rng = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const w = PANEL.w;
  for (let i = 0; i < 34; i++) {
    ctx.beginPath();
    ctx.arc(rng() * w, 40 + rng() * 420, 1.6 + rng() * 2.2, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255,240,180,${0.25 + rng() * 0.5})`;
    ctx.fill();
  }
  // bunting triangles under the awning hem
  for (let i = 0; i < 11; i++) {
    const bx = 44 + i * ((w - 88) / 10);
    ctx.fillStyle = ['#ef476f', '#ffd166', '#06d6a0', '#00bbf9'][i % 4];
    ctx.beginPath();
    ctx.moveTo(bx - 13, 238); ctx.lineTo(bx + 13, 238); ctx.lineTo(bx, 262);
    ctx.closePath(); ctx.fill();
  }
  // crates with round fruit at both ends of the counter
  for (const cx of [34, w - 78]) {
    ctx.fillStyle = '#8a5a2b'; ctx.fillRect(cx, 452, 44, 36);
    ctx.strokeStyle = 'rgba(40,20,5,.6)'; ctx.lineWidth = 2;
    ctx.strokeRect(cx, 452, 44, 36);
    ctx.beginPath(); ctx.moveTo(cx, 470); ctx.lineTo(cx + 44, 470); ctx.stroke();
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.arc(cx + 9 + i * 9, 448 - (i % 2) * 5, 6.5, 0, Math.PI * 2);
      ctx.fillStyle = ['#ff8c42', '#ef476f', '#ffd166', '#06d6a0'][i];
      ctx.fill();
    }
  }
  // potted plants on the shelf ends
  for (const [px, py] of [[36, 296], [w - 36, 296], [36, 384], [w - 36, 384]]) {
    ctx.fillStyle = '#b5522d';
    ctx.beginPath();
    ctx.moveTo(px - 11, py - 16); ctx.lineTo(px + 11, py - 16);
    ctx.lineTo(px + 8, py); ctx.lineTo(px - 8, py);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#2d6a4f'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    for (const dx of [-9, 0, 9]) {
      ctx.beginPath(); ctx.moveTo(px, py - 16);
      ctx.quadraticCurveTo(px + dx, py - 30, px + dx * 1.5, py - 38);
      ctx.stroke();
    }
  }
  // grass / flower tufts along the counter top
  for (let i = 0; i < 16; i++) {
    const gx = 30 + rng() * (w - 60);
    ctx.strokeStyle = 'rgba(64,145,108,.85)'; ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(gx, 490); ctx.lineTo(gx - 4, 478);
    ctx.moveTo(gx + 4, 490); ctx.lineTo(gx + 7, 477);
    ctx.stroke();
    if (rng() > 0.55) {
      ctx.beginPath(); ctx.arc(gx + 2, 475, 3.4, 0, Math.PI * 2);
      ctx.fillStyle = ['#f15bb5', '#ffd166', '#ffffff'][i % 3];
      ctx.fill();
    }
  }
}

function drawPanel(ctx, scene, props, ox, label, labelColor) {
  ctx.save();
  rounded(ctx, ox, PANEL.topY, PANEL.w, PANEL.h, 18);
  ctx.clip();
  ctx.translate(ox, PANEL.topY);
  drawBackdrop(ctx, scene.world, scene.seed, PANEL.w, PANEL.h);
  drawStallFrame(ctx, scene.world);
  drawSetDressing(ctx, scene.world, scene.seed);
  const sorted = [...visibleProps(props)].sort((a, b) => a.y - b.y);
  for (const prop of sorted) {
    // hanging props get a visible hook up to their string
    if (prop.zone === 'hang' && ['lantern', 'bell', 'star', 'balloon'].includes(prop.type)) {
      ctx.strokeStyle = 'rgba(20,12,40,.8)'; ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(prop.x, prop.y - prop.s * 0.62);
      ctx.lineTo(prop.x, prop.y - prop.s * 1.02);
      ctx.stroke();
    }
    if (prop.count > 1) drawCountProp(ctx, prop);
    else drawProp(ctx, prop);
  }
  ctx.restore();

  rounded(ctx, ox, PANEL.topY, PANEL.w, PANEL.h, 18);
  ctx.lineWidth = 4; ctx.strokeStyle = '#ffd166'; ctx.stroke();

  ctx.fillStyle = labelColor;
  rounded(ctx, ox + 14, 2, 218, 26, 13); ctx.fill();
  ctx.fillStyle = '#241947';
  ctx.font = '900 15.5px Trebuchet MS, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(label, ox + 14 + 109, 16);
}

export function drawFoundMarkers(ctx, scene, now) {
  const found = scene.differences.filter((d) => d.found);
  found.forEach((d, n) => {
    for (const ox of [PANEL.leftX, PANEL.rightX]) {
      const x = ox + d.x, y = PANEL.topY + d.y;
      const pulse = 1 + 0.07 * Math.sin(now / 240 + n);
      ctx.beginPath(); ctx.arc(x, y, d.r * 0.82 * pulse, 0, Math.PI * 2);
      ctx.lineWidth = 5; ctx.strokeStyle = '#06d6a0'; ctx.stroke();
      ctx.beginPath(); ctx.arc(x, y, d.r * 0.82 * pulse + 5, 0, Math.PI * 2);
      ctx.lineWidth = 2.5; ctx.strokeStyle = 'rgba(255,243,176,.95)'; ctx.stroke();
      // numbered badge so progress reads at a glance, even shrunk
      const bx = x + d.r * 0.62, by = y - d.r * 0.62;
      ctx.beginPath(); ctx.arc(bx, by, 13, 0, Math.PI * 2);
      ctx.fillStyle = '#06d6a0'; ctx.fill();
      ctx.lineWidth = 2.5; ctx.strokeStyle = '#eafff6'; ctx.stroke();
      ctx.fillStyle = '#04382c';
      ctx.font = '900 14px Trebuchet MS, sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(String(n + 1), bx, by + 0.5);
    }
  });
}

export function drawWrongMarks(ctx, marks, now) {
  for (const m of marks) {
    const age = (now - m.at) / 650;
    if (age > 1) continue;
    ctx.save();
    ctx.globalAlpha = 1 - age;
    ctx.strokeStyle = '#ff5964'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    const r = 17 + age * 8;
    ctx.beginPath();
    ctx.moveTo(m.x - r, m.y - r); ctx.lineTo(m.x + r, m.y + r);
    ctx.moveTo(m.x + r, m.y - r); ctx.lineTo(m.x - r, m.y + r);
    ctx.stroke();
    ctx.restore();
  }
}

export function drawKeyboardCursor(ctx, cursor) {
  if (!cursor.visible) return;
  const ox = cursor.panel === 'left' ? PANEL.leftX : PANEL.rightX;
  const x = ox + cursor.x, y = PANEL.topY + cursor.y;
  ctx.beginPath(); ctx.arc(x, y, 30, 0, Math.PI * 2);
  ctx.lineWidth = 3.5; ctx.strokeStyle = '#ffffff'; ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y, 34, 0, Math.PI * 2);
  ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(255,209,102,.9)'; ctx.stroke();
  ctx.fillStyle = '#ffd166';
  ctx.beginPath(); ctx.arc(x, y, 4, 0, Math.PI * 2); ctx.fill();
}

export function drawTwinPanels(ctx, scene, now) {
  ctx.clearRect(0, 0, 1260, 560);
  const grad = ctx.createLinearGradient(0, 0, 0, 560);
  grad.addColorStop(0, '#2e2154'); grad.addColorStop(1, '#1c1436');
  ctx.fillStyle = grad; ctx.fillRect(0, 0, 1260, 560);
  const left = scene.differences.filter((d) => d.found).length;
  drawPanel(ctx, scene, scene.left, PANEL.leftX, '🖼️ ORIGINAL', '#ffd166');
  drawPanel(ctx, scene, scene.right, PANEL.rightX,
    `🔎 TWIN · ${scene.differences.length - left} TO FIND`, '#7bf1c8');
  drawFoundMarkers(ctx, scene, now);
}
