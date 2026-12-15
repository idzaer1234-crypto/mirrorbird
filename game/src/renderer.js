// The renderer paints the game at a fixed 1280x720 logical size and scales to the window.
// It draws the header, the two picture panels, found-difference markers, the hint beacon,
// the keyboard lens, the title screen, the cleared-scene card and the final results screen.

import {
  FIELD,
  PANEL,
  COUNTER,
  TIMER,
  HINT_BOX,
  RESET_BOX,
  SOUND_BOX,
  PALETTE,
  FONT,
  DISPLAY,
  BEST_KEY,
} from './config.js';
import { makeSceneCanvas } from './scenes.js';
import { createRandom } from './random.js';

export const CLEAR_BUTTON = { x: 440, y: 482, width: 400, height: 52 };
export const COMPLETE_AGAIN = { x: 400, y: 528, width: 230, height: 52 };
export const COMPLETE_TITLE = { x: 650, y: 528, width: 230, height: 52 };
export const TITLE_START = { x: 96, y: 566, width: 360, height: 58 };
export const MISSES_BOX = { x: 752, y: 656, width: 150, height: 42 };

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function circle(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
}

function line(ctx, x1, y1, x2, y2, color, width = 2, cap = 'round') {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = cap;
  ctx.stroke();
}

function inBox(pointer, box) {
  return (
    pointer &&
    pointer.inside &&
    pointer.x >= box.x &&
    pointer.x <= box.x + box.width &&
    pointer.y >= box.y &&
    pointer.y <= box.y + box.height
  );
}

