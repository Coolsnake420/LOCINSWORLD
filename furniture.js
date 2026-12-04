// Desktop furniture: little things you can drop onto your screen for Locin.
// Each piece is drawn with code in the same style as him. (x, y) is the
// middle of where it touches the ground (or a window's top); up is negative.
// Each piece also says where Locin can rest on it ("perches").

const F = {
  line: 'rgba(40,26,18,0.88)',
  wood: '#8a5a3b', woodLight: '#b07a52', woodDark: '#5e3b25',
  velvet: '#2d6669', velvetLight: '#4b8f90', velvetDark: '#1b4547',
  knit: '#efe3cc', knitShade: '#d8c6a6',
  red: '#a32d33', redLight: '#c9474c',
  brass: '#c9a14f', brassLight: '#ecd08b',
  shade: '#f2e2c2', shadeDark: '#d9c39a',
  terracotta: '#c26a43', terracottaDark: '#97492b',
  leaf: '#3f8a57', leafLight: '#6db07a', leafDark: '#2b6440',
  glow: '127,227,212',
};

function fRound(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath();
}
function fShape(ctx, fill, lw = 1.6) { ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = F.line; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.stroke(); }
function fGrad(ctx, x0, y0, x1, y1, stops) { const g = ctx.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, c]) => g.addColorStop(o, c)); return g; }
function fShadow(ctx, x, y, w) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, w);
  g.addColorStop(0, 'rgba(20,12,30,0.32)'); g.addColorStop(1, 'rgba(20,12,30,0)');
  ctx.save(); ctx.translate(x, y); ctx.scale(1, 0.16); ctx.translate(-x, -y);
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, w, 0, Math.PI * 2); ctx.fill(); ctx.restore();
}

// ---------------------------------------------------------------- velvet couch
// A low, deep teal velvet loveseat with a tufted back, rolled arms, a red
// pillow and a cream knit throw over one arm. 120 wide.
function drawCouch(ctx, x, y, t = 0) {
  fShadow(ctx, x, y + 1, 70);
  // legs
  for (const lx of [-50, -40, 40, 50]) { if (Math.abs(lx) === 40) continue; fRound(ctx, x + lx - 3, y - 7, 6, 7, 1.5); fShape(ctx, F.woodDark, 1.2); }
  // back
  fRound(ctx, x - 54, y - 52, 108, 34, 14);
  fShape(ctx, fGrad(ctx, 0, y - 52, 0, y - 18, [[0, F.velvetLight], [0.5, F.velvet], [1, F.velvetDark]]));
  // tufting buttons and their soft dimples
  for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) {
    const bx = x - 33 + c * 22 + (r ? 11 : 0), by = y - 42 + r * 9;
    if (bx > x + 42) continue;
    ctx.globalAlpha = 0.35; ctx.strokeStyle = F.velvetDark; ctx.lineWidth = 0.9;
    ctx.beginPath(); ctx.moveTo(bx - 5, by - 3); ctx.lineTo(bx, by); ctx.lineTo(bx + 5, by - 3); ctx.stroke();
    ctx.globalAlpha = 1; ctx.fillStyle = F.velvetDark; ctx.beginPath(); ctx.arc(bx, by, 1.4, 0, Math.PI * 2); ctx.fill();
  }
  // seat cushions
  for (const sx of [-1, 1]) {
    fRound(ctx, x + (sx < 0 ? -44 : 1), y - 27, 43, 15, 6);
    fShape(ctx, fGrad(ctx, 0, y - 27, 0, y - 12, [[0, F.velvetLight], [0.6, F.velvet], [1, F.velvetDark]]), 1.4);
    ctx.globalAlpha = 0.5; ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(x + (sx < 0 ? -38 : 7), y - 24); ctx.lineTo(x + (sx < 0 ? -8 : 37), y - 24); ctx.stroke(); ctx.globalAlpha = 1;
  }
  // base
  fRound(ctx, x - 52, y - 15, 104, 9, 3); fShape(ctx, F.velvetDark, 1.4);
  // rolled arms
  for (const sx of [-1, 1]) {
    fRound(ctx, x + sx * 52 - 9, y - 36, 18, 30, 8);
    fShape(ctx, fGrad(ctx, x + sx * 52 - 9, 0, x + sx * 52 + 9, 0, [[0, F.velvetDark], [0.45, F.velvetLight], [1, F.velvet]]));
    ctx.beginPath(); ctx.ellipse(x + sx * 52, y - 33, 8.5, 4.5, 0, 0, Math.PI * 2); fShape(ctx, F.velvetLight, 1.2);
    ctx.globalAlpha = 0.5; ctx.strokeStyle = F.velvetDark; ctx.lineWidth = 0.8;
    ctx.beginPath(); ctx.arc(x + sx * 52, y - 33, 2.5, 0, Math.PI * 2); ctx.stroke(); ctx.globalAlpha = 1;
  }
  // red pillow
  ctx.save(); ctx.translate(x - 32, y - 33); ctx.rotate(-0.25);
  ctx.beginPath(); ctx.moveTo(-10, -9); ctx.quadraticCurveTo(0, -6, 10, -9); ctx.quadraticCurveTo(7, 0, 10, 9); ctx.quadraticCurveTo(0, 6, -10, 9); ctx.quadraticCurveTo(-7, 0, -10, -9); ctx.closePath();
  fShape(ctx, fGrad(ctx, -10, -9, 10, 9, [[0, F.redLight], [1, F.red]]), 1.3);
  ctx.globalAlpha = 0.5; ctx.strokeStyle = '#6e1c22'; ctx.lineWidth = 0.7; ctx.beginPath(); ctx.moveTo(-6, 0); ctx.lineTo(6, 0); ctx.stroke(); ctx.globalAlpha = 1;
  ctx.restore();
  // cream knit throw over the right arm
  const sw = Math.sin(t * 1.1) * 0.6;
  ctx.beginPath();
  ctx.moveTo(x + 38, y - 40); ctx.quadraticCurveTo(x + 52, y - 46, x + 63, y - 38);
  ctx.lineTo(x + 64 + sw, y - 12); ctx.lineTo(x + 59 + sw, y - 9); ctx.lineTo(x + 55 + sw, y - 12); ctx.lineTo(x + 50, y - 10);
  ctx.quadraticCurveTo(x + 44, y - 24, x + 38, y - 40); ctx.closePath();
  fShape(ctx, fGrad(ctx, x + 38, 0, x + 64, 0, [[0, F.knitShade], [0.5, F.knit], [1, F.knitShade]]), 1.3);
  ctx.globalAlpha = 0.6; ctx.strokeStyle = F.knitShade; ctx.lineWidth = 0.8;
  for (let i = 0; i < 4; i++) { const yy = y - 34 + i * 6; ctx.beginPath(); ctx.moveTo(x + 46 + i, yy); ctx.lineTo(x + 62, yy + 1); ctx.stroke(); }
  ctx.globalAlpha = 1;
  for (let i = 0; i < 4; i++) { ctx.strokeStyle = F.knit; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(x + 51 + i * 4 + sw, y - 11); ctx.lineTo(x + 51 + i * 4 + sw * 1.4, y - 6); ctx.stroke(); }
}
const COUCH = { w: 120, h: 52, perches: [{ x1: -44, x2: 44, y: -27, kind: 'seat' }, { x1: -52, x2: 52, y: -52, kind: 'back' }] };

