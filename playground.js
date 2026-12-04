// Playground pieces for the desktop: a slide, a dome climber and a swing set.
// Drawn with code like the rest of the furniture. (x, y) is the middle of where the piece
// stands; up is negative. Each piece also exports the paths creatures use to play on it,
// in the same local space, so Locin and the hatched creatures can climb, slide and swing.
// Placed anywhere you like; they don't fall like the house does.

// everything is drawn in its own units and shown PGS times bigger, so the pieces are a good size next to the creatures
const PGS = 1.45;
const PG = {
  line: 'rgba(28,18,36,0.92)',
  rb: ['#ff2fd2', '#ff6a00', '#ffe600', '#39ff14', '#00e5ff', '#8a5cff'],
  metal: ['#9fe9ff', '#3fb3d6', '#1b6f8f'], deep: ['#5a3fd6', '#3a2696', '#22175e'],
};
function pgShape(ctx, fill, lw = 2) { ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = PG.line; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke(); }
function pgGrad(ctx, x0, y0, x1, y1, stops) { const g = ctx.createLinearGradient(x0, y0, x1, y1); stops.forEach((c, i) => g.addColorStop(i / (stops.length - 1), c)); return g; }
function pgShadow(ctx, x, y, w) { const g = ctx.createRadialGradient(x, y, 0, x, y, w); g.addColorStop(0, 'rgba(15,8,25,0.34)'); g.addColorStop(1, 'rgba(15,8,25,0)');
  ctx.save(); ctx.translate(x, y); ctx.scale(1, 0.14); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, w, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
// a round bar between two points with a highlight down one side
function pgBar(ctx, x0, y0, x1, y1, w, cols) {
  const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, nx = -dy / L * w / 2, ny = dx / L * w / 2;
  ctx.beginPath(); ctx.moveTo(x0 + nx, y0 + ny); ctx.lineTo(x1 + nx, y1 + ny); ctx.lineTo(x1 - nx, y1 - ny); ctx.lineTo(x0 - nx, y0 - ny); ctx.closePath();
  pgShape(ctx, pgGrad(ctx, x0 + nx, y0 + ny, x0 - nx, y0 - ny, cols), Math.max(1.2, w * .28));
  ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = Math.max(1, w * .18); ctx.beginPath(); ctx.moveTo(x0 + nx * .4, y0 + ny * .4); ctx.lineTo(x1 + nx * .4, y1 + ny * .4); ctx.stroke();
}
function bez(p0, p1, p2, p3, u) { const v = 1 - u; return [v * v * v * p0[0] + 3 * v * v * u * p1[0] + 3 * v * u * u * p2[0] + u * u * u * p3[0], v * v * v * p0[1] + 3 * v * v * u * p1[1] + 3 * v * u * u * p2[1] + u * u * u * p3[1]]; }

// ---------------------------------------------------------------- slide
// A tall ladder up to a little deck, then a long glossy chute that swoops down and out.
const SLIDE_GEO = {
  ladder: [[-80, 0], [-74, -124]], deck: [-62, -128], deckX: [-86, -42],
  chuteC: [[-42, -126], [6, -120], [34, -34], [104, -10]],
  chute(u) { const [a, b, c, d] = this.chuteC; if (u <= 1) return bez(a, b, c, d, u); return [d[0] + (u - 1) * 30, d[1]]; },
  end: [126, 0],
};
function drawSlide(ctx, x, y, t = 0) {
  pgShadow(ctx, x + 10 * PGS, y + 1, 120 * PGS);
  ctx.save(); ctx.translate(x, y); ctx.scale(PGS, PGS);
  // back rail of the ladder and the chute's support post
  pgBar(ctx, -70, 0, -66, -142, 6, PG.metal);
  { let u = .5; for (let i = 0; i < 20; i++) { const [px] = bez(...SLIDE_GEO.chuteC, u); u += (40 - px) / 300; } const [, py] = bez(...SLIDE_GEO.chuteC, u); pgBar(ctx, 40, 0, 40, py + 8, 6, PG.deep); }
  pgBar(ctx, -44, 0, -44, -124, 6, PG.deep);
  // the chute: a deep glossy ribbon with a raised lip
  const C = SLIDE_GEO.chuteC, top = [], bot = [];
  for (let i = 0; i <= 30; i++) { const u = i / 30, [px, py] = bez(...C, u); top.push([px, py - 7]); bot.push([px, py + 9]); }
  top.push([132, -18]); bot.push([132, -2]);
  ctx.beginPath(); top.forEach(([a, b], i) => (i ? ctx.lineTo(a, b) : ctx.moveTo(a, b))); for (let i = bot.length - 1; i >= 0; i--) ctx.lineTo(...bot[i]); ctx.closePath();
  pgShape(ctx, pgGrad(ctx, -40, -130, 130, 0, ['#ff2fd2', '#ff3f8a', '#ff6a00', '#ffb000']), 2.4);
  // side wall shading and the shiny lip
  ctx.save(); ctx.clip(); ctx.fillStyle = 'rgba(40,0,40,.28)'; ctx.beginPath(); bot.forEach(([a, b], i) => (i ? ctx.lineTo(a, b - 6) : ctx.moveTo(a, b - 6))); for (let i = bot.length - 1; i >= 0; i--) ctx.lineTo(bot[i][0], bot[i][1] + 2); ctx.fill(); ctx.restore();
  ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 2.5; ctx.beginPath(); top.forEach(([a, b], i) => (i ? ctx.lineTo(a, b + 3) : ctx.moveTo(a, b + 3))); ctx.stroke();
  const sh = ((t * .35) % 1.4) - .2; if (sh > 0 && sh < 1) { const [px, py] = bez(...C, sh); const g = ctx.createRadialGradient(px, py, 0, px, py, 18); g.addColorStop(0, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(px, py, 18, 0, Math.PI * 2); ctx.fill(); }
  // deck with a little rainbow edge
  ctx.beginPath(); ctx.roundRect(-90, -132, 50, 9, 3); pgShape(ctx, pgGrad(ctx, 0, -132, 0, -123, PG.deep), 2);
  PG.rb.forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(-88 + i * 7.6, -125.5, 7.6, 2); });
  // guard rail round the deck
  ctx.strokeStyle = PG.line; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-88, -130); ctx.lineTo(-88, -156); ctx.quadraticCurveTo(-88, -162, -80, -162); ctx.lineTo(-50, -162); ctx.quadraticCurveTo(-42, -162, -42, -150); ctx.lineTo(-42, -130); ctx.stroke();
  ctx.strokeStyle = '#3fb3d6'; ctx.lineWidth = 3.4; ctx.stroke(); ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 1; ctx.stroke();
  // ladder: front rail and rungs
  for (let r = 0; r < 7; r++) { const yy = -14 - r * 17.5, xa = -84 + r * .9 + 0, xb = -66 + r * .4; pgBar(ctx, xa, yy, xb, yy, 4.5, ['#ffe600', '#ffb000', '#b56a00']); }
  pgBar(ctx, -88, 0, -82, -142, 6, PG.metal);
  // little feet
  [-88, -70, -44, 36].forEach((fx) => { ctx.beginPath(); ctx.ellipse(fx, 0, 6, 2.4, 0, 0, Math.PI * 2); pgShape(ctx, '#22175e', 1.2); });
  ctx.restore();
}
const sc2 = ([x, y]) => [x * PGS, y * PGS];
const SLIDE = { w: 230 * PGS, h: 166 * PGS, cx: 20 * PGS, perches: [{ x1: -84 * PGS, x2: -46 * PGS, y: -132 * PGS, kind: 'deck' }],
  geo: { ladder: SLIDE_GEO.ladder.map(sc2), deck: sc2(SLIDE_GEO.deck), chute: (u) => sc2(SLIDE_GEO.chute(u)), end: sc2(SLIDE_GEO.end) } };

