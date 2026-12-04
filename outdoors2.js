// The outdoor set, round two (loaded after outdoors.js and playground.js):
//  three trees (weeping willow, magnolia, cherry blossom) with a slackline you can string between two of them,
//  a moody Miami-night pool, a lake that's really a puddle sunk into the desktop, a tighter fire hydrant,
//  a gothic street light, a few big modern sculptures, one very fancy swing, and the slide from outer space.
// Same conventions as outdoors.js: (x, y) is where it stands, up is negative, drawn in units shown OS times bigger.

// ---------------------------------------------------------------- three trees
// a bendy trunk + boughs drawn as tapering strokes
function o2Limb(c, pts, w0, w1, cols) {
  const n = pts.length, L = [], R = [];
  for (let i = 0; i < n; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, w = (w0 + (w1 - w0) * i / (n - 1)) / 2;
    L.push([pts[i][0] - dy / l * w, pts[i][1] + dx / l * w]); R.push([pts[i][0] + dy / l * w, pts[i][1] - dx / l * w]); }
  c.beginPath(); c.moveTo(...L[0]); for (let i = 1; i < n; i++) { const m = [(L[i - 1][0] + L[i][0]) / 2, (L[i - 1][1] + L[i][1]) / 2]; c.quadraticCurveTo(...L[i - 1], ...m); } c.lineTo(...L[n - 1]);
  const e = pts[n - 1]; c.quadraticCurveTo(e[0] + (e[0] - pts[n - 2][0]) * .3, e[1] + (e[1] - pts[n - 2][1]) * .3, ...R[n - 1]);
  for (let i = n - 1; i > 0; i--) { const m = [(R[i][0] + R[i - 1][0]) / 2, (R[i][1] + R[i - 1][1]) / 2]; c.quadraticCurveTo(...R[i], ...m); } c.lineTo(...R[0]); c.closePath();
  const x0 = Math.min(...pts.map((q) => q[0])) - w0, x1 = Math.max(...pts.map((q) => q[0])) + w0;
  c.fillStyle = odGrad(c, x0, 0, x1, 0, cols); c.fill(); c.strokeStyle = 'rgba(20,12,8,.8)'; c.lineWidth = 1.2; c.stroke();
  c.strokeStyle = 'rgba(255,230,210,.12)'; c.lineWidth = 1; c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x - 1.5, y) : c.moveTo(x - 1.5, y))); c.stroke();
}
const BARK = ['#2a1a12', '#5b3a26', '#3a2418'];

// Weeping willow: a gnarled trunk, a big soft dome, and long curtains of leaves that sway
function drawWillow(c, x, y, t = 0) {
  odShadow(c, x, y + 2, 130 * OS);
  c.save(); c.translate(x, y); c.scale(OS, OS);
  const sw = (k) => Math.sin(t * .9 + k) * 3.4;
  // trunk and the arching boughs the strands fall from
  o2Limb(c, [[0, 0], [-6, -40], [4, -96], [-4, -140], [2, -176]], 28, 12, BARK);
  const boughs = [[[-2, -132], [-46, -176], [-96, -176], [-122, -150]], [[2, -140], [50, -184], [100, -178], [124, -150]], [[0, -170], [-24, -212], [-64, -214]], [[2, -170], [30, -214], [70, -212]], [[0, -176], [4, -222]]];
  boughs.forEach((b) => o2Limb(c, b, 9, 3, BARK));
  // strands: fountain arcs starting along the boughs, drooping to different lengths
  const strand = (bx, by, len, k, dark) => { const s = sw(k), o = (bx > 0 ? 1 : -1) * 10, end = Math.min(-6, by + len);
    c.strokeStyle = dark ? 'rgba(40,80,40,.9)' : 'rgba(80,130,70,.95)'; c.lineWidth = 1.1; c.beginPath(); c.moveTo(bx, by); c.bezierCurveTo(bx + o, by - 6, bx + o + s * .3, by + len * .3, bx + o * .6 + s, end); c.stroke();
    for (let q = 0; q < 12; q++) { const u = q / 11, lx = bx + (o + s * .3) * Math.min(1, u * 2) * (1 - u * .4) + s * u * u, ly = by + (end - by) * u - Math.sin(u * Math.PI) * 4;
      c.fillStyle = dark ? (q % 2 ? '#3e7040' : '#2f5c33') : (q % 2 ? '#bfe3a0' : '#8cc474'); c.beginPath(); c.ellipse(lx + (q % 2 ? 2 : -2), ly, 1.7, 4.2, q % 2 ? .5 : -.5, 0, 7); c.fill(); } };
  let k = 0; for (const dark of [true, false]) boughs.forEach((b) => { for (let i = 0; i < b.length - 1; i++) for (let j = 0; j < (dark ? 4 : 5); j++) { const u = (j + (dark ? .5 : 0)) / (dark ? 4 : 5), bx = b[i][0] + (b[i + 1][0] - b[i][0]) * u, by = b[i][1] + (b[i + 1][1] - b[i][1]) * u;
    strand(bx + (dark ? 3 : 0), by + (dark ? 2 : 0), 90 + odHash(k + (dark ? 99 : 0)) * 90 + Math.abs(bx) * .25, k++ * .37, dark); } });
  c.restore();
}
// Magnolia: a dark, elegant branching tree with big glossy leaves and fat pink-white cup flowers
function drawMagnolia(c, x, y, t = 0) {
  odShadow(c, x, y + 2, 110 * OS);
  c.save(); c.translate(x, y); c.scale(OS, OS);
  const sw = Math.sin(t * .7) * 1.2;
  o2Limb(c, [[0, 0], [2, -50], [-4, -96]], 20, 12, BARK);
  const boughs = [[[-4, -96], [-40, -130], [-72, -150], [-90, -176]], [[-4, -96], [10, -140], [4, -190], [10, -222]], [[-2, -90], [40, -120], [70, -146], [96, -158]], [[-30, -124], [-36, -168], [-28, -196]], [[42, -122], [48, -170], [36, -200]]];
  boughs.forEach((b) => o2Limb(c, b.map(([a, d]) => [a + sw * (-d / 200), d]), 9, 3, BARK));
  // glossy leaves
  for (let i = 0; i < 34; i++) { const b = boughs[i % boughs.length], j = 1 + (i % (b.length - 1)), [bx, by] = b[j], a = odHash(i) * 6.28, lx = bx + Math.cos(a) * 14 + sw, ly = by + Math.sin(a) * 10;
    c.save(); c.translate(lx, ly); c.rotate(a); c.beginPath(); c.ellipse(9, 0, 10, 4.4, 0, 0, 7); odShape(c, odGrad(c, 0, -4, 0, 4, ['#4f8a4c', '#2f5a32']), 1); c.strokeStyle = 'rgba(200,255,200,.35)'; c.lineWidth = .7; c.beginPath(); c.moveTo(1, 0); c.lineTo(17, 0); c.stroke(); c.restore(); }
  // the flowers: tulip cups of thick petals
  const flowers = [[-90, -180], [10, -226], [96, -162], [-28, -200], [36, -204], [-60, -152], [60, -140], [-14, -150], [20, -170]];
  flowers.forEach(([fx, fy], i) => { const s = .9 + odHash(i + 40) * .4, op = Math.sin(t * .4 + i) * .08;
    c.save(); c.translate(fx + sw, fy); c.scale(s, s);
    [[-1, -.35 - op], [1, .35 + op], [0, 0]].forEach(([d, r]) => { c.save(); c.rotate(r); c.beginPath(); c.moveTo(0, 6); c.bezierCurveTo(-9, 2, -8, -14, 0, -18); c.bezierCurveTo(8, -14, 9, 2, 0, 6); odShape(c, odGrad(c, 0, -18, 0, 6, ['#fff6fb', '#f5c4dc', '#c2508a']), 1.2); c.restore(); });
    c.restore(); });
  c.restore();
}
// Cherry blossom: a twisting dark trunk, clouds of pink blossom, petals drifting down
function drawCherry(c, x, y, t = 0) {
  odShadow(c, x, y + 2, 120 * OS);
  c.save(); c.translate(x, y); c.scale(OS, OS);
  const sw = Math.sin(t * .8) * 1.5;
  o2Limb(c, [[0, 0], [-8, -36], [6, -74], [-6, -108]], 22, 12, ['#1e1214', '#4a2c2c', '#2a1a1c']);
  [[[-6, -104], [-50, -126], [-92, -122]], [[-6, -104], [-20, -150], [-10, -190]], [[-4, -100], [40, -128], [88, -134]], [[-30, -116], [-60, -160]], [[30, -122], [60, -166]]].forEach((b) => o2Limb(c, b, 8, 3, ['#1e1214', '#4a2c2c', '#2a1a1c']));
  const pinks = [['#ffe1ec', '#f7a8c6', '#d46a98'], ['#ffd0e2', '#f590b8', '#c4588a'], ['#fff0f6', '#ffc2d8', '#e88ab0']];
  [[-88, -138, 30, 0], [84, -150, 30, 0], [-58, -172, 34, 1], [56, -178, 34, 1], [-14, -200, 40, 0], [-30, -150, 30, 2], [26, -152, 30, 2], [-4, -168, 34, 1], [-96, -116, 20, 2], [92, -126, 20, 2]].forEach(([cx, cy, r, l]) => odBlob(c, cx + sw, cy, r, pinks[l], 1.4));
  // little five-petal flowers dotted on the clouds
  for (let i = 0; i < 40; i++) { const a = odHash(i) * 6.28, rr = odHash(i + 5) * 90, fx = Math.cos(a) * rr + sw, fy = -160 + Math.sin(a) * rr * .45; c.fillStyle = i % 3 ? '#fff' : '#ff8fb8';
    for (let k = 0; k < 5; k++) { const b = k / 5 * 6.28; c.beginPath(); c.arc(fx + Math.cos(b) * 2, fy + Math.sin(b) * 2, 1.4, 0, 7); c.fill(); } }
  // drifting petals (looping down to the ground)
  for (let i = 0; i < 9; i++) { const ph = (t * .12 + odHash(i) ) % 1, px = -90 + odHash(i + 30) * 180 + Math.sin(t * 1.3 + i) * 10 + ph * 20, py = -130 + ph * 128;
    c.fillStyle = 'rgba(255,180,210,' + (1 - ph * .5) + ')'; c.save(); c.translate(px, py); c.rotate(t * 2 + i); c.beginPath(); c.ellipse(0, 0, 2.6, 1.4, 0, 0, 7); c.fill(); c.restore(); }
  c.restore();
}
const TREE_KINDS = ['willow', 'magnolia', 'cherry'];

