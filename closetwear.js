// More clothes for Locin's closet: long garments that run most of the way down his body (each with a
// matching hood), lots more hats, and lots more things for the end of his tail. Loaded after outfit.js;
// it adds to TOPS, HEADWEAR and TAILWEAR. All original designs.

// ---------------------------------------------------------------- long garments
// Each one is a top (so the hood and hoodie match) with a `long` part drawn along his body.
// long: { len: how far down his body (0–1), base, alt (second colour), pattern, details[] }
const LONGWEAR = {
  rugby: { name: 'Rugby polo', coat: '#1d2f5c', coatLight: '#3d5a9a', coatShade: '#0f1a36', coatShine: 'rgba(230,235,255,.7)', lining: '#f2c14e', string: '#f4f1e6', clasp: '#f4f1e6',
    long: { len: 0.84, base: '#1d2f5c', alt: '#f2c14e', pattern: 'bands', band: 13, details: ['placket', 'cuff'] } },
  longhood: { name: 'Long-line hoodie', coat: '#9a9aa3', coatLight: '#c9c9d1', coatShade: '#6d6d76', coatShine: 'rgba(255,255,255,.6)', lining: '#e8e8ee', string: '#f4f4f8', clasp: '#d9d9e0',
    long: { len: 0.74, base: '#9a9aa3', alt: '#86868f', pattern: 'heather', details: ['pocket', 'cuff'] } },
  trench: { name: 'Trench coat', coat: '#b98b55', coatLight: '#d8b27f', coatShade: '#8a6337', coatShine: 'rgba(255,240,215,.6)', lining: '#7a2e2e', string: '#3b2a1c', clasp: '#3b2a1c',
    long: { len: 0.88, base: '#b98b55', alt: '#a27443', pattern: 'twill', details: ['buttons', 'tie', 'hem'] } },
  varsity: { name: 'Varsity jacket', coat: '#1f6b45', coatLight: '#3f9a6c', coatShade: '#124128', coatShine: 'rgba(255,255,255,.55)', lining: '#f1e7cf', string: '#f1e7cf', clasp: '#f1e7cf',
    long: { len: 0.56, base: '#1f6b45', alt: '#f1e7cf', pattern: 'plain', details: ['letter', 'rib'] } },
  pjs: { name: 'Star pyjamas', coat: '#283a7a', coatLight: '#4a62b8', coatShade: '#16224d', coatShine: 'rgba(220,230,255,.6)', lining: '#f7d65a', string: '#f7d65a', clasp: '#f7d65a',
    long: { len: 0.95, base: '#283a7a', alt: '#f7d65a', pattern: 'stars', details: ['cuff'] } },
  fairisle: { name: 'Fair-isle sweater', coat: '#b3312c', coatLight: '#d9584f', coatShade: '#7c1f1b', coatShine: 'rgba(255,230,225,.5)', lining: '#f2e8d4', string: '#f2e8d4', clasp: '#f2e8d4',
    long: { len: 0.62, base: '#b3312c', alt: '#f2e8d4', alt2: '#1f4f3a', pattern: 'fairisle', details: ['rib'] } },
  tiedye: { name: 'Tie-dye tee', coat: '#e64e9c', coatLight: '#ff8cc6', coatShade: '#a82e6c', coatShine: 'rgba(255,255,255,.6)', lining: '#ffe45c', string: '#ffffff', clasp: '#ffffff',
    long: { len: 0.5, base: '#e64e9c', alt: '#ffe45c', alt2: '#3fc6e8', pattern: 'swirl', details: [] } },
  raincoat: { name: 'Rain slicker', coat: '#f2c41c', coatLight: '#ffe36b', coatShade: '#b88d06', coatShine: 'rgba(255,255,255,.95)', lining: '#1d4f7a', string: '#1d4f7a', clasp: '#3b3b3b',
    long: { len: 0.8, base: '#f2c41c', alt: '#d9a90c', pattern: 'gloss', details: ['toggles', 'hem'] } },
  robe: { name: 'Fluffy bathrobe', coat: '#f3b6c8', coatLight: '#ffd9e4', coatShade: '#c98399', coatShine: 'rgba(255,255,255,.7)', lining: '#ffffff', string: '#ffffff', clasp: '#ffffff',
    long: { len: 0.82, base: '#f3b6c8', alt: '#e79fb4', pattern: 'terry', details: ['tie', 'cuff'] } },
  track: { name: 'Track suit', coat: '#16161c', coatLight: '#3c3c48', coatShade: '#08080b', coatShine: 'rgba(220,220,255,.8)', lining: '#e0302a', string: '#ffffff', clasp: '#c8c8d0',
    long: { len: 0.9, base: '#16161c', alt: '#e0302a', pattern: 'sidestripe', details: ['zip', 'cuff'] } },
  camo: { name: 'Camo jacket', coat: '#5d6b3b', coatLight: '#83935a', coatShade: '#3b4524', coatShine: 'rgba(240,255,220,.4)', lining: '#c9b98a', string: '#c9b98a', clasp: '#c9b98a',
    long: { len: 0.6, base: '#5d6b3b', alt: '#3b4524', alt2: '#a79a6a', pattern: 'camo', details: ['pocket'] } },
  checker: { name: 'Checkerboard knit', coat: '#f2f0ea', coatLight: '#ffffff', coatShade: '#c9c6bd', coatShine: 'rgba(255,255,255,.9)', lining: '#16161c', string: '#16161c', clasp: '#16161c',
    long: { len: 0.7, base: '#f2f0ea', alt: '#16161c', pattern: 'checks', details: ['rib'] } },
  denim: { name: 'Denim overcoat', coat: '#3b5f8c', coatLight: '#6489b8', coatShade: '#233d5e', coatShine: 'rgba(230,240,255,.6)', lining: '#d98c3a', string: '#d98c3a', clasp: '#c9cbd0',
    long: { len: 0.78, base: '#3b5f8c', alt: '#d98c3a', pattern: 'denim', details: ['buttons', 'stitch'] } },
  cloud: { name: 'Cloud puffer', coat: '#cfe6ff', coatLight: '#ffffff', coatShade: '#98bde6', coatShine: 'rgba(255,255,255,1)', lining: '#ffb4d9', string: '#ffffff', clasp: '#ffffff',
    long: { len: 0.72, base: '#cfe6ff', alt: '#b6d5f7', pattern: 'puff', details: ['hem'] } },
  velour: { name: 'Velour tracksuit', coat: '#e86aa8', coatLight: '#ffa3cf', coatShade: '#a83c76', coatShine: 'rgba(255,230,245,.9)', lining: '#ffe0ef', string: '#ffffff', clasp: '#f4e6ff',
    long: { len: 0.92, base: '#e86aa8', alt: '#ffc2e0', pattern: 'velvet', details: ['zip', 'gems', 'cuff'] } },
  flannel: { name: 'Flannel shirt', coat: '#a8262b', coatLight: '#d6454a', coatShade: '#6e1418', coatShine: 'rgba(255,220,220,.4)', lining: '#1a1a1f', string: '#f2e8d4', clasp: '#d8d0c0',
    long: { len: 0.6, base: '#a8262b', alt: '#1a1a1f', pattern: 'plaid', details: ['buttons', 'cuff'] } },
  fleece: { name: 'Trail fleece', coat: '#2f8f86', coatLight: '#5fc2b7', coatShade: '#1c5a54', coatShine: 'rgba(240,255,250,.5)', lining: '#f2a93b', string: '#16161c', clasp: '#16161c',
    long: { len: 0.66, base: '#2f8f86', alt: '#16161c', alt2: '#f2a93b', pattern: 'fleece', details: ['zip', 'panel', 'cuff'] } },
  prairie: { name: 'Prairie smock', coat: '#f1e4cc', coatLight: '#ffffff', coatShade: '#cbb894', coatShine: 'rgba(255,255,255,.8)', lining: '#c9a7d8', string: '#c9a7d8', clasp: '#c9a7d8',
    long: { len: 0.78, base: '#f1e4cc', alt: '#c94f6d', alt2: '#6f9a5a', pattern: 'calico', details: ['lace'] } },
};
for (const [k, v] of Object.entries(LONGWEAR)) TOPS[k] = Object.assign({ pattern: 'none' }, v);

