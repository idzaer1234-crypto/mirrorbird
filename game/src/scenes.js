// Mirrorbird's three original scenes. Each scene is pure Canvas2D vector art at 580x518:
// the left picture is the base drawing, and the right picture is the same function called
// with the set of differences that apply. Every difference is a changed colour, a missing
// object or an added object, and its hit circle is listed beside the drawing code.

import { createRandom } from './random.js';

export const SCENE_W = 580;
export const SCENE_H = 518;

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function circle(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
}

function ellipse(ctx, x, y, rx, ry, rot = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
}

function poly(ctx, points, fill, stroke = null, lineWidth = 1) {
  ctx.beginPath();
  points.forEach(([x, y], i) => {
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.closePath();
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }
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

function star(ctx, cx, cy, outer, inner, points = 5, rot = -Math.PI / 2, fill = '#ffd166') {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i += 1) {
    const radius = i % 2 === 0 ? outer : inner;
    const angle = rot + (i * Math.PI) / points;
    const x = cx + Math.cos(angle) * radius;
    const y = cy + Math.sin(angle) * radius;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

function cloud(ctx, x, y, s, color = '#fff7ec') {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, 18 * s, 0, Math.PI * 2);
  ctx.arc(x + 20 * s, y - 10 * s, 22 * s, 0, Math.PI * 2);
  ctx.arc(x + 44 * s, y - 2 * s, 17 * s, 0, Math.PI * 2);
  ctx.arc(x + 22 * s, y + 8 * s, 20 * s, 0, Math.PI * 2);
  ctx.fill();
}

function gull(ctx, x, y, s = 1, color = '#3d4f5e') {
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.4 * s;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 11 * s, y + 2 * s);
  ctx.quadraticCurveTo(x - 5 * s, y - 6 * s, x, y);
  ctx.quadraticCurveTo(x + 5 * s, y - 6 * s, x + 11 * s, y + 2 * s);
  ctx.stroke();
}

function pine(ctx, x, y, h, color = '#101a36') {
  ctx.fillStyle = color;
  for (let i = 0; i < 3; i += 1) {
    const top = y - h + i * h * 0.24;
    const spread = 12 + i * 8;
    ctx.beginPath();
    ctx.moveTo(x, top);
    ctx.lineTo(x - spread, top + h * 0.48);
    ctx.lineTo(x + spread, top + h * 0.48);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillRect(x - 3, y - h * 0.16, 6, h * 0.2);
}

// ---------------------------------------------------------------------------
// Scene 1: Sunroom Serenade
// ---------------------------------------------------------------------------

function drawSunroom(ctx, d) {
  // Wall and wallpaper
  const wall = ctx.createLinearGradient(0, 0, 0, 430);
  wall.addColorStop(0, '#f9e8cd');
  wall.addColorStop(1, '#efcda5');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, SCENE_W, 430);
  ctx.strokeStyle = 'rgba(201, 148, 104, 0.16)';
  ctx.lineWidth = 1.5;
  for (let x = 18; x < SCENE_W; x += 36) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 422);
    ctx.stroke();
  }
  // Soft wainscot and baseboard
  ctx.fillStyle = '#e4bd8f';
  ctx.fillRect(0, 340, SCENE_W, 82);
  ctx.fillStyle = 'rgba(255, 247, 232, 0.35)';
  ctx.fillRect(0, 340, SCENE_W, 6);
  for (let x = 14; x < SCENE_W; x += 96) {
    rr(ctx, x, 356, 72, 50, 6);
    ctx.strokeStyle = 'rgba(156, 102, 64, 0.35)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  ctx.fillStyle = '#b07a4d';
  ctx.fillRect(0, 420, SCENE_W, 13);
  ctx.fillStyle = 'rgba(255, 232, 200, 0.4)';
  ctx.fillRect(0, 420, SCENE_W, 3);

  // Wooden floor
  const floor = ctx.createLinearGradient(0, 432, 0, 518);
  floor.addColorStop(0, '#c68a5d');
  floor.addColorStop(1, '#98603e');
  ctx.fillStyle = floor;
  ctx.fillRect(0, 432, SCENE_W, 86);
  ctx.strokeStyle = 'rgba(111, 64, 36, 0.32)';
  ctx.lineWidth = 1.5;
  for (let y = 452; y < 518; y += 22) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(SCENE_W, y);
    ctx.stroke();
  }
  for (let i = 0; i < 10; i += 1) {
    const x = 30 + i * 62;
    const y = 432 + (i % 3) * 22;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 4, y + 22);
    ctx.stroke();
  }

  // Arched window
  const framePath = () => {
    ctx.beginPath();
    ctx.moveTo(135, 302);
    ctx.lineTo(135, 134);
    ctx.quadraticCurveTo(135, 48, 265, 48);
    ctx.quadraticCurveTo(395, 48, 395, 134);
    ctx.lineTo(395, 302);
    ctx.closePath();
  };
  ctx.save();
  framePath();
  ctx.clip();
  const sky = ctx.createLinearGradient(0, 48, 0, 302);
  sky.addColorStop(0, '#a8ddec');
  sky.addColorStop(0.6, '#d9eef0');
  sky.addColorStop(1, '#fbeec7');
  ctx.fillStyle = sky;
  ctx.fillRect(130, 44, 270, 262);
  // Sun with a soft halo
  const halo = ctx.createRadialGradient(332, 118, 6, 332, 118, 58);
  halo.addColorStop(0, 'rgba(255, 224, 138, 0.85)');
  halo.addColorStop(1, 'rgba(255, 224, 138, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(270, 56, 124, 124);
  circle(ctx, 332, 118, 24);
  ctx.fillStyle = '#ffd166';
  ctx.fill();
  // Garden hills
  ctx.fillStyle = '#9fc79c';
  ctx.beginPath();
  ctx.moveTo(118, 302);
  ctx.quadraticCurveTo(190, 232, 268, 284);
  ctx.quadraticCurveTo(330, 248, 408, 302);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#7eb081';
  ctx.beginPath();
  ctx.moveTo(118, 302);
  ctx.quadraticCurveTo(210, 276, 300, 296);
  ctx.quadraticCurveTo(360, 282, 408, 302);
  ctx.closePath();
  ctx.fill();
  // Blossom tree
  ctx.fillStyle = '#8b5b3e';
  ctx.fillRect(178, 246, 8, 56);
  const blossom = ['#f3a6b8', '#f7bfc9', '#ee92a9'];
  [
    [172, 238, 22],
    [196, 232, 24],
    [184, 214, 20],
  ].forEach(([x, y, r], i) => {
    circle(ctx, x, y, r);
    ctx.fillStyle = blossom[i % 3];
    ctx.fill();
  });
  // Little bird (difference: absent on the right)
  if (!d.has('bird')) {
    ctx.fillStyle = '#5d4a3c';
    ellipse(ctx, 250, 142, 9, 6, -0.25);
    ctx.fill();
    circle(ctx, 257, 136, 4.6);
    ctx.fillStyle = '#5d4a3c';
    ctx.fill();
    poly(ctx, [[261, 135], [269, 137], [261, 139]], '#f0a24b');
    ctx.strokeStyle = '#5d4a3c';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(244, 142);
    ctx.quadraticCurveTo(236, 136, 232, 142);
    ctx.stroke();
    circle(ctx, 258, 135, 1.1);
    ctx.fillStyle = '#fff';
    ctx.fill();
  }
  ctx.restore();

  // Window frame and mullions
  framePath();
  ctx.strokeStyle = '#fff8ec';
  ctx.lineWidth = 11;
  ctx.stroke();
  framePath();
  ctx.strokeStyle = 'rgba(152, 104, 70, 0.35)';
  ctx.lineWidth = 2;
  ctx.stroke();
  line(ctx, 264, 48, 264, 300, '#fff8ec', 8);
  line(ctx, 137, 190, 393, 190, '#fff8ec', 8);
  line(ctx, 135, 302, 395, 302, '#fff8ec', 12);

  // Curtains and tie-backs
  const curtain = (side) => {
    const sign = side === 'left' ? 1 : -1;
    const edge = side === 'left' ? 116 : 414;
    ctx.beginPath();
    ctx.moveTo(edge, 46);
    ctx.quadraticCurveTo(edge + sign * 44, 70, edge + sign * 34, 160);
    ctx.quadraticCurveTo(edge + sign * 22, 220, edge + sign * 42, 292);
    ctx.quadraticCurveTo(edge + sign * 20, 318, edge - sign * 6, 312);
    ctx.quadraticCurveTo(edge - sign * 18, 200, edge - sign * 10, 120);
    ctx.quadraticCurveTo(edge - sign * 4, 70, edge, 46);
    ctx.closePath();
    const g = ctx.createLinearGradient(edge - 20, 60, edge + 30, 300);
    g.addColorStop(0, '#b7cfae');
    g.addColorStop(1, '#8fb292');
    ctx.fillStyle = g;
    ctx.fill();
    for (let i = 0; i < 3; i += 1) {
      line(ctx, edge + sign * (6 + i * 9), 84, edge + sign * (2 + i * 11), 300, 'rgba(84, 118, 92, 0.35)', 2);
    }
    rr(ctx, edge + sign * 12 - 15, 190, 30, 12, 6);
    ctx.fillStyle = '#e6b45c';
    ctx.fill();
  };
  curtain('left');
  curtain('right');
  line(ctx, 104, 44, 426, 44, '#a06a43', 7);
  circle(ctx, 102, 44, 6);
  ctx.fillStyle = '#e6b45c';
  ctx.fill();
  circle(ctx, 428, 44, 6);
  ctx.fill();

  // Wall shelf with books and a vase (left)
  rr(ctx, 24, 248, 96, 8, 4);
  ctx.fillStyle = '#9a643e';
  ctx.fill();
  poly(ctx, [[32, 256], [42, 256], [38, 272]], '#9a643e');
  poly(ctx, [[108, 256], [118, 256], [114, 272]], '#9a643e');
  const books = [
    [34, 210, 9, 38, '#5c8fa8'],
    [45, 218, 8, 30, '#d97a6c'],
    [55, 204, 11, 44, '#e6b45c'],
    [68, 214, 8, 34, '#7b9d6f'],
    [78, 222, 10, 26, '#b07aa8'],
  ];
  books.forEach(([x, y, w, h, c]) => {
    rr(ctx, x, y, w, h, 2);
    ctx.fillStyle = c;
    ctx.fill();
    line(ctx, x + 2, y + 6, x + w - 2, y + 6, 'rgba(255,255,255,0.45)', 1.5);
  });
  // Vase with tulips
  ctx.beginPath();
  ctx.moveTo(94, 244);
  ctx.quadraticCurveTo(90, 220, 98, 214);
  ctx.quadraticCurveTo(106, 220, 102, 244);
  ctx.closePath();
  ctx.fillStyle = '#e8f0e6';
  ctx.fill();
  line(ctx, 98, 216, 92, 196, '#6f9369', 2);
  line(ctx, 98, 216, 104, 192, '#6f9369', 2);
  [[91, 193, '#e8737a'], [105, 189, '#f2b950']].forEach(([x, y, c]) => {
    circle(ctx, x, y, 5);
    ctx.fillStyle = c;
    ctx.fill();
  });

  // Picture frame (difference: sail colour)
  rr(ctx, 430, 92, 76, 88, 5);
  ctx.fillStyle = '#b47d4c';
  ctx.fill();
  rr(ctx, 436, 98, 64, 76, 3);
  ctx.fillStyle = '#fdf3df';
  ctx.fill();
  rr(ctx, 443, 105, 50, 50, 2);
  ctx.fillStyle = '#bfe3ee';
  ctx.fill();
  ctx.fillStyle = '#9cc59b';
  ctx.beginPath();
  ctx.moveTo(443, 155);
  ctx.quadraticCurveTo(462, 134, 493, 155);
  ctx.closePath();
  ctx.fill();
  line(ctx, 432, 112, 456, 96, 'rgba(255,255,255,0.4)', 1.5);
  // Sailboat in the painting
  poly(ctx, [[455, 148], [480, 148], [476, 155], [459, 155]], '#6e4a33');
  poly(ctx, [[468, 111], [468, 146], [455, 146]], d.has('frame') ? '#4f8fd6' : '#e56b6f');
  poly(ctx, [[472, 116], [472, 146], [486, 146]], '#fff6e6');
  circle(ctx, 486, 113, 4.5);
  ctx.fillStyle = '#ffd166';
  ctx.fill();
  rr(ctx, 442, 162, 52, 9, 3);
  ctx.fillStyle = '#e8cfa8';
  ctx.fill();
  line(ctx, 468, 92, 468, 84, '#8a5a36', 2);
  circle(ctx, 468, 84, 3);
  ctx.fillStyle = '#8a5a36';
  ctx.fill();

  // Hanging plant (difference: pot colour)
  ctx.save();
  ctx.translate(54, 0);
  line(ctx, 484, 0, 484, 82, '#b08962', 2.5);
  line(ctx, 470, 0, 478, 82, '#c9a37c', 2);
  line(ctx, 498, 0, 490, 82, '#c9a37c', 2);
  const leaves = [
    [462, 74, -0.7, 24],
    [470, 56, -0.4, 22],
    [484, 48, 0, 24],
    [498, 56, 0.4, 22],
    [506, 74, 0.7, 24],
    [472, 88, -0.9, 21],
    [496, 88, 0.9, 21],
  ];
  leaves.forEach(([x, y, rot, len]) => {
    ellipse(ctx, x, y, len, 8, rot);
    ctx.fillStyle = '#5f9a6b';
    ctx.fill();
  });
  leaves.forEach(([x, y, rot, len]) => {
    line(ctx, x, y, x + Math.cos(rot) * len * 0.7, y + Math.sin(rot) * len * 0.7, 'rgba(214, 240, 204, 0.45)', 1.5);
  });
  ctx.beginPath();
  ctx.moveTo(464, 86);
  ctx.lineTo(504, 86);
  ctx.lineTo(497, 122);
  ctx.quadraticCurveTo(484, 128, 471, 122);
  ctx.closePath();
  ctx.fillStyle = d.has('pot') ? '#3f8fa3' : '#c96f4a';
  ctx.fill();
  rr(ctx, 460, 82, 48, 10, 5);
  ctx.fillStyle = d.has('pot') ? '#57a7bc' : '#dd855f';
  ctx.fill();
  line(ctx, 474, 96, 476, 118, 'rgba(255,255,255,0.28)', 2);
  line(ctx, 486, 96, 486, 120, 'rgba(0,0,0,0.14)', 2);
  ctx.restore();

  // Side table and drinks
  ctx.fillStyle = '#8d5937';
  rr(ctx, 430, 372, 128, 12, 5);
  ctx.fill();
  rr(ctx, 440, 384, 9, 60, 3);
  ctx.fill();
  rr(ctx, 540, 384, 9, 60, 3);
  ctx.fill();
  line(ctx, 446, 396, 542, 396, '#7a4a2c', 5);
  // Two glasses
  [[522, 342], [538, 349]].forEach(([x, y]) => {
    rr(ctx, x, y, 13, 28, 3);
    ctx.fillStyle = 'rgba(214, 238, 240, 0.72)';
    ctx.fill();
    ctx.strokeStyle = '#e9f6f8';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    rr(ctx, x + 2, y + 12, 9, 13, 2);
    ctx.fillStyle = 'rgba(255, 196, 77, 0.8)';
    ctx.fill();
  });
  // Pitcher
  ctx.beginPath();
  ctx.moveTo(454, 312);
  ctx.lineTo(482, 312);
  ctx.quadraticCurveTo(496, 334, 488, 358);
  ctx.quadraticCurveTo(482, 374, 468, 374);
  ctx.quadraticCurveTo(454, 374, 448, 358);
  ctx.quadraticCurveTo(440, 334, 454, 312);
  ctx.closePath();
  ctx.fillStyle = '#e9f4f1';
  ctx.fill();
  ctx.strokeStyle = '#b7d8d2';
  ctx.lineWidth = 2;
  ctx.stroke();
  ellipse(ctx, 468, 312, 16, 5);
  ctx.fillStyle = '#c9e5df';
  ctx.fill();
  ellipse(ctx, 468, 313, 12, 3);
  ctx.fillStyle = '#fff0bf';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(489, 336, 12, -Math.PI / 2, Math.PI / 2);
  ctx.strokeStyle = '#c9e5df';
  ctx.lineWidth = 5;
  ctx.stroke();
  poly(ctx, [[453, 318], [440, 310], [455, 328]], '#e9f4f1');
  line(ctx, 464, 326, 484, 326, 'rgba(63, 143, 163, 0.4)', 3);
  line(ctx, 460, 344, 488, 344, 'rgba(63, 143, 163, 0.4)', 3);
  // Lemon slice on the rim (difference: missing on the right)
  if (!d.has('lemon')) {
    circle(ctx, 492, 315, 12);
    ctx.fillStyle = '#ffe066';
    ctx.fill();
    circle(ctx, 492, 315, 9);
    ctx.fillStyle = '#fff3a8';
    ctx.fill();
    for (let i = 0; i < 6; i += 1) {
      const a = (i / 6) * Math.PI * 2;
      line(ctx, 492, 315, 492 + Math.cos(a) * 8, 315 + Math.sin(a) * 8, '#f4c534', 1.5);
    }
  }

  // Rug (difference: medallion colour)
  rr(ctx, 238, 444, 242, 62, 30);
  ctx.fillStyle = '#8e3648';
  ctx.fill();
  rr(ctx, 246, 451, 226, 48, 23);
  ctx.strokeStyle = '#f0c27b';
  ctx.lineWidth = 3;
  ctx.stroke();
  for (let i = 0; i < 8; i += 1) {
    line(ctx, 240, 456 + i * 6, 232, 456 + i * 6, '#f0c27b', 1.5);
    line(ctx, 478, 456 + i * 6, 486, 456 + i * 6, '#f0c27b', 1.5);
  }
  const medallion = d.has('rug') ? '#6f78d6' : '#ef8b7b';
  poly(ctx, [[360, 460], [378, 475], [360, 490], [342, 475]], medallion);
  poly(ctx, [[360, 465], [369, 475], [360, 485], [351, 475]], '#fbe3c4');
  [[286, 475], [316, 475], [404, 475], [434, 475]].forEach(([x, y]) => {
    poly(ctx, [[x, y - 7], [x + 8, y], [x, y + 7], [x - 8, y]], '#d9a05b');
  });

  // Cat cushion and sleeping cat
  ellipse(ctx, 192, 478, 72, 30);
  ctx.fillStyle = '#6f559a';
  ctx.fill();
  ellipse(ctx, 192, 472, 68, 26);
  ctx.fillStyle = '#8a6dc0';
  ctx.fill();
  ellipse(ctx, 192, 472, 60, 20);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.18)';
  ctx.lineWidth = 2;
  ctx.stroke();
  circle(ctx, 192, 472, 4);
  ctx.fillStyle = '#e6c6ff';
  ctx.fill();
  // Tail
  ctx.beginPath();
  ctx.moveTo(154, 470);
  ctx.quadraticCurveTo(126, 466, 132, 444);
  ctx.strokeStyle = '#d97f35';
  ctx.lineWidth = 13;
  ctx.lineCap = 'round';
  ctx.stroke();
  // Body
  ellipse(ctx, 194, 463, 54, 33);
  ctx.fillStyle = '#e58b3d';
  ctx.fill();
  ellipse(ctx, 190, 471, 44, 20);
  ctx.fillStyle = '#f3a85c';
  ctx.fill();
  // Stripes
  ctx.strokeStyle = 'rgba(168, 88, 26, 0.55)';
  ctx.lineWidth = 3.5;
  [
    [162, 448, 170, 464],
    [176, 441, 185, 459],
    [192, 439, 199, 456],
  ].forEach(([x1, y1, x2, y2]) => line(ctx, x1, y1, x2, y2, 'rgba(168, 88, 26, 0.55)', 3.5));
  // Head
  poly(ctx, [[224, 438], [232, 420], [242, 432]], '#e58b3d');
  poly(ctx, [[246, 431], [257, 421], [259, 440]], '#e58b3d');
  poly(ctx, [[227, 436], [232, 425], [238, 433]], '#f7c0a0');
  poly(ctx, [[249, 433], [256, 427], [257, 438]], '#f7c0a0');
  circle(ctx, 242, 448, 22);
  ctx.fillStyle = '#e58b3d';
  ctx.fill();
  ellipse(ctx, 242, 454, 13, 9);
  ctx.fillStyle = '#f9c9a4';
  ctx.fill();
  // Closed eyes, nose and whiskers
  ctx.strokeStyle = '#5b3723';
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(233, 446, 4, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(250, 446, 4, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  poly(ctx, [[239, 453], [245, 453], [242, 457]], '#c76d71');
  line(ctx, 242, 457, 242, 461, '#5b3723', 1.5);
  line(ctx, 230, 456, 216, 453, 'rgba(91, 55, 35, 0.55)', 1.3);
  line(ctx, 230, 459, 217, 461, 'rgba(91, 55, 35, 0.55)', 1.3);
  line(ctx, 254, 456, 268, 453, 'rgba(91, 55, 35, 0.55)', 1.3);
  line(ctx, 254, 459, 267, 461, 'rgba(91, 55, 35, 0.55)', 1.3);
  // Collar and bell (difference: bell missing on the right)
  ctx.beginPath();
  ctx.arc(235, 447, 29, 0.2 * Math.PI, 0.72 * Math.PI);
  ctx.strokeStyle = '#2f8798';
  ctx.lineWidth = 6;
  ctx.stroke();
  if (!d.has('cat')) {
    circle(ctx, 233, 469, 6.5);
    ctx.fillStyle = '#ffd166';
    ctx.fill();
    ctx.strokeStyle = '#b98627';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    circle(ctx, 233, 471, 1.4);
    ctx.fillStyle = '#8a5a1c';
    ctx.fill();
  }

  // Big potted monstera at the left edge
  rr(ctx, 26, 360, 54, 60, 8);
  ctx.fillStyle = '#d17b53';
  ctx.fill();
  rr(ctx, 22, 354, 62, 12, 6);
  ctx.fillStyle = '#e28d64';
  ctx.fill();
  const bigLeaves = [
    [38, 318, -0.8, 34],
    [54, 292, -0.35, 38],
    [72, 306, 0.45, 34],
    [62, 336, 0.1, 30],
  ];
  bigLeaves.forEach(([x, y, rot, len]) => {
    ellipse(ctx, x, y, len, 12, rot);
    ctx.fillStyle = '#4f8f61';
    ctx.fill();
    line(ctx, x, y, x + Math.cos(rot) * len * 0.75, y + Math.sin(rot) * len * 0.75, 'rgba(206, 238, 195, 0.5)', 2);
  });
  // Floor plant shadow
  ellipse(ctx, 52, 424, 34, 7);
  ctx.fillStyle = 'rgba(60, 30, 15, 0.18)';
  ctx.fill();
}

// ---------------------------------------------------------------------------
// Scene 2: Harbor Morning
// ---------------------------------------------------------------------------

function drawHarbor(ctx, d) {
  // Sky
  const sky = ctx.createLinearGradient(0, 0, 0, 335);
  sky.addColorStop(0, '#ffd6ad');
  sky.addColorStop(0.45, '#f8e5c8');
  sky.addColorStop(0.72, '#b6e0ea');
  sky.addColorStop(1, '#7bc2dc');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, SCENE_W, 335);

  // Sun and glow
  const glow = ctx.createRadialGradient(94, 96, 10, 94, 96, 110);
  glow.addColorStop(0, 'rgba(255, 232, 160, 0.85)');
  glow.addColorStop(0.45, 'rgba(255, 220, 150, 0.28)');
  glow.addColorStop(1, 'rgba(255, 220, 150, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 210, 210);
  circle(ctx, 94, 96, 36);
  ctx.fillStyle = '#ffe19a';
  ctx.fill();

  // Clouds
  cloud(ctx, 205, 104, 1.05, '#fff6ea');
  cloud(ctx, 418, 148, 0.85, '#fff1df');
  cloud(ctx, 42, 168, 0.6, 'rgba(255, 246, 234, 0.8)');
  if (!d.has('cloud')) cloud(ctx, 335, 62, 0.7, '#fff6ea');

  // Gulls (difference: one extra gull on the right)
  gull(ctx, 238, 170, 1.3);
  gull(ctx, 286, 146, 1.05);
  if (d.has('gull')) gull(ctx, 500, 170, 1.25);

  // Distant coastal hills
  poly(ctx, [[340, 334], [370, 300], [430, 306], [470, 286], [540, 300], [580, 290], [580, 334]], '#8fb9c0');
  poly(ctx, [[390, 334], [430, 314], [500, 318], [548, 304], [580, 314], [580, 334]], '#6fa3ae');

  // Left cliff and lighthouse
  poly(ctx, [[0, 340], [0, 262], [42, 250], [90, 268], [132, 252], [196, 262], [224, 340]], '#6f9b8c');
  poly(ctx, [[0, 340], [0, 282], [60, 272], [130, 288], [196, 272], [224, 340]], '#5d8878');
  poly(ctx, [[0, 340], [0, 318], [90, 308], [170, 320], [224, 340]], '#c9b48d');
  // Lighthouse tower
  poly(ctx, [[146, 286], [151, 202], [169, 202], [174, 286]], '#f7f1e4');
  poly(ctx, [[149, 246], [171, 246], [172, 264], [148, 264]], '#e56b6f');
  poly(ctx, [[147, 220], [172, 220], [172, 234], [147, 234]], '#e56b6f');
  rr(ctx, 143, 196, 34, 8, 3);
  ctx.fillStyle = '#334c5c';
  ctx.fill();
  rr(ctx, 152, 180, 16, 17, 3);
  ctx.fillStyle = '#ffe08a';
  ctx.fill();
  line(ctx, 160, 180, 160, 197, '#334c5c', 2);
  // Roof (difference: coral on the left, teal on the right)
  poly(ctx, [[147, 183], [160, 158], [173, 183]], d.has('lighthouse') ? '#3f8fa3' : '#d94f5c');
  line(ctx, 160, 158, 160, 150, '#334c5c', 2);
  circle(ctx, 160, 148, 3);
  ctx.fillStyle = '#ffd166';
  ctx.fill();
  circle(ctx, 160, 189, 3.2);
  ctx.fillStyle = '#fff3c4';
  ctx.fill();
  // Light beams
  const beam = ctx.createLinearGradient(160, 188, 320, 150);
  beam.addColorStop(0, 'rgba(255, 236, 165, 0.35)');
  beam.addColorStop(1, 'rgba(255, 236, 165, 0)');
  poly(ctx, [[170, 182], [330, 130], [330, 180]], beam);
  // Little keeper's house
  rr(ctx, 56, 286, 48, 40, 4);
  ctx.fillStyle = '#f2e4cf';
  ctx.fill();
  poly(ctx, [[50, 288], [80, 262], [110, 288]], '#d96d5a');
  rr(ctx, 72, 300, 14, 16, 2);
  ctx.fillStyle = '#6b4a3a';
  ctx.fill();
  rr(ctx, 62, 296, 8, 8, 2);
  ctx.fillStyle = '#ffe0a0';
  ctx.fill();
  circle(ctx, 160, 344, 4);
  ctx.fillStyle = '#fff';

  // Sea
  const sea = ctx.createLinearGradient(0, 332, 0, 518);
  sea.addColorStop(0, '#49a3bb');
  sea.addColorStop(0.55, '#2a7f9e');
  sea.addColorStop(1, '#165a7a');
  ctx.fillStyle = sea;
  ctx.fillRect(0, 332, SCENE_W, 186);
  line(ctx, 0, 333, SCENE_W, 333, 'rgba(255, 247, 220, 0.6)', 3);
  // Sun path on the water
  const rng = createRandom(9);
  for (let i = 0; i < 9; i += 1) {
    const y = 350 + i * 17;
    const w = 26 + rng() * 44;
    rr(ctx, 94 - w / 2, y, w, 4, 2);
    ctx.fillStyle = `rgba(255, 228, 158, ${0.42 - i * 0.035})`;
    ctx.fill();
  }
  // Wave strokes
  ctx.lineCap = 'round';
  for (let i = 0; i < 26; i += 1) {
    const x = rng() * SCENE_W;
    const y = 342 + rng() * 166;
    const w = 14 + rng() * 26;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + w / 2, y - 5, x + w, y);
    ctx.strokeStyle = 'rgba(210, 244, 250, 0.28)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  // Tiny distant boat
  poly(ctx, [[252, 338], [278, 338], [272, 345], [258, 345]], '#f2e8d8');
  poly(ctx, [[264, 338], [264, 314], [278, 338]], '#f7f0e2');
  line(ctx, 264, 316, 264, 340, '#7b6048', 1.5);

  // Pier from the left
  poly(ctx, [[0, 432], [316, 432], [352, 440], [352, 460], [0, 474]], '#a6734c');
  poly(ctx, [[0, 460], [352, 448], [352, 460], [0, 474]], '#7f5236');
  poly(ctx, [[0, 474], [352, 460], [356, 470], [0, 486]], '#5e3c28');
  for (let x = 14; x < 340; x += 34) {
    line(ctx, x, 434, x - 2, 468, 'rgba(77, 45, 26, 0.38)', 2);
  }
  // Posts with rope
  [44, 126, 208, 300].forEach((x) => {
    rr(ctx, x, 416, 12, 70, 4);
    ctx.fillStyle = '#6d452e';
    ctx.fill();
    rr(ctx, x - 2, 412, 16, 8, 3);
    ctx.fillStyle = '#8b5c3d';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x + 6, 426, 7, 0, Math.PI * 2);
    ctx.strokeStyle = '#d8b98c';
    ctx.lineWidth = 3;
    ctx.stroke();
  });
  ctx.beginPath();
  ctx.moveTo(50, 426);
  ctx.quadraticCurveTo(105, 442, 132, 426);
  ctx.quadraticCurveTo(175, 442, 214, 426);
  ctx.strokeStyle = '#d8b98c';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Crab on the pier (difference: missing on the right)
  if (!d.has('crab')) {
    ellipse(ctx, 255, 432, 17, 11);
    ctx.fillStyle = '#e2574c';
    ctx.fill();
    circle(ctx, 255, 424, 9);
    ctx.fillStyle = '#ef6b5e';
    ctx.fill();
    [[-15, 427, -26, 419], [-15, 435, -27, 437], [15, 427, 26, 419], [15, 435, 27, 437]].forEach(([x1, y1, x2, y2]) => {
      line(ctx, 255 + x1, y1, 255 + x2, y2, '#c53f36', 2.5);
    });
    circle(ctx, 241, 423, 5);
    ctx.fillStyle = '#e2574c';
    ctx.fill();
    circle(ctx, 269, 423, 5);
    ctx.fill();
    circle(ctx, 250, 421, 1.8);
    ctx.fillStyle = '#2b1c1c';
    ctx.fill();
    circle(ctx, 260, 421, 1.8);
    ctx.fill();
  }

  // Sailboat
  // Mast and rigging
  line(ctx, 452, 206, 452, 404, '#6e4a33', 6);
  line(ctx, 452, 212, 544, 386, 'rgba(90, 60, 40, 0.55)', 1.5);
  line(ctx, 452, 212, 350, 394, 'rgba(90, 60, 40, 0.55)', 1.5);
  // Jib
  poly(ctx, [[444, 244], [444, 384], [360, 384]], '#f6d7a8');
  // Main sail (difference: coral stripes on the left, solid coral on the right)
  poly(ctx, [[460, 220], [460, 384], [544, 384]], d.has('sail') ? '#e76f51' : '#fff3df');
  if (!d.has('sail')) {
    poly(ctx, [[460, 270], [460, 300], [527, 384], [508, 384]], '#e76f51');
    poly(ctx, [[460, 338], [460, 362], [486, 384], [474, 384]], '#e76f51');
  } else {
    poly(ctx, [[460, 220], [460, 384], [501, 384]], 'rgba(255, 255, 255, 0.14)');
  }
  line(ctx, 460, 220, 460, 384, '#b58a5e', 3);
  // Hull
  ctx.beginPath();
  ctx.moveTo(338, 396);
  ctx.lineTo(538, 396);
  ctx.quadraticCurveTo(526, 438, 478, 442);
  ctx.lineTo(382, 442);
  ctx.quadraticCurveTo(352, 436, 338, 396);
  ctx.closePath();
  ctx.fillStyle = '#d9694f';
  ctx.fill();
  poly(ctx, [[346, 402], [532, 402], [527, 414], [352, 414]], '#fff0d8');
  circle(ctx, 374, 422, 5);
  ctx.fillStyle = '#fff0d8';
  ctx.fill();
  circle(ctx, 396, 424, 5);
  ctx.fill();
  line(ctx, 452, 396, 452, 404, '#6e4a33', 5);
  poly(ctx, [[452, 212], [472, 220], [452, 228]], '#ffd166');
  // Reflection
  ctx.fillStyle = 'rgba(33, 70, 94, 0.35)';
  ctx.beginPath();
  ctx.ellipse(440, 460, 92, 12, 0, 0, Math.PI * 2);
  ctx.fill();

  // Buoy (difference: missing on the right)
  if (!d.has('buoy')) {
    ctx.beginPath();
    ctx.moveTo(480, 486);
    ctx.quadraticCurveTo(474, 472, 486, 470);
    ctx.quadraticCurveTo(498, 472, 492, 486);
    ctx.closePath();
    ctx.fillStyle = '#e2574c';
    ctx.fill();
    rr(ctx, 476, 478, 20, 8, 3);
    ctx.fillStyle = '#fff0d8';
    ctx.fill();
    line(ctx, 486, 470, 486, 448, '#7a5a45', 3);
    poly(ctx, [[486, 448], [502, 454], [486, 460]], '#ffd166');
    ellipse(ctx, 486, 490, 20, 4);
    ctx.fillStyle = 'rgba(215, 246, 250, 0.35)';
    ctx.fill();
  }

  // Foreground water shine
  const fg = createRandom(23);
  for (let i = 0; i < 10; i += 1) {
    const x = fg() * SCENE_W;
    const y = 476 + fg() * 34;
    const w = 18 + fg() * 36;
    line(ctx, x, y, x + w, y, `rgba(210, 244, 250, ${0.18 + fg() * 0.16})`, 2);
  }
}