// ---------------------------------------------------------------- hammock
// A striped hammock slung between two wooden posts on a little stand. 140 wide.
function drawHammock(ctx, x, y, t = 0, sag = 0) {
  fShadow(ctx, x, y + 1, 78);
  const swing = Math.sin(t * 0.9) * 2;
  // stand
  fRound(ctx, x - 70, y - 6, 140, 6, 3); fShape(ctx, F.woodDark, 1.3);
  for (const sx of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(x + sx * 64 - 4, y - 5); ctx.lineTo(x + sx * 60 - 3, y - 72); ctx.lineTo(x + sx * 60 + 3, y - 72); ctx.lineTo(x + sx * 64 + 4, y - 5); ctx.closePath();
    fShape(ctx, fGrad(ctx, x + sx * 64 - 4, 0, x + sx * 64 + 4, 0, [[0, F.woodDark], [0.5, F.woodLight], [1, F.wood]]), 1.3);
    ctx.beginPath(); ctx.arc(x + sx * 60, y - 72, 3.4, 0, Math.PI * 2); fShape(ctx, F.wood, 1.2);
  }
  // ropes fanning out to the cloth
  const L0 = [x - 60, y - 68], R0 = [x + 60, y - 68];
  const cl = [x - 42 + swing * 0.3, y - 50], cr = [x + 42 + swing * 0.3, y - 50];
  ctx.strokeStyle = F.knitShade; ctx.lineWidth = 0.7;
  for (let i = 0; i < 5; i++) {
    const o = (i - 2) * 2.4;
    ctx.beginPath(); ctx.moveTo(L0[0], L0[1]); ctx.lineTo(cl[0], cl[1] + o); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(R0[0], R0[1]); ctx.lineTo(cr[0], cr[1] + o); ctx.stroke();
  }
  // cloth: a sagging curve with stripes
  const dip = 30 + sag * 8;
  const top = (u) => [lerpF(cl[0], cr[0], u), lerpF(cl[1], cr[1], u) - 6 + Math.sin(u * Math.PI) * (dip - 8) + swing * Math.sin(u * Math.PI)];
  const bot = (u) => [lerpF(cl[0], cr[0], u), lerpF(cl[1], cr[1], u) + 6 + Math.sin(u * Math.PI) * dip + swing * Math.sin(u * Math.PI)];
  ctx.beginPath();
  for (let i = 0; i <= 24; i++) { const p = top(i / 24); i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); }
  for (let i = 24; i >= 0; i--) { const p = bot(i / 24); ctx.lineTo(p[0], p[1]); }
  ctx.closePath();
  ctx.save(); ctx.clip();
  const cols = [F.knit, F.red, F.knit, '#2d6669', F.knit, F.red, F.knit];
  for (let i = 0; i < cols.length; i++) {
    ctx.fillStyle = cols[i];
    ctx.fillRect(x - 70, y - 90 + i * 9.5 + swing * 0.5, 140, 9.6);
  }
  ctx.fillStyle = 'rgba(40,20,10,0.18)'; ctx.fillRect(x - 70, y - 30, 140, 30);
  ctx.restore();
  ctx.beginPath();
  for (let i = 0; i <= 24; i++) { const p = top(i / 24); i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); }
  for (let i = 24; i >= 0; i--) { const p = bot(i / 24); ctx.lineTo(p[0], p[1]); }
  ctx.closePath(); ctx.strokeStyle = F.line; ctx.lineWidth = 1.5; ctx.stroke();
  // little fringe along the bottom edge
  ctx.strokeStyle = F.knit; ctx.lineWidth = 0.8;
  for (let i = 2; i < 23; i += 2) { const p = bot(i / 24); ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(p[0] + swing * 0.2, p[1] + 3.5); ctx.stroke(); }
  return { cl, cr, dip, swing };
}
function lerpF(a, b, t) { return a + (b - a) * t; }
const HAMMOCK = { w: 140, h: 75, perches: [{ x1: -36, x2: 36, y: -24, kind: 'sling' }] };

// ---------------------------------------------------------------- floor lamp
// A tall brass floor lamp with a cream pleated shade; glows warm at night.
function drawLamp(ctx, x, y, t = 0, lit = false) {
  if (lit) {
    const f = 1 + Math.sin(t * 2.3) * 0.02;
    const g = ctx.createRadialGradient(x, y - 78, 4, x, y - 70, 150 * f);
    g.addColorStop(0, 'rgba(255,214,150,0.5)'); g.addColorStop(0.35, 'rgba(255,190,120,0.22)'); g.addColorStop(1, 'rgba(255,170,100,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y - 70, 150 * f, 0, Math.PI * 2); ctx.fill();
  }
  fShadow(ctx, x, y + 1, 20);
  ctx.beginPath(); ctx.ellipse(x, y - 2, 13, 3.5, 0, 0, Math.PI * 2); fShape(ctx, fGrad(ctx, x - 13, 0, x + 13, 0, [[0, F.brass], [0.4, F.brassLight], [1, F.brass]]), 1.3);
  fRound(ctx, x - 1.8, y - 78, 3.6, 76, 1.5); fShape(ctx, fGrad(ctx, x - 2, 0, x + 2, 0, [[0, F.brass], [0.5, F.brassLight], [1, F.brass]]), 1.1);
  ctx.beginPath(); ctx.arc(x, y - 40, 2.6, 0, Math.PI * 2); fShape(ctx, F.brass, 1);
  // shade
  ctx.beginPath(); ctx.moveTo(x - 11, y - 100); ctx.lineTo(x + 11, y - 100); ctx.lineTo(x + 19, y - 76); ctx.lineTo(x - 19, y - 76); ctx.closePath();
  fShape(ctx, lit ? fGrad(ctx, 0, y - 100, 0, y - 76, [[0, '#fff3d8'], [1, '#ffd99a']]) : fGrad(ctx, x - 19, 0, x + 19, 0, [[0, F.shadeDark], [0.45, F.shade], [1, F.shadeDark]]), 1.5);
  ctx.globalAlpha = 0.35; ctx.strokeStyle = F.shadeDark; ctx.lineWidth = 0.7;
  for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(x + i * 3.1, y - 100); ctx.lineTo(x + i * 5.4, y - 76); ctx.stroke(); }
  ctx.globalAlpha = 1;
  ctx.strokeStyle = F.red; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(x - 19, y - 76.5); ctx.lineTo(x + 19, y - 76.5); ctx.stroke();
  // pull chain
  ctx.strokeStyle = F.brass; ctx.lineWidth = 0.6; ctx.beginPath(); ctx.moveTo(x + 6, y - 76); ctx.lineTo(x + 6 + Math.sin(t * 1.4) * 0.6, y - 66); ctx.stroke();
  ctx.fillStyle = F.brassLight; ctx.beginPath(); ctx.arc(x + 6 + Math.sin(t * 1.4) * 0.6, y - 65, 1.2, 0, Math.PI * 2); ctx.fill();
}
const LAMP = { w: 40, h: 100, perches: [] };

