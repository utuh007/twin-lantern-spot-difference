// hint-lens.js — the two helping hands: a hint that glows over the quadrant
// hiding a difference (never the exact spot), and the Lantern Lens, a
// magnifying circle that zooms whichever panel it hovers over.

export class HintGlow {
  constructor() {
    this.target = null;
    this.until = 0;
  }

  show(difference, now) {
    this.target = difference;
    this.until = now + 2600;
  }

  active(now) {
    return this.target && now < this.until && !this.target.found;
  }

  // Draw a soft pulsing quadrant frame on both panels.
  draw(ctx, panel, now) {
    if (!this.active(now)) return;
    const qx = this.target.x < panel.w / 2 ? 8 : panel.w / 2;
    const qy = this.target.y < panel.h / 2 ? 8 : panel.h / 2;
    const pulse = 0.55 + 0.35 * Math.sin(now / 160);
    for (const ox of [panel.leftX, panel.rightX]) {
      ctx.save();
      ctx.translate(ox, panel.topY);
      ctx.fillStyle = `rgba(255,209,102,${0.13 * pulse})`;
      ctx.fillRect(qx, qy, panel.w / 2 - 8, panel.h / 2 - 8);
      ctx.strokeStyle = `rgba(255,209,102,${pulse})`;
      ctx.lineWidth = 4; ctx.setLineDash([14, 10]);
      ctx.strokeRect(qx, qy, panel.w / 2 - 8, panel.h / 2 - 8);
      ctx.setLineDash([]);
      ctx.font = '900 26px Trebuchet MS, sans-serif';
      ctx.fillStyle = '#ffd166';
      ctx.fillText('💡', qx + 12, qy + 34);
      ctx.restore();
    }
  }
}

export class LanternLens {
  constructor() {
    this.on = false;
    this.x = 0; this.y = 0;       // canvas coordinates
    this.panel = null;            // 'left' | 'right'
    this.radius = 96;
    this.zoom = 1.9;
  }

  toggle() {
    this.on = !this.on;
    return this.on;
  }

  move(x, y, panel) {
    this.x = x; this.y = y; this.panel = panel;
  }

  // sceneCanvas holds the clean twin panels; the lens re-draws a zoomed
  // circle of it with a brass rim, so markers underneath stay readable.
  draw(ctx, sceneCanvas, panel) {
    if (!this.on || !this.panel) return;
    const ox = this.panel === 'left' ? panel.leftX : panel.rightX;
    const lx = this.x - ox, ly = this.y - panel.topY;
    if (lx < 0 || ly < 0 || lx > panel.w || ly > panel.h) return;
    const r = this.radius, z = this.zoom;
    ctx.save();
    ctx.beginPath(); ctx.arc(this.x, this.y, r, 0, Math.PI * 2); ctx.clip();
    ctx.drawImage(
      sceneCanvas,
      ox + lx - r / z, panel.topY + ly - r / z, (2 * r) / z, (2 * r) / z,
      this.x - r, this.y - r, 2 * r, 2 * r,
    );
    ctx.restore();
    ctx.beginPath(); ctx.arc(this.x, this.y, r, 0, Math.PI * 2);
    ctx.lineWidth = 7; ctx.strokeStyle = '#c98a2d'; ctx.stroke();
    ctx.lineWidth = 2.5; ctx.strokeStyle = '#ffe29a'; ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(this.x + r * 0.72, this.y + r * 0.72);
    ctx.lineTo(this.x + r * 1.12, this.y + r * 1.12);
    ctx.lineWidth = 13; ctx.lineCap = 'round'; ctx.strokeStyle = '#8a4b12'; ctx.stroke();
    ctx.font = '900 15px Trebuchet MS, sans-serif';
    ctx.fillStyle = '#fff6e3';
    ctx.fillText('🔍 ×1.9', this.x - 30, this.y - r - 10);
  }
}
