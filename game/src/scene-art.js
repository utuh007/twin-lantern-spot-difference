// scene-art.js — every picture is drawn with canvas shapes: gradient skies,
// silhouetted rooftops, string lights and ~20 kinds of festival props.
// The same seeded scene is drawn twice; differences.js mutates the right copy.

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const PROP_COLORS = [
  '#ef476f', '#ffd166', '#06d6a0', '#118ab2', '#ff8c42',
  '#9b5de5', '#f15bb5', '#00bbf9', '#fee440', '#43aa8b',
];

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function circle(ctx, x, y, r, fill) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill; ctx.fill();
}

function outline(ctx, width = 2.4) {
  ctx.lineWidth = width; ctx.strokeStyle = 'rgba(24,12,44,.55)'; ctx.stroke();
}

// ---- backdrop: sky, moon/stars, rooftops with lit windows, ground band ----
export function drawBackdrop(ctx, world, seed, w, h) {
  const rng = mulberry32(seed);
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, world.sky[0]); sky.addColorStop(0.55, world.sky[1]); sky.addColorStop(1, world.sky[2]);
  ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);

  for (let i = 0; i < 46; i++) {
    const x = rng() * w, y = rng() * h * 0.42, r = 0.8 + rng() * 1.9;
    circle(ctx, x, y, r, `rgba(255,246,220,${0.35 + rng() * 0.6})`);
  }
  circle(ctx, w - 74, 62, 30, '#fff3b0');
  circle(ctx, w - 88, 52, 26, world.sky[1]);

  // rooftops / hills silhouette with windows
  ctx.fillStyle = world.silhouette;
  let x = -10;
  const roofs = [];
  while (x < w + 10) {
    const bw = 62 + rng() * 86, bh = 120 + rng() * 150;
    ctx.fillRect(x, h * 0.62 - bh, bw, bh + h * 0.2);
    ctx.beginPath();
    ctx.moveTo(x - 5, h * 0.62 - bh); ctx.lineTo(x + bw / 2, h * 0.62 - bh - 26 - rng() * 22);
    ctx.lineTo(x + bw + 5, h * 0.62 - bh); ctx.closePath(); ctx.fill();
    roofs.push({ x, bw, top: h * 0.62 - bh });
    x += bw + 4 + rng() * 14;
  }
  for (const roof of roofs) {
    for (let wy = roof.top + 18; wy < h * 0.6; wy += 30) {
      for (let wx = roof.x + 10; wx < roof.x + roof.bw - 14; wx += 26) {
        const lit = rng() > 0.42;
        ctx.fillStyle = lit ? 'rgba(255,209,102,.5)' : 'rgba(20,16,48,.6)';
        rr(ctx, wx, wy, 13, 17, 3); ctx.fill();
      }
    }
  }

  // ground / water / platform band
  ctx.fillStyle = world.ground; ctx.fillRect(0, h * 0.62, w, h * 0.38);
  ctx.fillStyle = world.band; ctx.fillRect(0, h * 0.62, w, 12);
  for (let i = 0; i < 60; i++) {
    const gx = rng() * w, gy = h * 0.66 + rng() * h * 0.31;
    ctx.fillStyle = `rgba(255,255,255,${0.05 + rng() * 0.1})`;
    ctx.fillRect(gx, gy, 14 + rng() * 30, 3);
  }

  // one big landmark silhouette per world, so no two worlds look alike
  ctx.save();
  ctx.globalAlpha = 0.5;
  ctx.fillStyle = world.silhouette;
  ctx.strokeStyle = world.silhouette;
  if (world.id === 'market') { // pagoda tower
    for (let i = 0; i < 4; i++) {
      const tw = 96 - i * 16, ty = 300 - i * 62;
      ctx.fillRect(38 + i * 8, ty, tw, 58);
      ctx.beginPath();
      ctx.moveTo(28 + i * 8, ty); ctx.lineTo(86, ty - 30); ctx.lineTo(144 - i * 8, ty);
      ctx.closePath(); ctx.fill();
    }
  } else if (world.id === 'harbor') { // lighthouse with beam
    ctx.beginPath();
    ctx.moveTo(w - 92, 330); ctx.lineTo(w - 76, 120); ctx.lineTo(w - 52, 120); ctx.lineTo(w - 38, 330);
    ctx.closePath(); ctx.fill();
    ctx.globalAlpha = 0.28; ctx.fillStyle = '#ffe9a3';
    ctx.beginPath();
    ctx.moveTo(w - 64, 112); ctx.lineTo(w - 300, 60); ctx.lineTo(w - 300, 150);
    ctx.closePath(); ctx.fill();
  } else if (world.id === 'garden') { // great trees
    for (const tx of [52, w - 52]) {
      ctx.fillRect(tx - 9, 240, 18, 130);
      for (const [dx, dy, r] of [[0, -70, 62], [-44, -30, 44], [44, -30, 44], [0, -120, 46]]) {
        ctx.beginPath(); ctx.arc(tx + dx, 240 + dy, r, 0, Math.PI * 2); ctx.fill();
      }
    }
  } else if (world.id === 'beach') { // low sun and palms
    ctx.globalAlpha = 0.75; ctx.fillStyle = '#ffb703';
    ctx.beginPath(); ctx.arc(w / 2, 300, 74, Math.PI, 0); ctx.fill();
    ctx.globalAlpha = 0.5; ctx.fillStyle = world.silhouette;
    for (const tx of [46, w - 46]) {
      ctx.lineWidth = 13; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(tx, 370);
      ctx.quadraticCurveTo(tx + (tx < w / 2 ? 26 : -26), 260, tx + (tx < w / 2 ? 52 : -52), 190);
      ctx.stroke();
      ctx.lineWidth = 8;
      for (const a of [-2.6, -2.0, -1.4, -0.8]) {
        const hx = tx + (tx < w / 2 ? 52 : -52);
        ctx.beginPath(); ctx.moveTo(hx, 190);
        ctx.quadraticCurveTo(hx + Math.cos(a) * 56, 190 + Math.sin(a) * 56 - 22,
          hx + Math.cos(a) * 92, 190 + Math.sin(a) * 92 + 26);
        ctx.stroke();
      }
    }
  } else if (world.id === 'station') { // train silhouette
    ctx.fillRect(30, 268, w - 60, 74);
    ctx.fillRect(30, 240, 150, 30);
    for (let i = 0; i < 7; i++) {
      ctx.globalAlpha = 0.85; ctx.fillStyle = '#ffe9a3';
      ctx.fillRect(56 + i * 76, 288, 46, 34);
      ctx.globalAlpha = 0.5; ctx.fillStyle = world.silhouette;
    }
    for (let i = 0; i < 6; i++) {
      ctx.beginPath(); ctx.arc(84 + i * 92, 352, 19, 0, Math.PI * 2); ctx.fill();
    }
  } else if (world.id === 'library') { // giant book spines
    const cols = ['#7f4f24', '#936639', '#656d4a', '#414833', '#582f0e', '#7f4f24'];
    for (let i = 0; i < 6; i++) {
      ctx.globalAlpha = 0.42; ctx.fillStyle = cols[i];
      ctx.fillRect(26 + i * 100, 96 + (i % 2) * 26, 84, 280);
      ctx.globalAlpha = 0.6; ctx.fillStyle = '#ffe9a3';
      ctx.fillRect(26 + i * 100, 130 + (i % 2) * 26, 84, 7);
      ctx.fillRect(26 + i * 100, 330, 84, 7);
    }
  } else if (world.id === 'kitchen') { // chimney with smoke curls
    ctx.fillRect(w - 118, 130, 52, 210);
    ctx.fillRect(w - 128, 116, 72, 20);
    ctx.lineWidth = 9; ctx.lineCap = 'round';
    for (const dx of [-16, 14]) {
      ctx.beginPath(); ctx.moveTo(w - 92 + dx, 108);
      ctx.bezierCurveTo(w - 120 + dx, 76, w - 64 + dx, 58, w - 92 + dx, 26);
      ctx.stroke();
    }
  } else if (world.id === 'rooftops') { // water tower and antennas
    ctx.fillRect(56, 150, 92, 96);
    ctx.beginPath();
    ctx.moveTo(46, 150); ctx.lineTo(102, 104); ctx.lineTo(158, 150);
    ctx.closePath(); ctx.fill();
    ctx.lineWidth = 8;
    for (const lx of [66, 138]) {
      ctx.beginPath(); ctx.moveTo(lx, 246); ctx.lineTo(lx - 8, 360); ctx.stroke();
    }
    ctx.lineWidth = 5;
    for (const ax of [w - 90, w - 170]) {
      ctx.beginPath(); ctx.moveTo(ax, 360); ctx.lineTo(ax, 150); ctx.stroke();
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.moveTo(ax - 30 + i * 5, 176 + i * 34); ctx.lineTo(ax + 30 - i * 5, 176 + i * 34);
        ctx.stroke();
      }
    }
  }
  ctx.restore();

  // warm glow at the heart of the stall
  const glow = ctx.createRadialGradient(w / 2, h * 0.52, 30, w / 2, h * 0.52, w * 0.62);
  glow.addColorStop(0, 'rgba(255,214,140,.20)');
  glow.addColorStop(1, 'rgba(255,214,140,0)');
  ctx.fillStyle = glow; ctx.fillRect(0, 0, w, h);

  // two swags of string lights across the top
  for (const [y0, sag] of [[26, 44], [74, 36]]) {
    ctx.strokeStyle = 'rgba(20,12,40,.65)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-6, y0);
    ctx.quadraticCurveTo(w / 2, y0 + sag * 2, w + 6, y0); ctx.stroke();
    for (let i = 0; i <= 14; i++) {
      const t = i / 14;
      const lx = (1 - t) * (1 - t) * -6 + 2 * (1 - t) * t * (w / 2) + t * t * (w + 6);
      const ly = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * (y0 + sag * 2) + t * t * y0;
      circle(ctx, lx, ly + 7, 5.5, PROP_COLORS[i % PROP_COLORS.length]);
      circle(ctx, lx, ly + 7, 10, 'rgba(255,220,130,.16)');
    }
  }
}