// ---------------------------------------------------------------- woven rug
// A round woven rug in his colours, seen at an angle.
function drawRug(ctx, x, y) {
  const rings = [[60, F.red], [53, F.knit], [44, '#2d6669'], [37, F.knit], [28, F.red], [20, F.knit], [11, '#c9a14f']];
  ctx.save(); ctx.translate(x, y - 6); ctx.scale(1, 0.24);
  ctx.fillStyle = 'rgba(20,12,30,0.25)'; ctx.beginPath(); ctx.arc(0, 14, 62, 0, Math.PI * 2); ctx.fill();
  rings.forEach(([r, c], i) => {
    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fillStyle = c; ctx.fill();
    if (!i) { ctx.strokeStyle = F.line; ctx.lineWidth = 6; ctx.stroke(); }
  });
  // little woven ticks
  ctx.strokeStyle = 'rgba(60,30,20,0.25)'; ctx.lineWidth = 3;
  for (let i = 0; i < 48; i++) { const a = (i / 48) * Math.PI * 2; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 46, Math.sin(a) * 46); ctx.lineTo(Math.cos(a) * 51, Math.sin(a) * 51); ctx.stroke(); }
  ctx.restore();
  // tassels at the sides
  for (const sx of [-1, 1]) for (let i = 0; i < 4; i++) {
    ctx.strokeStyle = F.knit; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x + sx * 60, y - 7 + i * 1.6); ctx.lineTo(x + sx * 65, y - 7 + i * 2.1); ctx.stroke();
  }
}
const RUG = { w: 130, h: 16, perches: [] };

// ---------------------------------------------------------------- potted plant
// A monstera in a terracotta pot; its leaves sway a little.
function drawPlant(ctx, x, y, t = 0) {
  fShadow(ctx, x, y + 1, 22);
  const leaves = [[-0.9, 34, 15], [-0.35, 44, 16], [0.25, 46, 17], [0.85, 36, 15], [-1.35, 24, 12], [1.3, 26, 12]];
  for (const [a0, len, w] of leaves) {
    const a = a0 + Math.sin(t * 0.8 + a0 * 3) * 0.04;
    const bx = x, by = y - 26;
    const tip = [bx + Math.sin(a) * len, by - Math.cos(a) * len];
    ctx.strokeStyle = F.leafDark; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(bx, by); ctx.quadraticCurveTo(bx + Math.sin(a) * len * 0.3, by - len * 0.6, tip[0], tip[1]); ctx.stroke();
    ctx.save(); ctx.translate(tip[0], tip[1]); ctx.rotate(a);
    ctx.beginPath(); ctx.moveTo(0, 6); ctx.bezierCurveTo(-w, 2, -w * 0.8, -w * 1.1, 0, -w * 0.9); ctx.bezierCurveTo(w * 0.8, -w * 1.1, w, 2, 0, 6); ctx.closePath();
    fShape(ctx, fGrad(ctx, -w, 0, w, 0, [[0, F.leafDark], [0.5, F.leafLight], [1, F.leaf]]), 1.2);
    // monstera splits
    ctx.strokeStyle = 'rgba(30,60,40,0.7)'; ctx.lineWidth = 1;
    for (const sy of [-0.55, -0.15, 0.2]) for (const sx of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sx * w * 0.85, sy * w); ctx.lineTo(sx * w * 0.35, sy * w - 1); ctx.stroke(); }
    ctx.strokeStyle = F.leafDark; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(0, 5); ctx.lineTo(0, -w * 0.8); ctx.stroke();
    ctx.restore();
  }
  // pot
  ctx.beginPath(); ctx.moveTo(x - 14, y - 26); ctx.lineTo(x + 14, y - 26); ctx.lineTo(x + 11, y); ctx.lineTo(x - 11, y); ctx.closePath();
  fShape(ctx, fGrad(ctx, x - 14, 0, x + 14, 0, [[0, F.terracottaDark], [0.4, F.terracotta], [1, F.terracottaDark]]));
  fRound(ctx, x - 16, y - 30, 32, 7, 2.5); fShape(ctx, fGrad(ctx, 0, y - 30, 0, y - 23, [[0, '#d98760'], [1, F.terracotta]]), 1.3);
}
const PLANT = { w: 50, h: 80, perches: [] };

