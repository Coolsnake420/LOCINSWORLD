// Inside the houses, version 2: lived-in rooms you can rearrange.
//
// Every house style is a cut-open shell holding a few rooms. Each room is a little 3D box (see rooms.js)
// with its own wallpaper, floor and lighting, and is furnished with items from ITEMS: beds, wardrobes,
// bookshelves full of books, art on the walls, snacks, a fish tank... Where everything goes is plain data
// ({ k, room, u, z } for things on the floor, { k, room, u, v } for things on the back wall), so the
// Settings window can let you drag furniture around and change the wallpaper, and the overlay draws the
// same thing when you peek inside.
//
// drawInterior(g, style, cfg, opts) draws it and returns the layout: panel size, where the trinkets sit,
// where the sleeper lies, and the screen boxes of rooms and items (for the editor).

// ---------------------------------------------------------------- little helpers
const IL = 'rgba(28,18,14,0.62)';                     // ink line for interior things
const ishade = (c, k) => rShade(c, k);
function iBox(g, R, u0, u1, v0, v1, z0, z1, col, opt = {}) { return rBox(g, R, u0, u1, v0, v1, z0, z1, col, Object.assign({ line: IL }, opt)); }
function quad(R, u0, u1, v0, v1, z) { const P = R.P; return [P(u0, v0, z), P(u1, v0, z), P(u1, v1, z), P(u0, v1, z)]; }
function onQuad(g, q, fn) { g.save(); rPoly(g, q); g.clip(); const [a, b, , d] = q; fn(a[0], a[1], b[0] - a[0], d[1] - a[1]); g.restore(); }
function hashR(seed) { let a = seed | 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function glow(g, x, y, r, col, a) { const gl = g.createRadialGradient(x, y, 0, x, y, r); gl.addColorStop(0, col.replace('A', a)); gl.addColorStop(1, col.replace('A', 0)); g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = gl; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); g.restore(); }
const BOOKC = ['#c65a2e', '#2f6f73', '#e9c46a', '#7a3cc4', '#3d5a8a', '#d6455d', '#5a8a3d', '#f0e2c0', '#1f1f26', '#ff9ad5', '#e07a45', '#6ab0d8'];
function books(g, x0, y, w, hMax, seed, s = 1) { // a row of book spines standing on a shelf at y
  const R2 = hashR(seed); let x = x0;
  while (x < x0 + w - 2 * s) { const bw = (2.2 + R2() * 2.6) * s, bh = hMax * (0.62 + R2() * 0.38), lean = R2() < 0.08 && x > x0 + 6;
    if (x + bw > x0 + w) break; g.save(); g.translate(x, y); if (lean) g.rotate(-0.25);
    g.fillStyle = BOOKC[Math.floor(R2() * BOOKC.length)]; g.fillRect(0, -bh, bw, bh); g.strokeStyle = 'rgba(20,10,5,.45)'; g.lineWidth = 0.4; g.strokeRect(0, -bh, bw, bh);
    g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(bw * .2, -bh * .82, bw * .6, Math.max(.6, .7 * s)); g.fillRect(bw * .2, -bh * .25, bw * .6, Math.max(.5, .5 * s)); g.restore();
    x += bw + (lean ? 2.5 * s : 0.3 * s); if (R2() < 0.07) x += 4 * s; }
}

