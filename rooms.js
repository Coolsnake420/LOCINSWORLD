// Inside the houses, drawn in 3D: every room is a box seen from the front in
// one-point perspective, with furniture as real boxes (front, top and side
// faces), soft contact shadows, light falling through windows, and darker
// corners where walls meet. Each house has its own rooms and feel.
//
// Each draw function returns the geometry locin.js needs: the panel size, a
// spot for every trinket, and where Locin sleeps.

// ---------------------------------------------------------------- a tiny 3D room engine
function Room(x, y, w, h, opt = {}) {
  const vp = opt.vp || [x + w * 0.5, y + h * 0.4];
  const K = opt.k ?? 0.34;
  const R = { x, y, w, h, vp, K, vu: (vp[0] - x) / w, vv: (vp[1] - y) / h };
  R.P = (u, v, z) => { const fx = x + u * w, fy = y + v * h, s = 1 - K * z; return [vp[0] + (fx - vp[0]) * s, vp[1] + (fy - vp[1]) * s]; };
  R.S = (z) => 1 - K * z;            // how much things shrink at depth z
  return R;
}
function rPoly(g, pts) { g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); }
function rFill(g, pts, fill, line, lw = 1) { rPoly(g, pts); g.fillStyle = fill; g.fill(); if (line) { g.strokeStyle = line; g.lineWidth = lw; g.lineJoin = 'round'; g.stroke(); } }
function rShade(c, k) {   // lighten (k>0) or darken (k<0) a #rrggbb colour
  let r, gg, b;
  if (typeof c === 'string' && c[0] === '#') { const h = c.length === 4 ? '#' + c[1] + c[1] + c[2] + c[2] + c[3] + c[3] : c, n = parseInt(h.slice(1, 7), 16); r = n >> 16; gg = (n >> 8) & 255; b = n & 255; }
  else { const m = String(c).match(/(\d+(\.\d+)?)/g) || [128, 128, 128]; [r, gg, b] = m.slice(0, 3).map(Number); }
  const f = (v) => Math.max(0, Math.min(255, Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k))));
  return `rgb(${f(r)},${f(gg)},${f(b)})`;
}
const R_LINE = 'rgba(30,22,18,0.55)';