export function formatTime(seconds) {
  const s = Math.max(0, Math.floor(seconds));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  let scale = 1;
  let offX = 0;
  let offY = 0;
  const sceneCache = new Map();

  function resize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    scale = Math.min(w / FIELD.width, h / FIELD.height);
    offX = (w - FIELD.width * scale) / 2;
    offY = (h - FIELD.height * scale) / 2;
  }

  function toLogical(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (clientX - rect.left - offX) / scale,
      y: (clientY - rect.top - offY) / scale,
    };
  }

  function sceneCanvas(scene, side) {
    const key = `${scene.id}:${side}`;
    let entry = sceneCache.get(key);
    if (!entry) {
      entry = makeSceneCanvas(scene, side === 'right' ? scene.diffs.map((d) => d.id) : []);
      sceneCache.set(key, entry);
    }
    return entry;
  }

  function text(str, x, y, size, color, opts = {}) {
    ctx.font = `${opts.weight ?? 'normal'} ${size}px ${opts.font ?? FONT}`;
    ctx.fillStyle = color;
    ctx.textAlign = opts.align ?? 'left';
    ctx.textBaseline = opts.baseline ?? 'alphabetic';
    if (opts.shadow) {
      ctx.shadowColor = opts.shadow;
      ctx.shadowBlur = opts.shadowBlur ?? 12;
      ctx.shadowOffsetY = opts.shadowY ?? 3;
    }
    ctx.fillText(str, x, y);
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
  }

  function button(box, label, active, hover, opts = {}) {
    const fill = opts.fill ?? (active ? PALETTE.gold : 'rgba(18, 43, 63, 0.92)');
    const stroke = opts.stroke ?? (active ? '#fff0c4' : hover ? 'rgba(255, 209, 102, 0.75)' : 'rgba(173, 205, 227, 0.32)');
    const color = opts.color ?? (active ? '#152238' : PALETTE.cream);
    if (!opts.flat) {
      ctx.save();
      ctx.shadowColor = active ? 'rgba(255, 190, 80, 0.35)' : 'rgba(0, 0, 0, 0.35)';
      ctx.shadowBlur = active ? 18 : 12;
      ctx.shadowOffsetY = 4;
      rr(ctx, box.x, box.y, box.width, box.height, opts.radius ?? 14);
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.restore();
    } else {
      rr(ctx, box.x, box.y, box.width, box.height, opts.radius ?? 14);
      ctx.fillStyle = fill;
      ctx.fill();
    }
    rr(ctx, box.x, box.y, box.width, box.height, opts.radius ?? 14);
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    text(label, box.x + box.width / 2, box.y + box.height / 2 + 1, opts.size ?? 14, color, {
      align: 'center',
      baseline: 'middle',
      weight: 'bold',
    });
  }

  function drawBackground(time) {
    const g = ctx.createLinearGradient(0, 0, FIELD.width, FIELD.height);
    g.addColorStop(0, '#081321');
    g.addColorStop(0.5, '#0f2438');
    g.addColorStop(1, '#0b1a2c');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    // Soft decorative glows
    const glow = ctx.createRadialGradient(180, 40, 10, 180, 40, 460);
    glow.addColorStop(0, 'rgba(255, 184, 90, 0.12)');
    glow.addColorStop(1, 'rgba(255, 184, 90, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, 760, 560);
    const glow2 = ctx.createRadialGradient(1130, 680, 10, 1130, 680, 420);
    glow2.addColorStop(0, 'rgba(46, 196, 182, 0.1)');
    glow2.addColorStop(1, 'rgba(46, 196, 182, 0)');
    ctx.fillStyle = glow2;
    ctx.fillRect(700, 240, 580, 480);
    // Faint star dust
    const rng = createRandom(41);
    ctx.fillStyle = 'rgba(190, 220, 255, 0.18)';
    for (let i = 0; i < 70; i += 1) {
      const x = rng() * FIELD.width;
      const y = rng() * FIELD.height;
      const r = 0.6 + rng() * 1.3;
      circle(ctx, x, y, r);
      ctx.fill();
    }
    // Thin frame line
    ctx.strokeStyle = 'rgba(255, 209, 102, 0.14)';
    ctx.lineWidth = 1.5;
    rr(ctx, 12, 12, FIELD.width - 24, FIELD.height - 24, 22);
    ctx.stroke();
  }

  function drawEmblem(x, y, r) {
    circle(ctx, x, y, r);
    ctx.fillStyle = 'rgba(255, 209, 102, 0.14)';
    ctx.fill();
    circle(ctx, x, y, r);
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = Math.max(3, r * 0.12);
    ctx.stroke();
    circle(ctx, x - r * 0.3, y - r * 0.05, r * 0.24);
    ctx.fillStyle = PALETTE.mint;
    ctx.fill();
    circle(ctx, x + r * 0.3, y - r * 0.05, r * 0.24);
    ctx.fillStyle = PALETTE.coral;
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x - r * 0.34, y + r * 0.34);
    ctx.quadraticCurveTo(x, y + r * 0.58, x + r * 0.34, y + r * 0.34);
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = Math.max(2, r * 0.09);
    ctx.lineCap = 'round';
    ctx.stroke();
  }

  function drawHeader(state, world, pointer) {
    drawEmblem(56, 55, 24);
    text('MIRRORBIRD', 92, 55, 29, PALETTE.cream, { weight: 'bold', font: DISPLAY });
    text('S P O T   T H E   D I F F E R E N C E', 94, 74, 10, PALETTE.gold, { weight: 'bold' });

    // Scene pills
    const pillW = 190;
    const pillH = 42;
    const gap = 10;
    const totalW = pillW * 3 + gap * 2;
    const startX = 636 - totalW / 2;
    for (let i = 0; i < world.scenes.length; i += 1) {
      const scene = world.scenes[i];
      const x = startX + i * (pillW + gap);
      const box = { x, y: 28, width: pillW, height: pillH };
      const active = state.screen === 'play' && state.levelIndex === i;
      const done = state.levelTimes[i] != null && (state.screen !== 'play' || state.levelIndex !== i);
      const hover = inBox(pointer, box);
      rr(ctx, x, 28, pillW, pillH, 21);
      ctx.fillStyle = active ? PALETTE.gold : done ? 'rgba(22, 68, 80, 0.92)' : 'rgba(16, 38, 57, 0.86)';
      ctx.fill();
      ctx.strokeStyle = active ? '#fff0c8' : done ? 'rgba(46, 196, 182, 0.7)' : hover ? 'rgba(255, 209, 102, 0.55)' : 'rgba(160, 195, 220, 0.24)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      const numColor = active ? '#17263a' : done ? PALETTE.mint : PALETTE.gold;
      circle(ctx, x + 24, 49, 13);
      ctx.fillStyle = active ? 'rgba(23, 38, 58, 0.14)' : 'rgba(255, 209, 102, 0.1)';
      ctx.fill();
      text(String(i + 1), x + 24, 50, 12, numColor, { align: 'center', baseline: 'middle', weight: 'bold' });
      text(scene.name.toUpperCase(), x + 44, 50, 12.5, active ? '#17263a' : PALETTE.cream, {
        baseline: 'middle',
        weight: 'bold',
      });
      if (done) {
        ctx.beginPath();
        ctx.moveTo(x + pillW - 27, 49);
        ctx.lineTo(x + pillW - 22, 54);
        ctx.lineTo(x + pillW - 14, 43);
        ctx.strokeStyle = PALETTE.mint;
        ctx.lineWidth = 2.5;
        ctx.lineCap = 'round';
        ctx.stroke();
      }
    }

    // Remaining counter
    const total = world.scene().diffs.length;
    const found = state.found.size;
    const left = total - found;
    rr(ctx, COUNTER.x, COUNTER.y, COUNTER.width, COUNTER.height, 18);
    ctx.fillStyle = 'rgba(9, 21, 35, 0.9)';
    ctx.fill();
    ctx.strokeStyle = left === 0 ? 'rgba(46, 196, 182, 0.8)' : 'rgba(255, 209, 102, 0.55)';
    ctx.lineWidth = 1.8;
    ctx.stroke();
    line(ctx, COUNTER.x + 66, COUNTER.y + 14, COUNTER.x + 66, COUNTER.y + 56, 'rgba(255, 209, 102, 0.3)', 1.5);
    text(String(left), COUNTER.x + 35, COUNTER.y + 50, 42, left === 0 ? PALETTE.mint : PALETTE.gold, {
      align: 'center',
      weight: 'bold',
      font: DISPLAY,
    });
    text(left === 1 ? 'LEFT TO SPOT' : 'LEFT TO SPOT', COUNTER.x + 80, COUNTER.y + 33, 13, PALETTE.cream, {
      weight: 'bold',
    });
    text(`${found} OF ${total} FOUND`, COUNTER.x + 80, COUNTER.y + 52, 10.5, PALETTE.mist, { weight: 'bold' });
  }

  function drawPanel(scene, side, x, y, world, state, time) {
    const w = PANEL.width;
    const h = PANEL.height;
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
    ctx.shadowBlur = 28;
    ctx.shadowOffsetY = 12;
    rr(ctx, x, y, w, h, PANEL.radius);
    ctx.fillStyle = '#0b1726';
    ctx.fill();
    ctx.restore();
    ctx.save();
    rr(ctx, x, y, w, h, PANEL.radius);
    ctx.clip();
    ctx.drawImage(sceneCanvas(scene, side), x, y, w, h);
    // soft inner vignette
    const grad = ctx.createLinearGradient(0, y, 0, y + h);
    grad.addColorStop(0, 'rgba(8, 16, 28, 0.16)');
    grad.addColorStop(0.15, 'rgba(8, 16, 28, 0)');
    grad.addColorStop(0.86, 'rgba(8, 16, 28, 0)');
    grad.addColorStop(1, 'rgba(8, 16, 28, 0.22)');
    ctx.fillStyle = grad;
    ctx.fillRect(x, y, w, h);
    ctx.restore();
    rr(ctx, x, y, w, h, PANEL.radius);
    ctx.strokeStyle = 'rgba(255, 246, 230, 0.35)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Corner tag
    const tag = side === 'left' ? 'A' : 'B';
    rr(ctx, x + 14, y + 14, 34, 28, 14);
    ctx.fillStyle = 'rgba(8, 18, 32, 0.66)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
    ctx.lineWidth = 1;
    ctx.stroke();
    text(tag, x + 31, y + 29, 13, PALETTE.cream, { align: 'center', baseline: 'middle', weight: 'bold' });
  }

  function drawMarker(cx, cy, radius, idx, time) {
    const pulse = 1 + 0.035 * Math.sin(time * 3.6 + idx * 1.4);
    const r = Math.max(22, radius) * pulse;
    ctx.save();
    circle(ctx, cx, cy, r);
    ctx.fillStyle = 'rgba(46, 196, 182, 0.1)';
    ctx.fill();
    ctx.shadowColor = 'rgba(46, 196, 182, 0.75)';
    ctx.shadowBlur = 16;
    circle(ctx, cx, cy, r);
    ctx.strokeStyle = 'rgba(46, 196, 182, 0.35)';
    ctx.lineWidth = 9;
    ctx.stroke();
    ctx.shadowBlur = 0;
    circle(ctx, cx, cy, r);
    ctx.strokeStyle = '#2ec4b6';
    ctx.lineWidth = 4.5;
    ctx.stroke();
    circle(ctx, cx, cy, Math.max(10, r - 5));
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.lineWidth = 1.8;
    ctx.stroke();
    // Check badge
    const bx = cx + Math.cos(-0.72) * r;
    const by = cy + Math.sin(-0.72) * r;
    circle(ctx, bx, by, 13);
    ctx.fillStyle = '#2ec4b6';
    ctx.fill();
    ctx.strokeStyle = '#0b1a2a';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(bx - 5.5, by + 0.5);
    ctx.lineTo(bx - 1.5, by + 4.5);
    ctx.lineTo(bx + 5.5, by - 4);
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2.7;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();
    ctx.restore();
  }

  function drawHintBeacon(cx, cy, radius, time) {
    const wobble = 1 + 0.08 * Math.sin(time * 6);
    const r = (Math.max(26, radius) + 14) * wobble;
    ctx.save();
    ctx.setLineDash([9, 8]);
    circle(ctx, cx, cy, r);
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 4;
    ctx.shadowColor = 'rgba(255, 209, 102, 0.8)';
    ctx.shadowBlur = 18;
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  function drawPlay(state, world, pointer, time) {
    drawHeader(state, world, pointer);
    const scene = world.scene();
    const shakeX = state.shake > 0 ? Math.sin(state.time * 95) * state.shake * 5 : 0;

    ctx.save();
    ctx.translate(shakeX, 0);
    drawPanel(scene, 'left', PANEL.leftX, PANEL.y, world, state, time);
    drawPanel(scene, 'right', PANEL.rightX, PANEL.y, world, state, time);

    // Found markers on both pictures
    let markerIndex = 0;
    for (const diff of scene.diffs) {
      if (!state.found.has(diff.id)) continue;
      drawMarker(PANEL.leftX + diff.x, PANEL.y + diff.y, diff.r, markerIndex, time);
      drawMarker(PANEL.rightX + diff.x, PANEL.y + diff.y, diff.r, markerIndex, time);
      markerIndex += 1;
    }
    // Hint beacon
    if (state.hint) {
      const target = scene.diffs.find((d) => d.id === state.hint.id);
      if (target) {
        drawHintBeacon(PANEL.rightX + target.x, PANEL.y + target.y, target.r, time);
        drawHintBeacon(PANEL.leftX + target.x, PANEL.y + target.y, target.r, time);
      }
    }
    // Wrong-click ripples
    for (const rip of state.ripples) {
      const t = Math.min(1, rip.t / 0.75);
      const r = 12 + t * (rip.good ? 44 : 54);
      const px = (rip.good ? PANEL.rightX : PANEL.rightX) + rip.x;
      const py = PANEL.y + rip.y;
      ctx.save();
      ctx.globalAlpha = 1 - t;
      circle(ctx, px, py, r);
      ctx.strokeStyle = rip.good ? PALETTE.mint : PALETTE.coral;
      ctx.lineWidth = 3.5;
      ctx.stroke();
      ctx.restore();
    }
    // Keyboard reticle on the right picture
    if (state.reticle.active) {
      const rx = PANEL.rightX + state.reticle.x;
      const ry = PANEL.y + state.reticle.y;
      ctx.save();
      ctx.setLineDash([5, 5]);
      circle(ctx, rx, ry, 25);
      ctx.strokeStyle = 'rgba(255, 246, 230, 0.95)';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.setLineDash([]);
      circle(ctx, rx, ry, 2.5);
      ctx.fillStyle = PALETTE.gold;
      ctx.fill();
      [[-34, 0, -18, 0], [34, 0, 18, 0], [0, -34, 0, -18], [0, 34, 0, 18]].forEach(([x1, y1, x2, y2]) => {
        line(ctx, rx + x1, ry + y1, rx + x2, ry + y2, PALETTE.gold, 2.5);
      });
      ctx.restore();
    }
    ctx.restore();

    // Hover lens over a picture
    if (pointer.inside && state.screen === 'play' && !state.paused) {
      const overLeft = pointer.x >= PANEL.leftX && pointer.x <= PANEL.leftX + PANEL.width && pointer.y >= PANEL.y && pointer.y <= PANEL.y + PANEL.height;
      const overRight = pointer.x >= PANEL.rightX && pointer.x <= PANEL.rightX + PANEL.width && pointer.y >= PANEL.y && pointer.y <= PANEL.y + PANEL.height;
      if (overLeft || overRight) {
        circle(ctx, pointer.x, pointer.y, 23);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
        ctx.lineWidth = 1.8;
        ctx.stroke();
        line(ctx, pointer.x + 16, pointer.y + 16, pointer.x + 26, pointer.y + 26, 'rgba(255, 255, 255, 0.7)', 3);
      }
    }

    // Toast message
    if (state.toast) {
      const alpha = Math.min(1, state.toast.t * 6) * Math.min(1, (2.4 - state.toast.t) * 3);
      const w = Math.min(560, 34 + ctx.measureText(state.toast.text).width * 1.5);
      ctx.save();
      ctx.globalAlpha = Math.max(0, alpha);
      rr(ctx, FIELD.width / 2 - w / 2, 594, w, 34, 17);
      ctx.fillStyle = state.toast.good ? 'rgba(13, 48, 52, 0.92)' : 'rgba(66, 24, 30, 0.92)';
      ctx.fill();
      ctx.strokeStyle = state.toast.good ? 'rgba(46, 196, 182, 0.7)' : 'rgba(255, 107, 107, 0.7)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      text(state.toast.text, FIELD.width / 2, 612, 13, PALETTE.cream, {
        align: 'center',
        weight: 'bold',
      });
      ctx.restore();
    }

    // Footer controls
    const hintHover = inBox(pointer, HINT_BOX);
    const resetHover = inBox(pointer, RESET_BOX);
    const soundHover = inBox(pointer, SOUND_BOX);
    button(HINT_BOX, 'HINT  ·  H', false, hintHover, { size: 13 });
    button(RESET_BOX, 'RESTART  ·  R', false, resetHover, { size: 13 });
    button(SOUND_BOX, world.audioMuted ? 'SOUND OFF · M' : 'SOUND ON  ·  M', false, soundHover, { size: 13 });

    // Timer chip
    rr(ctx, TIMER.x, TIMER.y, TIMER.width, TIMER.height, 13);
    ctx.fillStyle = 'rgba(9, 21, 35, 0.9)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(173, 205, 227, 0.32)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    text('TIME', TIMER.x + 18, TIMER.y + 26, 10.5, PALETTE.muted, { weight: 'bold' });
    text(formatTime(state.elapsed), TIMER.x + TIMER.width - 18, TIMER.y + 28, 20, PALETTE.cream, {
      align: 'right',
      weight: 'bold',
      font: DISPLAY,
    });
    // Misses chip
    rr(ctx, MISSES_BOX.x, MISSES_BOX.y, MISSES_BOX.width, MISSES_BOX.height, 13);
    ctx.fillStyle = 'rgba(9, 21, 35, 0.9)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(173, 205, 227, 0.32)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    text('MISSES', MISSES_BOX.x + 18, MISSES_BOX.y + 26, 10.5, PALETTE.muted, { weight: 'bold' });
    text(String(state.missesByLevel[state.levelIndex]), MISSES_BOX.x + MISSES_BOX.width - 18, MISSES_BOX.y + 27, 19, state.missesByLevel[state.levelIndex] > 0 ? PALETTE.coral : PALETTE.cream, {
      align: 'right',
      weight: 'bold',
      font: DISPLAY,
    });
    text('Click a difference', 437, 682, 12, PALETTE.muted, { align: 'center' });
    text('Arrows + Enter', 1001, 682, 12, PALETTE.muted, { align: 'center' });

    if (state.screen === 'cleared') drawCleared(state, world);
    if (state.paused) drawPaused();
  }

  function drawCleared(state, world) {
    ctx.fillStyle = 'rgba(5, 13, 24, 0.68)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    const x = 350;
    const y = 190;
    const w = 580;
    const h = 366;
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
    ctx.shadowBlur = 40;
    ctx.shadowOffsetY = 18;
    rr(ctx, x, y, w, h, 28);
    ctx.fillStyle = '#10283d';
    ctx.fill();
    ctx.restore();
    rr(ctx, x, y, w, h, 28);
    ctx.strokeStyle = 'rgba(255, 209, 102, 0.55)';
    ctx.lineWidth = 2;
    ctx.stroke();
    const scene = world.scene();
    // Sparkle mark
    text('SCENE CLEARED', 640, y + 78, 42, PALETTE.gold, { align: 'center', weight: 'bold', font: DISPLAY, shadow: 'rgba(0,0,0,0.5)' });
    text(scene.title, 640, y + 112, 19, PALETTE.cream, { align: 'center', weight: 'bold' });
    line(ctx, x + 90, y + 138, x + w - 90, y + 138, 'rgba(255, 255, 255, 0.12)', 1.5);
    // Stats
    const stats = [
      ['TIME', formatTime(state.elapsed)],
      ['MISSES', String(state.missesByLevel[state.levelIndex])],
      ['FOUND', `${scene.diffs.length} / ${scene.diffs.length}`],
    ];
    stats.forEach(([label, value], i) => {
      const cx = 640 + (i - 1) * 170;
      text(label, cx, y + 176, 11, PALETTE.muted, { align: 'center', weight: 'bold' });
      text(value, cx, y + 212, 30, PALETTE.cream, { align: 'center', weight: 'bold', font: DISPLAY });
    });
    const last = state.levelIndex === world.scenes.length - 1;
    button(CLEAR_BUTTON, last ? 'SEE RESULTS  ·  ENTER' : 'NEXT SCENE  ·  ENTER', true, true, {
      size: 15,
      radius: 16,
    });
    text('Press Enter or click to continue', 640, y + h - 20, 11.5, PALETTE.muted, { align: 'center' });
  }

  function drawPaused() {
    ctx.fillStyle = 'rgba(5, 13, 24, 0.6)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    text('PAUSED', 640, 340, 54, PALETTE.cream, { align: 'center', weight: 'bold', font: DISPLAY });
    text('Press P to keep looking', 640, 384, 16, PALETTE.gold, { align: 'center', weight: 'bold' });
  }

  function drawTitle(state, world, pointer) {
    // Left column
    drawEmblem(122, 150, 34);
    text('M I R R O R B I R D', 96, 262, 68, PALETTE.cream, {
      weight: 'bold',
      font: DISPLAY,
      shadow: 'rgba(0, 0, 0, 0.55)',
      shadowBlur: 22,
      shadowY: 6,
    });
    text('S P O T   T H E   D I F F E R E N C E', 100, 302, 21, PALETTE.gold, { weight: 'bold' });
    text('Two pictures, almost twins.', 100, 356, 19, PALETTE.cream);
    text('Find the six tiny changes in each of three hand-drawn scenes.', 100, 384, 16, PALETTE.mist);
    text('An original game of looking closer.', 100, 408, 16, PALETTE.mist);

    // Controls card
    rr(ctx, 96, 438, 500, 106, 18);
    ctx.fillStyle = 'rgba(9, 22, 36, 0.72)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(173, 205, 227, 0.22)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    const rows = [
      ['MOUSE', 'Click a difference in either picture'],
      ['KEYS', 'Arrows move the lens  ·  Enter checks  ·  H hint'],
      ['SOUND', 'M toggles gentle chimes  ·  R restarts a scene'],
    ];
    rows.forEach(([key, desc], i) => {
      const y = 466 + i * 26;
      rr(ctx, 116, y - 14, 62, 20, 7);
      ctx.fillStyle = 'rgba(255, 209, 102, 0.14)';
      ctx.fill();
      text(key, 147, y, 9.5, PALETTE.gold, { align: 'center', weight: 'bold' });
      text(desc, 192, y, 12.5, PALETTE.cream, { baseline: 'alphabetic' });
    });

    const hover = inBox(pointer, TITLE_START);
    button(TITLE_START, 'START EXPLORING  ·  ENTER', true, hover, { size: 16, radius: 18 });
    if (state.best) {
      text(`Best run: ${state.best.score.toLocaleString('en-US')} points in ${formatTime(state.best.time)}`, 100, 654, 12.5, PALETTE.mint, { weight: 'bold' });
    } else {
      text('Three scenes  ·  Eighteen differences  ·  No timer pressure, only your eye', 100, 654, 12.5, PALETTE.muted);
    }

    // Right: fanned scene cards
    const cards = [
      { x: 690, y: 138, rot: -0.085, i: 0 },
      { x: 792, y: 276, rot: 0.025, i: 1 },
      { x: 862, y: 152, rot: 0.075, i: 2 },
    ];
    for (const card of cards) {
      const cw = 292;
      const ch = 228;
      ctx.save();
      ctx.translate(card.x + cw / 2, card.y + ch / 2);
      ctx.rotate(card.rot);
      ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
      ctx.shadowBlur = 26;
      ctx.shadowOffsetY = 14;
      rr(ctx, -cw / 2, -ch / 2, cw, ch, 20);
      ctx.fillStyle = '#fdf3df';
      ctx.fill();
      ctx.shadowColor = 'transparent';
      ctx.shadowBlur = 0;
      ctx.shadowOffsetY = 0;
      ctx.save();
      rr(ctx, -cw / 2 + 8, -ch / 2 + 8, cw - 16, 164, 14);
      ctx.clip();
      ctx.drawImage(sceneCanvas(world.scenes[card.i], 'left'), -cw / 2 + 8, -ch / 2 + 8, cw - 16, 164);
      ctx.restore();
      const scene = world.scenes[card.i];
      text(`0${card.i + 1}`, -cw / 2 + 20, 88, 22, '#b9863c', { weight: 'bold', font: DISPLAY });
      text(scene.name.toUpperCase(), -cw / 2 + 58, 82, 15, '#1d2b3c', { weight: 'bold' });
      text('6 differences', -cw / 2 + 58, 100, 10.5, '#7a8794', { weight: 'bold' });
      ctx.restore();
    }
    text('Click a postcard to start there', 1000, 600, 12, PALETTE.muted, { align: 'center' });
  }

  function drawComplete(state, world, pointer) {
    // Confetti
    const colors = ['#ffd166', '#2ec4b6', '#ff6b6b', '#8f9df0', '#fff6e6'];
    const rng = createRandom(123);
    for (let i = 0; i < 80; i += 1) {
      const x = rng() * FIELD.width;
      const y0 = rng() * FIELD.height;
      const speed = 26 + rng() * 64;
      const size = 4 + rng() * 6;
      const color = colors[Math.floor(rng() * colors.length)];
      const y = ((y0 + state.time * speed) % 760) - 20;
      const rot = rng() * Math.PI * 2 + state.time * (0.4 + rng());
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.globalAlpha = 0.75;
      ctx.fillStyle = color;
      if (i % 3 === 0) {
        circle(ctx, 0, 0, size * 0.55);
        ctx.fill();
      } else {
        ctx.fillRect(-size / 2, -size / 4, size, size / 2);
      }
      ctx.restore();
    }

    text('ALL MIRRORS MATCHED!', 640, 82, 50, PALETTE.gold, {
      align: 'center',
      weight: 'bold',
      font: DISPLAY,
      shadow: 'rgba(0, 0, 0, 0.55)',
      shadowBlur: 20,
      shadowY: 5,
    });
    text('You spotted every difference across all three scenes.', 640, 114, 16, PALETTE.cream, { align: 'center' });

    // Three scene cards
    const cardW = 320;
    const cardH = 196;
    const startX = 130;
    const gap = 30;
    for (let i = 0; i < world.scenes.length; i += 1) {
      const scene = world.scenes[i];
      const x = startX + i * (cardW + gap);
      const y = 142;
      ctx.save();
      ctx.shadowColor = 'rgba(0, 0, 0, 0.4)';
      ctx.shadowBlur = 22;
      ctx.shadowOffsetY = 10;
      rr(ctx, x, y, cardW, cardH, 20);
      ctx.fillStyle = '#10283d';
      ctx.fill();
      ctx.restore();
      rr(ctx, x, y, cardW, cardH, 20);
      ctx.strokeStyle = 'rgba(255, 209, 102, 0.35)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.save();
      rr(ctx, x + 8, y + 8, cardW - 16, 118, 14);
      ctx.clip();
      ctx.drawImage(sceneCanvas(scene, 'left'), x + 8, y + 8, cardW - 16, 118);
      ctx.restore();
      circle(ctx, x + 34, y + 156, 17);
      ctx.fillStyle = 'rgba(46, 196, 182, 0.18)';
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(x + 26, y + 156);
      ctx.lineTo(x + 32, y + 162);
      ctx.lineTo(x + 42, y + 149);
      ctx.strokeStyle = PALETTE.mint;
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.stroke();
      text(scene.name.toUpperCase(), x + 60, y + 148, 13, PALETTE.cream, { weight: 'bold' });
      text(`Cleared in ${formatTime(state.levelTimes[i] ?? 0)}  ·  ${state.missesByLevel[i]} misses`, x + 60, y + 167, 10.5, PALETTE.mist, { weight: 'bold' });
      if (i < world.scenes.length - 1) {
        text('+', x + cardW + gap / 2, y + 102, 26, 'rgba(255, 209, 102, 0.5)', { align: 'center', weight: 'bold' });
      }
    }

    // Stars
    const stars = world.stars();
    for (let i = 0; i < 3; i += 1) {
      const filled = i < stars;
      const cx = 640 + (i - 1) * 58;
      const cy = 402;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.beginPath();
      for (let p = 0; p < 10; p += 1) {
        const radius = p % 2 === 0 ? 24 : 10.5;
        const a = -Math.PI / 2 + (p * Math.PI) / 5;
        const px = Math.cos(a) * radius;
        const py = Math.sin(a) * radius;
        if (p === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fillStyle = filled ? PALETTE.gold : 'rgba(255, 255, 255, 0.1)';
      ctx.fill();
      ctx.strokeStyle = filled ? '#fff0c4' : 'rgba(255, 255, 255, 0.2)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();
    }

    // Stats strip
    rr(ctx, 200, 436, 880, 64, 18);
    ctx.fillStyle = 'rgba(9, 22, 36, 0.82)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(173, 205, 227, 0.22)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    const stats = [
      ['TOTAL TIME', formatTime(world.totalTime())],
      ['MISSES', String(world.totalMisses())],
      ['HINTS', String(world.totalHints())],
      ['SCORE', world.computeScore().toLocaleString('en-US')],
    ];
    stats.forEach(([label, value], i) => {
      const cx = 200 + 110 + i * 220;
      text(label, cx, 458, 10, PALETTE.muted, { align: 'center', weight: 'bold' });
      text(value, cx, 486, 23, i === 3 ? PALETTE.gold : PALETTE.cream, { align: 'center', weight: 'bold', font: DISPLAY });
      if (i < stats.length - 1) {
        line(ctx, cx + 110, 447, cx + 110, 489, 'rgba(255, 255, 255, 0.1)', 1.5);
      }
    });

    const againHover = inBox(pointer, COMPLETE_AGAIN);
    const titleHover = inBox(pointer, COMPLETE_TITLE);
    button(COMPLETE_AGAIN, 'PLAY AGAIN  ·  ENTER', true, againHover, { size: 14, radius: 16 });
    button(COMPLETE_TITLE, 'BACK TO TITLE  ·  ESC', false, titleHover, { size: 14, radius: 16 });
    text('Mirrorbird  ·  three scenes  ·  eighteen differences  ·  an original game', 640, 632, 12, PALETTE.muted, { align: 'center' });
    if (state.best) {
      text(`Best run: ${state.best.score.toLocaleString('en-US')} points in ${formatTime(state.best.time)}`, 640, 656, 12, PALETTE.mint, { align: 'center', weight: 'bold' });
    }
  }

  function draw(world, pointer, audioMuted) {
    const state = world.state;
    state.audioMuted = audioMuted;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = PALETTE.ink;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.save();
    ctx.translate(offX, offY);
    ctx.scale(scale, scale);
    ctx.beginPath();
    ctx.rect(0, 0, FIELD.width, FIELD.height);
    ctx.clip();
    drawBackground(state.time);
    if (state.screen === 'title') drawTitle(state, world, pointer);
    else if (state.screen === 'complete') drawComplete(state, world, pointer);
    else drawPlay(state, world, pointer, state.time);
    ctx.restore();
  }

  resize();

  return { draw, resize, toLogical };
}