// ---------------------------------------------------------------- surfaces: wallpaper, floors, light
const WALLS = {
  plain: { name: 'Plain' }, stripes: { name: 'Stripes' }, dots: { name: 'Polka dots' }, floral: { name: 'Flowers' }, check: { name: 'Gingham' },
  brick: { name: 'Brick' }, panel: { name: 'Wood panel' }, stars: { name: 'Night stars' }, waves: { name: 'Waves' },
};
const FLOORS = { boards: { name: 'Floorboards' }, checker: { name: 'Checkerboard' }, tiles: { name: 'Tiles' }, carpet: { name: 'Carpet' }, herring: { name: 'Herringbone' }, concrete: { name: 'Concrete' } };
const LIGHTS = { clear: { name: 'Original' }, warm: { name: 'Warm' }, day: { name: 'Daylight' }, neon: { name: 'Neon' }, dim: { name: 'Cosy & dim' } };
const PALETTE = ['#f2e6cf', '#f6d6c8', '#cfe3d4', '#cfdcef', '#e8d4f0', '#f4e3a3', '#ffb7a1', '#9fc8b4', '#2f3a52', '#3b2a4a', '#1f2a24', '#c65a2e', '#7a3cc4', '#2f6f73', '#e7a6b9', '#d9d4cb'];
let WALL_T = 0;
function paintWall(g, q, kind, col, seed) { onQuad(g, q, (x, y, w, h) => wallPattern(g, kind, col, seed, x, y, w, h)); }
// the same wallpaper on a side wall: drawn flat, then mapped onto the wall (A top-front, B top-back, D bottom-front)
function paintWallMapped(g, A, B, D, poly, kind, col, seed, w, h) {
  g.save(); rPoly(g, poly); g.clip();
  g.transform((B[0] - A[0]) / w, (B[1] - A[1]) / w, (D[0] - A[0]) / h, (D[1] - A[1]) / h, A[0], A[1]);
  g.fillStyle = col; g.fillRect(0, 0, w, h); wallPattern(g, kind, col, seed, 0, 0, w, h);
  g.restore();
}
function wallPattern(g, kind, col, seed, x, y, w, h) {
  {
    const dark = ishade(col, -0.12), light = ishade(col, 0.18), R2 = hashR(seed);
    if (kind === 'stripes') { g.fillStyle = dark; for (let i = 0; i < w; i += 9) g.fillRect(x + i, y, 4, h); }
    else if (kind === 'dots') { g.fillStyle = light; for (let r = 0, yy = y + 4; yy < y + h; yy += 8, r++) for (let xx = x + (r % 2) * 4 + 2; xx < x + w; xx += 8) { g.beginPath(); g.arc(xx, yy, 1.4, 0, 7); g.fill(); } }
    else if (kind === 'floral') { for (let r = 0, yy = y + 14; yy < y + h + 10; yy += 30, r++) for (let xx = x + (r % 2) * 16 + 8; xx < x + w + 10; xx += 32) { const c2 = ['#e07a8a', '#f2c14e', '#7fb0d8', '#ffffff', '#c9a7ff'][(r * 3 + Math.round((xx - x) / 32)) % 5];
        g.fillStyle = '#5a8a3d'; g.beginPath(); g.ellipse(xx + 6, yy + 6, 5, 2, 0.6, 0, 7); g.fill(); g.beginPath(); g.ellipse(xx - 6, yy + 5, 4.5, 1.8, -0.6, 0, 7); g.fill();
        g.fillStyle = c2; for (let k = 0; k < 5; k++) { const a = k / 5 * 6.28 + r; g.beginPath(); g.ellipse(xx + Math.cos(a) * 3.6, yy + Math.sin(a) * 3.6, 3.2, 2.2, a, 0, 7); g.fill(); }
        g.fillStyle = '#f2a01e'; g.beginPath(); g.arc(xx, yy, 1.8, 0, 7); g.fill(); } }
    else if (kind === 'check') { g.fillStyle = 'rgba(255,255,255,.28)'; for (let i = 0; i < w; i += 8) g.fillRect(x + i, y, 4, h); g.fillStyle = 'rgba(0,0,0,.08)'; for (let j = 0; j < h; j += 8) g.fillRect(x, y + j, w, 4); }
    else if (kind === 'brick') { g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 0.7; for (let r = 0, yy = y; yy < y + h; yy += 6, r++) { g.beginPath(); g.moveTo(x, yy); g.lineTo(x + w, yy); g.stroke(); for (let xx = x + (r % 2) * 6; xx < x + w; xx += 12) { g.beginPath(); g.moveTo(xx, yy); g.lineTo(xx, yy + 6); g.stroke(); } }
      g.fillStyle = 'rgba(0,0,0,.08)'; for (let i = 0; i < w * h / 160; i++) g.fillRect(x + R2() * w, y + R2() * h, 5, 2.5); }
    else if (kind === 'panel') { g.fillStyle = dark; for (let i = 0; i < w; i += 11) g.fillRect(x + i, y, 0.8, h); g.strokeStyle = 'rgba(80,50,30,.15)'; g.lineWidth = 0.5; for (let i = 0; i < w * h / 300; i++) { const xx = x + R2() * w, yy = y + R2() * h; g.beginPath(); g.moveTo(xx, yy); g.quadraticCurveTo(xx + 2, yy + 3, xx, yy + 6); g.stroke(); } }
    else if (kind === 'stars') { for (let i = 0; i < w * h / 70; i++) { const xx = x + R2() * w, yy = y + R2() * h, s = R2() < .15 ? 1.6 : .7; g.fillStyle = R2() < .3 ? '#ffe9a8' : 'rgba(255,255,255,.8)'; g.beginPath(); g.arc(xx, yy, s, 0, 7); g.fill(); } }
    else if (kind === 'waves') { g.strokeStyle = light; g.lineWidth = 1.4; for (let yy = y + 3; yy < y + h; yy += 7) { g.beginPath(); for (let xx = x; xx <= x + w; xx += 2) g.lineTo(xx, yy + Math.sin(xx * 0.35) * 1.4); g.stroke(); } }
    else if (typeof dreamyWall === 'function') dreamyWall(g, kind, col, seed, x, y, w, h, WALL_T);
    // a skirting board along the bottom
    g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(x, y + h - 3, w, 3);
  }
}
function paintFloor(g, R, kind, col, seed) {
  const P = R.P, q = [P(0, 1, 0), P(1, 1, 0), P(1, 1, 1), P(0, 1, 1)], dark = ishade(col, -0.18), R2 = hashR(seed);
  g.save(); rPoly(g, q); g.clip();
  if (typeof dreamyFloor === 'function' && dreamyFloor(g, R, kind, col, seed, WALL_T)) { g.restore(); return; }
  const line = (u0, z0, u1, z1, c, w) => { const a = P(u0, 1, z0), b = P(u1, 1, z1); g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); };
  if (kind === 'boards') { for (let u = 0.07; u < 1; u += 0.07) line(u, 0, u, 1, 'rgba(50,28,15,.28)', 0.7); for (let i = 0; i < 26; i++) { const u = Math.floor(R2() * 14) * 0.07, z = R2(); line(u, z, u + 0.07, z, 'rgba(50,28,15,.22)', 0.6); } }
  else if (kind === 'checker') { for (let i = 0; i < 10; i++) for (let j = 0; j < 6; j++) if ((i + j) % 2) rFill(g, [P(i / 10, 1, j / 6), P((i + 1) / 10, 1, j / 6), P((i + 1) / 10, 1, (j + 1) / 6), P(i / 10, 1, (j + 1) / 6)], dark); }
  else if (kind === 'tiles') { for (let u = 0; u <= 1; u += 1 / 9) line(u, 0, u, 1, 'rgba(255,255,255,.35)', 0.7); for (let z = 0; z <= 1; z += 1 / 5) line(0, z, 1, z, 'rgba(255,255,255,.35)', 0.7); }
  else if (kind === 'carpet') { g.fillStyle = 'rgba(255,255,255,.06)'; const a = P(0, 1, 1), b = P(1, 1, 0); for (let i = 0; i < 500; i++) g.fillRect(a[0] + R2() * (b[0] - a[0]), a[1] + R2() * (b[1] - a[1]), 1, 1); }
  else if (kind === 'herring') { for (let i = 0; i < 18; i++) for (let j = 0; j < 8; j++) { const u = i / 18, z = j / 8, d = (i + j) % 2 ? 1 : -1; line(u, z, u + 1 / 18, z + d * 0.06 + 0.06, 'rgba(50,28,15,.25)', 0.6); } }
  else if (kind === 'concrete') { g.fillStyle = 'rgba(0,0,0,.06)'; const a = P(0, 1, 1), b = P(1, 1, 0); for (let i = 0; i < 60; i++) { g.beginPath(); g.arc(a[0] + R2() * (b[0] - a[0]), a[1] + R2() * (b[1] - a[1]), 1 + R2() * 4, 0, 7); g.fill(); } line(0.5, 0, 0.5, 1, 'rgba(0,0,0,.15)', 0.6); }
  g.restore();
}
function paintLight(g, R, kind, night, lamps) {
  const P = R.P, all = [P(0, 0, 0), P(1, 0, 0), P(1, 1, 0), P(0, 1, 0)], [a, , c] = [all[0], all[1], all[2]];
  g.save(); rPoly(g, all); g.clip();
  if (typeof dreamyLight === 'function') dreamyLight(g, R, kind, night, WALL_T, a, c);
  const dimK = (night ? 0.38 : 0) + (kind === 'dim' ? 0.22 : 0) + (kind === 'neon' ? 0.18 : 0);
  if (dimK) { g.fillStyle = `rgba(14,8,26,${dimK})`; g.fillRect(a[0], a[1], c[0] - a[0], c[1] - a[1]); }
  if (kind === 'day' && !night) { const gr = g.createLinearGradient(a[0], a[1], c[0], c[1]); gr.addColorStop(0, 'rgba(255,255,240,.22)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(a[0], a[1], c[0] - a[0], c[1] - a[1]); }
  if (kind === 'neon') { g.globalCompositeOperation = 'lighter'; const gr = g.createLinearGradient(a[0], 0, c[0], 0); gr.addColorStop(0, 'rgba(255,47,210,.2)'); gr.addColorStop(.5, 'rgba(138,92,255,.06)'); gr.addColorStop(1, 'rgba(0,229,255,.2)'); g.fillStyle = gr; g.fillRect(a[0], a[1], c[0] - a[0], c[1] - a[1]); g.globalCompositeOperation = 'source-over';
    g.strokeStyle = 'rgba(255,47,210,.8)'; g.lineWidth = 1.6; g.shadowColor = '#ff2fd2'; g.shadowBlur = 8; const t1 = P(0.02, 0.03, 1), t2 = P(0.98, 0.03, 1); g.beginPath(); g.moveTo(t1[0], t1[1]); g.lineTo(t2[0], t2[1]); g.stroke(); g.shadowBlur = 0; }
  const warmA = kind === 'clear' ? 0.12 : kind === 'warm' ? 0.34 : kind === 'dim' ? 0.42 : kind === 'neon' ? 0.15 : 0.18;
  lamps.forEach(([x, y, r]) => glow(g, x, y, r * (night ? 1.25 : 1), 'rgba(255,190,110,A)', warmA * (night ? 1.3 : 1)));
  g.restore();
}

// ---------------------------------------------------------------- the furniture
// floor items: w (px across), h (px tall), d (depth, 0..1 of the room). wall items: w and h in px on the back wall.
const ITEMS = {
  bed: { name: 'Bed', type: 'floor', w: 104, h: 30, d: 0.5, cat: 'Sleep', draw(g, R, b, o) {
    const { u0, u1, z0, z1 } = b, frame = o.it.frame || '#8a5a3b', H = (px) => 1 - px / R.h, du = u1 - u0;
    rShadow(g, R, u0, u1, z0, z1, 0.38);
    iBox(g, R, u0, u1, H(12), 1, z0, z1, frame, { grad: true, mat: 'wood' });                                                   // base
    iBox(g, R, u0 + .006, u1 - .006, H(20), H(12), z0 + .01, z1 - .01, '#f6efe2');                                // mattress
    // the headboard: a rounded wooden panel at the head end
    { const a = R.P(u0, H(44), z1), b2 = R.P(u0, 1, z1), c = R.P(u0, 1, z0), d = R.P(u0, H(44), z0), e = R.P(u0 + .028, H(44), z0); g.beginPath(); g.moveTo(b2[0], b2[1]); g.lineTo(a[0], a[1] + 6); g.quadraticCurveTo(a[0], a[1], (a[0] + d[0]) / 2, (a[1] + d[1]) / 2 - 3); g.quadraticCurveTo(d[0], d[1], d[0], d[1] + 6); g.lineTo(c[0], c[1]); g.closePath();
      g.fillStyle = ishade(frame, -.08); g.fill(); g.strokeStyle = IL; g.lineWidth = .9; g.stroke(); g.fillStyle = ishade(frame, .15); g.beginPath(); g.moveTo(d[0], d[1] + 6); g.quadraticCurveTo(d[0], d[1], e[0], e[1]); g.lineTo(e[0], c[1]); g.lineTo(c[0], c[1]); g.closePath(); g.fill(); g.stroke(); }
    // pillows: soft, squashed, a little crease
    [[z1 - .14, '#fffaf0'], [z0 + .16, '#f4b6c8']].forEach(([z, pc]) => { const p = R.P(u0 + .07, H(20), z), s = R.S(z); g.beginPath(); g.ellipse(p[0], p[1] - 3.5 * s, 11 * s, 5 * s, -.08, 0, 7); g.fillStyle = pc; g.fill(); g.strokeStyle = IL; g.lineWidth = .8; g.stroke(); g.strokeStyle = 'rgba(0,0,0,.12)'; g.beginPath(); g.moveTo(p[0] - 5 * s, p[1] - 3 * s); g.quadraticCurveTo(p[0], p[1] - 1 * s, p[0] + 5 * s, p[1] - 3.5 * s); g.stroke(); });
    // the duvet folded back from the pillows, with a pattern
    const qu0 = u0 + du * .3, qc = o.it.col || '#2f6f73';
    const top = [R.P(qu0, H(23), z1 - .01), R.P(u1 - .004, H(23), z1 - .01), R.P(u1 - .004, H(23), z0 - .012), R.P(qu0, H(23), z0 - .012)]; rFill(g, top, ishade(qc, .15), IL, .8);
    const fr = iBox(g, R, qu0, u1 - .004, H(23), H(9), z0 - .012, z0 - .011, qc); onQuad(g, fr, (x, y, w, h) => { g.fillStyle = 'rgba(255,255,255,.25)'; for (let i = 0; i < w; i += 7) g.fillRect(x + i, y, 3, h); });
    onQuad(g, top, (x, y, w, h) => { g.fillStyle = 'rgba(255,255,255,.18)'; for (let i = 0; i < w + h; i += 7) g.fillRect(x + i - h, y, 3, h * 2); });
    { const a = R.P(qu0, H(23), z1), c = R.P(qu0, H(23), z0); g.strokeStyle = '#f6efe2'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(c[0], c[1]); g.stroke(); }     // folded sheet edge
    // a little plush on the pillow
    const p = R.P(u0 + .07, H(26), z1 - .14), s = R.S(z1 - .14); g.fillStyle = '#c9a46a'; g.beginPath(); g.arc(p[0] + 6 * s, p[1] - 4 * s, 4 * s, 0, 7); g.fill(); g.beginPath(); g.arc(p[0] + 3 * s, p[1] - 8 * s, 1.8 * s, 0, 7); g.arc(p[0] + 9 * s, p[1] - 8 * s, 1.8 * s, 0, 7); g.fill(); g.fillStyle = '#222'; g.fillRect(p[0] + 4.4 * s, p[1] - 5 * s, .8 * s, .8 * s); g.fillRect(p[0] + 6.8 * s, p[1] - 5 * s, .8 * s, .8 * s);
    o.bed = R.P(u0 + du * .3, H(20), (z0 + z1) / 2); } },
  wardrobe: { name: 'Wardrobe', type: 'floor', w: 46, h: 76, d: 0.22, cat: 'Store', draw(g, R, b, o) {
    const { u0, u1, v0, z0, z1 } = b, W_ = typeof WARDROBE_STYLES !== 'undefined' && WARDROBE_STYLES[window.LOCIN_WARDROBE], col = W_ ? W_[2] : (o.it.col || '#b5763d'), open = 0.35;
    rShadow(g, R, u0, u1, z0, z1, 0.4);
    const f = iBox(g, R, u0, u1, v0, 1 - 4 / R.h, z0, z1, col, { grad: true, mat: 'wood' });
    iBox(g, R, u0 - 0.006, u1 + 0.006, v0 - 4 / R.h, v0, z0 - 0.01, z1, ishade(col, -0.15));
    [u0 + 0.01, u1 - 0.01].forEach((u) => { const p = R.P(u, 1, z0 + 0.03); g.fillStyle = '#3a2618'; g.fillRect(p[0] - 1.5, p[1] - 4, 3, 4); });
    onQuad(g, f, (x, y, w, h) => { // left door shut, right door ajar showing clothes
      g.fillStyle = 'rgba(255,255,255,.08)'; g.fillRect(x + 3, y + 3, w / 2 - 5, h - 6);
      g.fillStyle = '#2a1a12'; g.fillRect(x + w / 2, y + 2, w / 2 - 2, h - 4);
      const cl = ['#ff6a00', '#39c9a7', '#ff2fd2', '#f2c14e', '#3d5a8a']; g.strokeStyle = '#d9d4cb'; g.lineWidth = .6; g.beginPath(); g.moveTo(x + w / 2, y + 6); g.lineTo(x + w - 2, y + 6); g.stroke();
      cl.forEach((c, i) => { const xx = x + w / 2 + 2 + i * (w / 2 - 4) / 5; g.fillStyle = c; g.beginPath(); g.moveTo(xx, y + 7); g.lineTo(xx + 3, y + 7); g.lineTo(xx + 4, y + h * .6 - (i % 2) * 8); g.lineTo(xx - 1, y + h * .6 - (i % 2) * 8); g.fill(); });
      g.fillStyle = ishade(col, 0.1); g.beginPath(); g.moveTo(x + w / 2, y + 1); g.lineTo(x + w / 2 + w * open * .5, y - 2); g.lineTo(x + w / 2 + w * open * .5, y + h + 2); g.lineTo(x + w / 2, y + h - 1); g.fill(); g.strokeStyle = IL; g.lineWidth = .8; g.stroke();
      g.fillStyle = '#e9c46a'; g.beginPath(); g.arc(x + w / 2 - 3, y + h * .5, 1.3, 0, 7); g.fill(); });
    // a hatbox on top
    const tp = R.P((u0 + u1) / 2, v0 - 4 / R.h, (z0 + z1) / 2), s = R.S((z0 + z1) / 2); g.fillStyle = '#e7a6b9'; g.beginPath(); g.ellipse(tp[0], tp[1] - 5 * s, 9 * s, 3 * s, 0, 0, 7); g.fill(); g.fillRect(tp[0] - 9 * s, tp[1] - 5 * s, 18 * s, 5 * s); g.strokeStyle = IL; g.lineWidth = .7; g.strokeRect(tp[0] - 9 * s, tp[1] - 5 * s, 18 * s, 5 * s);
  } },
  bookshelf: { name: 'Bookshelf', type: 'floor', w: 52, h: 80, d: 0.18, cat: 'Store', draw(g, R, b, o) {
    const { u0, u1, v0, z0, z1 } = b, col = o.it.col || '#6b4a32';
    rShadow(g, R, u0, u1, z0, z1, 0.4);
    const back = quad(R, u0, u1, v0, 1, z1 - 0.01); rFill(g, back, ishade(col, -0.45));
    const f = quad(R, u0, u1, v0, 1, z0), [a, bb, , d] = f, x = a[0], y = a[1], w = bb[0] - a[0], h = d[1] - a[1], n = 4;
    for (let i = 0; i < n; i++) { const sy = y + 3 + (i + 1) * (h - 6) / n; books(g, x + 3, sy - 1.2, w - 6, (h - 6) / n - 3, (o.it.seed || 7) * 13 + i, R.S(z0));
      if (i === 1) { plant(g, x + w - 7, sy - 1, 0.5); } if (i === 3) { g.fillStyle = '#c9a14f'; g.beginPath(); g.arc(x + w - 8, sy - 4, 3, 0, 7); g.fill(); }
      g.fillStyle = col; g.fillRect(x + 1, sy - 1.2, w - 2, 2.4); g.strokeStyle = IL; g.lineWidth = .5; g.strokeRect(x + 1, sy - 1.2, w - 2, 2.4); }
    // frame
    g.strokeStyle = IL; g.lineWidth = 1; g.fillStyle = col; [[x, y, 3, h], [x + w - 3, y, 3, h], [x, y, w, 3]].forEach(([a1, b1, c1, d1]) => { g.fillRect(a1, b1, c1, d1); g.strokeRect(a1, b1, c1, d1); });
    iBox(g, R, u0, u1, v0, v0 + 3 / R.h, z0, z1, ishade(col, 0.1));
    (o.it.spots ? o.spots : []);
  } },
  armchair: { name: 'Armchair', type: 'floor', w: 40, h: 34, d: 0.26, cat: 'Sit', draw(g, R, b, o) {
    const { u0, u1, z0, z1 } = b, c = o.it.col || '#2d6669', H = (px) => 1 - px / R.h, du = (u1 - u0);
    rShadow(g, R, u0, u1, z0, z1, 0.4);
    iBox(g, R, u0 + du * .1, u1 - du * .1, H(34), H(10), z1 - 0.07, z1, c, { grad: true, mat: 'fabric' });
    iBox(g, R, u0 + du * .12, u1 - du * .12, H(14), H(4), z0 + 0.02, z1 - 0.06, ishade(c, 0.12), { mat: 'fabric' });
    iBox(g, R, u0, u0 + du * .16, H(22), H(3), z0, z1, ishade(c, -0.08), { grad: true, mat: 'fabric' }); iBox(g, R, u1 - du * .16, u1, H(22), H(3), z0, z1, ishade(c, -0.08), { grad: true, mat: 'fabric' });
    iBox(g, R, u0 + du * .2, u0 + du * .55, H(24), H(14), z1 - 0.12, z1 - 0.07, '#f2c14e');                                      // cushion
    const throwQ = quad(R, u0 + du * .55, u1 - du * .16, H(31), H(12), z1 - 0.071); rFill(g, throwQ, '#efe3cc', IL, .6); onQuad(g, throwQ, (x, y, w, h) => { g.fillStyle = 'rgba(198,90,46,.5)'; for (let i = 0; i < h; i += 4) g.fillRect(x, y + i, w, 1.5); });
    [u0 + du * .08, u1 - du * .08].forEach((u) => { const p = R.P(u, 1, z0 + .02); g.fillStyle = '#3a2618'; g.fillRect(p[0] - 1, p[1] - 3, 2, 3); });
  } },
  couch: { name: 'Couch', type: 'floor', w: 96, h: 32, d: 0.28, cat: 'Sit', draw(g, R, b, o) {
    const { u0, u1, z0, z1 } = b, c = o.it.col || '#7a3cc4', H = (px) => 1 - px / R.h, du = u1 - u0;
    rShadow(g, R, u0, u1, z0, z1, 0.4);
    iBox(g, R, u0 + du * .05, u1 - du * .05, H(32), H(10), z1 - 0.08, z1, c, { grad: true, mat: 'fabric' });
    for (let i = 0; i < 3; i++) iBox(g, R, u0 + du * (.09 + i * .275), u0 + du * (.09 + (i + 1) * .275) - .004, H(14), H(4), z0 + 0.02, z1 - 0.07, ishade(c, 0.12), { mat: 'fabric' });
    iBox(g, R, u0, u0 + du * .08, H(22), H(3), z0, z1, ishade(c, -0.1), { grad: true, mat: 'fabric' }); iBox(g, R, u1 - du * .08, u1, H(22), H(3), z0, z1, ishade(c, -0.1), { grad: true, mat: 'fabric' });
    [['#f2c14e', .14], ['#ff9ad5', .26], ['#39c9a7', .72]].forEach(([pc, at]) => iBox(g, R, u0 + du * at, u0 + du * (at + .1), H(25), H(14), z1 - 0.13, z1 - 0.08, pc));
  } },
  beanbag: { name: 'Beanbag', type: 'floor', w: 34, h: 20, d: 0.2, cat: 'Sit', draw(g, R, b, o) {
    const { u0, u1, z0, z1 } = b, p = R.P((u0 + u1) / 2, 1, (z0 + z1) / 2), s = R.S((z0 + z1) / 2), c = o.it.col || '#ff6a00';
    g.save(); g.filter = 'blur(3px)'; g.fillStyle = 'rgba(20,10,5,.35)'; g.beginPath(); g.ellipse(p[0], p[1], 19 * s, 5 * s, 0, 0, 7); g.fill(); g.restore();
    g.beginPath(); g.moveTo(p[0] - 18 * s, p[1]); g.bezierCurveTo(p[0] - 20 * s, p[1] - 16 * s, p[0] - 4 * s, p[1] - 24 * s, p[0] + 6 * s, p[1] - 18 * s); g.bezierCurveTo(p[0] + 18 * s, p[1] - 14 * s, p[0] + 20 * s, p[1] - 4 * s, p[0] + 16 * s, p[1]); g.closePath();
    const gr = g.createLinearGradient(p[0], p[1] - 22 * s, p[0], p[1]); gr.addColorStop(0, ishade(c, .2)); gr.addColorStop(1, ishade(c, -.25)); g.fillStyle = gr; g.fill(); g.strokeStyle = IL; g.lineWidth = .9; g.stroke();
    g.strokeStyle = 'rgba(0,0,0,.2)'; g.beginPath(); g.moveTo(p[0] - 6 * s, p[1] - 12 * s); g.quadraticCurveTo(p[0], p[1] - 8 * s, p[0] + 8 * s, p[1] - 11 * s); g.stroke();
  } },
  rug: { name: 'Rug', type: 'floor', w: 90, h: 1, d: 0.42, cat: 'Decor', flat: true, draw(g, R, b, o) {
    const { u0, u1, z0, z1 } = b, q = [R.P(u0, 1, z0), R.P(u1, 1, z0), R.P(u1, 1, z1), R.P(u0, 1, z1)], c = o.it.col || '#c65a2e';
    rFill(g, q, c, IL, .7); onQuad(g, [q[3], q[2], q[1], q[0]], () => {}); g.save(); rPoly(g, q); g.clip();
    const P = R.P; for (let i = 1; i < 5; i++) { const k = i / 5; rFill(g, [P(u0 + (u1 - u0) * k * .5, 1, z0 + (z1 - z0) * k * .5), P(u1 - (u1 - u0) * k * .5, 1, z0 + (z1 - z0) * k * .5), P(u1 - (u1 - u0) * k * .5, 1, z1 - (z1 - z0) * k * .5), P(u0 + (u1 - u0) * k * .5, 1, z1 - (z1 - z0) * k * .5)], i % 2 ? '#f2e6cf' : ishade(c, i > 2 ? -.2 : .1)); }
    g.restore(); g.strokeStyle = '#f2e6cf'; g.lineWidth = .8; for (let i = 0; i <= 16; i++) { const a = P(u0 + (u1 - u0) * i / 16, 1, z0); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(a[0], a[1] + 2.5); g.stroke(); }
  } },
  lamp: { name: 'Floor lamp', type: 'floor', w: 22, h: 70, d: 0.1, cat: 'Light', draw(g, R, b, o) {
    const { u0, u1, z0, z1 } = b, p = R.P((u0 + u1) / 2, 1, (z0 + z1) / 2), s = R.S((z0 + z1) / 2), top = p[1] - 64 * s, c = o.it.col || '#f2e2c2';
    g.fillStyle = '#2a2a30'; g.beginPath(); g.ellipse(p[0], p[1], 7 * s, 2 * s, 0, 0, 7); g.fill(); g.strokeStyle = '#2a2a30'; g.lineWidth = 1.6 * s; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(p[0], top + 10 * s); g.stroke();
    g.beginPath(); g.moveTo(p[0] - 6 * s, top); g.lineTo(p[0] + 6 * s, top); g.lineTo(p[0] + 10 * s, top + 13 * s); g.lineTo(p[0] - 10 * s, top + 13 * s); g.closePath(); g.fillStyle = c; g.fill(); g.strokeStyle = IL; g.lineWidth = .8; g.stroke();
    o.lamps.push([p[0], top + 12 * s, 70 * s]);
  } },
  plant: { name: 'Big plant', type: 'floor', w: 30, h: 56, d: 0.14, cat: 'Decor', draw(g, R, b, o) {
    const { u0, u1, z0, z1 } = b, p = R.P((u0 + u1) / 2, 1, (z0 + z1) / 2), s = R.S((z0 + z1) / 2), pot = o.it.col || '#c26a43';
    g.save(); g.filter = 'blur(2px)'; g.fillStyle = 'rgba(20,10,5,.3)'; g.beginPath(); g.ellipse(p[0] + 2, p[1], 12 * s, 3 * s, 0, 0, 7); g.fill(); g.restore();
    g.beginPath(); g.moveTo(p[0] - 9 * s, p[1] - 16 * s); g.lineTo(p[0] + 9 * s, p[1] - 16 * s); g.lineTo(p[0] + 7 * s, p[1]); g.lineTo(p[0] - 7 * s, p[1]); g.closePath(); g.fillStyle = pot; g.fill(); g.strokeStyle = IL; g.lineWidth = .8; g.stroke();
    g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(p[0] - 9 * s, p[1] - 16 * s, 18 * s, 2.5 * s);
    [[-.9, 26, '#3f7a4c'], [-.45, 34, '#4f8f5a'], [0, 40, '#3f7a4c'], [.4, 33, '#5aa069'], [.85, 27, '#4f8f5a'], [-.2, 22, '#5aa069']].forEach(([a, L, c]) => { g.save(); g.translate(p[0], p[1] - 16 * s); g.rotate(a); g.strokeStyle = '#3a6a3a'; g.lineWidth = .8; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -L * .6 * s); g.stroke();
      g.beginPath(); g.ellipse(0, -L * .7 * s, 6 * s, L * .32 * s, 0, 0, 7); g.fillStyle = c; g.fill(); g.strokeStyle = 'rgba(20,40,20,.5)'; g.stroke(); g.strokeStyle = 'rgba(255,255,255,.25)'; g.beginPath(); g.moveTo(0, -L * .4 * s); g.lineTo(0, -L * s); g.stroke(); g.restore(); });
  } },
  snacks: { name: 'Snack table', type: 'floor', w: 40, h: 26, d: 0.2, cat: 'Snacks', draw(g, R, b, o) {
    const { u0, u1, z0, z1 } = b, H = (px) => 1 - px / R.h, c = o.it.col || '#e9c46a';
    rShadow(g, R, u0, u1, z0, z1, 0.3);
    [[u0 + .01, z0 + .02], [u1 - .02, z0 + .02], [u0 + .01, z1 - .03], [u1 - .02, z1 - .03]].forEach(([u, z]) => iBox(g, R, u, u + .012, H(24), 1, z, z + .015, '#5a3a24'));
    iBox(g, R, u0, u1, H(26), H(23), z0, z1, c);
    const at = (u, z) => R.P(u0 + (u1 - u0) * u, H(26), z0 + (z1 - z0) * z), s = R.S((z0 + z1) / 2);
    { const p = at(.3, .5); g.fillStyle = '#f6efe2'; g.beginPath(); g.ellipse(p[0], p[1] - 1 * s, 8 * s, 2.6 * s, 0, 0, 7); g.fill(); g.strokeStyle = IL; g.lineWidth = .6; g.stroke();
      [['#d6455d', -4, -3], ['#f2c14e', 0, -4.5], ['#5aa069', 4, -3], ['#ff9ad5', -1, -6.5]].forEach(([fc, dx, dy]) => { g.fillStyle = fc; g.beginPath(); g.arc(p[0] + dx * s, p[1] + dy * s, 2.6 * s, 0, 7); g.fill(); }); }  // fruit bowl
    { const p = at(.72, .4); g.fillStyle = '#ff6a00'; g.beginPath(); g.moveTo(p[0] - 4 * s, p[1]); g.lineTo(p[0] - 5 * s, p[1] - 12 * s); g.lineTo(p[0] + 5 * s, p[1] - 13 * s); g.lineTo(p[0] + 4 * s, p[1]); g.fill(); g.fillStyle = '#ffe14d'; g.beginPath(); g.arc(p[0], p[1] - 7 * s, 2.4 * s, 0, 7); g.fill(); g.fillStyle = '#c94'; for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(p[0] - 3 * s + i * 3 * s, p[1] - 13.5 * s, 1.6 * s, 0, 7); g.fill(); } }  // chips
    { const p = at(.88, .75); g.fillStyle = '#2f9fd6'; g.fillRect(p[0] - 1.8 * s, p[1] - 7 * s, 3.6 * s, 7 * s); g.fillStyle = '#d9d4cb'; g.fillRect(p[0] - 1.8 * s, p[1] - 7.5 * s, 3.6 * s, 1 * s); }  // soda can
    { const p = at(.55, .85); g.fillStyle = '#f4b6c8'; g.beginPath(); g.ellipse(p[0], p[1] - 1.5 * s, 4 * s, 1.8 * s, 0, 0, 7); g.fill(); g.fillStyle = '#c8865a'; g.beginPath(); g.ellipse(p[0], p[1] - .5 * s, 4 * s, 1.6 * s, 0, 0, Math.PI); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(p[0], p[1] - 1.6 * s, 1 * s, 0, 7); g.fill(); }  // donut
  } },
  kitchen: { name: 'Kitchen counter', type: 'floor', w: 96, h: 34, d: 0.24, cat: 'Snacks', draw(g, R, b, o) {
    const { u0, u1, z0, z1 } = b, H = (px) => 1 - px / R.h, c = o.it.col || '#2f6f73', du = u1 - u0, t = o.t;
    rShadow(g, R, u0, u1, z0, z1, 0.35);
    const f = iBox(g, R, u0, u1, H(32), 1, z0, z1, c, { grad: true });
    onQuad(g, f, (x, y, w, h) => { g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = .7; for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(x + w * i / 4, y + 3); g.lineTo(x + w * i / 4, y + h); g.stroke(); } g.fillStyle = '#e9c46a'; for (let i = 0; i < 4; i++) g.fillRect(x + w * (i + .5) / 4 - 2, y + 7, 4, 1.4);
      g.fillStyle = '#1f1f26'; g.fillRect(x + w * .52, y + h * .4, w * .22, h * .45); g.fillStyle = 'rgba(255,120,40,.35)'; g.fillRect(x + w * .54, y + h * .5, w * .18, h * .3); });   // oven window
    iBox(g, R, u0 - .005, u1 + .005, H(35), H(32), z0 - .01, z1, '#e9e4dc');                                                   // worktop
    const top = (u, z) => R.P(u0 + du * u, H(35), z0 + (z1 - z0) * z), s = R.S(z0 + .1);
    { const p = top(.62, .5); g.fillStyle = '#2a2a30'; [[-6, 0], [6, 0]].forEach(([dx]) => { g.beginPath(); g.ellipse(p[0] + dx * s, p[1], 4.5 * s, 1.4 * s, 0, 0, 7); g.fill(); });
      g.fillStyle = '#d6455d'; g.fillRect(p[0] - 10 * s, p[1] - 8 * s, 8 * s, 7 * s); g.strokeStyle = IL; g.lineWidth = .6; g.strokeRect(p[0] - 10 * s, p[1] - 8 * s, 8 * s, 7 * s); g.fillStyle = '#a3203a'; g.fillRect(p[0] - 11 * s, p[1] - 9 * s, 10 * s, 1.5 * s);
      for (let i = 0; i < 3; i++) { const k = (t * .5 + i / 3) % 1; g.globalAlpha = .45 * (1 - k); g.fillStyle = '#fff'; g.beginPath(); g.arc(p[0] - 6 * s + Math.sin(k * 6 + i) * 2, p[1] - 11 * s - k * 14 * s, (1.5 + k * 3) * s, 0, 7); g.fill(); } g.globalAlpha = 1; }   // steaming pot
    // jars of cookies and candy
    [['#c8865a', .12], ['#ff9ad5', .22], ['#f2c14e', .32]].forEach(([jc, u], i) => { const p = top(u, .6); g.fillStyle = 'rgba(220,240,255,.55)'; g.fillRect(p[0] - 3.5 * s, p[1] - 10 * s, 7 * s, 10 * s); g.fillStyle = jc; const R2 = hashR(i + 5); for (let k = 0; k < 6; k++) { g.beginPath(); g.arc(p[0] - 2 * s + R2() * 4 * s, p[1] - 1.5 * s - R2() * 6 * s, 1.3 * s, 0, 7); g.fill(); } g.fillStyle = '#5a3a24'; g.fillRect(p[0] - 3.8 * s, p[1] - 11.5 * s, 7.6 * s, 2 * s); g.strokeStyle = IL; g.lineWidth = .5; g.strokeRect(p[0] - 3.5 * s, p[1] - 10 * s, 7 * s, 10 * s); });
    { const p = top(.88, .5); g.fillStyle = '#f6efe2'; g.beginPath(); g.ellipse(p[0], p[1] - 1 * s, 6 * s, 2 * s, 0, 0, 7); g.fill(); g.fillStyle = '#e8b04a'; g.beginPath(); g.ellipse(p[0], p[1] - 3 * s, 4.5 * s, 2.4 * s, 0, Math.PI, 7); g.fill(); g.strokeStyle = 'rgba(120,60,20,.6)'; g.lineWidth = .5; for (let k = -2; k <= 2; k += 2) { g.beginPath(); g.moveTo(p[0] + k * s, p[1] - 5 * s); g.lineTo(p[0] + (k + 1) * s, p[1] - 2 * s); g.stroke(); } }  // bread loaf
  } },
  fridge: { name: 'Fridge', type: 'floor', w: 34, h: 74, d: 0.22, cat: 'Snacks', draw(g, R, b, o) {
    const { u0, u1, v0, z0, z1 } = b, c = o.it.col || '#9fd8cb';
    rShadow(g, R, u0, u1, z0, z1, 0.4);
    const f = iBox(g, R, u0, u1, v0, 1, z0, z1, c, { grad: true });
    onQuad(g, f, (x, y, w, h) => { g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(x + 2, y + 2, 3, h - 4); g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = .8; g.beginPath(); g.moveTo(x, y + h * .34); g.lineTo(x + w, y + h * .34); g.stroke();
      g.fillStyle = '#d9d4cb'; g.fillRect(x + w - 5, y + 6, 2, h * .2); g.fillRect(x + w - 5, y + h * .4, 2, h * .25);
      [['#ff2fd2', .3, .5], ['#f2c14e', .6, .55], ['#39c9a7', .4, .7], ['#ff6a00', .7, .78]].forEach(([mc, a, bb]) => { g.fillStyle = mc; g.beginPath(); g.arc(x + w * a, y + h * bb, 1.6, 0, 7); g.fill(); });
      g.fillStyle = '#fff'; g.save(); g.translate(x + w * .3, y + h * .52); g.rotate(-.12); g.fillRect(0, 0, w * .32, h * .14); g.fillStyle = '#7fb0d8'; g.fillRect(1, 1, w * .32 - 2, h * .09); g.restore(); });   // a photo under a magnet
  } },
  desk: { name: 'Desk & computer', type: 'floor', w: 72, h: 30, d: 0.24, cat: 'Fun', draw(g, R, b, o) {
    const { u0, u1, z0, z1 } = b, H = (px) => 1 - px / R.h, du = u1 - u0, c = o.it.col || '#b5763d', t = o.t;
    rShadow(g, R, u0, u1, z0, z1, 0.3);
    iBox(g, R, u0, u0 + du * .08, H(28), 1, z0, z1, ishade(c, -.1)); iBox(g, R, u1 - du * .3, u1, H(28), 1, z0, z1, ishade(c, -.05), { grad: true });
    iBox(g, R, u0 - .005, u1 + .005, H(31), H(28), z0 - .01, z1, c);
    const p = R.P(u0 + du * .42, H(31), (z0 + z1) * .5 + .03), s = R.S((z0 + z1) / 2);   // a chunky retro monitor showing green code
    g.fillStyle = '#d9d4cb'; g.fillRect(p[0] - 3 * s, p[1] - 4 * s, 6 * s, 4 * s); g.fillStyle = '#e9e4dc'; g.fillRect(p[0] - 14 * s, p[1] - 26 * s, 28 * s, 22 * s); g.strokeStyle = IL; g.lineWidth = .8; g.strokeRect(p[0] - 14 * s, p[1] - 26 * s, 28 * s, 22 * s);
    g.fillStyle = '#0c140f'; g.fillRect(p[0] - 11 * s, p[1] - 23.5 * s, 22 * s, 15 * s); g.fillStyle = '#39ff14'; for (let i = 0; i < 6; i++) { const w2 = (4 + ((i * 7 + Math.floor(t * 2)) % 9)) * s; g.fillRect(p[0] - 9.5 * s + (i % 3 === 2 ? 3 * s : 0), p[1] - 21.5 * s + i * 2.2 * s, w2, .9 * s); }
    glow(g, p[0], p[1] - 16 * s, 18 * s, 'rgba(57,255,20,A)', .18);
    g.fillStyle = '#d9d4cb'; g.fillRect(p[0] - 12 * s, p[1] - 1.5 * s, 18 * s, 2.5 * s); g.fillStyle = '#ff6a00'; g.fillRect(p[0] + 12 * s, p[1] - 6 * s, 4 * s, 5 * s);   // keyboard, mug
    // a little stool tucked in
    const q = R.P(u0 + du * .42, 1, z0 - .02); g.fillStyle = '#ff2fd2'; g.fillRect(q[0] - 7 * s, q[1] - 14 * s, 14 * s, 3 * s); g.fillStyle = '#2a2a30'; g.fillRect(q[0] - 1 * s, q[1] - 12 * s, 2 * s, 12 * s);
  } },
  records: { name: 'Record player', type: 'floor', w: 46, h: 30, d: 0.2, cat: 'Fun', draw(g, R, b, o) {
    const { u0, u1, z0, z1 } = b, H = (px) => 1 - px / R.h, du = u1 - u0, c = o.it.col || '#5a3b24', t = o.t;
    rShadow(g, R, u0, u1, z0, z1, 0.35);
    const f = iBox(g, R, u0, u1, H(26), 1, z0, z1, c, { grad: true });
    onQuad(g, f, (x, y, w, h) => { for (let i = 0; i < 9; i++) { g.fillStyle = BOOKC[(i * 5) % BOOKC.length]; g.fillRect(x + 3 + i * (w - 6) / 9, y + 4, (w - 6) / 9 - .6, h - 7); } });
    const p = R.P(u0 + du * .45, H(26), (z0 + z1) / 2), s = R.S((z0 + z1) / 2);
    g.fillStyle = '#e9e4dc'; g.beginPath(); g.ellipse(p[0], p[1] - 1.5 * s, 14 * s, 4 * s, 0, 0, 7); g.fill(); g.fillStyle = '#111'; g.beginPath(); g.ellipse(p[0], p[1] - 2.5 * s, 11 * s, 3.2 * s, 0, 0, 7); g.fill();
    g.fillStyle = '#ff2fd2'; g.beginPath(); g.ellipse(p[0], p[1] - 2.5 * s, 3 * s, 1 * s, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = .5; g.beginPath(); g.ellipse(p[0], p[1] - 2.5 * s, 8 * s, 2.3 * s, 0, t * 4, t * 4 + 1); g.stroke();
    g.strokeStyle = '#c9ced8'; g.lineWidth = 1 * s; g.beginPath(); g.moveTo(p[0] + 13 * s, p[1] - 3 * s); g.lineTo(p[0] + 6 * s, p[1] - 4 * s); g.stroke();
    for (let i = 0; i < 2; i++) { const k = (t * .4 + i * .5) % 1; g.globalAlpha = 1 - k; g.fillStyle = '#ffe14d'; g.font = `${7 * s}px sans-serif`; g.fillText('♪', p[0] - 8 * s + k * 6 * s, p[1] - 10 * s - k * 16 * s); } g.globalAlpha = 1;
  } },
  fishtank: { name: 'Fish tank', type: 'floor', w: 52, h: 46, d: 0.18, cat: 'Fun', draw(g, R, b, o) {
    const { u0, u1, z0, z1 } = b, H = (px) => 1 - px / R.h, du = u1 - u0, t = o.t;
    rShadow(g, R, u0, u1, z0, z1, 0.35);
    iBox(g, R, u0, u1, H(20), 1, z0, z1, o.it.col || '#2a2a30', { grad: true });
    const tank = quad(R, u0 + .004, u1 - .004, H(46), H(20), z0 + .02); const gr = g.createLinearGradient(0, tank[0][1], 0, tank[2][1]); gr.addColorStop(0, 'rgba(120,220,255,.75)'); gr.addColorStop(1, 'rgba(30,120,170,.9)'); rFill(g, tank, gr, IL, .9);
    onQuad(g, tank, (x, y, w, h) => { g.fillStyle = '#e9d6a8'; g.fillRect(x, y + h - 4, w, 4); [.2, .7].forEach((k, i) => { g.strokeStyle = '#3f8a57'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x + w * k, y + h - 3); for (let j = 1; j < 6; j++) g.lineTo(x + w * k + Math.sin(t * 2 + j + i) * 2, y + h - 3 - j * h * .12); g.stroke(); });
      [['#ff6a00', .3, 1], ['#ffe14d', .6, -1], ['#ff2fd2', .45, 1]].forEach(([fc, yy, dir], i) => { const fx = x + w * (.5 + .38 * Math.sin(t * (.6 + i * .2) + i * 2)) , fy = y + h * yy + Math.sin(t * 1.5 + i) * 2, f2 = Math.cos(t * (.6 + i * .2) + i * 2) > 0 ? 1 : -1;
        g.fillStyle = fc; g.beginPath(); g.ellipse(fx, fy, 3.4, 2, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(fx - f2 * 3, fy); g.lineTo(fx - f2 * 6, fy - 2); g.lineTo(fx - f2 * 6, fy + 2); g.fill(); g.fillStyle = '#111'; g.fillRect(fx + f2 * 1.5 - .5, fy - .8, 1, 1); });
      g.fillStyle = 'rgba(255,255,255,.7)'; for (let i = 0; i < 5; i++) { const k = (t * .5 + i / 5) % 1; g.beginPath(); g.arc(x + w * .82, y + h * (1 - k), 1, 0, 7); g.fill(); }
      g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(x + 2, y + 2, w * .15, h - 4); });
    glow(g, (tank[0][0] + tank[1][0]) / 2, (tank[0][1] + tank[2][1]) / 2, 40 * R.S(z0), 'rgba(80,200,255,A)', .14);
  } },
  cabinet: { name: 'Trinket cabinet', type: 'floor', w: 54, h: 70, d: 0.16, cat: 'Store', trinkets: 9, draw(g, R, b, o) {
    const { u0, u1, v0, z0, z1 } = b, c = o.it.col || '#3a2a4a';
    rShadow(g, R, u0, u1, z0, z1, 0.4);
    const back = quad(R, u0, u1, v0, 1, z1 - .01); rFill(g, back, ishade(c, -.3));
    const f = quad(R, u0, u1, v0, 1, z0), [a, bb, , d] = f, x = a[0], y = a[1], w = bb[0] - a[0], h = d[1] - a[1];
    g.fillStyle = c; g.strokeStyle = IL; g.lineWidth = 1; [[x, y, 3, h], [x + w - 3, y, 3, h], [x, y, w, 4], [x, y + h - 7, w, 7]].forEach(([a1, b1, c1, d1]) => { g.fillRect(a1, b1, c1, d1); g.strokeRect(a1, b1, c1, d1); });
    for (let r = 0; r < 3; r++) { const sy = y + 4 + (r + 1) * (h - 11) / 3; g.fillStyle = ishade(c, .15); g.fillRect(x + 3, sy - 1.5, w - 6, 2); for (let k = 0; k < 3; k++) o.spots.push({ x: x + 3 + (w - 6) * (k + .5) / 3, y: sy - 1, s: R.S(z0) * 0.8 }); }
    glow(g, x + w / 2, y + 6, w * .7, 'rgba(255,230,180,A)', .25);
    g.fillStyle = 'rgba(200,230,255,.13)'; g.fillRect(x + 3, y + 4, w - 6, h - 11); g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = .7; g.beginPath(); g.moveTo(x + 6, y + h - 12); g.lineTo(x + 16, y + 8); g.stroke();
  } },
  tree: { name: 'Little tree', type: 'floor', w: 70, h: 150, d: 0.22, cat: 'Decor', draw(g, R, b, o) {
    const { u0, u1, z0, z1 } = b, H = (px) => 1 - px / R.h, du = u1 - u0, c = o.it.col || '#b5763d';
    rShadow(g, R, u0 + du * .25, u1 - du * .25, z0, z1, 0.35);
    iBox(g, R, u0 + du * .25, u1 - du * .25, H(26), 1, z0, z1, c, { grad: true });
    const p = R.P((u0 + u1) / 2, H(26), (z0 + z1) / 2), s = R.S((z0 + z1) / 2);
    g.strokeStyle = '#6b4a32'; g.lineCap = 'round'; g.lineWidth = 5 * s; g.beginPath(); g.moveTo(p[0], p[1]); g.bezierCurveTo(p[0] - 6 * s, p[1] - 40 * s, p[0] + 8 * s, p[1] - 60 * s, p[0] + 2 * s, p[1] - 92 * s); g.stroke();
    g.lineWidth = 2.6 * s; g.beginPath(); g.moveTo(p[0] - 2 * s, p[1] - 50 * s); g.quadraticCurveTo(p[0] - 18 * s, p[1] - 62 * s, p[0] - 22 * s, p[1] - 80 * s); g.moveTo(p[0] + 4 * s, p[1] - 66 * s); g.quadraticCurveTo(p[0] + 20 * s, p[1] - 74 * s, p[0] + 24 * s, p[1] - 90 * s); g.stroke();
    [[-22, -86, 20], [24, -96, 22], [2, -112, 26], [-10, -100, 18], [14, -80, 16]].forEach(([dx, dy, r], i) => fBush(g, p[0] + dx * s, p[1] + dy * s + r * .4 * s, r * s, ['#4f6f3a', '#6f8f4a', '#a9c46a'], i % 2 ? ['#ffffff'] : null, i + 3));
  } },
  campfire: { name: 'Campfire', type: 'floor', w: 46, h: 30, d: 0.22, cat: 'Light', draw(g, R, b, o) {
    const { u0, u1, z0, z1 } = b, p = R.P((u0 + u1) / 2, 1, (z0 + z1) / 2), s = R.S((z0 + z1) / 2), t = o.t;
    for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283, x = p[0] + Math.cos(a) * 19 * s, y = p[1] + Math.sin(a) * 6 * s; g.beginPath(); g.ellipse(x, y, 5 * s, 3.4 * s, 0, 0, 7); g.fillStyle = ['#9a9086', '#b3aa9b', '#857b70'][i % 3]; g.fill(); g.strokeStyle = IL; g.lineWidth = .6; g.stroke(); }
    [[-.5, '#8a5a3b'], [.5, '#6b4a32']].forEach(([a, c]) => { g.save(); g.translate(p[0], p[1] - 2 * s); g.rotate(a); g.fillStyle = c; g.fillRect(-12 * s, -2.4 * s, 24 * s, 4.8 * s); g.restore(); });
    const fl = Math.sin(t * 13) * 1.2;
    [['rgba(220,60,30,.95)', 1], ['rgba(255,150,50,.95)', .7], ['rgba(255,235,170,.95)', .4]].forEach(([c, k]) => { g.fillStyle = c; g.beginPath(); g.moveTo(p[0], p[1] - (14 + 14 * k + fl) * s); g.quadraticCurveTo(p[0] + 9 * k * s, p[1] - 6 * s, p[0], p[1] - 1 * s); g.quadraticCurveTo(p[0] - 9 * k * s, p[1] - 6 * s, p[0], p[1] - (14 + 14 * k + fl) * s); g.fill(); });
    for (let i = 0; i < 4; i++) { const k = (t * .8 + i / 4) % 1; g.fillStyle = `rgba(255,200,90,${1 - k})`; g.fillRect(p[0] + Math.sin(i * 3 + k * 5) * 6 * s, p[1] - (20 + k * 30) * s, 1.2, 1.2); }
    o.lamps.push([p[0], p[1] - 10 * s, 90 * s]);
  } },
  // ---- on the back wall
  art: { name: 'Painting', type: 'wall', w: 40, h: 30, cat: 'Wall', variants: 5, draw(g, R, b, o) {
    const q = quad(R, b.u0, b.u1, b.v0, b.v1, 1), [a, bb, , d] = q, x = a[0], y = a[1], w = bb[0] - a[0], h = d[1] - a[1], v = (o.it.variant || 0) % 5;
    g.save(); g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowBlur = 4; g.shadowOffsetY = 2; g.fillStyle = v === 2 ? '#1f1f26' : '#c9a14f'; g.fillRect(x - 2, y - 2, w + 4, h + 4); g.restore();
    g.strokeStyle = IL; g.lineWidth = .8; g.strokeRect(x - 2, y - 2, w + 4, h + 4);
    g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
    if (v === 0) { const gr = g.createLinearGradient(x, y, x, y + h); gr.addColorStop(0, '#ffb347'); gr.addColorStop(1, '#ff5f8a'); g.fillStyle = gr; g.fillRect(x, y, w, h); g.fillStyle = '#fff3c4'; g.beginPath(); g.arc(x + w * .65, y + h * .45, h * .2, 0, 7); g.fill(); g.fillStyle = '#5a3fd6'; g.beginPath(); g.moveTo(x, y + h); g.lineTo(x + w * .35, y + h * .5); g.lineTo(x + w * .6, y + h * .8); g.lineTo(x + w * .8, y + h * .6); g.lineTo(x + w, y + h); g.fill(); }
    else if (v === 1) { g.fillStyle = '#f6efe2'; g.fillRect(x, y, w, h); ['#ff2fd2', '#ff6a00', '#ffe600', '#39ff14', '#00e5ff', '#8a5cff'].forEach((c, i) => { g.strokeStyle = c; g.lineWidth = h * .07; g.beginPath(); g.arc(x + w / 2, y + h * 1.05, h * (.75 - i * .1), Math.PI, 0); g.stroke(); }); }   // a rainbow
    else if (v === 2) { g.fillStyle = '#16141c'; g.fillRect(x, y, w, h); g.fillStyle = '#c9a46a'; g.beginPath(); g.ellipse(x + w * .5, y + h * .58, w * .22, h * .3, 0, 0, 7); g.fill(); g.fillStyle = '#1f1f26'; g.beginPath(); g.ellipse(x + w * .5, y + h * .4, w * .2, h * .22, 0, Math.PI, 7); g.fill(); g.fillStyle = '#7fe3d4'; g.beginPath(); g.arc(x + w * .44, y + h * .55, 1.6, 0, 7); g.arc(x + w * .56, y + h * .55, 1.6, 0, 7); g.fill(); }   // a portrait of a certain snake in his hood
    else if (v === 3) { g.fillStyle = '#e8f0f7'; g.fillRect(x, y, w, h); [['#d6455d', .3, .35, .25], ['#2f6f73', .62, .55, .2], ['#f2c14e', .45, .7, .14], ['#1f1f26', .75, .25, .08]].forEach(([c, cx, cy, r]) => { g.fillStyle = c; g.beginPath(); g.arc(x + w * cx, y + h * cy, h * r, 0, 7); g.fill(); }); g.strokeStyle = '#1f1f26'; g.lineWidth = 1; g.beginPath(); g.moveTo(x + w * .1, y + h * .85); g.lineTo(x + w * .9, y + h * .15); g.stroke(); }   // shapes
    else { const gr = g.createLinearGradient(x, y, x, y + h); gr.addColorStop(0, '#8cc6ea'); gr.addColorStop(1, '#dff0f7'); g.fillStyle = gr; g.fillRect(x, y, w, h); g.fillStyle = '#4f8f5a'; g.beginPath(); g.moveTo(x, y + h); g.quadraticCurveTo(x + w * .3, y + h * .55, x + w * .6, y + h * .8); g.quadraticCurveTo(x + w * .8, y + h * .6, x + w, y + h * .75); g.lineTo(x + w, y + h); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x + w * .3, y + h * .25, 2.5, 0, 7); g.arc(x + w * .36, y + h * .23, 3, 0, 7); g.arc(x + w * .42, y + h * .26, 2.5, 0, 7); g.fill(); }   // hills
    g.restore();
  } },
  poster: { name: 'Poster', type: 'wall', w: 28, h: 38, cat: 'Wall', draw(g, R, b, o) {
    const q = quad(R, b.u0, b.u1, b.v0, b.v1, 1), [a, bb, , d] = q, x = a[0], y = a[1], w = bb[0] - a[0], h = d[1] - a[1];
    g.save(); g.translate(x + w / 2, y + h / 2); g.rotate(-.03); g.translate(-w / 2, -h / 2); g.fillStyle = '#16141c'; g.fillRect(0, 0, w, h);
    ['#ff2fd2', '#ff6a00', '#ffe600', '#39ff14', '#00e5ff', '#8a5cff'].forEach((c, i) => { g.fillStyle = c; g.fillRect(0, h * .55 + i * h * .045, w, h * .045); });
    g.fillStyle = '#f2efe6'; g.font = `bold ${h * .16}px sans-serif`; g.textAlign = 'center'; g.fillText('LOCIN', w / 2, h * .3); g.font = `${h * .08}px sans-serif`; g.fillText('WORLD TOUR', w / 2, h * .43);
    g.fillStyle = '#d9d4cb'; [[1, 1], [w - 3, 1]].forEach(([px, py]) => g.fillRect(px, py, 2, 2)); g.restore();
  } },
  clock: { name: 'Clock', type: 'wall', w: 18, h: 18, cat: 'Wall', draw(g, R, b, o) {
    const q = quad(R, b.u0, b.u1, b.v0, b.v1, 1), cx = (q[0][0] + q[1][0]) / 2, cy = (q[0][1] + q[2][1]) / 2, r = (q[1][0] - q[0][0]) / 2, now = new Date(), hh = (now.getHours() % 12 + now.getMinutes() / 60) / 12 * 6.283, mm = now.getMinutes() / 60 * 6.283;
    g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fillStyle = o.it.col || '#ff6a00'; g.fill(); g.strokeStyle = IL; g.lineWidth = 1; g.stroke(); g.beginPath(); g.arc(cx, cy, r * .8, 0, 7); g.fillStyle = '#f6efe2'; g.fill();
    g.strokeStyle = '#1f1f26'; g.lineWidth = 1.2; g.lineCap = 'round'; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.sin(hh) * r * .45, cy - Math.cos(hh) * r * .45); g.moveTo(cx, cy); g.lineTo(cx + Math.sin(mm) * r * .65, cy - Math.cos(mm) * r * .65); g.stroke();
  } },
  wallshelf: { name: 'Wall shelf', type: 'wall', w: 60, h: 22, cat: 'Wall', draw(g, R, b, o) {
    const q = quad(R, b.u0, b.u1, b.v0, b.v1, 1), [a, bb, , d] = q, x = a[0], y = a[1], w = bb[0] - a[0], h = d[1] - a[1];
    books(g, x + 2, y + h - 3, w * .55, h * .8, o.it.seed || 4); plant(g, x + w * .75, y + h - 3, .55, '#e9e4dc'); g.fillStyle = '#ffe14d'; g.beginPath(); g.arc(x + w * .92, y + h - 6, 2.6, 0, 7); g.fill();
    g.fillStyle = o.it.col || '#8a5a3b'; g.fillRect(x, y + h - 3, w, 3); g.strokeStyle = IL; g.lineWidth = .7; g.strokeRect(x, y + h - 3, w, 3); g.fillStyle = '#3a2618'; g.fillRect(x + 4, y + h, 2, 3); g.fillRect(x + w - 6, y + h, 2, 3);
  } },
  trinketshelf: { name: 'Trinket shelves', type: 'wall', w: 70, h: 40, cat: 'Wall', trinkets: 8, draw(g, R, b, o) {
    // two chunky floating shelves with brass brackets; your trinkets sit along them
    const q = quad(R, b.u0, b.u1, b.v0, b.v1, 1), [a, bb, , d] = q, x = a[0], y = a[1], w = bb[0] - a[0], h = d[1] - a[1], c = o.it.col || '#8a5a3b', T = Math.max(2.4, h * .085);
    for (let r = 0; r < 2; r++) { const sy = y + (r + 1) * h / 2;
      g.fillStyle = 'rgba(0,0,0,.16)'; g.fillRect(x + 2, sy + T * .4, w - 2, T * .9);   // the shadow it casts on the wall
      [x + w * .16, x + w * .84].forEach((bx) => { g.fillStyle = '#c9a24a'; g.beginPath(); g.moveTo(bx - 1, sy); g.lineTo(bx + 1, sy); g.lineTo(bx + 1, sy + T * 1.8); g.lineTo(bx - 1, sy + T * .6); g.closePath(); g.fill(); g.strokeStyle = IL; g.lineWidth = .5; g.stroke(); });
      g.fillStyle = ishade(c, .22); g.beginPath(); g.moveTo(x - 1.5, sy - T); g.lineTo(x + w + 1.5, sy - T); g.lineTo(x + w, sy - T * 1.6); g.lineTo(x, sy - T * 1.6); g.closePath(); g.fill();   // the top surface
      const fg = g.createLinearGradient(0, sy - T, 0, sy); fg.addColorStop(0, ishade(c, .06)); fg.addColorStop(1, ishade(c, -.18)); g.fillStyle = fg; g.fillRect(x - 1.5, sy - T, w + 3, T);
      g.strokeStyle = IL; g.lineWidth = .7; g.strokeRect(x - 1.5, sy - T, w + 3, T); g.strokeStyle = 'rgba(255,255,255,.18)'; g.beginPath(); g.moveTo(x, sy - T + .6); g.lineTo(x + w, sy - T + .6); g.stroke();
      for (let k = 0; k < 4; k++) o.spots.push({ x: x + w * (k + .5) / 4, y: sy - T * 1.3, s: 0.8 }); }
  } },
  lights: { name: 'String lights', type: 'wall', w: 120, h: 14, cat: 'Light', draw(g, R, b, o) {
    const q = quad(R, b.u0, b.u1, b.v0, b.v1, 1), [a, bb] = q, x = a[0], y = a[1], w = bb[0] - a[0], t = o.t;
    g.strokeStyle = '#2a2a30'; g.lineWidth = .7; g.beginPath(); for (let i = 0; i <= 40; i++) { const u = i / 40; g.lineTo(x + w * u, y + Math.sin(u * Math.PI * 3) * 3 + 5 * Math.sin(u * Math.PI)); } g.stroke();
    for (let i = 0; i < 14; i++) { const u = (i + .5) / 14, px = x + w * u, py = y + Math.sin(u * Math.PI * 3) * 3 + 5 * Math.sin(u * Math.PI) + 3, c = ['#ff2fd2', '#ffe600', '#39ff14', '#00e5ff', '#ff6a00'][i % 5], on = .6 + .4 * Math.sin(t * 2 + i);
      glow(g, px, py, 7, c === '#ffe600' ? 'rgba(255,230,0,A)' : c === '#ff2fd2' ? 'rgba(255,47,210,A)' : c === '#39ff14' ? 'rgba(57,255,20,A)' : c === '#00e5ff' ? 'rgba(0,229,255,A)' : 'rgba(255,106,0,A)', .35 * on);
      g.fillStyle = c; g.beginPath(); g.ellipse(px, py, 1.4, 2, 0, 0, 7); g.fill(); }
  } },
  neon: { name: 'Neon sign', type: 'wall', w: 44, h: 20, cat: 'Light', variants: 3, size: (it) => { const n = Math.max(2, String(it && it.text || 'home').length); return [Math.max(22, Math.min(120, n * 8.5 + 8)), 20]; }, draw(g, R, b, o) {
    // your words in glowing tube lettering: the sign grows with the words, the letters always fit
    const q = quad(R, b.u0, b.u1, b.v0, b.v1, 1), [a, bb, , d] = q, x = a[0], y = a[1], w = bb[0] - a[0], h = d[1] - a[1], fl = .85 + .15 * Math.sin(o.t * 17) * (Math.sin(o.t * .7) > .9 ? 1 : 0);
    const txt = String(o.it.text || 'home'), font = ['italic 700 {S}px Georgia, serif', '800 {S}px "Arial Rounded MT Bold", "Helvetica Neue", sans-serif', '700 {S}px "Brush Script MT", "Snell Roundhand", cursive'][(o.it.variant || 0) % 3];
    g.save(); let S = h * .9; g.font = font.replace('{S}', S); const mw = g.measureText(txt).width; if (mw > w * .92) { S *= (w * .92) / mw; g.font = font.replace('{S}', S); }
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    const c = o.it.col || '#ff2fd2'; g.fillStyle = 'rgba(10,8,16,.25)'; g.beginPath(); g.roundRect(x - 2, y - 1, w + 4, h + 2, 3); g.fill();
    g.shadowColor = c; g.shadowBlur = 10 * fl; g.strokeStyle = c; g.lineWidth = Math.max(1.2, S * .12); g.globalAlpha = fl; g.strokeText(txt, x + w / 2, y + h / 2); g.shadowBlur = 0; g.strokeStyle = '#fff'; g.lineWidth = Math.max(.5, S * .04); g.strokeText(txt, x + w / 2, y + h / 2); g.restore();
    const m = /^#([0-9a-f]{6})$/i.exec(c), rgb = m ? [parseInt(m[1].slice(0, 2), 16), parseInt(m[1].slice(2, 4), 16), parseInt(m[1].slice(4, 6), 16)].join(',') : '255,47,210';
    glow(g, x + w / 2, y + h / 2, w * .8, `rgba(${rgb},A)`, .22 * fl);
  } },
  window: { name: 'Window', type: 'wall', w: 40, h: 36, cat: 'Wall', draw(g, R, b, o) {
    const q = quad(R, b.u0, b.u1, b.v0, b.v1, 1), [a, bb, , d] = q;
    sky(g, q, o.night, a[0], a[1], bb[0], d[1]); if (!o.night) { g.fillStyle = '#fff'; g.beginPath(); g.arc(a[0] + (bb[0] - a[0]) * .7, a[1] + 8, 3, 0, 7); g.arc(a[0] + (bb[0] - a[0]) * .78, a[1] + 7, 4, 0, 7); g.fill(); } else { g.fillStyle = '#fff3c4'; g.beginPath(); g.arc(a[0] + (bb[0] - a[0]) * .7, a[1] + 9, 4, 0, 7); g.fill(); }
    pines(g, a[0], bb[0], d[1], (d[1] - a[1]) * .5, o.night);
    rPoly(g, q); g.strokeStyle = '#f6efe2'; g.lineWidth = 3; g.stroke(); g.strokeStyle = IL; g.lineWidth = .8; g.stroke();
    g.strokeStyle = '#f6efe2'; g.lineWidth = 1.6; g.beginPath(); g.moveTo((a[0] + bb[0]) / 2, a[1]); g.lineTo((a[0] + bb[0]) / 2, d[1]); g.moveTo(a[0], (a[1] + d[1]) / 2); g.lineTo(bb[0], (a[1] + d[1]) / 2); g.stroke();
    g.fillStyle = '#e07a8a'; g.fillRect(a[0] - 4, a[1] - 3, 7, d[1] - a[1] + 5); g.fillRect(bb[0] - 3, a[1] - 3, 7, d[1] - a[1] + 5);   // curtains
    g.fillStyle = '#8a5a3b'; g.fillRect(a[0] - 3, d[1], bb[0] - a[0] + 6, 2.5);
    o.lamps.push([(a[0] + bb[0]) / 2, (a[1] + d[1]) / 2, o.night ? 0 : 40]);
  } },
  bunting: { name: 'Bunting', type: 'wall', w: 100, h: 12, cat: 'Wall', draw(g, R, b, o) {
    const q = quad(R, b.u0, b.u1, b.v0, b.v1, 1), [a, bb] = q, x = a[0], y = a[1], w = bb[0] - a[0];
    g.strokeStyle = '#5a3a24'; g.lineWidth = .6; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + w / 2, y + 8, x + w, y); g.stroke();
    for (let i = 0; i < 9; i++) { const u = (i + .5) / 9, px = x + w * u, py = y + 8 * 2 * u * (1 - u) * 2 * .5 * 2; g.fillStyle = ['#ff2fd2', '#ff6a00', '#ffe600', '#39ff14', '#00e5ff', '#8a5cff'][i % 6]; g.beginPath(); g.moveTo(px - 3.5, py); g.lineTo(px + 3.5, py); g.lineTo(px, py + 7); g.fill(); }
  } },
  mirror: { name: 'Mirror', type: 'wall', w: 22, h: 36, cat: 'Wall', draw(g, R, b, o) {
    const q = quad(R, b.u0, b.u1, b.v0, b.v1, 1), [a, bb, , d] = q, cx = (a[0] + bb[0]) / 2, cy = (a[1] + d[1]) / 2, rx = (bb[0] - a[0]) / 2, ry = (d[1] - a[1]) / 2;
    g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, 7); g.fillStyle = o.it.col || '#c9a14f'; g.fill(); g.strokeStyle = IL; g.lineWidth = .8; g.stroke();
    g.beginPath(); g.ellipse(cx, cy, rx * .8, ry * .85, 0, 0, 7); const gr = g.createLinearGradient(cx - rx, cy - ry, cx + rx, cy + ry); gr.addColorStop(0, '#dff0f7'); gr.addColorStop(.5, '#9fb8c9'); gr.addColorStop(1, '#dff0f7'); g.fillStyle = gr; g.fill();
    g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 1; g.beginPath(); g.moveTo(cx - rx * .4, cy + ry * .1); g.lineTo(cx - rx * .05, cy - ry * .4); g.stroke();
  } },
};
const ITEM_COLORS = ['#2f6f73', '#7a3cc4', '#c65a2e', '#e9c46a', '#ff2fd2', '#39c9a7', '#3d5a8a', '#d6455d', '#f2e6cf', '#1f1f26', '#9fd8cb', '#b5763d'];