// The room itself: back wall, floor, side walls, ceiling, plus soft dark corners.
function roomShell(g, R, m) {
  const P = R.P;
  if (m.ceil !== false) rFill(g, [P(0, 0, 0), P(1, 0, 0), P(1, 0, 1), P(0, 0, 1)], m.ceil || rShade(m.side, -0.15));
  const lw = g.createLinearGradient(P(0, 0, 0)[0], 0, P(0, 0, 1)[0], 0); lw.addColorStop(0, rShade(m.side, -0.18)); lw.addColorStop(1, m.side);
  rFill(g, [P(0, 0, 0), P(0, 0, 1), P(0, 1, 1), P(0, 1, 0)], lw);
  const rw = g.createLinearGradient(P(1, 0, 1)[0], 0, P(1, 0, 0)[0], 0); rw.addColorStop(0, m.side); rw.addColorStop(1, rShade(m.side, -0.22));
  rFill(g, [P(1, 0, 0), P(1, 0, 1), P(1, 1, 1), P(1, 1, 0)], rw);
  rFill(g, [P(0, 0, 1), P(1, 0, 1), P(1, 1, 1), P(0, 1, 1)], m.back);
  const fl = g.createLinearGradient(0, P(0, 1, 1)[1], 0, P(0, 1, 0)[1]); fl.addColorStop(0, rShade(m.floor, -0.2)); fl.addColorStop(1, rShade(m.floor, 0.06));
  rFill(g, [P(0, 1, 0), P(1, 1, 0), P(1, 1, 1), P(0, 1, 1)], fl);
  if (m.boards) {   // floorboards running back toward the vanishing point
    g.strokeStyle = 'rgba(60,35,20,0.22)'; g.lineWidth = 0.7;
    for (let u = 0.08; u < 1; u += 0.08) { const a = P(u, 1, 0), b = P(u, 1, 1); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); }
  }
  if (m.tiles) {
    g.strokeStyle = 'rgba(40,35,30,0.18)'; g.lineWidth = 0.6;
    for (let u = 0; u <= 1; u += 0.125) { const a = P(u, 1, 0), b = P(u, 1, 1); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); }
    for (let z = 0; z <= 1; z += 0.2) { const a = P(0, 1, z), b = P(1, 1, z); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); }
  }
}
// Soft dark corners where the walls, floor and ceiling meet (ambient occlusion).
function roomCorners(g, R, a = 0.4) {
  const P = R.P;
  g.save(); g.filter = 'blur(3px)'; g.strokeStyle = `rgba(20,12,8,${a})`; g.lineWidth = 5;
  for (const [p, q] of [[P(0, 1, 1), P(1, 1, 1)], [P(0, 0, 1), P(0, 1, 1)], [P(1, 0, 1), P(1, 1, 1)], [P(0, 1, 0), P(0, 1, 1)], [P(1, 1, 0), P(1, 1, 1)], [P(0, 0, 1), P(1, 0, 1)]]) { g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); g.stroke(); }
  g.restore();
}
// A solid box in the room. u0..u1 across, v0..v1 down (1 = floor), z0..z1 into the room.
// A finish on a face of a box: a soft shade from top to bottom, a light edge along the top, and the material's
// texture (wood grain or fabric weave) so pieces read as real things rather than flat cards.
function rFaceFX(g, q, kind, mat) {
  const xs = q.map((p) => p[0]), ys = q.map((p) => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), w = x1 - x0, h = y1 - y0;
  if (w < 2 || h < 2) return;
  g.save(); rPoly(g, q); g.clip();
  if (kind !== 'top') { const gr = g.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, 'rgba(255,255,255,.07)'); gr.addColorStop(0.7, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.16)'); g.fillStyle = gr; g.fillRect(x0, y0, w, h); }
  if (mat === 'wood') { g.strokeStyle = kind === 'top' ? 'rgba(60,30,10,.16)' : 'rgba(60,30,10,.2)'; g.lineWidth = 0.6; const step = Math.max(2.5, h / 9);
    for (let yy = y0 + step / 2, k = 0; yy < y1; yy += step, k++) { g.beginPath(); g.moveTo(x0, yy); for (let xx = x0; xx <= x1; xx += 6) g.lineTo(xx, yy + Math.sin(xx * 0.09 + k * 1.7) * 0.9); g.stroke(); }
    g.fillStyle = 'rgba(60,30,10,.18)'; for (let k = 0; k < Math.max(1, w * h / 900); k++) { const kx = x0 + ((k * 37.7) % 1) * w + (k * 53) % w, ky = y0 + ((k * 71) % Math.max(1, h)); g.beginPath(); g.ellipse(kx % (x1 - 1) + 1, ky, 2.2, 0.9, 0, 0, 7); g.fill(); } }
  else if (mat === 'fabric') { g.fillStyle = 'rgba(255,255,255,.07)'; for (let yy = y0; yy < y1; yy += 2.2) for (let xx = x0 + ((yy / 2.2) % 2) * 1.1; xx < x1; xx += 2.2) g.fillRect(xx, yy, 0.9, 0.9);
    g.strokeStyle = 'rgba(0,0,0,.08)'; g.lineWidth = 0.5; for (let xx = x0 + 3; xx < x1; xx += 7) { g.beginPath(); g.moveTo(xx, y0); g.lineTo(xx - 1, y1); g.stroke(); } }
  else if (mat === 'metal') { const gr = g.createLinearGradient(x0, 0, x1, 0); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.35, 'rgba(255,255,255,.28)'); gr.addColorStop(0.5, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(x0, y0, w, h); }
  g.restore();
  if (kind === 'front' && h > 4) { g.save(); g.strokeStyle = 'rgba(255,255,255,.22)'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(q[0][0] + 0.8, q[0][1] + 0.8); g.lineTo(q[1][0] - 0.8, q[1][1] + 0.8); g.stroke(); g.restore(); }
}
function rBox(g, R, u0, u1, v0, v1, z0, z1, col, opt = {}) {
  const P = R.P, line = opt.line === undefined ? R_LINE : opt.line;
  const top = rShade(col, 0.18), side = rShade(col, -0.22), bot = rShade(col, -0.35);
  if (R.rot) {   // a turned item: draw whichever faces point at you (their outlines wind clockwise on screen)
    const F = [['front', [[u0, v0, z0], [u1, v0, z0], [u1, v1, z0], [u0, v1, z0]]], ['back', [[u1, v0, z1], [u0, v0, z1], [u0, v1, z1], [u1, v1, z1]]],
      ['side', [[u0, v0, z1], [u0, v0, z0], [u0, v1, z0], [u0, v1, z1]]], ['side', [[u1, v0, z0], [u1, v0, z1], [u1, v1, z1], [u1, v1, z0]]],
      ['top', [[u0, v0, z1], [u1, v0, z1], [u1, v0, z0], [u0, v0, z0]]], ['bot', [[u0, v1, z0], [u1, v1, z0], [u1, v1, z1], [u0, v1, z1]]]];
    const area = (q) => { let a = 0; for (let i = 0; i < 4; i++) { const p1 = q[i], p2 = q[(i + 1) % 4]; a += p1[0] * p2[1] - p2[0] * p1[1]; } return a; };
    let frontQ = null;
    for (const [kind, pts] of F) { const q = pts.map((p) => P(p[0], p[1], p[2])); if (kind === 'front') frontQ = q; if (area(q) <= 0) continue;
      if (kind === 'front') { if (opt.grad) { const gr = g.createLinearGradient(0, q[0][1], 0, q[2][1]); gr.addColorStop(0, rShade(col, 0.08)); gr.addColorStop(1, rShade(col, -0.12)); rFill(g, q, gr, line, 0.9); } else rFill(g, q, opt.front || col, line, 0.9); }
      else rFill(g, q, kind === 'top' ? opt.top || top : kind === 'bot' ? bot : kind === 'back' ? rShade(col, -0.3) : side, line, 0.8);
      if (kind !== 'bot') rFaceFX(g, q, kind === 'front' ? 'front' : kind === 'top' ? 'top' : 'side', opt.mat); }
    return frontQ;
  }
  if (u1 < R.vu) { const q = [P(u1, v0, z0), P(u1, v0, z1), P(u1, v1, z1), P(u1, v1, z0)]; rFill(g, q, side, line, 0.8); rFaceFX(g, q, 'side', opt.mat); }
  if (u0 > R.vu) { const q = [P(u0, v0, z0), P(u0, v0, z1), P(u0, v1, z1), P(u0, v1, z0)]; rFill(g, q, side, line, 0.8); rFaceFX(g, q, 'side', opt.mat); }
  if (v0 > R.vv) { const q = [P(u0, v0, z0), P(u1, v0, z0), P(u1, v0, z1), P(u0, v0, z1)]; rFill(g, q, opt.top || top, line, 0.8); rFaceFX(g, q, 'top', opt.mat); }
  if (v1 < R.vv) rFill(g, [P(u0, v1, z0), P(u1, v1, z0), P(u1, v1, z1), P(u0, v1, z1)], bot, line, 0.8);
  const front = [P(u0, v0, z0), P(u1, v0, z0), P(u1, v1, z0), P(u0, v1, z0)];
  if (opt.grad) { const gr = g.createLinearGradient(0, front[0][1], 0, front[2][1]); gr.addColorStop(0, rShade(col, 0.08)); gr.addColorStop(1, rShade(col, -0.12)); rFill(g, front, gr, line, 0.9); }
  else rFill(g, front, opt.front || col, line, 0.9);
  rFaceFX(g, front, 'front', opt.mat);
  return front;
}
// Soft shadow on the floor under a box (light from the window side).
function rShadow(g, R, u0, u1, z0, z1, a = 0.35, du = 0.02) {
  const P = R.P, e = 0.012;
  g.save(); g.filter = 'blur(4px)';
  rFill(g, [P(u0 - e + du, 1, z0 - 0.02), P(u1 + e + du, 1, z0 - 0.02), P(u1 + e + du, 1, z1 + 0.04), P(u0 - e + du, 1, z1 + 0.04)], `rgba(20,12,8,${a})`);
  g.restore();
}
// A patch of light from a window falling across the floor.
function rLightPatch(g, R, u0, u1, z0, z1, warm, a = 0.22) {
  const P = R.P;
  g.save(); g.filter = 'blur(5px)'; g.globalCompositeOperation = 'lighter';
  rFill(g, [P(u0, 1, z0), P(u1, 1, z0), P(u1 + 0.08, 1, z1), P(u0 + 0.08, 1, z1)], warm ? `rgba(255,190,110,${a})` : `rgba(255,250,235,${a})`);
  g.restore();
}
// A rectangle on the back wall (a window, a picture, a niche).
function rBackRect(g, R, u0, u1, v0, v1) { const P = R.P; return [P(u0, v0, 1), P(u1, v0, 1), P(u1, v1, 1), P(u0, v1, 1)]; }
// A recessed niche in the back wall: dark top/side inner faces so it reads as cut in.
function rNiche(g, R, u0, u1, v0, v1, wall, arch) {
  const p = rBackRect(g, R, u0, u1, v0, v1);
  const [a, b, c, d] = p, w = b[0] - a[0], h = d[1] - a[1];
  g.save();
  g.beginPath();
  if (arch) { g.moveTo(d[0], d[1]); g.lineTo(a[0], a[1] + w / 2); g.arc(a[0] + w / 2, a[1] + w / 2, w / 2, Math.PI, 0); g.lineTo(c[0], c[1]); g.closePath(); }
  else rPoly(g, p);
  g.fillStyle = rShade(wall, -0.32); g.fill(); g.clip();
  g.fillStyle = rShade(wall, -0.5); g.fillRect(a[0], a[1], w, h * 0.22);      // inner top face in shadow
  g.fillStyle = rShade(wall, -0.42); g.fillRect(a[0], a[1], w * 0.14, h);
  g.fillStyle = rShade(wall, -0.1); g.fillRect(a[0], d[1] - h * 0.12, w, h * 0.12);   // the sill catches light
  g.restore();
  return { x: (a[0] + b[0]) / 2, y: d[1] - h * 0.18, s: R.S(1) };
}
function sky(g, pts, night, x0, y0, x1, y1) {
  const s = g.createLinearGradient(0, y0, 0, y1);
  if (night) { s.addColorStop(0, '#121830'); s.addColorStop(1, '#2d2a4a'); } else { s.addColorStop(0, '#8cc6ea'); s.addColorStop(1, '#dff0f7'); }
  rFill(g, pts, s);
  if (night) { g.fillStyle = '#fff'; for (let i = 0; i < 10; i++) { g.beginPath(); g.arc(x0 + ((i * 37) % 100) / 100 * (x1 - x0), y0 + ((i * 53) % 60) / 100 * (y1 - y0), 0.7, 0, Math.PI * 2); g.fill(); } }
}
function pines(g, x0, x1, base, h, night) {
  for (let i = 0; i < 6; i++) { const px = x0 + (i + 0.5) / 6 * (x1 - x0), ph = h * (0.6 + 0.4 * ((i * 7) % 5) / 5);
    g.fillStyle = night ? '#16271e' : ['#3b6b4c', '#2f5a3f', '#4a7a5a'][i % 3]; g.beginPath(); g.moveTo(px - ph * 0.28, base); g.lineTo(px, base - ph); g.lineTo(px + ph * 0.28, base); g.closePath(); g.fill(); }
}
function lampGlow(g, x, y, r, a = 0.4) { const gl = g.createRadialGradient(x, y, 1, x, y, r); gl.addColorStop(0, `rgba(255,200,120,${a})`); gl.addColorStop(1, 'rgba(255,200,120,0)'); g.fillStyle = gl; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); }
function plant(g, x, y, s, pot) {
  g.fillStyle = pot || '#c26a43'; g.beginPath(); g.moveTo(x - 5 * s, y - 9 * s); g.lineTo(x + 5 * s, y - 9 * s); g.lineTo(x + 4 * s, y); g.lineTo(x - 4 * s, y); g.closePath(); g.fill(); g.strokeStyle = R_LINE; g.lineWidth = 0.8; g.stroke();
  for (const a of [-0.9, -0.4, 0.1, 0.6, 1]) { g.save(); g.translate(x, y - 9 * s); g.rotate(a); g.beginPath(); g.ellipse(0, -7 * s, 2.6 * s, 7 * s, 0, 0, Math.PI * 2); g.fillStyle = a > 0 ? '#4f8f5a' : '#3f7a4c'; g.fill(); g.restore(); }
}
function trinketAtSpot(g, tr, sp, i, opts) {
  if (!tr || !sp) return;
  const hov = i === opts.hover || i === opts.sel;
  if (hov) { g.fillStyle = 'rgba(127,227,212,0.4)'; g.beginPath(); g.arc(sp.x, sp.y - 4 * sp.s, 9 * sp.s, 0, Math.PI * 2); g.fill(); }
  drawTrinket(g, tr.kind, sp.x, sp.y - 4 * sp.s - (hov ? 1 : 0), (hov ? 0.78 : 0.68) * sp.s, opts.t || 0);
  if (tr.fresh) { g.fillStyle = `rgba(127,227,212,${0.5 + 0.5 * Math.sin((opts.t || 0) * 5)})`; g.beginPath(); g.arc(sp.x + 6, sp.y - 11, 1.5, 0, Math.PI * 2); g.fill(); }
}
function sunkenPit(g, R, u0, u1, z0, z1, col) {
  // a hole in the floor, lined with cushions
  const P = R.P, depth = 0.1;
  rFill(g, [P(u0, 1, z0), P(u1, 1, z0), P(u1, 1, z1), P(u0, 1, z1)], '#2e2a26');
  rFill(g, [P(u0, 1, z1), P(u1, 1, z1), P(u1, 1 + depth, z1), P(u0, 1 + depth, z1)], rShade(col[0], -0.45));          // far inner wall
  rFill(g, [P(u0, 1, z0), P(u0, 1, z1), P(u0, 1 + depth, z1), P(u0, 1 + depth, z0)], rShade(col[0], -0.55));          // left inner wall
  rFill(g, [P(u1, 1, z0), P(u1, 1, z1), P(u1, 1 + depth, z1), P(u1, 1 + depth, z0)], rShade(col[0], -0.55));
  const n = 4, du = (u1 - u0) / n;
  for (let k = 0; k < n; k++) rBox(g, R, u0 + k * du + 0.004, u0 + (k + 1) * du - 0.004, 1 - 0.01, 1 + depth * 0.5, z1 - 0.16, z1 - 0.02, col[1], { line: 'rgba(30,20,15,0.35)' });     // back cushions
  rBox(g, R, u0 + 0.004, u0 + du * 0.8, 1 + 0.02, 1 + depth * 0.6, z0 + 0.03, z1 - 0.16, col[0], { line: 'rgba(30,20,15,0.35)' });
  rBox(g, R, u1 - du * 0.8, u1 - 0.004, 1 + 0.02, 1 + depth * 0.6, z0 + 0.03, z1 - 0.16, col[0], { line: 'rgba(30,20,15,0.35)' });
  // the near lip of the floor hides the front of the pit
  rFill(g, [P(u0 - 0.01, 1, z0), P(u1 + 0.01, 1, z0), P(u1 + 0.01, 1, z0 + 0.02), P(u0 - 0.01, 1, z0 + 0.02)], 'rgba(255,255,255,0.18)');
  return P((u0 + u1) / 2, 1, (z0 + z1) / 2);
}
function teardropFire(g, x, y, s, t) {
  g.strokeStyle = '#1b1b20'; g.lineWidth = 1.4 * s; g.beginPath(); g.moveTo(x, y - 40 * s); g.lineTo(x, y - 16 * s); g.stroke();
  g.beginPath(); g.moveTo(x, y - 16 * s); g.bezierCurveTo(x + 14 * s, y - 8 * s, x + 15 * s, y + 10 * s, x, y + 13 * s); g.bezierCurveTo(x - 15 * s, y + 10 * s, x - 14 * s, y - 8 * s, x, y - 16 * s); g.closePath();
  const gr = g.createLinearGradient(x - 14 * s, 0, x + 14 * s, 0); gr.addColorStop(0, '#0e0e11'); gr.addColorStop(0.6, '#34343c'); gr.addColorStop(1, '#0e0e11'); g.fillStyle = gr; g.fill();
  g.beginPath(); g.ellipse(x, y + 3 * s, 7 * s, 5.5 * s, 0, 0, Math.PI * 2); g.fillStyle = '#08080a'; g.fill();
  const fl = Math.sin(t * 13) * 0.6;
  for (const [c, k] of [['rgba(220,60,30,0.95)', 1], ['rgba(255,150,50,0.95)', 0.7], ['rgba(255,235,170,0.95)', 0.38]]) { g.fillStyle = c; g.beginPath(); g.moveTo(x, y - (3 + 6 * k + fl) * s); g.quadraticCurveTo(x + 5 * k * s, y + 3 * s, x, y + 7 * s); g.quadraticCurveTo(x - 5 * k * s, y + 3 * s, x, y - (3 + 6 * k + fl) * s); g.fill(); }
  lampGlow(g, x, y + 3 * s, 46 * s, 0.32);
}
function bedBox(g, R, u0, u1, z0, z1, frame, sheet, throwCol, pillow) {
  rShadow(g, R, u0, u1, z0, z1, 0.4);
  rBox(g, R, u0, u1, 0.82, 1, z0, z1, frame, { grad: true });
  rBox(g, R, u0 + 0.01, u1 - 0.01, 0.74, 0.82, z0 + 0.01, z1 - 0.01, sheet);
  rBox(g, R, u0 + (u1 - u0) * 0.4, u1 - 0.005, 0.72, 0.8, z0 - 0.005, z1 - 0.005, throwCol, { grad: true });
  rBox(g, R, u0 + 0.02, u0 + (u1 - u0) * 0.3, 0.66, 0.74, z1 - 0.2, z1 - 0.04, pillow);
  return R.P(u0 + (u1 - u0) * 0.45, 0.74, (z0 + z1) / 2);
}
function roomLabel(g, txt, x, y, night) { g.font = '600 7.5px -apple-system, Helvetica, sans-serif'; g.textAlign = 'left'; g.fillStyle = night ? 'rgba(255,240,220,0.7)' : 'rgba(255,255,255,0.85)'; g.save(); g.shadowColor = 'rgba(0,0,0,0.5)'; g.shadowBlur = 3; g.fillText(txt, x, y); g.restore(); }

