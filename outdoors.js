// Outdoor pieces for the desktop: trees, a lake, a pool, a street light, a fire hydrant, a bench, a bird bath,
// a trampoline and a mailbox. Same rules as the playground: (x, y) is the middle of where the piece stands,
// up is negative, drawn in local units and shown OS times bigger. Each one exports the spots creatures use
// (branches to sit on, water to swim in, a bed to bounce on) in that same local space, before OS.
const OS = 1.45;
const OD = { line: 'rgba(28,18,36,0.92)' };
function odShape(c, fill, lw = 2) { c.fillStyle = fill; c.fill(); c.strokeStyle = OD.line; c.lineWidth = lw; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke(); }
function odGrad(c, x0, y0, x1, y1, stops) { const g = c.createLinearGradient(x0, y0, x1, y1); stops.forEach((s, i) => g.addColorStop(i / (stops.length - 1), s)); return g; }
function odRad(c, x, y, r, stops) { const g = c.createRadialGradient(x - r * .3, y - r * .35, r * .1, x, y, r); stops.forEach((s, i) => g.addColorStop(i / (stops.length - 1), s)); return g; }
function odShadow(c, x, y, w) { const g = c.createRadialGradient(x, y, 0, x, y, w); g.addColorStop(0, 'rgba(15,8,25,0.32)'); g.addColorStop(1, 'rgba(15,8,25,0)');
  c.save(); c.translate(x, y); c.scale(1, .14); c.fillStyle = g; c.beginPath(); c.arc(0, 0, w, 0, Math.PI * 2); c.fill(); c.restore(); }
function odHash(i) { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }
function odBlob(c, x, y, r, cols, lw = 1.8) { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); odShape(c, odRad(c, x, y, r, cols), lw); }

// ---------------------------------------------------------------- an oak tree with a branch to sit on
const TREE_GEO = { trunk: [[0, 0], [0, -128]], branches: [[-58, -140], [56, -122]], top: [6, -214] };
function drawTree(c, x, y, t = 0) {
  odShadow(c, x, y + 2, 120 * OS);
  c.save(); c.translate(x, y); c.scale(OS, OS);
  const sway = Math.sin(t * .8) * 1.4;
  // roots and trunk
  c.beginPath(); c.moveTo(-22, 0); c.quadraticCurveTo(-10, -6, -11, -40); c.lineTo(-9, -140); c.quadraticCurveTo(0, -150, 9, -140); c.lineTo(11, -40); c.quadraticCurveTo(10, -6, 24, 0); c.closePath();
  odShape(c, odGrad(c, -12, 0, 12, 0, ['#5b3a22', '#8a5a3b', '#6b4630']), 2.2);
  c.strokeStyle = 'rgba(40,24,14,.45)'; c.lineWidth = 1.2; for (let i = 0; i < 6; i++) { const yy = -18 - i * 20; c.beginPath(); c.moveTo(-6 + (i % 2) * 3, yy); c.quadraticCurveTo(-1, yy - 8, 3 - (i % 2) * 2, yy - 14); c.stroke(); }
  // the two branches it can sit on
  const br = (x0, y0, x1, y1) => { c.beginPath(); c.moveTo(x0, y0 + 5); c.quadraticCurveTo((x0 + x1) / 2, y1 + 6, x1, y1 + 2); c.lineTo(x1 + Math.sign(x1) * 4, y1 - 3); c.quadraticCurveTo((x0 + x1) / 2, y1 - 4, x0, y0 - 6); c.closePath(); odShape(c, '#7a4f33', 1.8); };
  br(-6, -112, -58 + sway * .5, -140); br(6, -100, 56 + sway * .5, -122);
  // the crown: lots of overlapping leafy clumps, darker at the back
  const leaves = [['#2f6b3a', '#245a30', '#18401f'], ['#4f9a48', '#3a7f3c', '#2a5f2e'], ['#7cc35e', '#5aa64c', '#3f8a3f']];
  const clumps = [[-70, -168, 34, 0], [70, -158, 32, 0], [-30, -206, 40, 0], [36, -210, 38, 0], [0, -176, 44, 1], [-54, -186, 30, 1], [56, -184, 30, 1], [-20, -230, 28, 2], [22, -232, 26, 2], [-40, -158, 24, 2], [42, -150, 22, 2], [0, -200, 30, 2]];
  clumps.forEach(([cx, cy, r, l], i) => odBlob(c, cx + sway * (1 + l * .4), cy, r, leaves[l], 1.6));
  // a few apples
  [[-46, -170], [30, -186], [60, -164], [-8, -214]].forEach(([ax, ay], i) => { c.beginPath(); c.arc(ax + sway, ay, 5, 0, 7); odShape(c, odRad(c, ax, ay, 5, ['#ff8a7a', '#d6342e', '#8f1f1c']), 1.2); });
  c.restore();
}
const TREE = { name: 'Oak tree', w: 210 * OS, h: 270 * OS, cx: 0, perches: [], geo: TREE_GEO };