// ---------------------------------------------------------------- the houses: shells and rooms
// Each style: panel size, how to draw the cut-open shell (before and after the rooms), and its rooms.
const HOUSES2 = {
  cabin: { w: 380, h: 330,
    rooms: [{ id: 'loft', name: 'Bedroom loft', x: 56, y: 92, w: 268, h: 96, k: .3, vp: [190, 130] }, { id: 'kitchen', name: 'Kitchen', x: 18, y: 198, w: 166, h: 116, k: .34, vp: [100, 248] }, { id: 'living', name: 'Living room', x: 192, y: 198, w: 170, h: 116, k: .34, vp: [280, 248] }],
    clip(g) { g.beginPath(); g.moveTo(12, 116); g.lineTo(190, 14); g.lineTo(368, 116); g.lineTo(368, 322); g.lineTo(12, 322); g.closePath(); },
    under(g, o) { g.save(); g.shadowColor = 'rgba(10,6,20,0.45)'; g.shadowBlur = 18; g.shadowOffsetY = 6; g.beginPath(); g.moveTo(0, 120); g.lineTo(190, 4); g.lineTo(380, 120); g.lineTo(380, 330); g.lineTo(0, 330); g.closePath(); g.fillStyle = '#4a2f1e'; g.fill(); g.restore();
      g.save(); this.clip(g); g.clip(); g.fillStyle = '#e8d2b0'; g.fillRect(0, 0, 380, 330); g.fillStyle = 'rgba(120,80,50,.18)'; for (let y = 20; y < 330; y += 9) g.fillRect(0, y, 380, 1); g.restore(); },
    over(g, o) { // timber frame: roof beams, the floor slab, and the ladder up to the loft
      g.save(); g.lineJoin = 'round'; g.strokeStyle = '#3a2618'; g.lineWidth = 14; g.beginPath(); g.moveTo(6, 122); g.lineTo(190, 10); g.lineTo(374, 122); g.stroke(); g.strokeStyle = '#8a5a3b'; g.lineWidth = 9; g.stroke(); g.strokeStyle = 'rgba(255,220,180,.35)'; g.lineWidth = 2; g.stroke();
      { const cx = 190, cy = 58, r = 18, sk = g.createLinearGradient(0, cy - r, 0, cy + r); sk.addColorStop(0, o.night ? '#121830' : '#8cc6ea'); sk.addColorStop(1, o.night ? '#2d2a4a' : '#dff0f7'); g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fillStyle = sk; g.fill(); g.lineWidth = 5; g.strokeStyle = '#8a5a3b'; g.stroke(); g.lineWidth = 1.6; g.strokeStyle = '#8a5a3b'; g.beginPath(); g.moveTo(cx - r, cy); g.lineTo(cx + r, cy); g.moveTo(cx, cy - r); g.lineTo(cx, cy + r); g.stroke(); if (o.night) { g.fillStyle = '#fff3c4'; g.beginPath(); g.arc(cx + 7, cy - 7, 3, 0, 7); g.fill(); } }
      g.fillStyle = '#6b4a32'; g.fillRect(12, 188, 356, 10); g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(12, 188, 356, 2); g.fillStyle = '#6b4a32'; g.fillRect(184, 198, 8, 120);
      g.strokeStyle = '#3a2618'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(200, 316); g.lineTo(214, 190); g.moveTo(222, 316); g.lineTo(236, 190); g.stroke(); g.strokeStyle = '#b07a52'; g.lineWidth = 1.6; g.stroke(); for (let i = 0; i < 9; i++) { const y = 304 - i * 14, x = 202 + i * 1.55; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 22, y); g.stroke(); }
      g.restore(); } },
  lookout: { w: 260, h: 450,
    rooms: [{ id: 'top', name: 'Glass room', x: 14, y: 16, w: 232, h: 128, k: .3, vp: [130, 66], glass: true }, { id: 'mid', name: 'Library', x: 14, y: 158, w: 232, h: 132, k: .34, vp: [140, 210] }, { id: 'bottom', name: 'Den', x: 14, y: 304, w: 232, h: 132, k: .34, vp: [120, 352] }],
    clip(g) { g.beginPath(); g.rect(8, 8, 244, 434); },
    under(g, o) { g.save(); g.shadowColor = 'rgba(10,6,20,0.45)'; g.shadowBlur = 18; g.shadowOffsetY = 6; fRound(g, 0, 0, 260, 450, 6); g.fillStyle = '#6f6b64'; g.fill(); g.restore(); },
    over(g, o) { g.fillStyle = '#7d7871'; [146, 292].forEach((y) => { g.fillRect(0, y, 260, 12); g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(0, y, 260, 2); g.fillStyle = '#7d7871'; }); g.strokeStyle = 'rgba(40,36,30,.5)'; g.lineWidth = 2; g.strokeRect(8, 8, 244, 434); } },
  ruin: { w: 470, h: 320,
    rooms: [{ id: 'yard', name: 'Courtyard', x: 16, y: 44, w: 214, h: 264, k: .34, vp: [123, 160], open: true }, { id: 'bed', name: 'Glass bedroom', x: 242, y: 22, w: 212, h: 134, k: .3, vp: [348, 76], glass: true }, { id: 'kitchen', name: 'Kitchen', x: 242, y: 170, w: 212, h: 138, k: .34, vp: [348, 222] }],
    clip(g) { g.beginPath(); g.moveTo(8, 312); g.lineTo(8, 40); g.lineTo(34, 30); g.lineTo(52, 40); g.lineTo(80, 22); g.lineTo(110, 34); g.lineTo(150, 18); g.lineTo(190, 32); g.lineTo(236, 20); g.lineTo(236, 14); g.lineTo(462, 14); g.lineTo(462, 312); g.closePath(); },
    under(g, o) { g.save(); g.shadowColor = 'rgba(10,6,20,0.45)'; g.shadowBlur = 18; g.shadowOffsetY = 6; g.beginPath(); g.moveTo(0, 320); g.lineTo(0, 36); g.lineTo(34, 24); g.lineTo(52, 34); g.lineTo(80, 16); g.lineTo(110, 28); g.lineTo(150, 12); g.lineTo(190, 26); g.lineTo(236, 12); g.lineTo(236, 6); g.lineTo(470, 6); g.lineTo(470, 320); g.closePath(); g.fillStyle = '#8f8576'; g.fill(); g.restore();
      g.save(); this.clip(g); g.clip(); const s = g.createLinearGradient(0, 0, 0, 200); s.addColorStop(0, o.night ? '#121830' : '#8cc6ea'); s.addColorStop(1, o.night ? '#2d2a4a' : '#dff0f7'); g.fillStyle = s; g.fillRect(0, 0, 240, 320); g.restore(); },
    over(g, o) { g.fillStyle = '#1d1d22'; g.fillRect(236, 14, 8, 298); g.fillRect(236, 158, 226, 10); g.strokeStyle = '#1d1d22'; g.lineWidth = 3; g.strokeRect(236, 14, 226, 298);
      // ivy over the old wall
      g.fillStyle = '#4f8f5a'; for (let i = 0; i < 40; i++) { const y = 40 + i * 6.5, x = 10 + Math.sin(i * 1.7) * 5; g.beginPath(); g.ellipse(x, y, 4, 2.6, i, 0, 7); g.fill(); } } },
  burrow: { w: 470, h: 300,
    rooms: [{ id: 'nook', name: 'Bed nook', x: 24, y: 84, w: 132, h: 198, k: .3, vp: [90, 160], arch: true }, { id: 'den', name: 'Living room', x: 166, y: 66, w: 140, h: 216, k: .34, vp: [236, 150], arch: true }, { id: 'pantry', name: 'Kitchen', x: 316, y: 84, w: 132, h: 198, k: .3, vp: [382, 160], arch: true }],
    clip(g) { g.beginPath(); g.moveTo(10, 292); g.lineTo(10, 80); g.bezierCurveTo(40, 14, 430, 14, 460, 80); g.lineTo(460, 292); g.closePath(); },
    under(g, o) { g.save(); g.shadowColor = 'rgba(10,6,20,0.45)'; g.shadowBlur = 18; g.shadowOffsetY = 6; g.beginPath(); g.moveTo(0, 300); g.lineTo(0, 76); g.bezierCurveTo(30, 0, 440, 0, 470, 76); g.lineTo(470, 300); g.closePath(); g.fillStyle = '#6b4a32'; g.fill(); g.restore();
      g.save(); this.clip(g); g.clip(); g.fillStyle = '#5a3b24'; g.fillRect(0, 0, 470, 300); g.fillStyle = 'rgba(0,0,0,.12)'; for (let i = 0; i < 80; i++) { g.beginPath(); g.arc((i * 97) % 470, 20 + (i * 53) % 280, 2 + (i % 4), 0, 7); g.fill(); } g.restore(); },
    over(g, o) { g.save(); g.strokeStyle = '#3a2618'; g.lineWidth = 10; g.beginPath(); g.moveTo(4, 78); g.bezierCurveTo(34, 6, 436, 6, 466, 78); g.stroke(); g.strokeStyle = '#7fb069'; g.lineWidth = 6; g.stroke(); g.restore();
      for (let i = 0; i < 22; i++) { const u = i / 21, x = 10 + u * 450, y = 78 - Math.sin(u * Math.PI) * 58 - 2; fBush(g, x, y, 9 + (i % 3) * 3, ['#3f7a4c', '#5aa069', '#8fd18a'], i % 4 === 0 ? ['#ffffff', '#ff9ad5'] : null, i); } } },
};
// Rooms are drawn ROOMY times bigger than their spot on the panel (furniture keeps its own size), with deeper
// perspective, then shrunk back into place: lofty, cavernous rooms with plenty of space for things.
const ROOMY = 1.8;
function bigRoom(r) { const F = ROOMY, vy = (r.vp[1] - r.y) / r.h;
  return Object.assign({}, r, { x: 0, y: 0, w: r.w * F, h: r.h * F, vp: [(r.vp[0] - r.x) * F, r.h * F * Math.min(0.5, Math.max(0.34, vy))], k: Math.min(0.56, r.k + 0.16) }); }
