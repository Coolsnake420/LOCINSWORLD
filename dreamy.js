// Dreamy late-90s 3D: wallpapers, floors and lighting with a bit of early computer-graphics psychedelia,
// and furniture to match (a sky-and-clouds bust, floating chrome spheres, a spinning pyramid...).
// Loaded after interior.js; adds to WALLS, FLOORS, LIGHTS and ITEMS. All original designs.

Object.assign(WALLS, { sky: { name: 'Blue sky' }, vapor: { name: 'Sunset grid' }, marble: { name: 'Marble' }, psych: { name: 'Psychedelic rings' },
  chrome: { name: 'Chrome' }, galaxy: { name: 'Galaxy' }, grid: { name: 'Neon wireframe' }, wavy: { name: 'Rainbow waves' } });
Object.assign(FLOORS, { neongrid: { name: 'Neon grid' }, marble: { name: 'Marble checks' }, clouds: { name: 'Clouds' }, pool: { name: 'Pool water' }, chromecheck: { name: 'Glossy checks' }, rainbow: { name: 'Rainbow road' } });
Object.assign(LIGHTS, { vapor: { name: 'Vaporwave' }, acid: { name: 'Acid trip' }, void: { name: 'The void' } });

function dreamCloud(g, x, y, s, a = 1) {
  g.save(); g.globalAlpha = a;
  const puffs = [[0, 0, 1], [-1.1, 0.25, 0.75], [1.1, 0.25, 0.8], [-0.5, -0.45, 0.8], [0.55, -0.4, 0.72], [-1.8, 0.45, 0.5], [1.8, 0.45, 0.55]];
  g.fillStyle = 'rgba(120,160,220,.35)'; for (const [px, py, r] of puffs) { g.beginPath(); g.arc(x + px * 10 * s, y + py * 10 * s + 2 * s, r * 10 * s, 0, 7); g.fill(); }
  g.fillStyle = '#ffffff'; for (const [px, py, r] of puffs) { g.beginPath(); g.arc(x + px * 10 * s, y + py * 10 * s, r * 10 * s, 0, 7); g.fill(); }
  g.restore();
}
function skyFill(g, x, y, w, h, seed, t, top = '#3d8fef', bottom = '#c9ecff', cs = 1) {
  const gr = g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, top); gr.addColorStop(1, bottom); g.fillStyle = gr; g.fillRect(x, y, w, h);
  const R2 = hashR(seed); for (let i = 0; i < Math.max(3, w * h / (5000 * cs * cs)); i++) { const cx = x + ((R2() * w + t * 4 * cs * (0.5 + R2())) % (w + 60 * cs)) - 30 * cs, cy = y + R2() * h * 0.9; dreamCloud(g, cx, cy, (0.5 + R2() * 1.1) * cs, 0.95); }
}
function marbleFill(g, x, y, w, h, seed, base, vein = 'rgba(120,110,140,.35)') {
  g.fillStyle = base; g.fillRect(x, y, w, h); const R2 = hashR(seed);
  g.lineCap = 'round';
  for (let i = 0; i < Math.max(4, w * h / 2500); i++) { let px = x + R2() * w, py = y + R2() * h; g.strokeStyle = R2() < 0.2 ? 'rgba(200,160,80,.45)' : vein; g.lineWidth = 0.4 + R2() * 1.4; g.beginPath(); g.moveTo(px, py);
    for (let k = 0; k < 5; k++) { const nx = px + (R2() - 0.3) * 50, ny = py + (R2() - 0.5) * 30; g.quadraticCurveTo(px + (R2() - 0.5) * 30, py + (R2() - 0.5) * 30, nx, ny); px = nx; py = ny; } g.stroke(); }
  const gl = g.createLinearGradient(x, y, x + w, y + h); gl.addColorStop(0, 'rgba(255,255,255,.25)'); gl.addColorStop(0.5, 'rgba(255,255,255,0)'); gl.addColorStop(1, 'rgba(255,255,255,.15)'); g.fillStyle = gl; g.fillRect(x, y, w, h);
}
// wallpapers (x, y, w, h is the wall, flat)
function dreamyWall(g, kind, col, seed, x, y, w, h, t) {
  if (kind === 'sky') skyFill(g, x, y, w, h, seed, t);
  else if (kind === 'vapor') {
    const gr = g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, '#1b0638'); gr.addColorStop(0.45, '#7a1e8a'); gr.addColorStop(0.7, '#ff4fa3'); gr.addColorStop(1, '#ffb86b'); g.fillStyle = gr; g.fillRect(x, y, w, h);
    const cx = x + w / 2, cy = y + h * 0.62, r = Math.min(w, h) * 0.3; g.save(); g.beginPath(); g.arc(cx, cy, r, 0, 7); g.clip();
    const sg = g.createLinearGradient(0, cy - r, 0, cy + r); sg.addColorStop(0, '#fff36b'); sg.addColorStop(1, '#ff3d8b'); g.fillStyle = sg; g.fillRect(cx - r, cy - r, r * 2, r * 2);
    g.fillStyle = 'rgba(80,10,90,.9)'; for (let k = 0; k < 7; k++) { const yy = cy + r * (0.05 + k * 0.14), hh = 1.2 + k * 1.1; g.fillRect(cx - r, yy, r * 2, hh); } g.restore();
    g.strokeStyle = 'rgba(0,255,240,.55)'; g.lineWidth = 1; const hy = y + h * 0.82; for (let i = 0; i <= 14; i++) { const xx = x + (i / 14) * w; g.beginPath(); g.moveTo(xx, hy); g.lineTo(cx + (xx - cx) * 2.2, y + h); g.stroke(); }
    for (let k = 0; k < 5; k++) { const yy = hy + (y + h - hy) * Math.pow(k / 5, 1.6); g.beginPath(); g.moveTo(x, yy); g.lineTo(x + w, yy); g.stroke(); }
  }
  else if (kind === 'marble') marbleFill(g, x, y, w, h, seed, col);
  else if (kind === 'psych') {
    const cx = x + w * 0.5, cy = y + h * 0.45, maxR = Math.hypot(w, h);
    for (let r = maxR, i = 0; r > 0; r -= 9, i++) { g.fillStyle = `hsl(${(i * 34 + t * 40) % 360},90%,${i % 2 ? 62 : 52}%)`; g.beginPath(); g.arc(cx + Math.sin(i * 0.4 + t) * 3, cy + Math.cos(i * 0.3 + t) * 3, r, 0, 7); g.fill(); }
  }
  else if (kind === 'chrome') {
    for (let xx = x, i = 0; xx < x + w; xx += 34, i++) { const gr = g.createLinearGradient(xx, 0, xx + 34, 0); gr.addColorStop(0, '#5f6670'); gr.addColorStop(0.3, '#f4f8ff'); gr.addColorStop(0.55, '#9aa3b0'); gr.addColorStop(0.8, '#dfe6ef'); gr.addColorStop(1, '#5f6670'); g.fillStyle = gr; g.fillRect(xx, y, 34, h); }
    const sh = g.createLinearGradient(0, y, 0, y + h); sh.addColorStop(0, 'rgba(160,200,255,.25)'); sh.addColorStop(0.5, 'rgba(255,255,255,0)'); sh.addColorStop(1, 'rgba(255,150,220,.2)'); g.fillStyle = sh; g.fillRect(x, y, w, h);
  }
  else if (kind === 'galaxy') {
    g.fillStyle = '#07051a'; g.fillRect(x, y, w, h); const R2 = hashR(seed);
    for (let i = 0; i < 4; i++) { const cx = x + R2() * w, cy = y + R2() * h, r = 40 + R2() * 80, gr = g.createRadialGradient(cx, cy, 0, cx, cy, r); gr.addColorStop(0, ['rgba(180,80,255,.45)', 'rgba(0,220,255,.35)', 'rgba(255,80,160,.35)'][i % 3]); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x, y, w, h); }
    for (let i = 0; i < w * h / 90; i++) { const tw = 0.5 + 0.5 * Math.sin(t * 2 + i); g.fillStyle = `rgba(255,255,255,${0.35 + 0.6 * tw * R2()})`; g.fillRect(x + R2() * w, y + R2() * h, R2() < 0.1 ? 2 : 1, R2() < 0.1 ? 2 : 1); }
  }
  else if (kind === 'grid') {
    g.fillStyle = '#0a0018'; g.fillRect(x, y, w, h); g.save(); g.strokeStyle = 'rgba(255,47,210,.8)'; g.shadowColor = '#ff2fd2'; g.shadowBlur = 6; g.lineWidth = 1;
    const off = (t * 10) % 24; for (let xx = x; xx <= x + w; xx += 24) { g.beginPath(); g.moveTo(xx, y); g.lineTo(xx, y + h); g.stroke(); } for (let yy = y + off; yy <= y + h; yy += 24) { g.beginPath(); g.moveTo(x, yy); g.lineTo(x + w, yy); g.stroke(); } g.restore();
  }
  else if (kind === 'wavy') {
    for (let yy = y - 20, i = 0; yy < y + h + 20; yy += 12, i++) { g.fillStyle = `hsl(${(i * 30 + t * 30) % 360},85%,60%)`; g.beginPath(); g.moveTo(x, yy);
      for (let xx = x; xx <= x + w + 6; xx += 6) g.lineTo(xx, yy + Math.sin(xx * 0.05 + i * 0.6 + t) * 6); g.lineTo(x + w, yy + 14); for (let xx = x + w; xx >= x - 6; xx -= 6) g.lineTo(xx, yy + 14 + Math.sin(xx * 0.05 + (i + 1) * 0.6 + t) * 6); g.closePath(); g.fill(); }
  }
}
// floors (the floor quad is already clipped); return true when handled
function dreamyFloor(g, R, kind, col, seed, t) {
  const P = R.P, quadAt = (u0, u1, z0, z1) => [P(u0, 1, z0), P(u1, 1, z0), P(u1, 1, z1), P(u0, 1, z1)], line = (u0, z0, u1, z1) => { const a = P(u0, 1, z0), b = P(u1, 1, z1); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); };
  const box = [P(0, 1, 0), P(1, 1, 1)], fx = Math.min(box[0][0], P(0, 1, 1)[0]) - 2, fy = P(0, 1, 1)[1] - 2, fw = Math.abs(P(1, 1, 0)[0] - P(0, 1, 0)[0]) + 4, fh = P(0, 1, 0)[1] - P(0, 1, 1)[1] + 4;
  if (kind === 'neongrid') { rFill(g, quadAt(0, 1, 0, 1), '#07001a'); g.save(); g.strokeStyle = 'rgba(0,240,255,.85)'; g.shadowColor = '#00e5ff'; g.shadowBlur = 6; g.lineWidth = 1.2;
    for (let u = 0; u <= 1.001; u += 1 / 12) line(u, 0, u, 1); const off = (t * 0.15) % (1 / 8); for (let z = off; z <= 1; z += 1 / 8) line(0, z, 1, z); g.restore(); return true; }
  if (kind === 'marble') { for (let i = 0; i < 8; i++) for (let j = 0; j < 6; j++) { const q = quadAt(i / 8, (i + 1) / 8, j / 6, (j + 1) / 6); g.save(); rPoly(g, q); g.clip(); const xs = q.map((p) => p[0]), ys = q.map((p) => p[1]);
      marbleFill(g, Math.min(...xs), Math.min(...ys), Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys), seed + i * 7 + j, (i + j) % 2 ? '#1d1a24' : '#f2eef6', (i + j) % 2 ? 'rgba(200,190,230,.3)' : 'rgba(120,110,140,.35)'); g.restore(); }
    return true; }
  if (kind === 'clouds') { const gr = g.createLinearGradient(0, fy, 0, fy + fh); gr.addColorStop(0, '#9fd4ff'); gr.addColorStop(1, '#4a9cf0'); rFill(g, quadAt(0, 1, 0, 1), gr);
    const R2 = hashR(seed); for (let i = 0; i < 16; i++) { const u = (R2() + t * 0.01) % 1, z = R2(), p = P(u, 1, z), s = R.S(z); g.save(); g.translate(p[0], p[1]); g.scale(1, 0.45); dreamCloud(g, 0, 0, (0.9 + R2()) * s * 1.6, 0.95); g.restore(); }
    return true; }
  if (kind === 'pool') { const gr = g.createLinearGradient(0, fy, 0, fy + fh); gr.addColorStop(0, '#1a8fb0'); gr.addColorStop(1, '#4fd6e8'); rFill(g, quadAt(0, 1, 0, 1), gr);
    g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = 1.2; for (let j = 0; j < 14; j++) { const z = j / 14; g.beginPath(); for (let i = 0; i <= 30; i++) { const u = i / 30, p = P(u, 1, z + Math.sin(u * 14 + t * 2 + j) * 0.012); i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); } g.stroke(); }
    return true; }
  if (kind === 'chromecheck') { for (let i = 0; i < 10; i++) for (let j = 0; j < 7; j++) rFill(g, quadAt(i / 10, (i + 1) / 10, j / 7, (j + 1) / 7), (i + j) % 2 ? '#0c0c12' : '#f4f4f8');
    const gl = g.createLinearGradient(0, fy, 0, fy + fh); gl.addColorStop(0, 'rgba(255,255,255,0)'); gl.addColorStop(0.6, 'rgba(160,200,255,.18)'); gl.addColorStop(1, 'rgba(255,150,230,.22)'); g.fillStyle = gl; g.fillRect(fx, fy, fw, fh); return true; }
  if (kind === 'rainbow') { const n = 7; for (let i = 0; i < n; i++) rFill(g, quadAt(i / n, (i + 1) / n, 0, 1), `hsl(${i * 300 / n + (t * 20) % 360},85%,58%)`);
    g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 1; for (let z = (t * 0.2) % 0.1; z < 1; z += 0.1) line(0, z, 1, z); return true; }
  return false;
}
function dreamyLight(g, R, kind, night, t, a, c) {
  const x = a[0], y = a[1], w = c[0] - a[0], h = c[1] - a[1];
  if (kind === 'vapor') { g.save(); g.globalCompositeOperation = 'lighter'; const gr = g.createLinearGradient(x, y, x + w, y + h); gr.addColorStop(0, 'rgba(255,60,200,.22)'); gr.addColorStop(1, 'rgba(0,220,255,.22)'); g.fillStyle = gr; g.fillRect(x, y, w, h); g.restore();
    g.fillStyle = 'rgba(0,0,0,.06)'; for (let yy = y; yy < y + h; yy += 3) g.fillRect(x, yy, w, 1); }
  if (kind === 'acid') { g.save(); g.globalCompositeOperation = 'overlay'; g.fillStyle = `hsla(${(t * 50) % 360},100%,55%,.35)`; g.fillRect(x, y, w, h); g.restore(); }
  if (kind === 'void') { const gr = g.createRadialGradient(x + w / 2, y + h * 0.45, 10, x + w / 2, y + h * 0.45, Math.max(w, h) * 0.7); gr.addColorStop(0, 'rgba(10,0,30,0)'); gr.addColorStop(1, 'rgba(10,0,30,.65)'); g.fillStyle = gr; g.fillRect(x, y, w, h); }
}

