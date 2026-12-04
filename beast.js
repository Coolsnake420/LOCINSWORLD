// beast.js — painted fantasy creatures for PoketPetz.
// Every creature is built from smooth tubes and blobs, drawn in layers. Within a layer
// all outlines are stroked first and all fills go on top, so parts melt together with
// no seams; only the outer silhouette of each layer gets a line. Then each part is
// painted: light from the top left, a coloured bounce light from below, a texture
// (fur, scales, plates, feathers or skin) and markings.
(function () {
'use strict';
const TAU = Math.PI * 2;
let BOOST = 1; // >1 when drawn small: bolder lines, bigger eyes, simpler texture
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a) * u;
function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const hsl = (h, s, l, a = 1) => `hsla(${((h % 360) + 360) % 360},${clamp(s, 0, 100)}%,${clamp(l, 0, 100)}%,${a})`;

// ------------------------------------------------------------------ animals
const ANIMALS = {
  snake:     { name: 'Snake', plan: 'serpent', hue: 105, sat: 55, skin: 'scale', muzzle: .8, ears: 'frill', tail: 'serpent', eye: 'slit', mouth: 'fangs', back: 'ridge', mark: 'diamonds' },
  dog:       { name: 'Dog', plan: 'quad', hue: 28, sat: 45, skin: 'fur', muzzle: .95, ears: 'flop', tail: 'wag', eye: 'round', mouth: 'canine', back: 'none', mark: 'patches' },
  cat:       { name: 'Cat', plan: 'quad', hue: 265, sat: 30, skin: 'fur', muzzle: .38, ears: 'point', tail: 'whip', eye: 'slit', mouth: 'fangs', back: 'none', mark: 'stripes' },
  fox:       { name: 'Fox', plan: 'quad', hue: 18, sat: 80, skin: 'fur', muzzle: 1.1, ears: 'tall', tail: 'brush', eye: 'slit', mouth: 'canine', back: 'mane', mark: 'socks' },
  human:     { name: 'Human', plan: 'biped', hue: 25, sat: 40, skin: 'skin', muzzle: .2, ears: 'small', tail: 'none', eye: 'round', mouth: 'grin', back: 'hair', mark: 'freckles' },
  bunny:     { name: 'Bunny', plan: 'quad', hue: 330, sat: 35, skin: 'fur', muzzle: .45, ears: 'long', tail: 'puff', eye: 'round', mouth: 'buck', back: 'none', mark: 'patches' },
  bear:      { name: 'Bear', plan: 'quad', hue: 24, sat: 40, skin: 'fur', muzzle: .72, ears: 'round', tail: 'stub', eye: 'round', mouth: 'canine', back: 'hump', mark: 'none' },
  owl:       { name: 'Owl', plan: 'biped', hue: 35, sat: 40, skin: 'feather', muzzle: .15, ears: 'tuft', tail: 'fan', eye: 'big', mouth: 'beak', back: 'none', mark: 'bars', wings: 'feather' },
  bird:      { name: 'Bird', plan: 'biped', hue: 200, sat: 75, skin: 'feather', muzzle: .2, ears: 'crest', tail: 'plume', eye: 'round', mouth: 'beak', back: 'crest', mark: 'none', wings: 'feather' },
  axolotl:   { name: 'Axolotl', plan: 'quad', hue: 335, sat: 70, skin: 'skin', muzzle: .42, ears: 'gills', tail: 'paddle', eye: 'bead', mouth: 'smile', back: 'fin', mark: 'glowspots' },
  crab:      { name: 'Crab', plan: 'arach', hue: 6, sat: 75, skin: 'plate', muzzle: .25, ears: 'stalk', tail: 'none', eye: 'bead', mouth: 'mandible', back: 'spikes', mark: 'none', claws: 1 },
  spider:    { name: 'Spider', plan: 'arach', hue: 275, sat: 45, skin: 'fur', muzzle: .25, ears: 'none', tail: 'abdomen', eye: 'many', mouth: 'chelicera', back: 'none', mark: 'hourglass', legs8: 1 },
  centipede: { name: 'Centipede', plan: 'centi', hue: 14, sat: 70, skin: 'plate', muzzle: .3, ears: 'antenna', tail: 'pincer', eye: 'bead', mouth: 'forcipule', back: 'plates', mark: 'bands' },
  lizard:    { name: 'Lizard', plan: 'quad', hue: 88, sat: 62, skin: 'scale', muzzle: .72, ears: 'none', tail: 'serpent', eye: 'slit', mouth: 'smile', back: 'ridge', mark: 'bands', low: 1 },
  turtle:    { name: 'Turtle', plan: 'quad', hue: 125, sat: 38, skin: 'scale', muzzle: .4, ears: 'none', tail: 'stub', eye: 'bead', mouth: 'beak', back: 'shell', mark: 'none', slow: 1 },
  frog:      { name: 'Frog', plan: 'quad', hue: 105, sat: 68, skin: 'skin', muzzle: .28, ears: 'none', tail: 'nub', eye: 'bulge', mouth: 'smile', back: 'none', mark: 'spots', low: 1 },
  beetle:    { name: 'Beetle', plan: 'arach', hue: 170, sat: 72, skin: 'plate', muzzle: .25, ears: 'antenna', tail: 'none', eye: 'bead', mouth: 'mandible', back: 'shell', mark: 'none', legs6: 1 },
  butterfly: { name: 'Butterfly', plan: 'arach', hue: 290, sat: 72, skin: 'fur', muzzle: .2, ears: 'antenna', tail: 'none', eye: 'big', mouth: 'smile', back: 'none', mark: 'none', wings: 'butterfly', legs6: 1 },
  bat:       { name: 'Bat', plan: 'quad', hue: 268, sat: 28, skin: 'fur', muzzle: .45, ears: 'tall', tail: 'nub', eye: 'round', mouth: 'fangs', back: 'none', mark: 'none', wings: 'membrane' },
};
// kingdoms: the mixer picks these, and each hatch resolves them to real animals
const KINGDOMS = {
  mammals: { name: 'Mammals', members: ['dog', 'cat', 'fox', 'bunny', 'bear', 'human', 'bat'] },
  birds: { name: 'Birds', members: ['owl', 'bird'] },
  reptiles: { name: 'Reptiles', members: ['snake', 'lizard', 'turtle'] },
  amphibians: { name: 'Amphibians', members: ['axolotl', 'frog'] },
  bugs: { name: 'Bugs', members: ['spider', 'centipede', 'beetle', 'butterfly', 'crab'] },
};
// split each kingdom's share across one or two of its animals (multiples of 5, at least 10 each)
function resolveKingdoms(kmix, seed) {
  const R = mulberry((seed ^ 0x9e3779b9) >>> 0), out = [];
  kmix.forEach(({ k, p }) => { const mem = KINGDOMS[k].members.filter((a) => !out.some((o) => o.a === a)), pick = () => mem.splice(Math.floor(R() * mem.length), 1)[0];
    if (p >= 30 && mem.length > 1 && R() < (kmix.length === 1 ? .85 : .55)) { const a = Math.round((p * (.35 + R() * .3)) / 5) * 5, b = p - a; out.push({ a: pick(), p: b }, { a: pick(), p: a }); }
    else out.push({ a: pick(), p }); });
  return out.sort((x, y) => y.p - x.p);
}
const ORDER = Object.keys(ANIMALS);

// ------------------------------------------------------------------ geometry
function smooth(pts, n = 8) { // centripetal-ish Catmull-Rom through points (open)
  if (pts.length < 3) return pts.slice();
  const out = [], P = [pts[0], ...pts, pts[pts.length - 1]];
  for (let i = 1; i < P.length - 2; i++) for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t, a = P[i - 1], b = P[i], c = P[i + 1], d = P[i + 2];
    out.push([.5 * (2 * b[0] + (-a[0] + c[0]) * t + (2 * a[0] - 5 * b[0] + 4 * c[0] - d[0]) * t2 + (-a[0] + 3 * b[0] - 3 * c[0] + d[0]) * t3), .5 * (2 * b[1] + (-a[1] + c[1]) * t + (2 * a[1] - 5 * b[1] + 4 * c[1] - d[1]) * t2 + (-a[1] + 3 * b[1] - 3 * c[1] + d[1]) * t3)]); }
  out.push(pts[pts.length - 1]); return out;
}
function resample(pts, step) {
  const out = [pts[0]]; let acc = 0;
  for (let i = 1; i < pts.length; i++) { let [x0, y0] = pts[i - 1]; const [x1, y1] = pts[i]; let d = Math.hypot(x1 - x0, y1 - y0);
    while (acc + d >= step) { const u = (step - acc) / d; x0 += (x1 - x0) * u; y0 += (y1 - y0) * u; out.push([x0, y0]); d = Math.hypot(x1 - x0, y1 - y0); acc = 0; } acc += d; }
  const l = pts[pts.length - 1], o = out[out.length - 1]; if (Math.hypot(l[0] - o[0], l[1] - o[1]) > step * .3) out.push(l); return out;
}
// A tapered tube along a spine. w(u) gives the half-width at fraction u.
// fluff: {amp, every, side} adds tufts that sweep backwards along the edge.
function tube(spine, w, opt = {}) {
  const sp = resample(smooth(spine, 10), opt.step || 3), n = sp.length, N = [], T = [], W = [];
  for (let i = 0; i < n; i++) { const a = sp[Math.max(0, i - 1)], b = sp[Math.min(n - 1, i + 1)]; let tx = b[0] - a[0], ty = b[1] - a[1]; const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l; T.push([tx, ty]); N.push([-ty, tx]); W.push(Math.max(.5, w(i / (n - 1)))); }
  const L = [], Rr = [], F = opt.fluff, rnd = opt.rnd || Math.random;
  for (let i = 0; i < n; i++) {
    const [x, y] = sp[i], [nx, ny] = N[i], [tx, ty] = T[i], ww = W[i];
    L.push([x + nx * ww, y + ny * ww]); Rr.push([x - nx * ww, y - ny * ww]);
    if (F && i % F.every === 0 && i > 1 && i < n - 2) { const amp = F.amp * (.6 + rnd() * .7) * (F.taper ? Math.sin(Math.PI * i / n) : 1);
      if (F.side !== -1) L.push([x + nx * (ww + amp) - tx * amp * 1.1, y + ny * (ww + amp) - ty * amp * 1.1], [x + nx * ww + tx * 1.5, y + ny * ww + ty * 1.5]);
      if (F.side !== 1) Rr.push([x - nx * (ww + amp) - tx * amp * 1.1, y - ny * (ww + amp) - ty * amp * 1.1], [x - nx * ww + tx * 1.5, y - ny * ww + ty * 1.5]); }
  }
  const poly = L.slice(), cap = (i, dir) => { const [x, y] = sp[i], [nx, ny] = N[i], ww = W[i], a0 = Math.atan2(ny, nx); for (let k = 1; k < 10; k++) { const a = a0 - dir * Math.PI * k / 10; poly.push([x + Math.cos(a) * ww, y + Math.sin(a) * ww]); } };
  if (opt.capEnd !== false) cap(n - 1, 1);
  for (let i = Rr.length - 1; i >= 0; i--) poly.push(Rr[i]);
  if (opt.capStart !== false) { const [x, y] = sp[0], [nx, ny] = N[0], ww = W[0], a0 = Math.atan2(-ny, -nx); for (let k = 1; k < 10; k++) { const a = a0 - Math.PI * k / 10; poly.push([x + Math.cos(a) * ww, y + Math.sin(a) * ww]); } }
  return { poly, sp, N, T, W };
}
function blob(cx, cy, rx, ry, rot = 0, opt = {}) {
  const poly = [], n = opt.n || 56, rnd = opt.rnd || Math.random;
  for (let i = 0; i < n; i++) { const a = i / n * TAU; let r = 1; if (opt.fluff && i % opt.fluff.every === 0 && (!opt.fluff.arc || inArc(a, opt.fluff.arc))) r += opt.fluff.amp * (.6 + rnd() * .6);
    const x = Math.cos(a) * rx * r, y = Math.sin(a) * ry * r; poly.push([cx + x * Math.cos(rot) - y * Math.sin(rot), cy + x * Math.sin(rot) + y * Math.cos(rot)]); }
  return { poly, sp: [[cx - rx, cy], [cx + rx, cy]], N: [[0, -1], [0, -1]], T: [[1, 0], [1, 0]], W: [ry, ry], blob: [cx, cy, rx, ry, rot] };
}
function inArc(a, [a0, a1]) { a = ((a % TAU) + TAU) % TAU; a0 = ((a0 % TAU) + TAU) % TAU; a1 = ((a1 % TAU) + TAU) % TAU; return a0 < a1 ? a >= a0 && a <= a1 : a >= a0 || a <= a1; }
function path(g, poly) { g.beginPath(); g.moveTo(poly[0][0], poly[0][1]); for (let i = 1; i < poly.length; i++) g.lineTo(poly[i][0], poly[i][1]); g.closePath(); }
function bbox(poly) { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; poly.forEach(([x, y]) => { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }); return [x0, y0, x1 - x0, y1 - y0]; }

