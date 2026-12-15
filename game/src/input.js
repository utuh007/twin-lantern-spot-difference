// input.js — mouse clicks on either twin panel, plus a full keyboard path:
// arrows move a cursor ring, Tab swaps panels, Enter marks, H/L/P/M are
// hint, lens, pause and mute. Every listed control really works.

import { PANEL } from './worlds.js';

export function panelAt(canvasX, canvasY) {
  const y = canvasY - PANEL.topY;
  if (y < 0 || y > PANEL.h) return null;
  const lx = canvasX - PANEL.leftX;
  if (lx >= 0 && lx <= PANEL.w) return { panel: 'left', x: lx, y };
  const rx = canvasX - PANEL.rightX;
  if (rx >= 0 && rx <= PANEL.w) return { panel: 'right', x: rx, y };
  return null;
}

export function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * canvas.width,
    y: ((event.clientY - rect.top) / rect.height) * canvas.height,
  };
}

export class KeyboardCursor {
  constructor() {
    this.panel = 'right';
    this.x = PANEL.w / 2;
    this.y = PANEL.h / 2;
    this.visible = false;
  }

  move(dx, dy) {
    this.visible = true;
    this.x = Math.min(PANEL.w - 8, Math.max(8, this.x + dx));
    this.y = Math.min(PANEL.h - 8, Math.max(8, this.y + dy));
  }

  swapPanel() {
    this.visible = true;
    this.panel = this.panel === 'left' ? 'right' : 'left';
  }
}

export function bindInput(canvas, cursor, handlers) {
  canvas.addEventListener('pointerdown', (event) => {
    const p = canvasPoint(canvas, event);
    const hit = panelAt(p.x, p.y);
    if (hit) handlers.onMark(hit.panel, hit.x, hit.y, p.x, p.y);
  });
  canvas.addEventListener('pointermove', (event) => {
    const p = canvasPoint(canvas, event);
    const hit = panelAt(p.x, p.y);
    handlers.onHover(p.x, p.y, hit ? hit.panel : null);
  });
  window.addEventListener('keydown', (event) => {
    const step = event.shiftKey ? 42 : 18;
    switch (event.key) {
      case 'ArrowLeft': cursor.move(-step, 0); event.preventDefault(); break;
      case 'ArrowRight': cursor.move(step, 0); event.preventDefault(); break;
      case 'ArrowUp': cursor.move(0, -step); event.preventDefault(); break;
      case 'ArrowDown': cursor.move(0, step); event.preventDefault(); break;
      case 'Tab': cursor.swapPanel(); event.preventDefault(); break;
      case 'Enter':
      case ' ':
        if (cursor.visible) handlers.onMark(cursor.panel, cursor.x, cursor.y);
        event.preventDefault();
        break;
      case 'h': case 'H': handlers.onHint(); break;
      case 'l': case 'L': handlers.onLens(); break;
      case 'p': case 'P': handlers.onPause(); break;
      case 'm': case 'M': handlers.onMute(); break;
      case 'Escape': handlers.onMenu(); break;
      default: break;
    }
  });
}