// ---------------------------------------------------------------- slackline
// On its own it's a rolled-up strap with a ratchet. Put two trees out and it strings itself between the
// two trees nearest to it (the overlay draws the line; see slacklineSpan below).
const SLACK_H = 52;   // how high the line ties on, in units
function drawSlackBundle(c, x, y, t = 0) {
  odShadow(c, x, y + 2, 22 * OS);
  c.save(); c.translate(x, y); c.scale(OS, OS);
  c.beginPath(); c.ellipse(0, -8, 14, 8, 0, 0, 7); odShape(c, odGrad(c, 0, -16, 0, 0, ['#ffe600', '#ff9a00']), 1.6);
  c.strokeStyle = 'rgba(60,30,0,.5)'; c.lineWidth = 1; for (const r of [10, 6, 2.5]) { c.beginPath(); c.ellipse(0, -8, r * 1.2, r * .7, 0, 0, 7); c.stroke(); }
  c.beginPath(); c.roundRect(10, -6, 12, 6, 1.5); odShape(c, '#9aa3ab', 1.2);
  c.restore();
}
// screen points of the line for a placed slackline, or null if there aren't two trees to tie to
function slacklineSpan(f, furnList, posOf) {
  const p = posOf(f); if (!p) return null;
  const trees = furnList.filter((q) => TREE_KINDS.includes(q.kind) && (q.base || 'floor') === (f.base || 'floor')).map((q) => ({ q, p: posOf(q) })).filter((o) => o.p);
  if (trees.length < 2) return null;
  trees.sort((a, b) => Math.abs(a.p.x - p.x) - Math.abs(b.p.x - p.x));
  let [a, b] = trees; if (a.p.x > b.p.x) [a, b] = [b, a]; if (b.p.x - a.p.x < 80) return null;
  const ha = SLACK_H * OS * (a.q.scale || 1), hb = SLACK_H * OS * (b.q.scale || 1);
  return { x1: a.p.x + 8, y1: a.p.y - ha, x2: b.p.x - 8, y2: b.p.y - hb, sag: Math.min(26, (b.p.x - a.p.x) * .05) };
}
function slackPoint(S, u, extra = 0) { const x = S.x1 + (S.x2 - S.x1) * u, y = S.y1 + (S.y2 - S.y1) * u + Math.sin(Math.PI * u) * (S.sag + extra); return [x, y]; }
function drawSlackline(c, S, t, rider) {   // rider: { u, dip } while he's on it
  c.save();
  const dip = rider ? rider.dip : 0, at = rider ? rider.u : .5;
  const pt = (u) => { const [x, y] = slackPoint(S, u); const near = Math.max(0, 1 - Math.abs(u - at) * 3); return [x, y + dip * near * Math.sin(Math.PI * u)]; };
  // tree straps
  [[S.x1 - 8, S.y1], [S.x2 + 8, S.y2]].forEach(([x, y]) => { c.fillStyle = '#ff9a00'; c.fillRect(x - 9, y - 3, 18, 6); c.strokeStyle = OD.line; c.lineWidth = 1.2; c.strokeRect(x - 9, y - 3, 18, 6); });
  c.lineCap = 'round'; c.strokeStyle = OD.line; c.lineWidth = 5; c.beginPath(); for (let i = 0; i <= 40; i++) { const [x, y] = pt(i / 40); i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke();
  c.strokeStyle = '#ffd400'; c.lineWidth = 3; c.stroke(); c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 1; c.setLineDash([4, 6]); c.stroke(); c.setLineDash([]);
  // the ratchet near the left end
  const [rx, ry] = pt(.08); c.beginPath(); c.roundRect(rx - 7, ry - 4, 14, 8, 2); c.fillStyle = '#9aa3ab'; c.fill(); c.strokeStyle = OD.line; c.lineWidth = 1.2; c.stroke();
  c.restore();
}

// ---------------------------------------------------------------- the swing: one seat, very ornate
// Like the grand entrance of a fancy restaurant: two carved red-and-gold baroque columns, a lacquered beam with
// dragon-scroll ends and hanging lanterns, gilded chains and one carved throne of a seat.
const SWING1_GEO = { bar: -150, seats: [0], chain: 104, seat(i, a) { return [Math.sin(a) * this.chain, this.bar + Math.cos(a) * this.chain]; } };
function drawOrnateSwing(ctx, x, y, t = 0, lit = false, f = null) {
  pgShadow(ctx, x, y + 1, 110 * PGS);
  ctx.save(); ctx.translate(x, y); ctx.scale(PGS, PGS);
  const G = SWING1_GEO, bar = G.bar, gold = ['#fff2b0', '#e6b84a', '#9a6a14'], red = ['#ff5a4a', '#c0161a', '#6a0a0e'];
  const column = (cx) => {
    // plinth
    ctx.beginPath(); ctx.roundRect(cx - 16, -14, 32, 14, 2); pgShape(ctx, pgGrad(ctx, cx - 16, 0, cx + 16, 0, gold), 1.6);
    ctx.beginPath(); ctx.roundRect(cx - 12, -22, 24, 9, 2); pgShape(ctx, pgGrad(ctx, cx - 12, 0, cx + 12, 0, gold), 1.4);
    // twisted (solomonic) shaft
    ctx.save(); ctx.beginPath(); ctx.rect(cx - 9, bar + 14, 18, -22 - bar - 14); ctx.fillStyle = pgGrad(ctx, cx - 9, 0, cx + 9, 0, red); ctx.fill(); ctx.clip();
    for (let k = -2; k < 18; k++) { const yy = -22 - k * 9 + ((t * 0) % 9); ctx.strokeStyle = '#e6b84a'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(cx - 10, yy); ctx.quadraticCurveTo(cx, yy - 6, cx + 10, yy - 9); ctx.stroke(); ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = .8; ctx.stroke(); }
    ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.fillRect(cx - 6, bar, 3, -bar); ctx.restore();
    ctx.strokeStyle = PG.line; ctx.lineWidth = 1.6; ctx.strokeRect(cx - 9, bar + 14, 18, -22 - bar - 14);
    // capital with acanthus curls
    ctx.beginPath(); ctx.moveTo(cx - 10, bar + 14); ctx.lineTo(cx - 15, bar + 4); ctx.lineTo(cx + 15, bar + 4); ctx.lineTo(cx + 10, bar + 14); ctx.closePath(); pgShape(ctx, pgGrad(ctx, cx - 15, 0, cx + 15, 0, gold), 1.4);
    [-1, 1].forEach((s) => { ctx.beginPath(); ctx.arc(cx + s * 14, bar + 8, 4, 0, Math.PI * 2); pgShape(ctx, '#e6b84a', 1.2); ctx.beginPath(); ctx.arc(cx + s * 14, bar + 8, 1.6, 0, Math.PI * 2); ctx.fillStyle = '#9a6a14'; ctx.fill(); });
  };
  column(-96); column(96);
  // the lacquered beam with scrolled ends and a gold fret pattern
  ctx.beginPath(); ctx.moveTo(-122, bar + 4); ctx.quadraticCurveTo(-130, bar - 4, -124, bar - 12); ctx.quadraticCurveTo(-116, bar - 8, -112, bar - 6); ctx.lineTo(112, bar - 6); ctx.quadraticCurveTo(116, bar - 8, 124, bar - 12); ctx.quadraticCurveTo(130, bar - 4, 122, bar + 4); ctx.closePath();
  pgShape(ctx, pgGrad(ctx, 0, bar - 12, 0, bar + 4, red), 2);
  ctx.strokeStyle = '#e6b84a'; ctx.lineWidth = 1.2; ctx.beginPath(); for (let k = -108; k < 108; k += 12) { ctx.moveTo(k, bar); ctx.lineTo(k, bar - 4); ctx.lineTo(k + 6, bar - 4); ctx.lineTo(k + 6, bar - 1); ctx.lineTo(k + 3, bar - 1); } ctx.stroke();
  // a little pagoda crest in the middle
  ctx.beginPath(); ctx.moveTo(-26, bar - 6); ctx.quadraticCurveTo(-14, bar - 10, -10, bar - 22); ctx.lineTo(10, bar - 22); ctx.quadraticCurveTo(14, bar - 10, 26, bar - 6); ctx.closePath(); pgShape(ctx, pgGrad(ctx, 0, bar - 22, 0, bar - 6, gold), 1.6);
  ctx.beginPath(); ctx.arc(0, bar - 27, 5, 0, Math.PI * 2); pgShape(ctx, '#ff5a4a', 1.4);
  // hanging lanterns at each end
  [-70, 70].forEach((lx, i) => { const s = Math.sin(t * 1.4 + i) * .08; ctx.save(); ctx.translate(lx, bar + 4); ctx.rotate(s); ctx.strokeStyle = '#9a6a14'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 10); ctx.stroke();
    if (lit) { const g = ctx.createRadialGradient(0, 22, 2, 0, 22, 30); g.addColorStop(0, 'rgba(255,120,60,.45)'); g.addColorStop(1, 'rgba(255,120,60,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 22, 30, 0, 7); ctx.fill(); }
    ctx.beginPath(); ctx.ellipse(0, 22, 9, 12, 0, 0, Math.PI * 2); pgShape(ctx, pgGrad(ctx, -9, 0, 9, 0, lit ? ['#ffb08a', '#ff3a2a', '#b0101a'] : red), 1.4);
    ctx.strokeStyle = 'rgba(255,220,120,.6)'; ctx.lineWidth = .7; for (const o of [-4, 0, 4]) { ctx.beginPath(); ctx.ellipse(0, 22, Math.abs(o) + 1, 12, 0, 0, 7); ctx.stroke(); }
    ctx.fillStyle = '#e6b84a'; ctx.fillRect(-5, 9, 10, 3); ctx.fillRect(-5, 32, 10, 3); ctx.strokeStyle = '#c0161a'; ctx.lineWidth = 1; for (let k = -3; k <= 3; k += 2) { ctx.beginPath(); ctx.moveTo(k, 35); ctx.lineTo(k, 44); ctx.stroke(); } ctx.restore(); });
  // the swing: gilded chains and a carved throne seat
  const a = (f && f.sw && f.sw[0] != null) ? f.sw[0] : Math.sin(t * 1.1) * .035, [px, py] = G.seat(0, a), dx = Math.cos(a), dy = -Math.sin(a);
  [-15, 15].forEach((o) => { const ax = o * .9, bx = px + o * dx, by = py - 20 + o * dy * .2, n = 16;
    for (let k = 0; k < n; k++) { const u = k / n, cx = ax + (bx - ax) * u, cy = bar + (by - bar) * u; ctx.beginPath(); ctx.ellipse(cx, cy, k % 2 ? 1.4 : 2.6, 3.6, Math.atan2(by - bar, bx - ax) - Math.PI / 2, 0, Math.PI * 2); ctx.strokeStyle = PG.line; ctx.lineWidth = 2.2; ctx.stroke(); ctx.strokeStyle = '#e6b84a'; ctx.lineWidth = 1.2; ctx.stroke(); } });
  ctx.save(); ctx.translate(px, py); ctx.rotate(-a);
  // tall carved back with a medallion, padded seat, scroll arms
  ctx.beginPath(); ctx.moveTo(-17, -2); ctx.lineTo(-15, -26); ctx.quadraticCurveTo(-16, -36, -6, -38); ctx.quadraticCurveTo(0, -44, 6, -38); ctx.quadraticCurveTo(16, -36, 15, -26); ctx.lineTo(17, -2); ctx.closePath(); pgShape(ctx, pgGrad(ctx, -17, 0, 17, 0, gold), 1.6);
  ctx.beginPath(); ctx.ellipse(0, -22, 7, 9, 0, 0, Math.PI * 2); pgShape(ctx, pgGrad(ctx, 0, -31, 0, -13, ['#7a1a8a', '#3a0a4a']), 1.2); ctx.fillStyle = '#e6b84a'; ctx.beginPath(); ctx.arc(0, -22, 2.2, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.roundRect(-21, -4, 42, 9, 4); pgShape(ctx, pgGrad(ctx, 0, -4, 0, 5, ['#c02a8a', '#7a0a5a']), 1.6);
  ctx.fillStyle = 'rgba(255,220,120,.8)'; for (let k = -16; k <= 16; k += 8) { ctx.beginPath(); ctx.arc(k, .5, 1, 0, Math.PI * 2); ctx.fill(); }
  [-1, 1].forEach((s) => { ctx.beginPath(); ctx.arc(s * 21, -6, 4, 0, Math.PI * 2); pgShape(ctx, '#e6b84a', 1.2); });
  ctx.beginPath(); ctx.moveTo(-6, 5); ctx.quadraticCurveTo(0, 11, 6, 5); ctx.strokeStyle = '#e6b84a'; ctx.lineWidth = 2; ctx.stroke();
  ctx.restore();
  ctx.restore();
}
function pgSwingStep1(f, dt, t) {
  if (!f.sw) { f.sw = [0]; f.swA = [0]; f.swP = [0]; f.swT = [0]; }
  f.swP[0] += dt * 2.05; const tg = f.swT[0] || 0, up = tg > f.swA[0]; f.swA[0] += (tg - f.swA[0]) * (1 - Math.exp(-dt * (up ? .7 : .5)));
  f.sw[0] = f.swA[0] * Math.sin(f.swP[0]) + (1 - Math.min(1, f.swA[0] * 12)) * Math.sin(t * 1.1) * .03;
}

// ---------------------------------------------------------------- the slide from outer space
// The same glossy chute and yellow ladder, but skinny and enormous: the ladder runs right off the top of your
// screen. f._skyH (set by the overlay) is how far it is from the floor to above the top of the screen, in units.
function spaceGeo(H) {
  H = Math.max(260, H || 600);
  const top = -H, C = [[-6, top + 18], [26, top * .55], [34, -46], [120, -8]];
  // past the end of the curve (u 1 → 1.25) the chute runs out flat and eases down to meet the ground
  return { H, ladder: [[-34, 0], [-30, top + 10]], deck: [-18, top + 14], chuteC: C,
    chute(u) { if (u <= 1) return bez(C[0], C[1], C[2], C[3], u); const s = Math.min(1, (u - 1) / .25), e = s * s * (3 - 2 * s); return [C[3][0] + s * 34, C[3][1] * (1 - e)]; }, end: [154, 0] };
}
function drawSpaceSlide(ctx, x, y, t = 0, lit = false, f = null) {
  const G = spaceGeo(f && f._skyH), top = -G.H;
  pgShadow(ctx, x + 30 * PGS, y + 1, 110 * PGS);
  ctx.save(); ctx.translate(x, y); ctx.scale(PGS, PGS);
  // tower legs and cross-bracing, all the way up
  pgBar(ctx, -40, 0, -36, top, 5, PG.metal); pgBar(ctx, -4, 0, -4, top + 20, 5, PG.deep);
  ctx.strokeStyle = 'rgba(28,18,36,.5)'; ctx.lineWidth = 1.6; ctx.beginPath(); for (let yy = -30; yy > top + 30; yy -= 60) { ctx.moveTo(-38, yy); ctx.lineTo(-4, yy - 30); ctx.moveTo(-4, yy); ctx.lineTo(-38, yy - 30); } ctx.stroke();
  // support struts under the chute
  [.45, .7, .86].forEach((u) => { const [px, py] = bez(...G.chuteC, u); pgBar(ctx, px, 0, px, py + 8, 4, PG.deep); });
  // the chute
  const Cc = G.chuteC, tp = [], bt = [];
  for (let i = 0; i <= 50; i++) { const u = i / 50, [px, py] = bez(...Cc, u), [qx, qy] = bez(...Cc, Math.min(1, u + .01)), dx = qx - px, dy = qy - py, l = Math.hypot(dx, dy) || 1; tp.push([px + dy / l * 9, py - dx / l * 9]); bt.push([px - dy / l * 9, py + dx / l * 9]); }
  tp.push([152, -16]); bt.push([152, -2]);
  ctx.beginPath(); tp.forEach(([a, b], i) => (i ? ctx.lineTo(a, b) : ctx.moveTo(a, b))); for (let i = bt.length - 1; i >= 0; i--) ctx.lineTo(...bt[i]); ctx.closePath();
  pgShape(ctx, pgGrad(ctx, 0, top, 140, 0, ['#8a5cff', '#ff2fd2', '#ff3f8a', '#ff6a00', '#ffb000']), 2.4);
  ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 2.4; ctx.beginPath(); tp.forEach(([a, b], i) => (i ? ctx.lineTo(a + 1, b + 3) : ctx.moveTo(a + 1, b + 3))); ctx.stroke();
  // little lights running down the edge, like a runway
  for (let i = 0; i < 24; i++) { const u = ((i / 24) + t * .25) % 1, [px, py] = bez(...Cc, u); ctx.fillStyle = `rgba(160,255,250,${.35 + .65 * Math.max(0, Math.sin(u * 40 - t * 6))})`; ctx.beginPath(); ctx.arc(px + 6, py + 9, 1.6, 0, 7); ctx.fill(); }
  // ladder: front rail and rungs, up and off the screen
  pgBar(ctx, -46, 0, -42, top, 5, PG.metal);
  for (let yy = -14; yy > top + 6; yy -= 15) pgBar(ctx, -45, yy, -35, yy, 3.6, ['#ffe600', '#ffb000', '#b56a00']);
  [-46, -40, -4].forEach((fx) => { ctx.beginPath(); ctx.ellipse(fx, 0, 6, 2.4, 0, 0, Math.PI * 2); pgShape(ctx, '#22175e', 1.2); });
  // a small sign at the bottom: it goes up a long way
  ctx.save(); ctx.translate(-66, -40); ctx.beginPath(); ctx.roundRect(-14, -9, 28, 18, 3); pgShape(ctx, '#11112a', 1.4); ctx.fillStyle = '#7ff9ff'; ctx.font = '700 6px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('↑ ∞', 0, 3); ctx.restore();
  pgBar(ctx, -66, 0, -66, -31, 2.6, PG.metal);
  ctx.restore();
}

// ---------------------------------------------------------------- the pool, Miami night
// Black glass tiles, a neon rim in pink and teal, a lit underwater glow going orange at the deep end, a palm
// silhouette in the glass and a chrome ladder. Same footprint as before.
function drawPoolNight(c, x, y, t = 0) {
  c.save(); c.translate(x, y); c.scale(OS, OS);
  // a pink-orange glow spilling onto the ground around it
  const halo = c.createRadialGradient(10, -8, 10, 10, -8, 190); halo.addColorStop(0, 'rgba(255,110,60,.28)'); halo.addColorStop(.5, 'rgba(255,47,210,.12)'); halo.addColorStop(1, 'rgba(255,47,210,0)');
  c.fillStyle = halo; c.beginPath(); c.ellipse(10, -8, 190, 20, 0, 0, 7); c.fill();
  // a palm standing at the back corner, black against the glow, edged in neon
  c.save(); c.translate(128, -66); const pw = Math.sin(t * .7) * .04; c.rotate(pw);
  c.beginPath(); c.moveTo(-3, 0); c.quadraticCurveTo(-10, -60, 4, -118); c.lineTo(8, -118); c.quadraticCurveTo(-4, -60, 4, 0); c.closePath(); c.fillStyle = '#07060c'; c.fill(); c.strokeStyle = 'rgba(0,229,255,.55)'; c.lineWidth = 1; c.stroke();
  for (let k = 0; k < 7; k++) { const a = -2.9 + k * .48 + Math.sin(t + k) * .05; c.save(); c.translate(6, -118); c.rotate(a); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(24, -10, 46, 6); c.quadraticCurveTo(24, -2, 0, 3); c.closePath(); c.fillStyle = '#07060c'; c.fill(); c.strokeStyle = 'rgba(255,47,210,.6)'; c.lineWidth = .9; c.stroke(); c.restore(); }
  c.restore();
  // the black glass deck it sits in
  c.beginPath(); c.moveTo(-160, 0); c.lineTo(160, 0); c.lineTo(176, -76); c.lineTo(-136, -76); c.closePath(); odShape(c, odGrad(c, 0, -76, 0, 0, ['#141022', '#08070e']), 1.8);
  c.save(); c.clip(); c.strokeStyle = 'rgba(255,255,255,.05)'; c.lineWidth = 1; for (let i = -9; i <= 9; i++) { c.beginPath(); c.moveTo(i * 18, 0); c.lineTo(i * 18 + 16, -76); c.stroke(); } c.restore();
  // the water surface, in perspective
  const S = [[-124, -42], [124, -42], [140, -70], [-108, -70]];
  c.beginPath(); S.forEach((q, i) => (i ? c.lineTo(...q) : c.moveTo(...q))); c.closePath();
  c.fillStyle = odGrad(c, -124, 0, 140, 0, ['#0b4f63', '#0e8494', '#e0782a', '#ffa040']); c.fill();
  c.save(); c.clip();
  const g = c.createRadialGradient(80, -56, 4, 80, -56, 120); g.addColorStop(0, 'rgba(255,200,120,.7)'); g.addColorStop(1, 'rgba(255,140,60,0)'); c.fillStyle = g; c.fillRect(-130, -72, 280, 32);
  for (let i = 0; i < 9; i++) { const yy = -68 + i * 3.2, ph = t * 1.5 + i * 1.3; c.strokeStyle = `rgba(190,255,255,${.14 + .1 * Math.sin(ph)})`; c.lineWidth = .9; c.beginPath(); for (let k = 0; k <= 30; k++) { const xx = -124 + k * 9.4 + (i / 9) * 16; c.lineTo(xx, yy + Math.sin(k * .8 + ph) * 1.1); } c.stroke(); }
  c.fillStyle = 'rgba(0,0,0,.35)'; c.save(); c.translate(130, -66); c.scale(1, -.25); c.beginPath(); c.moveTo(-3, 0); c.quadraticCurveTo(-10, -60, 4, -118); c.lineTo(8, -118); c.quadraticCurveTo(-4, -60, 4, 0); c.fill(); c.restore();   // the palm's reflection
  c.restore();
  // the glass front wall: you see right into the lit water, bubbles rising
  c.beginPath(); c.rect(-124, -42, 248, 36); c.fillStyle = odGrad(c, -124, 0, 124, 0, ['#0a3c52', '#0d6a7a', '#c45a1a', '#ff8a2a']); c.fill();
  c.save(); c.beginPath(); c.rect(-124, -42, 248, 36); c.clip();
  const g2 = c.createRadialGradient(80, -20, 4, 80, -20, 110); g2.addColorStop(0, 'rgba(255,190,100,.8)'); g2.addColorStop(1, 'rgba(255,120,40,0)'); c.fillStyle = g2; c.fillRect(-124, -42, 248, 36);
  for (let i = 0; i < 16; i++) { const bx = -110 + odHash(i) * 220, by = -6 - ((t * (8 + odHash(i + 3) * 10) + odHash(i + 9) * 40) % 38); c.strokeStyle = 'rgba(220,255,255,.55)'; c.lineWidth = .7; c.beginPath(); c.arc(bx + Math.sin(t * 2 + i) * 1.5, by, 1 + odHash(i + 5) * 1.4, 0, 7); c.stroke(); }
  c.fillStyle = 'rgba(255,255,255,.12)'; c.beginPath(); c.moveTo(-90, -6); c.lineTo(-70, -42); c.lineTo(-58, -42); c.lineTo(-78, -6); c.fill(); c.beginPath(); c.moveTo(30, -6); c.lineTo(42, -42); c.lineTo(48, -42); c.lineTo(36, -6); c.fill();
  c.restore();
  c.strokeStyle = '#05040a'; c.lineWidth = 2.4; c.strokeRect(-124, -42, 248, 36); c.lineWidth = 1.4; c.beginPath(); for (const gx of [-62, 0, 62]) { c.moveTo(gx, -42); c.lineTo(gx, -6); } c.stroke();
  // neon: pink round the water's edge, teal along the glass, flickering a touch
  const fl = .85 + .15 * Math.sin(t * 13) * Math.sin(t * 3.1);
  c.save(); c.lineWidth = 2.4; c.shadowBlur = 14;
  c.shadowColor = '#ff2fd2'; c.strokeStyle = `rgba(255,100,225,${fl})`; c.beginPath(); S.forEach((q, i) => (i ? c.lineTo(...q) : c.moveTo(...q))); c.closePath(); c.stroke();
  c.shadowColor = '#00e5ff'; c.strokeStyle = 'rgba(120,250,255,.95)'; c.beginPath(); c.moveTo(-126, -4); c.lineTo(126, -4); c.stroke(); c.restore();
  // chrome ladder hooked over the far edge and a lounger
  [96, 106].forEach((lx) => { c.strokeStyle = OD.line; c.lineWidth = 3.6; c.beginPath(); c.moveTo(lx, -60); c.lineTo(lx + 2, -84); c.quadraticCurveTo(lx + 3, -92, lx - 5, -90); c.stroke(); c.strokeStyle = '#e6eef4'; c.lineWidth = 1.8; c.stroke(); });
  c.strokeStyle = '#ff2fd2'; c.lineWidth = 2.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(-150, -8); c.lineTo(-150, -22); c.lineTo(-136, -22); c.lineTo(-128, -36); c.stroke(); c.beginPath(); c.moveTo(-136, -22); c.lineTo(-136, -10); c.stroke();
  c.restore();
}

// ---------------------------------------------------------------- the lake: a puddle sunk into the desktop
// A hole in the screen with water in it. Dark rim like it's cut into the glass, a little depth, ripples,
// a lily pad, a rubber duck and a paper boat.
function drawPuddleLake(c, x, y, t = 0) {
  c.save(); c.translate(x, y); c.scale(OS, OS);
  const rx = 130, ry = 16, cy = -10;
  const blob = (k = 0) => { c.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * Math.PI * 2, r = 1 + .06 * Math.sin(a * 3 + 1) + .04 * Math.sin(a * 5); const px = Math.cos(a) * (rx + k) * r, py = cy + Math.sin(a) * (ry + k * .3) * r; i ? c.lineTo(px, py) : c.moveTo(px, py); } c.closePath(); };
  // the cut edge, as if the desktop were a thin sheet
  blob(3); c.fillStyle = 'rgba(0,0,0,.35)'; c.fill();
  blob(0); c.fillStyle = odGrad(c, 0, cy - ry, 0, cy + ry, ['#06141e', '#0f3b52', '#1f6f86']); c.fill();
  c.save(); blob(0); c.clip();
  c.fillStyle = 'rgba(0,0,0,.45)'; c.beginPath(); c.ellipse(0, cy - ry + 2, rx, 7, 0, 0, 7); c.fill();   // the inside wall of the hole
  for (let i = 0; i < 3; i++) { const ph = (t * .35 + i / 3) % 1; c.strokeStyle = `rgba(200,240,255,${.35 * (1 - ph)})`; c.lineWidth = 1; c.beginPath(); c.ellipse(40, cy + 4, 6 + ph * 40, (6 + ph * 40) * .22, 0, 0, 7); c.stroke(); }
  c.fillStyle = 'rgba(255,255,255,.16)'; c.beginPath(); c.ellipse(-50, cy + 2, 40, 3, 0, 0, 7); c.fill();
  c.restore();
  c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 1; blob(0); c.stroke();
  // lily pad with a flower
  c.save(); c.translate(-70, cy + 4); c.beginPath(); c.ellipse(0, 0, 14, 4, 0, .3, Math.PI * 2 - .1); c.lineTo(0, 0); c.closePath(); odShape(c, odGrad(c, 0, -4, 0, 4, ['#7cc35e', '#3f8a3f']), 1.2); c.beginPath(); c.arc(3, -3, 3, 0, 7); odShape(c, '#ffb3d1', 1); c.restore();
  // rubber duck, bobbing
  const by = Math.sin(t * 2) * 1; c.save(); c.translate(30, cy + 2 + by); c.beginPath(); c.ellipse(0, 0, 8, 5, 0, 0, 7); odShape(c, '#ffd400', 1.2); c.beginPath(); c.arc(5, -6, 4, 0, 7); odShape(c, '#ffd400', 1.2); c.beginPath(); c.moveTo(8.5, -6); c.lineTo(12, -5); c.lineTo(8.5, -4); c.closePath(); odShape(c, '#ff7a00', .8); c.fillStyle = '#111'; c.beginPath(); c.arc(6, -7, .8, 0, 7); c.fill(); c.restore();
  // paper boat drifting
  const bx = ((t * 6) % 160) - 80; c.save(); c.translate(bx * .6 + 60, cy - 4 + Math.sin(t * 1.5) * .8); c.beginPath(); c.moveTo(-7, 0); c.lineTo(7, 0); c.lineTo(4, 4); c.lineTo(-4, 4); c.closePath(); odShape(c, '#f6f4ef', 1); c.beginPath(); c.moveTo(-3, 0); c.lineTo(0, -7); c.lineTo(3, 0); c.closePath(); odShape(c, '#e9e4dc', 1); c.restore();
  // a few pebbles and a reed clump on the edge
  [[-128, -4, 4], [-120, 0, 3], [122, -6, 5], [130, -1, 3]].forEach(([px, py, r]) => { c.beginPath(); c.ellipse(px, py, r, r * .6, 0, 0, 7); odShape(c, '#8a8f96', 1); });
  for (let i = 0; i < 5; i++) { c.strokeStyle = '#3f7a4c'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(110 + i * 3, -4); c.quadraticCurveTo(108 + i * 4, -24, 106 + i * 5 + Math.sin(t + i) * 2, -34 - i * 3); c.stroke(); }
  c.fillStyle = '#6b4a32'; c.beginPath(); c.ellipse(118, -36, 2, 6, .2, 0, 7); c.fill();
  c.restore();
}

// ---------------------------------------------------------------- a tighter fire hydrant
function drawHydrant2(c, x, y, t = 0, lit = false, f = null) {
  odShadow(c, x, y + 2, 24 * OS);
  c.save(); c.translate(x, y); c.scale(OS, OS);
  const red = ['#ff5a4a', '#d6241e', '#7a0e0c'];
  if (f && f.puddle > 0) { c.fillStyle = `rgba(255,214,60,${Math.min(.6, f.puddle * .6)})`; c.beginPath(); c.ellipse(-4, 0, 14 + f.puddle * 30, 3 + f.puddle * 4, 0, 0, 7); c.fill(); }
  c.beginPath(); c.roundRect(-14, -6, 28, 6, 1.5); odShape(c, odGrad(c, -14, 0, 14, 0, red), 1.6);
  for (const bx of [-10, -3.5, 3.5, 10]) { c.fillStyle = '#f2c14e'; c.beginPath(); c.arc(bx, -3, 1, 0, 7); c.fill(); }
  c.beginPath(); c.moveTo(-10, -6); c.lineTo(-10, -34); c.lineTo(10, -34); c.lineTo(10, -6); c.closePath(); odShape(c, odGrad(c, -10, 0, 10, 0, red), 1.8);
  c.beginPath(); c.roundRect(-13, -38, 26, 5, 1.5); odShape(c, odGrad(c, -13, 0, 13, 0, red), 1.4);
  c.beginPath(); c.moveTo(-9, -38); c.quadraticCurveTo(-9, -50, 0, -50); c.quadraticCurveTo(9, -50, 9, -38); c.closePath(); odShape(c, odGrad(c, -9, 0, 9, 0, red), 1.6);
  c.beginPath(); c.moveTo(-2.5, -50); c.lineTo(-2.5, -55); c.lineTo(2.5, -55); c.lineTo(2.5, -50); c.closePath(); odShape(c, '#b01c18', 1);
  [-1, 1].forEach((s) => { c.beginPath(); c.roundRect(s > 0 ? 10 : -16, -26, 6, 8, 1); odShape(c, odGrad(c, 0, -26, 0, -18, red), 1.2); c.beginPath(); c.rect(s > 0 ? 15.5 : -17.5, -24.5, 2, 5); odShape(c, '#f2c14e', .8); });
  c.beginPath(); c.arc(0, -20, 5.4, 0, 7); odShape(c, '#b01c18', 1.2); c.beginPath(); c.moveTo(0, -23); c.lineTo(2.6, -18.5); c.lineTo(-2.6, -18.5); c.closePath(); c.fillStyle = '#f2c14e'; c.fill();
  c.fillStyle = 'rgba(255,255,255,.4)'; c.fillRect(-7, -32, 2.4, 24); c.fillRect(-6, -46, 2, 6);
  c.restore();
}

// ---------------------------------------------------------------- the gothic street light
// Black wrought iron: a fluted post on a heavy claw base, a scrolling arm with a pointed-arch lantern hanging
// from it, little spikes and finials. At night a real cone of warm light, drifting haze and moths.
function drawGothicLight(c, x, y, t = 0, lit = false) {
  odShadow(c, x, y + 2, 40 * OS);
  c.save(); c.translate(x, y); c.scale(OS, OS);
  const iron = ['#0e0d12', '#3a3844', '#0e0d12'], lx = 34, ly = -196;
  if (lit) {   // the pool of light and the cone, drawn first so the iron sits in front
    const fl = .92 + .08 * Math.sin(t * 7) * Math.sin(t * 2.3);
    const pool = c.createRadialGradient(lx, -2, 4, lx, -2, 90); pool.addColorStop(0, `rgba(255,190,110,${.42 * fl})`); pool.addColorStop(1, 'rgba(255,190,110,0)'); c.fillStyle = pool; c.beginPath(); c.ellipse(lx, -2, 90, 14, 0, 0, 7); c.fill();
    const cone = c.createLinearGradient(0, ly, 0, 0); cone.addColorStop(0, `rgba(255,200,120,${.32 * fl})`); cone.addColorStop(1, 'rgba(255,200,120,.03)'); c.fillStyle = cone; c.beginPath(); c.moveTo(lx - 8, ly + 18); c.lineTo(lx - 74, 0); c.lineTo(lx + 74, 0); c.lineTo(lx + 8, ly + 18); c.closePath(); c.fill();
    const halo = c.createRadialGradient(lx, ly + 8, 2, lx, ly + 8, 70); halo.addColorStop(0, `rgba(255,214,150,${.55 * fl})`); halo.addColorStop(1, 'rgba(255,214,150,0)'); c.fillStyle = halo; c.beginPath(); c.arc(lx, ly + 8, 70, 0, 7); c.fill();
    for (let i = 0; i < 7; i++) { const hx = lx - 50 + ((i * 37 + t * (6 + i)) % 100), hy = -40 - (i * 23) % 120; c.fillStyle = 'rgba(255,230,200,.05)'; c.beginPath(); c.ellipse(hx, hy, 26, 8, 0, 0, 7); c.fill(); }   // haze
    for (let i = 0; i < 3; i++) { const a = t * (2.4 + i * .7) + i * 2, mx = lx + Math.cos(a) * (14 + i * 5), my = ly + 8 + Math.sin(a * 1.3) * (10 + i * 3); c.fillStyle = 'rgba(255,245,220,.85)'; c.beginPath(); c.ellipse(mx, my, 1.6, .9, a, 0, 7); c.fill(); }   // moths
  }
  // claw-footed base
  c.beginPath(); c.moveTo(-20, 0); c.quadraticCurveTo(-16, -4, -12, -6); c.lineTo(-8, -26); c.lineTo(8, -26); c.lineTo(12, -6); c.quadraticCurveTo(16, -4, 20, 0); c.closePath(); odShape(c, odGrad(c, -20, 0, 20, 0, iron), 1.8);
  [-1, 1].forEach((s) => { c.beginPath(); c.arc(s * 18, -2, 3, 0, 7); odShape(c, '#2a2830', 1); });
  c.beginPath(); c.roundRect(-10, -32, 20, 7, 1); odShape(c, odGrad(c, -10, 0, 10, 0, iron), 1.4);
  // fluted post
  c.beginPath(); c.moveTo(-5, -32); c.lineTo(-3.4, -206); c.lineTo(3.4, -206); c.lineTo(5, -32); c.closePath(); odShape(c, odGrad(c, -5, 0, 5, 0, iron), 1.6);
  c.strokeStyle = 'rgba(160,150,190,.25)'; c.lineWidth = .7; for (const o of [-2, 0, 2]) { c.beginPath(); c.moveTo(o, -34); c.lineTo(o * .7, -204); c.stroke(); }
  c.beginPath(); c.roundRect(-7, -120, 14, 5, 1); odShape(c, '#1a1920', 1.2);
  // finial with a spike
  c.beginPath(); c.moveTo(-5, -206); c.lineTo(0, -226); c.lineTo(5, -206); c.closePath(); odShape(c, '#1a1920', 1.4); c.beginPath(); c.arc(0, -210, 3, 0, 7); odShape(c, '#2a2830', 1);
  // the scrolling arm
  c.strokeStyle = OD.line; c.lineWidth = 4.4; c.lineCap = 'round'; c.beginPath(); c.moveTo(2, -196); c.quadraticCurveTo(20, -212, lx, -208); c.stroke(); c.strokeStyle = '#2a2830'; c.lineWidth = 2.6; c.stroke();
  c.strokeStyle = '#2a2830'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(4, -184); c.bezierCurveTo(12, -184, 18, -196, 12, -200); c.bezierCurveTo(6, -204, 4, -196, 9, -194); c.stroke();
  c.beginPath(); c.moveTo(lx, -208); c.lineTo(lx, -202); c.stroke();
  // pointed-arch lantern
  c.save(); c.translate(lx, ly);
  c.beginPath(); c.moveTo(-10, -4); c.lineTo(0, -14); c.lineTo(10, -4); c.closePath(); odShape(c, '#1a1920', 1.4);
  c.beginPath(); c.moveTo(-8, -4); c.lineTo(-8, 16); c.lineTo(-4, 22); c.lineTo(4, 22); c.lineTo(8, 16); c.lineTo(8, -4); c.closePath(); odShape(c, lit ? odGrad(c, 0, -4, 0, 22, ['#fff3cf', '#ffc46b', '#ff8a2a']) : 'rgba(80,90,110,.85)', 1.6);
  c.strokeStyle = '#141318'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(0, -4); c.lineTo(0, 22); c.moveTo(-8, 8); c.quadraticCurveTo(-4, 2, 0, 1); c.quadraticCurveTo(4, 2, 8, 8); c.stroke();
  c.beginPath(); c.moveTo(-1, 22); c.lineTo(0, 28); c.lineTo(1, 22); c.fillStyle = '#1a1920'; c.fill();
  c.restore();
  c.restore();
}

// ---------------------------------------------------------------- big modern sculptures
// Corten arcs: two huge leaning, curving plates of weathered steel; you can walk between them.
function drawCortenArcs(c, x, y, t = 0) {
  odShadow(c, x, y + 2, 150 * OS);
  c.save(); c.translate(x, y); c.scale(OS, OS);
  // two long weathered-steel walls snaking in plan (an S), leaning in and out as they go. Each wall is drawn as
  // strips: the face you see is lit or in shadow depending on which way it's turned to you.
  const wall = (cx, amp, ph, H, len, tone) => {
    const N = 40, P = []; for (let i = 0; i <= N; i++) { const u = i / N, px = cx - len / 2 + len * u, pz = Math.sin(u * Math.PI * 1.3 + ph) * amp; P.push({ x: px, z: pz, lean: Math.sin(u * Math.PI + ph) * 12 }); }
    const quads = []; for (let i = 0; i < N; i++) { const a = P[i], b = P[i + 1]; quads.push({ a, b, z: (a.z + b.z) / 2, facing: (b.z - a.z) }); }
    quads.sort((p, q) => p.z - q.z);
    quads.forEach(({ a, b, facing }) => { const by0 = -a.z * .32, by1 = -b.z * .32, k = Math.max(-1, Math.min(1, facing / 3));
      c.beginPath(); c.moveTo(a.x, by0); c.lineTo(b.x, by1); c.lineTo(b.x + b.lean, by1 - H); c.lineTo(a.x + a.lean, by0 - H); c.closePath();
      const base = tone + k * 26; c.fillStyle = odGrad(c, 0, by0 - H, 0, by0, [`hsl(18,62%,${base * .62}%)`, `hsl(20,64%,${base * .5}%)`, `hsl(16,60%,${base * .34}%)`]); c.fill(); c.strokeStyle = c.fillStyle; c.lineWidth = .6; c.stroke(); });
    // rust speckle and drips
    for (let i = 0; i < 50; i++) { const q = P[Math.floor(odHash(i + tone) * N)], yy = -q.z * .32 - odHash(i + 3) * H; c.fillStyle = `rgba(${i % 2 ? '40,14,4' : '210,120,70'},${.1 + odHash(i + 7) * .12})`; c.beginPath(); c.ellipse(q.x + q.lean * (-yy / H), yy, 2 + odHash(i + 1) * 6, 1 + odHash(i + 2) * 3, 0, 0, 7); c.fill(); }
    // top edge catching the light, and the outline
    c.strokeStyle = 'rgba(240,170,120,.6)'; c.lineWidth = 1.6; c.beginPath(); P.forEach((q, i) => (i ? c.lineTo(q.x + q.lean, -q.z * .32 - H) : c.moveTo(q.x + q.lean, -q.z * .32 - H))); c.stroke();
    c.strokeStyle = OD.line; c.lineWidth = 1.6; c.beginPath(); c.moveTo(P[0].x, -P[0].z * .32); c.lineTo(P[0].x + P[0].lean, -P[0].z * .32 - H); c.moveTo(P[N].x, -P[N].z * .32); c.lineTo(P[N].x + P[N].lean, -P[N].z * .32 - H); c.stroke();
    c.fillStyle = 'rgba(60,20,6,.35)'; c.beginPath(); P.forEach((q, i) => (i ? c.lineTo(q.x, -q.z * .32) : c.moveTo(q.x, -q.z * .32))); for (let i = N; i >= 0; i--) c.lineTo(P[i].x + P[i].lean * .15, -P[i].z * .32 - H * .15); c.closePath(); c.fill();
  };
  wall(-10, 34, 0, 150, 230, 78); wall(20, 30, 2.2, 132, 220, 92);
  c.restore();
}
// Chrome loop: a huge polished-steel knot that reflects a stripy sky and the ground
function drawChromeLoop(c, x, y, t = 0) {
  odShadow(c, x, y + 2, 100 * OS);
  c.save(); c.translate(x, y); c.scale(OS, OS);
  const P = (u) => { const a = u * Math.PI * 2; return [Math.sin(a) * 56 + Math.sin(2 * a) * 26, -70 - Math.cos(a) * 46 - Math.cos(2 * a) * 34]; };
  const chrome = (x0, y0) => { const g = c.createLinearGradient(x0 - 20, y0 - 20, x0 + 20, y0 + 20); g.addColorStop(0, '#f8fbff'); g.addColorStop(.3, '#9fb2c8'); g.addColorStop(.48, '#20242e'); g.addColorStop(.55, '#d8c0a0'); g.addColorStop(.75, '#fefefe'); g.addColorStop(1, '#6a7890'); return g; };
  // a stand
  c.beginPath(); c.roundRect(-34, -14, 68, 14, 2); odShape(c, odGrad(c, -34, 0, 34, 0, ['#3a3a42', '#6a6a74', '#2a2a30']), 1.6);
  // draw the tube as many overlapping discs, back half first, so it reads as one smooth loop
  const N = 180, pts = []; for (let i = 0; i < N; i++) { const u = i / N, [px, py] = P(u); pts.push({ px, py, z: Math.sin(u * Math.PI * 4 + .4), i }); }
  pts.sort((a, b) => a.z - b.z).forEach(({ px, py, z }) => { const r = 15 + z * 2; c.beginPath(); c.arc(px, py, r, 0, 7); c.fillStyle = chrome(px, py); c.fill(); });
  // outline + glints
  c.strokeStyle = 'rgba(28,18,36,.35)'; c.lineWidth = 1; c.beginPath(); for (let i = 0; i <= 60; i++) { const [px, py] = P(i / 60); i ? c.lineTo(px, py - 15) : c.moveTo(px, py - 15); } c.stroke();
  for (let i = 0; i < 5; i++) { const u = (i / 5 + t * .02) % 1, [px, py] = P(u); c.fillStyle = 'rgba(255,255,255,.9)'; c.beginPath(); c.ellipse(px - 5, py - 7, 4, 1.6, -.6, 0, 7); c.fill(); }
  c.restore();
}
// Red stabile: tall sharp-edged plates of red-painted steel bolted together, arching over
function drawRedStabile(c, x, y, t = 0) {
  odShadow(c, x, y + 2, 110 * OS);
  c.save(); c.translate(x, y); c.scale(OS, OS);
  const red = (x0, x1) => odGrad(c, x0, 0, x1, 0, ['#ff4a32', '#e0180e', '#9a0a04']);
  const fin = (draw, x0, x1) => { c.beginPath(); draw(); c.closePath(); odShape(c, red(x0, x1), 2.2); };
  // three curved legs that meet in the middle, and a sweeping crescent on top
  fin(() => { c.moveTo(-110, 0); c.quadraticCurveTo(-70, -60, -30, -150); c.lineTo(-14, -142); c.quadraticCurveTo(-60, -70, -84, 0); }, -110, -14);
  fin(() => { c.moveTo(100, 0); c.quadraticCurveTo(60, -50, 10, -150); c.lineTo(-4, -140); c.quadraticCurveTo(40, -70, 70, 0); }, -4, 100);
  fin(() => { c.moveTo(-8, 0); c.quadraticCurveTo(-4, -60, -20, -120); c.lineTo(-8, -124); c.quadraticCurveTo(10, -60, 10, 0); }, -20, 10);
  fin(() => { c.moveTo(-60, -168); c.quadraticCurveTo(-10, -126, 40, -150); c.quadraticCurveTo(90, -176, 110, -236); c.quadraticCurveTo(80, -200, 40, -186); c.quadraticCurveTo(-10, -170, -60, -168); }, -60, 110);
  fin(() => { c.moveTo(-34, -150); c.lineTo(-2, -144); c.lineTo(2, -164); c.lineTo(-30, -170); }, -34, 2);
  c.fillStyle = '#5a0602'; [[-22, -150], [-10, -156], [-18, -164], [-6, -146]].forEach(([bx, by]) => { c.beginPath(); c.arc(bx, by, 1.6, 0, 7); c.fill(); });
  c.strokeStyle = 'rgba(255,255,255,.25)'; c.lineWidth = 2; c.beginPath(); c.moveTo(-100, -4); c.quadraticCurveTo(-64, -64, -30, -142); c.moveTo(-50, -168); c.quadraticCurveTo(-10, -132, 36, -154); c.stroke();
  c.restore();
}

// ---------------------------------------------------------------- register: the new set replaces the old outdoor list
(function () {
  if (typeof FURNITURE === 'undefined') return;
  const out = (o) => Object.assign({ play: true, outdoor: true, cx: 0, perches: [] }, o);
  Object.assign(FURNITURE, {
    willow: out({ name: 'Weeping willow', draw: drawWillow, w: 250 * OS, h: 262 * OS, geo: { tie: SLACK_H } }),
    magnolia: out({ name: 'Magnolia', draw: drawMagnolia, w: 320 * OS, h: 280 * OS, geo: { tie: SLACK_H } }),
    cherry: out({ name: 'Cherry blossom', draw: drawCherry, w: 230 * OS, h: 248 * OS, geo: { tie: SLACK_H } }),
    slackline: out({ name: 'Slackline', draw: drawSlackBundle, w: 50 * OS, h: 22 * OS, geo: {} }),
    corten: out({ name: 'Sichard Rerra Sculpture', draw: drawCortenArcs, w: 270 * OS, h: 172 * OS, geo: {} }),
    chromeloop: out({ name: 'Chrome loop', draw: drawChromeLoop, w: 170 * OS, h: 170 * OS, geo: {} }),
    stabile: out({ name: 'Sarc di Muvero sculpture', draw: drawRedStabile, w: 210 * OS, h: 240 * OS, geo: {} }),
  });
  if (FURNITURE.pool) Object.assign(FURNITURE.pool, { name: 'Pool', draw: drawPoolNight, w: 360 * OS, h: 190 * OS, cx: 10 * OS });
  if (FURNITURE.lake) Object.assign(FURNITURE.lake, { name: 'Lake', draw: drawPuddleLake, w: 290 * OS, h: 60 * OS });
  if (FURNITURE.hydrant) Object.assign(FURNITURE.hydrant, { draw: drawHydrant2, w: 40 * OS, h: 58 * OS });
  if (FURNITURE.lamppost) Object.assign(FURNITURE.lamppost, { name: 'Street light', draw: drawGothicLight, w: 110 * OS, h: 240 * OS, cx: 14 * OS });
  if (FURNITURE.swings) Object.assign(FURNITURE.swings, { name: 'Imperial swing', draw: drawOrnateSwing, w: 270 * PGS, h: 190 * PGS,
    geo: { bar: SWING1_GEO.bar * PGS, seats: [0], chain: SWING1_GEO.chain * PGS, seat: (i, a) => sc2(SWING1_GEO.seat(0, a)) } });
  if (FURNITURE.slide) Object.assign(FURNITURE.slide, { name: 'Slide from outer space', draw: drawSpaceSlide, w: 230 * PGS, h: 300 * PGS, cx: 40 * PGS, perches: [], space: true });
  if (typeof pgSwingStep === 'function') window.pgSwingStep = pgSwingStep1;
  ['dome', 'tree', 'pine', 'bench', 'birdbath', 'mailbox'].forEach((k) => delete FURNITURE[k]);
})();