// ---------------------------------------------------------------- the furniture
// helpers: where an item stands, how big things are at its depth (and its own size)
const dStand = (R, b, o) => { const p = R.P((b.u0 + b.u1) / 2, 1, (b.z0 + b.z1) / 2), s = R.S((b.z0 + b.z1) / 2); return { p, s }; };   // the canvas is already scaled by the item's size
function floorShadow(g, x, y, rx, ry, a = 0.3) { g.save(); g.filter = 'blur(2px)'; g.fillStyle = `rgba(15,8,25,${a})`; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); g.restore(); }
function skyClip(g, t, x, y, w, h, seed, s = 1) { skyFill(g, x, y, w, h, seed, t, '#1f6fe0', '#a9dcff', 0.32 * s); }
function chromeBall(g, cx, cy, r, kind, t) {
  if (kind === 'rainbow') { for (let i = 6; i >= 0; i--) { g.beginPath(); g.arc(cx - r * 0.15 * (6 - i) / 6, cy - r * 0.15 * (6 - i) / 6, r * (i + 1) / 7, 0, 7); g.fillStyle = `hsl(${(i * 50 + t * 60) % 360},90%,${55 + i * 3}%)`; g.fill(); } }
  else if (kind === 'glass') { const gr = g.createRadialGradient(cx - r * .3, cy - r * .3, r * .1, cx, cy, r); gr.addColorStop(0, 'rgba(255,255,255,.9)'); gr.addColorStop(0.4, 'rgba(160,230,255,.35)'); gr.addColorStop(1, 'rgba(120,80,255,.55)'); g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fillStyle = gr; g.fill(); }
  else { g.save(); g.beginPath(); g.arc(cx, cy, r, 0, 7); g.clip();
    const sky = g.createLinearGradient(0, cy - r, 0, cy + r); sky.addColorStop(0, '#2c3c66'); sky.addColorStop(0.48, '#c9e4ff'); sky.addColorStop(0.5, '#3a2c3a'); sky.addColorStop(1, '#bfa3b8'); g.fillStyle = sky; g.fillRect(cx - r, cy - r, r * 2, r * 2);
    g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(cx - r * 0.55, cy - r * 0.62, r * 0.32, r * 0.42); g.restore(); }
  const sh = g.createRadialGradient(cx - r * .35, cy - r * .4, r * .05, cx, cy, r * 1.05); sh.addColorStop(0, 'rgba(255,255,255,.85)'); sh.addColorStop(0.25, 'rgba(255,255,255,0)'); sh.addColorStop(0.85, 'rgba(0,0,30,0)'); sh.addColorStop(1, 'rgba(0,0,30,.45)');
  g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fillStyle = sh; g.fill(); g.strokeStyle = 'rgba(20,10,40,.6)'; g.lineWidth = 0.8; g.stroke();
}
Object.assign(ITEMS, {
  bust: { name: 'Sky bust', type: 'floor', w: 34, h: 78, d: 0.16, cat: 'Dreamy', variants: 3, draw(g, R, b, o) {
    const { p, s } = dStand(R, b, o), t = o.t || 0, v = (o.it.variant || 0) % 3, x = p[0], y = p[1];
    floorShadow(g, x + 3 * s, y, 16 * s, 4 * s, 0.35);
    // the plinth
    const pw = 15 * s, ph = 30 * s, gr = g.createLinearGradient(x - pw, 0, x + pw, 0); gr.addColorStop(0, '#d9d2e6'); gr.addColorStop(0.5, '#ffffff'); gr.addColorStop(1, '#a99fbe');
    g.fillStyle = gr; g.fillRect(x - pw, y - ph, pw * 2, ph); g.strokeStyle = IL; g.lineWidth = .8; g.strokeRect(x - pw, y - ph, pw * 2, ph);
    g.fillStyle = '#efeaf6'; g.fillRect(x - pw - 2 * s, y - ph - 3 * s, (pw + 2 * s) * 2, 3 * s); g.strokeRect(x - pw - 2 * s, y - ph - 3 * s, (pw + 2 * s) * 2, 3 * s);
    // a classical bust in profile (head turned to the side, curls at the back, a drape over the chest), filled with sky, chrome or marble
    const by = y - ph - 3 * s, P = (px, py) => [x + px * s, by + py * s];
    const bust = () => { g.beginPath(); const m = (q) => g.moveTo(...P(...q)), l = (q) => g.lineTo(...P(...q)), qc = (c, q) => g.quadraticCurveTo(...P(...c), ...P(...q)), bc = (c1, c2, q) => g.bezierCurveTo(...P(...c1), ...P(...c2), ...P(...q));
      m([-18, 0]); bc([-19, -6], [-15, -10], [-9, -13]); qc([-7, -16], [-7.5, -20]); bc([-12, -23], [-13.5, -31], [-10, -37]); bc([-7, -43], [1, -46], [6, -42.5]);
      bc([9, -40], [10.5, -37], [10.4, -34]); qc([10, -32.6], [11, -31.6]); l([14.2, -27.6]); qc([13.6, -26.6], [11.2, -26.8]); qc([12.4, -25.6], [11.4, -24.8]); qc([12.2, -23.6], [11, -22.8]);
      qc([11.6, -20.4], [9.6, -19.2]); qc([6, -18.2], [4.4, -18.6]); l([4.8, -15]); bc([9, -14], [15, -10], [17.6, -5]); qc([18.6, -2], [18, 0]); qc([0, 2.4], [-18, 0]); g.closePath(); };
    g.save(); bust(); g.clip();
    if (v === 0) skyClip(g, t, x - 20 * s, by - 48 * s, 40 * s, 52 * s, 5, s);
    else if (v === 1) { const cg = g.createLinearGradient(x - 16 * s, by - 46 * s, x + 16 * s, by); cg.addColorStop(0, '#5f6670'); cg.addColorStop(0.3, '#ffffff'); cg.addColorStop(0.5, '#8a93a3'); cg.addColorStop(0.7, '#f2c6ff'); cg.addColorStop(1, '#e9eef6'); g.fillStyle = cg; g.fillRect(x - 20 * s, by - 48 * s, 40 * s, 52 * s); }
    else marbleFill(g, x - 20 * s, by - 48 * s, 40 * s, 52 * s, 9, '#f6d6e4');
    // shading: the far side in shadow, curls at the back of the head, the eye, an ear, folds of the drape
    const sh = g.createLinearGradient(x - 16 * s, 0, x + 14 * s, 0); sh.addColorStop(0, 'rgba(20,20,60,.32)'); sh.addColorStop(0.55, 'rgba(255,255,255,0)'); sh.addColorStop(1, 'rgba(255,255,255,.25)'); g.fillStyle = sh; g.fillRect(x - 20 * s, by - 48 * s, 40 * s, 52 * s);
    g.strokeStyle = 'rgba(20,30,80,.35)'; g.lineWidth = .8 * s;
    [[-8, -38], [-10.5, -33], [-9.5, -27.5], [-4, -42], [1, -43.5], [-6, -24.5]].forEach(([cx, cy]) => { g.beginPath(); g.arc(x + cx * s, by + cy * s, 2.4 * s, 0.4, Math.PI * 1.8); g.stroke(); });
    g.beginPath(); g.ellipse(x - 1.6 * s, by - 30 * s, 1.8 * s, 3 * s, 0, 0, 7); g.stroke();
    g.beginPath(); g.moveTo(x + 6 * s, by - 33.4 * s); g.quadraticCurveTo(x + 8 * s, by - 34.4 * s, x + 9.4 * s, by - 33 * s); g.stroke(); g.fillStyle = 'rgba(20,30,80,.3)'; g.beginPath(); g.ellipse(x + 7.6 * s, by - 32.4 * s, 1.1 * s, .6 * s, 0, 0, 7); g.fill();
    g.beginPath(); g.moveTo(x + 9.4 * s, by - 37.4 * s); g.quadraticCurveTo(x + 7 * s, by - 38.6 * s, x + 4.6 * s, by - 37.6 * s); g.stroke();
    g.strokeStyle = 'rgba(20,30,80,.28)'; g.lineWidth = .9 * s; [[-12, -2, 4, -12], [-6, -1, 9, -10], [0, 0, 13, -7]].forEach(([x0, y0, x1, y1]) => { g.beginPath(); g.moveTo(x + x0 * s, by + y0 * s); g.quadraticCurveTo(x + (x0 + x1) / 2 * s, by + (y0 + y1) / 2 * s + 3 * s, x + x1 * s, by + y1 * s); g.stroke(); });
    g.restore(); bust(); g.strokeStyle = IL; g.lineWidth = .9; g.stroke();
  } },
  orb: { name: 'Floating sphere', type: 'floor', w: 30, h: 78, d: 0.14, cat: 'Dreamy', variants: 3, draw(g, R, b, o) {
    const { p, s } = dStand(R, b, o), t = o.t || 0, bob = Math.sin(t * 1.6 + (o.it.u || 0) * 9) * 4 * s, r = 13 * s, cy = p[1] - 50 * s + bob;
    floorShadow(g, p[0], p[1], r * (0.9 - bob / (40 * s)), r * 0.25, 0.28);
    chromeBall(g, p[0], cy, r, ['chrome', 'rainbow', 'glass'][(o.it.variant || 0) % 3], t);
  } },
  torus: { name: 'Chrome donut', type: 'floor', w: 36, h: 80, d: 0.14, cat: 'Dreamy', draw(g, R, b, o) {
    const { p, s } = dStand(R, b, o), t = o.t || 0, cy = p[1] - 52 * s + Math.sin(t * 1.3) * 3 * s, R1 = 14 * s, tilt = 0.25 + 0.75 * Math.abs(Math.sin(t * 0.8));
    floorShadow(g, p[0], p[1], R1, R1 * 0.22, 0.26);
    g.save(); g.translate(p[0], cy); g.rotate(Math.sin(t * 0.5) * 0.4);
    const ring = (rr, wv) => { g.beginPath(); g.ellipse(0, 0, rr, rr * tilt, 0, 0, 7); };
    g.lineWidth = 9 * s; const gr = g.createLinearGradient(-R1, -R1, R1, R1); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.3, '#7f8ba6'); gr.addColorStop(0.55, '#f2c6ff'); gr.addColorStop(0.8, '#5a6684'); gr.addColorStop(1, '#e8f4ff');
    g.strokeStyle = 'rgba(20,10,40,.6)'; g.lineWidth = 10.5 * s; ring(R1); g.stroke(); g.strokeStyle = gr; g.lineWidth = 9 * s; ring(R1); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 1.4 * s; g.beginPath(); g.ellipse(0, -1.5 * s, R1, R1 * tilt, 0, Math.PI * 1.1, Math.PI * 1.7); g.stroke();
    g.restore();
  } },
  pyramid: { name: 'Spinning pyramid', type: 'floor', w: 34, h: 84, d: 0.16, cat: 'Dreamy', draw(g, R, b, o) {
    const { p, s } = dStand(R, b, o), t = o.t || 0, cy = p[1] - 46 * s + Math.sin(t * 1.4) * 3 * s, a = t * 0.9, rb = 13 * s, hgt = 24 * s;
    floorShadow(g, p[0], p[1], rb, rb * 0.25, 0.26);
    const base = [0, 1, 2, 3].map((k) => { const ang = a + k * Math.PI / 2; return { x: p[0] + Math.cos(ang) * rb, y: cy + 8 * s + Math.sin(ang) * rb * 0.32, z: Math.sin(ang) }; }), apex = { x: p[0], y: cy - hgt };
    const cols = ['#ff4fa3', '#3fd6ff', '#ffe45c', '#9b6bff'];
    const faces = [0, 1, 2, 3].map((k) => ({ k, a: base[k], b: base[(k + 1) % 4], z: (base[k].z + base[(k + 1) % 4].z) / 2 })).sort((m, n) => m.z - n.z);
    for (const f of faces) { if (f.z < -0.1) continue; g.beginPath(); g.moveTo(f.a.x, f.a.y); g.lineTo(f.b.x, f.b.y); g.lineTo(apex.x, apex.y); g.closePath();
      const gr = g.createLinearGradient(apex.x, apex.y, (f.a.x + f.b.x) / 2, (f.a.y + f.b.y) / 2); gr.addColorStop(0, '#ffffff'); gr.addColorStop(1, cols[f.k]); g.fillStyle = gr; g.fill(); g.strokeStyle = 'rgba(20,10,40,.7)'; g.lineWidth = .8; g.stroke(); }
  } },
  column: { name: 'Marble column', type: 'floor', w: 26, h: 118, d: 0.12, cat: 'Dreamy', draw(g, R, b, o) {
    const { p, s } = dStand(R, b, o), x = p[0], y = p[1], H = 112 * s, w = 8 * s;
    floorShadow(g, x + 3 * s, y, 14 * s, 3.5 * s, 0.3);
    const shaft = g.createLinearGradient(x - w, 0, x + w, 0); shaft.addColorStop(0, '#cfc6dc'); shaft.addColorStop(0.45, '#ffffff'); shaft.addColorStop(1, '#9d93b2');
    g.fillStyle = '#e8e2f0'; g.fillRect(x - 12 * s, y - 6 * s, 24 * s, 6 * s); g.fillRect(x - 10 * s, y - 10 * s, 20 * s, 4 * s);
    g.fillStyle = shaft; g.fillRect(x - w, y - H + 10 * s, w * 2, H - 20 * s);
    g.strokeStyle = 'rgba(80,70,110,.3)'; g.lineWidth = .6; for (let k = -3; k <= 3; k++) { g.beginPath(); g.moveTo(x + k * w / 3.6, y - H + 12 * s); g.lineTo(x + k * w / 3.6, y - 10 * s); g.stroke(); }
    g.fillStyle = '#efeaf6'; g.fillRect(x - 13 * s, y - H, 26 * s, 6 * s); g.strokeStyle = IL; g.lineWidth = .8; g.strokeRect(x - 13 * s, y - H, 26 * s, 6 * s);
    for (const sx of [-1, 1]) { g.beginPath(); g.arc(x + sx * 11 * s, y - H + 7 * s, 3.6 * s, 0, 7); g.fillStyle = '#ffffff'; g.fill(); g.stroke(); g.beginPath(); g.arc(x + sx * 11 * s, y - H + 7 * s, 1.4 * s, 0, 7); g.stroke(); }
    g.strokeStyle = IL; g.strokeRect(x - w, y - H + 10 * s, w * 2, H - 20 * s); g.strokeRect(x - 12 * s, y - 6 * s, 24 * s, 6 * s);
  } },
  crt: { name: 'Old CRT telly', type: 'floor', w: 44, h: 52, d: 0.2, cat: 'Dreamy', draw(g, R, b, o) {
    const { u0, u1, z0, z1 } = b, t = o.t || 0, H = (px) => 1 - px / R.h, col = o.it.col || '#d9d2c3';
    rShadow(g, R, u0, u1, z0, z1, 0.35);
    iBox(g, R, u0 + .01, u1 - .01, H(14), 1, z0 + .02, z1, '#2a2a30');                                  // the stand
    const f = iBox(g, R, u0, u1, H(50), H(14), z0, z1, col, { grad: true });
    onQuad(g, f, (x, y, w, h) => { const sx = x + w * .1, sy = y + h * .12, sw = w * .66, shh = h * .72;
      g.fillStyle = '#111'; g.beginPath(); g.roundRect(sx - 1, sy - 1, sw + 2, shh + 2, 5); g.fill();
      g.save(); g.beginPath(); g.roundRect(sx, sy, sw, shh, 5); g.clip();
      for (let i = 0; i < 7; i++) { g.fillStyle = `hsl(${(i * 52 + t * 80) % 360},90%,58%)`; g.fillRect(sx + i * sw / 7, sy, sw / 7 + 1, shh); }
      g.fillStyle = 'rgba(255,255,255,.12)'; for (let yy = sy; yy < sy + shh; yy += 2) g.fillRect(sx, yy, sw, 1);
      const gy = sy + ((t * 40) % shh); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(sx, gy, sw, 3);
      const gl = g.createRadialGradient(sx + sw * .35, sy + shh * .3, 2, sx + sw / 2, sy + shh / 2, sw * .8); gl.addColorStop(0, 'rgba(255,255,255,.3)'); gl.addColorStop(1, 'rgba(0,0,0,.35)'); g.fillStyle = gl; g.fillRect(sx, sy, sw, shh); g.restore();
      for (let k = 0; k < 2; k++) { g.beginPath(); g.arc(x + w * .88, y + h * (.3 + k * .25), 2.2, 0, 7); g.fillStyle = '#555'; g.fill(); }
      g.fillStyle = '#3fd6ff'; g.fillRect(x + w * .84, y + h * .78, 4, 1.6); });
    const top = R.P((u0 + u1) / 2, H(50), (z0 + z1) / 2), s = R.S((z0 + z1) / 2); g.strokeStyle = '#333'; g.lineWidth = 1; g.beginPath(); g.moveTo(top[0], top[1]); g.lineTo(top[0] - 10 * s, top[1] - 16 * s); g.moveTo(top[0], top[1]); g.lineTo(top[0] + 12 * s, top[1] - 14 * s); g.stroke();
  } },
  lavalamp: { name: 'Lava lamp', type: 'floor', w: 16, h: 48, d: 0.1, cat: 'Dreamy', variants: 3, draw(g, R, b, o) {
    const { p, s } = dStand(R, b, o), t = o.t || 0, x = p[0], y = p[1], cols = [['#ff3d8b', '#ffe0f0'], ['#39ff14', '#d6ffd0'], ['#ff8a00', '#fff1c4']][(o.it.variant || 0) % 3];
    floorShadow(g, x, y, 8 * s, 2 * s, 0.3);
    g.fillStyle = '#9aa3b0'; g.beginPath(); g.moveTo(x - 6 * s, y); g.lineTo(x - 3.6 * s, y - 12 * s); g.lineTo(x + 3.6 * s, y - 12 * s); g.lineTo(x + 6 * s, y); g.closePath(); g.fill(); g.strokeStyle = IL; g.lineWidth = .7; g.stroke();
    g.save(); g.beginPath(); g.moveTo(x - 3.6 * s, y - 12 * s); g.quadraticCurveTo(x - 6 * s, y - 28 * s, x - 2.4 * s, y - 40 * s); g.lineTo(x + 2.4 * s, y - 40 * s); g.quadraticCurveTo(x + 6 * s, y - 28 * s, x + 3.6 * s, y - 12 * s); g.closePath();
    g.fillStyle = cols[1]; g.fill(); g.clip(); g.fillStyle = cols[0];
    for (let k = 0; k < 4; k++) { const ph = (t * 0.25 + k * 0.27) % 1, by = y - 13 * s - ph * 26 * s, bx = x + Math.sin(t + k) * 1.5 * s; g.beginPath(); g.ellipse(bx, by, (2 + k % 2) * s, (3 + Math.sin(t * 2 + k)) * s, 0, 0, 7); g.fill(); }
    g.restore(); g.strokeStyle = IL; g.stroke();
    g.fillStyle = '#9aa3b0'; g.fillRect(x - 2.6 * s, y - 44 * s, 5.2 * s, 4 * s); glow(g, x, y - 26 * s, 26 * s, 'rgba(255,120,200,A)', 0.18);
    o.lamps.push([x, y - 26 * s, 50 * s]);
  } },
  vpalm: { name: 'Neon palm', type: 'floor', w: 46, h: 108, d: 0.16, cat: 'Dreamy', draw(g, R, b, o) {
    const { p, s } = dStand(R, b, o), t = o.t || 0, x = p[0], y = p[1];
    floorShadow(g, x + 2 * s, y, 14 * s, 3.5 * s, 0.3);
    g.fillStyle = '#ff4fa3'; g.beginPath(); g.moveTo(x - 9 * s, y - 14 * s); g.lineTo(x + 9 * s, y - 14 * s); g.lineTo(x + 7 * s, y); g.lineTo(x - 7 * s, y); g.closePath(); g.fill(); g.strokeStyle = IL; g.lineWidth = .8; g.stroke();
    g.strokeStyle = '#ffb86b'; g.lineWidth = 4 * s; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y - 14 * s); g.quadraticCurveTo(x + 8 * s, y - 60 * s, x + 2 * s, y - 96 * s); g.stroke();
    g.strokeStyle = 'rgba(150,60,40,.5)'; g.lineWidth = 1; for (let k = 1; k < 9; k++) { const u = k / 9, yy = y - 14 * s - u * 82 * s, xx = x + Math.sin(u * 2.6) * 6 * s; g.beginPath(); g.moveTo(xx - 2.4 * s, yy); g.lineTo(xx + 2.4 * s, yy - 2 * s); g.stroke(); }
    const top = [x + 2 * s, y - 96 * s]; g.save(); g.shadowColor = '#00e5ff'; g.shadowBlur = 6;
    for (let k = 0; k < 7; k++) { const a = -Math.PI / 2 + (k - 3) * 0.5 + Math.sin(t * 1.2 + k) * 0.05, L = 30 * s; g.strokeStyle = k % 2 ? '#3fd6ff' : '#39ffbd'; g.lineWidth = 3 * s; g.beginPath(); g.moveTo(top[0], top[1]); g.quadraticCurveTo(top[0] + Math.cos(a) * L * 0.6, top[1] + Math.sin(a) * L * 0.6 - 8 * s, top[0] + Math.cos(a) * L, top[1] + Math.sin(a) * L + 10 * s); g.stroke(); }
    g.restore();
  } },
  checkcube: { name: 'Spinning cube', type: 'floor', w: 30, h: 72, d: 0.14, cat: 'Dreamy', draw(g, R, b, o) {
    const { p, s } = dStand(R, b, o), t = o.t || 0, x = p[0], y = p[1];
    floorShadow(g, x + 2 * s, y, 12 * s, 3 * s, 0.3);
    const gr = g.createLinearGradient(x - 9 * s, 0, x + 9 * s, 0); gr.addColorStop(0, '#2a2a3a'); gr.addColorStop(0.5, '#6a6a86'); gr.addColorStop(1, '#1a1a26'); g.fillStyle = gr; g.fillRect(x - 9 * s, y - 34 * s, 18 * s, 34 * s); g.strokeStyle = IL; g.lineWidth = .8; g.strokeRect(x - 9 * s, y - 34 * s, 18 * s, 34 * s);
    const cy = y - 52 * s + Math.sin(t * 1.5) * 2 * s, a = t * 0.9, e = 9 * s;
    const V = [[-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1], [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]].map(([px, py, pz]) => { const ca = Math.cos(a), sa = Math.sin(a), x1 = px * ca - pz * sa, z1 = px * sa + pz * ca, cb = Math.cos(0.5), sb = Math.sin(0.5), y1 = py * cb - z1 * sb, z2 = py * sb + z1 * cb; return [x + x1 * e, cy + y1 * e, z2]; });
    const F = [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [3, 2, 6, 7], [0, 3, 7, 4], [1, 2, 6, 5]].map((f) => ({ f, z: f.reduce((m, i) => m + V[i][2], 0) / 4 })).sort((m, n) => n.z - m.z).slice(3);
    for (const { f } of F) { const [A, B, C2, D] = f.map((i) => V[i]); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const pt = (u, v) => [A[0] + (B[0] - A[0]) * u + (D[0] - A[0]) * v, A[1] + (B[1] - A[1]) * u + (D[1] - A[1]) * v];
        const q = [pt(i / 3, j / 3), pt((i + 1) / 3, j / 3), pt((i + 1) / 3, (j + 1) / 3), pt(i / 3, (j + 1) / 3)]; rFill(g, q, (i + j) % 2 ? '#111118' : '#f4f4fa'); }
      g.beginPath(); g.moveTo(A[0], A[1]); g.lineTo(B[0], B[1]); g.lineTo(C2[0], C2[1]); g.lineTo(D[0], D[1]); g.closePath(); g.strokeStyle = 'rgba(255,47,210,.9)'; g.lineWidth = 1; g.stroke(); }
  } },
  mirrorball: { name: 'Mirror ball', type: 'wall', w: 30, h: 44, cat: 'Dreamy', draw(g, R, b, o) {
    const q = quad(R, b.u0, b.u1, b.v0, b.v1, 1), [a, bb, , d] = q, cx = (a[0] + bb[0]) / 2, r = (bb[0] - a[0]) / 2 * 0.8, cy = d[1] - r - 2, t = o.t || 0;
    g.strokeStyle = '#888'; g.lineWidth = .8; g.beginPath(); g.moveTo(cx, a[1] - 30); g.lineTo(cx, cy - r); g.stroke();
    g.save(); g.beginPath(); g.arc(cx, cy, r, 0, 7); g.clip(); g.fillStyle = '#6f7686'; g.fillRect(cx - r, cy - r, r * 2, r * 2);
    const n = 8; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const u = (i + 0.5) / n * 2 - 1, v = (j + 0.5) / n * 2 - 1; if (u * u + v * v > 1.1) continue; const k = 0.5 + 0.5 * Math.sin(i * 1.7 + j * 2.3 + t * 3);
      g.fillStyle = `rgb(${180 + k * 75 | 0},${180 + k * 75 | 0},${200 + k * 55 | 0})`; g.fillRect(cx + u * r - r / n + 0.5, cy + v * r - r / n + 0.5, r * 2 / n - 1, r * 2 / n - 1); }
    const sh = g.createRadialGradient(cx - r * .3, cy - r * .3, 1, cx, cy, r); sh.addColorStop(0, 'rgba(255,255,255,.4)'); sh.addColorStop(1, 'rgba(0,0,20,.45)'); g.fillStyle = sh; g.fillRect(cx - r, cy - r, r * 2, r * 2); g.restore();
    g.save(); g.globalCompositeOperation = 'lighter'; for (let k = 0; k < 10; k++) { const ang = k * 0.63 + t * 0.6, dd = r * (2 + (k % 3)); g.fillStyle = `hsla(${(k * 40 + t * 50) % 360},100%,70%,.35)`; g.beginPath(); g.arc(cx + Math.cos(ang) * dd, cy + Math.sin(ang) * dd * 0.6, 1.6, 0, 7); g.fill(); } g.restore();
  } },
});
if (ITEMS.column) ITEMS.column.top = 112; if (ITEMS.crt) ITEMS.crt.top = 50;