// ================================================================ THE LOOKOUT
// A slim tower, three rooms stacked up it: a glass room at the top (bed and
// telescope), a concrete gallery of trinket niches in the middle, and the pit
// room with its hanging fireplace at the bottom. Cool concrete, warm wood.
function drawLookoutInside(g, opts) {
  const t = opts.t || 0, night = !!opts.night, pit = PIT_COLORS[opts.pit || 'orange'] || PIT_COLORS.orange;
  const W = 260, H = 420, out = { w: W, h: H, spots: [], bed: null };
  const conc = night ? '#5b5a58' : '#c9c5bd', concD = night ? '#4a4947' : '#b3aea5', wood = '#9a6a45';
  // outer tower walls (section cut)
  g.save(); g.shadowColor = 'rgba(10,6,20,0.45)'; g.shadowBlur = 18; g.shadowOffsetY = 6; fRound(g, 0, 0, W, H, 4); g.fillStyle = '#6f6b64'; g.fill(); g.restore();
  // --- top: the glass room
  let R = Room(12, 14, W - 24, 120, { vp: [W / 2, 60], k: 0.3 });
  roomShell(g, R, { back: '#9fc8e0', floor: wood, side: '#a9cbe0', ceil: '#3a3a40', boards: true });
  const bw = rBackRect(g, R, 0, 1, 0, 1); sky(g, bw, night, bw[0][0], bw[0][1], bw[1][0], bw[2][1]);
  pines(g, bw[0][0], bw[1][0], bw[2][1], 44, night);
  for (const side of [0, 1]) { const P = R.P; const s2 = [P(side, 0, 0), P(side, 0, 1), P(side, 1, 1), P(side, 1, 0)]; g.save(); rPoly(g, s2); g.clip(); sky(g, s2, night, Math.min(s2[0][0], s2[1][0]), s2[1][1], Math.max(s2[0][0], s2[1][0]), s2[2][1]); g.restore(); }
  g.strokeStyle = '#1d1d22'; g.lineWidth = 1.4;
  for (const u of [0.25, 0.5, 0.75]) { const a = R.P(u, 0, 1), b = R.P(u, 1, 1); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); }
  for (const z of [0.33, 0.66]) for (const u of [0, 1]) { const a = R.P(u, 0, z), b = R.P(u, 1, z); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); }
  if (!night) rLightPatch(g, R, 0.15, 0.85, 0.15, 0.9, false, 0.25);
  roomCorners(g, R, 0.3);
  rBox(g, R, 0.62, 0.8, 0.9, 1, 0.55, 0.75, '#e9e1d2');                    // low rug block
  out.bed = bedBox(g, R, 0.08, 0.5, 0.35, 0.85, wood, '#efe3cc', pit[0], '#f6efe2');
  // telescope on a tripod, aimed out of the glass
  { const p = R.P(0.8, 1, 0.5), s = R.S(0.5); g.strokeStyle = '#2a2a30'; g.lineWidth = 1.2; for (const dx of [-7, 0, 7]) { g.beginPath(); g.moveTo(p[0], p[1] - 22 * s); g.lineTo(p[0] + dx * s, p[1]); g.stroke(); }
    g.save(); g.translate(p[0], p[1] - 24 * s); g.rotate(-0.45); fRound(g, -12 * s, -3 * s, 26 * s, 6 * s, 2); fShape(g, '#c9a14f', 1); fRound(g, 12 * s, -4 * s, 5 * s, 8 * s, 1.5); fShape(g, '#2a2a30', 1); g.restore(); }
  roomLabel(g, 'GLASS ROOM', 20, 26, night);
  // floor slab between
  g.fillStyle = '#7d7871'; g.fillRect(0, 136, W, 10);
  // --- middle: the concrete gallery of trinket niches
  R = Room(12, 148, W - 24, 128, { vp: [W * 0.55, 200], k: 0.36 });
  roomShell(g, R, { back: conc, floor: '#8f8a82', side: concD, ceil: '#5e5a54', tiles: true });
  // board marks in the concrete
  { const b = rBackRect(g, R, 0, 1, 0, 1); g.strokeStyle = 'rgba(60,55,50,0.15)'; g.lineWidth = 0.6; for (let y = b[0][1] + 6; y < b[2][1]; y += 6) { g.beginPath(); g.moveTo(b[0][0], y); g.lineTo(b[1][0], y); g.stroke(); } }
  const cols = 5, rows = 3;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { if (out.spots.length >= 14) break; out.spots.push(rNiche(g, R, 0.08 + c * 0.18, 0.2 + c * 0.18, 0.1 + r * 0.24, 0.28 + r * 0.24, conc, false)); }
  // a vertical slit window letting a blade of light in
  { const p = R.P; rFill(g, [p(1, 0.08, 0.3), p(1, 0.08, 0.38), p(1, 0.9, 0.38), p(1, 0.9, 0.3)], night ? '#1d2440' : '#e9f4fa', '#1d1d22', 1);
    if (!night) rLightPatch(g, R, 0.55, 0.75, 0.3, 0.6, false, 0.3); }
  // spiral stair: wedges round a steel pole
  { const p = R.P(0.12, 1, 0.45), s = R.S(0.45); g.strokeStyle = '#2a2a30'; g.lineWidth = 2; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(p[0], p[1] - 92 * s); g.stroke();
    for (let k = 0; k < 7; k++) { const a = k * 0.9, y = p[1] - 10 * s - k * 12 * s, dx = Math.cos(a) * 18 * s; g.beginPath(); g.moveTo(p[0], y); g.lineTo(p[0] + dx, y - 2 * s); g.lineTo(p[0] + dx * 0.9, y + 3 * s); g.closePath(); g.fillStyle = k % 2 ? '#a9a49b' : '#c2bdb4'; g.fill(); g.strokeStyle = R_LINE; g.lineWidth = 0.6; g.stroke(); } }
  rShadow(g, R, 0.42, 0.78, 0.6, 0.72, 0.35); rBox(g, R, 0.42, 0.78, 0.88, 1, 0.6, 0.72, wood, { grad: true });       // a long timber bench
  roomCorners(g, R, 0.45);
  (opts.trinkets || []).forEach((tr, i) => trinketAtSpot(g, tr, out.spots[i], i, opts));
  roomLabel(g, 'GALLERY', 20, 160, night);
  g.fillStyle = '#7d7871'; g.fillRect(0, 278, W, 10);
  // --- bottom: the pit room, kitchenette along the side
  R = Room(12, 290, W - 24, 118, { vp: [W * 0.45, 330], k: 0.36 });
  roomShell(g, R, { back: conc, floor: '#a8a299', side: concD, ceil: '#5e5a54', tiles: true });
  { const b = rBackRect(g, R, 0.62, 0.92, 0.08, 0.95); sky(g, b, night, b[0][0], b[0][1], b[1][0], b[2][1]); pines(g, b[0][0], b[1][0], b[2][1], 40, night); rPoly(g, b); g.strokeStyle = '#1d1d22'; g.lineWidth = 1.4; g.stroke(); }
  if (!night) rLightPatch(g, R, 0.6, 0.9, 0.55, 0.98, false, 0.25);
  roomCorners(g, R, 0.45);
  sunkenPit(g, R, 0.12, 0.62, 0.42, 0.9, pit);
  { const p = R.P(0.37, 0.48, 0.66); teardropFire(g, p[0], p[1], R.S(0.66) * 0.9, t); }
  rShadow(g, R, 0.82, 1, 0.1, 0.4, 0.35); rBox(g, R, 0.82, 1, 0.6, 1, 0.1, 0.4, '#2a2a30', { grad: true });          // black kitchen block
  rBox(g, R, 0.81, 1, 0.56, 0.6, 0.09, 0.41, '#d9d4cb');
  { const p = R.P(0.9, 0.56, 0.25); g.fillStyle = '#5a5866'; g.beginPath(); g.ellipse(p[0], p[1] - 3, 5, 2.5, 0, 0, Math.PI * 2); g.fill(); for (let i = 0; i < 3; i++) { const k = ((t * 0.5) + i / 3) % 1; g.globalAlpha = 0.4 * (1 - k); g.fillStyle = '#fff'; g.beginPath(); g.arc(p[0] + Math.sin(k * 6 + i) * 2, p[1] - 8 - k * 16, 2 + k * 2.5, 0, Math.PI * 2); g.fill(); } g.globalAlpha = 1; }
  plant(g, R.P(0.05, 1, 0.3)[0], R.P(0.05, 1, 0.3)[1], 1);
  roomLabel(g, 'PIT ROOM', 20, 302, night);
  if (night) lampGlow(g, W / 2, 360, 120, 0.15);
  return out;
}