// Every hoodie comes in three lengths: crop (the original: a big slouchy hoodie on his neck), half (down to the
// middle of his body) and full (all the way down to the end of his tail). o.len picks one; the long garments
// above default to their own length.
const HOODIE_LENS = { crop: 0, half: 0.5, full: 0.97 };
function hoodieLen(o) {
  if (!o || !o.top) return 0;
  if (o.len && o.len in HOODIE_LENS) return HOODIE_LENS[o.len] * (o.len === 'full' && o.tail ? 0.94 : 1);
  return LONGWEAR[o.top] ? LONGWEAR[o.top].long.len : 0;
}
// the body part of a classic hoodie, made from its own colours
const SHORT_PATTERN = { none: 'gloss', quilt: 'puff', neon: 'neonline', stripes: 'bands', jersey: 'jerseystripe' };
function longSpec(top) {
  if (LONGWEAR[top]) return LONGWEAR[top];
  const T = TOPS[top]; if (!T) return null;
  return (longSpec.cache[top] = longSpec.cache[top] || { long: { len: 0.5, base: T.coat, alt: T.accent || T.coatShade, alt2: T.trim || T.coatLight, pattern: SHORT_PATTERN[T.pattern] || 'plain', band: 9, details: ['cuff'] } });
}
longSpec.cache = {};