const ROOM_CLIP = (g, r) => { if (r.arch) { g.beginPath(); g.moveTo(r.x, r.y + r.h); g.lineTo(r.x, r.y + r.w * .5); g.arc(r.x + r.w / 2, r.y + r.w * .5, r.w / 2, Math.PI, 0); g.lineTo(r.x + r.w, r.y + r.h); g.closePath(); } else { g.beginPath(); g.rect(r.x, r.y, r.w, r.h); } };

// the furnished default for each house; any room without settings uses these
const DEFAULT_INTERIORS = {
  cabin: { rooms: { loft: { wall: 'floral', wallCol: '#f2e6cf', floor: 'boards', floorCol: '#a8774f', light: 'warm' }, kitchen: { wall: 'check', wallCol: '#cfe3d4', floor: 'checker', floorCol: '#e9e4dc', light: 'day' }, living: { wall: 'stripes', wallCol: '#f6d6c8', floor: 'boards', floorCol: '#a8774f', light: 'warm' } },
    items: [{ k: 'bed', room: 'loft', u: .3, z: .32, col: '#2f6f73' }, { k: 'wardrobe', room: 'loft', u: .76, z: .62, col: '#b5763d' }, { k: 'trinketshelf', room: 'loft', u: .5, v: .22 }, { k: 'lights', room: 'loft', u: .5, v: .03 }, { k: 'plant', room: 'loft', u: .9, z: .5 }, { k: 'art', room: 'loft', u: .13, v: .2, variant: 2 },
      { k: 'kitchen', room: 'kitchen', u: .42, z: .66 }, { k: 'fridge', room: 'kitchen', u: .87, z: .6, col: '#9fd8cb' }, { k: 'snacks', room: 'kitchen', u: .38, z: .14 }, { k: 'clock', room: 'kitchen', u: .5, v: .1 }, { k: 'window', room: 'kitchen', u: .2, v: .12 },
      { k: 'rug', room: 'living', u: .58, z: .1, col: '#c65a2e' }, { k: 'couch', room: 'living', u: .48, z: .62, col: '#7a3cc4' }, { k: 'bookshelf', room: 'living', u: .9, z: .6 }, { k: 'lamp', room: 'living', u: .08, z: .2 }, { k: 'art', room: 'living', u: .48, v: .08, variant: 0 }, { k: 'records', room: 'living', u: .24, z: .58 }] },
  lookout: { rooms: { top: { wall: 'plain', wallCol: '#cfdcef', floor: 'boards', floorCol: '#9a6a45', light: 'day' }, mid: { wall: 'panel', wallCol: '#8a5a3b', floor: 'herring', floorCol: '#b5763d', light: 'warm' }, bottom: { wall: 'brick', wallCol: '#b3aea5', floor: 'concrete', floorCol: '#a8a299', light: 'neon' } },
    items: [{ k: 'bed', room: 'top', u: .3, z: .36, col: '#c65a2e' }, { k: 'plant', room: 'top', u: .88, z: .55 }, { k: 'beanbag', room: 'top', u: .72, z: .1, col: '#ff2fd2' },
      { k: 'bookshelf', room: 'mid', u: .2, z: .62 }, { k: 'bookshelf', room: 'mid', u: .45, z: .62, seed: 9 }, { k: 'cabinet', room: 'mid', u: .78, z: .58 }, { k: 'armchair', room: 'mid', u: .55, z: .12, col: '#2d6669' }, { k: 'lamp', room: 'mid', u: .36, z: .1 }, { k: 'clock', room: 'mid', u: .5, v: .06 },
      { k: 'couch', room: 'bottom', u: .38, z: .5, col: '#1f1f26' }, { k: 'desk', room: 'bottom', u: .8, z: .55 }, { k: 'neon', room: 'bottom', u: .38, v: .14, text: 'chill' }, { k: 'poster', room: 'bottom', u: .8, v: .1 }, { k: 'snacks', room: 'bottom', u: .4, z: .08 }, { k: 'fridge', room: 'bottom', u: .08, z: .5, col: '#ff6a00' }] },
  ruin: { rooms: { yard: { wall: 'brick', wallCol: '#c9bea9', floor: 'tiles', floorCol: '#d9cdb5', light: 'day' }, bed: { wall: 'plain', wallCol: '#e9e4dc', floor: 'concrete', floorCol: '#cfc8bb', light: 'day' }, kitchen: { wall: 'plain', wallCol: '#2a2a30', floor: 'checker', floorCol: '#d9d4cb', light: 'warm' } },
    items: [{ k: 'cabinet', room: 'yard', u: .2, z: .72 }, { k: 'tree', room: 'yard', u: .8, z: .6 }, { k: 'campfire', room: 'yard', u: .5, z: .32 }, { k: 'beanbag', room: 'yard', u: .26, z: .2, col: '#39c9a7' }, { k: 'beanbag', room: 'yard', u: .72, z: .16, col: '#ff6a00' }, { k: 'rug', room: 'yard', u: .5, z: .04, col: '#2f6f73' }, { k: 'plant', room: 'yard', u: .08, z: .2 }, { k: 'lights', room: 'yard', u: .5, v: .06 }, { k: 'trinketshelf', room: 'yard', u: .62, v: .25 },
      { k: 'bed', room: 'bed', u: .4, z: .38, col: '#1f1f26' }, { k: 'wardrobe', room: 'bed', u: .86, z: .6, col: '#e9e4dc' }, { k: 'art', room: 'bed', u: .4, v: .12, variant: 3 },
      { k: 'kitchen', room: 'kitchen', u: .38, z: .64, col: '#1f1f26' }, { k: 'fridge', room: 'kitchen', u: .84, z: .6, col: '#d9d4cb' }, { k: 'fishtank', room: 'kitchen', u: .5, z: .08 }, { k: 'wallshelf', room: 'kitchen', u: .38, v: .1 }] },
  burrow: { rooms: { nook: { wall: 'dots', wallCol: '#e8d4f0', floor: 'carpet', floorCol: '#c9a7ff', light: 'dim' }, den: { wall: 'waves', wallCol: '#f4e3a3', floor: 'boards', floorCol: '#8a5a3b', light: 'warm' }, pantry: { wall: 'check', wallCol: '#f6d6c8', floor: 'tiles', floorCol: '#e9e4dc', light: 'warm' } },
    items: [{ k: 'bed', room: 'nook', u: .5, z: .36, col: '#7a3cc4' }, { k: 'window', room: 'nook', u: .5, v: .3 }, { k: 'lamp', room: 'nook', u: .12, z: .5 },
      { k: 'trinketshelf', room: 'den', u: .5, v: .32 }, { k: 'armchair', room: 'den', u: .3, z: .4, col: '#c65a2e' }, { k: 'rug', room: 'den', u: .5, z: .06, col: '#e9c46a' }, { k: 'records', room: 'den', u: .78, z: .5 }, { k: 'bunting', room: 'den', u: .5, v: .22 }, { k: 'plant', room: 'den', u: .92, z: .15 }, { k: 'lamp', room: 'den', u: .08, z: .5 }, { k: 'snacks', room: 'den', u: .6, z: .14 }, { k: 'art', room: 'den', u: .5, v: .6, variant: 4 },
      { k: 'kitchen', room: 'pantry', u: .5, z: .62, col: '#2f6f73' }, { k: 'snacks', room: 'pantry', u: .5, z: .1 }, { k: 'wallshelf', room: 'pantry', u: .5, v: .3 }] },
};