// ================================================================ THE RUIN
// Old stone outside, sharp glass and steel inside. On the left, an open-air
// stone courtyard (no roof, sky above, ivy, an olive tree in a planter) with
// the conversation pit and arched niches in the ancient wall for his trinkets.
// On the right, a glass box slid into the ruin: a sleek bedroom upstairs and a
// black steel kitchen below.
function drawRuinInside(g, opts) {
  const t = opts.t || 0, night = !!opts.night, pit = PIT_COLORS[opts.pit || 'purple'] || PIT_COLORS.purple;
  const W = 460, H = 280, out = { w: W, h: H, spots: [], bed: null };
  const stone = night ? '#6f6556' : '#cdbfa4', stoneD = night ? '#5a5245' : '#b3a68c';
  // ragged outer silhouette
  const shell = () => { g.beginPath(); g.moveTo(0, H); g.lineTo(0, 26); g.lineTo(18, 8); g.lineTo(34, 18); g.lineTo(52, 0); g.lineTo(76, 14); g.lineTo(96, 6); g.lineTo(120, 24); g.lineTo(150, 16); g.lineTo(176, 34); g.lineTo(206, 30); g.lineTo(240, 40); g.lineTo(250, 22); g.lineTo(W, 22); g.lineTo(W, H); g.closePath(); };
  g.save(); g.shadowColor = 'rgba(10,6,20,0.45)'; g.shadowBlur = 18; g.shadowOffsetY = 6; shell(); g.fillStyle = '#3a332b'; g.fill(); g.restore();
  g.save(); shell(); g.clip();
  // --- the courtyard: no ceiling, sky above
  let R = Room(10, 30, 236, 240, { vp: [128, 120], k: 0.32 });
  const P = R.P;
  { const top = [P(0, 0, 0), P(1, 0, 0), P(1, 0, 1), P(0, 0, 1)]; const s = [[0, 0], [W, 0], [W, 160], [0, 160]]; sky(g, s, night, 0, 0, 260, 160); }
  roomShell(g, R, { back: stone, floor: '#b8ab92', side: stoneD, ceil: false, tiles: true });
  // stone coursing on all three walls
  g.strokeStyle = 'rgba(70,55,40,0.35)'; g.lineWidth = 0.6;
  for (let v = 0.06; v < 1; v += 0.07) { const a = P(0, v, 1), b = P(1, v, 1); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); const c = P(0, v, 0), d = P(1, v, 0); g.beginPath(); g.moveTo(c[0], c[1]); g.lineTo(a[0], a[1]); g.moveTo(b[0], b[1]); g.lineTo(d[0], d[1]); g.stroke(); }
  // the back wall's broken top edge: sky shows through a gap
  rFill(g, [P(0.55, 0, 1), P(0.75, 0, 1), P(0.7, 0.18, 1), P(0.62, 0.12, 1)], night ? '#1d2440' : '#bfe1f2');
  // arched niches in the ancient wall: his trinkets
  for (let r = 0; r < 2; r++) for (let c = 0; c < 5; c++) out.spots.push(rNiche(g, R, 0.08 + c * 0.17, 0.2 + c * 0.17, 0.22 + r * 0.26, 0.42 + r * 0.26, stone, true));
  for (let c = 0; c < 4; c++) out.spots.push(rNiche(g, R, 0.16 + c * 0.17, 0.27 + c * 0.17, 0.74, 0.86, stone, true));
  // ivy spilling down the left wall
  for (let i = 0; i < 26; i++) { const z = (i % 7) / 7, v = (Math.floor(i / 7) / 4) + ((i * 13) % 5) / 30; const p = P(0, v, z); g.fillStyle = i % 3 ? '#5f8a45' : '#7aa45a'; g.beginPath(); g.ellipse(p[0] + 2, p[1], 3.2, 2.1, i % 2 ? 0.6 : -0.6, 0, Math.PI * 2); g.fill(); }
  if (!night) rLightPatch(g, R, 0.2, 0.9, 0.1, 0.9, true, 0.22);
  roomCorners(g, R, 0.45);
  // olive tree in a corten planter
  rShadow(g, R, 0.72, 0.92, 0.22, 0.38, 0.4); rBox(g, R, 0.72, 0.92, 0.86, 1, 0.22, 0.38, '#8a4320', { grad: true });
  { const p = R.P(0.82, 0.86, 0.3), s = R.S(0.3); g.strokeStyle = '#5b4a38'; g.lineWidth = 3 * s; g.beginPath(); g.moveTo(p[0], p[1]); g.bezierCurveTo(p[0] - 6 * s, p[1] - 30 * s, p[0] + 8 * s, p[1] - 44 * s, p[0], p[1] - 64 * s); g.stroke();
    for (const [ox, oy, r, c] of [[0, -72, 16, '#6f8152'], [14, -62, 12, '#7d8f5e'], [-14, -62, 12, '#7d8f5e'], [6, -84, 10, '#8a9c6a']]) { g.beginPath(); g.arc(p[0] + ox * s, p[1] + oy * s, r * s, 0, Math.PI * 2); g.fillStyle = c; g.fill(); } }
  sunkenPit(g, R, 0.14, 0.62, 0.36, 0.86, pit);
  // a freestanding black stove beside the pit
  rShadow(g, R, 0.04, 0.12, 0.52, 0.62, 0.35); rBox(g, R, 0.04, 0.12, 0.62, 1, 0.52, 0.62, '#1b1b20', { grad: true });
  { const p = R.P(0.08, 0.72, 0.52); g.fillStyle = '#ff8a3a'; g.fillRect(p[0] - 4, p[1] - 3, 8, 6); lampGlow(g, p[0], p[1], 30, 0.35); }
  (opts.trinkets || []).forEach((tr, i) => trinketAtSpot(g, tr, out.spots[i], i, opts));
  roomLabel(g, 'COURTYARD', 22, 46, night);
  // --- the glass box slid into the ruin (right side)
  const gx = 252;
  g.fillStyle = '#18181c'; g.fillRect(gx - 4, 22, W - gx + 4, H - 22);
  // upstairs: glass bedroom
  R = Room(gx + 4, 30, W - gx - 12, 112, { vp: [gx + 104, 72], k: 0.3 });
  roomShell(g, R, { back: '#8fb0c2', floor: '#3a3a40', side: '#9fbccc', ceil: '#202024', tiles: true });
  { const b = rBackRect(g, R, 0, 1, 0, 1); sky(g, b, night, b[0][0], b[0][1], b[1][0], b[2][1]);
    // through the glass: the old stone wall of the ruin outside
    g.fillStyle = stone; g.beginPath(); g.moveTo(b[0][0], b[2][1]); g.lineTo(b[0][0], b[0][1] + 20); g.lineTo(b[0][0] + 20, b[0][1] + 12); g.lineTo(b[0][0] + 36, b[0][1] + 26); g.lineTo(b[0][0] + 60, b[0][1] + 30); g.lineTo(b[0][0] + 60, b[2][1]); g.closePath(); g.fill();
    g.strokeStyle = '#141418'; g.lineWidth = 1.4; for (const u of [0.33, 0.66]) { const a = R.P(u, 0, 1), c = R.P(u, 1, 1); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(c[0], c[1]); g.stroke(); } }
  if (!night) rLightPatch(g, R, 0.2, 0.8, 0.2, 0.95, false, 0.2);
  roomCorners(g, R, 0.4);
  out.bed = bedBox(g, R, 0.3, 0.78, 0.35, 0.85, '#202024', '#f2f0ec', '#8a4320', '#e8e4dc');
  { const p = R.P(0.18, 0.62, 0.5); g.strokeStyle = '#c9a14f'; g.lineWidth = 1; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(p[0], p[1] + 26); g.stroke(); g.fillStyle = night ? '#ffd48a' : '#efe6d6'; g.beginPath(); g.arc(p[0], p[1], 5, 0, Math.PI * 2); g.fill(); if (night) lampGlow(g, p[0], p[1], 40, 0.4); }
  roomLabel(g, 'GLASS BEDROOM', gx + 12, 46, night);
  g.fillStyle = '#18181c'; g.fillRect(gx, 144, W - gx, 8);
  // downstairs: black steel kitchen with a corten island
  R = Room(gx + 4, 154, W - gx - 12, 116, { vp: [gx + 90, 190], k: 0.34 });
  roomShell(g, R, { back: '#2a2a30', floor: '#9a958c', side: '#33333a', ceil: '#202024', tiles: true });
  for (let k = 0; k < 4; k++) rBox(g, R, 0.04 + k * 0.23, 0.25 + k * 0.23, 0.62, 1, 0.82, 0.98, '#1c1c21');
  rBox(g, R, 0.02, 0.98, 0.58, 0.62, 0.8, 0.99, '#d9d4cb');
  { const b = rBackRect(g, R, 0.1, 0.9, 0.12, 0.36); rPoly(g, b); g.fillStyle = '#3a3a42'; g.fill(); for (let k = 0; k < 6; k++) { const x = b[0][0] + 6 + k * ((b[1][0] - b[0][0] - 12) / 5); g.fillStyle = ['#d9573d', '#c9a14f', '#7fa35a', '#efe3cc', '#86c5ef', '#c65a2e'][k]; g.fillRect(x - 2.5, b[2][1] - 8, 5, 8); } }
  rShadow(g, R, 0.3, 0.72, 0.35, 0.55, 0.4); rBox(g, R, 0.3, 0.72, 0.62, 1, 0.35, 0.55, '#8a4320', { grad: true }); rBox(g, R, 0.29, 0.73, 0.58, 0.62, 0.34, 0.56, '#efece6');
  { const p = R.P(0.5, 0.58, 0.45); g.fillStyle = '#5a5866'; g.beginPath(); g.ellipse(p[0], p[1] - 3, 7, 3, 0, 0, Math.PI * 2); g.fill(); for (let i = 0; i < 3; i++) { const k = ((t * 0.5) + i / 3) % 1; g.globalAlpha = 0.4 * (1 - k); g.fillStyle = '#fff'; g.beginPath(); g.arc(p[0] + Math.sin(k * 6 + i) * 2, p[1] - 8 - k * 16, 2 + k * 2.5, 0, Math.PI * 2); g.fill(); } g.globalAlpha = 1; }
  for (const u of [0.38, 0.5, 0.62]) { const p = R.P(u, 0, 0.45); const q = R.P(u, 0.34, 0.45); g.strokeStyle = '#141418'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); g.stroke(); g.fillStyle = night ? '#ffd48a' : '#e9e6e0'; g.beginPath(); g.arc(q[0], q[1] + 2, 3, 0, Math.PI); g.fill(); if (night) lampGlow(g, q[0], q[1] + 4, 24, 0.35); }
  roomCorners(g, R, 0.4);
  roomLabel(g, 'KITCHEN', gx + 12, 168, night);
  g.restore();
  shell(); g.strokeStyle = F.line; g.lineWidth = 2; g.stroke();
  return out;
}