// ---------------------------------------------------------------------------
// Scene 3: Observatory Night
// ---------------------------------------------------------------------------

function drawObservatory(ctx, d) {
  // Night sky
  const sky = ctx.createLinearGradient(0, 0, 0, 410);
  sky.addColorStop(0, '#070c24');
  sky.addColorStop(0.55, '#15245a');
  sky.addColorStop(1, '#463b72');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, SCENE_W, 430);

  // Stars
  const rng = createRandom(77);
  for (let i = 0; i < 130; i += 1) {
    const x = rng() * SCENE_W;
    const y = rng() * 350;
    const r = 0.7 + rng() * 1.5;
    const a = 0.35 + rng() * 0.55;
    circle(ctx, x, y, r);
    ctx.fillStyle = `rgba(232, 240, 255, ${a})`;
    ctx.fill();
  }
  // Milky way band
  ctx.save();
  ctx.translate(250, 170);
  ctx.rotate(-0.52);
  const band = ctx.createLinearGradient(0, -90, 0, 90);
  band.addColorStop(0, 'rgba(140, 160, 255, 0)');
  band.addColorStop(0.5, 'rgba(150, 170, 255, 0.14)');
  band.addColorStop(1, 'rgba(140, 160, 255, 0)');
  ellipse(ctx, 0, 0, 280, 78);
  ctx.fillStyle = band;
  ctx.fill();
  for (let i = 0; i < 60; i += 1) {
    const x = (rng() - 0.5) * 480;
    const y = (rng() - 0.5) * 86;
    circle(ctx, x, y, 0.6 + rng() * 1.1);
    ctx.fillStyle = 'rgba(230, 236, 255, 0.7)';
    ctx.fill();
  }
  ctx.restore();

  // Shooting star (difference: missing on the right)
  if (!d.has('shoot')) {
    const streak = ctx.createLinearGradient(70, 136, 156, 92);
    streak.addColorStop(0, 'rgba(255, 240, 190, 0)');
    streak.addColorStop(1, 'rgba(255, 240, 190, 0.9)');
    ctx.beginPath();
    ctx.moveTo(70, 136);
    ctx.lineTo(156, 92);
    ctx.strokeStyle = streak;
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';
    ctx.stroke();
    star(ctx, 158, 91, 8, 3.2, 4, 0.45, '#fff3c4');
    circle(ctx, 158, 91, 3);
    ctx.fillStyle = '#fff';
    ctx.fill();
    line(ctx, 138, 100, 138, 108, 'rgba(255, 240, 190, 0.5)', 1.5);
  }

  // Moon (difference: crescent on the left, full on the right)
  const moonX = 462;
  const moonY = 102;
  const halo = ctx.createRadialGradient(moonX, moonY, 30, moonX, moonY, 110);
  halo.addColorStop(0, 'rgba(255, 240, 196, 0.3)');
  halo.addColorStop(1, 'rgba(255, 240, 196, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(moonX - 112, moonY - 112, 224, 224);
  if (!d.has('moon')) {
    ctx.beginPath();
    ctx.arc(moonX, moonY, 46, 0, Math.PI * 2);
    ctx.arc(moonX + 20, moonY - 12, 42, 0, Math.PI * 2, true);
    ctx.fillStyle = '#fff0c8';
    ctx.fill('evenodd');
    star(ctx, moonX + 36, moonY - 26, 5, 2, 4, 0.4, '#fff3d6');
  } else {
    circle(ctx, moonX, moonY, 46);
    ctx.fillStyle = '#fff0c8';
    ctx.fill();
    [[-18, -12, 9], [10, 6, 12], [-8, 20, 6], [22, -20, 5]].forEach(([dx, dy, r]) => {
      circle(ctx, moonX + dx, moonY + dy, r);
      ctx.fillStyle = 'rgba(214, 190, 140, 0.45)';
      ctx.fill();
    });
  }

  // Layered mountains
  poly(ctx, [[0, 430], [0, 356], [62, 326], [120, 350], [182, 312], [250, 346], [318, 322], [382, 352], [448, 330], [520, 356], [580, 332], [580, 430]], '#1b2a55');
  poly(ctx, [[0, 430], [0, 386], [70, 358], [142, 384], [214, 356], [292, 388], [372, 366], [452, 392], [522, 372], [580, 392], [580, 430]], '#152145');
  // Snow caps
  poly(ctx, [[62, 326], [82, 336], [74, 342], [64, 338], [54, 344], [44, 337]], 'rgba(214, 226, 255, 0.65)');
  poly(ctx, [[182, 312], [200, 322], [192, 330], [182, 323], [170, 332], [162, 323]], 'rgba(214, 226, 255, 0.6)');

  // Pine forest on the ridge
  const ridge = [18, 252, 542, 566];
  ridge.forEach((x, i) => pine(ctx, x, 438, 84 + (i % 2) * 22, i < 2 ? '#101b3c' : '#0e1834'));
  pine(ctx, 332, 438, 66, '#111c3d');

  // Ground and hill for the observatory
  const ground = ctx.createLinearGradient(0, 424, 0, 518);
  ground.addColorStop(0, '#162447');
  ground.addColorStop(1, '#0a1226');
  ctx.fillStyle = ground;
  ctx.fillRect(0, 424, SCENE_W, 94);
  ctx.beginPath();
  ctx.moveTo(296, 452);
  ctx.quadraticCurveTo(380, 346, 462, 362);
  ctx.quadraticCurveTo(540, 376, 580, 446);
  ctx.lineTo(580, 470);
  ctx.lineTo(296, 470);
  ctx.closePath();
  ctx.fillStyle = '#1b2c56';
  ctx.fill();
  // Grass tufts
  for (let i = 0; i < 28; i += 1) {
    const x = rng() * SCENE_W;
    const y = 458 + rng() * 52;
    line(ctx, x, y, x - 3, y - 8, 'rgba(94, 128, 170, 0.45)', 1.6);
    line(ctx, x + 3, y, x + 6, y - 7, 'rgba(94, 128, 170, 0.35)', 1.6);
  }

  // Observatory building
  rr(ctx, 390, 338, 122, 84, 6);
  ctx.fillStyle = '#26375f';
  ctx.fill();
  ctx.fillStyle = '#1d2c50';
  ctx.fillRect(390, 396, 122, 26);
  rr(ctx, 438, 362, 26, 60, 12);
  ctx.fillStyle = '#0c1530';
  ctx.fill();
  rr(ctx, 444, 368, 14, 48, 7);
  ctx.fillStyle = '#ffd58a';
  ctx.fill();
  line(ctx, 451, 368, 451, 416, 'rgba(185, 120, 42, 0.6)', 2);
  // Dome (difference: silver on the left, copper on the right)
  ctx.beginPath();
  ctx.arc(451, 340, 64, Math.PI, 0);
  ctx.closePath();
  const domeColor = d.has('dome') ? '#d98c5f' : '#cbd8e6';
  const domeShade = d.has('dome') ? '#b56a42' : '#9eb1c4';
  const domeGrad = ctx.createLinearGradient(390, 280, 512, 340);
  domeGrad.addColorStop(0, domeColor);
  domeGrad.addColorStop(1, domeShade);
  ctx.fillStyle = domeGrad;
  ctx.fill();
  // Dome ribs
  ctx.beginPath();
  ctx.arc(451, 340, 64, Math.PI, 0);
  ctx.strokeStyle = 'rgba(15, 25, 55, 0.55)';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(451, 340, 40, 64, 0, Math.PI, 0);
  ctx.strokeStyle = 'rgba(15, 25, 55, 0.35)';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  line(ctx, 451, 276, 451, 340, 'rgba(15, 25, 55, 0.45)', 2.5);
  // Open slit
  rr(ctx, 442, 276, 18, 64, 5);
  ctx.fillStyle = '#0b1430';
  ctx.fill();
  // Telescope poking out
  ctx.save();
  ctx.translate(451, 306);
  ctx.rotate(-0.45);
  rr(ctx, 0, -8, 54, 16, 7);
  ctx.fillStyle = '#7f93b8';
  ctx.fill();
  rr(ctx, 46, -11, 12, 22, 4);
  ctx.fillStyle = '#ffd166';
  ctx.fill();
  ctx.restore();
  // Railing
  for (let x = 380; x <= 522; x += 16) {
    line(ctx, x, 388, x, 402, 'rgba(160, 182, 214, 0.55)', 2);
  }
  line(ctx, 378, 388, 524, 388, 'rgba(160, 182, 214, 0.55)', 2.5);
  line(ctx, 378, 402, 524, 402, 'rgba(160, 182, 214, 0.35)', 2);

  // String of lanterns (difference: one lantern missing on the right)
  ctx.beginPath();
  ctx.moveTo(-6, 205);
  ctx.quadraticCurveTo(180, 112, 366, 160);
  ctx.strokeStyle = '#9a7a56';
  ctx.lineWidth = 2;
  ctx.stroke();
  const lanterns = [
    [58, 179, '#ffb65c'],
    [138, 156, '#ff7a59'],
    [218, 145, '#ffd166'],
    [298, 149, '#ffb65c'],
  ];
  lanterns.forEach(([x, y, color], i) => {
    if (i === 2 && d.has('lantern')) return;
    line(ctx, x, y, x, y + 14, '#b08962', 1.5);
    const g = ctx.createRadialGradient(x, y + 26, 2, x, y + 26, 26);
    g.addColorStop(0, 'rgba(255, 200, 120, 0.35)');
    g.addColorStop(1, 'rgba(255, 200, 120, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - 28, y + 2, 56, 54);
    rr(ctx, x - 8, y + 14, 16, 22, 7);
    ctx.fillStyle = color;
    ctx.fill();
    rr(ctx, x - 5, y + 20, 10, 12, 5);
    ctx.fillStyle = 'rgba(255, 247, 210, 0.8)';
    ctx.fill();
    line(ctx, x, y + 12, x, y + 15, '#7a5a3a', 2);
  });

  // Tent on the left
  poly(ctx, [[56, 456], [138, 352], [222, 456]], '#d8923f');
  poly(ctx, [[138, 352], [222, 456], [172, 456]], '#b97731');
  poly(ctx, [[112, 456], [138, 386], [166, 456]], '#2a1f2e');
  poly(ctx, [[128, 456], [138, 410], [150, 456]], '#ffdf9e');
  line(ctx, 138, 352, 138, 338, '#a37a4a', 3);
  poly(ctx, [[138, 338], [158, 344], [138, 350]], '#ffd166');
  line(ctx, 56, 456, 40, 470, '#9a7a56', 2);
  line(ctx, 222, 456, 238, 470, '#9a7a56', 2);
  // Telescope on tripod beside the tent
  line(ctx, 240, 424, 224, 456, '#8b6a4a', 3);
  line(ctx, 240, 424, 256, 456, '#8b6a4a', 3);
  line(ctx, 240, 424, 240, 458, '#8b6a4a', 3);
  ctx.save();
  ctx.translate(240, 420);
  ctx.rotate(-0.6);
  rr(ctx, -6, -6, 40, 12, 5);
  ctx.fillStyle = '#b7c5da';
  ctx.fill();
  rr(ctx, 28, -8, 8, 16, 3);
  ctx.fillStyle = '#ffd166';
  ctx.fill();
  ctx.restore();

  // Campfire
  ellipse(ctx, 285, 486, 46, 10);
  ctx.fillStyle = 'rgba(255, 160, 70, 0.16)';
  ctx.fill();
  line(ctx, 262, 488, 308, 494, '#6b452c', 7);
  line(ctx, 308, 488, 262, 494, '#7d5336', 7);
  ctx.beginPath();
  ctx.moveTo(285, 438);
  ctx.quadraticCurveTo(304, 460, 300, 482);
  ctx.quadraticCurveTo(285, 494, 270, 482);
  ctx.quadraticCurveTo(266, 460, 285, 438);
  ctx.closePath();
  ctx.fillStyle = '#ff7a3d';
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(285, 456);
  ctx.quadraticCurveTo(296, 468, 294, 482);
  ctx.quadraticCurveTo(285, 489, 276, 482);
  ctx.quadraticCurveTo(274, 468, 285, 456);
  ctx.closePath();
  ctx.fillStyle = '#ffd166';
  ctx.fill();
  // Sparks
  [[270, 430], [296, 424], [286, 416], [304, 446]].forEach(([x, y], i) => {
    circle(ctx, x, y, 1.8 + (i % 2) * 0.8);
    ctx.fillStyle = 'rgba(255, 209, 102, 0.85)';
    ctx.fill();
  });
  // Smoke puffs (difference: second puff missing on the right)
  circle(ctx, 274, 424, 13);
  ctx.fillStyle = 'rgba(168, 180, 204, 0.2)';
  ctx.fill();
  if (!d.has('smoke')) {
    circle(ctx, 292, 402, 17);
    ctx.fillStyle = 'rgba(168, 180, 204, 0.16)';
    ctx.fill();
    circle(ctx, 300, 388, 10);
    ctx.fillStyle = 'rgba(168, 180, 204, 0.12)';
    ctx.fill();
  }

  // Fox resting at the right (difference: tail tip colour)
  ctx.beginPath();
  ctx.moveTo(478, 484);
  ctx.quadraticCurveTo(452, 496, 430, 482);
  ctx.strokeStyle = '#df7a3e';
  ctx.lineWidth = 14;
  ctx.lineCap = 'round';
  ctx.stroke();
  circle(ctx, 430, 482, 7.5);
  ctx.fillStyle = d.has('fox') ? '#df7a3e' : '#fff3df';
  ctx.fill();
  circle(ctx, 428, 480, 2.2);
  ctx.fillStyle = d.has('fox') ? '#c9642e' : '#ffe6b8';
  ctx.fill();
  ellipse(ctx, 505, 484, 33, 19);
  ctx.fillStyle = '#df7a3e';
  ctx.fill();
  ellipse(ctx, 500, 490, 22, 10);
  ctx.fillStyle = '#f6b06a';
  ctx.fill();
  // Fox head
  poly(ctx, [[540, 462], [543, 444], [553, 456]], '#df7a3e');
  poly(ctx, [[553, 456], [564, 446], [562, 466]], '#df7a3e');
  poly(ctx, [[543, 458], [545, 449], [550, 457]], '#f9d7bd');
  poly(ctx, [[556, 458], [561, 452], [560, 463]], '#f9d7bd');
  circle(ctx, 549, 470, 15);
  ctx.fillStyle = '#df7a3e';
  ctx.fill();
  poly(ctx, [[549, 470], [538, 478], [549, 484]], '#f9d7bd');
  circle(ctx, 530, 477, 4.5);
  ctx.fillStyle = '#2a1a1a';
  ctx.fill();
  circle(ctx, 553, 467, 2.3);
  ctx.fillStyle = '#2a1a1a';
  ctx.fill();
  circle(ctx, 562, 472, 2);
  ctx.fill();
  line(ctx, 430, 482, 430, 482, '#fff', 1);
}

// ---------------------------------------------------------------------------
// Scene table
// ---------------------------------------------------------------------------

export const SCENES = [
  {
    id: 'sunroom',
    name: 'Sunroom',
    title: 'Sunroom Serenade',
    subtitle: 'A slow morning, a warm cup, and one very sleepy cat.',
    accent: '#f0a65a',
    diffs: [
      { id: 'bird', x: 250, y: 140, r: 34, label: 'A little bird in the window' },
      { id: 'pot', x: 538, y: 108, r: 32, label: 'The hanging pot is teal' },
      { id: 'frame', x: 468, y: 136, r: 36, label: 'The sail changed colour' },
      { id: 'cat', x: 232, y: 466, r: 32, label: 'The cat lost its bell' },
      { id: 'lemon', x: 490, y: 317, r: 30, label: 'A lemon slice on the pitcher' },
      { id: 'rug', x: 360, y: 476, r: 34, label: 'The rug medallion changed colour' },
    ],
    draw: drawSunroom,
  },
  {
    id: 'harbor',
    name: 'Harbor',
    title: 'Harbor Morning',
    subtitle: 'Salt air, a striped sail, and a crab on the pier.',
    accent: '#5bb8d4',
    diffs: [
      { id: 'cloud', x: 335, y: 64, r: 40, label: 'A small cloud went missing' },
      { id: 'gull', x: 500, y: 170, r: 36, label: 'One more gull in the sky' },
      { id: 'lighthouse', x: 160, y: 178, r: 38, label: 'The lighthouse roof changed colour' },
      { id: 'sail', x: 494, y: 318, r: 56, label: 'The sail lost its stripes' },
      { id: 'buoy', x: 486, y: 482, r: 34, label: 'The buoy is missing' },
      { id: 'crab', x: 255, y: 432, r: 34, label: 'The crab left the pier' },
    ],
    draw: drawHarbor,
  },
  {
    id: 'observatory',
    name: 'Observatory',
    title: 'Observatory Night',
    subtitle: 'A quiet hillside, a warm campfire, and a sky full of stories.',
    accent: '#8f9df0',
    diffs: [
      { id: 'shoot', x: 118, y: 112, r: 38, label: 'The shooting star vanished' },
      { id: 'moon', x: 462, y: 102, r: 54, label: 'The moon is full tonight' },
      { id: 'lantern', x: 218, y: 170, r: 32, label: 'A lantern is missing from the string' },
      { id: 'dome', x: 451, y: 316, r: 56, label: 'The observatory dome changed colour' },
      { id: 'smoke', x: 292, y: 404, r: 34, label: 'A campfire smoke puff is missing' },
      { id: 'fox', x: 430, y: 484, r: 32, label: 'The fox lost its white tail tip' },
    ],
    draw: drawObservatory,
  },
];

export function makeSceneCanvas(scene, changed) {
  const canvas = document.createElement('canvas');
  canvas.width = SCENE_W;
  canvas.height = SCENE_H;
  const ctx = canvas.getContext('2d');
  const changedSet = new Set(changed);
  scene.draw(ctx, changedSet);
  return canvas;
}