// ------------------------------------------------------------------ painting
// shape: { g: geometry, fill: colour | {along:[c0,c1,...]}, tex, mark, belly, dim, glow }
function paintLayer(g, shapes, D, lw = 5) {
  if (!shapes.length) return;
  g.lineJoin = 'round'; g.lineCap = 'round';
  shapes.forEach((s) => { if (s.noLine) return; path(g, s.g.poly); g.strokeStyle = s.line || D.pal.line; g.lineWidth = (s.lw || lw) * 2 * BOOST; g.stroke(); });
  shapes.forEach((s) => paintShape(g, s, D));
}
function fillStyle(g, s) {
  const f = s.fill; if (typeof f === 'string') return f;
  const sp = s.g.sp, a = sp[0], b = sp[sp.length - 1], gr = g.createLinearGradient(a[0], a[1], b[0], b[1]);
  f.along.forEach((c, i) => gr.addColorStop(i / (f.along.length - 1), c)); return gr;
}
function paintShape(g, s, D) {
  const poly = s.g.poly, [bx, by, bw, bh] = bbox(poly), R = D.rnd2;
  g.save(); path(g, poly); g.fillStyle = fillStyle(g, s); g.fill(); g.clip();
  if (s.belly) belly(g, s, D);
  if (s.mark) marks(g, s, D);
  if (s.stripes) strokeAlong(s, 10, ([x, y], [nx, ny], t, w, u) => { if (Math.round(u * 40) % 3) return; g.strokeStyle = s.stripes; g.lineWidth = 6; g.globalAlpha = .9; g.beginPath(); g.moveTo(x + nx * w * 1.2, y + ny * w * 1.2); g.lineTo(x - nx * w * 1.2, y - ny * w * 1.2); g.stroke(); g.globalAlpha = 1; });
  if (s.dots) { const [bx, by, bw, bh] = bbox(poly); g.fillStyle = 'rgba(255,255,255,.75)'; for (let yy = by; yy < by + bh; yy += 9) for (let xx = bx + (yy / 9 % 2) * 4.5; xx < bx + bw; xx += 9) { g.beginPath(); g.arc(xx, yy, 1.8, 0, TAU); g.fill(); } }
  if (s.beads) strokeAlong(s, 3, ([x, y]) => { g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.arc(x - 1, y - 1, 1.6, 0, TAU); g.fill(); });
  if (s.flowers) { const [fx, fy, fw, fh] = bbox(poly); let r = 0; for (let yy = fy + 5; yy < fy + fh + 8; yy += 20, r++) for (let xx = fx + (r % 2) * 10; xx < fx + fw + 8; xx += 20) blossom(g, xx, yy, 5.5, s.flowers[(r + Math.round(xx / 20)) % s.flowers.length]); }
  if (s.stars) { const [fx, fy, fw, fh] = bbox(poly); let r = 0; for (let yy = fy + 8; yy < fy + fh; yy += 26, r++) for (let xx = fx + (r % 2) * 13; xx < fx + fw; xx += 26) starAt(g, xx, yy, (r + xx) % 3 ? 4 : 6.5, s.stars); }
  if (s.ermine) { const [fx, fy, fw, fh] = bbox(poly); g.fillStyle = '#1a1a1f'; for (let yy = fy + 6, r = 0; yy < fy + fh; yy += 12, r++) for (let xx = fx + (r % 2) * 7; xx < fx + fw; xx += 14) { g.beginPath(); g.moveTo(xx, yy - 3); g.lineTo(xx + 2, yy + 3); g.lineTo(xx - 2, yy + 3); g.fill(); } }
  if (s.tex && !s.noTex) TEX[s.tex] && TEX[s.tex](g, s, D);
  if (!D.flat) {
  // form shading: light from the top left, a soft core shadow under
  const L = g.createLinearGradient(bx + bw * .15, by, bx + bw * .5, by + bh);
  L.addColorStop(0, `rgba(255,250,240,${s.shine ?? .28})`); L.addColorStop(.42, 'rgba(255,255,255,0)'); L.addColorStop(.72, 'rgba(20,0,40,.08)'); L.addColorStop(1, `rgba(16,0,36,${.42 + (s.dim || 0) * .2 + (BOOST - 1) * .12})`);
  g.fillStyle = L; g.fillRect(bx - 2, by - 2, bw + 4, bh + 4);
  // inner rim highlight (top left) and coloured bounce light (bottom right)
  g.lineJoin = 'round';
  g.save(); g.translate(4 * BOOST, 5 * BOOST); path(g, poly); g.strokeStyle = `rgba(255,252,235,${(s.rim ?? .26) * (1 + (BOOST - 1) * .6)})`; g.lineWidth = 4 * BOOST; g.stroke(); g.restore();
  g.save(); g.translate(-4 * BOOST, -5 * BOOST); path(g, poly); g.strokeStyle = s.bounce || D.pal.bounce; g.lineWidth = 4 * BOOST; g.globalAlpha = .32 + (BOOST - 1) * .15; g.stroke(); g.restore();
  }
  if (s.dim) { g.fillStyle = `rgba(14,4,30,${s.dim})`; g.fillRect(bx - 2, by - 2, bw + 4, bh + 4); }
  g.restore();
  if (s.studs) { const d = -downSide(s.g.N, 0); strokeAlong(s, 5, ([x, y], [nx, ny], t, w, u) => { if (u < .08 || u > .95) return; const px = x + nx * w * .62 * d, py = y + ny * w * .62 * d; g.fillStyle = '#c9ced8'; g.strokeStyle = 'rgba(0,0,0,.55)'; g.lineWidth = 1.2; g.beginPath(); g.arc(px, py, 3 * BOOST, 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(px - 1, py - 1, 1.1 * BOOST, 0, TAU); g.fill(); }); }
  if (s.post) s.post(g);
}
function blossom(g, x, y, r, c) { g.fillStyle = c; for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; g.beginPath(); g.arc(x + Math.cos(a) * r * .6, y + Math.sin(a) * r * .6, r * .5, 0, TAU); g.fill(); } g.fillStyle = '#ffe14d'; g.beginPath(); g.arc(x, y, r * .3, 0, TAU); g.fill(); }
function starAt(g, x, y, r, c) { g.fillStyle = c; g.beginPath(); for (let j = 0; j < 10; j++) { const rr = j % 2 ? r * .42 : r, a = j / 10 * TAU - Math.PI / 2; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.fill(); }
function downSide(N, i) { const [nx, ny] = N[i]; return ny > 0 ? 1 : -1; }
function belly(g, s, D) {
  const { sp, N, W } = s.g, pts = [], back = [];
  for (let i = 0; i < sp.length; i++) { const d = downSide(N, i), [nx, ny] = N[i]; pts.push([sp[i][0] + nx * d * W[i] * .18, sp[i][1] + ny * d * W[i] * .18]); back.push([sp[i][0] + nx * d * W[i] * 1.2, sp[i][1] + ny * d * W[i] * 1.2]); }
  g.save(); g.filter = 'blur(5px)'; path(g, pts.concat(back.reverse())); g.fillStyle = D.pal.belly; g.globalAlpha = .9; g.fill(); g.restore();
}
function strokeAlong(s, every, fn) { const { sp, N, T, W } = s.g; for (let i = 0; i < sp.length; i += every) fn(sp[i], N[i], T[i], W[i], i / (sp.length - 1)); }
const TEX = {
  fur(g, s, D) { const R = D.rnd2; g.lineCap = 'round';
    if (s.g.blob) { const [cx, cy, rx, ry] = s.g.blob; for (let i = 0; i < rx * ry / 40; i++) { const a = R() * TAU, r = Math.sqrt(R()), x = cx + Math.cos(a) * rx * r, y = cy + Math.sin(a) * ry * r; const ang = Math.atan2(y - cy, x - cx) + .4; furStroke(g, x, y, Math.cos(ang), Math.sin(ang), 7 + R() * 7, R); } return; }
    strokeAlong(s, BOOST > 1.3 ? 4 : 2, ([x, y], [nx, ny], [tx, ty], w) => { for (let k = 0; k < Math.max(2, w / (4 * BOOST)); k++) { const o = (R() * 2 - 1) * w; furStroke(g, x + nx * o, y + ny * o, -tx + nx * o / w * .35, -ty + ny * o / w * .35, 8 + R() * 10, R); } });
  },
  scale(g, s, D) { const R = D.rnd2; g.lineWidth = 1.4;
    strokeAlong(s, 3, ([x, y], [nx, ny], [tx, ty], w, u) => { const row = Math.round(u * 400) % 2; for (let o = -w + (row ? 4 : 0); o < w; o += 8) { const cx = x + nx * o, cy = y + ny * o, r = 5.2;
      g.beginPath(); g.arc(cx, cy, r, Math.atan2(ty, tx) + Math.PI * .5, Math.atan2(ty, tx) + Math.PI * 1.5); g.strokeStyle = 'rgba(20,0,30,.22)'; g.stroke();
      g.beginPath(); g.arc(cx - tx * 1.5, cy - ty * 1.5, r * .55, 0, TAU); g.fillStyle = 'rgba(255,255,240,.07)'; g.fill(); } });
  },
  plate(g, s, D) { strokeAlong(s, 5, ([x, y], [nx, ny], [tx, ty], w) => { g.lineWidth = 3; g.strokeStyle = 'rgba(255,250,235,.08)'; g.beginPath(); g.moveTo(x + nx * w - tx * 3, y + ny * w - ty * 3); g.quadraticCurveTo(x - tx * 7, y - ty * 7, x - nx * w - tx * 3, y - ny * w - ty * 3); g.stroke(); g.lineWidth = 2; g.strokeStyle = 'rgba(15,0,30,.1)'; g.beginPath(); g.moveTo(x + nx * w, y + ny * w); g.quadraticCurveTo(x - tx * 4, y - ty * 4, x - nx * w, y - ny * w); g.stroke(); });
    const { sp } = s.g; g.lineWidth = 4; g.strokeStyle = 'rgba(255,255,255,.18)'; g.beginPath(); sp.forEach(([x, y], i) => { const [nx, ny] = s.g.N[i], d = -downSide(s.g.N, i), w = s.g.W[i] * .55; i ? g.lineTo(x + nx * w * d, y + ny * w * d) : g.moveTo(x + nx * w * d, y + ny * w * d); }); g.stroke();
  },
  feather(g, s, D) { const R = D.rnd2; g.lineWidth = 1.6;
    if (s.g.blob) { const [cx, cy, rx, ry] = s.g.blob; for (let y = cy - ry; y < cy + ry; y += 9) for (let x = cx - rx + ((y / 9) % 2) * 6; x < cx + rx; x += 12) feath(g, x, y, 1, 0); return; }
    strokeAlong(s, 3, ([x, y], [nx, ny], [tx, ty], w, u) => { const row = Math.round(u * 300) % 2; for (let o = -w + (row ? 5 : 0); o < w; o += 10) feath(g, x + nx * o, y + ny * o, tx, ty); });
  },
  skin(g, s, D) { const R = D.rnd2, [bx, by, bw, bh] = bbox(s.g.poly); for (let i = 0; i < bw * bh / 260; i++) { g.fillStyle = R() < .5 ? 'rgba(255,255,255,.07)' : 'rgba(40,0,40,.06)'; g.beginPath(); g.arc(bx + R() * bw, by + R() * bh, 1 + R() * 2.4, 0, TAU); g.fill(); } },
  horn(g, s) { strokeAlong(s, 4, ([x, y], [nx, ny], t, w) => { g.strokeStyle = 'rgba(70,40,20,.22)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x + nx * w, y + ny * w); g.lineTo(x - nx * w, y - ny * w); g.stroke(); }); },
};
function furStroke(g, x, y, dx, dy, len, R) { const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l; len *= BOOST; g.strokeStyle = R() < .55 ? 'rgba(255,250,235,.13)' : 'rgba(25,5,30,.14)'; g.lineWidth = (1.6 + R() * 1.6) * BOOST; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + dx * len * .5 + dy * 2, y + dy * len * .5 - dx * 2, x + dx * len, y + dy * len); g.stroke(); }
function feath(g, x, y, tx, ty) { const a = Math.atan2(ty, tx); g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.moveTo(5, -5); g.quadraticCurveTo(-7, -5, -8, 0); g.quadraticCurveTo(-7, 5, 5, 5); g.strokeStyle = 'rgba(20,0,30,.2)'; g.stroke(); g.beginPath(); g.moveTo(3, -3); g.quadraticCurveTo(-5, -3, -6, 0); g.strokeStyle = 'rgba(255,255,240,.12)'; g.stroke(); g.restore(); }
function marks(g, s, D) {
  const m = D.mark, R = D.rnd2, col = D.pal.mark;
  if (m === 'stripes' || m === 'bands' || m === 'bars') { strokeAlong(s, m === 'bands' ? 9 : 7, ([x, y], [nx, ny], [tx, ty], w, u) => { if (R() < .25) return; const d = -downSide(s.g.N, 0), wob = (R() - .5) * 6; g.beginPath(); g.moveTo(x + nx * w * d * 1.1, y + ny * w * d * 1.1); g.quadraticCurveTo(x + nx * w * d * .3 - tx * (6 + wob), y + ny * w * d * .3 - ty * (6 + wob), x - nx * w * d * (m === 'bands' ? 1.1 : .1), y - ny * w * d * (m === 'bands' ? 1.1 : .1)); g.strokeStyle = col; g.lineWidth = m === 'bars' ? 3 : 5 + R() * 3; g.globalAlpha = .4 + (BOOST - 1) * .25; g.stroke(); g.globalAlpha = 1; }); }
  else if (m === 'patches') { const [bx, by, bw, bh] = bbox(s.g.poly); g.save(); g.filter = 'blur(2px)'; for (let i = 0; i < Math.max(1, bw * bh / 5000); i++) { g.fillStyle = col; g.globalAlpha = .6; g.beginPath(); g.ellipse(bx + R() * bw, by + R() * bh * .6, 10 + R() * 18, 8 + R() * 12, R() * 3, 0, TAU); g.fill(); } g.restore(); }
  else if (m === 'diamonds') strokeAlong(s, 9, ([x, y], [nx, ny], t, w) => { const d = -downSide(s.g.N, 0); g.save(); g.translate(x + nx * w * d * .35, y + ny * w * d * .35); g.rotate(Math.atan2(t[1], t[0])); g.fillStyle = col; g.globalAlpha = .6; g.beginPath(); g.moveTo(-8, 0); g.lineTo(0, -w * .35); g.lineTo(8, 0); g.lineTo(0, w * .35); g.closePath(); g.fill(); g.restore(); });
  else if (m === 'glowspots' || m === 'freckles') { const [bx, by, bw, bh] = bbox(s.g.poly); g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < bw * bh / (m === 'freckles' ? 900 : 1500); i++) { const x = bx + R() * bw, y = by + R() * bh * .7, r = 1.5 + R() * 3.5; const gr = g.createRadialGradient(x, y, 0, x, y, r * 2.2); gr.addColorStop(0, D.pal.glow); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.globalAlpha = m === 'freckles' ? .4 : .8; g.beginPath(); g.arc(x, y, r * 2.2, 0, TAU); g.fill(); } g.restore(); }
  else if (m === 'spots') { const [bx, by, bw, bh] = bbox(s.g.poly); g.fillStyle = col; g.globalAlpha = .7; for (let i = 0; i < Math.max(2, bw * bh / 2600); i++) { g.beginPath(); g.ellipse(bx + R() * bw, by + R() * bh * .65, 5 + R() * 9, 4 + R() * 7, R() * 3, 0, TAU); g.fill(); } g.globalAlpha = 1; }
  else if (m === 'socks') { /* handled by leg gradient */ }
  else if (m === 'hourglass') { if (!s.abdomen) return; const [cx, cy, rx, ry] = s.g.blob; g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = D.pal.glow; g.globalAlpha = .75; g.beginPath(); g.moveTo(cx - rx * .35, cy - ry * .55); g.lineTo(cx + rx * .1, cy - ry * .55); g.lineTo(cx - rx * .12, cy - ry * .2); g.lineTo(cx + rx * .1, cy + ry * .1); g.lineTo(cx - rx * .35, cy + ry * .1); g.lineTo(cx - rx * .13, cy - ry * .2); g.closePath(); g.fill(); g.restore(); }
}

// ------------------------------------------------------------------ design
function pickW(R, items) { let tot = items.reduce((a, [, w]) => a + w, 0), q = R() * tot; for (const [v, w] of items) { q -= w; if (q <= 0) return v; } return items[items.length - 1][0]; }
function design(mix, seed, opts = {}) {
  const R = mulberry(seed), W = mix.map((m) => [m.a, Math.pow(m.p, 1.6)]), donor = () => pickW(R, W), A = (k) => ANIMALS[k];
  const planDonor = pickW(R, mix.map((m) => [m.a, Math.pow(m.p, 2.2)]));
  const D = { mix, seed, rnd: R, notes: [] };
  D.plan = A(planDonor).plan;
  D.head = donor(); D.ears = donor(); D.eyes = donor(); D.mouth = donor(); D.tail = donor(); D.skin = donor(); D.backD = donor(); D.feet = donor(); D.markD = donor();
  // how far from nature this one strays: everyday critter, wild, or mythic
  D.tier = opts.tier || pickW(R, [['regular', 2.5], ['cute', 3], ['wild', 3.5], ['mythic', 2]]);
  const cute = D.tier === 'cute', reg = D.tier === 'regular' || cute, myth = D.tier === 'mythic'; D.cute = cute;
  D.mark = A(D.markD).mark; if (reg && D.mark === 'glowspots') D.mark = 'patches';
  D.tex = A(D.skin).skin;
  // colours
  const cd = A(donor());
  let h1, h2, s1, l1;
  if (cute && R() < .35) { h1 = R() * 360; s1 = 40 + R() * 25; l1 = 64 + R() * 12; h2 = h1 + 120 + R() * 120; }
  else if (reg) { h1 = cd.hue + (R() - .5) * 24; s1 = cd.sat * (.65 + R() * .35); l1 = cute ? 45 + R() * 25 : 30 + R() * 30; h2 = R() < .6 ? h1 + 15 + R() * 20 : A(donor()).hue; }
  else { h1 = cd.hue + (R() - .5) * (myth ? 220 : 120); h2 = R() < .5 ? h1 + 150 + R() * 60 : h1 + 40 + R() * 40; s1 = (myth ? 60 : 45) + R() * 30; l1 = R() < .3 ? 24 + R() * 10 : 46 + R() * 14; }
  D.pal = { base: hsl(h1, s1, l1), base2: hsl(h1 + 12, s1 - 5, l1 - 12), belly: hsl(h1 + 15, s1 - 20, Math.min(88, l1 + 30)), mark: hsl(h1 - 15, s1 + 5, Math.max(10, l1 - 24)),
    accent: reg ? hsl(h2, Math.min(70, s1 + 15), 50) : hsl(h2, 85, 58), accent2: reg ? hsl(h2 + 10, 60, 66) : hsl(h2 + 30, 90, 70), glow: hsl(h2, 100, 70), line: hsl(h1 + 10, 45, 9), bounce: reg ? hsl(h1 + 20, 60, 60, .45) : hsl(h2, 90, 62, .7),
    horn: hsl(h1 + 30, 25, 86), iris: reg ? hsl(pickW(R, [[35, 2], [95, 1], [200, 1.5], [25, 1]]), 75, 50) : hsl(h2 + (R() < .5 ? 0 : 180), 95, 60), sock: hsl(h1 - 10, s1, Math.max(8, l1 - 30)) };
  D.hue = h1;
  // body shape dials and pose
  const sp = reg ? .5 : 1;
  D.len = 1 + (R() - .5) * .4 * sp + (reg ? 0 : .05); D.fat = 1 + (R() - .45) * .4 * sp; D.legL = 1 + (R() - .4) * .45 * sp; D.neck = .8 + R() * .4 * sp; D.hs = 1 + (R() - .3) * .3;
  D.pose = pickW(R, [['stand', 3], ['crouch', 1.4], ['proud', 1.4]]);
  if (cute) { D.len *= .8; D.fat *= 1.18; D.legL *= .7; D.neck *= .55; D.hs *= 1.32;
    D.earKind = pickW(R, [['flop', 4], ['lop', 3], ['round', 1.2], [null, 1.6]]); D.goofyEars = R() < .3;
    D.mouthKind = ANIMALS[D.mouth].mouth === 'beak' ? null : pickW(R, [['blep', 3], ['smile', 2], ['buck', 2]]); D.goofyEyes = R() < .25; }
  D.blush = cute || (D.tier === 'regular' && R() < .25);
  // extras
  const ex = new Set(), pool = [['horns', 3], ['spikes', 3], ['wings', 2], ['mane', 2], ['tusks', 1.2], ['eyes+', 1.4], ['crystal', myth ? 2 : .8], ['frills', 1.4], ['tailspikes', 1.5], ['longneck', 1]];
  mix.forEach((m) => { if (A(m.a).wings) pool.push(['wings', m.p / 12]); if (m.a === 'spider') pool.push(['eyes+', m.p / 20]); if (m.a === 'crab' || m.a === 'centipede') pool.push(['spikes', m.p / 20]); if (m.a === 'axolotl') pool.push(['frills', m.p / 20]); });
  const want = cute ? 0 : reg ? (R() < .45 ? 1 : 0) : myth ? 3 + (R() < .5 ? 1 : 0) : 2;
  const regPool = [['mane', 1], ['longneck', .6], ['tusks', .5], ['eyes+', mix.some((m) => m.a === 'spider') ? 2 : .3]];
  while (ex.size < want) ex.add(pickW(R, reg ? regPool : pool));
  D.ex = ex;
  const wingy = mix.some((m) => A(m.a).wings && m.p >= 45);
  const wingDonor = mix.filter((m) => A(m.a).wings).sort((x, y) => y.p - x.p)[0];
  D.wings = ex.has('wings') ? (wingDonor && wingDonor.p >= 20 ? A(wingDonor.a).wings : mix.some((m) => (m.a === 'spider' || m.a === 'centipede') && m.p >= 20) ? 'fairy' : pickW(R, [['membrane', 2], ['fairy', 1], ['feather', 1]])) : (wingy ? A(wingDonor.a).wings : null);
  D.hornKind = pickW(R, [['ram', 2], ['sweep', 3], ['antler', 1.5], ['unicorn', .8], ['crystal', ex.has('crystal') ? 3 : .6]]);
  D.eyeCount = A(D.eyes).eye === 'many' ? (reg ? 4 : R() < .5 ? 8 : 6) : ex.has('eyes+') ? pickW(R, [[3, 2], [4, 2], [6, 1]]) : 2;
  if (ex.has('longneck')) D.neck = 1.5;
  D.claws = mix.some((m) => m.a === 'crab' && m.p >= 15);
  D.legs8 = D.plan !== 'arach' && mix.some((m) => m.a === 'spider' && m.p >= 30);
  const share = (f) => mix.reduce((a, m) => a + (A(m.a)[f] ? m.p : 0), 0);
  if (D.plan === 'quad' && share('low')) { D.legL *= 1 - .4 * share('low') / 100; D.len *= 1 + .12 * share('low') / 100; }
  D.shell = mix.some((m) => A(m.a).back === 'shell' && m.p >= 25) && (D.plan === 'quad' || D.plan === 'arach');
  D.legs6 = D.plan === 'arach' && A(planDonor).legs6; D.slim = D.plan === 'arach' && planDonor === 'butterfly';
  D.speedK = 1 - .45 * share('slow') / 100;
  if (D.shell && D.plan === 'quad') D.legL *= .82;
  D.open = cute ? .1 + R() * .15 : .45 + R() * .5;
  // outfit
  D.outfit = wearable(opts.outfit === undefined ? (R() < .55 ? rollOutfit(R, D) : null) : opts.outfit === true ? rollOutfit(R, D) : opts.outfit);
  if (D.outfit && D.outfit.skates) { D.skates = true; D.skateCol = D.outfit.c1 || '#1f8f8c'; }
  // traits list for UI
  const t = [];
  if (D.eyeCount > 2) t.push(D.eyeCount + ' eyes');
  if (D.wings) t.push({ feather: 'Feathered wings', membrane: wingDonor && wingDonor.a === 'bat' ? 'Bat wings' : 'Dragon wings', fairy: 'Fairy wings', butterfly: 'Butterfly wings' }[D.wings]);
  if (D.shell) t.push(D.plan === 'arach' ? 'Shiny shell' : 'Shell');
  if (ex.has('horns')) t.push({ ram: 'Curled horns', sweep: 'Swept horns', antler: 'Antlers', unicorn: 'One horn', crystal: 'Crystal horns' }[D.hornKind]);
  if (ex.has('spikes')) t.push('Spiky back'); if (ex.has('mane')) t.push('Wild mane'); if (ex.has('tusks')) t.push('Tusks'); if (ex.has('frills')) t.push('Frills'); if (ex.has('tailspikes')) t.push('Spiked tail'); if (ex.has('longneck')) t.push('Long neck'); if (D.claws) t.push('Pincers');
  D.traits = t;
  D.rnd2 = mulberry(seed ^ 0x9e3779b9);
  return D;
}
// outfits come in looks so the pieces go together
// The wardrobe: every piece of clothing, mix and match. A few pieces are a style of another one
// (a leather jacket is the punk cut of the jacket; a spiked collar is the punk collar; the cape always has ermine).
const WARDROBE = {
  hat: ['cowboy', 'capb', 'beanie', 'pom', 'crown', 'safari', 'goggles', 'wizard', 'mohawk', 'bow', 'flowers', 'bucket', 'headphones'],
  top: ['hoodie', 'tee', 'sweater', 'jacket', 'leather', 'vest', 'cape', 'armor', 'robe', 'tutu', 'aloha'],
  neck: ['bandana', 'scarf', 'chain', 'collar', 'spikes', 'bowtie'],
  face: ['glasses', 'shades', 'monocle'],
  feet: ['sneakers', 'boots', 'slippers', 'skates'],
};
const PIECE_STYLE = { leather: ['jacket', 'punk'], cape: ['cape', 'royal'], spikes: ['collar', 'punk'], armor: ['armor', 'royal'] };
function wearable(o) {
  if (!o) return o; o = Object.assign({}, o); const lk = {};
  ['top', 'neck'].forEach((k) => { const m = PIECE_STYLE[o[k]]; if (m) { o[k] = m[0]; lk[k] = m[1]; } else lk[k] = o.look === 'punk' && (o[k] === 'jacket' || o[k] === 'collar') ? 'punk' : o.look === 'royal' && (o[k] === 'cape' || o[k] === 'armor') ? 'royal' : ''; });
  if (o.feet === 'skates') { o.feet = null; o.skates = true; }
  o.lk = lk; return o;
}
const LOOKS = {
  // each look has a signature piece, and nothing sits over the eyes except actual eyewear
  street:    { top: [['hoodie', 3], ['tee', 1]], hat: [['capb', 3], ['beanie', 1]], neck: [['chain', 2], [null, 1]], face: [['shades', 1], [null, 2]], feet: [['sneakers', 4]], cols: [['#1f1f26', '#f2efe6', '#39ff14'], ['#ff6a00', '#1d1d22', '#f2efe6'], ['#7a3cc4', '#f2c14e', '#fbfbfb']] },
  cozy:      { top: [['sweater', 4]], hat: [['pom', 3], ['beanie', 1]], neck: [['scarf', 4]], face: [['glasses', 1], [null, 2]], feet: [['slippers', 3], ['boots', 1]], cols: [['#c65a2e', '#f2e6cf', '#7d9a5a'], ['#2f6f73', '#f0d9a8', '#c94f4f'], ['#e7a6b9', '#fff4e6', '#8b6fb8']] },
  royal:     { top: [['cape', 4], ['armor', 1]], hat: [['crown', 4]], neck: [['chain', 3], ['collar', 1]], face: [['monocle', 1], [null, 3]], feet: [['boots', 1], [null, 2]], cols: [['#7a1430', '#f2c14e', '#f6efe3'], ['#1d2f6b', '#e9c46a', '#fbfbfb'], ['#3e1f5c', '#f2c14e', '#fbfbfb']] },
  adventure: { top: [['vest', 4]], hat: [['safari', 3], ['goggles', 1]], neck: [['bandana', 2], [null, 1]], face: [[null, 1]], feet: [['boots', 3]], cols: [['#7c6a45', '#3d5a3a', '#b5763d'], ['#3d5a3a', '#e8d6a8', '#9a5b2e'], ['#c8b48a', '#6b3f2a', '#2f6f73']] },
  wizard:    { top: [['robe', 4]], hat: [['wizard', 4]], neck: [[null, 1], ['chain', 1]], face: [['glasses', 1], [null, 2]], feet: [[null, 1]], cols: [['#3b2a7a', '#f2c14e', '#8fd3ff'], ['#1f4d4a', '#f2efe6', '#ff9ad5'], ['#5a1f4f', '#8fd3ff', '#f2c14e']] },
  cowboy:    { top: [['jacket', 1], [null, 2]], hat: [['cowboy', 4]], neck: [['bandana', 4]], face: [[null, 1]], feet: [['boots', 4]], cols: [['#8a4b2a', '#d63a3a', '#e8d6a8'], ['#5a3b24', '#2f5fd6', '#f2e6cf']] },
  punk:      { top: [['jacket', 4]], hat: [['mohawk', 3], [null, 1]], neck: [['collar', 4]], face: [['shades', 2], [null, 1]], feet: [['boots', 3], ['sneakers', 1]], cols: [['#141418', '#ff2fd2', '#cfd3da'], ['#17171c', '#39ff14', '#e5e5e5'], ['#1a1a1f', '#ff6a00', '#e5e5e5']] },
  cute:      { top: [['tutu', 3], ['tee', 1]], hat: [['bow', 3], ['flowers', 2]], neck: [['bowtie', 2], [null, 2]], face: [[null, 3], ['glasses', 1]], feet: [['sneakers', 1], [null, 2]], cols: [['#ff9ad5', '#fff1a8', '#8fd3ff'], ['#9be7c4', '#ffd1e8', '#ffffff'], ['#c9a7ff', '#ffe0f0', '#fff1a8']] },
  chill:     { top: [['aloha', 3], ['tee', 1]], hat: [['bucket', 2], ['headphones', 2]], neck: [[null, 1]], face: [['shades', 2], [null, 1]], feet: [['sneakers', 2], ['slippers', 1]], cols: [['#2f9fd6', '#ffb347', '#ff5f8a'], ['#e85d8a', '#fff1a8', '#39c9a7'], ['#2a7a5a', '#ffe14d', '#ff7a4d']] },
};
function rollOutfit(R, D) {
  const look = pickW(R, Object.keys(LOOKS).map((k) => [k, 1])), L = LOOKS[look], o = { look };
  ['top', 'hat', 'neck', 'face', 'feet'].forEach((k) => { o[k] = pickW(R, L[k]); });
  const c = L.cols[Math.floor(R() * L.cols.length)]; o.c1 = c[0]; o.c2 = c[1]; o.c3 = c[2];
  // keep it from being a costume every time: drop a piece or two
  ['top', 'neck', 'face'].forEach((k) => { if (R() < .3) o[k] = null; });
  if (!o.top && !o.hat && !o.neck && !o.feet) o.hat = 'beanie';
  return o;
}

// ------------------------------------------------------------------ parts
function leg(D, pts, w0, w1, opt = {}) { // pts: joint chain; returns shapes [leg, foot, claws]
  const sock = D.mark === 'socks' || opt.sock;
  const th = opt.thigh ?? 1, g1 = tube(pts, (u) => w1 + (w0 - w1) * Math.pow(1 - u, 1.25) + w0 * .38 * th * Math.exp(-(((u - .16) / .16) ** 2)) + w1 * .35 * Math.exp(-(((u - .62) / .07) ** 2)), { fluff: D.tex === 'fur' ? { amp: opt.thin ? 3 : 5, every: opt.thin ? 5 : 6, side: opt.thin ? 0 : -1 } : null, rnd: D.rnd2 });
  const fill = sock ? { along: [D.pal.base, D.pal.base, D.pal.sock] } : opt.fill || { along: [D.pal.base, D.pal.base2] };
  const out = [{ g: g1, fill, tex: opt.thin ? 'plate' : D.tex === 'feather' ? 'scale' : D.tex, dim: opt.dim }];
  const end = pts[pts.length - 1];
  if (!opt.noFoot) {
    const f = blob(end[0] + w1 * .7, end[1] - w1 * .55, w1 * 1.7, w1 * .95, 0); out.push({ g: f, fill: sock ? D.pal.sock : D.pal.base2, tex: D.tex === 'feather' ? 'scale' : D.tex, dim: opt.dim });
  }
  return out;
}
function clawSet(D, x, y, s, n = 3, dim = 0) { const out = []; for (let i = 0; i < n; i++) { const cx = x + s * (.6 + i * .55), cy = y - s * .15; const c = tube([[cx - s * .2, cy - s * .35], [cx + s * .35, cy - s * .1], [cx + s * .55, cy + s * .3]], (u) => lerp(s * .28, .6, u), { step: 1.5 }); out.push({ g: c, fill: { along: [D.pal.horn, hsl(D.hue + 30, 20, 55)] }, shine: .5, dim, lw: 2.5 }); } return out; }
function spikeRow(D, s, from, to, h, opt = {}) { // spikes along the top edge of a tube shape s
  const out = [], { sp, N, W } = s.g, n = sp.length, step = Math.max(4, Math.round((to - from) * n / (opt.count || 7)));
  for (let i = Math.round(from * n); i < Math.min(n - 1, to * n); i += step) { const up = -downSide(N, i), [nx, ny] = N[i], [x, y] = sp[i], w = W[i], ux = nx * up, uy = ny * up, [tx, ty] = s.g.T[i];
    const hh = h * (opt.taper ? .5 + .5 * Math.sin(Math.PI * (i / n - from) / (to - from)) : 1);
    const base = [x + ux * w * .7, y + uy * w * .7], tip = [base[0] + ux * hh - tx * hh * .7, base[1] + uy * hh - ty * hh * .7];
    const g1 = tube([base, [base[0] + ux * hh * .55 - tx * hh * .2, base[1] + uy * hh * .55 - ty * hh * .2], tip], (u) => lerp(hh * .32, .8, Math.pow(u, .8)), { step: 2 });
    out.push({ g: g1, fill: opt.crystal ? { along: [D.pal.accent, D.pal.accent2, '#ffffff'] } : { along: [D.pal.base2, D.pal.accent, D.pal.accent2] }, shine: .45, lw: 3.5 }); }
  return out;
}
function wingShapes(D, sx, sy, dir, dim) { // dir 1 = near, scale by D
  const out = [], kind = D.wings, s = D.plan === 'biped' ? 1.05 : .9;
  if (kind === 'feather') {
    const arm = [[sx, sy], [sx - 55 * s, sy - 55 * s], [sx - 30 * s, sy - 115 * s]], wr = arm[2];
    for (let i = 0; i < 9; i++) { const u = i / 8, bx = lerp(wr[0], sx - 40 * s, u * .9), by = lerp(wr[1], sy - 20, u * .9), a = -2.0 - u * 1.05, L = (135 - u * 65) * s;
      const f = tube([[bx, by], [bx + Math.cos(a) * L * .5 - 6, by + Math.sin(a) * L * .5], [bx + Math.cos(a) * L, by + Math.sin(a) * L]], (v) => (14 - u * 3) * s * Math.sin(Math.PI * clamp(v * .92 + .08)) + 1.5, { step: 3 });
      out.unshift({ g: f, fill: { along: [D.pal.base2, D.pal.accent, D.pal.accent2] }, tex: 'feather', dim, lw: 3 }); }
    out.push({ g: tube(arm, (u) => lerp(16, 8, u) * s, {}), fill: D.pal.base2, tex: 'feather', dim });
  } else if (kind === 'membrane') {
    const el = [sx - 30 * s, sy - 90 * s], wr = [sx + 10 * s, sy - 160 * s], tips = [[sx - 150 * s, sy - 150 * s], [sx - 170 * s, sy - 70 * s], [sx - 130 * s, sy - 10 * s]];
    const mem = [wr]; tips.forEach((t, i) => { mem.push(t); const nxt = tips[i + 1] || [sx - 30, sy]; mem.push([lerp(t[0], nxt[0], .5) + 18 * s, lerp(t[1], nxt[1], .5) + 10 * s]); }); mem.push([sx - 20, sy], el);
    out.push({ g: { poly: smooth(mem.concat([wr]), 4), sp: [wr, tips[1]], N: [[0, -1], [0, -1]], T: [[1, 0], [1, 0]], W: [10, 10] }, fill: { along: [D.pal.accent, D.pal.base2] }, dim, shine: .2 });
    out.push({ g: tube([[sx, sy], el, wr], (u) => lerp(12, 7, u) * s, {}), fill: D.pal.base2, dim });
    tips.forEach((t) => out.push({ g: tube([wr, [lerp(wr[0], t[0], .5), lerp(wr[1], t[1], .5) - 8], t], (u) => lerp(6, 1.5, u) * s, {}), fill: D.pal.base2, dim, lw: 3 }));
  } else if (kind === 'fairy') {
    [[-2.25, 170, 34], [-2.75, 130, 26]].forEach(([a, L, w]) => { const tip = [sx + Math.cos(a) * L * s, sy + Math.sin(a) * L * s];
      out.push({ g: tube([[sx, sy], [lerp(sx, tip[0], .5), lerp(sy, tip[1], .5) - 10], tip], (u) => w * s * Math.sin(Math.PI * clamp(u * .9 + .1)) + 1, {}), fill: { along: [hsl(D.hue + 180, 90, 75, .55), hsl(D.hue + 260, 90, 75, .55), hsl(D.hue + 320, 90, 80, .6)] }, dim, shine: .5, line: hsl(D.hue + 200, 60, 25, .8), lw: 2.5, wingVeins: 1 }); });
  } else if (kind === 'butterfly') {
    const P = D.pal; [[-1.62, 215, 86, 0], [-2.45, 165, 70, 1]].forEach(([a, L, w, hind]) => { const tip = [sx + Math.cos(a) * L * s, sy + Math.sin(a) * L * s];
      out.unshift({ g: tube([[sx, sy], [lerp(sx, tip[0], .55) + (hind ? -6 : 8) * s, lerp(sy, tip[1], .55)], tip], (u) => w * s * Math.pow(Math.sin(Math.PI * clamp(u * .82 + .1)), .6) + 2, {}), fill: { along: hind ? [P.accent, P.accent2] : [P.accent2, P.accent, P.mark] }, dim, shine: .45, lw: 3,
        post: (g) => { const c = [lerp(sx, tip[0], .66), lerp(sy, tip[1], .66)], r = w * s * (hind ? .32 : .38); g.save(); g.globalAlpha = dim ? .55 : 1; g.fillStyle = P.line; g.beginPath(); g.arc(c[0], c[1], r, 0, TAU); g.fill(); g.fillStyle = P.glow; g.beginPath(); g.arc(c[0], c[1], r * .66, 0, TAU); g.fill(); g.fillStyle = P.line; g.beginPath(); g.arc(c[0] + r * .1, c[1] - r * .05, r * .32, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.arc(c[0] - r * .1, c[1] - r * .2, r * .14, 0, TAU); g.fill(); g.restore(); } }); });
  }
  return out;
}
// a domed shell: hex plates on a turtle, a shiny split case on a beetle
function shellShape(D, cx, cy, rx, ry, rot, beetle) {
  const P = D.pal, g0 = blob(cx, cy, rx, ry, rot, { n: 64 });
  if (beetle) { const top = g0.poly.filter(([, y]) => y <= cy + ry * .15); return { g: g0, fill: { along: [P.accent, P.base, P.accent2] }, shine: .7, rim: .5, post: (g) => { g.save(); g.strokeStyle = P.line; g.lineWidth = 3 * BOOST; g.beginPath(); g.moveTo(cx + rx * .95, cy - ry * .1); g.quadraticCurveTo(cx, cy - ry * 1.05, cx - rx * .95, cy - ry * .05); g.stroke(); g.restore(); } }; }
  return { g: { ...g0, poly: g0.poly.filter(([, y]) => y <= cy + ry * .45) }, fill: { along: [P.base2, P.accent, P.base2] }, shine: .4, tex: 'hexes' };
}
TEX.hexes = (g, s, D) => { const [bx, by, bw, bh] = bbox(s.g.poly), r = 17; g.strokeStyle = D.pal.line; g.globalAlpha = .55; g.lineWidth = 2.6 * BOOST;
  for (let row = 0, y = by; y < by + bh + r; y += r * 1.5, row++) for (let x = bx + (row % 2) * r * .87; x < bx + bw + r; x += r * 1.74) { g.beginPath(); for (let i = 0; i < 6; i++) { const a = Math.PI / 6 + i * Math.PI / 3; g[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * r * .86, y + Math.sin(a) * r * .86); } g.closePath(); g.stroke(); g.fillStyle = 'rgba(255,240,200,.12)'; g.fill(); }
  g.globalAlpha = 1; };

// ------------------------------------------------------------------ the head
// Built facing +x at (hx, hy) with size hs. Returns {back:[], main:[], after:fn}
function headParts(D, hx, hy, hs, ang = 0) {
  const A = ANIMALS, H = A[D.head], E = A[D.ears], M = A[D.mouth], P = D.pal, R = D.rnd2;
  // yaw-aware: forward/back (x) foreshortens as the head turns towards you, and left/right (z) spreads out
  const Y = D._ywH || D._yw || { c: 1, s: 0 }; let zc = 0;
  const rot = (x, y, z = zc) => { const xx = x * Y.c - z * Y.s * hs; return [hx + xx * Math.cos(ang) - y * Math.sin(ang), hy + xx * Math.sin(ang) + y * Math.cos(ang)]; };
  const back = [], main = [], front = [];
  const muz = A[D.head].muzzle * (D.cute ? .58 : 1), beak = M.mouth === 'beak', narrow = D.head === 'fox' ? .8 : D.head === 'snake' ? .75 : 1;
  const fluffHead = D.tex === 'fur' ? { amp: .14, every: 3, arc: [Math.PI * .55, Math.PI * 1.25] } : null;
  // cranium
  main.push({ g: blob(...rot(0, 0), hs, hs * .9, ang, { fluff: fluffHead, rnd: R }), fill: P.base, tex: D.tex === 'plate' ? 'plate' : D.tex === 'feather' ? 'feather' : D.tex, head: 1 });
  // mane / ruff
  if (D.ex.has('mane') || A[D.backD].back === 'mane') back.push({ g: blob(...rot(-hs * .35, hs * .25), hs * 1.25, hs * 1.15, ang, { fluff: { amp: .3, every: 2 }, rnd: R }), fill: D.ex.has('mane') ? D.pal.accent : P.base2, tex: 'fur' });
  // frog-style eye bumps on top of the head
  if (A[D.eyes].eye === 'bulge' && !D.cute) { back.push({ g: blob(...rot(hs * .42, -hs * .7), hs * .36, hs * .34, ang), fill: P.base2, tex: D.tex, dim: .25 }); main.push({ g: blob(...rot(-hs * .02, -hs * .62), hs * .44, hs * .4, ang), fill: P.base, tex: D.tex }); }
  // ears
  const est = ST(D), earSwing = (k, far) => (est.mode === 'walk' ? Math.sin(est.t * 9 + (far ? .9 : 0)) * .16 : est.mode === 'air' ? -.3 : est.mode === 'sleep' ? .15 : Math.sin(est.t * 1.7 + (far ? 1 : 0)) * .05) * (['flop', 'lop', 'long'].includes(k) ? 1.5 : .45);
  const ear = (x, y, far) => { const into0 = far ? back : main, n0 = into0.length; earInner(x, y, far); const ek = D.earKind || E.ears, floppy = ['flop', 'lop', 'long', 'gills', 'tuft', 'antenna'].includes(ek) ? 1.6 : ['frill', 'crest'].includes(ek) ? .9 : .55, [jx, jy] = jolt(D);
    rotShapes(into0.slice(n0), ...rot(x, y), spr(D, 'ear' + far, earSwing(ek, far) + (D._perk || 0) * -.25 - spinF(D) * (floppy > 1 ? .7 : .25), far ? 70 : 85, far ? 6 : 6.5, (-jx * .006 + jy * .004) * floppy)); };
  const earInner = (x, y, far) => {
    const dim = far ? .25 : 0, k0 = D.earKind || E.ears, k = far && D.goofyEars ? (k0 === 'flop' || k0 === 'lop' ? 'point' : 'flop') : k0, b = rot(x, y); const into = far ? back : main;
    if (k === 'tall' || k === 'point') { const L = hs * (k === 'tall' ? 1.25 : .95); const t = rot(x - hs * .25, y - L); into.push({ g: tube([b, rot(x - hs * .05, y - L * .55), t], (u) => lerp(hs * .42, 2, Math.pow(u, 1.2)), { fluff: { amp: 3, every: 6, side: 1 }, rnd: R }), fill: { along: [P.base, P.base, P.sock] }, tex: 'fur', dim, inner: P.accent }); }
    else if (k === 'long') { const L = hs * 1.9; into.push({ g: tube([b, rot(x - hs * .25, y - L * .5), rot(x - hs * .7, y - L)], (u) => hs * .3 * Math.sin(Math.PI * clamp(u * .85 + .15)) + 2, {}), fill: { along: [P.base, P.base, P.accent] }, tex: 'fur', dim }); }
    else if (k === 'flop') { const c = D.cute ? 1.3 : 1; into.push({ g: tube([b, rot(x - hs * .5 * c, y + hs * .05), rot(x - hs * .62 * c, y + hs * .9 * c)], (u) => hs * .34 * c * Math.sin(Math.PI * clamp(u * .8 + .2)) + 3, { fluff: D.tex === 'fur' ? { amp: 3, every: 6, side: -1 } : null, rnd: R }), fill: { along: [D.cute ? P.mark : P.base2, P.base2, P.sock] }, tex: 'fur', dim }); }
    else if (k === 'lop') into.push({ g: tube([b, rot(x - hs * .38, y - hs * .08), rot(x - hs * .5, y + hs * .6), rot(x - hs * .32, y + hs * 1.25)], (u) => hs * .36 * Math.sin(Math.PI * clamp(u * .7 + .12)) + 3, {}), fill: { along: [P.mark, P.base2, P.sock] }, tex: D.tex === 'fur' ? 'fur' : 'skin', dim });
    else if (k === 'round') into.push({ g: blob(...b, hs * .34, hs * .32, 0), fill: P.base2, tex: 'fur', dim });
    else if (k === 'tuft') into.push({ g: tube([b, rot(x - hs * .2, y - hs * .6), rot(x - hs * .5, y - hs * 1.05)], (u) => lerp(hs * .3, 1, u), { fluff: { amp: 6, every: 3 }, rnd: R }), fill: P.base2, tex: 'feather', dim });
    else if (k === 'small') into.push({ g: blob(...b, hs * .18, hs * .26, 0), fill: P.base, tex: 'skin', dim });
    else if (k === 'gills') for (let j = 0; j < 3; j++) { const a = -2.4 + j * .55 + (far ? .2 : 0), L = hs * (1.05 - Math.abs(j - 1) * .15); const t = rot(x + Math.cos(a) * L, y + Math.sin(a) * L);
      into.push({ g: tube([b, rot(x + Math.cos(a) * L * .5, y + Math.sin(a) * L * .5 - 4), t], (u) => lerp(hs * .1, hs * .05, u), { fluff: { amp: hs * .14, every: 3 }, rnd: R }), fill: { along: [P.base, P.accent, P.accent2] }, dim, shine: .4, glow: 1 }); }
    else if (k === 'frill') { const pts = [b]; for (let j = 0; j <= 6; j++) { const a = -2.6 + j * .45, r = hs * (1.1 + (j % 2) * .25); pts.push(rot(x + Math.cos(a) * r - hs * .2, y + Math.sin(a) * r * .9 + hs * .2)); } pts.push(rot(x - hs * .2, y + hs * .5));
      into.push({ g: { poly: smooth(pts.concat([b]), 4), sp: [b, pts[3]], N: [[0, -1], [0, -1]], T: [[1, 0], [1, 0]], W: [10, 10] }, fill: { along: [P.accent, P.accent2] }, dim, shine: .35 }); }
    else if (k === 'crest') for (let j = 0; j < 4; j++) { const a = -2.0 - j * .28, L = hs * (1.1 - j * .15); into.push({ g: tube([b, rot(x + Math.cos(a) * L * .6, y + Math.sin(a) * L * .6 - 6), rot(x + Math.cos(a) * L, y + Math.sin(a) * L)], (u) => hs * .13 * Math.sin(Math.PI * clamp(u * .8 + .2)) + 1.5, {}), fill: { along: [P.base, P.accent, P.accent2] }, tex: 'feather', dim }); }
    else if (k === 'antenna') { const t = rot(x - hs * .3, y - hs * 2.0); into.push({ g: tube([b, rot(x + hs * .5, y - hs * 1.1), t], (u) => lerp(4, 1.6, u), {}), fill: P.base2, dim, lw: 3 }); into.push({ g: blob(...t, 6, 6), fill: P.glow, dim, glow: 1, shine: .6 }); }
    else if (k === 'stalk') { const t = rot(x + hs * .1, y - hs * .9); into.push({ g: tube([b, t], () => hs * .09, {}), fill: P.base2, dim }); D._stalkEyes = (D._stalkEyes || []).concat([[...t, far]]); }
  };
  if ((D.earKind || E.ears) !== 'none') { zc = -.62; ear(hs * .2, -hs * .72, true); zc = .62; ear(-hs * .3, -hs * .65, false); zc = 0; }
  // horns
  if (D.ex.has('horns')) { const hk = D.hornKind, mk = (x, y, far) => { const b = rot(x, y), dim = far ? .25 : 0, into = far ? back : main;
      const fill = hk === 'crystal' ? { along: [P.accent, P.accent2, '#ffffff'] } : { along: [P.horn, hsl(D.hue + 30, 25, 62)] };
      if (hk === 'ram') { const pts = []; for (let j = 0; j <= 12; j++) { const a = -1.4 - j * .42, r = hs * (.75 - j * .045); pts.push(rot(x - hs * .55 + Math.cos(a) * r * -1, y + hs * .05 + Math.sin(a) * r)); } into.push({ g: tube([b].concat(pts.slice(2)), (u) => lerp(hs * .26, 3, u), {}), fill, tex: 'horn', dim, shine: .45 }); }
      else if (hk === 'sweep') into.push({ g: tube([b, rot(x - hs * .4, y - hs * .7), rot(x - hs * 1.3, y - hs * .95)], (u) => lerp(hs * .2, 1.2, Math.pow(u, .9)), {}), fill, tex: 'horn', dim, shine: .45 });
      else if (hk === 'antler') { const tr = [b, rot(x - hs * .2, y - hs * .8), rot(x - hs * .7, y - hs * 1.4)]; into.push({ g: tube(tr, (u) => lerp(hs * .11, 3, u), {}), fill, dim, shine: .4 }); [[.45, .6, -.9], [.8, -.3, -.6]].forEach(([u, dx, dy]) => { const p = rot(lerp(x, x - hs * .5, u), lerp(y, y - hs * 1.2, u)); into.push({ g: tube([p, [p[0] + dx * hs * .5, p[1] + dy * hs * .5]], (v) => lerp(hs * .07, 2, v), {}), fill, dim, shine: .4 }); }); }
      else if (hk === 'unicorn') { if (far) return; main.push({ g: tube([rot(hs * .35, -hs * .8), rot(hs * .55, -hs * 1.4), rot(hs * .8, -hs * 2.0)], (u) => lerp(hs * .16, 1, u), {}), fill: { along: [P.horn, P.accent2] }, tex: 'horn', shine: .5 }); }
      else if (hk === 'crystal') into.push({ g: tube([b, rot(x - hs * .15, y - hs * .6), rot(x - hs * .45, y - hs * 1.3)], (u) => lerp(hs * .22, 1, u), {}), fill, dim, shine: .7, glow: 1 }); };
    mk(hs * .35, -hs * .62, true); mk(-hs * .1, -hs * .7, false); }
  // muzzle + jaw + mouth (everything from here on is 'face', which fades out when the head turns away)
  const faceM = main.length, faceB = back.length;
  const mlen = hs * Math.max(.25, muz) * 1.15, open = (D._mouth != null ? Math.max(D.open, D._mouth) : D.open) * hs * .32, mx = hs * .45, my = hs * .2;
  let snoutTip = rot(mx + mlen, my);
  if (beak) {
    const top = [rot(hs * .55, -hs * .15), rot(hs * 1.35, hs * .05), rot(hs * 1.5, hs * .35), rot(hs * 1.3, hs * .3), rot(hs * .7, hs * .3)];
    main.push({ g: { poly: smooth(top.concat([top[0]]), 5), sp: [top[0], top[2]], N: [[0, -1], [0, -1]], T: [[1, 0], [1, 0]], W: [10, 10] }, fill: { along: [hsl(D.hue + 35, 70, 60), hsl(D.hue + 25, 70, 35)] }, shine: .55 });
    const low = [rot(hs * .65, hs * .38), rot(hs * 1.15, hs * .38 + open * .6), rot(hs * .7, hs * .62)]; back.push({ g: { poly: smooth(low.concat([low[0]]), 5), sp: [low[0], low[1]], N: [[0, -1], [0, -1]], T: [[1, 0], [1, 0]], W: [6, 6] }, fill: hsl(D.hue + 25, 60, 35) });
    snoutTip = rot(hs * 1.45, hs * .3);
    if (D.head === 'owl' || A[D.head].ears === 'tuft') main.push({ g: blob(...rot(hs * .25, -hs * .05), hs * .82, hs * .78, ang), fill: P.belly, tex: 'feather', shine: .35 });
  } else if (muz > .3) {
    const mw0 = hs * .55 * narrow, mw1 = hs * .32 * narrow;
    // mouth cavity, lower jaw, then the muzzle on top
    const cav = [rot(mx - hs * .05, my + hs * .05), rot(mx + mlen * .95, my + mw1 * .6), rot(mx + mlen * .85, my + mw1 * .7 + open), rot(mx, my + hs * .45)];
    main.push({ g: { poly: smooth(cav.concat([cav[0]]), 5), sp: [cav[0], cav[1]], N: [[0, -1], [0, -1]], T: [[1, 0], [1, 0]], W: [6, 6] }, fill: '#3a0b1e', noTex: 1, shine: 0, rim: 0 });
    main.push({ g: tube([rot(mx - hs * .1, my + hs * .35), rot(mx + mlen * .5, my + hs * .3 + open * .8), rot(mx + mlen * .8, my + mw1 * .6 + open + hs * .05)], (u) => lerp(hs * .3, hs * .15, u), {}), fill: P.base2, tex: D.tex === 'plate' ? 'plate' : 'skin', jaw: 1 });
    main.push({ g: tube([rot(mx - hs * .25, my - hs * .12), rot(mx + mlen * .45, my - hs * .02), rot(mx + mlen, my + hs * .04)], (u) => lerp(mw0, mw1, u), {}), fill: { along: [P.base, P.belly] }, tex: D.tex === 'plate' ? 'plate' : D.tex === 'fur' ? 'fur' : 'skin' });
    snoutTip = rot(mx + mlen + mw1 * .6, my);
  } else {
    // short-faced: a soft snout bump with a mouth line under it
    main.push({ g: blob(...rot(hs * .72, hs * .3), hs * .42, hs * .3, ang), fill: P.belly, tex: D.tex === 'plate' ? 'plate' : 'skin', shine: .35 });
    snoutTip = rot(hs * 1.1, hs * .22);
  }
  // cheek fluff
  if (D.tex === 'fur' && !beak) main.push({ g: blob(...rot(-hs * .05, hs * .5), hs * .6, hs * .38, ang, { fluff: { amp: .35, every: 3, arc: [Math.PI * .2, Math.PI * 1.1] }, rnd: R }), fill: P.belly, tex: 'fur', shine: .2 });

  main.slice(faceM).forEach((q) => { q.face = 1; }); back.slice(faceB).forEach((q) => { q.face = 1; });
  const after = (g) => {
    const lw = 2.4; g.lineJoin = 'round';
    // teeth
    if (!beak) {
      const tooth = (b, L, w, dir, far) => { const [x, y] = b; g.beginPath(); g.moveTo(x - w, y); g.quadraticCurveTo(x - w * .3, y + dir * L * .7, x + w * .3, y + dir * L); g.quadraticCurveTo(x + w * .4, y + dir * L * .4, x + w, y); g.closePath(); g.fillStyle = far ? '#d9cdb8' : '#fbf5e6'; g.fill(); g.strokeStyle = P.line; g.lineWidth = lw * .8; g.stroke(); };
      const mk = D.mouthKind || M.mouth;
      if (muz > .3) {
        const under = (u) => rot(mx + mlen * u, my + hs * .32 * narrow * lerp(1.6, 1, u) * .6 + 2);
        if (mk === 'buck') { tooth(rot(mx + mlen * .97, my + hs * .2), hs * .3, hs * .1, 1); tooth(rot(mx + mlen * .86, my + hs * .21), hs * .28, hs * .09, 1, 1); }
        else if (mk === 'blep' || mk === 'smile') { if (mk === 'blep') tongue(g, rot(mx + mlen * .8, my + hs * .3), hs * .2, hs * .3, P); }
        else { for (let u = .25; u < .82; u += .14) tooth(under(u), hs * .1, hs * .05, 1); tooth(under(.86), hs * (mk === 'fangs' ? .42 : .34), hs * .08, 1);
          if (D.ex.has('tusks') || mk === 'canine') tooth(rot(mx + mlen * .7, my + hs * .3 + open + hs * .05), hs * (D.ex.has('tusks') ? .5 : .22), hs * (D.ex.has('tusks') ? .1 : .06), -1); }
      } else {
        const m0 = rot(hs * (D.cute ? .6 : .48), hs * .52), m1 = rot(hs * (D.cute ? .95 : 1.0), hs * .48);
        g.beginPath(); g.moveTo(...m0); g.quadraticCurveTo(lerp(m0[0], m1[0], .5), m0[1] + hs * .22 + open * .5, ...m1); g.quadraticCurveTo(lerp(m0[0], m1[0], .5), m0[1] + hs * .02, ...m0); g.fillStyle = '#3a0b1e'; g.fill(); g.strokeStyle = P.line; g.lineWidth = lw; g.stroke();
        if (mk === 'buck') tooth(rot(hs * .8, hs * .49), hs * .2, hs * .09, 1);
        else if (mk === 'blep') tongue(g, rot(hs * .82, hs * .55), hs * .14, hs * .2, P);
        else if (mk === 'smile') {}
        else { tooth(rot(hs * .58, hs * .53), hs * (mk === 'fangs' ? .3 : .2), hs * .06, 1); tooth(rot(hs * .92, hs * .5), hs * (mk === 'fangs' ? .3 : .2), hs * .06, 1); }
        if (D.ex.has('tusks')) { tooth(rot(hs * .6, hs * .66), hs * .45, hs * .1, -1); }
      }
      // chelicerae / mandibles / forcipules: curved pincers at the mouth
      if (['chelicera', 'mandible', 'forcipule'].includes(mk)) { const base = rot(hs * .7, hs * .62); [[0, 1], [hs * .25, .8]].forEach(([dx, sc]) => { const b = [base[0] + dx, base[1]], pts = [b, [b[0] + hs * .3 * sc, b[1] + hs * .25 * sc], [b[0] + hs * .05, b[1] + hs * .55 * sc]]; const s = { g: tube(pts, (u) => lerp(hs * .11 * sc, 1, u), {}), fill: { along: [P.base2, P.accent] }, shine: .5 }; paintLayer(g, [s], D, 2.5); }); }
    }
    // nose
    if (!beak && muz > .3) { const [x, y] = snoutTip; g.beginPath(); g.ellipse(x - hs * .06, y - hs * .14, hs * .13, hs * .09, ang, 0, TAU); g.fillStyle = hsl(D.hue, 30, 12); g.fill(); g.beginPath(); g.ellipse(x - hs * .1, y - hs * .18, hs * .04, hs * .025, ang, 0, TAU); g.fillStyle = 'rgba(255,255,255,.7)'; g.fill(); }
    // eyes
    const eyes = [], ek = D.cute ? 'cute' : A[D.eyes].eye, big = ek === 'big' ? 1.25 : ek === 'bulge' ? 1.05 : ek === 'bead' ? .8 : ek === 'cute' ? 1.05 : 1, er = hs * .33 * big * Math.pow(BOOST, .35);
    if (D._stalkEyes) D._stalkEyes.forEach(([x, y, far]) => eyes.push([x, y, er * (far ? .7 : .85), far ? .7 : 1, 0]));
    else if (A[D.eyes].eye === 'bulge' && !D.cute) { eyes.push([...rot(hs * .42, -hs * .78, -.5), er * lerp(.82, 1, Y.s), lerp(.62, 1, Y.s), 1]); eyes.push([...rot(-hs * .02, -hs * .7, .5), er * 1.08, 1, 0]); }
    else { const gf = D.goofyEyes ? [.78, 1.12] : [1, 1];
      // the far eye swings round the curve of the head (kept on the face, never sliding off its edge) and opens up as the face comes round to you
      let fx = hs * (.66 * Y.c + .44 * Y.s); fx = fx / Math.max(1, Math.abs(fx) / (hs * .64)); const fsx = .62 + .38 * Y.s * Y.s;
      const fp = [hx + fx * Math.cos(ang) + hs * .2 * Math.sin(ang), hy + fx * Math.sin(ang) - hs * .2 * Math.cos(ang)];
      eyes.push([...fp, er * lerp(.7, 1, Y.s) * gf[0], fsx, 1]); eyes.push([...rot(hs * .2, -hs * .12, .44), er * gf[1], 1, 0]); }
    if (D.eyeCount > 2) { const extra = D.eyeCount - 2; for (let i = 0; i < extra; i++) { const u = extra === 1 ? .5 : i / (extra - 1); eyes.push([...rot(lerp(-hs * .15, hs * .6, u), -hs * (.5 + Math.sin(u * Math.PI) * .12) - (i % 2) * hs * .1), er * (.42 + (i % 2) * .08), .9, 0]); } }
    eyes.forEach(([x, y, r, sx, far, al]) => { if (al === 0) return; if (al != null && al < 1) { g.save(); g.globalAlpha *= al; } paintEye(g, D, x, y, r, sx, far, ek, ang); if (al != null && al < 1) g.restore(); }); D._eyes = eyes;
    if (D.blush) { g.save(); g.filter = 'blur(3px)'; g.fillStyle = 'rgba(255,110,150,.5)'; g.beginPath(); g.ellipse(...rot(hs * .22, hs * .3), hs * .2, hs * .1, ang, 0, TAU); g.fill(); g.restore(); }
    if (D._tongue > 0) { const [x0, y0] = snoutTip, L2 = hs * .7 * D._tongue, c = Math.cos(ang), sn = Math.sin(ang), ex = x0 + c * L2, ey = y0 + sn * L2 + hs * .05;
      g.strokeStyle = '#e8336b'; g.lineWidth = Math.max(2, hs * .06); g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, y0 + hs * .05); g.lineTo(ex, ey); g.lineTo(ex + c * hs * .18 - sn * hs * .1, ey + sn * hs * .18 - c * hs * -.1); g.moveTo(ex, ey); g.lineTo(ex + c * hs * .18 + sn * hs * .1, ey + sn * hs * .18 + c * hs * -.1); g.stroke(); }
    // whiskers
    if (['cat', 'fox', 'dog'].includes(D.head) && !beak) { g.strokeStyle = 'rgba(255,250,240,.55)'; g.lineWidth = 1.3;
      // whiskers fan out to both sides of the face as it turns towards you
      (Y.s > .05 ? [1, -1] : [1]).forEach((sd) => { const m = (.5 * Y.c - sd * .85 * Y.s) / .5; for (let i = 0; i < 3; i++) { const b = rot(mx + mlen * .55, my + hs * .05 + i * 5, sd * .25); g.beginPath(); g.moveTo(...b); g.quadraticCurveTo(b[0] + hs * .5 * m, b[1] - 6 + i * 6, b[0] + hs * .95 * m, b[1] - 2 + i * 10); g.stroke(); } }); }
  };
  return { back, main, after };
}
function tongue(g, [x, y], w, L, P) { g.beginPath(); g.moveTo(x - w * .55, y); g.quadraticCurveTo(x - w * .7, y + L * 1.05, x, y + L); g.quadraticCurveTo(x + w * .7, y + L * 1.05, x + w * .55, y); g.closePath(); g.fillStyle = '#ff7a9c'; g.fill(); g.strokeStyle = P.line; g.lineWidth = 2.2; g.stroke(); g.strokeStyle = 'rgba(160,30,70,.6)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x, y + 2); g.lineTo(x, y + L * .6); g.stroke(); g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.ellipse(x - w * .25, y + L * .45, w * .12, L * .16, 0, 0, TAU); g.fill(); }
function cuteEye(g, D, r) {
  const P = D.pal; g.beginPath(); g.ellipse(0, 0, r * .9, r, 0, 0, TAU); g.fillStyle = P.line; g.lineWidth = r * .26; g.strokeStyle = P.line; g.stroke(); g.fill();
  const ir = g.createRadialGradient(0, r * .35, r * .05, 0, 0, r); ir.addColorStop(0, P.iris); ir.addColorStop(.7, hsl(D.hue + 200, 60, 22)); ir.addColorStop(1, '#0b0414');
  g.fillStyle = ir; g.beginPath(); g.ellipse(0, r * .05, r * .8, r * .9, 0, 0, TAU); g.fill();
  g.fillStyle = '#07020c'; g.beginPath(); g.ellipse((D._look || 0) * r * .22, r * .08, r * .5, r * .58, 0, 0, TAU); g.fill();
  g.fillStyle = '#fff'; g.beginPath(); g.ellipse(-r * .28, -r * .32, r * .3, r * .26, -.4, 0, TAU); g.fill(); g.beginPath(); g.arc(r * .3, r * .38, r * .14, 0, TAU); g.fill(); g.beginPath(); g.arc(r * .05, -r * .5, r * .07, 0, TAU); g.fill();
  g.strokeStyle = P.line; g.lineWidth = r * .14; g.lineCap = 'round'; g.beginPath(); g.moveTo(-r * .75, -r * 1.35); g.quadraticCurveTo(0, -r * 1.65, r * .75, -r * 1.4); g.stroke();
}
function starGlint(g, r) { g.fillStyle = '#fff'; [[-r * .25, -r * .3, r * .42], [r * .38, r * .3, r * .2]].forEach(([x, y, s]) => { g.beginPath(); for (let j = 0; j < 8; j++) { const rr = j % 2 ? s * .3 : s, a = j / 8 * TAU; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.fill(); }); }
function paintEye(g, D, x, y, r, sx, far, kind, ang) {
  const P = D.pal; g.save(); g.translate(x, y); g.rotate(ang); g.scale(sx, 1);
  if (D.st && D.st.blink) { g.strokeStyle = P.line; g.lineWidth = r * .26; g.lineCap = 'round'; g.beginPath(); g.moveTo(-r * .9, -r * .05); g.quadraticCurveTo(0, r * .55, r * .9, -r * .1); g.stroke(); g.restore(); return; }
  const ex = D.st && D.st.eyes;
  if (ex === 'happy') { g.strokeStyle = P.line; g.lineWidth = r * .3; g.lineCap = 'round'; g.beginPath(); g.moveTo(-r * .85, r * .25); g.quadraticCurveTo(0, -r * .75, r * .85, r * .15); g.stroke(); g.restore(); return; }
  if (ex === 'wide') r *= 1.16;
  if (kind === 'cute') { cuteEye(g, D, r); if (ex === 'sparkle') starGlint(g, r); g.restore(); return; }
  // almond with a heavy brow on top: fierce but friendly
  const eyePath = () => { g.beginPath(); g.moveTo(-r, r * .05); g.bezierCurveTo(-r * .7, -r * .9, r * .55, -r * 1.05, r, -r * .35); g.bezierCurveTo(r * 1.05, r * .55, -r * .4, r * 1.05, -r, r * .05); g.closePath(); };
  eyePath(); g.fillStyle = P.line; g.lineWidth = r * .32; g.strokeStyle = P.line; g.stroke(); g.fill();
  g.save(); eyePath(); g.clip();
  const ir = g.createRadialGradient(r * .05, r * .25, r * .05, 0, 0, r * 1.05); ir.addColorStop(0, '#ffffff'); ir.addColorStop(.25, P.iris); ir.addColorStop(.75, hsl(D.hue + 200, 70, 30)); ir.addColorStop(1, '#0b0414');
  g.fillStyle = ir; g.beginPath(); g.arc(r * .05, r * .05, r * .92, 0, TAU); g.fill();
  const lk = (D._look || 0) * r * .25; g.fillStyle = '#07020c'; g.beginPath(); if (kind === 'slit') g.ellipse(r * .1 + lk, r * .05, r * .14, r * .62, 0, 0, TAU); else g.arc(r * .1 + lk, r * .05, (D.st && D.st.eyes === 'wide' ? .55 : 1) * r * (kind === 'bead' ? .62 : .42), 0, TAU); g.fill();
  g.fillStyle = 'rgba(10,0,20,.55)'; g.fillRect(-r * 1.2, -r * 1.2, r * 2.4, r * .62); // lid shadow
  g.restore();
  g.fillStyle = '#fff'; g.beginPath(); g.ellipse(-r * .2, -r * .25, r * .26, r * .2, -.4, 0, TAU); g.fill(); g.beginPath(); g.arc(r * .38, r * .38, r * .1, 0, TAU); g.fill();
  if (ex === 'sparkle') starGlint(g, r);
  // brow
  if (ex === 'wide') { g.translate(0, -r * .25); } else if (ex === 'sad') { g.rotate(-.25); }
  g.strokeStyle = P.line; g.lineWidth = r * .22; g.lineCap = 'round'; g.beginPath(); g.moveTo(-r * 1.05, -r * .55); g.quadraticCurveTo(0, -r * 1.25, r * 1.05, -r * .7); g.stroke();
  g.restore();
}

// ------------------------------------------------------------------ body plans
// Each returns named layers (back → front), the head anchor, and anchors for clothes.
// Ground is y = 0, facing +x.
const gs = (u, c, w) => Math.exp(-(((u - c) / w) ** 2));
function footOf(chain, w, far) { const e = chain[chain.length - 1]; return { x: e[0], y: e[1] + 10, w, far }; }
// ---- motion helpers
// critically-damped follow: every pose target eases toward its new value, so switching moves never snaps
function sm(D, key, v, rate = 10) { const m = D._mem || (D._mem = {}), dt = (D.st && D.st.dt) || 0; if (!(key in m) || !dt) { if (!(key in m)) m[key] = v; return m[key]; } m[key] += (v - m[key]) * (1 - Math.exp(-rate * dt)); return m[key]; }
function smP(D, key, pts, rate = 10) { const m = D._mem || (D._mem = {}), dt = (D.st && D.st.dt) || 0, cur = m[key];
  if (!cur || cur.length !== pts.length) { m[key] = pts.map((p) => p.slice()); return pts; }
  if (dt) { const f = 1 - Math.exp(-rate * dt); cur.forEach((p, i) => { p[0] += (pts[i][0] - p[0]) * f; p[1] += (pts[i][1] - p[1]) * f; }); } return cur.map((p) => p.slice()); }
// a damped spring that remembers where it was: ears, tails, the head and the whole body jiggle with it.
// force: an extra push each frame (from how fast the creature is speeding up, landing, turning).
function spr(D, key, target, stiff = 120, damp = 9, force = 0) {
  const m = D._mem || (D._mem = {}), dt = (D.st && D.st.dt) || 0; let s = m[key];
  if (!s) s = m[key] = { x: target, v: 0 };
  if (!dt) return s.x;
  const n = Math.max(1, Math.ceil(dt / 0.008)), h = dt / n;
  for (let i = 0; i < n; i++) { const a = stiff * (target - s.x) - damp * s.v + force; s.v += a * h; s.x += s.v * h; }
  if (!isFinite(s.x)) { s.x = target; s.v = 0; }
  return s.x;
}
// how much the body is being shoved this frame (local axes: x forward, y down), in units the springs like
const jolt = (D) => { const st = D.st || {}; return [Math.max(-4000, Math.min(4000, st.ax || 0)), Math.max(-6000, Math.min(6000, st.ay || 0))]; };
// how fast the creature is spinning (0..1), for ears and tail that fling outwards and lag behind
const spinF = (D) => clamp(Math.abs((D.st && D.st.yawV) || 0) / 14);
function ST(D) { return D.st || { t: 0, mode: 'idle', ph: 0 }; }
function gait(ph, off, S, lift) { const p = ((ph + off) % 1 + 1) % 1; if (p < .5) return [lerp(S, -S, p / .5), 0]; const q = (p - .5) / .5; return [lerp(-S, S, q), -lift * Math.sin(Math.PI * q)]; }
function keyLerp(keys, u) { let i = 0; while (i < keys.length - 2 && u > keys[i + 1][0]) i++; const [a, ...A] = keys[i], [b, ...Bk] = keys[i + 1], f = clamp((u - a) / (b - a)), e = f * f * (3 - 2 * f); return A.map((v, j) => lerp(v, Bk[j], e)); }
function defChain(c, dx, dy, W = [0, .3, .7, 1]) { return c.map(([x, y], i) => { const w = W[Math.min(i, W.length - 1)]; return [x + dx * w - (i === 1 ? dy * .45 : 0), y + dy * w]; }); }
function rotShape(s, cx, cy, a) { if (!a || !s || !s.g) return s; const c = Math.cos(a), sn = Math.sin(a), R = ([x, y]) => [cx + (x - cx) * c - (y - cy) * sn, cy + (x - cx) * sn + (y - cy) * c], V = ([x, y]) => [x * c - y * sn, x * sn + y * c];
  const G = s.g; G.poly = G.poly.map(R); if (G.sp) G.sp = G.sp.map(R); if (G.N) G.N = G.N.map(V); if (G.T) G.T = G.T.map(V); if (G.blob) { const [bx, by] = R([G.blob[0], G.blob[1]]); G.blob = [bx, by, G.blob[2], G.blob[3], G.blob[4] + a]; } return s; }
const rotShapes = (arr, cx, cy, a) => { arr.forEach((s) => rotShape(s, cx, cy, a)); return arr; };
function buildQuad(D) {
  const R = D.rnd2, crouch = D.pose === 'crouch', proud = D.pose === 'proud';
  const L = 190 * D.len, br = 46 * D.fat, legL = 100 * D.legL * (crouch ? .84 : 1), h = legL + br * .55, hump = ANIMALS[D.backD].back === 'hump' ? 1.15 : 1;
  const st = ST(D), t = st.t, walk = st.mode === 'walk', sleep = st.mode === 'sleep', fly = st.mode === 'fly', air = st.mode === 'air' || fly;
  const bob = walk ? -Math.abs(Math.sin(st.ph * TAU)) * 5 : sleep ? Math.sin(t * 1.6) * 1.5 : Math.sin(t * 2.4) * 1.2, lower = sm(D, 'lw', sleep ? h - br * 1.02 : st.mode === 'crouch' ? 16 : 0, 4.5), breathe = 1 + Math.sin(t * (sleep ? 1.6 : 2.4)) * .025;
  const M = st.mode, sitting = M === 'sit' || M === 'scratch' || M === 'groom', bow = M === 'bow', sniff = M === 'sniff', yawn = M === 'yawn', bu = st.u ?? .5;
  const sitDrop = sm(D, 'sit', sitting ? h - br * .9 : 0, 5), bowDrop = sm(D, 'bow', bow ? h * .42 * Math.sin(Math.PI * clamp(bu * 1.25)) : 0, 6);
  const fy = proud ? -16 : crouch ? 10 : 0, cr = st.mode === 'crouch' ? 1 : 0, Y = (x, y) => y + fy * clamp(x / L + .5) + bob + lower + cr * (1 - clamp(x / L + .5)) * 10 + sitDrop * (1 - clamp(x / L + .5)) ** 1.3 + bowDrop * clamp(x / L + .5) ** 1.3;
  const spine = [[-L * .55, -h + 6], [-L * .3, -h - 2], [0, -h - 4], [L * .28, -h - 8 * hump], [L * .48, -h - 6]].map(([x, y]) => [x, Y(x, y)]);
  const body = { g: tube(spine, (u) => breathe * br * (.7 + .3 * gs(u, .2, .2) + .38 * gs(u, .78, .22) + (hump - 1) * 1.8 * gs(u, .8, .15)), { fluff: D.tex === 'fur' ? { amp: 7, every: 5, side: 1, taper: 1 } : null, rnd: R }), fill: D.pal.base, tex: D.tex, belly: 1, mark: 1 };
  const nk = D.neck, nb = [L * .42, Y(L * .42, -h - 10)], hs = 60 * D.hs;
  let hx = L * .48 + 34 * nk + 18, hy = Y(L, -h) - 52 * nk - 16;
  if (crouch) { hx += 16; hy += 30; } if (proud) { hy -= 18; hx -= 6; } if (D.cute) { hy -= hs * .2; hx += hs * .12; }
  hy += bob * 1.1 + lower + (walk ? Math.sin(st.ph * TAU * 2) * 2.5 : 0); let hang = (crouch ? .05 : -.08) + (walk ? 0 : Math.sin(t * .8) * .05);
  if (sleep) { hx = L * .5 + hs * .55; hy = -hs * .78; hang = .14; } if (air) { hang = -.15; }
  if (sitting) { hy -= 8; hx -= L * .04; hang = -.05; } if (M === 'scratch') { hang = .32 + Math.sin(t * 30) * .03; hy += 6; } if (M === 'groom') { hy += 24; hx -= 4; hang = .45; }
  if (bow) { hy += bowDrop * .9; hx += 12; hang = -.05; } if (sniff) { hy = Y(L, -h) + hs * .55 + (D.neck - .8) * 20 + Math.sin(t * 20) * 1.2; hx += 22; hang = .4 + Math.sin(t * 3) * .05; }
  if (yawn) { hang = -.38 * Math.sin(Math.PI * bu); hy -= 6 * Math.sin(Math.PI * bu); }
  hx = sm(D, 'hx', hx, 7); hy = sm(D, 'hy', hy, walk ? 18 : 7); hang = sm(D, 'ha', hang, 6);
  const neck = { g: tube([nb, [nb[0] + 20 * nk, nb[1] - 30 * nk * (crouch ? .4 : 1)], [hx - 18, hy + 10]], (u) => lerp(br * .62, hs * .55, u), { fluff: D.tex === 'fur' ? { amp: 6, every: 5, side: -1 } : null, rnd: R }), fill: D.pal.base, tex: D.tex, belly: 1, mark: 1 };
  const kb = crouch ? 1.25 : 1, sleeves = [], feet = [];
  const legs = (far) => { const dim = far ? .3 : 0, o = far ? -22 : 0, of = far ? 20 : 0;
    const rc = [[-L * .38 - o, Y(-L * .38, -h + 10)], [-L * .22 * kb - o, -h * .5 / kb], [-L * .47 - o, -legL * .3 / kb], [-L * .4 - o, -10]];
    const fc = [[L * .3 - of, Y(L * .3, -h + 6)], [L * .22 - of, Y(L * .22, -h * .45)], [L * .34 - of, -legL * .16], [L * .38 - of, -10]];
    let rcm = rc, fcm = fc; const S = L * .15, lift = legL * .24;
    if (walk) { rcm = defChain(rc, ...gait(st.ph, far ? .5 : 0, S, lift)); fcm = defChain(fc, ...gait(st.ph, far ? 0 : .5, S, lift * .9)); }
    else if (air) { const au = st.airU ?? .5; rcm = defChain(rc, ...keyLerp([[0, -S * 1.6, 0], [.45, -S * .7, -legL * .4], [1, S * .3, -legL * .3]], au)); fcm = defChain(fc, ...keyLerp([[0, S * .5, -legL * .48], [.45, S * 1.0, -legL * .4], [1, S * 1.15, -legL * .04]], au)); }
    else if (sleep) { rcm = [rc[0], [rc[0][0] + L * .08, -br * .6], [rc[0][0] + L * .16, -br * .32], [rc[0][0] + L * .24, -9]]; fcm = [fc[0], [fc[0][0] + L * .05, -br * .5], [fc[0][0] + L * .17, -14], [fc[0][0] + L * .3 + (far ? 10 : 0), -9]]; }
    if (sitting) { const r0 = rcm[0]; rcm = [r0, [r0[0] + L * .2, -br * .6], [r0[0] + L * .06, -br * .22], [r0[0] + L * .22 + (far ? -8 : 0), -9]];
      if (M === 'scratch' && !far) { const sc = Math.sin(t * 30) * 6; rcm = [r0, [r0[0] + L * .3, r0[1] - br * .25], [hx - hs * .95 + sc, hy + hs * .4], [hx - hs * .75 + sc, hy + hs * .12]]; } }
    if (M === 'groom' && !far) { const f0 = fcm[0], lk = Math.sin(t * 9) * 4; fcm = [f0, [f0[0] + L * .12, f0[1] + br * .45], [hx - hs * .15 + lk, hy + hs * .85], [hx + hs * .15 + lk, hy + hs * .6]]; }
    if (bow) { const f0 = fcm[0], e = bowDrop / (h * .42 || 1); fcm = fcm.map((p, j) => [lerp(p[0], [f0[0], f0[0] + L * .2, f0[0] + L * .4, f0[0] + L * .55][j], e), lerp(p[1], [f0[1], -br * .45, -12, -9][j], e)]); }
    rcm = smP(D, 'rq' + far, rcm, walk ? 40 : M === 'scratch' ? 25 : 8); fcm = smP(D, 'fq' + far, fcm, walk ? 40 : M === 'groom' ? 20 : 8);
    const rear = leg(D, rcm, br * .66, br * .26, { dim });
    let front = leg(D, fcm, br * .52, br * .25, { dim, thigh: .6 });
    const rE = rcm[rcm.length - 1], fE = fcm[fcm.length - 1];
    sleeves.push({ chain: fcm, w0: br * .52, w1: br * .25, far }); feet.push(footOf(rcm, br * .26, far));
    let claws = clawSet(D, rE[0] + br * .55 - 2, rE[1] + 4, br * .32, 3, dim);
    if (D.claws && !far) { front.splice(1); front.push(...pincer(D, fE[0], fE[1] - 14, 1, dim)); }
    else { claws = claws.concat(clawSet(D, fE[0] + br * .55, fE[1] + 4, br * .3, 3, dim)); feet.push(footOf(fcm, br * .25, far)); }
    return { shapes: rear.concat(front), claws };
  };
  const tl = tailShapes(D, spine[0], br, R);
  const [tjx, tjy] = jolt(D); rotShapes(tl.main.concat(tl.back), spine[0][0], spine[0][1], spr(D, 'tailS', -.5 * spinF(D), 60, 5, -tjx * .005 + tjy * .004) + sm(D, 'tail', walk ? Math.sin(t * 9) * .16 : sleep ? -.6 : air ? .3 : sitting ? -.55 + Math.sin(t * 2) * .05 : bow ? .25 + Math.sin(t * 16) * .22 : sniff ? Math.sin(t * 7) * .15 : Math.sin(t * 1.6) * .1 + (D.cute ? Math.sin(t * 6) * .12 : 0), walk ? 22 : 5));
  const F = legs(1), N = legs(0);
  const extra8 = D.legs8 ? spiderLegs(D, [[-L * .1, -h + 10], [L * .1, -h + 10]], legL * 1.1, true).shapes : [];
  const spikes = D.ex.has('spikes') || ANIMALS[D.backD].back === 'spikes' ? spikeRow(D, body, .15, .95, 26, { taper: 1, crystal: D.ex.has('crystal') }) : [];
  const fin = ANIMALS[D.backD].back === 'fin' || D.ex.has('frills') ? backFin(D, body) : [];
  const wa = st.flap != null ? st.flap * 1.1 : sm(D, 'wa', air ? Math.sin(t * 16) * .4 : walk ? Math.sin(t * 4) * .06 : sleep ? .35 : Math.sin(t * 1.3) * .04, 20);
  const wingsB = D.wings ? rotShapes(wingShapes(D, L * .22, Y(L * .22, -h - br * .6), 0, .3), L * .22, Y(L * .22, -h - br * .6), wa * 1.1) : [], wingsF = D.wings ? rotShapes(wingShapes(D, L * .3, Y(L * .3, -h - br * .7), 1, 0), L * .3, Y(L * .3, -h - br * .7), wa) : [];
  const shellQ = D.shell ? [shellShape(D, -L * .02, spine[2][1] + br * .2, L * .6, br * 1.45, (spine[4][1] - spine[0][1]) / L * .8, 0)] : [];
  return { layers: [['wingB', wingsB], ['extra', extra8], ['legsFar', F.shapes], ['clawsFar', F.claws], ['tailB', tl.back], ['spikes', D.shell ? [] : spikes.concat(fin)], ['body', [neck, body, ...tl.main, ...shellQ]], ['wingF', wingsF], ['legsNear', N.shapes], ['clawsNear', N.claws]],
    head: [hx, hy, hs, hang], anc: { torso: body, u0: .42, u1: 1, neck, sleeves, feet, neckAt: tubeAt(neck, .3), cape: [body, .3, .98] } };
}
function tubeAt(s, u) { const { sp, N, T, W } = s.g, i = Math.round(u * (sp.length - 1)); return { x: sp[i][0], y: sp[i][1], n: N[i], t: T[i], w: W[i] }; }
function buildBiped(D) {
  const st = ST(D), t = st.t, walk = st.mode === 'walk', sleep = st.mode === 'sleep', climb = st.mode === 'climb', fly = st.mode === 'fly', air = st.mode === 'air' || fly;
  const R = D.rnd2, crouch = D.pose === 'crouch', legL = 110 * D.legL * (crouch ? .85 : 1), br = 44 * D.fat, cl = Math.sin(st.ph * TAU), mantle = st.mode === 'mantle';
  const bob = walk ? -Math.abs(Math.sin(st.ph * TAU)) * 6 : Math.sin(t * 2.4) * 1.2, lower = sm(D, 'lw', sleep ? legL * .62 : st.mode === 'crouch' ? 18 : 0, 4.5);
  const hip = [climb || mantle ? -6 : 0, -legL - 6 + bob + lower + (climb ? legL * .35 : 0) + (mantle ? legL * .2 * (1 - (st.mantleU ?? .5)) : 0)], lean = sm(D, 'lean', climb || mantle ? 4 : (D.pose === 'proud' ? -6 : crouch ? 22 : 10) + (sleep ? 20 : 0) + (walk ? 6 : 0) + (fly ? 30 : 0), 6), ch = [lean + 8, hip[1] - 110 * D.len * .8];
  const torso = { g: tube([hip, [lean * .5, (hip[1] + ch[1]) / 2], ch], (u) => br * (1 - .1 * u + .12 * Math.sin(Math.PI * u)), { fluff: D.tex === 'fur' ? { amp: 7, every: 5, side: -1 } : D.tex === 'feather' ? { amp: 5, every: 6 } : null, rnd: R }), fill: D.pal.base, tex: D.tex, belly: 1, mark: 1 };
  const hs = 62 * D.hs, hx = ch[0] + 26 + 20 * (D.neck - .7) + (sleep ? 14 : 0), hy = ch[1] - hs * .7 - 30 * (D.neck - .7) + (sleep ? 26 : walk ? Math.sin(st.ph * TAU * 2) * 2 : 0), hang = sm(D, 'ha', sleep ? .3 : climb ? -.3 : mantle ? -.1 : fly ? .1 : air ? -.12 : Math.sin(t * .8) * .05, 6);
  const neck = { g: tube([ch, [hx - 10, hy + hs * .4]], (u) => lerp(br * .6, hs * .5, u), {}), fill: D.pal.base, tex: D.tex };
  const sleeves = [], feet = [];
  const legs = (far) => { const dim = far ? .3 : 0, o = far ? -14 : 8; let c = [[o, hip[1] + 6], [o + 26 * (crouch ? 1.3 : 1), (hip[1] - 10) * .55 / ((legL + 6) / legL) * 1], [o - 4, -legL * .22], [o + 8, -10]];
    if (walk) c = defChain(c, ...gait(st.ph, far ? .5 : 0, 26, legL * .22)); else if (fly && st.legsDown) c = defChain(c, 8, -legL * .05); else if (fly) c = defChain(c, -26, -legL * .3); else if (mantle) c = defChain(c, far ? -10 : 18, -legL * (far ? .1 : .45) * (st.mantleU ?? .5)); else if (air) c = defChain(c, 14, -legL * .32);
    else if (climb) { const lf = (far ? -cl : cl) * legL * .16; c = [[o, hip[1] + 6], [o + legL * .42, hip[1] + legL * .1 - lf], [o + 36, hip[1] + legL * .35 - lf], [o + 30, hip[1] + legL * .55 - lf]]; } else if (sleep) c = [[o, hip[1] + 6], [o + legL * .3, hip[1] - 8], [o + legL * .5, hip[1] - 2], [o + legL * .62, -10]];
    c = smP(D, 'bl' + far, c, walk ? 40 : 10); const e = c[c.length - 1]; feet.push(footOf(c, br * .24, far)); return { s: leg(D, c, br * .58, br * .24, { dim }), c: clawSet(D, e[0] + br * .5, e[1] + 4, br * .26, 3, dim) }; };
  const arm = (far) => { const dim = far ? .3 : 0, o = far ? -14 : 6, s0 = [ch[0] + o, ch[1] + 14], sw = walk ? Math.sin((st.ph + (far ? 0 : .5)) * TAU) * 18 : Math.sin(t * 1.4 + far) * 3;
    let c = [s0, [s0[0] + 10 + sw * .4, s0[1] + 50], [s0[0] + 42 + sw, s0[1] + 70 - Math.abs(sw) * .3]]; if (air && !fly) c = [s0, [s0[0] + 24, s0[1] - 30], [s0[0] + 50, s0[1] - 52]]; if (fly) c = [s0, [s0[0] + 20, s0[1] + 30], [s0[0] + 44, s0[1] + 34]];
    if (st.mode === 'wave' && !far) c = [s0, [s0[0] + 40, s0[1] - 4], [s0[0] + 74 + Math.sin(t * 11) * 10, s0[1] - 52 + Math.cos(t * 11) * 4]];
    if (st.mode === 'stretch') { const e = Math.sin(Math.PI * (st.u ?? .5)); c = [s0, [s0[0] + lerp(10, 40, e), s0[1] + lerp(50, -30, e)], [s0[0] + lerp(42, 62, e) + (far ? -14 : 0), s0[1] + lerp(70, -96, e)]]; }
    if (climb) { const r = (far ? cl : -cl); c = [s0, [s0[0] + 30, s0[1] - 22 - r * 22], [s0[0] + 34, s0[1] - 62 - r * 38]]; }
    if (mantle && st.handY != null) { const hy2 = st.handY, hx2 = s0[0] + 46 + (far ? -8 : 0); c = [s0, [lerp(s0[0], hx2, .5) + (hy2 > s0[1] ? 22 : -6), (s0[1] + hy2) / 2], [hx2, hy2]]; }
    if (sleep) c = [s0, [s0[0] + 20, s0[1] + 46], [s0[0] + 50, s0[1] + 58]];
    const hE = c[2].slice();
    sleeves.push({ chain: c, w0: br * .36, w1: br * .18, far, arm: 1 });
    c = smP(D, 'ba' + far, c, 14); const hE2 = c[2]; hE[0] = hE2[0]; hE[1] = hE2[1];
    const a = leg(D, c, br * .36, br * .18, { dim, noFoot: 1, thigh: .4 });
    if (D.claws && !far) return { s: a, c: pincer(D, hE[0] + 8, hE[1] + 6, .8, dim) };
    return { s: a.concat([{ g: blob(hE[0] + 4, hE[1] + 4, br * .24, br * .22), fill: D.pal.base2, dim, tex: D.tex === 'feather' ? 'scale' : D.tex }]), c: clawSet(D, hE[0] + 6, hE[1] + 14, br * .18, 3, dim) }; };
  const tl = tailShapes(D, [hip[0] - 10, hip[1] + 4], br * .9, R); { const [bjx, bjy] = jolt(D); rotShapes(tl.main.concat(tl.back), hip[0] - 10, hip[1] + 4, (walk ? Math.sin(t * 8) * .14 : Math.sin(t * 1.5) * .08) + spr(D, 'tailS', -.4 * spinF(D), 60, 5, -bjx * .005 + bjy * .004)); }
  const AF = arm(1), LF = legs(1), LN = legs(0), AN = arm(0);
  const spikes = D.ex.has('spikes') ? spikeRow(D, torso, .1, .9, 24, { taper: 1, crystal: D.ex.has('crystal') }) : [];
  const wa = st.flap != null ? st.flap : fly ? Math.sin(t * 15) * .7 - .1 : air ? Math.sin(t * 16) * .45 : walk ? Math.sin(t * 4) * .06 : sleep ? .4 : Math.sin(t * 1.3) * .04;
  const wingsB = D.wings ? rotShapes(wingShapes(D, ch[0] - 20, ch[1] + 16, 0, .3), ch[0] - 20, ch[1] + 16, wa * 1.1) : [], wingsF = D.wings ? rotShapes(wingShapes(D, ch[0] - 6, ch[1] + 10, 1, 0), ch[0] - 6, ch[1] + 10, wa) : [];
  return { layers: [['wingB', wingsB], ['armsFar', AF.s], ['clawsArmFar', AF.c], ['legsFar', LF.s], ['clawsFar', LF.c], ['tailB', tl.back], ['spikes', spikes], ['body', [torso, neck, ...tl.main]], ['wingF', wingsF], ['legsNear', LN.s], ['clawsNear', LN.c], ['armsNear', AN.s], ['clawsArmNear', AN.c]],
    head: [hx, hy, hs, hang], anc: { torso, u0: 0, u1: 1, neck, sleeves, feet, neckAt: { x: ch[0] + 8, y: ch[1] - 4, n: [-1, 0], t: [0, -1], w: br * .62 }, capeBack: [ch, hip, br], biped: 1 } };
}
function buildSerpent(D) {
  const st = ST(D), t = st.t, walk = st.mode === 'walk', sleep = st.mode === 'sleep';
  const R = D.rnd2, len = 420 * D.len, br = 30 * D.fat, nk = sm(D, 'nk', D.neck * (D.pose === 'crouch' ? .7 : D.pose === 'proud' ? 1.15 : 1) * (sleep ? .18 : 1), 3.5) + (walk ? Math.sin(t * 6) * .03 : Math.sin(t * 1.2) * .02);
  const wv = (i) => walk ? Math.sin(i * 1.5 - t * 9) * 7 : 0;
  const pts = st.spine ? st.spine : [[-len * .5, -10 + wv(0)], [-len * .35, -24 + wv(1)], [-len * .18, -12 + wv(2)], [0, -br - 2 + wv(3)], [len * .14, -br - 6], [len * .24, -br - 40 * Math.max(nk, .4)], [len * .2 + (sleep ? 30 : 0), -br - 110 * nk], [len * .3 + (sleep ? 30 : 0), -br - 150 * nk]];
  const body = { g: tube(pts, (u) => br * (.22 + .9 * Math.sin(Math.PI * clamp(u * 1.05)) ** .5) * (u > .85 ? lerp(1, .75, (u - .85) / .15) : 1), { fluff: D.tex === 'fur' ? { amp: 6, every: 6, side: 1 } : null, rnd: R }), fill: D.pal.base, tex: D.tex, belly: 1, mark: 1 };
  const spikes = D.ex.has('spikes') || D.ex.has('tailspikes') ? spikeRow(D, body, .05, .75, 22, { count: 10, crystal: D.ex.has('crystal') }) : [];
  const fin = ANIMALS[D.backD].back === 'fin' || D.ex.has('frills') ? backFin(D, body) : [];
  const feet = []; let legsL = [];
  if (D.ex.has('mane') || D.legL > 1.1) { const c = [[len * .05, -br + 6], [len * .1, -br * .4], [len * .12, -10]]; legsL = leg(D, c, br * .38, br * .16, {}).concat(clawSet(D, len * .12 + br * .3, -6, br * .2, 3, 0)); feet.push(footOf(c, br * .16, 0)); }
  const wingsB = D.wings ? wingShapes(D, len * .2, -br - 70 * nk, 0, .3) : [], wingsF = D.wings ? wingShapes(D, len * .24, -br - 76 * nk, 1, 0) : [];
  const hs = 56 * D.hs;
  return { layers: [['wingB', wingsB], ['spikes', spikes.concat(fin)], ['body', [body]], ['wingF', wingsF], ['legsNear', legsL]], head: st.head ? [st.head[0], st.head[1], hs, st.head[2]] : [len * .3 + hs * .3 + (sleep ? 30 : 0), -br - 150 * nk - hs * .2, hs, sleep ? .12 : .05 + Math.sin(t * 1.3) * .05], anc: { torso: body, u0: .66, u1: .9, sleeves: [], feet, neckAt: tubeAt(body, .9), cape: null } };
}
// spider legs: coxa, a femur that climbs to a high knee, a long tibia down and out, a little tarsus
function spiderLegs(D, roots, L, far, rootDrop = 0) {
  const out = [], tips = [], n = roots.length, st = ST(D), walk = st.mode === 'walk', sleep = st.mode === 'sleep', air = st.mode === 'air';
  roots.forEach(([x, y], i) => { const sp = n > 1 ? lerp(-1, 1, i / (n - 1)) : 0, dir = sp < 0 ? -1 : 1, a = Math.abs(sp), kl = sleep ? .45 : 1;
    const coxa = [x + dir * 8, y + 6 + rootDrop], knee = [x + sp * L * .28 * kl + dir * L * .08, y - L * (.36 - .08 * a) * kl], ank = [x + sp * L * .55 * (sleep ? .7 : 1) + dir * L * .2, -L * .12 * kl], tip = [ank[0] + dir * L * .08, -3];
    let c = [[x, y], coxa, knee, ank, tip];
    if (st.mode === 'tap' && i === n - 1 && !far) { const up = Math.max(0, Math.sin(st.t * 9)); c = [c[0], c[1], [c[2][0] + 10, c[2][1] - 18 - up * 8], [c[3][0] + 6, c[3][1] - 26 - up * 16], [c[4][0] + 10, c[4][1] - 22 - up * 20]]; }
    if (st.mode === 'groom' && i === n - 1) { const rb = Math.sin(st.t * 12) * 6; c = [c[0], c[1], [c[2][0] - 4, c[2][1] - 10], [L * .62 + rb, -L * .52], [L * .55 - rb, -L * .4]]; }
    if (walk) c = defChain(c, ...gait(st.ph, ((i + (far ? 1 : 0)) % 2) * .5, L * .1, L * .16), [0, 0, .45, .85, 1]); else if (air) c = defChain(c, sp * L * .1, -L * .2, [0, 0, .4, .8, 1]);
    c = smP(D, 'sl' + (far ? 1 : 0) + i, c, walk ? 40 : 7); const tp = c[4], kn = c[2]; tips.push({ x: tp[0] - 4, y: tp[1] + 3, w: 6.5, far });
    out.push(...leg(D, c, 12, 3.4, { thin: 1, noFoot: 1, dim: far ? .35 : 0, thigh: .4, fill: { along: [D.pal.base, D.pal.base2, D.pal.accent, D.pal.sock] } }));
    out.push({ g: blob(kn[0], kn[1] + 2, 8, 7), fill: D.pal.accent, dim: far ? .35 : 0, shine: .5, lw: 3 }); });
  return { shapes: out, tips };
}
function buildArach(D) {
  const R = D.rnd2, crab = D.mix.some((m) => m.a === 'crab' && m.p >= 30) && !D.mix.some((m) => m.a === 'spider' && m.p > (D.mix.find((q) => q.a === 'crab') || { p: 0 }).p), legL = 150 * D.legL * (D.pose === 'crouch' ? .85 : 1);
  const st = ST(D), cy = sm(D, 'cy', st.mode === 'sleep' ? -legL * .26 : -legL * .5 - 22, 4) + (st.mode === 'walk' ? -Math.abs(Math.sin(st.ph * TAU * 2)) * 4 : Math.sin(st.t * 2.4) * 1.5), ceph = { g: blob(40, cy, 58 * D.fat, 46 * D.fat, -.1, { fluff: D.tex === 'fur' ? { amp: .1, every: 2 } : null, rnd: R }), fill: D.pal.base, tex: D.tex, mark: 1 };
  const beetle = D.shell && !crab, abd = crab ? null : beetle ? shellShape(D, -60 * D.len, cy - 14, 100 * D.fat, 66 * D.fat, -.12, 1) : { g: D.slim ? blob(-70 * D.len, cy - 10, 80 * D.len, 32 * D.fat, -.2) : blob(-72 * D.len, cy - 16, 84 * D.fat, 72 * D.fat, -.25, { fluff: D.tex === 'fur' ? { amp: .08, every: 2 } : null, rnd: R }), fill: { along: [D.pal.base2, D.pal.base] }, tex: D.tex, mark: 1, abdomen: 1 };
  const shell = crab ? { g: blob(0, cy + 6, 120 * D.len, 60 * D.fat, 0), fill: D.pal.base, tex: 'plate', mark: 1 } : null;
  const roots = (n, far) => Array.from({ length: n }, (_, i) => [lerp(-14, 62, i / (n - 1)) + (far ? -12 : 0), cy + 18]);
  const FL = spiderLegs(D, roots(crab || D.legs6 ? 3 : 4, 1), legL, true), NL = spiderLegs(D, roots(crab || D.legs6 ? 3 : 4, 0).map(([x, y]) => [x + 8, y + 12]), legL * 1.05, false, 4);
  const spikes = D.ex.has('spikes') ? spikeRow(D, { g: tube([[-110, cy - 40], [-20, cy - 64], [60, cy - 42]], () => 30, {}) }, .1, .9, 22, { count: 6, crystal: D.ex.has('crystal') }) : [];
  const pinc = crab || D.claws ? pincer(D, 150, cy + 30, 1.2, 0) : [];
  const wa = st.flap != null ? st.flap : st.mode === 'air' ? Math.sin(st.t * 16) * .4 : st.mode === 'sleep' ? .3 : Math.sin(st.t * 1.6) * .08, bfly = D.wings === 'butterfly';
  const wingsB = D.wings ? rotShapes(wingShapes(D, -8, cy - 40, 0, .3), -8, cy - 40, wa * 1.1 - (bfly ? .12 : 0)) : [], wingsF = bfly ? rotShapes(wingShapes(D, 6, cy - 44, 1, 0), 6, cy - 44, wa) : [];
  const torso = crab ? shell : ceph;
  return { layers: [['wingB', wingsB], ['legsFar', FL.shapes], ['spikes', spikes], ['body', crab ? [shell] : [abd, ceph]], ['wingF', wingsF], ['legsNear', NL.shapes], ['clawsNear', pinc]], head: crab ? [96, cy - 18, 40 * D.hs, 0] : [118, cy - 30, 58 * D.hs, 0],
    anc: { torso, blobTop: 1, sleeves: [], feet: FL.tips.concat(NL.tips), neckAt: { x: 92, y: cy + 4, n: [-1, 0], t: [.3, -1], w: 34 }, cape: null } };
}
function buildCenti(D) {
  const st = ST(D), t = st.t, walk = st.mode === 'walk', sleep = st.mode === 'sleep';
  const R = D.rnd2, len = 460 * D.len, br = 25 * D.fat, nk = sm(D, 'nk', D.neck * (D.pose === 'proud' ? 1.15 : 1) * (sleep ? .15 : st.mode === 'sniff' ? .35 : 1), 3.5) + Math.sin(t * 1.3) * .02, pts = [];
  for (let i = 0; i <= 10; i++) { const u = i / 10; pts.push([-len * .5 + u * len * .82, -br - 16 + Math.sin(u * 7 - (walk ? t * 6 : 0)) * (sleep ? 3 : 8) - (u > .8 ? (u - .8) * 400 * nk : 0)]); }
  pts.push([len * .36, -br - 110 * nk]);
  const core = tube(pts, (u) => br * (.5 + .55 * Math.sin(Math.PI * clamp(u * .9 + .1))), {});
  const { sp, N, T, W } = core, segs = [], legsF = [], legsN = [], tips = [];
  // overlapping armour segments, each painted on its own so they read without seams
  for (let i = 2, k = 0; i < sp.length - 2; i += 8, k++) { const [x, y] = sp[i], a = Math.atan2(T[i][1], T[i][0]), w = W[i];
    segs.push({ g: blob(x, y, 14 + w * .35, w * 1.04, a), fill: k % 2 ? D.pal.base2 : D.pal.base, tex: 'plate', mark: 0, belly: 0, lw: 4 });
    if (i < sp.length * .8) { const ph = k * .9; [[legsF, 1], [legsN, 0]].forEach(([arr, far]) => { const dx = far ? -7 : 4, wph = k * .9 + (far ? 1.2 : 0) - (walk ? t * 12 : 0), sw = (sleep ? 6 : 16) * Math.sin(wph), lf = walk ? -Math.max(0, Math.cos(wph)) * 8 : 0, c = [[x + dx, y + w * .4], [x + dx + sw * .55 + 4, y + w + 10 + lf * .5], [x + dx + sw + 6, -2 + lf]];
      arr.push(...leg(D, c, 6.5, 2.6, { thin: 1, noFoot: 1, dim: far ? .35 : 0, thigh: .3, fill: { along: [D.pal.accent, D.pal.accent, D.pal.sock] } })); if (!far) tips.push({ x: c[2][0] - 3, y: c[2][1] + 2, w: 5, far: 0 }); }); } }
  const hxC = len * .36 + 20, hyC = -br - 120 * nk; segs.push({ g: tube([sp[sp.length - 5], [hxC - 12, hyC + 14]], () => br * .5, {}), fill: D.pal.base, tex: 'plate' });
  const spikes = D.ex.has('spikes') ? spikeRow(D, { g: core }, .02, .8, 16, { count: 12, crystal: D.ex.has('crystal') }) : [];
  const s0 = sp[0], forc = [{ g: tube([s0, [s0[0] - 30, s0[1] - 20], [s0[0] - 46, s0[1] - 4]], (u) => lerp(7, 1, u), {}), fill: D.pal.accent, shine: .5 }, { g: tube([s0, [s0[0] - 34, s0[1] + 6], [s0[0] - 40, s0[1] + 22]], (u) => lerp(7, 1, u), {}), fill: D.pal.accent, shine: .5 }];
  const wingsB = D.wings ? wingShapes(D, len * .2, -br - 60, 0, .3) : [];
  const body = { g: core, fill: D.pal.base, tex: 'plate', belly: 1 };
  return { layers: [['wingB', wingsB], ['legsFar', legsF], ['spikes', spikes], ['tailB', forc], ['body', segs], ['legsNear', legsN]], head: [hxC, hyC, 54 * D.hs, sleep ? .15 : .1],
    anc: { torso: body, u0: .74, u1: .97, sleeves: [], feet: tips, neckAt: tubeAt(body, .94), cape: null } };
}
function pincer(D, x, y, s, dim) {
  const P = D.pal, base = { g: blob(x, y, 26 * s, 20 * s, -.3), fill: { along: [P.base, P.accent] }, tex: 'plate', dim, shine: .45 };
  const up = { g: tube([[x + 14 * s, y - 10 * s], [x + 46 * s, y - 26 * s], [x + 62 * s, y - 4 * s]], (u) => lerp(13 * s, 2, u), {}), fill: { along: [P.base, P.accent2] }, tex: 'plate', dim, shine: .5 };
  const dn = { g: tube([[x + 16 * s, y + 6 * s], [x + 44 * s, y + 10 * s], [x + 56 * s, y - 2 * s]], (u) => lerp(9 * s, 2, u), {}), fill: P.base2, tex: 'plate', dim };
  return [dn, base, up].map((q) => ({ ...q, pincer: 1 }));
}
function backFin(D, s) {
  const { sp, N, W } = s.g, top = [], bot = []; const n = sp.length;
  for (let i = Math.round(n * .1); i < n * .85; i++) { const up = -downSide(N, i), [nx, ny] = N[i], w = W[i], hh = 16 + 22 * Math.sin(Math.PI * i / n) * (1 + .3 * Math.sin(i * .5)); bot.push([sp[i][0] + nx * up * w * .6, sp[i][1] + ny * up * w * .6]); top.push([sp[i][0] + nx * up * (w + hh), sp[i][1] + ny * up * (w + hh)]); }
  return [{ g: { poly: smooth(top, 2).concat(bot.reverse()), sp: [top[0], top[top.length - 1]], N: [[0, -1], [0, -1]], T: [[1, 0], [1, 0]], W: [10, 10] }, fill: { along: [D.pal.accent, D.pal.accent2, D.pal.accent] }, shine: .45, glow: 1, lw: 3.5 }];
}
function tailShapes(D, root, br, R) {
  const k = ANIMALS[D.tail].tail, P = D.pal, out = { back: [], main: [], front: [] }, [x, y] = root;
  const sp = D.ex.has('tailspikes');
  if (k === 'brush') { const t = { g: tube([[x + 10, y], [x - 50, y - 30], [x - 95, y - 85], [x - 80, y - 140]], (u) => br * .55 * Math.sin(Math.PI * clamp(u * .8 + .12)) + 6, { fluff: { amp: 10, every: 3 }, rnd: R }), fill: { along: [P.base, P.base, P.belly] }, tex: 'fur' }; out.main.push(t); if (sp) out.back.push(...spikeRow(D, t, .2, .9, 18, { count: 5 })); }
  else if (k === 'whip' || k === 'wag') { const t = { g: tube([[x + 10, y], [x - 50, y - 18], [x - 85, y - 70], [x - 70, y - 120]], (u) => lerp(br * .28, br * .16, u), { fluff: D.tex === 'fur' ? { amp: 4, every: 6 } : null, rnd: R }), fill: P.base, tex: D.tex, mark: 1 }; out.main.push(t); if (sp) out.back.push(...spikeRow(D, t, .3, 1, 16, { count: 5 })); else if (k === 'whip') out.main.push({ g: blob(x - 70, y - 124, 14, 18, .3, { fluff: { amp: .4, every: 2 }, rnd: R }), fill: P.accent, tex: 'fur' }); }
  else if (k === 'nub' || k === 'none') {}
  else if (k === 'puff') out.main.push({ g: blob(x - 10, y - 8, br * .45, br * .42, 0, { fluff: { amp: .25, every: 2 }, rnd: R }), fill: P.belly, tex: 'fur' });
  else if (k === 'stub') out.main.push({ g: blob(x - 6, y - 6, br * .3, br * .25, 0, { fluff: { amp: .2, every: 3 }, rnd: R }), fill: P.base2, tex: 'fur' });
  else if (k === 'paddle' || k === 'serpent' || k === 'pincer' || k === 'abdomen') {
    const t = { g: tube([[x + 10, y], [x - 60, y + 10], [x - 120, y - 6], [x - 160, y - 40]], (u) => lerp(br * .55, k === 'paddle' ? br * .2 : 3, u), {}), fill: P.base, tex: D.tex === 'fur' ? 'skin' : D.tex, mark: 1, belly: 1 };
    if (k === 'paddle') out.back.push(...backFin(D, t));
    out.main.push(t); if (sp || k === 'pincer') out.back.push(...spikeRow(D, t, .2, .95, 18, { count: 6, crystal: D.ex.has('crystal') }));
  }
  else if (k === 'fan' || k === 'plume') for (let i = 0; i < 5; i++) { const a = Math.PI * (.95 + i * .1), L = k === 'plume' ? 150 : 90; out.back.push({ g: tube([[x, y], [x + Math.cos(a) * L * .5, y + Math.sin(a) * L * .5 + 10], [x + Math.cos(a) * L, y + Math.sin(a) * L]], (u) => 12 * Math.sin(Math.PI * clamp(u * .85 + .15)) + 2, {}), fill: { along: [P.base2, P.accent, P.accent2] }, tex: 'feather' }); }
  return out;
}

// ------------------------------------------------------------------ clothes
// fabric textures
Object.assign(TEX, {
  knit(g, s) { g.lineWidth = 1.5; strokeAlong(s, 3, ([x, y], [nx, ny], [tx, ty], w) => { for (let o = -w; o < w; o += 6) { const cx = x + nx * o, cy = y + ny * o; g.strokeStyle = 'rgba(0,0,0,.16)'; g.beginPath(); g.moveTo(cx - tx * 2 + nx * 2, cy - ty * 2 + ny * 2); g.lineTo(cx, cy); g.lineTo(cx - tx * 2 - nx * 2, cy - ty * 2 - ny * 2); g.stroke(); } }); },
  cloth(g, s, D) { const R = D.rnd2; g.lineCap = 'round'; strokeAlong(s, 9, ([x, y], [nx, ny], [tx, ty], w) => { if (R() < .4) return; const o = (R() - .5) * w; g.strokeStyle = 'rgba(0,0,0,.14)'; g.lineWidth = 3; g.beginPath(); g.moveTo(x + nx * (o - w * .4), y + ny * (o - w * .4)); g.quadraticCurveTo(x + nx * o + tx * 8, y + ny * o + ty * 8, x + nx * (o + w * .4), y + ny * (o + w * .4)); g.stroke(); }); },
  denim(g, s) { const [bx, by, bw, bh] = bbox(s.g.poly); g.strokeStyle = 'rgba(255,255,255,.07)'; g.lineWidth = 1; for (let i = -bh; i < bw; i += 4) { g.beginPath(); g.moveTo(bx + i, by); g.lineTo(bx + i + bh, by + bh); g.stroke(); } },
  leather(g, s) { const { sp, N, W } = s.g; g.lineWidth = 5; g.strokeStyle = 'rgba(255,255,255,.28)'; g.beginPath(); sp.forEach(([x, y], i) => { const d = -downSide(N, i), w = W[i] * .5; i ? g.lineTo(x + N[i][0] * w * d, y + N[i][1] * w * d) : g.moveTo(x + N[i][0] * w * d, y + N[i][1] * w * d); }); g.stroke(); },
  metal(g, s) { const { sp, N, W } = s.g; [.55, .1].forEach((k, j) => { g.lineWidth = j ? 3 : 7; g.strokeStyle = j ? 'rgba(255,255,255,.55)' : 'rgba(255,255,255,.25)'; g.beginPath(); sp.forEach(([x, y], i) => { const d = -downSide(N, i), w = W[i] * k; i ? g.lineTo(x + N[i][0] * w * d, y + N[i][1] * w * d) : g.moveTo(x + N[i][0] * w * d, y + N[i][1] * w * d); }); g.stroke(); });
    strokeAlong(s, 14, ([x, y], [nx, ny], t, w) => { [-.7, .7].forEach((k) => { g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.arc(x + nx * w * k, y + ny * w * k, 2.2, 0, TAU); g.fill(); }); }); },
});
const shade = (c, l) => { const m = c.match(/^#(..)(..)(..)$/); if (!m) return c; const v = [1, 2, 3].map((i) => clamp(Math.round(parseInt(m[i], 16) * l), 0, 255)); return `rgb(${v.join(',')})`; };
function subTube(s, u0, u1, k, opt = {}) {
  const { sp, W } = s.g, n = sp.length, i0 = Math.round(u0 * (n - 1)), i1 = Math.max(i0 + 2, Math.round(u1 * (n - 1)));
  const pts = sp.slice(i0, i1 + 1).filter((_, i, a) => i % 3 === 0 || i === a.length - 1);
  return tube(pts, (u) => W[Math.round(lerp(i0, i1, u))] * k + (opt.add || 0), { step: 3, ...opt });
}
function chainPart(chain, f) { const sm = resample(smooth(chain, 8), 2); return sm.slice(0, Math.max(3, Math.round(sm.length * f))); }
function topShapes(D, anc, o) {
  const k = o.top, out = { top: [], sleevesN: [], sleevesF: [], under: [] }; if (!k || !anc.torso) return out;
  if (k === 'cape' || k === 'robe') return capeShapes(D, anc, o);
  if (k === 'tutu') return tutuShapes(D, anc, o);
  const tex = { hoodie: 'knit', sweater: 'knit', tee: 'cloth', aloha: 'cloth', vest: 'cloth', jacket: (o.lk ? o.lk.top : o.look) === 'punk' ? 'leather' : 'denim', armor: 'metal' }[k] || 'cloth';
  const c = k === 'armor' ? '#b9bec9' : o.c1, trim = k === 'armor' ? o.c2 : shade(o.c1, .7);
  const fill = k === 'armor' ? { along: ['#8d93a1', '#e3e6ec', '#9aa0ad'] } : c, deco = { stripes: k === 'sweater' ? o.c2 : null, flowers: k === 'aloha' ? [o.c2, o.c3, '#ffffff'] : null, studs: k === 'jacket' && o.look === 'punk' };
  if (anc.blobTop) { const [cx, cy, rx, ry, r] = anc.torso.g.blob; out.top.push({ g: blob(cx + rx * .08, cy + ry * .06, rx * 1.04, ry * 1.0, r), fill, tex, ...deco }); }
  else {
    const vest = k === 'vest', u0 = anc.u0 + (vest && !anc.biped ? .1 : 0), u1 = anc.u1 - (vest && !anc.biped ? .04 : 0);
    out.top.push({ g: subTube(anc.torso, u0, u1, 1.07, { add: 2 }), fill, tex, ...deco });
    if (anc.neck && !anc.biped && !vest) out.top.push({ g: subTube(anc.neck, 0, .45, 1.1, { add: 2 }), fill, tex, stripes: deco.stripes, flowers: deco.flowers });
    if (anc.biped && anc.neck && !vest) out.top.push({ g: subTube(anc.neck, 0, .3, 1.12, { add: 2 }), fill, tex });
    out.top.push({ g: subTube(anc.torso, u0, u0 + .07, 1.13, { add: 3 }), fill: k === 'armor' ? o.c2 : trim, tex: k === 'armor' ? 'metal' : 'knit' });
    if (k === 'hoodie') { const p = anc.neckAt; out.top.push({ g: tube([[p.x - p.t[0] * 6, p.y - p.t[1] * 6 - p.w * .4], [p.x - p.w * .5, p.y - p.w * 1.0], [p.x - p.w * 1.1, p.y - p.w * .4]], (u) => p.w * .55 * Math.sin(Math.PI * clamp(u * .8 + .2)) + 4, {}), fill: shade(o.c1, .85), tex: 'knit' });
      out.top.push({ g: tube([[p.x + p.w * .4, p.y + p.w * .2], [p.x + p.w * .5, p.y + p.w * .9]], () => 2, {}), fill: o.c2, lw: 2, noTex: 1 }); }
    if (k === 'jacket') { const p = anc.neckAt; out.top.push({ g: tube([[p.x - p.w * .6, p.y - p.w * .3], [p.x + p.w * .2, p.y + p.w * .1], [p.x + p.w * .55, p.y + p.w * .7]], (u) => lerp(p.w * .28, 4, u), {}), fill: shade(o.c1, .8), tex, studs: deco.studs }); }
    if (k === 'aloha') { const p = anc.neckAt; out.top.push({ g: tube([[p.x - p.w * .7, p.y - p.w * .1], [p.x + p.w * .1, p.y + p.w * .35], [p.x + p.w * .35, p.y + p.w * .9]], (u) => lerp(p.w * .3, p.w * .12, u) + 2, {}), fill: shade(o.c1, .85), tex: 'cloth' }); }
    if (vest) { // explorer vest: pockets, and a little backpack on top
      const T0 = out.top[0]; T0.post = (g) => { const { sp, N, W } = T0.g, n = sp.length; [.35, .7].forEach((u) => { const i = Math.round(u * (n - 1)), d = downSide(N, i), w = W[i], px = sp[i][0] + N[i][0] * w * .25 * d, py = sp[i][1] + N[i][1] * w * .25 * d; g.save(); g.fillStyle = shade(o.c1, .8); g.strokeStyle = D.pal.line; g.lineWidth = 2.5; g.beginPath(); g.roundRect(px - w * .28, py - w * .2, w * .56, w * .44, 4); g.fill(); g.stroke(); g.beginPath(); g.moveTo(px - w * .28, py - w * .04); g.lineTo(px + w * .28, py - w * .04); g.stroke(); g.fillStyle = '#e9c46a'; g.beginPath(); g.arc(px, py - w * .04, 2.5, 0, TAU); g.fill(); g.restore(); }); };
      out.top.push(...backpackShapes(D, anc, o)); }
  }
  // sleeves follow the front legs / arms
  const sf = k === 'tee' || k === 'aloha' ? .32 : k === 'armor' ? .4 : k === 'vest' ? 0 : .62;
  if (sf) (anc.sleeves || []).forEach((sl) => { const part = chainPart(sl.chain, sf), dim = sl.far ? .3 : 0, into = sl.far ? out.sleevesF : out.sleevesN;
    into.push({ g: tube(part, (u) => lerp(sl.w0 * 1.1, lerp(sl.w0, sl.w1, sf) * 1.22, u) + 2, {}), fill, tex, dim, flowers: deco.flowers, studs: deco.studs && !sl.far });
    if (k !== 'armor') { const e = part.slice(-6); into.push({ g: tube(e, () => lerp(sl.w0, sl.w1, sf) * 1.3 + 3, {}), fill: trim, tex: k === 'tee' || k === 'aloha' ? 'cloth' : 'knit', dim }); } });
  return out;
}
// a point on the top edge of a tube at u, plus its outward normal
function topEdge(s, u, k = 1) { const { sp, N, W } = s.g, i = Math.round(clamp(u) * (sp.length - 1)), d = -downSide(N, i); return [sp[i][0] + N[i][0] * W[i] * k * d, sp[i][1] + N[i][1] * W[i] * k * d, N[i][0] * d, N[i][1] * d, W[i]]; }
function backpackShapes(D, anc, o) {
  const tan = o.c3, dark = shade(tan, .7); let x, y, w, h;
  if (anc.capeBack) { const [ch, hip, br] = anc.capeBack; x = lerp(ch[0], hip[0], .4) - br * .95; y = lerp(ch[1], hip[1], .4); w = br * .55; h = br * .8; }
  else if (anc.blobTop) { const [cx, cy, rx, ry] = anc.torso.g.blob; x = cx - rx * .1; y = cy - ry * 1.05; w = rx * .4; h = ry * .45; }
  else { const [px, py, nx, ny, W2] = topEdge(anc.torso, (anc.u0 + anc.u1) / 2 + .05, 1); x = px + nx * W2 * .25; y = py + ny * W2 * .35; w = W2 * .62; h = W2 * .5; }
  const bag = { g: blob(x, y, w, h, 0), fill: { along: [tan, dark] }, tex: 'cloth', shine: .3 };
  bag.post = (g) => { g.save(); g.strokeStyle = D.pal.line; g.lineWidth = 2.5; g.fillStyle = shade(tan, .82); g.beginPath(); g.ellipse(x + w * .15, y - h * .35, w * .78, h * .42, 0, Math.PI, TAU); g.fill(); g.stroke(); g.fillStyle = '#e9c46a'; g.beginPath(); g.arc(x + w * .15, y - h * .05, 3, 0, TAU); g.fill(); g.strokeStyle = '#3a2a20'; g.lineWidth = 4; g.beginPath(); g.moveTo(x + w * .2, y + h * .6); g.quadraticCurveTo(x + w * 1.1, y + h * 1.0, x + w * 1.3, y + h * .3); g.stroke(); g.restore(); };
  const roll = { g: tube([[x - w * .75, y - h * .95], [x + w * .9, y - h * .95]], () => h * .28, {}), fill: shade(o.c2, .9), tex: 'knit' };
  return [roll, bag];
}
function tutuShapes(D, anc, o) {
  const out = { top: [], sleevesN: [], sleevesF: [], under: [] }; if (anc.blobTop || !anc.torso) return out;
  const u = anc.biped ? .12 : D.plan === 'quad' ? anc.u0 - .05 : anc.u0 + .03, { x, y, n, t, w } = tubeAt(anc.torso, clamp(u));
  // seen from the side, a tutu is a frilly band across the waist that pokes out past the body and flares at the edges
  const skirt = (H, A, flare, zig, R2) => { const pts = [], P2 = (a, b) => [x + t[0] * a + n[0] * b, y + t[1] * a + n[1] * b];
    for (let i = 0; i <= 10; i++) { const s2 = -1 + 2 * i / 10; pts.push(P2(-A * (1 + flare * s2 * s2), H * s2)); }
    for (let i = 0; i <= 8; i++) { const q = i / 8; pts.push(P2(lerp(-A * (1 + flare), A * (1 + flare), q), H + (i % 2 ? -zig : zig * .3) + (R2() - .5) * 3)); }
    for (let i = 10; i >= 0; i--) { const s2 = -1 + 2 * i / 10; pts.push(P2(A * (1 + flare * s2 * s2), H * s2)); }
    for (let i = 0; i <= 8; i++) { const q = i / 8; pts.push(P2(lerp(A * (1 + flare), -A * (1 + flare), q), -H - (i % 2 ? -zig : zig * .3) + (R2() - .5) * 3)); }
    return { poly: pts, sp: [P2(0, -H), P2(0, H)], N: [[t[0], t[1]], [t[0], t[1]]], T: [[n[0], n[1]], [n[0], n[1]]], W: [A, A] }; };
  const R2 = D.rnd2;
  out.top.push({ g: skirt(w * 1.5, w * .8, 1.0, 11, R2), fill: 'rgba(255,255,255,.6)', line: 'rgba(40,20,40,.45)', lw: 2, shine: .2 });
  out.top.push({ g: skirt(w * 1.34, w * .62, .8, 9, R2), fill: { along: [o.c1, shade(o.c1, .82)] }, dots: 1, shine: .5 });
  out.top.push({ g: skirt(w * 1.06, w * .16, 0, 0, R2), fill: shade(o.c1, .72), tex: 'cloth' });
  return out;
}
function capeShapes(D, anc, o) {
  const out = { top: [], sleevesN: [], sleevesF: [], under: [] }, lining = o.c2;
  if (anc.capeBack) { const [ch, hip, br] = anc.capeBack, top = [ch[0] - br * .4, ch[1] - 6];
    const poly = smooth([top, [ch[0] - br * 1.3, ch[1] + 40], [hip[0] - br * 1.9, hip[1] + 40], [hip[0] - br * 2.2, hip[1] + 82], [hip[0] - br * 1.2, hip[1] + 74], [hip[0] - br * .4, hip[1] + 86], [hip[0], hip[1] + 40], [ch[0], ch[1] + 30], top], 4);
    out.under.push({ g: { poly, sp: [top, [hip[0] - br * 1.6, hip[1] + 80]], N: [[0, -1], [0, -1]], T: [[1, 0], [1, 0]], W: [10, 10] }, fill: { along: [o.c1, shade(o.c1, .6)] }, tex: 'cloth', stars: o.top === 'robe' ? o.c2 : null });
    out.top.push((o.lk ? o.lk.top : o.look) === 'royal' ? { g: tube([[ch[0] - br * .7, ch[1] - 6], [ch[0] + br * .1, ch[1] - 10], [ch[0] + br * .7, ch[1] + 2]], () => br * .32, {}), fill: '#f6f2ea', ermine: 1, tex: 'fur', shine: .5 } : { g: tube([[ch[0] - br * .5, ch[1] - 4], [ch[0] + br * .6, ch[1] + 2]], () => 7, {}), fill: o.c2, shine: .6 });
    return out; }
  if (!anc.cape) return out;
  const [s, u0, u1] = anc.cape, { sp, N, W } = s.g, n = sp.length, i0 = Math.round(u0 * (n - 1)), i1 = Math.round(u1 * (n - 1)), top = [], bot = [];
  for (let i = i1; i >= i0; i -= 3) { const up = -downSide(N, i), [nx, ny] = N[i], w = W[i]; top.push([sp[i][0] + nx * up * (w + 4), sp[i][1] + ny * up * (w + 4)]); }
  for (let i = i0; i <= i1; i += 3) { const up = -downSide(N, i), [nx, ny] = N[i], w = W[i], drop = w * (.25 + .45 * (1 - (i - i0) / (i1 - i0))) + Math.sin(i * .35) * 6; bot.push([sp[i][0] + nx * up * (w * .1) - nx * up * drop, sp[i][1] + ny * up * (w * .1) - ny * up * drop]); }
  const poly = smooth(top.concat(bot), 3);
  out.top.push({ g: { poly, sp: [top[0], top[top.length - 1]], N: [[0, -1], [0, -1]], T: [[1, 0], [1, 0]], W: [10, 10] }, fill: { along: [o.c1, shade(o.c1, .7)] }, tex: 'cloth', stars: o.top === 'robe' ? o.c2 : null });
  const p = anc.neckAt; out.top.push((o.lk ? o.lk.top : o.look) === 'royal' ? { g: tube([[p.x + p.n[0] * p.w * 1.2, p.y + p.n[1] * p.w * 1.2], [p.x, p.y], [p.x - p.n[0] * p.w * 1.2, p.y - p.n[1] * p.w * 1.2]], () => p.w * .42, {}), fill: '#f6f2ea', ermine: 1, tex: 'fur', shine: .5 } : { g: tube([[p.x + p.n[0] * p.w, p.y + p.n[1] * p.w], [p.x - p.n[0] * p.w, p.y - p.n[1] * p.w]], () => 7, {}), fill: o.c2, shine: .6 });
  return out;
}
function neckShapes(D, anc, o) {
  const k = o.neck, p = anc.neckAt; if (!k || !p) return [];
  const a = [p.x + p.n[0] * p.w * 1.12, p.y + p.n[1] * p.w * 1.12], b = [p.x - p.n[0] * p.w * 1.12, p.y - p.n[1] * p.w * 1.12];
  const front = a[0] > b[0] ? a : b, back = a[0] > b[0] ? b : a;
  if (k === 'scarf') return [{ g: tube([back, [p.x + 4, p.y + 6], front], () => p.w * .34 + 4, {}), fill: o.c1, tex: 'knit', stripes: o.c3 },
    { g: tube([[front[0] - 6, front[1]], [front[0] + 10, front[1] + p.w * .8], [front[0] + 2, front[1] + p.w * 1.7]], (u) => lerp(p.w * .3, p.w * .26, u) + 3, {}), fill: shade(o.c1, .9), tex: 'knit', stripes: o.c3 }];
  if (k === 'bandana') { const t = [[back[0] + 6, back[1]], [front[0] + 4, front[1] - 4], [front[0] + p.w * .2, front[1] + p.w * 1.1]]; return [{ g: { poly: smooth(t.concat([t[0]]), 3), sp: [t[0], t[2]], N: [[0, -1], [0, -1]], T: [[1, 0], [1, 0]], W: [8, 8] }, fill: o.c2, tex: 'cloth', dots: 1 }]; }
  if (k === 'collar' && (o.lk ? o.lk.neck : o.look) === 'punk') { const band = { g: tube([back, [p.x + 2, p.y + 4], front], () => 7, {}), fill: '#16161a', tex: 'leather' }, sp = [];
    for (let i = 1; i < 6; i++) { const u = i / 6, x = lerp(back[0], front[0], u), y = lerp(back[1], front[1], u) + Math.sin(Math.PI * u) * 4, nx = (front[1] - back[1]), ny = -(front[0] - back[0]), L = Math.hypot(nx, ny) || 1, ox = nx / L, oy = ny / L, s2 = ox < 0 ? -1 : 1;
      sp.push({ g: tube([[x, y], [x + ox * s2 * 16, y + oy * s2 * 16]], (q) => lerp(5, 1, q), {}), fill: '#d7dbe3', shine: .8, lw: 2 }); }
    return sp.concat([band]); }
  if (k === 'collar' || k === 'chain') return [{ g: tube([back, [p.x + 2, p.y + 4], front], () => k === 'chain' ? 3.5 : 6, {}), fill: k === 'chain' ? '#e9c46a' : o.c2, shine: .7, lw: 2.5, beads: k === 'chain' }, { g: blob(front[0] + 2, front[1] + 12, 8, 9), fill: '#e9c46a', shine: .7, lw: 2.5 }];
  if (k === 'bowtie') { const c = [front[0] - 4, front[1] + 2]; return [{ g: { poly: [[c[0], c[1]], [c[0] - 18, c[1] - 14], [c[0] - 18, c[1] + 14]], sp: [c, c], N: [[0, -1]], T: [[1, 0]], W: [6] }, fill: o.c1 }, { g: { poly: [[c[0], c[1]], [c[0] + 16, c[1] - 14], [c[0] + 16, c[1] + 14]], sp: [c, c], N: [[0, -1]], T: [[1, 0]], W: [6] }, fill: o.c1 }, { g: blob(c[0], c[1], 6, 7), fill: shade(o.c1, .75) }]; }
  return [];
}
function shoeShapes(D, f, o) {
  const k = o.feet; if (!k) return [];
  const { x, w } = f, dim = f.far ? .3 : 0, y = f.y || 0, s = Math.max(w, 5);
  if (k === 'sneakers') { const post = (g) => { g.strokeStyle = '#fff'; g.lineWidth = Math.max(1.5, s * .14); g.lineCap = 'round'; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(x + s * (.2 + i * .35), y - s * (1.45 - i * .2)); g.lineTo(x + s * (.55 + i * .35), y - s * (1.25 - i * .2)); g.stroke(); } };
    return [{ g: tube([[x - s * .2, y - s * 2.3], [x - s * .1, y - s * 1.0]], () => s * 1.0, {}), fill: o.c1, tex: 'cloth', dim },
      { g: blob(x + s * .75, y - s * .85, s * 1.9, s * 1.0), fill: o.c1, tex: 'cloth', dim, post },
      { g: blob(x + s * 2.0, y - s * .6, s * .8, s * .58), fill: o.c2, dim, shine: .5 },
      { g: tube([[x - s * 1.1, y - s * .28], [x + s * 2.7, y - s * .28]], () => s * .32, {}), fill: o.c2 === '#1f1f26' || o.c2 === '#1d1d22' ? '#f2efe6' : '#f6f4ef', dim, shine: .4 },
      { g: blob(x - s * .05, y - s * 1.55, s * .55, s * .2, .5), fill: o.c3, dim, shine: .5 }]; }
  if (k === 'slippers') return [{ g: blob(x + s * .7, y - s * .9, s * 2.0, s * 1.1, 0, { fluff: { amp: .12, every: 2 }, rnd: D.rnd2 }), fill: o.c2, tex: 'fur', dim },
    { g: blob(x + s * 1.9, y - s * 1.5, s * .55, s * .5, 0, { fluff: { amp: .3, every: 2 }, rnd: D.rnd2 }), fill: o.c3, tex: 'fur', dim }, { g: tube([[x - s * 1.2, y - s * .2], [x + s * 2.6, y - s * .2]], () => s * .25, {}), fill: shade(o.c2, .7), dim }];
  if (k === 'boots') return [{ g: tube([[x - s * .1, y - s * 3.0], [x - s * .05, y - s * .9]], () => s * 1.18, {}), fill: { along: [shade(o.c1, 1.1), o.c1] }, tex: 'leather', dim },
    { g: blob(x + s * .7, y - s * .8, s * 1.85, s * .95), fill: o.c1, tex: 'leather', dim }, { g: tube([[x - s * 1.1, y - s * .25], [x + s * 2.5, y - s * .25]], () => s * .3, {}), fill: '#2a1d14', dim },
    { g: tube([[x - s * 1.2, y - s * 3.0], [x + s * 1.1, y - s * 3.0]], () => s * .28, {}), fill: shade(o.c1, .7), dim }];
  return [];
}
// inline skates: a little boot over each foot on a frame of bright wheels. WH is how far the wheels lift it off the ground.
const SKATE_WH = { quad: 15, biped: 15, arach: 10, centi: 9, serpent: 44 };
function skateShapes(D, f, col) {
  const { x, w } = f, dim = f.far ? .3 : 0, y = f.y || 0, s = Math.max(w, 5), WH = SKATE_WH[D.plan] || 14, c = col || '#1f8f8c', out = [];
  out.push({ g: tube([[x - s * .2, y - s * 2.1], [x - s * .1, y - s * .7]], () => s * 1.05, {}), fill: c, dim, shine: .5 });
  out.push({ g: blob(x + s * .6, y - s * .55, s * 1.7, s * .85), fill: c, dim, shine: .45, post: (g) => { g.fillStyle = '#20202a'; g.fillRect(x - s * 1.2, y - s * 1.75, s * 2.2, s * .35); g.fillStyle = '#f2c14e'; g.fillRect(x + s * .5, y - s * 1.82, s * .45, s * .5); } });
  out.push({ g: tube([[x - s * 1.1, y + s * .05], [x + s * 2.3, y + s * .05]], () => s * .28, {}), fill: '#20202a', dim, noTex: 1 });
  const n = 3, wr = Math.min(WH * .45, s * .62); for (let i = 0; i < n; i++) { const wx = x - s * .8 + i * (s * 3) / (n - 1), wy = y + WH - wr;
    out.push({ g: blob(wx, wy, wr, wr), fill: '#f2c14e', dim, shine: .5, lw: 2.5, post: (g) => { g.fillStyle = '#9a7a20'; g.beginPath(); g.arc(wx, wy, wr * .35, 0, TAU); g.fill(); } }); }
  return out;
}
function bigSkate(D, x, col) { // one big skate under a snake (drawn in the raised space: the ground is at y = 44)
  const c = col || '#1f8f8c', out = [];
  out.push({ g: blob(x, 6, 80, 15), fill: c, shine: .5, post: (g) => { g.fillStyle = '#20202a'; g.fillRect(x - 50, -2, 36, 6); g.fillStyle = '#f2c14e'; g.fillRect(x - 24, -4, 8, 10); g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(x - 70, 0, 120, 3); } });
  out.push({ g: tube([[x - 78, 21], [x + 80, 21]], () => 5, {}), fill: '#20202a', noTex: 1 });
  for (let i = 0; i < 4; i++) { const wx = x - 60 + i * 40, wr = 13; out.push({ g: blob(wx, 44 - wr, wr, wr), fill: '#f2c14e', shine: .5, lw: 3, post: (g) => { g.fillStyle = '#9a7a20'; g.beginPath(); g.arc(wx, 44 - wr, 4.5, 0, TAU); g.fill(); } }); }
  return out;
}
// hats and eyewear are built in head space: x forward, y down, centred on the cranium
function hatShapes(D, hx, hy, hs, ang, o) {
  const k = o.hat; if (!k) return { back: [], front: [], post: null };
  const lift = { headphones: .1, goggles: .16, flowers: .12, mohawk: .05 }[k] ?? .26; hx += hs * lift * Math.sin(ang); hy -= hs * lift * Math.cos(ang); hs *= .9;
  const yc = (D._ywH || D._yw) ? .55 + .45 * (D._ywH || D._yw).c : 1;
  const rot = (x, y) => { x *= yc; return [hx + x * Math.cos(ang) - y * Math.sin(ang), hy + x * Math.sin(ang) + y * Math.cos(ang)]; };
  const P = (pts) => pts.map(([x, y]) => rot(x * hs, y * hs)), poly = (pts, sm = 4) => { const q = P(pts); return { poly: smooth(q.concat([q[0]]), sm), sp: [q[0], q[Math.floor(q.length / 2)]], N: [[0, -1], [0, -1]], T: [[1, 0], [1, 0]], W: [hs * .4, hs * .4] }; };
  const dome = (cx, cy, rx, ry) => { const pts = []; for (let i = 0; i <= 12; i++) { const a = Math.PI + i / 12 * Math.PI; pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); } return pts; };
  const c1 = o.c1, c2 = o.c2, front = [], back = [];
  if (k === 'beanie' || k === 'pom') { front.push({ g: poly(dome(-.04, -.5, 1.0, .72)), fill: c1, tex: 'knit', g2: 1 }, { g: tube(P([[-1.04, -.5], [0, -.42], [1.0, -.48]]), () => hs * .17, {}), fill: shade(c1, .8), tex: 'knit' });
    if (k === 'pom') front.push({ g: blob(...rot(-.1 * hs, -1.28 * hs), hs * .24, hs * .24, 0, { fluff: { amp: .25, every: 2 } }), fill: c2, tex: 'fur' }); }
  else if (k === 'cap') front.push({ g: poly(dome(-.05, -.52, .96, .62)), fill: c1, tex: 'cloth' }, { g: tube(P([[.55, -.55], [1.05, -.5], [1.5, -.38]]), (u) => hs * lerp(.12, .07, u), {}), fill: c2 }, { g: blob(...rot(-.08 * hs, -1.13 * hs), hs * .08, hs * .06), fill: c2 });
  else if (k === 'bucket') front.push({ g: poly(dome(-.04, -.56, .88, .6)), fill: c1, tex: 'denim' }, { g: tube(P([[-1.2, -.38], [-.6, -.56], [.6, -.56], [1.2, -.36]]), () => hs * .11, {}), fill: shade(c1, .85), tex: 'denim' });
  else if (k === 'crown') { const z = [[-.7, -.6], [-.75, -1.25], [-.42, -.92], [-.12, -1.4], [.18, -.92], [.48, -1.28], [.62, -.6]]; front.push({ g: poly(z.concat([[0, -.52]]), 1), fill: { along: ['#f6d365', '#e2a93b'] }, shine: .7, post: (g) => [[-.12, -.95, '#e63946'], [-.5, -.8, '#2a9df4'], [.38, -.8, '#39d98a']].forEach(([x, y, c]) => { const [px, py] = rot(x * hs, y * hs); g.fillStyle = c; g.beginPath(); g.arc(px, py, hs * .09, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.8)'; g.beginPath(); g.arc(px - 2, py - 2, hs * .03, 0, TAU); g.fill(); }) }); }
  else if (k === 'flowers') for (let i = 0; i < 6; i++) { const a = Math.PI * (1.1 + i * .17), [x, y] = rot(Math.cos(a) * hs * .95, Math.sin(a) * hs * .82 - hs * .05), col = [o.c1, o.c2, o.c3][i % 3];
    const petals = []; for (let j = 0; j < 5; j++) { const b = j / 5 * TAU + i; petals.push({ g: blob(x + Math.cos(b) * hs * .11, y + Math.sin(b) * hs * .11, hs * .1, hs * .08, b), fill: col, shine: .4, lw: 2 }); } front.push(...petals, { g: blob(x, y, hs * .07, hs * .07), fill: '#ffd23f', lw: 2 }); }
  else if (k === 'cowboy') { front.push({ g: poly([[-.7, -.6], [-.6, -1.25], [-.1, -1.12], [.15, -1.3], [.62, -1.2], [.65, -.6]], 3), fill: c1, tex: 'leather' }, { g: tube(P([[-1.45, -.82], [-1.0, -.55], [0, -.5], [1.0, -.55], [1.5, -.8]]), () => hs * .1, {}), fill: shade(c1, .85), tex: 'leather' }, { g: tube(P([[-.66, -.68], [.64, -.68]]), () => hs * .07, {}), fill: c2 }); }
  else if (k === 'wizard') { front.push({ g: tube(P([[0, -.72], [-.1, -1.3], [-.55, -1.95], [-1.05, -2.1]]), (u) => hs * lerp(.62, .04, Math.pow(u, .8)), {}), fill: { along: [c1, shade(c1, .8)] }, tex: 'cloth', post: (g) => [[-.2, -1.0], [-.45, -1.5], [.2, -.75]].forEach(([x, y], i) => { const [px, py] = rot(x * hs, y * hs); g.fillStyle = c2; g.beginPath(); for (let j = 0; j < 10; j++) { const r = j % 2 ? hs * .04 : hs * .1, a = j / 10 * TAU - Math.PI / 2; g.lineTo(px + Math.cos(a) * r, py + Math.sin(a) * r); } g.fill(); }) },
    { g: tube(P([[-1.3, -.66], [0, -.58], [1.3, -.66]]), () => hs * .1, {}), fill: shade(c1, .7) }); }
  else if (k === 'headphones') { back.push({ g: tube(P([[.08, -1.04], [.3, -.95], [.2, -.6]]), () => hs * .08, {}), fill: shade(c1, .7), dim: .25 }); front.push({ g: tube(P([[-.52, -.3], [-.6, -.78], [-.32, -1.06], [.08, -1.04]]), () => hs * .085, {}), fill: c1, shine: .6 }, { g: blob(...rot(-.52 * hs, -.04 * hs), hs * .27, hs * .34), fill: c1, shine: .5 }, { g: blob(...rot(-.56 * hs, -.04 * hs), hs * .15, hs * .21), fill: c2 }); }
  else if (k === 'capb') front.push({ g: poly(dome(-.05, -.52, .96, .62)), fill: c1, tex: 'cloth' }, { g: tube(P([[-.55, -.55], [-1.05, -.5], [-1.5, -.36]]), (u) => hs * lerp(.12, .07, u), {}), fill: c2 }, { g: tube(P([[.2, -.62], [.75, -.58]]), () => hs * .05, {}), fill: o.c3 || c2 }, { g: blob(...rot(-.08 * hs, -1.13 * hs), hs * .08, hs * .06), fill: c2 });
  else if (k === 'safari') front.push({ g: tube(P([[-1.5, -.42], [-.7, -.6], [.7, -.6], [1.5, -.4]]), () => hs * .12, {}), fill: '#c9b383', tex: 'cloth' }, { g: poly(dome(-.02, -.6, .88, .82)), fill: { along: ['#f0e2b6', '#c9b383'] }, tex: 'cloth', shine: .5 }, { g: tube(P([[-.86, -.66], [0, -.62], [.86, -.66]]), () => hs * .09, {}), fill: c2 });
  else if (k === 'mohawk') for (let i = 0; i < 7; i++) { const a = -2.75 + i * .27, r = .78, b = rot(Math.cos(a) * r * hs - .12 * hs, Math.sin(a) * r * hs * .95), L = (.55 + .25 * Math.sin(Math.PI * i / 6)) * hs, tip = rot((Math.cos(a) * (r + .1) - .12) * hs + Math.cos(a - .25) * L, Math.sin(a) * r * hs * .95 + Math.sin(a - .25) * L);
    front.push({ g: tube([b, [lerp(b[0], tip[0], .5), lerp(b[1], tip[1], .5)], tip], (u) => lerp(hs * .16, 1.5, Math.pow(u, .8)), {}), fill: { along: [c2, i % 2 ? c2 : shade(c2, 1.2)] }, shine: .5 }); }
  else if (k === 'bow') { const c = rot(-.35 * hs, -.95 * hs); [[-1, c1], [1, c1]].forEach(([s2]) => { const t = rot((-.35 + s2 * .5) * hs, (-.95 - .28) * hs), t2 = rot((-.35 + s2 * .55) * hs, (-.95 + .22) * hs); front.push({ g: { poly: smooth([c, t, t2, c], 3), sp: [c, t], N: [[0, -1], [0, -1]], T: [[1, 0], [1, 0]], W: [hs * .3, hs * .3] }, fill: { along: [c1, shade(c1, .8)] }, shine: .5, dots: 1 }); }); front.push({ g: blob(...c, hs * .14, hs * .16), fill: shade(c1, .75), shine: .4 }); }
  else if (k === 'goggles') front.push({ g: tube(P([[-1.0, -.5], [0, -.66], [1.0, -.55]]), () => hs * .08, {}), fill: '#3a2a20' }, { g: blob(...rot(.05 * hs, -.66 * hs), hs * .28, hs * .24), fill: '#8a6a3a', shine: .6 }, { g: blob(...rot(.05 * hs, -.66 * hs), hs * .19, hs * .16), fill: { along: [o.c3, '#ffffff'] }, shine: .8 }, { g: blob(...rot(.6 * hs, -.66 * hs), hs * .24, hs * .22), fill: '#8a6a3a', shine: .6 }, { g: blob(...rot(.6 * hs, -.66 * hs), hs * .15, hs * .14), fill: { along: [o.c3, '#ffffff'] }, shine: .8 });
  return { back, front };
}
function eyewear(g, D, o) {
  const k = o.face, E = D._eyes; if (!k || !E || !E.length) return;
  const yc = (D._ywH || D._yw) ? (D._ywH || D._yw).c : 1, main = E.slice(0, 2).map((e) => [e[0], e[1], e[2], Math.max(.42, Math.abs(e[3])), e[4]]).sort((a, b) => a[0] - b[0]); g.save(); g.lineJoin = 'round';
  if (k === 'monocle') { const [x, y, r] = main[0]; g.strokeStyle = '#e9c46a'; g.lineWidth = r * .22; g.beginPath(); g.arc(x, y, r * 1.3, 0, TAU); g.stroke(); g.fillStyle = 'rgba(200,230,255,.18)'; g.fill(); g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y + r * 1.3); g.quadraticCurveTo(x - r, y + r * 3, x - r * 2.2, y + r * 3.4); g.stroke(); g.restore(); return; }
  const frame = k === 'shades' ? '#111' : o.c1 || '#222';
  main.forEach(([x, y, r, sx]) => { g.save(); g.translate(x, y); g.scale(sx, 1); g.beginPath(); if (k === 'shades') { g.moveTo(-r * 1.35, -r * .7); g.lineTo(r * 1.35, -r * .85); g.quadraticCurveTo(r * 1.3, r * .9, 0, r * .9); g.quadraticCurveTo(-r * 1.3, r * .9, -r * 1.35, -r * .7); } else g.arc(0, 0, r * 1.28, 0, TAU);
    g.fillStyle = k === 'shades' ? 'rgba(10,10,20,.92)' : 'rgba(210,235,255,.16)'; g.fill(); g.strokeStyle = frame; g.lineWidth = r * .24; g.stroke();
    if (k === 'shades') { const gr = g.createLinearGradient(-r, -r, r, r); gr.addColorStop(0, 'rgba(255,255,255,.0)'); gr.addColorStop(.45, 'rgba(255,255,255,.35)'); gr.addColorStop(.55, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fill(); }
    g.restore(); });
  if (main.length > 1) { const [a, b] = main; g.strokeStyle = frame; g.lineWidth = a[2] * .2; g.beginPath(); g.moveTo(a[0] + a[2] * 1.2 * a[3], a[1] - a[2] * .3); g.quadraticCurveTo((a[0] + b[0]) / 2, a[1] - a[2] * .8, b[0] - b[2] * 1.2 * b[3], b[1] - b[2] * .3); g.stroke();
    g.beginPath(); if (yc > .25) { g.moveTo(a[0] - a[2] * 1.25 * a[3], a[1] - a[2] * .2); g.lineTo(a[0] - a[2] * (1.25 * a[3] + 1.35 * yc), a[1] - a[2] * .5); g.stroke(); } }
  g.restore();
}

// ------------------------------------------------------------------ draw
function draw(g, D, x = 0, y = 0, k = 1, st = null) {
  BOOST = D.boost != null ? D.boost : clamp(.55 / k, 1, 1.85);
  D.st = st; if (st) { if (st.dt == null) { st.dt = D._lastT == null ? 0 : clamp(st.t - D._lastT, 0, .1); } D._lastT = st.t; D._look = sm(D, 'look', st.look || 0, 6); D._perk = sm(D, 'perk', st.perk || 0, 5); }
  if (st) st.blink = st.mode === 'sleep' || st.squint || ((st.t + (D.seed % 7) * .37) % 3.7) < .13;
  D._mouth = st && st.mouth != null ? st.mouth : null; D._tongue = st && st.tongue || 0;
  D.rnd2 = mulberry(D.seed ^ 0x9e3779b9);
  const build = { quad: buildQuad, biped: buildBiped, serpent: buildSerpent, arach: buildArach, centi: buildCenti }[D.plan](D);
  D._stalkEyes = null; D._eyes = null;
  const o = D.outfit || {}, anc = build.anc;
  const T = topShapes(D, anc, o), shoesN = [], shoesF = [], skates = D.skates && D.plan !== 'serpent';
  if (skates) anc.feet.forEach((f) => (f.far ? shoesF : shoesN).push(...skateShapes(D, f, D.skateCol)));
  else if (o.feet) anc.feet.forEach((f) => (f.far ? shoesF : shoesN).push(...shoeShapes(D, f, o)));
  const L = new Map(build.layers);
  if (D.skates && D.plan === 'serpent') { const bs = bigSkate(D, -30, D.skateCol); L.set('legsNear', (L.get('legsNear') || []).concat(bs)); }
  if (o.feet || skates) { L.set('clawsFar', []); L.set('clawsNear', (L.get('clawsNear') || []).filter((s) => s.pincer)); }
  // every layer carries a depth: -1 = far side, 0 = middle, +1 = near side (used when the creature turns in 3D)
  const order = [], zOf = (n) => /Far$|^wingB/.test(n) ? -1 : /Near$|^wingF/.test(n) ? 1 : 0;
  const armsUp = st && (st.mode === 'wave' || st.mode === 'stretch'), late = [];
  build.layers.forEach(([name, shapes]) => {
    const z = zOf(name);
    if (name === 'body') order.push([['HEADPRE'], 0], [T.under, 0]);
    if (armsUp && (name === 'armsNear' || name === 'clawsArmNear')) { late.push([L.get(name), 1]); if (name === 'armsNear') late.push([T.sleevesN, 1]); return; }
    order.push([L.get(name), z, name]);
    if (name === 'legsFar' || name === 'armsFar') order.push([name === 'legsFar' ? shoesF : [], -1], [T.sleevesF, -1]);
    if (name === 'body') order.push([T.top, 0], [neckShapes(D, anc, o), 0, 'neck'], [['HEADBACK'], 0]);
    if (name === 'legsNear') order.push([shoesN, 1], [D.plan === 'biped' ? [] : T.sleevesN, 1]);
    if (name === 'armsNear') order.push([T.sleevesN, 1]);
  });
  g.save(); g.translate(x, y); g.scale(k, k);
  const lift = st && st.lift || 0; if (!(st && st.noShadow)) { g.fillStyle = `rgba(0,0,0,${.28 / (1 + lift / 80)})`; g.beginPath(); g.ellipse(0, 0, 200 / (1 + lift / 300), 14, 0, 0, TAU); g.fill(); }
  if (lift || (st && st.rot)) { g.translate(0, -lift); g.rotate(st.rot || 0); }
  if (D.skates) g.translate(0, -(SKATE_WH[D.plan] || 14));
  // turning in 3D (st.yaw, radians; 0 = side-on as normal, pi/2 = facing you, pi = facing the other way).
  // Past side-on the drawing is mirrored and the angle folded back, so everything below only handles 0..pi/2.
  const yaw = st && st.yaw || 0, yc = Math.cos(yaw), mir = yc < 0 ? -1 : 1, cw = Math.abs(yc), sw = Math.abs(Math.sin(yaw));
  const Zd = { quad: 40, biped: 26, serpent: 18, arach: 52, centi: 30 }[D.plan] || 30, wmin = { quad: .48, biped: .8, serpent: .32, arach: .45, centi: .3 }[D.plan] || .5;
  const bs = wmin + (1 - wmin) * cw, fe = anc.feet && anc.feet.length ? anc.feet.reduce((a, f) => a + f.x, 0) / anc.feet.length : 0, piv = isFinite(fe) ? fe : 0;
  const turning = yaw !== 0; D._yw = turning ? { c: cw, s: sw, bs, piv } : null;
  // the head leads a turn a little (eyes first, then the body follows)
  // and at rest the head is turned a little towards you (a three-quarter face), so both eyes sit either side of the
  // snout and the face reads round, not flat. It turns further when it looks at you (st.headYaw).
  const hy0 = st && st.mode === 'sleep' ? .15 : (st && st.headYaw != null ? st.headYaw : D.headYaw != null ? D.headYaw : .75);
  const lead = turning ? clamp((st.yawV || 0) * .03, -.35, .35) : 0, yH = yaw + lead + (Math.sin(yaw) < -.3 ? 0 : hy0) * (1 - .6 * Math.min(1, Math.abs(Math.sin(yaw))));
  D._ywH = { c: Math.max(0, Math.cos(yH) * mir), s: Math.abs(Math.sin(yH)), bs: turning ? bs : 1, piv };
  if (mir < 0) g.scale(-1, 1);
  // facing away from you (the back half of a spin): head goes behind the body, the tail comes in front, the face fades out
  const away = turning && Math.sin(yaw) < 0, headBehind = away && sw > .3, faceA = headBehind ? 0 : 1;
  if (away) { const ni = order.findIndex((e) => e[2] === 'neck'), bi = order.findIndex((e) => e[2] === 'body'); if (ni > bi && bi >= 0) { const [nk] = order.splice(ni, 1); order.splice(bi, 0, nk); } }
  if (headBehind) { const ti = order.findIndex((e) => e[2] === 'tailB'), bi = order.findIndex((e) => e[2] === 'body'); if (ti >= 0 && bi > ti) { const [tl] = order.splice(ti, 1); order.splice(bi, 0, tl); } }
  const zPaint = (shapes, z, fn) => { if (!turning) return fn(); g.save(); g.translate(piv - z * Zd * sw, 0); g.scale(bs, 1); g.translate(-piv, 0); fn(); g.restore(); };
  // squash and stretch with a jelly wobble after landings, and a head that bobs on its own little spring
  const [djx, djy] = jolt(D), sq = spr(D, 'squash', st && st.squash || 0, 220, 11, -djy * .00009);
  if (sq) { g.translate(0, 0); g.scale(1 + sq, 1 - sq); }
  const hbob = spr(D, 'hbob', 0, 120, 8, djy * .11 - djx * .03), hlean = spr(D, 'hlean', 0, 100, 8, -djx * .0006);
  build.head = [build.head[0] - hbob * .2, build.head[1] + hbob, build.head[2], build.head[3] + hlean];
  if (turning) build.head[0] = piv + (build.head[0] - piv) * bs;
  const [hx, hy, hs, ha] = build.head, H = headParts(D, hx, hy, hs, ha), HT = hatShapes(D, hx, hy, hs, ha, o);
  const paintFaded = (list) => { if (faceA >= 1) return paintLayer(g, list, D); let run = [], fr = false; const flush = () => { if (!run.length) return; if (fr) { if (faceA > .02) { g.save(); g.globalAlpha *= faceA; paintLayer(g, run, D); g.restore(); } } else paintLayer(g, run, D); run = []; };
    list.forEach((q) => { const f = !!q.face; if (f !== fr) { flush(); fr = f; } run.push(q); }); flush(); };
  const paintHead = () => { paintFaded(H.main); if (faceA > 0) { g.save(); g.globalAlpha *= faceA; H.after(g); g.restore(); } else D._eyes = []; if (HT.front.length) paintLayer(g, HT.front, D, 4); if (faceA > 0) { g.save(); g.globalAlpha *= faceA; eyewear(g, D, o); g.restore(); } };
  order.forEach(([shapes, z]) => { if (shapes && shapes[0] === 'HEADPRE') { if (headBehind) { paintFaded(H.back.concat(HT.back)); paintHead(); } return; }
    if (shapes && shapes[0] === 'HEADBACK') { if (!headBehind) paintFaded(H.back.concat(HT.back)); return; } if (shapes && shapes.length) zPaint(shapes, z, () => paintLayer(g, shapes.filter(Boolean), D)); });
  if (!headBehind) paintHead();
  late.forEach(([shapes, z]) => shapes && shapes.length && zPaint(shapes, z, () => paintLayer(g, shapes.filter(Boolean), D)));
  if (st && st.mode === 'sleep') { g.fillStyle = '#f2efe6'; g.font = '700 26px sans-serif'; for (let i = 0; i < 3; i++) { const u = ((st.t * .5 + i / 3) % 1); g.globalAlpha = Math.sin(Math.PI * u); g.font = `800 ${16 + u * 22}px sans-serif`; g.fillText('z', hx + hs * .6 + u * 40, hy - hs * .9 - u * 70); } g.globalAlpha = 1; }
  g.restore();
}

// What each body can do, from what it's made of.
function abilities(D) {
  const p = (a) => (D.mix.find((m) => m.a === a) || { p: 0 }).p, legs = D.plan === 'quad' || D.plan === 'biped' || D.plan === 'arach';
  const ab = { walk: true, jump: legs && D.plan !== 'arach' || D.plan === 'arach' && p('spider') >= 50, bigJump: legs && D.plan !== 'arach' && (p('cat') + p('dog') + p('fox') + p('bunny') + p('frog') * 1.4 >= 40) && !D.shell,
    wallWalk: D.plan === 'arach' || D.plan === 'centi' || p('spider') + p('crab') + p('centipede') + p('beetle') + p('lizard') >= 50, spiral: D.plan === 'serpent' || p('snake') >= 50,
    climb: D.plan === 'biped' && p('human') >= 25 || p('human') >= 45 || p('bear') >= 50, fly: !!D.wings && (p('bird') + p('owl') + p('bat') + p('butterfly') >= 30 || D.tier === 'mythic') };
  if (D.plan === 'serpent' || D.plan === 'centi') { ab.jump = false; ab.bigJump = false; }
  ab.signature = ab.fly ? 'fly' : ab.spiral ? 'spiral' : ab.wallWalk ? 'wallWalk' : ab.climb ? 'climb' : ab.bigJump ? 'jumpUp' : ab.jump ? 'hop' : 'walk';
  return ab;
}
// Idle things each creature likes to do, weighted by what it's made of: [behaviour, weight, seconds]
function idleMenu(D) {
  const p = (a) => (D.mix.find((m) => m.a === a) || { p: 0 }).p / 100, out = [['look', 2, 2.2]];
  if (D.plan === 'quad') out.push(['sit', 2, 2.4], ['sniff', 1.5 + p('dog') * 3, 2], ['yawn', 1, 1.6], ['bow', .4 + (p('dog') + p('fox') + p('bunny')) * 3, 1.5], ['scratch', .3 + (p('dog') + p('bear') + p('bunny')) * 3, 1.6], ['groom', .3 + (p('cat') + p('fox')) * 3.5, 2.2], ['tailchase', p('dog') * 3 + (D.cute ? 1 : 0), 2.2]);
  if (D.plan === 'biped') out.push(['wave', .5 + p('human') * 3, 1.6], ['stretch', 1.2, 1.8], ['yawn', 1, 1.6]);
  if (D.plan === 'arach') out.push(['tap', 2, 1.8], ['groom', 1.6, 2]);
  if (D.plan === 'quad' && (p('lizard') + p('frog') > 0)) out.push(['taste', (p('lizard') + p('frog')) * 3, 1.2]);
  if (D.plan === 'serpent') out.push(['taste', 3, 1.4], ['yawn', .6, 1.4]);
  if (D.plan === 'centi') out.push(['sniff', 2, 2], ['taste', .8, 1.2]);
  return out;
}
window.BEAST = { ANIMALS, ORDER, KINGDOMS, resolveKingdoms, LOOKS, WARDROBE, wearable, design, draw, mulberry, abilities, idleMenu };
})();