// ---- props: one small painter per kind, all sharing the same params ----
const PAINTERS = {
  lantern(ctx, p) {
    ctx.strokeStyle = 'rgba(24,12,44,.7)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, -p.s * 0.72); ctx.lineTo(0, -p.s * 0.42); ctx.stroke();
    const g = ctx.createRadialGradient(0, 0, 2, 0, 0, p.s * 0.55);
    g.addColorStop(0, p.lit ? '#fff6cf' : '#d8d2e8'); g.addColorStop(1, p.color);
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.ellipse(0, 0, p.s * 0.4, p.s * 0.5, 0, 0, Math.PI * 2); ctx.fill(); outline(ctx);
    ctx.strokeStyle = 'rgba(90,40,0,.45)'; ctx.lineWidth = 1.6;
    for (const k of [-0.22, 0, 0.22]) {
      ctx.beginPath(); ctx.ellipse(0, 0, Math.abs(k) * p.s + 2, p.s * 0.5, 0, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.fillStyle = '#5a2d0c'; ctx.fillRect(-p.s * 0.16, -p.s * 0.58, p.s * 0.32, 6);
    ctx.fillRect(-p.s * 0.16, p.s * 0.5, p.s * 0.32, 6);
    if (p.pattern) { circle(ctx, 0, 0, p.s * 0.13, p.color2); }
  },
  balloon(ctx, p) {
    ctx.strokeStyle = 'rgba(24,12,44,.6)'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(0, p.s * 0.42);
    ctx.quadraticCurveTo(p.s * 0.2, p.s * 0.75, 0, p.s * 1.05); ctx.stroke();
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.ellipse(0, 0, p.s * 0.38, p.s * 0.46, 0, 0, Math.PI * 2); ctx.fill(); outline(ctx);
    circle(ctx, -p.s * 0.14, -p.s * 0.18, p.s * 0.1, 'rgba(255,255,255,.75)');
    if (p.pattern) {
      ctx.fillStyle = p.color2;
      ctx.beginPath(); ctx.ellipse(0, p.s * 0.08, p.s * 0.37, p.s * 0.13, 0, 0, Math.PI * 2); ctx.fill();
    }
  },
  flag(ctx, p) {
    // A bunting pennant hanging from its string, not a flagpole in mid-air.
    ctx.strokeStyle = 'rgba(20,12,40,.75)'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(-p.s * 0.62, -p.s * 0.52);
    ctx.quadraticCurveTo(0, -p.s * 0.36, p.s * 0.62, -p.s * 0.52); ctx.stroke();
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.moveTo(-p.s * 0.42, -p.s * 0.46);
    ctx.lineTo(p.s * 0.42, -p.s * 0.46);
    ctx.lineTo(0, p.s * 0.42);
    ctx.closePath(); ctx.fill(); outline(ctx);
    if (p.pattern) circle(ctx, 0, -p.s * 0.16, p.s * 0.11, p.color2);
  },
  cat(ctx, p) {
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.ellipse(0, p.s * 0.22, p.s * 0.42, p.s * 0.3, 0, 0, Math.PI * 2); ctx.fill(); outline(ctx);
    circle(ctx, -p.s * 0.3, -p.s * 0.14, p.s * 0.27, p.color); outline(ctx);
    for (const dx of [-0.48, -0.14]) {
      ctx.fillStyle = p.color;
      ctx.beginPath(); ctx.moveTo(dx * p.s, -p.s * 0.3); ctx.lineTo((dx + 0.1) * p.s, -p.s * 0.56);
      ctx.lineTo((dx + 0.22) * p.s, -p.s * 0.28); ctx.closePath(); ctx.fill(); outline(ctx, 1.8);
    }
    ctx.strokeStyle = p.color; ctx.lineWidth = p.s * 0.13; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(p.s * 0.38, p.s * 0.3);
    ctx.quadraticCurveTo(p.s * 0.72, p.s * 0.1, p.s * 0.6, -p.s * 0.34); ctx.stroke();
    circle(ctx, -p.s * 0.38, -p.s * 0.16, 3.2, '#1c1436');
    circle(ctx, -p.s * 0.2, -p.s * 0.16, 3.2, '#1c1436');
    if (p.pattern) { ctx.fillStyle = p.color2; ctx.fillRect(-p.s * 0.42, p.s * 0.02, p.s * 0.26, 7); }
  },
  bird(ctx, p) {
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.ellipse(0, 0, p.s * 0.42, p.s * 0.3, -0.25, 0, Math.PI * 2); ctx.fill(); outline(ctx);
    circle(ctx, p.s * 0.34, -p.s * 0.24, p.s * 0.2, p.color); outline(ctx);
    ctx.fillStyle = '#ff9f2e';
    ctx.beginPath(); ctx.moveTo(p.s * 0.5, -p.s * 0.26); ctx.lineTo(p.s * 0.72, -p.s * 0.18);
    ctx.lineTo(p.s * 0.5, -p.s * 0.1); ctx.closePath(); ctx.fill();
    ctx.fillStyle = p.color2;
    ctx.beginPath(); ctx.ellipse(-p.s * 0.05, p.s * 0.02, p.s * 0.26, p.s * 0.15, -0.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-p.s * 0.38, p.s * 0.05); ctx.lineTo(-p.s * 0.68, -p.s * 0.14);
    ctx.lineTo(-p.s * 0.62, p.s * 0.22); ctx.closePath(); ctx.fill();
    circle(ctx, p.s * 0.38, -p.s * 0.28, 3, '#1c1436');
  },
  flower(ctx, p) {
    ctx.strokeStyle = '#2d6a4f'; ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.moveTo(0, p.s * 0.62); ctx.quadraticCurveTo(p.s * 0.1, p.s * 0.2, 0, -p.s * 0.05); ctx.stroke();
    ctx.fillStyle = '#40916c';
    ctx.beginPath(); ctx.ellipse(p.s * 0.18, p.s * 0.34, p.s * 0.2, p.s * 0.09, -0.6, 0, Math.PI * 2); ctx.fill();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      circle(ctx, Math.cos(a) * p.s * 0.24, -p.s * 0.24 + Math.sin(a) * p.s * 0.24, p.s * 0.19, p.color);
    }
    circle(ctx, 0, -p.s * 0.24, p.s * 0.16, p.pattern ? p.color2 : '#ffd166');
  },
  sign(ctx, p) {
    ctx.fillStyle = '#5a3a1a'; ctx.fillRect(-3, 0, 6, p.s * 0.46);
    ctx.fillStyle = p.color; rr(ctx, -p.s * 0.52, -p.s * 0.62, p.s * 1.04, p.s * 0.72, 8); ctx.fill(); outline(ctx);
    ctx.fillStyle = '#fff6e3'; ctx.font = `900 ${p.s * 0.52}px Trebuchet MS, sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(p.sign, 0, -p.s * 0.24);
  },
  clock(ctx, p) {
    circle(ctx, 0, 0, p.s * 0.5, '#fff6e3'); outline(ctx, 3);
    circle(ctx, 0, 0, p.s * 0.5, 'rgba(0,0,0,0)');
    ctx.strokeStyle = p.color; ctx.lineWidth = 5; ctx.lineCap = 'round';
    const a1 = p.variant * 1.7, a2 = p.variant * 4.1;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a1) * p.s * 0.26, Math.sin(a1) * p.s * 0.26); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a2) * p.s * 0.38, Math.sin(a2) * p.s * 0.38); ctx.stroke();
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      circle(ctx, Math.cos(a) * p.s * 0.42, Math.sin(a) * p.s * 0.42, 2.2, '#4a2403');
    }
    circle(ctx, 0, 0, 4, '#c1121f');
  },
  boat(ctx, p) {
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.moveTo(-p.s * 0.62, p.s * 0.18); ctx.lineTo(p.s * 0.62, p.s * 0.18);
    ctx.lineTo(p.s * 0.42, p.s * 0.52); ctx.lineTo(-p.s * 0.42, p.s * 0.52); ctx.closePath(); ctx.fill(); outline(ctx);
    ctx.strokeStyle = '#3a2a18'; ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.moveTo(0, p.s * 0.18); ctx.lineTo(0, -p.s * 0.66); ctx.stroke();
    ctx.fillStyle = p.pattern ? p.color2 : '#fff6e3';
    ctx.beginPath(); ctx.moveTo(3, -p.s * 0.64); ctx.lineTo(p.s * 0.52, p.s * 0.12); ctx.lineTo(3, p.s * 0.12);
    ctx.closePath(); ctx.fill(); outline(ctx, 1.8);
    ctx.fillStyle = '#ffe9b8';
    ctx.beginPath(); ctx.moveTo(-3, -p.s * 0.52); ctx.lineTo(-p.s * 0.4, p.s * 0.12); ctx.lineTo(-3, p.s * 0.12);
    ctx.closePath(); ctx.fill(); outline(ctx, 1.8);
    if (p.lit) circle(ctx, 0, -p.s * 0.72, 6, '#ffd166');
  },
  umbrella(ctx, p) {
    ctx.strokeStyle = '#5a3a1a'; ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.moveTo(0, -p.s * 0.1); ctx.lineTo(p.s * 0.12, p.s * 0.66); ctx.stroke();
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = i % 2 ? '#fff6e3' : p.color;
      ctx.beginPath(); ctx.moveTo(0, -p.s * 0.52);
      ctx.arc(0, -p.s * 0.08, p.s * 0.66, Math.PI + (i / 5) * Math.PI, Math.PI + ((i + 1) / 5) * Math.PI);
      ctx.closePath(); ctx.fill(); outline(ctx, 1.6);
    }
    circle(ctx, 0, -p.s * 0.58, 4.5, p.color2);
  },
  jar(ctx, p) {
    ctx.fillStyle = p.color; rr(ctx, -p.s * 0.34, -p.s * 0.34, p.s * 0.68, p.s * 0.86, 10); ctx.fill(); outline(ctx);
    ctx.fillStyle = p.color2; rr(ctx, -p.s * 0.38, -p.s * 0.52, p.s * 0.76, p.s * 0.2, 6); ctx.fill(); outline(ctx, 1.8);
    circle(ctx, -p.s * 0.12, p.s * 0.02, p.s * 0.11, 'rgba(255,255,255,.8)');
    circle(ctx, p.s * 0.14, p.s * 0.24, p.s * 0.09, 'rgba(255,255,255,.65)');
    if (p.pattern) { ctx.fillStyle = '#fff6e3'; ctx.fillRect(-p.s * 0.34, p.s * 0.12, p.s * 0.68, 8); }
  },
  cup(ctx, p) {
    ctx.fillStyle = p.color; rr(ctx, -p.s * 0.36, -p.s * 0.3, p.s * 0.72, p.s * 0.66, 9); ctx.fill(); outline(ctx);
    ctx.strokeStyle = p.color; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(p.s * 0.44, 0, p.s * 0.2, -1.2, 1.2); ctx.stroke();
    ctx.fillStyle = '#6f4518'; ctx.beginPath();
    ctx.ellipse(0, -p.s * 0.3, p.s * 0.36, p.s * 0.1, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-p.s * 0.12, -p.s * 0.48);
    ctx.quadraticCurveTo(-p.s * 0.22, -p.s * 0.62, -p.s * 0.1, -p.s * 0.74); ctx.stroke();
    if (p.pattern) circle(ctx, 0, p.s * 0.05, p.s * 0.13, p.color2);
  },
  hat(ctx, p) {
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.ellipse(0, p.s * 0.3, p.s * 0.62, p.s * 0.16, 0, 0, Math.PI * 2); ctx.fill(); outline(ctx);
    ctx.beginPath(); ctx.ellipse(0, p.s * 0.08, p.s * 0.36, p.s * 0.34, 0, Math.PI, 0); ctx.fill(); outline(ctx);
    ctx.fillStyle = p.pattern ? p.color2 : '#fff6e3';
    ctx.fillRect(-p.s * 0.36, p.s * 0.14, p.s * 0.72, p.s * 0.14);
    circle(ctx, p.s * 0.3, -p.s * 0.2, p.s * 0.1, '#ffd166');
  },
  star(ctx, p) {
    ctx.fillStyle = p.lit ? '#ffd166' : p.color;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i / 10) * Math.PI * 2;
      const r = i % 2 ? p.s * 0.24 : p.s * 0.52;
      const x = Math.cos(a) * r, y = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath(); ctx.fill(); outline(ctx);
    circle(ctx, -p.s * 0.1, -p.s * 0.06, 3, '#4a2403');
    circle(ctx, p.s * 0.12, -p.s * 0.06, 3, '#4a2403');
  },
  bell(ctx, p) {
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.moveTo(-p.s * 0.4, p.s * 0.34);
    ctx.quadraticCurveTo(-p.s * 0.36, -p.s * 0.4, 0, -p.s * 0.44);
    ctx.quadraticCurveTo(p.s * 0.36, -p.s * 0.4, p.s * 0.4, p.s * 0.34);
    ctx.closePath(); ctx.fill(); outline(ctx);
    ctx.fillRect(-p.s * 0.46, p.s * 0.34, p.s * 0.92, 8);
    circle(ctx, 0, p.s * 0.56, p.s * 0.12, p.color2);
    circle(ctx, 0, -p.s * 0.54, p.s * 0.11, '#ffd166');
    if (p.pattern) { ctx.fillStyle = '#fff6e3'; ctx.fillRect(-p.s * 0.38, p.s * 0.08, p.s * 0.76, 7); }
  },
  book(ctx, p) {
    ctx.fillStyle = p.color; rr(ctx, -p.s * 0.4, -p.s * 0.54, p.s * 0.8, p.s * 1.08, 6); ctx.fill(); outline(ctx);
    ctx.fillStyle = '#fff6e3'; rr(ctx, -p.s * 0.28, -p.s * 0.42, p.s * 0.56, p.s * 0.84, 4); ctx.fill();
    ctx.strokeStyle = 'rgba(74,36,3,.55)'; ctx.lineWidth = 2.4;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath(); ctx.moveTo(-p.s * 0.18, -p.s * 0.24 + i * p.s * 0.18);
      ctx.lineTo(p.s * 0.18, -p.s * 0.24 + i * p.s * 0.18); ctx.stroke();
    }
    if (p.pattern) circle(ctx, 0, p.s * 0.34, p.s * 0.11, p.color2);
  },
  fish(ctx, p) {
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.ellipse(0, 0, p.s * 0.48, p.s * 0.28, 0, 0, Math.PI * 2); ctx.fill(); outline(ctx);
    ctx.fillStyle = p.color2;
    ctx.beginPath(); ctx.moveTo(-p.s * 0.42, 0); ctx.lineTo(-p.s * 0.72, -p.s * 0.3);
    ctx.lineTo(-p.s * 0.72, p.s * 0.3); ctx.closePath(); ctx.fill(); outline(ctx, 1.8);
    ctx.beginPath(); ctx.ellipse(-p.s * 0.02, -p.s * 0.26, p.s * 0.2, p.s * 0.12, -0.4, 0, Math.PI * 2); ctx.fill();
    circle(ctx, p.s * 0.28, -p.s * 0.06, 4, '#1c1436');
    if (p.pattern) {
      ctx.strokeStyle = '#fff6e3'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(p.s * 0.02, -p.s * 0.26); ctx.lineTo(p.s * 0.02, p.s * 0.26); ctx.stroke();
    }
  },
  shell(ctx, p) {
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.moveTo(0, p.s * 0.44);
    ctx.arc(0, p.s * 0.1, p.s * 0.52, Math.PI * 0.95, Math.PI * 2.05);
    ctx.closePath(); ctx.fill(); outline(ctx);
    ctx.strokeStyle = 'rgba(120,50,20,.5)'; ctx.lineWidth = 2.2;
    for (const a of [0.25, 0.5, 0.75, 1.0, 1.25]) {
      ctx.beginPath(); ctx.moveTo(0, p.s * 0.42);
      ctx.lineTo(Math.cos(Math.PI * a) * p.s * 0.5, p.s * 0.1 - Math.sin(Math.PI * a) * p.s * 0.5); ctx.stroke();
    }
    circle(ctx, 0, p.s * 0.44, p.s * 0.12, p.color2);
  },
  key(ctx, p) {
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = p.s * 0.14; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(-p.s * 0.3, 0, p.s * 0.26, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-p.s * 0.06, 0); ctx.lineTo(p.s * 0.58, 0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(p.s * 0.38, 0); ctx.lineTo(p.s * 0.38, p.s * 0.3); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(p.s * 0.58, 0); ctx.lineTo(p.s * 0.58, p.s * 0.38); ctx.stroke();
    circle(ctx, -p.s * 0.3, 0, p.s * 0.1, p.color);
  },
};

export function drawProp(ctx, prop) {
  const painter = PAINTERS[prop.type] || PAINTERS.lantern;
  ctx.save();
  ctx.translate(prop.x, prop.y);
  if (prop.flip) ctx.scale(-1, 1);
  // soft shadow so props sit in the scene instead of floating on it
  ctx.fillStyle = 'rgba(10,6,28,.28)';
  ctx.beginPath(); ctx.ellipse(0, prop.s * 0.62, prop.s * 0.5, prop.s * 0.13, 0, 0, Math.PI * 2); ctx.fill();
  painter(ctx, prop);
  ctx.restore();
}

// A "count" prop draws the same small shape several times in a row; the
// difference changes how many there are.
export function drawCountProp(ctx, prop) {
  for (let i = 0; i < prop.count; i++) {
    drawProp(ctx, {
      ...prop, s: prop.s * 0.52,
      x: prop.x + (i - (prop.count - 1) / 2) * prop.s * 0.62,
      y: prop.y + (i % 2 ? -4 : 4),
    });
  }
}