// ================================================================ THE BURROW
// Round, warm and earthy, dug into the hill: everything curves. A bed tucked
// into a round nook under a round window, the living room with a round pit,
// timber ribs and his trinkets in cubbies in the curved wall, and a cosy
// farmhouse kitchen with a wood stove and herbs drying overhead.
function drawBurrowInside(g, opts) {
  const t = opts.t || 0, night = !!opts.night, pit = PIT_COLORS[opts.pit || 'olive'] || PIT_COLORS.olive;
  const W = 460, H = 270, out = { w: W, h: H, spots: [], bed: null };
  const plaster = night ? '#6a5442' : '#e6d2b2', plasterD = night ? '#574434' : '#cdb592';
  const dome = () => { g.beginPath(); g.moveTo(0, H); g.lineTo(0, 90); g.bezierCurveTo(30, 0, W - 30, 0, W, 90); g.lineTo(W, H); g.closePath(); };
  g.save(); g.shadowColor = 'rgba(10,6,20,0.45)'; g.shadowBlur = 18; g.shadowOffsetY = 6; dome(); g.fillStyle = '#4a3527'; g.fill(); g.restore();
  g.save(); dome(); g.clip();
  g.fillStyle = '#5c4331'; g.fillRect(0, 0, W, H);
  // three arched rooms side by side
  const arch = (x0, x1, top, fn) => { g.save(); g.beginPath(); g.moveTo(x0, H - 8); g.lineTo(x0, top + (x1 - x0) * 0.4); g.bezierCurveTo(x0, top - 4, x1, top - 4, x1, top + (x1 - x0) * 0.4); g.lineTo(x1, H - 8); g.closePath(); g.clip(); fn(); g.restore();
    g.beginPath(); g.moveTo(x0, H - 8); g.lineTo(x0, top + (x1 - x0) * 0.4); g.bezierCurveTo(x0, top - 4, x1, top - 4, x1, top + (x1 - x0) * 0.4); g.lineTo(x1, H - 8); g.strokeStyle = '#7a5134'; g.lineWidth = 6; g.stroke(); g.strokeStyle = 'rgba(30,20,12,0.6)'; g.lineWidth = 1; g.stroke(); };
  // --- bedroom nook (left)
  arch(10, 140, 60, () => {
    const R = Room(10, 60, 130, 202, { vp: [70, 150], k: 0.36 });
    roomShell(g, R, { back: plaster, floor: '#8a5a3b', side: plasterD, ceil: plasterD, boards: true });
    const b = rBackRect(g, R, 0.3, 0.7, 0.18, 0.42); const c = [(b[0][0] + b[1][0]) / 2, (b[0][1] + b[2][1]) / 2], rr = (b[1][0] - b[0][0]) / 2;
    g.beginPath(); g.arc(c[0], c[1], rr, 0, Math.PI * 2); const s = g.createLinearGradient(0, c[1] - rr, 0, c[1] + rr); s.addColorStop(0, night ? '#141a32' : '#8cc6ea'); s.addColorStop(1, night ? '#2d2a4a' : '#dff0f7'); g.fillStyle = s; g.fill();
    g.fillStyle = night ? '#1e3a24' : '#6aa547'; g.beginPath(); g.ellipse(c[0], c[1] + rr * 0.9, rr * 1.2, rr * 0.5, 0, Math.PI, 0); g.fill();
    if (night) { g.fillStyle = '#f6efd0'; g.beginPath(); g.arc(c[0] + rr * 0.35, c[1] - rr * 0.3, 2.5, 0, Math.PI * 2); g.fill(); }
    g.beginPath(); g.arc(c[0], c[1], rr, 0, Math.PI * 2); g.strokeStyle = '#7a5134'; g.lineWidth = 4; g.stroke(); g.lineWidth = 1.2; g.beginPath(); g.moveTo(c[0] - rr, c[1]); g.lineTo(c[0] + rr, c[1]); g.moveTo(c[0], c[1] - rr); g.lineTo(c[0], c[1] + rr); g.stroke();
    if (!night) rLightPatch(g, R, 0.3, 0.7, 0.5, 0.95, false, 0.2);
    roomCorners(g, R, 0.5);
    out.bed = bedBox(g, R, 0.1, 0.9, 0.5, 0.95, '#7a5134', '#f2e6d0', '#a8432f', '#efe3cc');
    // patchwork quilt squares on the throw
    { const p0 = R.P(0.42, 0.72, 0.5), p1 = R.P(0.9, 0.72, 0.5); g.fillStyle = 'rgba(242,193,78,0.6)'; for (let k = 0; k < 5; k++) g.fillRect(p0[0] + k * (p1[0] - p0[0]) / 5 + 1, p0[1] + 1, 4, 3); }
    // a hanging plant
    { const p = R.P(0.85, 0.08, 0.5); g.strokeStyle = '#5b4a38'; g.lineWidth = 0.7; g.beginPath(); g.moveTo(p[0], p[1] - 20); g.lineTo(p[0], p[1]); g.stroke(); fRound(g, p[0] - 5, p[1], 10, 7, 3); fShape(g, '#c26a43', 0.8); for (let k = 0; k < 5; k++) { g.strokeStyle = '#4f8f5a'; g.lineWidth = 1; g.beginPath(); g.moveTo(p[0] - 4 + k * 2, p[1] + 6); g.quadraticCurveTo(p[0] - 6 + k * 3, p[1] + 14, p[0] - 5 + k * 2.5, p[1] + 20 + (k % 2) * 6); g.stroke(); } }
    if (night) lampGlow(g, 70, 200, 70, 0.25);
  });
  // --- living room (middle): round pit, timber ribs, trinket cubbies in the curved wall
  arch(150, 330, 40, () => {
    const R = Room(150, 40, 180, 222, { vp: [240, 140], k: 0.34 });
    roomShell(g, R, { back: plaster, floor: '#8a5a3b', side: plasterD, ceil: plasterD, boards: true });
    // timber ribs curving over
    for (const z of [0.2, 0.6]) { const a = R.P(0, 1, z), b = R.P(0, 0, z), c = R.P(1, 0, z), d = R.P(1, 1, z); g.strokeStyle = '#6e4a2c'; g.lineWidth = 5 * R.S(z); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1] + 20); g.quadraticCurveTo((b[0] + c[0]) / 2, b[1] - 10, c[0], c[1] + 20); g.lineTo(d[0], d[1]); g.stroke(); }
    // round cubbies in the back wall
    for (let r = 0; r < 2; r++) for (let c = 0; c < 6; c++) { if (r === 1 && (c === 0 || c === 5)) continue; const u = 0.12 + c * 0.152, v = 0.16 + r * 0.22; out.spots.push(rNiche(g, R, u, u + 0.11, v, v + 0.16, plaster, true)); }
    for (let c = 0; c < 4; c++) { const u = 0.2 + c * 0.17; out.spots.push(rNiche(g, R, u, u + 0.11, 0.6, 0.74, plaster, true)); }
    roomCorners(g, R, 0.5);
    // round rug and a round sunken pit
    { const p = R.P(0.5, 1, 0.62); g.beginPath(); g.ellipse(p[0], p[1], 70, 14, 0, 0, Math.PI * 2); g.fillStyle = '#b8862f'; g.fill(); g.beginPath(); g.ellipse(p[0], p[1], 58, 11, 0, 0, Math.PI * 2); g.fillStyle = '#efe3cc'; g.fill(); }
    { const p = R.P(0.5, 1, 0.62); g.beginPath(); g.ellipse(p[0], p[1], 46, 9, 0, 0, Math.PI * 2); g.fillStyle = '#2a2420'; g.fill();
      g.save(); g.beginPath(); g.ellipse(p[0], p[1], 46, 9, 0, 0, Math.PI * 2); g.clip();
      for (let k = 0; k < 7; k++) { const a = Math.PI + (k / 6) * Math.PI, cx = p[0] + Math.cos(a) * 38, cy = p[1] + Math.sin(a) * 6 + 2; g.beginPath(); g.ellipse(cx, cy, 9, 6, 0, 0, Math.PI * 2); g.fillStyle = k % 2 ? pit[1] : pit[0]; g.fill(); g.strokeStyle = 'rgba(30,20,15,0.35)'; g.lineWidth = 0.7; g.stroke(); }
      g.restore(); g.strokeStyle = 'rgba(255,255,255,0.25)'; g.lineWidth = 1; g.beginPath(); g.ellipse(p[0], p[1], 46, 9, 0, 0, Math.PI); g.stroke(); }
    { const p = R.P(0.5, 0.55, 0.62); teardropFire(g, p[0], p[1], 0.75, t); }
    plant(g, R.P(0.92, 1, 0.4)[0], R.P(0.92, 1, 0.4)[1], 1.1); plant(g, R.P(0.08, 1, 0.3)[0], R.P(0.08, 1, 0.3)[1], 0.9, '#8a5a3b');
    (opts.trinkets || []).forEach((tr, i) => trinketAtSpot(g, tr, out.spots[i], i, opts));
  });
  // --- kitchen (right): wood stove, copper pots, herbs drying
  arch(340, 450, 70, () => {
    const R = Room(340, 70, 110, 192, { vp: [395, 160], k: 0.36 });
    roomShell(g, R, { back: plaster, floor: '#b08a63', side: plasterD, ceil: plasterD, tiles: true });
    // herbs hanging from a beam
    { const a = R.P(0, 0.12, 0.5), b = R.P(1, 0.12, 0.5); g.strokeStyle = '#6e4a2c'; g.lineWidth = 3; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke();
      for (let k = 0; k < 5; k++) { const x = a[0] + 10 + k * 16; g.strokeStyle = '#5b4a38'; g.lineWidth = 0.6; g.beginPath(); g.moveTo(x, a[1]); g.lineTo(x, a[1] + 6); g.stroke(); g.fillStyle = ['#6f8f4e', '#8aa86a', '#a8956a'][k % 3]; g.beginPath(); g.moveTo(x - 4, a[1] + 6); g.lineTo(x + 4, a[1] + 6); g.lineTo(x, a[1] + 18); g.closePath(); g.fill(); } }
    // copper pots on hooks
    for (let k = 0; k < 3; k++) { const p = R.P(0.2 + k * 0.28, 0.32, 1); g.fillStyle = '#b8743a'; g.beginPath(); g.arc(p[0], p[1] + 5, 4 + k, 0, Math.PI); g.fill(); g.strokeStyle = '#7a4a22'; g.lineWidth = 0.8; g.stroke(); }
    roomCorners(g, R, 0.5);
    rShadow(g, R, 0.5, 0.95, 0.6, 0.92, 0.4); rBox(g, R, 0.5, 0.95, 0.62, 1, 0.6, 0.92, '#2a2a30', { grad: true });
    { const p = R.P(0.72, 0.8, 0.6); g.fillStyle = '#ff8a3a'; g.fillRect(p[0] - 6, p[1] - 4, 12, 7); lampGlow(g, p[0], p[1], 34, 0.35); const q = R.P(0.72, 0.62, 0.8), r2 = R.P(0.72, 0, 0.8); g.strokeStyle = '#2a2a30'; g.lineWidth = 4; g.beginPath(); g.moveTo(q[0], q[1]); g.lineTo(r2[0], r2[1]); g.stroke(); }
    rShadow(g, R, 0.04, 0.45, 0.55, 0.85, 0.4); rBox(g, R, 0.04, 0.45, 0.6, 1, 0.55, 0.85, '#9a6a45', { grad: true }); rBox(g, R, 0.03, 0.46, 0.56, 0.6, 0.54, 0.86, '#c49a6c');
    { const p = R.P(0.24, 0.56, 0.7); g.fillStyle = '#d9a35f'; g.beginPath(); g.ellipse(p[0], p[1] - 3, 7, 4, 0, Math.PI, 0); g.fill(); g.strokeStyle = 'rgba(120,70,30,0.6)'; g.lineWidth = 0.6; for (const dx of [-3, 0, 3]) { g.beginPath(); g.moveTo(p[0] + dx - 1, p[1] - 6); g.lineTo(p[0] + dx + 1, p[1] - 3); g.stroke(); } }
    { const p = R.P(0.72, 0.62, 0.75); g.fillStyle = '#5a5866'; g.beginPath(); g.ellipse(p[0], p[1] - 3, 6, 3, 0, 0, Math.PI * 2); g.fill(); for (let i = 0; i < 3; i++) { const k = ((t * 0.5) + i / 3) % 1; g.globalAlpha = 0.4 * (1 - k); g.fillStyle = '#fff'; g.beginPath(); g.arc(p[0] + Math.sin(k * 6 + i) * 2, p[1] - 8 - k * 14, 2 + k * 2.5, 0, Math.PI * 2); g.fill(); } g.globalAlpha = 1; }
  });
  roomLabel(g, 'BED NOOK', 24, 130, night); roomLabel(g, 'LIVING ROOM', 164, 104, night); roomLabel(g, 'KITCHEN', 352, 140, night);
  if (night) lampGlow(g, W / 2, 200, 220, 0.12);
  g.restore();
  dome(); g.strokeStyle = F.line; g.lineWidth = 2; g.stroke();
  g.beginPath(); g.moveTo(-4, 94); g.bezierCurveTo(26, -6, W - 26, -6, W + 4, 94); g.strokeStyle = '#5f9a43'; g.lineWidth = 9; g.stroke(); g.strokeStyle = F.line; g.lineWidth = 1.4; g.stroke();
  for (let i = 0; i < 18; i++) { const k = i / 17, x = W * k, y = 90 - Math.sin(k * Math.PI) * 66 - 6; fBush(g, x, y, 7 + (i % 3) * 2, ['#3f6e2e', '#5a9140', '#7fb85a'], i % 4 === 0 ? ['#ffffff', '#f0a6c0'] : null, i); }
  return out;
}

const HOUSE_INSIDES = { lookout: drawLookoutInside, ruin: drawRuinInside, burrow: drawBurrowInside };