// ---------------------------------------------------------------- drawing it all
function interiorCfg(style, cfg) { const d = DEFAULT_INTERIORS[style], c = cfg && cfg[style]; return { rooms: Object.assign({}, d.rooms, c && c.rooms), items: c && Array.isArray(c.items) ? c.items : d.items }; }
// An item's box in its room. Items can be resized (it.s), turned (it.r) and wall
// things can hang on the back wall or either side wall (it.wall). R.bw/R.bh are the room's own size when it's drawn bigger.
// Items are drawn at their natural size and then scaled as a whole (so every detail scales with them), and
// turned for real: the room's projection is rotated a quarter turn round the item, so its boxes show their sides.
// it.r: 0 faces you, 1 faces right (back against the left wall), 3 faces left (back against the right wall).
const DEPTH_K = 0.62;   // one unit of depth, in units of the room's width (matches the side walls)
const itemScale = (it) => Math.max(.3, Math.min(3.5, it.s || 1));
const itemTurn = (it, D) => (D.type === 'wall' ? 0 : window.ITEMS4 && ITEMS4[it.k] ? ((it.r || 0) % 4 + 4) % 4 : ({ 1: 1, 3: 3 }[(it.r || 0) % 4] || 0));
function rotRoom(R, uc, zc, turn) {
  const map = (u, z) => { const x = u - uc, d = (z - zc) * DEPTH_K; const x2 = turn === 1 ? -d : d, d2 = turn === 1 ? x : -x; return [uc + x2, zc + d2 / DEPTH_K]; };
  const R2 = Object.assign({}, R, { rot: turn });
  R2.P = (u, v, z) => { const m = map(u, z); return R.P(m[0], v, m[1]); };
  R2.S = (z) => R.S(map(uc, z)[1]);
  return R2;
}
function itemBox(R, it) {
  const D = ITEMS[it.k]; if (!D) return null;
  const rw = R.bw || R.w, rh = R.bh || R.h, turn = itemTurn(it, D);
  const [Dw, Dh] = D.size ? D.size(it) : [D.w, D.h], sc = Math.min(itemScale(it), rw * .95 / Math.max(4, Dw), rh * .92 / Math.max(4, Dh)), du = Dw / rw, dv = Dh / rh;
  if (D.type === 'wall') {
    const along = it.wall === 'left' || it.wall === 'right' ? (it.z != null ? it.z : .5) : it.u, su = du * sc, sv = dv * sc;
    const uc = Math.max(.02 + su / 2, Math.min(.98 - su / 2, along)), v0s = Math.max(.02, Math.min(.96 - sv, it.v != null ? it.v : .2));
    const side = it.wall === 'left' || it.wall === 'right' ? it.wall : null;
    return { u0: uc - su / 2, u1: uc + su / 2, v0: v0s, v1: v0s + sv, wall: true, side, sc, loc: { u0: uc - du / 2, u1: uc + du / 2, v0: v0s + sv - dv, v1: v0s + sv } };
  }
  const d = Math.min(.9, D.d || .2), odd = turn % 2 === 1;
  const fu = (odd ? d * DEPTH_K : du) * sc, fz = Math.min(.95, (odd ? du / DEPTH_K : d) * sc);
  const uc = Math.max(.01 + fu / 2, Math.min(.99 - fu / 2, it.u != null ? it.u : .5)), z0 = Math.max(0, Math.min(.98 - fz, it.z || 0)), zc = z0 + fz / 2;
  return { u0: uc - fu / 2, u1: uc + fu / 2, v0: 1 - dv * sc, v1: 1, z0, z1: z0 + fz, turn, sc, uc, zc,
    loc: { u0: uc - du / 2, u1: uc + du / 2, v0: 1 - dv, v1: 1, z0: zc - d / 2, z1: zc + d / 2 } };
}
// Something sitting on top of another piece: placed on its top surface, lifted to its height, moving with it.
function stackedPos(R, it, parent) {
  const pb = itemBox(R, parent), PD = ITEMS[parent.k], D = ITEMS[it.k]; if (!pb || !PD || !D) return null;
  // sit inside the parent's real footprint (turned pieces run front-to-back), never hanging off its edge
  const d = Math.min(.9, D.d || .2) * itemScale(it), fu = pb.u1 - pb.u0, fz = pb.z1 - pb.z0, mine = (D.w / (R.bw || R.w)) * itemScale(it), du = Math.max(-.45, Math.min(.45, it.du || 0));
  const along = fz > fu * 1.4, room = Math.max(0, (along ? fz : fu) - (along ? d : mine)) / 2, off = du / .45 * room;
  const virt = Object.assign({}, it, along ? { u: pb.uc, z: Math.max(0, pb.zc - d / 2 + off), r: 0 } : { u: pb.uc + off, z: Math.max(0, pb.zc - d / 2), r: 0 });
  return { virt, lift: (PD.top * pb.sc) / R.h };
}
function drawStacked(g, R, it, parent, o) { const q = stackedPos(R, it, parent); return q ? drawItem(g, R, q.virt, o, q.lift) : null; }
// Draw one item and return its outline on screen. lift: how far up it sits (on top of something), as a fraction of the room's height.
function drawItem(g, R, it, o, lift = 0) {
  const D = ITEMS[it.k], b = itemBox(R, it); if (!b) return null; o.it = it;
  const sc = b.sc, nS = o.spots ? o.spots.length : 0, nL = o.lamps ? o.lamps.length : 0;
  // things the item records (trinket spots, lamp glows) follow it when it's scaled
  const follow = (ax, ay, k) => { if (k === 1) return; if (o.spots) for (let i = nS; i < o.spots.length; i++) { const sp = o.spots[i]; sp.x = ax + (sp.x - ax) * k; sp.y = ay + (sp.y - ay) * k; sp.s = (sp.s || 1) * k; }
    if (o.lamps) for (let i = nL; i < o.lamps.length; i++) { const l = o.lamps[i]; l[0] = ax + (l[0] - ax) * k; l[1] = ay + (l[1] - ay) * k; if (l[2]) l[2] *= k; } };
  const L = b.loc;
  if (b.wall) {
    if (b.side) { // on a side wall: draw it as if on the back wall, then map that onto the side wall
      const q = quad(R, b.u0, b.u1, b.v0, b.v1, 1), x0 = q[0][0], y0 = q[0][1], w = q[1][0] - x0, h = q[3][1] - y0, uw = b.u1 - b.u0, zc = b.u0 + uw / 2, zh = uw * .9;
      const ul = b.side === 'left' ? 0 : 1, za = b.side === 'left' ? zc - zh / 2 : zc + zh / 2, zb = b.side === 'left' ? zc + zh / 2 : zc - zh / 2;
      const A = R.P(ul, b.v0, Math.max(.02, za)), B2 = R.P(ul, b.v0, Math.min(.98, zb)), C = R.P(ul, b.v1, Math.max(.02, za)), a = (B2[0] - A[0]) / w, bb = (B2[1] - A[1]) / w, c = (C[0] - A[0]) / h, d = (C[1] - A[1]) / h;
      const ql = quad(R, L.u0, L.u1, L.v0, L.v1, 1), ax = (ql[2][0] + ql[3][0]) / 2, ay = ql[2][1];
      g.save(); g.transform(a, bb, c, d, A[0] - a * x0 - c * y0, A[1] - bb * x0 - d * y0); g.translate(ax, ay); g.scale(sc, sc); g.translate(-ax, -ay); D.draw(g, R, L, o); g.restore();
      const D2 = R.P(ul, b.v1, Math.min(.98, zb)); return [A, B2, D2, C];
    }
    const ql = quad(R, L.u0, L.u1, L.v0, L.v1, 1), ax = (ql[2][0] + ql[3][0]) / 2, ay = ql[2][1];
    g.save(); g.translate(ax, ay); g.scale(sc, sc); g.translate(-ax, -ay); D.draw(g, R, L, o); g.restore(); follow(ax, ay, sc);
    return quad(R, b.u0, b.u1, b.v0, b.v1, 1);
  }
  if (window.ITEMS4 && ITEMS4[it.k] && window.drawSolidInRoom) {   // pieces drawn as solids: seen from whichever side faces you
    // the old drawing still runs, unseen, so the spots it records (the bed to sleep on, lamp glows, where he smokes) stay put
    { const sc0 = document.createElement('canvas').getContext('2d'); const R2 = b.turn % 2 ? rotRoom(R, b.uc, b.zc, b.turn) : R; sc0.save(); D.draw(sc0, R2, L, o); sc0.restore(); }
    drawSolidInRoom(g, R, it, b, lift, R.bw || R.w, R.bh || R.h, DEPTH_K);
    const dy0 = lift ? R.P(b.uc, 1, b.zc)[1] - R.P(b.uc, 1 - lift, b.zc)[1] : 0;
    return [R.P(b.u0, b.v0, b.z0), R.P(b.u1, b.v0, b.z0), R.P(b.u1, 1, b.z0), R.P(b.u0, 1, b.z0), R.P(b.u0, b.v0, b.z1), R.P(b.u1, b.v0, b.z1)].map((p) => [p[0], p[1] - dy0]);
  }
  const R2 = b.turn ? rotRoom(R, b.uc, b.zc, b.turn) : R, [ax, ay0] = R.P(b.uc, 1, b.zc), dy = lift ? ay0 - R.P(b.uc, 1 - lift, b.zc)[1] : 0, ay = ay0 - dy;
  g.save(); if (dy) g.translate(0, -dy); if (it.f === -1 && !D.noFlip) { g.translate(ax, 0); g.scale(-1, 1); g.translate(-ax, 0); }
  if (sc !== 1) { g.translate(ax, ay0); g.scale(sc, sc); g.translate(-ax, -ay0); } D.draw(g, R2, L, o); g.restore(); follow(ax, ay0, sc);
  if (dy) { const n0 = o.lamps ? o.lamps.length : 0; }
  const up = (p) => [p[0], p[1] - dy];
  return [R.P(b.u0, b.v0, b.z0), R.P(b.u1, b.v0, b.z0), R.P(b.u1, 1, b.z0), R.P(b.u0, 1, b.z0), R.P(b.u0, b.v0, b.z1), R.P(b.u1, b.v0, b.z1)].map(up);
}
function drawInterior(g, style, cfg, opts = {}) {
  const H = HOUSES2[style] || HOUSES2.cabin, C = interiorCfg(style, cfg), t = opts.t || 0, night = !!opts.night;
  const out = { w: H.w, h: H.h, spots: [], bed: null, rooms: [], items: [], uses: [] };
  H.under(g, { night, t });
  g.save(); H.clip(g); g.clip();
  H.rooms.forEach((r, ri) => {
    const rv = bigRoom(r), F = 1 / ROOMY, R = Room(0, 0, rv.w, rv.h, { vp: rv.vp, k: rv.k });
    const n0 = out.items.length, s0 = out.spots.length, u0 = out.uses.length, hadBed = !!out.bed, map = (x, y) => [r.x + x * F, r.y + y * F];
    g.save(); g.translate(r.x, r.y); g.scale(F, F);
    drawOneRoom(g, rv, ri, R, C, out, { night, t, smoking: opts.smoking });
    g.restore();
    for (let i = n0; i < out.items.length; i++) { const q = out.items[i]; [q.x, q.y] = map(q.x, q.y); q.w *= F; q.h *= F; if (q.poly) q.poly = q.poly.map((p) => map(p[0], p[1])); }
    for (let i = s0; i < out.spots.length; i++) { const sp = out.spots[i]; [sp.x, sp.y] = map(sp.x, sp.y); sp.s = (sp.s || 1) * F; }
    for (let i = u0; i < out.uses.length; i++) { const sp = out.uses[i]; [sp.x, sp.y] = map(sp.x, sp.y); sp.s = (sp.s || 1) * F; sp.room = r.id; }
    if (!hadBed && out.bed) { [out.bed.x, out.bed.y] = map(out.bed.x, out.bed.y); out.bedScale = F; }
    out.rooms.push({ id: r.id, name: r.name, x: r.x, y: r.y, w: r.w, h: r.h, R, F });
    if (opts.labels !== false) roomLabel(g, r.name.toUpperCase(), r.x + 8, r.y + 12, night);
  });
  g.restore();
  H.over(g, { night, t });
  (opts.trinkets || []).forEach((tr, i) => { if (i < out.spots.length) trinketAtSpot(g, tr, out.spots[i], i, opts); });
  if (!out.bed) { const r = H.rooms[0]; out.bed = { x: r.x + r.w * .35, y: r.y + r.h * .85 }; }
  return out;
}
function drawOneRoom(g, r, ri, R, C, out, { night, t, clip = true, smoking = false }) {
  {
    const m = Object.assign({ wall: 'plain', wallCol: '#f2e6cf', floor: 'boards', floorCol: '#a8774f', light: 'warm' }, C.rooms[r.id]);
    if (!m.wallCol || m.wallCol === 'none') m.wallCol = '#efebe4'; if (!m.floorCol || m.floorCol === 'none') m.floorCol = '#cfc8bb';   // "Original": the pattern as designed
    g.save(); if (clip) { ROOM_CLIP(g, r); g.clip(); }
    roomShell(g, R, { back: m.wallCol, side: ishade(m.wallCol, -0.08), floor: m.floorCol, ceil: r.open ? false : ishade(m.wallCol, -0.25) });
    if (r.open) { const P = R.P, s = g.createLinearGradient(0, r.y, 0, r.y + r.h * .4); s.addColorStop(0, night ? '#121830' : '#8cc6ea'); s.addColorStop(1, night ? '#2d2a4a' : '#dff0f7'); rFill(g, [P(0, 0, 0), P(1, 0, 0), P(1, 0, 1), P(0, 0, 1)], s); }
    const back = quad(R, 0, 1, 0, 1, 1); paintWall(g, back, m.wall, m.wallCol, ri * 31 + 7);
    WALL_T = t;
    [[0, 1], [1, 0]].forEach(([u]) => { const P = R.P, side = [P(u, 0, 0), P(u, 0, 1), P(u, 1, 1), P(u, 1, 0)], dep = R.w * 0.62;
      g.save(); g.globalAlpha = ['sky', 'vapor', 'marble', 'psych', 'chrome', 'galaxy', 'grid', 'wavy'].includes(m.wall) ? 1 : .82; paintWallMapped(g, side[0], side[1], side[3], side, m.wall, ishade(m.wallCol, -0.08), ri * 17 + u, dep, R.h); g.restore();
      g.save(); rPoly(g, side); g.clip(); const sh = g.createLinearGradient(side[0][0], 0, side[1][0], 0); sh.addColorStop(0, 'rgba(0,0,0,.22)'); sh.addColorStop(1, 'rgba(0,0,0,.04)'); g.fillStyle = sh; g.fillRect(Math.min(side[0][0], side[1][0]) - 2, Math.min(side[0][1], side[1][1]) - 2, Math.abs(side[1][0] - side[0][0]) + 4, Math.abs(side[3][1] - side[0][1]) + 4); g.restore(); });
    if (r.glass) { const P = R.P, bw = back; sky(g, bw, night, bw[0][0], bw[0][1], bw[1][0], bw[2][1]); (r.glass === 'city' && typeof cityline === 'function' ? cityline : pines)(g, bw[0][0], bw[1][0], bw[2][1], r.h * .34, night); g.strokeStyle = '#1d1d22'; g.lineWidth = 1.4; for (const u of [.25, .5, .75]) { const a = P(u, 0, 1), b = P(u, 1, 1); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); } }
    paintFloor(g, R, m.floor, m.floorCol, ri * 13 + 3);
    if (!night && (m.light === 'day' || r.glass || r.open)) rLightPatch(g, R, .15, .7, .2, .9, false, .22);
    roomCorners(g, R, .35);
    const o = { t, night, lamps: [], spots: out.spots, uses: out.uses, smoking, it: null, bed: null };
    const mine = C.items.map((it, idx) => ({ it, idx })).filter(({ it }) => it.room === r.id && ITEMS[it.k]);
    // things stacked on top of other things (a lamp on the desk) are drawn straight after what they sit on
    const byId = {}; mine.forEach((m) => { if (m.it.id) byId[m.it.id] = m; });
    const onTop = (m) => m.it.on && byId[m.it.on] && byId[m.it.on] !== m && ITEMS[byId[m.it.on].it.k].top && ITEMS[m.it.k].type === 'floor';
    const kids = mine.filter(onTop), base = mine.filter((m) => !onTop(m));
    // wall things, then flat things on the floor, then everything else back to front
    const order0 = base.filter(({ it }) => ITEMS[it.k].type === 'wall').concat(base.filter(({ it }) => ITEMS[it.k].flat), base.filter(({ it }) => ITEMS[it.k].type === 'floor' && !ITEMS[it.k].flat).sort((a, b) => (b.it.z || 0) - (a.it.z || 0)));
    const order = []; order0.forEach((m) => { order.push(m); kids.filter((k) => k.it.on === m.it.id).forEach((k) => order.push(Object.assign({ parent: m.it }, k))); });
    const LG = typeof RS !== 'undefined' && RS.layer ? RS.layer(g, { shade: .26, light: .16, grain: .1, key: 'room:' + r.id + ':' + ri, rect: [r.x, r.y, r.w, r.h], sig: JSON.stringify(order.map((q) => q.it)) + '|' + g.getTransform().e.toFixed(0) + ',' + g.getTransform().f.toFixed(0) + ',' + g.getTransform().a.toFixed(3) }) : null, gi = LG ? LG.g : g;   // drawn into a layer so they get the finishing pass
    order.forEach(({ it, idx, parent }) => { const tg = ITEMS[it.k].type === 'wall' ? g : gi;   // (things on the walls keep their glow untouched)
      const pts = parent ? drawStacked(tg, R, it, parent, o) : drawItem(tg, R, it, o); if (!pts) return; if (o.bed && !out.bed) out.bed = { x: o.bed[0], y: o.bed[1] };
      const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]); out.items.push({ idx, room: r.id, x: Math.min(...xs), y: Math.min(...ys), w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys), poly: pts }); });
    if (LG) LG.done();
    paintLight(g, R, m.light, night, o.lamps);
    g.restore();
  }
}
// ---------------------------------------------------------------- the 3D room editor: one room, big, with a grid on every surface
// The room is drawn at its real size (so furniture keeps its proportions) with a bit more depth, then zoomed to fit (opts.fit).
function drawRoomEditor(g, style, cfg, roomId, opts = {}) {
  const H = HOUSES2[style] || HOUSES2.cabin, C = interiorCfg(style, cfg), ri = Math.max(0, H.rooms.findIndex((q) => q.id === roomId)), r = bigRoom(H.rooms[ri]);
  const W = opts.w || 800, Hh = opts.h || 520, k = Math.min(W / (r.w * 1.02), Hh / (r.h * 1.02)), ox = (W - r.w * k) / 2, oy = (Hh - r.h * k) / 2;
  g.save(); g.translate(ox, oy); g.scale(k, k); g.translate(-r.x, -r.y);
  const R = Room(r.x, r.y, r.w, r.h, { vp: [r.x + r.w / 2, r.y + r.h * .4], k: Math.max(.56, r.k) });
  const out = { spots: [], bed: null, items: [] };
  g.fillStyle = '#0d0c12'; g.fillRect(r.x - r.w, r.y - r.h, r.w * 3, r.h * 3);
  drawOneRoom(g, r, ri, R, C, out, { night: !!opts.night, t: opts.t || 0, clip: false });
  // the grid: floor, ceiling, back wall and both side walls
  if (opts.grid !== false) {
  const P = R.P, line = (a, b) => { g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); };
  g.save(); g.lineWidth = 1 / k; const hi = opts.surf;
  const col = (s) => (hi === s ? 'rgba(57,255,20,.55)' : 'rgba(127,227,212,.28)');
  for (let i = 0; i <= 10; i++) { const u = i / 10; g.strokeStyle = col('floor'); line(P(u, 1, 0), P(u, 1, 1)); g.strokeStyle = col('ceil'); line(P(u, 0, 0), P(u, 0, 1)); g.strokeStyle = col('back'); line(P(u, 0, 1), P(u, 1, 1)); }
  for (let i = 0; i <= 8; i++) { const z = i / 8; g.strokeStyle = col('floor'); line(P(0, 1, z), P(1, 1, z)); g.strokeStyle = col('ceil'); line(P(0, 0, z), P(1, 0, z)); g.strokeStyle = col('left'); line(P(0, 0, z), P(0, 1, z)); g.strokeStyle = col('right'); line(P(1, 0, z), P(1, 1, z)); }
  for (let i = 0; i <= 8; i++) { const v = i / 8; g.strokeStyle = col('back'); line(P(0, v, 1), P(1, v, 1)); g.strokeStyle = col('left'); line(P(0, v, 0), P(0, v, 1)); g.strokeStyle = col('right'); line(P(1, v, 0), P(1, v, 1)); }
  g.restore();
  }
  const sel = out.items.find((q) => q.idx === opts.sel);
  if (sel && sel.poly) { g.save(); g.strokeStyle = '#39ff14'; g.lineWidth = 2 / k; g.setLineDash([5 / k, 4 / k]); g.strokeRect(sel.x - 3 / k, sel.y - 3 / k, sel.w + 6 / k, sel.h + 6 / k); g.restore(); }
  g.restore();
  const toScreen = ([x, y]) => [(x - r.x) * k + ox, (y - r.y) * k + oy];
  return { R, k, ox, oy, room: r, items: out.items.map((q) => Object.assign({}, q, { sx: (q.x - r.x) * k + ox, sy: (q.y - r.y) * k + oy, sw: q.w * k, sh: q.h * k })), toScreen,
    fromScreen: (x, y) => [(x - ox) / k + r.x, (y - oy) / k + r.y] };
}
// which surface of the editor room a point is on, and where on it (u across, v down, z depth)
function roomSurfaceAt(R, x, y) {
  const P = R.P, b0 = P(0, 0, 1), b1 = P(1, 1, 1), vx = R.vp[0], vy = R.vp[1], K = R.K, cl = (v) => Math.max(0, Math.min(1, v));
  if (x >= b0[0] && x <= b1[0] && y >= b0[1] && y <= b1[1]) return { surf: 'back', u: (x - b0[0]) / (b1[0] - b0[0]), v: (y - b0[1]) / (b1[1] - b0[1]), z: 1 };
  const zFromY = (yy, v) => { const fy = R.y + v * R.h; return cl((1 - (yy - vy) / (fy - vy)) / K); }, zFromX = (xx, u) => { const fx = R.x + u * R.w; return cl((1 - (xx - vx) / (fx - vx)) / K); };
  if (y > b1[1]) { const z = zFromY(y, 1), a = P(0, 1, z), b = P(1, 1, z); return { surf: 'floor', z, u: cl((x - a[0]) / (b[0] - a[0])) }; }
  if (x < b0[0]) { const z = zFromX(x, 0), a = P(0, 0, z), b = P(0, 1, z); return { surf: 'left', z, v: cl((y - a[1]) / (b[1] - a[1])) }; }
  if (x > b1[0]) { const z = zFromX(x, 1), a = P(1, 0, z), b = P(1, 1, z); return { surf: 'right', z, v: cl((y - a[1]) / (b[1] - a[1])) }; }
  const z = zFromY(y, 0), a = P(0, 0, z), b = P(1, 0, z); return { surf: 'ceil', z, u: cl((x - a[0]) / (b[0] - a[0])) };
}
// convert a point on the panel into a room's u (across) and z (depth) for dragging furniture
function interiorPick(lay, x, y) {
  for (const r of lay.rooms) { if (x < r.x || x > r.x + r.w || y < r.y || y > r.y + r.h) continue; const R = r.R;
    if (r.F) { x = (x - r.x) / r.F; y = (y - r.y) / r.F; }
    // find z so the floor at that depth is at y, then u at that depth
    let lo = 0, hi = 1; for (let i = 0; i < 18; i++) { const mid = (lo + hi) / 2, py = R.P(.5, 1, mid)[1]; if (py > y) lo = mid; else hi = mid; }
    const z = (lo + hi) / 2, a = R.P(0, 1, z), b = R.P(1, 1, z), u = (x - a[0]) / (b[0] - a[0]);
    const bw = quad(R, 0, 1, 0, 1, 1), v = (y - bw[0][1]) / (bw[2][1] - bw[0][1]), uw = (x - bw[0][0]) / (bw[1][0] - bw[0][0]);
    return { room: r.id, u: Math.max(0, Math.min(1, u)), z: Math.max(0, Math.min(.95, z)), uw: Math.max(0, Math.min(1, uw)), v: Math.max(0, Math.min(1, v)) };
  }
  return null;
}

// surfaces you can put small things on (how high the top is, in the item's own units)
(function () { const TOPS = { desk: 31, snacks: 26, kitchen: 34, cabinet: 70, bookshelf: 80, fridge: 74, wardrobe: 76, records: 26, fishtank: 46, bed: 23, couch: 14, armchair: 14 };
  for (const [k, v] of Object.entries(TOPS)) if (ITEMS[k]) ITEMS[k].top = v; })();