// ---------------------------------------------------------------- a tall pine
const PINE_GEO = { trunk: [[0, 0], [0, -150]], branches: [[-40, -108], [36, -150]], top: [0, -262] };
function drawPine(c, x, y, t = 0) {
  odShadow(c, x, y + 2, 90 * OS);
  c.save(); c.translate(x, y); c.scale(OS, OS);
  const sway = Math.sin(t * .7 + 1) * 1.2;
  c.beginPath(); c.rect(-8, -60, 16, 60); odShape(c, odGrad(c, -8, 0, 8, 0, ['#5b3a22', '#8a5a3b', '#5b3a22']), 2);
  const tiers = [[-60, 82, 70], [-110, 70, 64], [-156, 56, 58], [-198, 42, 52], [-236, 28, 44]];
  tiers.forEach(([ty, hw, h], i) => { const s = sway * (i * .35); c.beginPath(); c.moveTo(-hw + s * .4, ty); c.quadraticCurveTo(-hw * .55 + s, ty - h * .55, s, ty - h); c.quadraticCurveTo(hw * .55 + s, ty - h * .55, hw + s * .4, ty);
    for (let k = 5; k >= -5; k--) c.lineTo(k / 5 * hw * .96 + s * .4, ty + (k % 2 ? 7 : 2)); c.closePath(); odShape(c, odGrad(c, -hw, ty - h, hw, ty, ['#3d8a55', '#26663e', '#174a2b']), 1.8);
    c.strokeStyle = 'rgba(200,255,210,.18)'; c.lineWidth = 2; c.beginPath(); c.moveTo(-hw * .5 + s, ty - h * .35); c.quadraticCurveTo(-hw * .2 + s, ty - h * .7, s, ty - h + 4); c.stroke(); });
  // a few pinecones
  [[-30, -64], [24, -112], [-18, -152]].forEach(([px, py]) => { c.beginPath(); c.ellipse(px, py, 4, 6, 0, 0, 7); odShape(c, '#8a5a3b', 1.2); });
  c.restore();
}
const PINE = { name: 'Pine tree', w: 170 * OS, h: 280 * OS, cx: 0, perches: [], geo: PINE_GEO };