// ---------------------------------------------------------------- dome climber
// A geodesic dome of rainbow bars and bright joints. Climbers go up and over, snakes weave through.
const DOME_R = 80;
const DOME_GEO = {
  R: DOME_R,
  // along the front surface, from the left foot (0) over the top (.5) to the right foot (1)
  arc(u) { const a = Math.PI * u; return [-Math.cos(a) * DOME_R, -Math.sin(a) * DOME_R * 0.98]; },
  top: [0, -DOME_R], inside: [0, -DOME_R + 14],
};
function domePts() {
  const rings = [[0, 10], [0.36, 10], [0.72, 10], [1.1, 5]], P = [];
  rings.forEach(([e, n], ri) => { const row = []; for (let i = 0; i < n; i++) { const az = (i + (ri % 2) * .5) / n * Math.PI * 2; row.push({ x: DOME_R * Math.cos(e) * Math.sin(az), y: -DOME_R * Math.sin(e) * 0.98 - DOME_R * Math.cos(e) * Math.cos(az) * 0.16, z: Math.cos(az) * Math.cos(e) }); } P.push(row); });
  P.push([{ x: 0, y: -DOME_R * 0.98 - 2, z: .2 }]);
  return P;
}
const DOME_PTS = domePts();
function drawDome(ctx, x, y, t = 0) {
  pgShadow(ctx, x, y + 2, 110 * PGS);
  ctx.save(); ctx.translate(x, y); ctx.scale(PGS, PGS);
  const P = DOME_PTS, edges = [];
  P.forEach((row, ri) => { row.forEach((p, i) => { if (row.length > 1) edges.push([p, row[(i + 1) % row.length], ri]); const up = P[ri + 1]; if (!up) return;
    if (up.length === 1) edges.push([p, up[0], ri]); else { const k = up.length / row.length; edges.push([p, up[Math.floor(i * k) % up.length], ri]); edges.push([p, up[Math.floor(i * k + (up.length === row.length ? (ri % 2 ? 0 : -1) : 0) + up.length) % up.length], ri]); } }); });
  // base ring on the ground
  ctx.beginPath(); ctx.ellipse(0, 0, DOME_R + 2, DOME_R * 0.16, 0, 0, Math.PI * 2); ctx.strokeStyle = PG.line; ctx.lineWidth = 7; ctx.stroke(); ctx.strokeStyle = '#3a2696'; ctx.lineWidth = 4; ctx.stroke();
  const draw = (front) => edges.forEach(([a, b], j) => { const z = (a.z + b.z) / 2; if ((z > -0.05) !== front) return; const c = PG.rb[j % PG.rb.length];
    ctx.lineCap = 'round'; ctx.strokeStyle = PG.line; ctx.lineWidth = front ? 6.5 : 4.5; ctx.globalAlpha = front ? 1 : .55; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    ctx.strokeStyle = c; ctx.lineWidth = front ? 3.8 : 2.4; ctx.stroke(); if (front) { ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 1; ctx.stroke(); } ctx.globalAlpha = 1; });
  draw(false);
  P.flat().forEach((p) => { if (p.z <= -0.05) { ctx.globalAlpha = .55; } ctx.beginPath(); ctx.arc(p.x, p.y, p.z > -0.05 ? 3.6 : 2.6, 0, Math.PI * 2); pgShape(ctx, '#f2efe6', 1.2); ctx.globalAlpha = 1; });
  draw(true);
  P.flat().forEach((p) => { if (p.z <= -0.05) return; ctx.beginPath(); ctx.arc(p.x, p.y, 3.8, 0, Math.PI * 2); pgShape(ctx, '#ffffff', 1.4); });
  // a little flag on top
  const fl = Math.sin(t * 3) * 3; ctx.strokeStyle = PG.line; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(0, -DOME_R); ctx.lineTo(0, -DOME_R - 30); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, -DOME_R - 30); ctx.quadraticCurveTo(10, -DOME_R - 30 + fl, 20, -DOME_R - 25 + fl); ctx.lineTo(0, -DOME_R - 18); ctx.closePath(); pgShape(ctx, pgGrad(ctx, 0, 0, 20, 0, ['#39ff14', '#00e5ff']), 1.5);
  ctx.restore();
}
const DOME = { w: 176 * PGS, h: 116 * PGS, perches: [{ x1: -18 * PGS, x2: 18 * PGS, y: -DOME_R * PGS, kind: 'top' }], geo: { R: DOME_R * PGS, arc: (u) => sc2(DOME_GEO.arc(u)), top: sc2(DOME_GEO.top), inside: sc2(DOME_GEO.inside) } };