// ---------------------------------------------------------------- tiny house
// A little A-frame cabin: round door, glowing round window, a chimney with
// smoke, a doormat and a sign. Later it can open up into rooms.
function drawHouse(ctx, x, y, t = 0, lit = true) {
  fShadow(ctx, x, y + 1, 70);
  // body
  ctx.beginPath(); ctx.moveTo(x - 48, y); ctx.lineTo(x - 48, y - 44); ctx.lineTo(x, y - 92); ctx.lineTo(x + 48, y - 44); ctx.lineTo(x + 48, y); ctx.closePath();
  fShape(ctx, fGrad(ctx, x - 48, 0, x + 48, 0, [[0, '#b98a5c'], [0.5, '#d9ab78'], [1, '#a77a4e']]));
  // planks
  ctx.save(); ctx.clip();
  ctx.strokeStyle = 'rgba(90,55,30,0.35)'; ctx.lineWidth = 0.8;
  for (let i = 1; i < 12; i++) { const yy = y - i * 7.5; ctx.beginPath(); ctx.moveTo(x - 50, yy); ctx.lineTo(x + 50, yy); ctx.stroke(); }
  ctx.restore();
  // chimney + smoke
  fRound(ctx, x + 18, y - 86, 10, 22, 1.5); fShape(ctx, F.red, 1.3);
  fRound(ctx, x + 16, y - 88, 14, 4, 1.5); fShape(ctx, '#7c2328', 1.2);
  for (let i = 0; i < 4; i++) {
    const k = (t * 0.25 + i / 4) % 1;
    ctx.globalAlpha = 0.45 * (1 - k); ctx.fillStyle = '#e9e4ee';
    ctx.beginPath(); ctx.arc(x + 23 + Math.sin(k * 6 + i) * 4 + k * 10, y - 92 - k * 34, 3 + k * 6, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  // roof (dark patent black, like his hoodie) overhanging the A
  ctx.beginPath(); ctx.moveTo(x - 58, y - 38); ctx.lineTo(x, y - 98); ctx.lineTo(x + 58, y - 38); ctx.lineTo(x + 50, y - 36); ctx.lineTo(x, y - 88); ctx.lineTo(x - 50, y - 36); ctx.closePath();
  fShape(ctx, fGrad(ctx, 0, y - 98, 0, y - 36, [[0, '#4a4c63'], [0.4, '#131218'], [1, '#08080b']]));
  ctx.globalAlpha = 0.8; ctx.strokeStyle = 'rgba(225,230,255,0.85)'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(x - 46, y - 44); ctx.lineTo(x - 4, y - 92); ctx.stroke(); ctx.globalAlpha = 1;
  ctx.strokeStyle = F.red; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(x - 50, y - 36.5); ctx.lineTo(x, y - 87.5); ctx.lineTo(x + 50, y - 36.5); ctx.stroke();
  // round window with warm light
  ctx.beginPath(); ctx.arc(x, y - 58, 9, 0, Math.PI * 2);
  fShape(ctx, lit ? fGrad(ctx, 0, y - 67, 0, y - 49, [[0, '#ffe7b0'], [1, '#ffb867']]) : '#3a3448', 1.5);
  ctx.strokeStyle = F.woodDark; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(x - 9, y - 58); ctx.lineTo(x + 9, y - 58); ctx.moveTo(x, y - 67); ctx.lineTo(x, y - 49); ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y - 58, 10.5, 0, Math.PI * 2); ctx.strokeStyle = F.wood; ctx.lineWidth = 2.4; ctx.stroke();
  if (lit) { const g = ctx.createRadialGradient(x, y - 58, 4, x, y - 58, 40); g.addColorStop(0, 'rgba(255,200,120,0.3)'); g.addColorStop(1, 'rgba(255,200,120,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y - 58, 40, 0, Math.PI * 2); ctx.fill(); }
  // round-topped door, just Locin-sized
  ctx.beginPath(); ctx.moveTo(x - 13, y); ctx.lineTo(x - 13, y - 24); ctx.arc(x, y - 24, 13, Math.PI, 0); ctx.lineTo(x + 13, y); ctx.closePath();
  fShape(ctx, fGrad(ctx, x - 13, 0, x + 13, 0, [[0, '#1b4547'], [0.5, '#2d6669'], [1, '#1b4547']]));
  ctx.strokeStyle = 'rgba(10,30,30,0.5)'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(x, y - 36); ctx.lineTo(x, y); ctx.stroke();
  ctx.fillStyle = F.brassLight; ctx.beginPath(); ctx.arc(x + 7, y - 15, 1.5, 0, Math.PI * 2); ctx.fill();
  // doormat
  fRound(ctx, x - 16, y - 2.5, 32, 4, 1.5); fShape(ctx, F.red, 1);
  // sign with his glowing mark
  fRound(ctx, x + 22, y - 30, 20, 13, 2); fShape(ctx, F.woodLight, 1.2);
  ctx.strokeStyle = F.woodDark; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(x + 32, y - 17); ctx.lineTo(x + 32, y); ctx.stroke();
  ctx.fillStyle = `rgb(${F.glow})`; ctx.beginPath(); ctx.arc(x + 32, y - 23.5, 3, 0.15 * Math.PI, 1.15 * Math.PI); ctx.arc(x + 33.2, y - 24.2, 2.3, 1.15 * Math.PI, 0.15 * Math.PI, true); ctx.fill();
}
const HOUSE = { w: 116, h: 98, perches: [{ x1: -12, x2: 12, y: 0, kind: 'door' }] };

const FURNITURE = {
  couch: { name: 'Velvet couch', draw: drawCouch, ...COUCH },
  hammock: { name: 'Striped hammock', draw: drawHammock, ...HAMMOCK },
  lamp: { name: 'Floor lamp', draw: drawLamp, ...LAMP },
  rug: { name: 'Woven rug', draw: drawRug, ...RUG },
  plant: { name: 'Monstera', draw: drawPlant, ...PLANT },
  house: { name: 'Tiny house', draw: drawHouse, ...HOUSE },
};

// ---------------------------------------------------------------- house styles
// The tiny house can take different forms. Each has its door at the middle of its base.

// little helpers for plants
function fBush(ctx, cx, cy, r, tones, flowers, seed = 1) {
  const [dark, mid, light] = tones;
  const blobs = [];
  for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI * 2 + seed, rr = r * (0.45 + 0.25 * ((i * 37 + seed * 11) % 7) / 7); blobs.push([cx + Math.cos(a) * r * 0.55, cy + Math.sin(a) * r * 0.35 - r * 0.15, rr]); }
  blobs.push([cx, cy - r * 0.35, r * 0.6]);
  ctx.fillStyle = dark; for (const [bx, by, br] of blobs) { ctx.beginPath(); ctx.arc(bx, by + 1.2, br, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = mid; for (const [bx, by, br] of blobs) { ctx.beginPath(); ctx.arc(bx, by, br * 0.92, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = light; for (const [bx, by, br] of blobs) { ctx.beginPath(); ctx.arc(bx - br * 0.25, by - br * 0.3, br * 0.45, 0, Math.PI * 2); ctx.fill(); }
  if (flowers) for (let i = 0; i < 9; i++) { const a = i * 2.39 + seed, d = r * 0.7 * Math.sqrt((i + 1) / 9); ctx.fillStyle = flowers[i % flowers.length]; ctx.beginPath(); ctx.arc(cx + Math.cos(a) * d, cy - r * 0.25 + Math.sin(a) * d * 0.6, 1.3, 0, Math.PI * 2); ctx.fill(); }
}
function fGrass(ctx, x, y, h, c) { ctx.strokeStyle = c; ctx.lineWidth = 0.9; ctx.lineCap = 'round'; for (const k of [-2, -0.7, 0.6, 1.8]) { ctx.beginPath(); ctx.moveTo(x + k * 0.6, y); ctx.quadraticCurveTo(x + k, y - h * 0.6, x + k * 1.8, y - h); ctx.stroke(); } }
function fStones(ctx, x, y, n, seed = 1, scale = 1) {
  for (let i = 0; i < n; i++) { const sx = x + ((i * 53 + seed * 17) % 40) - 20, sy = y - ((i * 29 + seed) % 6); const w = (3 + (i * 7) % 4) * scale, h = (2 + (i * 5) % 3) * scale;
    ctx.beginPath(); ctx.ellipse(sx, sy, w, h, ((i * 13) % 6) / 6, 0, Math.PI * 2); ctx.fillStyle = ['#b9ad98', '#a39785', '#c9bea9'][i % 3]; ctx.fill(); ctx.strokeStyle = 'rgba(60,45,35,0.6)'; ctx.lineWidth = 0.7; ctx.stroke(); }
}

// THE RUIN: one tall surviving stone gable on the left, a low broken stub on
// the right, and a crisp glass box slid in between them, cantilevering out
// past the old walls. Old and new, side by side.
function drawRuin(ctx, x, y, t = 0, lit = true) {
  fShadow(ctx, x + 6, y + 1, 96);
  const P = (pts) => { ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(x + p[0], y + p[1]) : ctx.moveTo(x + p[0], y + p[1]))); ctx.closePath(); };
  const stoneFill = (x0, y0, x1, y1) => fGrad(ctx, x + x0, y + y0, x + x1, y + y1, [[0, '#d2c7b2'], [0.6, '#bdb19b'], [1, '#a2967f']]);
  const courses = (x0, x1, top, bottom = 0, seed = 0) => {
    ctx.strokeStyle = 'rgba(85,70,55,0.45)'; ctx.lineWidth = 0.7;
    for (let yy = bottom - 6, row = 0; yy > top; yy -= 7, row++) {
      ctx.beginPath(); ctx.moveTo(x + x0, y + yy); ctx.lineTo(x + x1, y + yy); ctx.stroke();
      for (let xx = x0 + ((row + seed) % 2 ? 3 : 7) + ((row * 5) % 3); xx < x1; xx += 8 + ((row * 3 + xx) % 4)) { ctx.beginPath(); ctx.moveTo(x + xx, y + yy); ctx.lineTo(x + xx, y + yy - 7); ctx.stroke(); }
    }
  };
  // olive tree behind the right side
  ctx.strokeStyle = '#5b4a38'; ctx.lineWidth = 3.2; ctx.beginPath(); ctx.moveTo(x + 74, y); ctx.bezierCurveTo(x + 66, y - 22, x + 82, y - 34, x + 74, y - 58); ctx.stroke();
  ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x + 73, y - 30); ctx.quadraticCurveTo(x + 86, y - 40, x + 92, y - 50); ctx.stroke();
  if (typeof fCrown === 'function') fCrown(ctx, x + 77, y - 64, 24, 18, ['#3e4a2c', '#5d6e44', '#7d8f5e', '#a2b47f', '#d2dcb6'], 4, { leaf: 'olive', wood: '#5b4a38', n: 18, leaves: 70 });
  else for (const [ox, oy, r, c] of [[74, -66, 14, '#6f8152'], [88, -56, 11, '#7d8f5e'], [62, -58, 10, '#7d8f5e'], [92, -66, 8, '#8a9c6a'], [78, -76, 9, '#8a9c6a']]) { ctx.beginPath(); ctx.arc(x + ox, y + oy, r, 0, Math.PI * 2); ctx.fillStyle = c; ctx.fill(); }

  // the left gable: tall, ragged, one arched window (now holding a pane of new glass)
  P([[-84, 0], [-84, -86], [-74, -100], [-66, -96], [-58, -110], [-50, -102], [-46, -88], [-40, -80], [-38, -60], [-34, -52], [-34, 0]]);
  ctx.fillStyle = stoneFill(-84, -110, -34, 0); ctx.fill(); ctx.strokeStyle = F.line; ctx.lineWidth = 1.4; ctx.stroke();
  ctx.save(); P([[-84, 0], [-84, -86], [-74, -100], [-66, -96], [-58, -110], [-50, -102], [-46, -88], [-40, -80], [-38, -60], [-34, -52], [-34, 0]]); ctx.clip();
  courses(-84, -34, -110, 0, 1);
  ctx.fillStyle = 'rgba(60,45,30,0.18)'; ctx.fillRect(x - 40, y - 110, 6, 110);          // shade where it meets the glass
  ctx.restore();
  // arched window with crisp new glass set in
  ctx.beginPath(); ctx.moveTo(x - 70, y - 40); ctx.lineTo(x - 70, y - 66); ctx.arc(x - 61, y - 66, 9, Math.PI, 0); ctx.lineTo(x - 52, y - 40); ctx.closePath();
  ctx.fillStyle = lit ? 'rgba(255,205,130,0.95)' : fGrad(ctx, 0, y - 75, 0, y - 40, [[0, '#9ec3d6'], [1, '#5e7a8a']]); ctx.fill();
  ctx.strokeStyle = '#1d1d22'; ctx.lineWidth = 1.6; ctx.stroke(); ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(x - 61, y - 75); ctx.lineTo(x - 61, y - 40); ctx.stroke();
  // big old voussoir stones round the arch
  for (let k = 0; k <= 6; k++) { const a = Math.PI + (k / 6) * Math.PI; ctx.strokeStyle = 'rgba(85,70,55,0.6)'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(x - 61 + Math.cos(a) * 9, y - 66 + Math.sin(a) * 9); ctx.lineTo(x - 61 + Math.cos(a) * 14, y - 66 + Math.sin(a) * 14); ctx.stroke(); }
  // a rotten timber beam still sticking out of the old wall
  ctx.save(); ctx.translate(x - 84, y - 78); ctx.rotate(-0.08); fRound(ctx, -12, -3, 14, 5, 1); fShape(ctx, '#6b4b33', 1); ctx.restore();
  // ivy climbing the gable
  ctx.strokeStyle = '#4e6b39'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(x - 80, y); ctx.bezierCurveTo(x - 86, y - 30, x - 70, y - 50, x - 78, y - 84); ctx.stroke();
  for (let i = 0; i < 16; i++) { const k = i / 15, ix = x - 80 + Math.sin(k * 7) * 5, iy = y - k * 84; ctx.fillStyle = i % 3 ? '#5f8a45' : '#7aa45a'; ctx.beginPath(); ctx.ellipse(ix + (i % 2 ? 3 : -3), iy, 3, 2, i % 2 ? 0.6 : -0.6, 0, Math.PI * 2); ctx.fill(); }

  // THE GLASS BOX: sharp, flat-roofed, black steel frame, sliding out past the ruin to the right
  const gx0 = -38, gx1 = 66, gy0 = -64;
  ctx.fillStyle = 'rgba(20,20,26,0.25)'; ctx.fillRect(x + gx0 + 4, y + gy0 + 4, gx1 - gx0, -gy0 - 4);     // its crisp shadow
  ctx.beginPath(); ctx.rect(x + gx0, y + gy0, gx1 - gx0, -gy0);
  const glass = lit ? fGrad(ctx, 0, y + gy0, 0, y, [[0, '#ffe2a6'], [1, '#f09a4a']]) : fGrad(ctx, x + gx0, y + gy0, x + gx1, y, [[0, '#b9d8e8'], [0.5, '#7fa3b8'], [1, '#4f6b7c']]);
  ctx.fillStyle = glass; ctx.fill();
  // what you can see inside: a floor slab, a lamp, a plant, a chair
  ctx.fillStyle = lit ? 'rgba(90,45,20,0.35)' : 'rgba(30,40,50,0.35)';
  ctx.fillRect(x + gx0, y - 30, gx1 - gx0, 2.5);
  ctx.beginPath(); ctx.ellipse(x + 40, y - 5, 9, 5, 0, Math.PI, 0); ctx.fill(); ctx.fillRect(x + 31, y - 5, 18, 5);
  ctx.fillRect(x - 20, y - 54, 1.4, 20); ctx.beginPath(); ctx.moveTo(x - 25, y - 54); ctx.lineTo(x - 15, y - 54); ctx.lineTo(x - 18, y - 60); ctx.lineTo(x - 22, y - 60); ctx.closePath(); ctx.fill();
  for (const a of [-0.6, 0, 0.6]) { ctx.save(); ctx.translate(x + 54, y - 34); ctx.rotate(a); ctx.beginPath(); ctx.ellipse(0, -7, 2.4, 6, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
  if (!lit) { ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(x + 6, y - 6); ctx.lineTo(x + 22, y - 58); ctx.moveTo(x + 14, y - 6); ctx.lineTo(x + 28, y - 50); ctx.stroke(); }
  // black steel mullions + roof slab + floor slab
  ctx.strokeStyle = '#141418'; ctx.lineWidth = 1.6; ctx.strokeRect(x + gx0, y + gy0, gx1 - gx0, -gy0);
  ctx.lineWidth = 1; ctx.beginPath(); for (const mx of [-4, 30]) { ctx.moveTo(x + mx, y + gy0); ctx.lineTo(x + mx, y); } ctx.moveTo(x + gx0, y - 32); ctx.lineTo(x + gx1, y - 32); ctx.stroke();
  fRound(ctx, x + gx0 - 4, y + gy0 - 5, gx1 - gx0 + 10, 5, 0.5); fShape(ctx, '#202026', 1.2);
  ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(x + gx0 - 3, y + gy0 - 4.5, gx1 - gx0 + 8, 1);
  // the right stub: low, broken, rubble at its foot, the glass box passing in front of it
  P([[66, 0], [66, -22], [72, -30], [78, -26], [84, -36], [90, -28], [94, -18], [96, 0]]);
  ctx.fillStyle = stoneFill(66, -36, 96, 0); ctx.fill(); ctx.strokeStyle = F.line; ctx.lineWidth = 1.3; ctx.stroke();
  ctx.save(); P([[66, 0], [66, -22], [72, -30], [78, -26], [84, -36], [90, -28], [94, -18], [96, 0]]); ctx.clip(); courses(66, 96, -36, 0, 0); ctx.restore();
  fStones(ctx, x + 96, y, 6, 3); fStones(ctx, x - 92, y, 4, 7, 0.9);
  // a corten-steel entry frame cut into the glass: Locin's door, right in the middle
  ctx.fillStyle = '#7a3d1d'; ctx.fillRect(x - 13, y - 30, 26, 30); ctx.strokeStyle = '#3a1d10'; ctx.lineWidth = 1; ctx.strokeRect(x - 13, y - 30, 26, 30);
  ctx.fillStyle = lit ? 'rgba(255,220,160,0.8)' : 'rgba(120,150,165,0.75)'; ctx.fillRect(x - 9, y - 26, 18, 26);
  ctx.strokeStyle = '#141418'; ctx.lineWidth = 0.8; ctx.strokeRect(x - 9, y - 26, 18, 26); ctx.fillStyle = '#c9a14f'; ctx.fillRect(x + 4, y - 14, 1.4, 5);
  // grass and a few poppies poking up between the stones
  for (const gx of [-30, -24, 60, 100, -90]) fGrass(ctx, x + gx, y, 6, '#6f8f4e');
  for (const [px, py] of [[-28, -6], [62, -5], [101, -7]]) { ctx.fillStyle = '#d9573d'; ctx.beginPath(); ctx.arc(x + px, y + py, 1.6, 0, Math.PI * 2); ctx.fill(); }
}

// THE BURROW: a cosy home tucked into a lush hill: bushes and wildflowers
// heaped on top, a birch on the high side, ivy over the concrete front,
// mushrooms and a lantern by the door.
function drawBurrow(ctx, x, y, t = 0, lit = true) {
  fShadow(ctx, x, y + 1, 100);
  // the hill: higher and greener on the left, sloping away to the right
  ctx.beginPath(); ctx.moveTo(x - 96, y); ctx.bezierCurveTo(x - 92, y - 62, x - 50, y - 86, x - 6, y - 80); ctx.bezierCurveTo(x + 40, y - 74, x + 78, y - 46, x + 98, y); ctx.closePath();
  fShape(ctx, fGrad(ctx, x - 90, y - 86, x + 60, y, [[0, '#9ccc63'], [0.5, '#6aa547'], [1, '#4a7d36']]), 1.5);
  // real grass on the hill: blades all over it, mown stripes of light and dark, and tufts breaking the skyline
  { const hill = () => { ctx.beginPath(); ctx.moveTo(x - 96, y); ctx.bezierCurveTo(x - 92, y - 62, x - 50, y - 86, x - 6, y - 80); ctx.bezierCurveTo(x + 40, y - 74, x + 78, y - 46, x + 98, y); ctx.closePath(); };
    let sd = 7; const rr = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
    ctx.save(); hill(); ctx.clip(); ctx.lineCap = 'round';
    for (let i = 0; i < 5; i++) { ctx.fillStyle = i % 2 ? 'rgba(255,255,200,.07)' : 'rgba(20,50,10,.08)'; ctx.beginPath(); ctx.ellipse(x - 20 + i * 8, y + 10, 150 - i * 26, 96 - i * 17, 0, 0, 7); ctx.fill(); }
    for (let i = 0; i < 520; i++) { const gx = x - 96 + rr() * 194, gy = y - 86 + rr() * 88, l = 2.4 + rr() * 3.2, lean = (rr() - .5) * 2.4, dk = (gy - (y - 86)) / 88;
      ctx.strokeStyle = rr() < .5 ? `rgba(${Math.round(40 + 60 * (1 - dk))},${Math.round(100 + 70 * (1 - dk))},${Math.round(30 + 30 * (1 - dk))},.85)` : (rr() < .5 ? 'rgba(200,235,130,.7)' : 'rgba(30,70,25,.7)');
      ctx.lineWidth = .7; ctx.beginPath(); ctx.moveTo(gx, gy); ctx.quadraticCurveTo(gx + lean * .4, gy - l * .6, gx + lean, gy - l); ctx.stroke(); }
    ctx.restore();
    // tufts along the top edge, sticking up past the outline
    for (let u = 0.04; u < 0.97; u += 0.028 + rr() * 0.02) { const p0 = u < .5 ? u * 2 : (u - .5) * 2;
      const B = (a, b, c, d, t) => (1 - t) ** 3 * a + 3 * (1 - t) ** 2 * t * b + 3 * (1 - t) * t * t * c + t ** 3 * d;
      const px = u < .5 ? B(x - 96, x - 92, x - 50, x - 6, p0) : B(x - 6, x + 40, x + 78, x + 98, p0), py = u < .5 ? B(y, y - 62, y - 86, y - 80, p0) : B(y - 80, y - 74, y - 46, y, p0);
      for (let k = 0; k < 4; k++) { const lean = (rr() - .5) * 3, l = 3 + rr() * 3.5; ctx.strokeStyle = k % 2 ? '#4a7d36' : '#8fc25a'; ctx.lineWidth = .9; ctx.beginPath(); ctx.moveTo(px + k - 1.5, py + 1.5); ctx.quadraticCurveTo(px + k - 1.5 + lean * .3, py - l * .6, px + k - 1.5 + lean, py - l); ctx.stroke(); } }
  }
  // darker soil band showing at the right foot
  ctx.beginPath(); ctx.moveTo(x + 60, y); ctx.quadraticCurveTo(x + 80, y - 14, x + 98, y); ctx.closePath(); ctx.fillStyle = '#6b4a33'; ctx.fill();
  // birch tree on the high left shoulder
  ctx.fillStyle = '#efece4'; ctx.strokeStyle = F.line; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x - 66, y - 70); ctx.lineTo(x - 63, y - 118); ctx.lineTo(x - 60, y - 118); ctx.lineTo(x - 60, y - 72); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#2a2a2a'; for (const [by, w, o] of [[-76, 2, 0], [-80, 3, 0], [-86, 1.6, 1.2], [-92, 3, 0], [-97, 2, .6], [-104, 3, 0], [-110, 1.4, 1.4]]) ctx.fillRect(x - 64 + o, y + by, w, 1.1);
  ctx.strokeStyle = '#2a2a2a'; ctx.lineWidth = .6; ctx.beginPath(); ctx.moveTo(x - 62, y - 100); ctx.lineTo(x - 54, y - 110); ctx.moveTo(x - 63, y - 90); ctx.lineTo(x - 70, y - 100); ctx.stroke();
  if (typeof fCrown === 'function') fCrown(ctx, x - 61, y - 124, 17, 16, ['#3f6a26', '#5f9338', '#80b24c', '#a8d468', '#e4f5a6'], 9, { leaf: 'birch', wood: '#efece4', n: 15, leaves: 80 });
  else for (const [ox, oy, r, c] of [[-62, -122, 12, '#7fae4c'], [-50, -116, 9, '#8fbf5a'], [-74, -114, 9, '#6f9e42'], [-60, -132, 8, '#9ccc63']]) { ctx.beginPath(); ctx.arc(x + ox, y + oy, r, 0, Math.PI * 2); ctx.fillStyle = c; ctx.fill(); }
  // bushes, shrubs and flowers heaped on top (lusher on the left)
  fBush(ctx, x - 78, y - 50, 15, ['#3f6e2e', '#5a9140', '#7fb85a'], ['#ffffff', '#f0a6c0'], 1);
  fBush(ctx, x - 40, y - 78, 13, ['#466f2f', '#62994a', '#8cc463'], ['#f2c14e', '#ffffff'], 2);
  fBush(ctx, x - 14, y - 84, 10, ['#3f6e2e', '#5a9140', '#7fb85a'], null, 3);
  fBush(ctx, x + 22, y - 76, 11, ['#4a7a35', '#6aa547', '#9ccc63'], ['#c58ae0', '#ffffff'], 4);
  fBush(ctx, x + 58, y - 50, 9, ['#3f6e2e', '#5a9140', '#7fb85a'], ['#f2c14e'], 5);
  fBush(ctx, x - 90, y - 18, 11, ['#3a6229', '#548a3c', '#76ad54'], ['#f0a6c0', '#ffffff'], 6);
  for (const [gx, gy] of [[-60, -66], [-26, -84], [6, -82], [40, -66], [72, -36], [-86, -36], [84, -20]]) fGrass(ctx, x + gx, y + gy, 7, '#3f6e2e');
  // wildflowers on stalks
  for (const [fx, fy, c] of [[-4, -88, '#f2c14e'], [10, -84, '#ffffff'], [34, -74, '#f0a6c0'], [48, -64, '#f2c14e'], [-52, -78, '#c58ae0'], [80, -32, '#ffffff']]) {
    ctx.strokeStyle = '#3f6e2e'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(x + fx, y + fy + 6); ctx.lineTo(x + fx, y + fy); ctx.stroke();
    ctx.fillStyle = c; for (let k = 0; k < 5; k++) { const a = (k / 5) * Math.PI * 2; ctx.beginPath(); ctx.arc(x + fx + Math.cos(a) * 1.6, y + fy + Math.sin(a) * 1.6, 1.1, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = '#e9a23b'; ctx.beginPath(); ctx.arc(x + fx, y + fy, 0.8, 0, Math.PI * 2); ctx.fill();
  }
  // concrete front cut into the hill
  ctx.beginPath(); ctx.moveTo(x - 54, y); ctx.lineTo(x - 54, y - 40); ctx.quadraticCurveTo(x, y - 56, x + 54, y - 40); ctx.lineTo(x + 54, y); ctx.closePath();
  fShape(ctx, fGrad(ctx, 0, y - 54, 0, y, [[0, '#d6d1c8'], [1, '#a9a49a']]), 1.4);
  // big curved glass front with warm life inside
  ctx.beginPath(); ctx.moveTo(x - 46, y); ctx.lineTo(x - 46, y - 34); ctx.quadraticCurveTo(x, y - 47, x + 46, y - 34); ctx.lineTo(x + 46, y); ctx.closePath();
  ctx.fillStyle = lit ? fGrad(ctx, 0, y - 47, 0, y, [[0, '#ffd690'], [1, '#e48b3a']]) : fGrad(ctx, x - 46, y - 47, x + 46, y, [[0, '#a9c9d6'], [0.5, '#7d97a3'], [1, '#3e4e58']]); ctx.fill();
  ctx.save(); ctx.clip();
  ctx.fillStyle = lit ? 'rgba(90,40,20,0.32)' : 'rgba(25,35,40,0.3)';
  ctx.beginPath(); ctx.ellipse(x - 30, y - 6, 10, 5, 0, Math.PI, 0); ctx.fill(); ctx.fillRect(x - 40, y - 6, 20, 6);
  ctx.fillRect(x + 28, y - 30, 2, 24); ctx.beginPath(); ctx.arc(x + 29, y - 32, 4, 0, Math.PI * 2); ctx.fill();
  for (let k = 0; k < 4; k++) ctx.fillRect(x + 16, y - 28 + k * 6, 10, 1.4);
  if (!lit) { ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(x - 38, y - 4); ctx.lineTo(x - 26, y - 38); ctx.moveTo(x - 30, y - 4); ctx.lineTo(x - 20, y - 30); ctx.stroke(); }
  ctx.restore();
  ctx.strokeStyle = '#2b2b30'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(x - 46, y); ctx.lineTo(x - 46, y - 34); ctx.quadraticCurveTo(x, y - 47, x + 46, y - 34); ctx.lineTo(x + 46, y); ctx.stroke();
  for (const mx of [-23, 23]) { ctx.beginPath(); ctx.moveTo(x + mx, y); ctx.lineTo(x + mx, y - 41 + Math.abs(mx) * 0.12); ctx.stroke(); }
  // round glass door
  ctx.beginPath(); ctx.moveTo(x - 11, y); ctx.lineTo(x - 11, y - 18); ctx.arc(x, y - 18, 11, Math.PI, 0); ctx.lineTo(x + 11, y); ctx.closePath();
  ctx.fillStyle = lit ? 'rgba(255,230,170,0.6)' : 'rgba(150,180,200,0.45)'; ctx.fill(); ctx.strokeStyle = '#2b2b30'; ctx.lineWidth = 1.4; ctx.stroke();
  ctx.fillStyle = '#c9a14f'; ctx.beginPath(); ctx.arc(x + 6, y - 11, 1.2, 0, Math.PI * 2); ctx.fill();
  // ivy tumbling over the concrete lip
  for (let i = 0; i < 14; i++) { const ix = x - 54 + i * 4.5, iy = y - 44 + Math.abs(i - 6) * 0.6 + (i % 3) * 3; ctx.fillStyle = i % 2 ? '#5a9140' : '#7fb85a'; ctx.beginPath(); ctx.ellipse(ix, iy, 2.6, 1.8, i % 2 ? 0.5 : -0.5, 0, Math.PI * 2); ctx.fill(); }
  for (const [ix, len] of [[-50, 16], [-44, 9], [-36, 12]]) { ctx.strokeStyle = '#4e7a38'; ctx.lineWidth = 0.7; ctx.beginPath(); ctx.moveTo(x + ix, y - 40); ctx.lineTo(x + ix - 1, y - 40 + len); ctx.stroke(); for (let k = 4; k < len; k += 4) { ctx.fillStyle = '#6aa547'; ctx.beginPath(); ctx.ellipse(x + ix + (k % 8 ? 1.6 : -1.6), y - 40 + k, 1.8, 1.2, 0.5, 0, Math.PI * 2); ctx.fill(); } }
  // lantern on a post, stepping stones, mushrooms
  ctx.strokeStyle = '#3a3a40'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(x + 64, y); ctx.lineTo(x + 64, y - 16); ctx.stroke();
  fRound(ctx, x + 61, y - 22, 6, 7, 1.5); fShape(ctx, lit ? '#ffd48a' : '#8a8f96', 1);
  if (lit) { const lg = ctx.createRadialGradient(x + 64, y - 18, 1, x + 64, y - 18, 22); lg.addColorStop(0, 'rgba(255,200,120,0.45)'); lg.addColorStop(1, 'rgba(255,200,120,0)'); ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(x + 64, y - 18, 22, 0, Math.PI * 2); ctx.fill(); }
  for (const [sx, sw] of [[-2, 6], [10, 5], [40, 5]]) { ctx.beginPath(); ctx.ellipse(x + sx, y + 1, sw, 1.6, 0, 0, Math.PI * 2); ctx.fillStyle = '#b3aa9a'; ctx.fill(); }
  for (const [mx, mh, c] of [[-62, 6, '#d9573d'], [-58, 4, '#e9e0cf'], [66, 5, '#d9573d']]) { ctx.fillStyle = '#efe6d6'; ctx.fillRect(x + mx - 0.8, y - mh, 1.6, mh); ctx.beginPath(); ctx.ellipse(x + mx, y - mh, 3, 2, 0, Math.PI, 0); ctx.fillStyle = c; ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x + mx - 1, y - mh - 1, 0.5, 0, Math.PI * 2); ctx.fill(); }
  // chimney pipe through the grass
  fRound(ctx, x + 32, y - 86, 6, 14, 1); fShape(ctx, '#3a3a40', 1.1);
  for (let i = 0; i < 3; i++) { const k = (t * 0.25 + i / 3) % 1; ctx.globalAlpha = 0.4 * (1 - k); ctx.fillStyle = '#e9e4ee'; ctx.beginPath(); ctx.arc(x + 35 + k * 8, y - 90 - k * 26, 2.5 + k * 5, 0, Math.PI * 2); ctx.fill(); }
  ctx.globalAlpha = 1;
}

// THE LOOKOUT: a slim concrete tower among pine trees, a glass room cantilevered off the top.
function drawLookout(ctx, x, y, t = 0, lit = true) {
  fShadow(ctx, x, y + 1, 56);
  const pine = (px, h) => {
    if (typeof fPine === 'function') { fPine(ctx, px, y, h, Math.round(px * 7 + h)); return; }
    ctx.fillStyle = '#2f5a3f';
    for (let k = 0; k < 4; k++) { const w = h * (0.34 - k * 0.06), yy = y - h * 0.18 - k * h * 0.2; ctx.beginPath(); ctx.moveTo(px - w, yy); ctx.lineTo(px, yy - h * 0.34); ctx.lineTo(px + w, yy); ctx.closePath(); ctx.fill(); }
    ctx.fillStyle = '#4a3527'; ctx.fillRect(px - 1.5, y - h * 0.2, 3, h * 0.2);
  };
  pine(x - 42, 86); pine(x + 44, 70); pine(x - 30, 60);
  // tower
  ctx.beginPath(); ctx.rect(x - 14, y - 130, 28, 130);
  fShape(ctx, fGrad(ctx, x - 14, 0, x + 14, 0, [[0, '#a8a49d'], [0.45, '#d3cfc7'], [1, '#9c988f']]), 1.4);
  ctx.strokeStyle = 'rgba(80,75,70,0.3)'; ctx.lineWidth = 0.6; for (let yy = y - 120; yy < y; yy += 14) { ctx.beginPath(); ctx.moveTo(x - 14, yy); ctx.lineTo(x + 14, yy); ctx.stroke(); }
  for (const yy of [y - 102, y - 70]) { ctx.fillStyle = lit ? '#ffc777' : '#2e3640'; ctx.fillRect(x - 3, yy, 6, 20); ctx.strokeStyle = F.line; ctx.lineWidth = 0.8; ctx.strokeRect(x - 3, yy, 6, 20); }
  // glass room on top, sticking out to one side
  ctx.beginPath(); ctx.rect(x - 18, y - 156, 50, 26);
  ctx.fillStyle = lit ? fGrad(ctx, 0, y - 156, 0, y - 130, [[0, '#ffe2a8'], [1, '#f0a050']]) : fGrad(ctx, 0, y - 156, 0, y - 130, [[0, '#a9c4d3'], [1, '#5f7686']]); ctx.fill();
  ctx.strokeStyle = '#2b2b30'; ctx.lineWidth = 1.3; ctx.stroke();
  ctx.beginPath(); for (const mx of [-6, 8, 20]) { ctx.moveTo(x + mx, y - 156); ctx.lineTo(x + mx, y - 130); } ctx.stroke();
  fRound(ctx, x - 21, y - 160, 56, 5, 1); fShape(ctx, '#3a3a40', 1.2);
  fRound(ctx, x - 19, y - 131, 52, 3.5, 1); fShape(ctx, '#3a3a40', 1);
  if (!lit) { ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x - 12, y - 136); ctx.lineTo(x - 4, y - 152); ctx.stroke(); }
  // door at the base
  fRound(ctx, x - 9, y - 24, 18, 24, 1); fShape(ctx, '#2f3a3f', 1.2);
  ctx.fillStyle = '#c9a14f'; ctx.fillRect(x + 4, y - 12, 1.6, 4);
  fRound(ctx, x - 12, y - 2, 24, 2.5, 1); fShape(ctx, '#8a857c', 0.8);
}

const HOUSE_STYLES = {
  cabin: { name: 'Tiny cabin', draw: drawHouse, w: 116, h: 98 },
  ruin: { name: 'The Ruin', draw: drawRuin, w: 200, h: 112 },
  burrow: { name: 'The Burrow', draw: drawBurrow, w: 196, h: 134 },
  lookout: { name: 'The Lookout', draw: drawLookout, w: 120, h: 162 },
};