// ---------------------------------------------------------------- a little lake, raised in a stony bank, with reeds and lily pads
const LAKE_GEO = { water: -30, x1: -128, x2: 128, rim: -38 };
function drawLake(c, x, y, t = 0) {
  odShadow(c, x, y + 2, 170 * OS);
  c.save(); c.translate(x, y); c.scale(OS, OS);
  // the bank, then the water inside it
  c.beginPath(); c.moveTo(-166, 0); c.quadraticCurveTo(-170, -34, -134, -40); c.lineTo(134, -40); c.quadraticCurveTo(170, -34, 166, 0); c.closePath(); odShape(c, odGrad(c, 0, -40, 0, 0, ['#7a6a55', '#5e503f']), 2.2);
  c.beginPath(); c.ellipse(0, -30, 140, 14, 0, 0, Math.PI * 2); odShape(c, odGrad(c, 0, -44, 0, -16, ['#8fdcf0', '#3a9fc6', '#1f6f99']), 1.8);
  // glints and ripples
  c.save(); c.beginPath(); c.ellipse(0, -30, 138, 12, 0, 0, Math.PI * 2); c.clip();
  c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 1.3; for (let i = 0; i < 7; i++) { const px = -110 + ((i * 41 + t * 12) % 220), py = -34 + (i % 3) * 4; c.beginPath(); c.moveTo(px - 10, py); c.quadraticCurveTo(px, py - 2, px + 10, py); c.stroke(); }
  c.restore();
  // lily pads and a flower
  [[-60, -28, 12], [40, -33, 10], [84, -27, 8]].forEach(([lx, ly, r], i) => { c.beginPath(); c.ellipse(lx + Math.sin(t + i) * 1.5, ly, r, r * .32, 0, .3, Math.PI * 2 - .1); c.lineTo(lx, ly); c.closePath(); odShape(c, '#5aa64c', 1.2); });
  c.beginPath(); c.arc(-56 + Math.sin(t) * 1.5, -31, 3.4, 0, 7); odShape(c, '#ff9ad5', 1);
  // the stones along the front lip
  for (let i = 0; i < 17; i++) { const sx = -156 + i * 19.5 + odHash(i) * 5, sy = -8 - odHash(i + 9) * 7; c.beginPath(); c.ellipse(sx, sy, 9 + odHash(i + 3) * 3, 6 + odHash(i + 4) * 2, 0, 0, 7); odShape(c, odGrad(c, sx, sy - 8, sx, sy + 8, ['#bdb5a8', '#8d8577', '#6a6358']), 1.4); }
  // reeds and bulrushes at the ends
  [[-150, -36], [-140, -38], [146, -36], [154, -34], [138, -40]].forEach(([rx, ry], i) => { const s = Math.sin(t * 1.4 + i) * 2; c.strokeStyle = '#3f7a3c'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(rx, ry + 6); c.quadraticCurveTo(rx + s * .5, ry - 30, rx + s, ry - 52 - (i % 2) * 10); c.stroke();
    if (i % 2 === 0) { c.beginPath(); c.ellipse(rx + s, ry - 46 - (i % 2) * 10, 3, 8, 0, 0, 7); odShape(c, '#6b4630', 1); } });
  c.restore();
}
const LAKE = { name: 'Lake', w: 340 * OS, h: 110 * OS, cx: 0, perches: [], geo: LAKE_GEO, water: true };

// ---------------------------------------------------------------- a swimming pool with a ladder and a diving board
const POOL_GEO = { water: -40, x1: -120, x2: 120, rim: -52, ladder: 128, board: [[-150, -62], [-112, -62]] };
function drawPool(c, x, y, t = 0) {
  odShadow(c, x, y + 2, 170 * OS);
  c.save(); c.translate(x, y); c.scale(OS, OS);
  // the tiled sides of the raised pool
  c.beginPath(); c.rect(-136, -52, 272, 52); odShape(c, '#e9f4f7', 2.2);
  c.save(); c.beginPath(); c.rect(-136, -52, 272, 52); c.clip(); c.strokeStyle = 'rgba(80,150,180,.35)'; c.lineWidth = 1; for (let i = -136; i < 136; i += 12) { c.beginPath(); c.moveTo(i, -52); c.lineTo(i, 0); c.stroke(); } for (let j = -46; j < 0; j += 10) { c.beginPath(); c.moveTo(-136, j); c.lineTo(136, j); c.stroke(); }
  c.fillStyle = '#2f9fd6'; c.fillRect(-136, -24, 272, 5); c.restore();
  // the water, seen over the edge
  c.beginPath(); c.ellipse(0, -46, 128, 9, 0, 0, Math.PI * 2); odShape(c, odGrad(c, 0, -55, 0, -37, ['#c8f6ff', '#4cc7ec', '#1f8fc6']), 1.6);
  c.save(); c.beginPath(); c.ellipse(0, -46, 126, 8, 0, 0, Math.PI * 2); c.clip(); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 1.2; for (let i = 0; i < 8; i++) { const px = -110 + ((i * 31 + t * 16) % 220); c.beginPath(); c.moveTo(px - 8, -46 + (i % 2) * 3); c.lineTo(px + 8, -46 + (i % 2) * 3); c.stroke(); } c.restore();
  // coping stones round the top
  c.beginPath(); c.rect(-140, -56, 280, 6); odShape(c, '#f6efe3', 1.6);
  // a ladder out on the right
  c.strokeStyle = OD.line; c.lineWidth = 4.4; c.beginPath(); c.moveTo(120, -50); c.quadraticCurveTo(120, -74, 132, -74); c.lineTo(140, -74); c.lineTo(140, -38); c.moveTo(130, -50); c.quadraticCurveTo(130, -66, 136, -66); c.stroke();
  c.strokeStyle = '#d8dde4'; c.lineWidth = 2.4; c.stroke();
  // the diving board on the left, with a little bounce
  const bb = Math.sin(t * 6) * .6; c.beginPath(); c.rect(-156, -62 + bb, 52, 5); odShape(c, '#2f9fd6', 1.6); c.beginPath(); c.rect(-152, -57, 8, 57); odShape(c, '#cfd3da', 1.6);
  // a float ring bobbing along
  const rx = Math.sin(t * .4) * 60, ry = -47 + Math.sin(t * 2) * 1.2; c.beginPath(); c.ellipse(rx, ry, 14, 5, 0, 0, 7); c.ellipse(rx, ry, 7, 2.4, 0, 0, 7, true); odShape(c, '#ff5f8a', 1.3);
  c.restore();
}
const POOL = { name: 'Pool', w: 320 * OS, h: 90 * OS, cx: 0, perches: [], geo: POOL_GEO, water: true };