// ---------------------------------------------------------------- swing set
// An A-frame with two swings. Each swing remembers its angle (f.sw) so riders really swing.
const SWING_GEO = { bar: -132, seats: [-36, 36], chain: 96, seat(i, a) { const sx = this.seats[i]; return [sx + Math.sin(a) * this.chain, this.bar + Math.cos(a) * this.chain]; } };
function drawSwings(ctx, x, y, t = 0, lit = false, f = null) {
  pgShadow(ctx, x, y + 1, 120 * PGS);
  ctx.save(); ctx.translate(x, y); ctx.scale(PGS, PGS);
  const G = SWING_GEO, bar = G.bar;
  // far legs
  pgBar(ctx, -96, bar, -112, 0, 6, PG.deep); pgBar(ctx, 96, bar, 80, 0, 6, PG.deep);
  // top bar
  pgBar(ctx, -102, bar, 102, bar, 9, ['#8a5cff', '#5a3fd6', '#22175e']);
  ctx.fillStyle = '#ffe600'; [-102, 102].forEach((bx) => { ctx.beginPath(); ctx.arc(bx, bar, 5.5, 0, Math.PI * 2); pgShape(ctx, '#ffe600', 1.4); });
  // swings
  const sw = (f && f.sw) || [];
  G.seats.forEach((sx, i) => { const a = sw[i] != null ? sw[i] : Math.sin(t * 1.3 + i * 2) * .04, [px, py] = G.seat(i, a), dx = Math.cos(a), dy = -Math.sin(a);
    [-12, 12].forEach((o) => { const ax = sx + o * dx * .9, ay = bar, bx = px + o * dx, by = py + o * dy * .2; ctx.strokeStyle = PG.line; ctx.lineWidth = 3.6; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
      ctx.strokeStyle = '#d8dde6'; ctx.lineWidth = 2; ctx.setLineDash([3, 2.4]); ctx.stroke(); ctx.setLineDash([]); });
    ctx.save(); ctx.translate(px, py); ctx.rotate(-a); ctx.beginPath(); ctx.roundRect(-17, -3, 34, 7, 3.5); pgShape(ctx, pgGrad(ctx, 0, -3, 0, 4, i ? ['#00e5ff', '#008fb3'] : ['#ff2fd2', '#a3007f']), 1.8); ctx.restore(); });
  // near legs
  pgBar(ctx, -102, bar, -86, 0, 7, ['#8a5cff', '#5a3fd6', '#22175e']); pgBar(ctx, 102, bar, 118, 0, 7, ['#8a5cff', '#5a3fd6', '#22175e']);
  [-112, -86, 80, 118].forEach((fx) => { ctx.beginPath(); ctx.ellipse(fx, 0, 7, 2.6, 0, 0, Math.PI * 2); pgShape(ctx, '#22175e', 1.2); });
  ctx.restore();
}
const SWINGS = { w: 236 * PGS, h: 140 * PGS, perches: [], geo: { bar: SWING_GEO.bar * PGS, seats: SWING_GEO.seats.map((v) => v * PGS), chain: SWING_GEO.chain * PGS, seat: (i, a) => sc2(SWING_GEO.seat(i, a)) } };