// a point along a run of body points, at fraction u of its length, and the normal there
function lwFrame(pts, cum, total, u) {
  const d = u * total; let i = 1; while (i < pts.length - 1 && cum[i] < d) i++;
  const a = pts[i - 1], b = pts[i], k = cum[i] > cum[i - 1] ? (d - cum[i - 1]) / (cum[i] - cum[i - 1]) : 0;
  const x = a.x + (b.x - a.x) * k, y = a.y + (b.y - a.y) * k, r = a.r + (b.r - a.r) * k;
  const n = perp([a.x, a.y], [b.x, b.y]);
  return { x, y, r, n };
}
// The long part of a garment, along body points pts (neck end first). face: which way he faces.
function drawLongwear(ctx, pts, top, t, face, opts = {}) {
  const G = longSpec(top); if (!G || pts.length < 3) return;
  const L = Object.assign({}, G.long, opts.len ? { len: opts.len } : {}, window.TOP_WAY ? { base: window.TOP_WAY } : {});
  const flare = opts.flare || 0;
  if (flare && pts.length > 2) {   // start a little up under the hoodie so no fur shows at the seam
    const a = pts[0], b = pts[1], l = Math.hypot(a.x - b.x, a.y - b.y) || 1;
    pts = [{ x: a.x + (a.x - b.x) / l * 7, y: a.y + (a.y - b.y) / l * 7, r: a.r, z: a.z }].concat(pts);
  }
  // how much of him it covers (by length), and a little looser than his fur
  let cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
  const full = cum[cum.length - 1], cover = full * L.len + (flare ? 7 : 0);
  let n = 1; while (n < pts.length && cum[n] <= cover) n++;
  // it comes out from under the hoodie wide, then settles snug around him
  const run = pts.slice(0, Math.min(pts.length, n + 1)).map((p, i) => ({ x: p.x, y: p.y, r: (p.r || 3) + 1.7 + flare * Math.max(0, 1 - cum[i] / 34) ** 2, z: p.z }));
  if (run.length < 2) return;
  cum = cum.slice(0, run.length); const total = cum[cum.length - 1] || 1;
  const nn = run.map((p, i) => perp([run[Math.max(0, i - 1)].x, run[Math.max(0, i - 1)].y], [run[Math.min(run.length - 1, i + 1)].x, run[Math.min(run.length - 1, i + 1)].y]));
  // which side is his back (up) at each point: the normal pointing up-ish
  const up = nn.map((v) => (v[1] < 0 ? 1 : -1));
  const Lp = run.map((p, i) => off([p.x, p.y], nn[i], p.r)), Rp = run.map((p, i) => off([p.x, p.y], nn[i], -p.r));
  const outline = () => {
    ctx.beginPath(); ctx.moveTo(Lp[0][0], Lp[0][1]);
    for (let i = 1; i < run.length; i++) { const m = mid(Lp[i - 1], Lp[i]); ctx.quadraticCurveTo(Lp[i - 1][0], Lp[i - 1][1], m[0], m[1]); }
    ctx.lineTo(Lp[run.length - 1][0], Lp[run.length - 1][1]); ctx.lineTo(Rp[run.length - 1][0], Rp[run.length - 1][1]);
    for (let i = run.length - 2; i >= 0; i--) { const m = mid(Rp[i + 1], Rp[i]); ctx.quadraticCurveTo(Rp[i + 1][0], Rp[i + 1][1], m[0], m[1]); }
    ctx.lineTo(Rp[0][0], Rp[0][1]); ctx.closePath();
  };
  const at = (u, v) => { const f = lwFrame(run, cum, total, Math.max(0, Math.min(1, u))); const sgn = f.n[1] < 0 ? 1 : -1; return [f.x + f.n[0] * f.r * v * sgn, f.y + f.n[1] * f.r * v * sgn, f]; };   // v: +1 his back, -1 his belly
  const quad = (u0, u1, v0 = -1.15, v1 = 1.15) => { const a = at(u0, v0), b = at(u0, v1), c = at(u1, v1), d = at(u1, v0); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(c[0], c[1]); ctx.lineTo(d[0], d[1]); ctx.closePath(); };
  const rnd = (s) => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

  ctx.save();
  // only part of it (the part of him on one side of a window)? clip to that stretch
  if (opts.idx) {
    const sh = run.length - pts.length + (flare ? 0 : 0), i0 = Math.max(0, opts.idx[0] + (flare && opts.idx[0] > 0 ? 1 : 0)), i1 = Math.min(run.length - 1, opts.idx[1] + (flare ? 1 : 0));
    if (i0 >= run.length - 1 || i1 <= i0) { ctx.restore(); return; }
    const A = [], B = [];
    for (let i = i0; i <= i1; i++) { A.push(off([run[i].x, run[i].y], nn[i], run[i].r + 2.5)); B.push(off([run[i].x, run[i].y], nn[i], -run[i].r - 2.5)); }
    ctx.beginPath(); A.forEach((q, k) => (k ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]))); for (let k = B.length - 1; k >= 0; k--) ctx.lineTo(B[k][0], B[k][1]); ctx.closePath(); ctx.clip();
  }
  outline(); ctx.fillStyle = L.base; ctx.fill();
  ctx.save(); outline(); ctx.clip();
  const P = L.pattern, du = 1 / Math.max(4, total / 5);
  if (P === 'bands') { const bw = (L.band || 12) / total; for (let u = 0, k = 0; u < 1; u += bw, k++) if (k % 2) { ctx.fillStyle = L.alt; quad(u, Math.min(1, u + bw)); ctx.fill(); } }
  else if (P === 'heather') { for (let i = 0; i < total * 1.6; i++) { const p = at(rnd(i), rnd(i + 99) * 2 - 1); ctx.fillStyle = i % 2 ? L.alt : 'rgba(255,255,255,.18)'; ctx.fillRect(p[0], p[1], 1, 1); } }
  else if (P === 'twill') { ctx.strokeStyle = L.alt; ctx.lineWidth = 0.6; for (let u = 0; u < 1; u += 3 / total) { const a = at(u, -1.2), b = at(u + 6 / total, 1.2); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); } }
  else if (P === 'stars') { for (let i = 0; i < total / 9; i++) { const p = at((i + 0.5) / (total / 9), ((i * 0.618) % 1) * 1.6 - 0.8); ctx.fillStyle = L.alt; ctx.beginPath(); for (let k = 0; k < 10; k++) { const a = (k / 10) * Math.PI * 2 + i, r = k % 2 ? 0.9 : 2.2; ctx.lineTo(p[0] + Math.cos(a) * r, p[1] + Math.sin(a) * r); } ctx.closePath(); ctx.fill(); }
    ctx.fillStyle = 'rgba(255,255,255,.5)'; for (let i = 0; i < total / 4; i++) { const p = at(rnd(i + 7), rnd(i + 3) * 2 - 1); ctx.fillRect(p[0], p[1], 0.8, 0.8); } }
  else if (P === 'fairisle') { const bw = 16 / total; for (let u = 0.05; u < 1; u += bw * 1.6) { ctx.fillStyle = L.alt; quad(u, u + bw); ctx.fill(); ctx.fillStyle = L.alt2;
      for (let k = 0; k < 7; k++) { const v = -1 + (k + 0.5) * (2 / 7); const p = at(u + bw / 2, v); ctx.beginPath(); ctx.moveTo(p[0], p[1] - 2.4); ctx.lineTo(p[0] + 2.4, p[1]); ctx.lineTo(p[0], p[1] + 2.4); ctx.lineTo(p[0] - 2.4, p[1]); ctx.closePath(); ctx.fill(); }
      ctx.fillStyle = L.alt; for (let k = 0; k < 9; k++) { const p = at(u + bw * 1.25, -1 + k * 0.25); ctx.fillRect(p[0] - 0.8, p[1] - 0.8, 1.6, 1.6); } } }
  else if (P === 'swirl') { const cols = [L.alt, L.alt2, L.base]; for (let i = 0; i < total / 7; i++) { const p = at(rnd(i * 3), rnd(i * 5) * 2 - 1); const g = ctx.createRadialGradient(p[0], p[1], 0, p[0], p[1], 9); g.addColorStop(0, cols[i % 3]); g.addColorStop(0.5, cols[(i + 1) % 3] + 'aa'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p[0], p[1], 9, 0, 7); ctx.fill(); } }
  else if (P === 'gloss') { /* shiny: a long highlight is added below */ }
  else if (P === 'velvet') { for (let u = 0; u < 1; u += 6 / total) { const a = at(u, 0.75), b = at(u + 3 / total, -0.6); const g2 = ctx.createLinearGradient(a[0], a[1], b[0], b[1]); g2.addColorStop(0, 'rgba(255,255,255,.18)'); g2.addColorStop(1, 'rgba(255,255,255,0)'); ctx.strokeStyle = g2; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
    ctx.strokeStyle = L.alt; ctx.lineWidth = 1.1; ctx.beginPath(); for (let u = 0; u <= 1.001; u += du) { const p = at(u, -0.95); u ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); } ctx.stroke(); }
  else if (P === 'plaid') { const bw = 9 / total; for (let u = 0, k = 0; u < 1; u += bw, k++) if (k % 2 === 0) { ctx.fillStyle = 'rgba(26,26,31,.55)'; quad(u, Math.min(1, u + bw * 0.6)); ctx.fill(); }
    for (const v of [-0.7, 0, 0.7]) { ctx.strokeStyle = 'rgba(26,26,31,.5)'; ctx.lineWidth = 2.4; ctx.beginPath(); for (let u = 0; u <= 1.001; u += du) { const p = at(u, v); u ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); } ctx.stroke(); }
    ctx.strokeStyle = 'rgba(242,232,212,.35)'; ctx.lineWidth = 0.5; for (let u = 4.5 / total; u < 1; u += 18 / total) { const a = at(u, -1.2), b = at(u, 1.2); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); } }
  else if (P === 'fleece') { for (let i = 0; i < total * 2.2; i++) { const p = at(rnd(i + 3), rnd(i + 77) * 2 - 1); ctx.fillStyle = i % 2 ? 'rgba(255,255,255,.14)' : 'rgba(0,0,0,.1)'; ctx.beginPath(); ctx.arc(p[0], p[1], 0.9, 0, 7); ctx.fill(); }
    ctx.fillStyle = L.alt; quad(0, 0.28, -1.3, -0.25); ctx.fill(); }
  else if (P === 'calico') { const cols = [L.alt, L.alt2, '#e9b44c']; for (let i = 0; i < total / 3; i++) { const p = at(rnd(i * 5 + 2), rnd(i * 9 + 4) * 2 - 1); ctx.fillStyle = cols[i % 3]; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.arc(p[0] + Math.cos(k * 1.57) * 1.1, p[1] + Math.sin(k * 1.57) * 1.1, 0.8, 0, 7); ctx.fill(); } } }
  else if (P === 'neonline') { ctx.save(); ctx.strokeStyle = L.alt; ctx.shadowColor = L.alt; ctx.shadowBlur = 4; ctx.lineWidth = 1; ctx.beginPath(); for (let u = 0; u <= 1.001; u += du) { const p = at(u, 0.55); u ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); } ctx.stroke();
    for (let u = 0.1; u < 1; u += 22 / total) { const a = at(u, 0.55), b = at(u + 4 / total, -0.2); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); } ctx.restore(); }
  else if (P === 'jerseystripe') { for (const v of [0.62, 0.38]) { ctx.strokeStyle = v > 0.5 ? (L.alt2 || '#fff') : L.alt; ctx.lineWidth = 1.6; ctx.beginPath(); for (let u = 0; u <= 1.001; u += du) { const p = at(u, v); u ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); } ctx.stroke(); } }
  else if (P === 'terry') { for (let i = 0; i < total * 1.2; i++) { const p = at(rnd(i + 1), rnd(i + 51) * 2 - 1); ctx.fillStyle = i % 3 ? L.alt : 'rgba(255,255,255,.45)'; ctx.beginPath(); ctx.arc(p[0], p[1], 0.9, 0, 7); ctx.fill(); } }
  else if (P === 'sidestripe') { ctx.strokeStyle = L.alt; ctx.lineWidth = 2.2; ctx.beginPath(); for (let u = 0; u <= 1.001; u += du) { const p = at(u, 0.1); u ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); } ctx.stroke();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 0.7; ctx.beginPath(); for (let u = 0; u <= 1.001; u += du) { const p = at(u, -0.18); u ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); } ctx.stroke(); }
  else if (P === 'camo') { const cols = [L.alt, L.alt2, '#2b2f1c']; for (let i = 0; i < total / 5; i++) { const p = at(rnd(i * 7 + 1), rnd(i * 11 + 2) * 2.4 - 1.2); ctx.fillStyle = cols[i % 3]; ctx.beginPath(); for (let k = 0; k < 7; k++) { const a = (k / 7) * Math.PI * 2, r = 3 + rnd(i * 13 + k) * 3.2; ctx.lineTo(p[0] + Math.cos(a) * r, p[1] + Math.sin(a) * r * 0.75); } ctx.closePath(); ctx.fill(); } }
  else if (P === 'checks') { const cw = 6 / total; for (let u = 0, a = 0; u < 1; u += cw, a++) for (let k = 0; k < 4; k++) if ((a + k) % 2) { ctx.fillStyle = L.alt; quad(u, Math.min(1, u + cw), -1.2 + k * 0.6, -1.2 + (k + 1) * 0.6); ctx.fill(); } }
  else if (P === 'denim') { ctx.strokeStyle = 'rgba(255,255,255,.12)'; ctx.lineWidth = 0.5; for (let u = 0; u < 1; u += 1.6 / total) { const a = at(u, -1.2), b = at(u + 2 / total, 1.2); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); } }
  else if (P === 'puff') { for (let u = 0, k = 0; u < 1; u += 10 / total, k++) { quad(u, u + 10 / total, -1.25, 1.25); const a = at(u + 5 / total, 0.45); const g = ctx.createRadialGradient(a[0], a[1], 0, a[0], a[1], 9); g.addColorStop(0, 'rgba(255,255,255,.85)'); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = L.alt; ctx.lineWidth = 1.1; const s0 = at(u, -1.2), s1 = at(u, 1.2); ctx.beginPath(); ctx.moveTo(s0[0], s0[1]); ctx.lineTo(s1[0], s1[1]); ctx.stroke(); } }
  // round shading: light along his back, shadow along his belly
  for (let u = 0; u < 1; u += du) {
    const a = at(u, 1.2), b = at(u, -1.2); const g = ctx.createLinearGradient(a[0], a[1], b[0], b[1]);
    g.addColorStop(0, P === 'gloss' ? 'rgba(255,255,255,.55)' : 'rgba(255,255,255,.22)'); g.addColorStop(0.3, 'rgba(255,255,255,0)'); g.addColorStop(0.62, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(20,10,30,.38)');
    ctx.fillStyle = g; quad(u - du * 0.02, Math.min(1, u + du * 1.02), -1.3, 1.3); ctx.fill();
  }
  if (typeof RS !== 'undefined' && RS.garmentFolds) RS.garmentFolds(ctx, at, total);
  if (P === 'gloss') { ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 1.3; ctx.beginPath(); for (let u = 0.04; u <= 0.96; u += du) { const p = at(u, 0.62); u > 0.05 ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); } ctx.stroke(); }
  // details
  const D = L.details || [];
  const line = (v, u0, u1, col, w, dash) => { ctx.strokeStyle = col; ctx.lineWidth = w; if (dash) ctx.setLineDash(dash); ctx.beginPath(); for (let u = u0; u <= u1 + 1e-3; u += du / 2) { const p = at(u, v); u === u0 ? ctx.moveTo(p[0], p[1]) : ctx.lineTo(p[0], p[1]); } ctx.stroke(); ctx.setLineDash([]); };
  const dot = (u, v, r, col) => { const p = at(u, v); ctx.beginPath(); ctx.arc(p[0], p[1], r, 0, 7); ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 0.4; ctx.stroke(); };
  if (D.includes('placket')) { ctx.fillStyle = '#f4f1e6'; quad(0, 26 / total, 0.15, 0.55); ctx.fill(); for (const u of [6, 13, 20]) dot(u / total, 0.35, 0.9, '#d8d2c0'); }
  if (D.includes('buttons')) for (let u = 10 / total; u < 0.75; u += 16 / total) { dot(u, 0.55, 1.1, '#3b2a1c'); dot(u, 0.05, 1.1, '#3b2a1c'); }
  if (D.includes('stitch')) { line(0.8, 0, 1, '#d98c3a', 0.5, [1.5, 1.5]); line(-0.8, 0, 1, '#d98c3a', 0.5, [1.5, 1.5]); }
  if (D.includes('zip')) { line(0.45, 0, 0.6, '#c8c8d0', 1); }
  if (D.includes('pocket')) { const u0 = 0.32, u1 = u0 + 18 / total; ctx.fillStyle = 'rgba(0,0,0,.12)'; quad(u0, u1, -0.2, 0.55); ctx.fill(); line(0.55, u0, u1, 'rgba(0,0,0,.3)', 0.6); line(-0.2, u0, u1, 'rgba(0,0,0,.3)', 0.6); }
  if (D.includes('toggles')) for (let u = 12 / total; u < 0.7; u += 18 / total) { const p = at(u, 0.35); ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(Math.atan2(p[2].n[1], p[2].n[0])); ctx.fillStyle = '#3b3b3b'; ctx.fillRect(-2.4, -0.8, 4.8, 1.6); ctx.restore(); }
  if (D.includes('gems')) { for (let k = 0; k < 7; k++) { const p = at(0.08 + k * 0.025, 0.3 + Math.sin(k) * 0.15); ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(p[0], p[1], 0.9, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(200,230,255,.9)'; ctx.fillRect(p[0] - 0.2, p[1] - 1.6, 0.4, 3.2); } }
  if (D.includes('panel')) { line(0.05, 0, 0.6, 'rgba(0,0,0,.35)', 0.6, [1.2, 1.2]); }
  if (D.includes('lace')) { const p0 = 1 - 4 / total; for (let k = 0; k < 9; k++) { const p = at(p0 + 2 / total, -1 + k * 0.25); ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(p[0], p[1], 1.2, 0, 7); ctx.fill(); } }
  if (D.includes('letter')) { const p = at(0.3, 0.3); ctx.font = '900 9px Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = 2.4; ctx.strokeStyle = L.alt; ctx.strokeText('L', p[0], p[1]); ctx.fillStyle = '#b3312c'; ctx.fillText('L', p[0], p[1]); }
  if (D.includes('tie')) { const u = 0.42, a = at(u, -1.2), b = at(u, 1.2); ctx.strokeStyle = L.alt === '#a27443' ? '#8a6337' : '#ffffff'; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
    const k = at(u, -1.25); ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(k[0], k[1]); ctx.quadraticCurveTo(k[0] - 3, k[1] + 6, k[0] - 1, k[1] + 10 + Math.sin(t * 2) * 1); ctx.moveTo(k[0], k[1]); ctx.quadraticCurveTo(k[0] + 3, k[1] + 5, k[0] + 3, k[1] + 9); ctx.stroke(); }
  ctx.restore();
  // ribbed cuff / hem at the end
  if (D.includes('cuff') || D.includes('rib') || D.includes('hem')) {
    const w = (D.includes('hem') ? 3 : 5) / total; ctx.save(); outline(); ctx.clip();
    ctx.fillStyle = D.includes('hem') ? 'rgba(0,0,0,.18)' : (L.alt || L.base); quad(1 - w, 1.01, -1.4, 1.4); ctx.fill();
    if (!D.includes('hem')) { ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = 0.5; for (let k = 0; k < 9; k++) { const a = at(1 - w, -1 + k * 0.25), b = at(1, -1 + k * 0.25); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); } }
    if (D.includes('rib')) { ctx.fillStyle = L.alt; quad(0, 4 / total, -1.4, 1.4); ctx.fill(); }
    ctx.restore();
  }
  outline(); ctx.strokeStyle = C.line; ctx.lineWidth = 1.1; ctx.stroke();
  ctx.restore();
}

// ---------------------------------------------------------------- styles: whole looks that hang together
const STYLES = {
  y2k: { name: 'Y2K', top: 'puffer', len: 'half', eyes: 'shield', ears: 'butterflies', neck: 'rhinestones', tail: 'moon', tailColor: '#e8e8f0' },
  emo: { name: 'Emo', top: 'emo', len: 'half', ears: 'cuffs', neck: 'choker', belt: 'studded', chain: true, tail: 'hightop', tailColor: '#16161c' },
  blade99: { name: '90s Rollerblader', top: 'jersey', len: 'half', eyes: 'wrap', head: 'visor', headColor: '#7a3cc4', neck: 'ballchain', belt: 'checker', chain: true, tail: 'skate', tailColor: '#1f8f8c' },
  cybergoth: { name: 'Cyber Goth', top: 'cyber', len: 'full', eyes: 'goggles', ears: 'neon', neck: 'spikes', belt: 'chain', tail: 'moon', tailColor: '#16161c' },
  hippie: { name: 'Hippie', top: 'tiedye', len: 'half', eyes: 'ovals', head: 'flowers', headColor: '#ff8ab3', headColor2: '#ffe45c', neck: 'ballchain', tail: 'clog', tailColor: '#8a5a32' },
  gorpcore: { name: 'Gorpcore', top: 'fleece', eyes: 'wrap', head: 'bucket', headColor: '#d9c9a8', headColor2: '#5a6a3a', belt: 'grommet', tail: 'trail', tailColor: '#f2a93b' },
  juicy: { name: 'Juicy Girl', top: 'velour', len: 'full', eyes: 'shield', head: 'visor', headColor: '#ffffff', neck: 'rhinestones', ears: 'butterflies', tail: 'shearling', tailColor: '#c9a47a' },
  grunge: { name: 'Grunge', top: 'flannel', len: 'half', head: 'beanie', headColor: '#2a2a30', headColor2: '#2a2a30', neck: 'ballchain', belt: 'studded', tail: 'boot', tailColor: '#2b2b2b' },
  academia: { name: 'Oxford Bae', top: 'trench', eyes: 'ovals', head: 'beret', headColor: '#3b2a1c', tail: 'boot', tailColor: '#3b2414' },
  skater: { name: 'Skater', top: 'longhood', len: 'half', head: 'beanie', headColor: '#c65a2e', headColor2: '#efe3cc', belt: 'checker', chain: true, tail: 'hightop', tailColor: '#16161c' },
  preppy: { name: 'Preppy', top: 'rugby', len: 'half', head: 'sailor', headColor: '#ffffff', headColor2: '#1d2f5c', neck: 'ballchain', tail: 'hightop', tailColor: '#1d2f5c' },
  rave: { name: 'Rave Kid', top: 'checker', len: 'half', eyes: 'shield', head: 'headphones', headColor: '#16161c', headColor2: '#39ff14', ears: 'neon', neck: 'kandi', tail: 'moon', tailColor: '#ff2fd2' },
  cottagecore: { name: 'Cottagecore', top: 'prairie', head: 'flowers', headColor: '#ffffff', headColor2: '#ffb4c8', neck: 'ballchain', tail: 'ballet', tailColor: '#ffc6d6' },
  classic: { name: 'Classic', top: 'patent' },
};

// ---------------------------------------------------------------- more hats (head frame: his head is a circle of r 13.5 at 0,0; v = facing −1…1)
const MORE_HATS = { cowboy: 'Cowboy hat', tophat: 'Top hat', crown: 'Little crown', beret: 'Beret', propeller: 'Propeller cap', headphones: 'Headphones', bandana: 'Bandana', flowers: 'Flower crown', halo: 'Halo', party: 'Party hat', wizard: 'Wizard hat', chef: 'Chef’s hat', frog: 'Frog hat', sailor: 'Sailor cap' };
Object.assign(HEADWEAR, MORE_HATS);
const _drawHeadwear = drawHeadwear;
drawHeadwear = function (ctx, kind, v, t, color, color2) {
  if (!MORE_HATS[kind]) return _drawHeadwear(ctx, kind, v, t, color, color2);
  const cx = 1.0 * v, s = Math.sign(v) || 1, av = Math.abs(v), line = C.line;
  const fillS = (col, lw = 1.1) => { ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = line; ctx.lineWidth = lw; ctx.stroke(); };
  const c1 = color, c2 = color2;
  if (kind === 'cowboy') { const c = c1 || '#8a5a32', b = c2 || '#3b2414';
    ctx.beginPath(); ctx.ellipse(cx, -9, 25, 6.5, 0, Math.PI, 0); ctx.quadraticCurveTo(cx + 27, -14, cx + 25, -9); fillS(rShadeO(c, -0.2));
    ctx.beginPath(); ctx.moveTo(cx - 12, -9); ctx.bezierCurveTo(cx - 14, -22, cx - 9, -28, cx - 3, -24); ctx.quadraticCurveTo(cx, -21, cx + 3, -24); ctx.bezierCurveTo(cx + 9, -28, cx + 14, -22, cx + 12, -9); ctx.closePath(); fillS(hatShade(ctx, cx - 10, -27, cx + 10, -9, c), 1.2);
    ctx.fillStyle = b; ctx.beginPath(); ctx.moveTo(cx - 12.4, -13); ctx.quadraticCurveTo(cx, -15, cx + 12.4, -13); ctx.lineTo(cx + 12, -10); ctx.quadraticCurveTo(cx, -12, cx - 12, -10); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(cx - 26, -10); ctx.quadraticCurveTo(cx - 24, -4, cx, -3.5); ctx.quadraticCurveTo(cx + 24, -4, cx + 26, -10); ctx.quadraticCurveTo(cx, -7, cx - 26, -10); fillS(hatShade(ctx, 0, -10, 0, -3, c));
    ctx.fillStyle = '#e8c46a'; ctx.beginPath(); ctx.arc(cx + 6 * v, -11.5, 1.4, 0, 7); ctx.fill(); return; }
  if (kind === 'tophat') { const c = c1 || '#1a1820', b = c2 || '#c4202f';
    ctx.beginPath(); ctx.ellipse(cx, -8, 19, 4.5, 0, 0, 7); fillS(rShadeO(c, 0.05));
    ctx.beginPath(); ctx.moveTo(cx - 11, -8); ctx.lineTo(cx - 12, -34); ctx.quadraticCurveTo(cx, -37, cx + 12, -34); ctx.lineTo(cx + 11, -8); ctx.quadraticCurveTo(cx, -6, cx - 11, -8); fillS(hatShade(ctx, cx - 12, 0, cx + 12, 0, c), 1.2);
    ctx.beginPath(); ctx.ellipse(cx, -34, 12, 2.8, 0, 0, 7); fillS(rShadeO(c, 0.15), 0.9);
    ctx.fillStyle = b; ctx.beginPath(); ctx.moveTo(cx - 11.2, -15); ctx.quadraticCurveTo(cx, -13, cx + 11.2, -15); ctx.lineTo(cx + 11, -10); ctx.quadraticCurveTo(cx, -8, cx - 11, -10); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.22)'; ctx.fillRect(cx - 8 + 4 * v, -32, 2.2, 16); return; }
  if (kind === 'crown') { const c = c1 || '#f2c14e';
    ctx.beginPath(); ctx.moveTo(cx - 11, -10); ctx.lineTo(cx - 12, -24); ctx.lineTo(cx - 6, -17); ctx.lineTo(cx, -27); ctx.lineTo(cx + 6, -17); ctx.lineTo(cx + 12, -24); ctx.lineTo(cx + 11, -10); ctx.quadraticCurveTo(cx, -8, cx - 11, -10); fillS(hatShade(ctx, cx - 10, -26, cx + 10, -10, c));
    for (const [x, y, col] of [[-12, -24, '#c4202f'], [0, -27, '#3f7fbd'], [12, -24, '#1f8f8c']]) { ctx.beginPath(); ctx.arc(cx + x, y, 1.8, 0, 7); fillS(col, 0.6); }
    ctx.fillStyle = '#c4202f'; ctx.beginPath(); ctx.arc(cx + 5 * v, -13, 1.8, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.fillRect(cx - 9, -14, 2, 3); return; }
  if (kind === 'beret') { const c = c1 || '#c4202f';
    ctx.beginPath(); ctx.ellipse(cx - 3 * s, -16, 17, 8, -0.18 * s, 0, 7); fillS(hatShade(ctx, cx - 14, -24, cx + 14, -8, c), 1.2);
    ctx.beginPath(); ctx.moveTo(cx - 12, -10); ctx.quadraticCurveTo(cx, -7, cx + 12, -10); ctx.strokeStyle = rShadeO(c, -0.35); ctx.lineWidth = 2.2; ctx.stroke();
    ctx.strokeStyle = line; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(cx - 3 * s, -24); ctx.lineTo(cx - 2 * s, -27); ctx.stroke(); return; }
  if (kind === 'propeller') { const a = c1 || '#e0302a', b = c2 || '#2f6fb3';
    ctx.beginPath(); ctx.moveTo(cx - 14, -6); ctx.bezierCurveTo(cx - 15, -19, cx - 7, -22, cx, -22); ctx.bezierCurveTo(cx + 7, -22, cx + 15, -19, cx + 14, -6); ctx.closePath(); ctx.save(); fillS(a, 1.2); ctx.clip();
    ctx.fillStyle = b; ctx.beginPath(); ctx.moveTo(cx, -24); ctx.lineTo(cx - 6, -4); ctx.lineTo(cx + 6, -4); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#f2c14e'; ctx.beginPath(); ctx.moveTo(cx, -24); ctx.lineTo(cx - 16, -8); ctx.lineTo(cx - 13, -4); ctx.closePath(); ctx.fill(); ctx.restore();
    const bx = 7 * v; ctx.beginPath(); ctx.moveTo(bx - 10, -7); ctx.quadraticCurveTo(bx + s * 12, -9, bx + s * (10 + 8 * av), -5.5); ctx.quadraticCurveTo(bx, -3, bx - 10, -5); fillS(b);
    ctx.strokeStyle = line; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(cx, -22); ctx.lineTo(cx, -26); ctx.stroke();
    const sp = t * 14; for (const k of [0, Math.PI]) { const w = Math.cos(sp + k) * 9; ctx.beginPath(); ctx.ellipse(cx + w / 2, -26.5, Math.abs(w) / 2 + 0.6, 1.6, 0, 0, 7); fillS(k ? '#f2c14e' : '#1f8f8c', 0.6); } return; }
  if (kind === 'headphones') { const c = c1 || '#16161c', p = c2 || '#ff2fd2';
    ctx.strokeStyle = line; ctx.lineWidth = 4.6; ctx.beginPath(); ctx.arc(cx, -4, 15.5, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke(); ctx.strokeStyle = c; ctx.lineWidth = 3.2; ctx.stroke();
    for (const side of [-1, 1]) { const x = cx + side * (12 + 2 * (side === s ? -av : av)); const front = side === s; ctx.beginPath(); ctx.ellipse(x, -2, front ? 5 : 3.6, 7, 0, 0, 7); fillS(c, 1.1); ctx.beginPath(); ctx.ellipse(x, -2, front ? 3 : 2, 4.6, 0, 0, 7); ctx.fillStyle = p; ctx.fill(); }
    return; }
  if (kind === 'bandana') { const c = c1 || '#c4202f';
    ctx.beginPath(); ctx.moveTo(cx - 14.5, -5); ctx.bezierCurveTo(cx - 15.5, -18, cx - 8, -23.5, cx, -23.5); ctx.bezierCurveTo(cx + 8, -23.5, cx + 15.5, -18, cx + 14.5, -5); ctx.quadraticCurveTo(cx, -10, cx - 14.5, -5); ctx.save(); fillS(c, 1.2); ctx.clip();
    ctx.fillStyle = '#ffffff'; for (let i = 0; i < 18; i++) { const x = cx - 14 + (i * 37 % 28), y = -22 + (i * 13 % 16); ctx.beginPath(); ctx.arc(x, y, 0.9, 0, 7); ctx.fill(); }
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 0.6; ctx.beginPath(); ctx.ellipse(cx, -14, 7, 4, 0, 0, 7); ctx.stroke(); ctx.restore();
    const kx = cx - s * 13; ctx.beginPath(); ctx.moveTo(kx, -8); ctx.quadraticCurveTo(kx - s * 7, -4 + Math.sin(t * 3), kx - s * 9, 2); ctx.lineTo(kx - s * 4, -2); ctx.closePath(); fillS(c, 0.9);
    ctx.beginPath(); ctx.moveTo(kx, -8); ctx.quadraticCurveTo(kx - s * 9, -9, kx - s * 11, -4 + Math.sin(t * 3 + 1)); ctx.lineTo(kx - s * 5, -5); ctx.closePath(); fillS(rShadeO(c, -0.15), 0.9); return; }
  if (kind === 'flowers') { const cols = [c1 || '#ff8ab3', c2 || '#ffe45c', '#ffffff', '#b48cff'];
    ctx.strokeStyle = '#3f7a3a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(cx, -10, 14.5, 5.5, 0, Math.PI * 1.0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 7; i++) { const a = Math.PI + (i + 0.5) / 7 * Math.PI, x = cx + Math.cos(a) * 14.5, y = -10 + Math.sin(a) * 5.5 - 1; const col = cols[i % 4];
      for (let k = 0; k < 5; k++) { const b = (k / 5) * Math.PI * 2 + i; ctx.beginPath(); ctx.arc(x + Math.cos(b) * 2.1, y + Math.sin(b) * 2.1, 1.7, 0, 7); ctx.fillStyle = col; ctx.fill(); }
      ctx.beginPath(); ctx.arc(x, y, 1.1, 0, 7); ctx.fillStyle = '#f2a01e'; ctx.fill(); if (i % 2) { ctx.fillStyle = '#5aa64c'; ctx.beginPath(); ctx.ellipse(x + 3, y + 1.5, 2.4, 1, 0.5, 0, 7); ctx.fill(); } }
    return; }
  if (kind === 'halo') { const y = -27 + Math.sin(t * 2) * 1.2; ctx.save(); ctx.shadowColor = 'rgba(255,230,120,.9)'; ctx.shadowBlur = 8; ctx.strokeStyle = c1 || '#ffe36b'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.ellipse(cx, y, 11, 3.2, 0, 0, 7); ctx.stroke(); ctx.restore();
    ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.ellipse(cx, y, 11, 3.2, 0, Math.PI * 1.1, Math.PI * 1.6); ctx.stroke(); return; }
  if (kind === 'party') { const a = c1 || '#3fc6e8', b = c2 || '#ff2fd2';
    ctx.save(); ctx.translate(cx + 2 * s, -12); ctx.rotate(0.12 * s); ctx.beginPath(); ctx.moveTo(-9, 2); ctx.lineTo(0, -24); ctx.lineTo(9, 2); ctx.quadraticCurveTo(0, 5, -9, 2); ctx.save(); fillS(a, 1.1); ctx.clip();
    ctx.strokeStyle = b; ctx.lineWidth = 2.4; for (let y = -20; y < 4; y += 6) { ctx.beginPath(); ctx.moveTo(-10, y + 4); ctx.lineTo(10, y - 2); ctx.stroke(); } ctx.restore();
    for (let k = 0; k < 6; k++) { const ang = (k / 6) * Math.PI * 2; ctx.fillStyle = ['#ffe45c', '#ffffff', b][k % 3]; ctx.beginPath(); ctx.arc(Math.cos(ang) * 2.4, -25 + Math.sin(ang) * 2.4, 1.6, 0, 7); ctx.fill(); }
    ctx.restore(); return; }
  if (kind === 'wizard') { const c = c1 || '#3b2a8a', st = c2 || '#ffe36b';
    ctx.beginPath(); ctx.ellipse(cx, -8, 21, 5, 0, 0, 7); fillS(rShadeO(c, -0.1));
    ctx.beginPath(); ctx.moveTo(cx - 12, -8); ctx.quadraticCurveTo(cx - 6, -26, cx - s * 4 + 6 * s, -40); ctx.quadraticCurveTo(cx + s * 14, -42 + Math.sin(t * 1.5), cx + s * 16, -36); ctx.quadraticCurveTo(cx + s * 8, -36, cx + s * 4, -34); ctx.quadraticCurveTo(cx + 6, -20, cx + 12, -8); ctx.quadraticCurveTo(cx, -5, cx - 12, -8); ctx.save(); fillS(hatShade(ctx, cx - 10, -40, cx + 10, -8, c), 1.2); ctx.clip();
    ctx.fillStyle = st; for (const [x, y] of [[-4, -16], [5, -24], [1, -31], [-6, -10], [7, -12]]) { ctx.beginPath(); for (let k = 0; k < 10; k++) { const a = (k / 10) * Math.PI * 2, r = k % 2 ? 0.8 : 2; ctx.lineTo(cx + x + Math.cos(a) * r, y + Math.sin(a) * r); } ctx.closePath(); ctx.fill(); } ctx.restore(); return; }
  if (kind === 'chef') { const c = c1 || '#ffffff';
    ctx.beginPath(); ctx.moveTo(cx - 11, -8); ctx.lineTo(cx - 11, -18); ctx.lineTo(cx + 11, -18); ctx.lineTo(cx + 11, -8); ctx.quadraticCurveTo(cx, -6, cx - 11, -8); fillS(c);
    for (const [x, y, r] of [[-9, -24, 7], [0, -28, 8.5], [9, -24, 7]]) { ctx.beginPath(); ctx.arc(cx + x, y, r, 0, 7); fillS(c, 1); }
    ctx.fillStyle = c; ctx.fillRect(cx - 10.4, -24, 20.8, 7); ctx.strokeStyle = 'rgba(0,0,0,.12)'; ctx.lineWidth = 0.6; for (const x of [-5, 0, 5]) { ctx.beginPath(); ctx.moveTo(cx + x, -17); ctx.lineTo(cx + x * 1.2, -26); ctx.stroke(); } return; }
  if (kind === 'frog') { const c = c1 || '#5aa64c';
    ctx.beginPath(); ctx.moveTo(cx - 15, -4); ctx.bezierCurveTo(cx - 16, -18, cx - 8, -22, cx, -22); ctx.bezierCurveTo(cx + 8, -22, cx + 16, -18, cx + 15, -4); ctx.quadraticCurveTo(cx, -8, cx - 15, -4); fillS(hatShade(ctx, cx - 10, -22, cx + 10, -4, c), 1.2);
    for (const side of [-1, 1]) { const x = cx + side * 8 + v * 2; ctx.beginPath(); ctx.arc(x, -22, 5.2, 0, 7); fillS(c, 1); ctx.beginPath(); ctx.arc(x, -22, 3.4, 0, 7); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.beginPath(); ctx.arc(x + v * 0.8, -22, 1.8, 0, 7); ctx.fillStyle = '#1d1a2e'; ctx.fill(); }
    ctx.strokeStyle = rShadeO(c, -0.4); ctx.lineWidth = 0.9; ctx.beginPath(); ctx.arc(cx + v * 3, -14, 4, 0.2, Math.PI - 0.2); ctx.stroke(); ctx.fillStyle = 'rgba(255,120,140,.5)'; for (const side of [-1, 1]) { ctx.beginPath(); ctx.arc(cx + v * 3 + side * 6, -12, 1.4, 0, 7); ctx.fill(); } return; }
  if (kind === 'sailor') { const c = c1 || '#ffffff', b = c2 || '#1d2f5c';
    ctx.beginPath(); ctx.moveTo(cx - 13, -7); ctx.quadraticCurveTo(cx - 14, -17, cx - 9, -19); ctx.lineTo(cx + 9, -19); ctx.quadraticCurveTo(cx + 14, -17, cx + 13, -7); ctx.quadraticCurveTo(cx, -5, cx - 13, -7); fillS(c);
    ctx.beginPath(); ctx.ellipse(cx, -19, 10, 2.6, 0, 0, 7); fillS(rShadeO(c, -0.05), 0.9);
    ctx.fillStyle = b; ctx.beginPath(); ctx.moveTo(cx - 13.2, -11); ctx.quadraticCurveTo(cx, -9.4, cx + 13.2, -11); ctx.lineTo(cx + 13, -7.5); ctx.quadraticCurveTo(cx, -6, cx - 13, -7.5); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = b; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(cx - s * 12, -9); ctx.quadraticCurveTo(cx - s * 17, -5, cx - s * 16, 0 + Math.sin(t * 2.5)); ctx.stroke(); return; }
};

// ---------------------------------------------------------------- kandi: strings of bright plastic beads (rave kid)
NECKWEAR.kandi = 'Kandi beads';
const _drawNeckwear = drawNeckwear;
drawNeckwear = function (ctx, kind, head, headAng, v, t) {
  if (kind !== 'kandi') return _drawNeckwear(ctx, kind, head, headAng, v, t);
  ctx.save(); ctx.translate(head[0], head[1]); ctx.rotate(headAng || 0);
  const cx = 2.5 * v, cols = ['#ff2fd2', '#39ff14', '#ffe45c', '#3fc6e8', '#ff8a00', '#b48cff'];
  for (let r = 0; r < 3; r++) { const cy = 14 + r * 2.6, w = 12.5 - 2 * Math.abs(v) - r * 0.6, n = 13;
    for (let i = 0; i < n; i++) { const a = Math.PI * (0.1 + 0.8 * i / (n - 1)), x = cx + Math.cos(a) * w, y = cy + Math.sin(a) * 3.2; ctx.beginPath(); ctx.arc(x, y - 3, 1.25, 0, 7); ctx.fillStyle = cols[(i + r * 2) % cols.length]; ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 0.3; ctx.stroke(); } }
  ctx.restore();
};

// ---------------------------------------------------------------- more for the end of his tail
const MORE_TAIL = { shearling: 'Shearling boot', trail: 'Trail runner', hightop: 'High-top sneaker', boot: 'Cowboy boot', slipper: 'Bunny slipper', rainboot: 'Rain boot', quad: 'Roller skate', flipper: 'Swim flipper', sock: 'Stripy sock', ballet: 'Ballet slipper', clog: 'Garden clog', moon: 'Moon boot' };
Object.assign(TAILWEAR, MORE_TAIL);
const _drawTailwear = drawTailwear;
drawTailwear = function (ctx, kind, body, t, color) {
  if (!MORE_TAIL[kind]) return _drawTailwear(ctx, kind, body, t, color);
  if (body.length < 4) return;
  const tip = body[body.length - 1], prev = body[body.length - 4];
  const dir = Math.sign(tip.x - prev.x) || 1;
  const line = C.line, fillS = (col, lw = 1.1) => { ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = line; ctx.lineWidth = lw; ctx.stroke(); };
  ctx.save(); ctx.translate(tip.x, tip.y); ctx.scale(dir, 1);
  if (kind === 'sock') {   // a long stripy sock pulled up the end of his tail
    const c = color || '#c4202f'; const pts = body.slice(-9).map((p) => ({ x: (p.x - tip.x) * dir, y: p.y - tip.y, r: (p.r || 2) + 1.2 }));
    ctx.beginPath(); pts.forEach((p, i) => { const q = pts[Math.min(pts.length - 1, i + 1)], o = pts[Math.max(0, i - 1)], n = perp([o.x, o.y], [q.x, q.y]); const a = off([p.x, p.y], n, p.r); i ? ctx.lineTo(a[0], a[1]) : ctx.moveTo(a[0], a[1]); });
    ctx.arc(0, 0, pts[pts.length - 1].r + 0.6, -Math.PI / 2, Math.PI / 2);
    for (let i = pts.length - 1; i >= 0; i--) { const p = pts[i], q = pts[Math.min(pts.length - 1, i + 1)], o = pts[Math.max(0, i - 1)], n = perp([o.x, o.y], [q.x, q.y]); const a = off([p.x, p.y], n, -p.r); ctx.lineTo(a[0], a[1]); }
    ctx.closePath(); ctx.save(); fillS('#ffffff'); ctx.clip(); ctx.fillStyle = c; for (let i = 0; i < pts.length - 1; i += 2) { const p = pts[i]; ctx.fillRect(p.x - 3, p.y - 10, 3, 20); } ctx.fillStyle = 'rgba(0,0,0,.15)'; ctx.fillRect(-30, 2, 60, 10); ctx.restore();
    ctx.restore(); return; }
  if (kind === 'hightop') { const c = color || '#e0302a';
    ctx.beginPath(); ctx.moveTo(-6, -12); ctx.lineTo(2, -12); ctx.lineTo(3, -4); ctx.quadraticCurveTo(9, -3.5, 12, -0.5); ctx.lineTo(12, 2); ctx.lineTo(-7.5, 2); ctx.closePath(); fillS(c);
    ctx.beginPath(); ctx.arc(-3.2, -6, 2.6, 0, 7); fillS('#ffffff', 0.6); ctx.fillStyle = c; ctx.beginPath(); for (let k = 0; k < 10; k++) { const a = (k / 10) * Math.PI * 2 - Math.PI / 2, r = k % 2 ? 0.7 : 1.7; ctx.lineTo(-3.2 + Math.cos(a) * r, -6 + Math.sin(a) * r); } ctx.fill();
    ctx.fillStyle = '#f4f2ee'; ctx.beginPath(); ctx.roundRect(-8, 0.4, 20.5, 4, 1.6); ctx.fill(); ctx.strokeStyle = line; ctx.lineWidth = 0.8; ctx.stroke(); ctx.fillStyle = '#f4f2ee'; ctx.beginPath(); ctx.ellipse(10, -0.6, 3, 2.2, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 0.7; for (const y of [-10, -8, -6]) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(2.4, y + 1); ctx.stroke(); } }
  else if (kind === 'shearling') { const c = color || '#c9a47a';
    ctx.beginPath(); ctx.moveTo(-6.5, -13); ctx.lineTo(4.5, -13); ctx.lineTo(4.5, -5); ctx.quadraticCurveTo(12, -5, 13, -0.5); ctx.lineTo(13, 2.4); ctx.lineTo(-7.5, 2.4); ctx.quadraticCurveTo(-8.5, -4, -6.5, -13); ctx.closePath(); fillS(c);
    ctx.fillStyle = '#f6ecd8'; ctx.beginPath(); ctx.roundRect(-7.5, -15.5, 13, 4, 2); ctx.fill(); for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.arc(-6.5 + k * 2.2, -15.5, 1.2, 0, 7); ctx.fill(); }
    ctx.strokeStyle = 'rgba(0,0,0,.18)'; ctx.lineWidth = 0.6; ctx.setLineDash([1, 1]); ctx.beginPath(); ctx.moveTo(-6, -2); ctx.quadraticCurveTo(3, -3, 12, 0); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = '#5a4a3a'; ctx.fillRect(-7.5, 1.6, 20.5, 1.4); }
  else if (kind === 'trail') { const c = color || '#f2a93b';
    ctx.beginPath(); ctx.moveTo(-6, -8); ctx.lineTo(2, -8.5); ctx.quadraticCurveTo(5, -4, 10, -3); ctx.quadraticCurveTo(13.5, -1.5, 12.5, 1.5); ctx.lineTo(-7.5, 1.5); ctx.quadraticCurveTo(-8, -4, -6, -8); ctx.closePath(); fillS('#3a3f44');
    ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(-5, -3); ctx.quadraticCurveTo(3, -6, 9, -2.5); ctx.lineTo(6, -0.8); ctx.quadraticCurveTo(1, -3, -5, -1); ctx.fill();
    ctx.fillStyle = '#16161c'; ctx.beginPath(); ctx.roundRect(-8.5, 1, 22, 3.6, 1.4); ctx.fill(); ctx.fillStyle = c; for (let k = 0; k < 6; k++) ctx.fillRect(-7.5 + k * 3.5, 3.6, 1.6, 1.4);
    ctx.strokeStyle = '#e8e8ee'; ctx.lineWidth = 0.6; for (const y of [-7, -5.5]) { ctx.beginPath(); ctx.moveTo(-1, y); ctx.lineTo(2, y + 0.8); ctx.stroke(); } }
  else if (kind === 'boot') { const c = color || '#8a5a32';
    ctx.beginPath(); ctx.moveTo(-5.5, -13); ctx.lineTo(3.5, -13); ctx.lineTo(3, -4); ctx.quadraticCurveTo(10, -3, 14, 0.5); ctx.lineTo(14, 2); ctx.lineTo(-5, 2); ctx.lineTo(-6, -4); ctx.closePath(); fillS(hatShade(ctx, -5, -13, 14, 2, c));
    ctx.fillStyle = '#3b2414'; ctx.fillRect(-6.5, 1.6, 4, 3.6); ctx.fillRect(-2, 2, 16, 1.6);
    ctx.strokeStyle = '#f2c14e'; ctx.lineWidth = 0.6; ctx.beginPath(); ctx.moveTo(-3, -11); ctx.quadraticCurveTo(0, -7, -2, -4); ctx.moveTo(1, -11); ctx.quadraticCurveTo(-1, -7, 1, -4); ctx.stroke();
    ctx.strokeStyle = '#c9cbd0'; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.arc(-7, -1, 2.2, 0, 7); ctx.stroke(); }
  else if (kind === 'slipper') { const c = color || '#ffffff';
    ctx.beginPath(); ctx.ellipse(3, -2.5, 10.5, 5.5, 0, 0, 7); fillS(c);
    for (const [x, r] of [[6, -0.2], [9, 0.25]]) { ctx.save(); ctx.translate(x, -6); ctx.rotate(r + Math.sin(t * 2) * 0.05); ctx.beginPath(); ctx.ellipse(0, -6, 2.2, 6, 0, 0, 7); fillS(c, 0.9); ctx.fillStyle = '#ffb4c8'; ctx.beginPath(); ctx.ellipse(0, -6, 1, 4.4, 0, 0, 7); ctx.fill(); ctx.restore(); }
    ctx.fillStyle = '#1d1a2e'; ctx.beginPath(); ctx.arc(10, -4, 0.9, 0, 7); ctx.fill(); ctx.fillStyle = '#ff8ab3'; ctx.beginPath(); ctx.arc(13, -2.4, 1.1, 0, 7); ctx.fill(); }
  else if (kind === 'rainboot') { const c = color || '#f2c41c';
    ctx.beginPath(); ctx.moveTo(-6, -15); ctx.lineTo(4, -15); ctx.lineTo(4, -4); ctx.quadraticCurveTo(11, -4, 12.5, 0); ctx.lineTo(12.5, 2.4); ctx.lineTo(-6.5, 2.4); ctx.closePath(); fillS(c);
    ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.fillRect(-4.6, -13, 1.6, 12); ctx.fillStyle = '#2b2b2b'; ctx.fillRect(-6.6, 0.8, 19.3, 2.6); ctx.beginPath(); ctx.ellipse(-1, -15, 5, 1.6, 0, 0, 7); ctx.fillStyle = '#1d1a2e'; ctx.fill(); }
  else if (kind === 'quad') { const c = color || '#ff8ab3';
    ctx.beginPath(); ctx.moveTo(-6, -12); ctx.lineTo(3, -12); ctx.lineTo(3, -6); ctx.quadraticCurveTo(10, -6, 12, -2.5); ctx.lineTo(12, -1); ctx.lineTo(-6.5, -1); ctx.closePath(); fillS(c);
    ctx.fillStyle = '#ffffff'; for (const y of [-10, -7.5, -5]) ctx.fillRect(-1, y, 3, 0.9);
    ctx.fillStyle = '#2b2b33'; ctx.fillRect(-6, -1.4, 18, 1.8); ctx.beginPath(); ctx.arc(13, -1, 1.8, 0, 7); ctx.fillStyle = '#ffffff'; ctx.fill();
    for (const wx of [-3.5, 8]) { ctx.beginPath(); ctx.arc(wx, 2.4, 2.8, 0, 7); fillS('#ffe45c', 0.7); ctx.fillStyle = '#c9a20a'; ctx.beginPath(); ctx.arc(wx, 2.4, 1, 0, 7); ctx.fill(); } }
  else if (kind === 'flipper') { const c = color || '#3fc6e8';
    ctx.beginPath(); ctx.moveTo(-5, -7); ctx.lineTo(3, -7); ctx.quadraticCurveTo(6, -4, 8, -3.5); ctx.lineTo(22, -5 + Math.sin(t * 6) * 1.5); ctx.quadraticCurveTo(24, 0, 22, 3); ctx.lineTo(-6, 2.6); ctx.closePath(); fillS(c);
    ctx.strokeStyle = rShadeO(c, -0.3); ctx.lineWidth = 0.7; for (const y of [-2, 0.5]) { ctx.beginPath(); ctx.moveTo(8, y); ctx.lineTo(21, y - 1); ctx.stroke(); } }
  else if (kind === 'ballet') { const c = color || '#ffc6d6';
    ctx.beginPath(); ctx.moveTo(-5, -5); ctx.quadraticCurveTo(4, -6, 10, -2); ctx.quadraticCurveTo(13, 0, 11, 2); ctx.lineTo(-6, 2); ctx.closePath(); fillS(c);
    ctx.strokeStyle = c; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(-2, -4.5); ctx.lineTo(-6, -14); ctx.moveTo(2, -5); ctx.lineTo(-1, -14); ctx.stroke(); ctx.strokeStyle = line; ctx.lineWidth = 0.4; ctx.stroke();
    ctx.fillStyle = '#ff8ab3'; ctx.beginPath(); ctx.arc(3, -4.4, 1.3, 0, 7); ctx.fill(); }
  else if (kind === 'clog') { const c = color || '#5aa64c';
    ctx.beginPath(); ctx.moveTo(-6, -6); ctx.quadraticCurveTo(2, -9, 9, -4); ctx.quadraticCurveTo(13, -1, 12, 2); ctx.lineTo(-7, 2); ctx.closePath(); fillS(c);
    ctx.fillStyle = 'rgba(0,0,0,.35)'; for (const [x, y] of [[2, -5], [5, -3.5], [8, -2]]) { ctx.beginPath(); ctx.arc(x, y, 0.9, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#ffe45c'; ctx.beginPath(); ctx.arc(-1.5, -4.5, 1.7, 0, 7); ctx.fill(); ctx.strokeStyle = rShadeO(c, -0.3); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(-6, -3); ctx.lineTo(-9, 0); ctx.stroke(); }
  else if (kind === 'moon') { const c = color || '#e8e8f0';
    ctx.beginPath(); ctx.moveTo(-7, -14); ctx.lineTo(4, -14); ctx.lineTo(5, -5); ctx.quadraticCurveTo(12, -5, 13, 0); ctx.lineTo(13, 3); ctx.lineTo(-8, 3); ctx.closePath(); fillS(c);
    ctx.strokeStyle = 'rgba(0,0,0,.18)'; ctx.lineWidth = 0.8; for (const y of [-11, -8, -5]) { ctx.beginPath(); ctx.moveTo(-6.6, y); ctx.lineTo(4.4, y); ctx.stroke(); }
    ctx.fillStyle = '#ff6a00'; ctx.fillRect(-8.4, 0.6, 21.8, 3); ctx.fillStyle = '#ff6a00'; ctx.beginPath(); ctx.arc(-1, -9, 1.6, 0, 7); ctx.fill(); }
  ctx.restore();
};