// ---------------------------------------------------------------- a street light that comes on at night
const LIGHT_GEO = { pole: [[0, 0], [0, -200]], top: [0, -222] };
function drawLamppost(c, x, y, t = 0, lit = false) {
  odShadow(c, x, y + 2, 40 * OS);
  c.save(); c.translate(x, y); c.scale(OS, OS);
  if (lit) { const g = c.createRadialGradient(0, -200, 4, 0, -200, 130); g.addColorStop(0, 'rgba(255,220,140,.45)'); g.addColorStop(1, 'rgba(255,220,140,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, -200, 130, 0, 7); c.fill();
    c.fillStyle = 'rgba(255,220,140,.12)'; c.beginPath(); c.moveTo(-12, -196); c.lineTo(-60, 0); c.lineTo(60, 0); c.lineTo(12, -196); c.closePath(); c.fill(); }
  c.beginPath(); c.moveTo(-16, 0); c.lineTo(-10, -14); c.lineTo(-5, -14); c.lineTo(-4, -194); c.lineTo(4, -194); c.lineTo(5, -14); c.lineTo(10, -14); c.lineTo(16, 0); c.closePath(); odShape(c, odGrad(c, -8, 0, 8, 0, ['#1d2a33', '#4a5f6e', '#1d2a33']), 2);
  // the lantern
  c.beginPath(); c.moveTo(-14, -194); c.lineTo(-18, -214); c.lineTo(18, -214); c.lineTo(14, -194); c.closePath(); odShape(c, lit ? odGrad(c, 0, -214, 0, -194, ['#fff6cf', '#ffd36b']) : 'rgba(190,220,235,.85)', 1.8);
  c.beginPath(); c.moveTo(-22, -214); c.lineTo(0, -228); c.lineTo(22, -214); c.closePath(); odShape(c, '#2a3843', 1.8);
  c.beginPath(); c.arc(0, -230, 3, 0, 7); odShape(c, '#2a3843', 1.2);
  c.restore();
}
const LAMPPOST = { name: 'Street light', w: 60 * OS, h: 236 * OS, cx: 0, perches: [], geo: LIGHT_GEO };

// ---------------------------------------------------------------- a fire hydrant
const HYDRANT_GEO = { top: [0, -50] };
function drawHydrant(c, x, y, t = 0) {
  odShadow(c, x, y + 2, 26 * OS);
  c.save(); c.translate(x, y); c.scale(OS, OS);
  c.beginPath(); c.rect(-15, -6, 30, 6); odShape(c, '#b3241f', 1.6);
  c.beginPath(); c.moveTo(-11, -6); c.lineTo(-11, -36); c.quadraticCurveTo(0, -42, 11, -36); c.lineTo(11, -6); c.closePath(); odShape(c, odGrad(c, -11, 0, 11, 0, ['#ff6a5a', '#e0302a', '#9c1f1b']), 1.8);
  c.beginPath(); c.ellipse(0, -40, 13, 4, 0, 0, 7); odShape(c, '#e0302a', 1.4); c.beginPath(); c.arc(0, -46, 8, Math.PI, 0); c.closePath(); odShape(c, '#ff6a5a', 1.4); c.beginPath(); c.rect(-2, -54, 4, 5); odShape(c, '#cf2a24', 1);
  [[-1, -24], [1, -24]].forEach(([s]) => { c.beginPath(); c.rect(s > 0 ? 10 : -16, -27, 6, 7); odShape(c, '#cf2a24', 1.2); c.beginPath(); c.arc(s > 0 ? 17 : -17, -23.5, 2, 0, 7); odShape(c, '#f2c14e', 1); });
  c.beginPath(); c.arc(0, -22, 5, 0, 7); odShape(c, '#f2c14e', 1.2);
  c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(-7, -33, 3, 24);
  c.restore();
}
const HYDRANT = { name: 'Fire hydrant', w: 40 * OS, h: 56 * OS, cx: 0, perches: [], geo: HYDRANT_GEO };

// ---------------------------------------------------------------- a park bench
const BENCH_GEO = { seat: [[-52, -34], [52, -34]] };
function drawBench(c, x, y, t = 0) {
  odShadow(c, x, y + 2, 80 * OS);
  c.save(); c.translate(x, y); c.scale(OS, OS);
  // iron legs
  [-50, 50].forEach((lx) => { c.beginPath(); c.moveTo(lx - 6, 0); c.quadraticCurveTo(lx - 2, -18, lx - 4, -34); c.lineTo(lx + 2, -66); c.lineTo(lx + 6, -66); c.lineTo(lx + 3, -34); c.quadraticCurveTo(lx + 4, -18, lx + 8, 0); c.closePath(); odShape(c, '#1f2a24', 1.6); });
  // slats: back, then seat
  [[-62, 66], [-50, 62]].forEach(([yy]) => {}); for (let i = 0; i < 3; i++) { c.beginPath(); c.rect(-62, -66 + i * 9, 124, 6); odShape(c, odGrad(c, 0, -66 + i * 9, 0, -60 + i * 9, ['#d39a5f', '#a8703f']), 1.4); }
  for (let i = 0; i < 2; i++) { c.beginPath(); c.rect(-64, -36 + i * 5, 128, 5); odShape(c, odGrad(c, 0, -36, 0, -26, ['#e0aa6e', '#a8703f']), 1.4); }
  c.restore();
}
const BENCH = { name: 'Bench', w: 140 * OS, h: 72 * OS, cx: 0, perches: [{ x1: -52 * OS, x2: 52 * OS, y: -36 * OS, kind: 'seat' }], geo: BENCH_GEO };

// ---------------------------------------------------------------- a bird bath
const BATH_GEO = { bowl: [0, -66], rim: [[-34, -66], [34, -66]] };
function drawBirdbath(c, x, y, t = 0) {
  odShadow(c, x, y + 2, 40 * OS);
  c.save(); c.translate(x, y); c.scale(OS, OS);
  c.beginPath(); c.moveTo(-20, 0); c.lineTo(-14, -8); c.lineTo(-8, -10); c.quadraticCurveTo(-4, -40, -8, -56); c.lineTo(8, -56); c.quadraticCurveTo(4, -40, 8, -10); c.lineTo(14, -8); c.lineTo(20, 0); c.closePath(); odShape(c, odGrad(c, -12, 0, 12, 0, ['#9fa7a0', '#d6dcd4', '#8a928b']), 1.8);
  c.beginPath(); c.moveTo(-36, -66); c.quadraticCurveTo(-30, -52, 0, -52); c.quadraticCurveTo(30, -52, 36, -66); c.closePath(); odShape(c, odGrad(c, 0, -66, 0, -52, ['#e6ebe4', '#a8b0a8']), 1.8);
  c.beginPath(); c.ellipse(0, -66, 34, 5, 0, 0, 7); odShape(c, odGrad(c, 0, -71, 0, -61, ['#bff0ff', '#4cc7ec']), 1.4);
  c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 1; const r = (t * 14) % 20; c.beginPath(); c.ellipse(6, -66, r, r * .15, 0, 0, 7); c.stroke();
  c.restore();
}
const BIRDBATH = { name: 'Bird bath', w: 80 * OS, h: 74 * OS, cx: 0, perches: [], geo: BATH_GEO };

// ---------------------------------------------------------------- a trampoline
const TRAMP_GEO = { bed: [[-58, -40], [58, -40]], dip: 0 };
function drawTrampoline(c, x, y, t = 0, lit = false, f = null) {
  odShadow(c, x, y + 2, 90 * OS);
  c.save(); c.translate(x, y); c.scale(OS, OS);
  const dip = f && f.dip ? f.dip : 0;
  [-56, -20, 20, 56].forEach((lx) => { c.beginPath(); c.moveTo(lx, -40); c.lineTo(lx + (lx < 0 ? -6 : 6), 0); c.strokeStyle = OD.line; c.lineWidth = 5; c.stroke(); c.strokeStyle = '#3a2696'; c.lineWidth = 3; c.stroke(); });
  // the bed (it sags when something lands on it)
  c.beginPath(); c.ellipse(0, -40, 70, 13, 0, 0, Math.PI * 2); odShape(c, '#2a2a33', 1.8);
  c.beginPath(); c.moveTo(-60, -40); c.quadraticCurveTo(0, -40 + dip * 2 + 8, 60, -40); c.quadraticCurveTo(0, -40 + dip * 2 - 10, -60, -40); c.closePath(); c.fillStyle = '#16161c'; c.fill();
  // springy padded rim
  c.beginPath(); c.ellipse(0, -40, 70, 13, 0, 0, Math.PI * 2); c.ellipse(0, -40 + dip * .4, 60, 9, 0, 0, Math.PI * 2, true); odShape(c, odGrad(c, -70, 0, 70, 0, ['#39ff14', '#00e5ff', '#8a5cff', '#ff2fd2']), 1.6);
  c.restore();
}
const TRAMPOLINE = { name: 'Trampoline', w: 150 * OS, h: 56 * OS, cx: 0, perches: [], geo: TRAMP_GEO };

// ---------------------------------------------------------------- a mailbox
const MAIL_GEO = { top: [0, -78] };
function drawMailbox(c, x, y, t = 0, lit = false, f = null) {
  odShadow(c, x, y + 2, 28 * OS);
  c.save(); c.translate(x, y); c.scale(OS, OS);
  c.beginPath(); c.rect(-4, -56, 8, 56); odShape(c, odGrad(c, -4, 0, 4, 0, ['#7a4f33', '#a8703f', '#7a4f33']), 1.6);
  c.beginPath(); c.moveTo(-22, -54); c.lineTo(-22, -70); c.quadraticCurveTo(-22, -82, -10, -82); c.lineTo(22, -82); c.lineTo(22, -54); c.closePath(); odShape(c, odGrad(c, 0, -82, 0, -54, ['#5aa3e0', '#2f6fb3']), 1.8);
  c.beginPath(); c.moveTo(-22, -54); c.lineTo(-22, -70); c.quadraticCurveTo(-22, -82, -14, -82); c.quadraticCurveTo(-6, -82, -6, -70); c.lineTo(-6, -54); c.closePath(); odShape(c, '#3f86c9', 1.4);
  const up = f && f.flagUp ? 1 : 0; c.save(); c.translate(18, -66); c.rotate(up ? -1.5 : 0); c.beginPath(); c.rect(0, -2, 4, 18); odShape(c, '#e0302a', 1.2); c.beginPath(); c.rect(0, 12, 10, 6); odShape(c, '#e0302a', 1.2); c.restore();
  c.restore();
}
const MAILBOX = { name: 'Mailbox', w: 50 * OS, h: 86 * OS, cx: 0, perches: [], geo: MAIL_GEO };

const OUTDOORS = {
  tree: Object.assign({ draw: drawTree, play: true, outdoor: true }, TREE),
  pine: Object.assign({ draw: drawPine, play: true, outdoor: true }, PINE),
  lake: Object.assign({ draw: drawLake, play: true, outdoor: true }, LAKE),
  pool: Object.assign({ draw: drawPool, play: true, outdoor: true }, POOL),
  lamppost: Object.assign({ draw: drawLamppost, play: true, outdoor: true, lamp: true }, LAMPPOST),
  hydrant: Object.assign({ draw: drawHydrant, play: true, outdoor: true }, HYDRANT),
  bench: Object.assign({ draw: drawBench, play: true, outdoor: true }, BENCH),
  birdbath: Object.assign({ draw: drawBirdbath, play: true, outdoor: true }, BIRDBATH),
  trampoline: Object.assign({ draw: drawTrampoline, play: true, outdoor: true }, TRAMPOLINE),
  mailbox: Object.assign({ draw: drawMailbox, play: true, outdoor: true }, MAILBOX),
};
if (typeof FURNITURE !== 'undefined') Object.assign(FURNITURE, OUTDOORS);
// local spot -> where it is on screen for a placed piece (mirrored and scaled like the drawing)
function odPt(f, p, [x, y]) { const fl = f.flip === -1 ? -1 : 1, sc = (f.scale || 1) * OS; return [p.x + x * fl * sc, p.y + y * sc]; }