// swing physics shared by the overlay and whoever is riding: each swing has an amplitude that a rider
// pumps up toward f.swT[i] and that dies away on its own when nobody's on it.
function pgSwingStep(f, dt, t) {
  if (!f.sw) { f.sw = [0, 0]; f.swA = [0, 0]; f.swP = [0, 1.3]; f.swT = [0, 0]; }
  for (let i = 0; i < 2; i++) { f.swP[i] += dt * 2.25; const tg = f.swT[i] || 0, up = tg > f.swA[i]; f.swA[i] += (tg - f.swA[i]) * (1 - Math.exp(-dt * (up ? .7 : .5)));
    f.sw[i] = f.swA[i] * Math.sin(f.swP[i]) + (1 - Math.min(1, f.swA[i] * 12)) * Math.sin(t * 1.3 + i * 2) * .035; }
}
const PLAYGROUND = {
  slide: { name: 'Slide', draw: drawSlide, ...SLIDE, play: true },
  dome: { name: 'Dome climber', draw: drawDome, ...DOME, play: true },
  swings: { name: 'Swing set', draw: drawSwings, ...SWINGS, play: true },
};
if (typeof FURNITURE !== 'undefined') Object.assign(FURNITURE, PLAYGROUND);

// the play paths for one placed piece, mirrored (f.flip = -1) and scaled (f.scale) to match how it's drawn
function pgGeo(f) {
  const D = FURNITURE[f.kind], base = D && D.geo; if (!base) return null;
  const fl = f.flip === -1 ? -1 : 1, sc = f.scale || 1, T = ([x, y]) => [x * fl * sc, y * sc];
  if (f.kind === 'slide' && D.space && typeof spaceGeo === 'function') { const g = spaceGeo(f._skyH), S = ([x, y]) => [x * PGS * fl * sc, y * PGS * sc];
    return { dir: fl, space: true, H: g.H * PGS * sc, ladder: g.ladder.map(S), deck: S(g.deck), chute: (u) => S(g.chute(u)), end: S(g.end) }; }
  if (f.kind === 'slide') return { dir: fl, ladder: base.ladder.map(T), deck: T(base.deck), chute: (u) => T(base.chute(u)), end: T(base.end) };
  if (f.kind === 'dome') return { dir: fl, R: base.R * sc, arc: (u) => { const [x, y] = base.arc(u); return [x * sc, y * sc]; }, top: T(base.top), inside: T(base.inside) };
  if (f.kind === 'swings') return { dir: fl, bar: base.bar * sc, seats: base.seats.map((v) => v * fl * sc), chain: base.chain * sc, seat: (i, a) => T(base.seat(i, a)) };
  return Object.assign({ dir: fl }, base);
}
