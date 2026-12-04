// Locin's look. Everything is drawn with code, so he can be posed any way.
//
// Locin is an imaginary creature: the long body of a snake covered in short,
// super-soft tan fur with a creamy belly, his same round soft face with big,
// gentle baby-blue eyes, heavy bloodhound ears (that still perk up) and a long
// bloodhound tongue. He wears a glossy black patent-leather hoodie with a red
// lining on his raised front, pulls the big hood up now and then, and carries
// a torch curled in the tip of his tail at night.
//
// locin.js works out where every part of him is (his body is a chain of points
// that follows the path he has travelled); this file only draws it.

const C = {
  line: 'rgba(66,40,22,0.85)',
  fur: '#d8a96c', furLight: '#efcd96', furShade: '#b98950', furDeep: '#94673a',
  belly: '#f7e9cf', bellyShade: '#e6d1ab', cream: '#fbf1e1', creamShade: '#ead8bd',
  earEdge: '#a8773f', earInner: '#c4935a',
  nose: '#26191a', mouth: '#5e3730', mouthIn: '#8e3d4c',
  tongue: '#ef8199', tongueDeep: '#c95b77', tongueLight: '#ffc0cd',
  glow: '127,227,212',
  iris: '#86c5ef', irisDeep: '#3f7fbd', irisLight: '#dcf2ff', pupil: '#1d1a2e', lid: '#3a2618',
  blush: 'rgba(240,120,130,0.30)',
  coat: '#131218', coatLight: '#4a4c63', coatShade: '#08080b', coatShine: 'rgba(225,230,255,0.85)', lining: '#a32d33',
  string: '#e4ddd2', clasp: '#d8d4e0',
  stick: '#5a3c25',
};

const HEAD_R = 13.5;

// Floppy parts with physics (simulated in locin.js): his two bloodhound ears.
const HAIR_LOCKS = [
  { name: 'earL', kind: 'ear', side: -1, n: 8, seg: 5.2, w: 7.2 },
  { name: 'earR', kind: 'ear', side: 1, n: 8, seg: 5.2, w: 7.2 },
];

function dir(a) { return [Math.sin(a), Math.cos(a)]; }
function add(p, d, len) { return [p[0] + d[0] * len, p[1] + d[1] * len]; }
function rotV(v, a) { const c = Math.cos(a), s = Math.sin(a); return [v[0] * c - v[1] * s, v[0] * s + v[1] * c]; }
function perp(a, b) { const d = [b[0] - a[0], b[1] - a[1]]; const n = Math.hypot(d[0], d[1]) || 1; return [-d[1] / n, d[0] / n]; }
function off(p, n, k) { return [p[0] + n[0] * k, p[1] + n[1] * k]; }
function mid(a, b) { return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; }
function lerp(a, b, t) { return a + (b - a) * t; }
function seg(ctx, a, b, w, color) {
  ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
}
function circle(ctx, p, r, color) { ctx.fillStyle = color; ctx.beginPath(); ctx.arc(p[0], p[1], r, 0, Math.PI * 2); ctx.fill(); }
function smoothPath(ctx, pts, closed = true) {
  ctx.beginPath();
  const n = pts.length;
  if (n < 2) return;
  if (!closed) {
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < n - 1; i++) { const m = mid(pts[i], pts[i + 1]); ctx.quadraticCurveTo(pts[i][0], pts[i][1], m[0], m[1]); }
    ctx.lineTo(pts[n - 1][0], pts[n - 1][1]);
    return;
  }
  const m0 = mid(pts[n - 1], pts[0]);
  ctx.moveTo(m0[0], m0[1]);
  for (let i = 0; i < n; i++) { const m = mid(pts[i], pts[(i + 1) % n]); ctx.quadraticCurveTo(pts[i][0], pts[i][1], m[0], m[1]); }
  ctx.closePath();
}
function softShape(ctx, pts, fill, lineW = 1.5) {
  smoothPath(ctx, pts);
  ctx.strokeStyle = C.line; ctx.lineWidth = lineW; ctx.lineJoin = 'round'; ctx.stroke();
  ctx.fillStyle = fill; ctx.fill();
}

// Body thickness along his length: s = 0 at the base of his neck, 1 at the tail tip.
function bodyR(s) { return 0.9 + 6.4 * Math.pow(Math.max(0, 1 - s), 0.65) + 0.9 * Math.sin(Math.min(1, s * 2.2) * Math.PI) * (1 - s); }

// ---------------------------------------------------------------- body
// A run of body: points [{x,y,r}], filled as one smooth tube of fur with a
// creamy belly on one side. bellySide(i, n) picks which normal is the belly.
function drawTube(ctx, pts, bellyPick, opts = {}) {
  const n = pts.length;
  if (n < 2) return;
  const norms = [], L = [], R = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
    const nn = perp([a.x, a.y], [b.x, b.y]);
    norms.push(nn);
    L.push(off([pts[i].x, pts[i].y], nn, pts[i].r));
    R.push(off([pts[i].x, pts[i].y], nn, -pts[i].r));
  }
  const capA = pts[0], capB = pts[n - 1];
  const outline = () => {
    ctx.beginPath();
    ctx.moveTo(L[0][0], L[0][1]);
    for (let i = 1; i < n; i++) { const m = mid(L[i - 1], L[i]); ctx.quadraticCurveTo(L[i - 1][0], L[i - 1][1], m[0], m[1]); }
    ctx.lineTo(L[n - 1][0], L[n - 1][1]);
    // rounded end
    if (opts.capEnd !== false) {
      const db = [capB.x - pts[n - 2].x, capB.y - pts[n - 2].y]; const dl = Math.hypot(db[0], db[1]) || 1;
      ctx.quadraticCurveTo(capB.x + db[0] / dl * capB.r * 1.2, capB.y + db[1] / dl * capB.r * 1.2, R[n - 1][0], R[n - 1][1]);
    } else ctx.lineTo(R[n - 1][0], R[n - 1][1]);
    for (let i = n - 2; i >= 0; i--) { const m = mid(R[i + 1], R[i]); ctx.quadraticCurveTo(R[i + 1][0], R[i + 1][1], m[0], m[1]); }
    ctx.lineTo(R[0][0], R[0][1]);
    if (opts.capStart !== false) {
      const da = [capA.x - pts[1].x, capA.y - pts[1].y]; const al = Math.hypot(da[0], da[1]) || 1;
      ctx.quadraticCurveTo(capA.x + da[0] / al * capA.r * 1.2, capA.y + da[1] / al * capA.r * 1.2, L[0][0], L[0][1]);
    }
    ctx.closePath();
  };
  outline(); ctx.fillStyle = opts.fill || C.fur; ctx.fill();
  ctx.strokeStyle = C.line; ctx.lineWidth = 1.7; ctx.lineJoin = 'round';
  if (opts.capStart === false || opts.capEnd === false) {
    smoothPath(ctx, L, false); ctx.stroke(); smoothPath(ctx, R, false); ctx.stroke();
    if (opts.capEnd !== false) { outline(); ctx.save(); ctx.globalCompositeOperation = 'destination-over'; ctx.restore(); }
  } else { outline(); ctx.stroke(); }
  if (opts.dim) { ctx.save(); outline(); ctx.fillStyle = 'rgba(40,24,10,0.28)'; ctx.fill(); ctx.restore(); }
  if (opts.plain) return;
  ctx.save(); outline(); ctx.clip();
  // belly
  const bL = [], bR = [], back = [];
  for (let i = 0; i < n; i++) {
    const s = bellyPick(norms[i], i) ? 1 : -1;
    const p = [pts[i].x, pts[i].y], r = pts[i].r;
    const k0 = opts.bellyFrom ?? 0.45;
    bL.push(off(p, norms[i], s * r * k0)); bR.push(off(p, norms[i], s * r * 1.1));
    back.push(off(p, norms[i], -s * r * 0.55));
  }
  ctx.beginPath(); ctx.moveTo(bL[0][0], bL[0][1]);
  for (const q of bL.slice(1)) ctx.lineTo(q[0], q[1]);
  for (const q of bR.slice().reverse()) ctx.lineTo(q[0], q[1]);
  ctx.closePath(); ctx.fillStyle = C.belly; ctx.fill();
  // soft scales of belly fur
  ctx.strokeStyle = C.bellyShade; ctx.lineWidth = 0.6; ctx.globalAlpha = 0.7;
  for (let i = 1; i < n - 1; i += 2) { ctx.beginPath(); ctx.moveTo(bL[i][0], bL[i][1]); ctx.lineTo(bR[i][0], bR[i][1]); ctx.stroke(); }
  ctx.globalAlpha = 1;
  // a warm light along his back and a soft darker shade at the edge
  ctx.globalAlpha = 0.55; ctx.strokeStyle = C.furLight; ctx.lineWidth = 2.2;
  smoothPath(ctx, back, false); ctx.stroke();
  ctx.globalAlpha = 0.35; ctx.strokeStyle = C.furShade; ctx.lineWidth = 2.6;
  const edge = back.map((q, i) => off(q, norms[i], -(bellyPick(norms[i], i) ? 1 : -1) * pts[i].r * 0.42));
  smoothPath(ctx, edge, false); ctx.stroke();
  // soft darker saddles across his back, like a snake's markings in fur
  if (opts.marks) {
    ctx.globalAlpha = 0.32; ctx.fillStyle = C.furDeep;
    for (let i = 2; i < n - 3; i += 4) {
      const s = bellyPick(norms[i], i) ? 1 : -1, r = pts[i].r;
      const c = off([pts[i].x, pts[i].y], norms[i], -s * r * 0.55);
      const tdir = [norms[i][1], -norms[i][0]];
      ctx.beginPath(); ctx.ellipse(c[0], c[1], Math.max(0.8, r * 0.55), Math.max(0.6, r * 0.42), Math.atan2(tdir[1], tdir[0]), 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  // short soft fur strokes
  ctx.globalAlpha = 0.45; ctx.strokeStyle = C.furShade; ctx.lineWidth = 0.6;
  for (let i = 1; i < n - 1; i++) {
    const s = bellyPick(norms[i], i) ? 1 : -1;
    const p = off([pts[i].x, pts[i].y], norms[i], -s * pts[i].r * (0.25 + 0.3 * ((i * 7) % 3) / 3));
    const tdir = [norms[i][1], -norms[i][0]];
    ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(p[0] + tdir[0] * 1.6 - norms[i][0] * s * 0.8, p[1] + tdir[1] * 1.6 - norms[i][1] * s * 0.8); ctx.stroke();
  }
  ctx.restore();
}

// Where his body turns round (coiled on a window or asleep), shade it by how
// far round it is: brightest facing you, darker as it turns away.
function shadeRun(ctx, pts) {
  if (!pts.some((q) => q.shade)) return;
  ctx.save(); ctx.lineCap = 'butt';
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1];
    if (!a.shade && !b.shade) continue;
    const z = (a.z + b.z) / 2, r = (a.r + b.r) / 2;
    const dark = Math.max(0, 0.55 - z * 0.55);
    if (dark > 0.02) {
      ctx.globalAlpha = dark * 0.55; ctx.strokeStyle = 'rgb(70,40,18)'; ctx.lineWidth = r * 1.7;
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    }
    if (z > 0.3) {
      ctx.globalAlpha = (z - 0.3) * 0.5; ctx.strokeStyle = C.furLight; ctx.lineWidth = r * 0.55;
      ctx.beginPath(); ctx.moveTo(a.x, a.y - r * 0.35); ctx.lineTo(b.x, b.y - r * 0.35); ctx.stroke();
    }
  }
  ctx.restore();
}

// Draw the part of the body that's behind a window, clipped so the window hides it.
function withHoleClip(ctx, rect, fn) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(-1e4, -1e4, 2e4, 2e4);
  ctx.rect(rect.x, rect.y, rect.w, rect.h);
  ctx.clip('evenodd');
  fn();
  ctx.restore();
}

// ---------------------------------------------------------------- hoodie
// The hoodie: big, slouchy and floppy, covering his raised neck and spilling
// over the base of his body. neck points [{x,y,r}] from base to head.
function drawHoodie(ctx, neck, face, hoodUp, t, curled, long) {   // long: it carries on down his body, so no open hem
  const n = neck.length;
  if (n < 3) return;
  const sw = Math.sin(t * 1.4), sw2 = Math.sin(t * 1.9 + 1);
  // loose body of the hoodie
  const tee = !!window.DRAW_NOHOOD;   // a fitted tee: close to his body, a clean hem, and a deep V at the neck
  const slim = (1 - 0.45 * (curled || 0)) * (tee ? 0.42 : 1);   // snugger while he's curled up asleep
  let part = neck.slice(1).map((p, i, arr) => ({ x: p.x, y: p.y, r: p.r + (9.8 + 2.2 * (1 - i / arr.length)) * slim }));
  if (long) {   // carrying on down his body: reach right down into the bend so no fur shows between the two pieces
    const a = neck[0], b = neck[1], l = Math.hypot(a.x - b.x, a.y - b.y) || 1, r0 = part[0].r;
    part = [{ x: a.x + (a.x - b.x) / l * 6, y: a.y + (a.y - b.y) / l * 6, r: r0 }, { x: a.x, y: a.y, r: r0 }].concat(part);
  }
  drawTube(ctx, part, () => false, { fill: C.coat, plain: true, capStart: false });
  if (typeof RS !== 'undefined' && RS.tubeShade) RS.tubeShade(ctx, part, { gloss: true });
  const nn = part.map((p, i) => perp([part[Math.max(0, i - 1)].x, part[Math.max(0, i - 1)].y], [part[Math.min(part.length - 1, i + 1)].x, part[Math.min(part.length - 1, i + 1)].y]));
  // floppy hem spilling over his body, with a few soft scallops that sway
  const h = part[0], h2 = part[2];
  const hn = perp([h.x, h.y], [h2.x, h2.y]);
  const down = [h.x - h2.x, h.y - h2.y]; const dl = Math.hypot(down[0], down[1]) || 1;
  const d = [down[0] / dl, down[1] / dl];
  const W = h.r + 5 * slim;
  const hem = [];
  hem.push(off([h.x - d[0] * 6, h.y - d[1] * 6], hn, W - 2));
  for (let i = 0; i <= 6; i++) {
    const k = i / 6, side = 1 - 2 * k;
    const drop = 7 + (i % 2 ? 2.4 : 0) + (i % 2 ? sw : sw2) * 1.3;
    hem.push(off([h.x + d[0] * drop, h.y + d[1] * drop], hn, side * W));
  }
  hem.push(off([h.x - d[0] * 6, h.y - d[1] * 6], hn, -(W - 2)));
  if (!long) {
    softShape(ctx, hem, C.coat, 1.6);
    // red lining peeking at the hem
    ctx.globalAlpha = 0.9; ctx.strokeStyle = C.lining; ctx.lineWidth = 1.3;
    smoothPath(ctx, hem.slice(1, -1).map((q) => [q[0] - d[0] * 1.2, q[1] - d[1] * 1.2]), false); ctx.stroke();
    ctx.globalAlpha = 1;
  }
  // soft folds across the slouchy fabric
  ctx.save(); smoothPath(ctx, part.map((p, i) => off([p.x, p.y], nn[i], p.r)).concat(part.slice().reverse().map((p, i) => off([p.x, p.y], nn[part.length - 1 - i], -p.r)))); ctx.clip();
  ctx.globalAlpha = 0.6; ctx.strokeStyle = C.coatShade; ctx.lineWidth = 1.1;
  for (const k of [0.2, 0.42, 0.62]) {
    const i = Math.floor(k * (part.length - 1)); const p = part[i];
    const a = off([p.x, p.y], nn[i], -p.r * 0.9), b = off([p.x, p.y], nn[i], p.r * 0.7);
    ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(p.x + d[0] * 3, p.y + d[1] * 3, b[0], b[1]); ctx.stroke();
  }
  ctx.restore();
  // patent-leather shine
  ctx.save(); ctx.lineCap = 'round';
  const shine = part.map((p, i) => off([p.x, p.y], nn[i], p.r * 0.55 * -face));
  ctx.globalAlpha = 0.9; ctx.strokeStyle = C.coatShine; ctx.lineWidth = 1.2;
  smoothPath(ctx, shine.slice(1, -2), false); ctx.stroke();
  const shine2 = part.map((p, i) => off([p.x, p.y], nn[i], p.r * 0.72 * face));
  ctx.globalAlpha = 0.35; ctx.lineWidth = 2.4; ctx.strokeStyle = C.coatLight; smoothPath(ctx, shine2.slice(1, -1), false); ctx.stroke();
  if (!long) { ctx.globalAlpha = 0.75; ctx.strokeStyle = C.coatShine; ctx.lineWidth = 0.9;
  smoothPath(ctx, hem.slice(2, 5).map((q) => [q[0] - d[0] * 3, q[1] - d[1] * 3]), false); ctx.stroke(); }
  ctx.restore();
  // ribbed band along the hem
  ctx.save(); ctx.globalAlpha = 0.5; ctx.strokeStyle = C.coatShade; ctx.lineWidth = 0.7;
  if (!long) for (let i = 1; i < hem.length - 2; i++) {
    for (let j = 0; j < 3; j++) {
      const q = [lerp(hem[i][0], hem[i + 1][0], j / 3), lerp(hem[i][1], hem[i + 1][1], j / 3)];
      ctx.beginPath(); ctx.moveTo(q[0], q[1]); ctx.lineTo(q[0] - d[0] * 3.2, q[1] - d[1] * 3.2); ctx.stroke();
    }
  }
  ctx.restore();
  if (tee) { drawVNeck(ctx, part, nn, face, t); return; }
  // small glowing emblem on his chest
  {
    const ci = Math.floor(part.length * 0.55), cp = part[ci], cn = nn[ci];
    const e = off([cp.x, cp.y], cn, cp.r * 0.38 * face);
    ctx.save(); ctx.globalAlpha = 0.95;
    ctx.fillStyle = '#1d1c25'; ctx.strokeStyle = '#3a3a48'; ctx.lineWidth = 0.7;
    ctx.beginPath(); ctx.ellipse(e[0], e[1], 3.6, 3.2, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = `rgb(${C.glow})`;
    ctx.beginPath(); ctx.arc(e[0], e[1], 1.8, 0.15 * Math.PI, 1.15 * Math.PI); ctx.arc(e[0] + 0.8, e[1] - 0.4, 1.35, 1.15 * Math.PI, 0.15 * Math.PI, true); ctx.fill();
    ctx.restore();
  }
  // long drawstrings at the front (when the hood's up, they come out of the hood instead)
  if (hoodUp) return;
  const top = part[part.length - 2];
  const tn = nn[nn.length - 2];
  const front = off([top.x, top.y], tn, top.r * 0.45 * face);
  for (const k of [-1.6, 1.8]) {
    const s0 = [front[0] + k, front[1] + 1];
    const end = [s0[0] + sw * 0.9 + face * 0.8, s0[1] + 14];
    ctx.strokeStyle = C.string; ctx.lineWidth = 0.95; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(s0[0], s0[1]); ctx.quadraticCurveTo(s0[0] + sw * 0.5, s0[1] + 7, end[0], end[1]); ctx.stroke();
    circle(ctx, [end[0], end[1] + 0.8], 0.85, C.clasp);
  }
}

// The V-neck: a deep V cut into the front of the tee showing his chest fur, a ribbed binding round the V, the back
// of the collar sitting round his neck, and a soft crease or two pulling toward the point.
function drawVNeck(ctx, part, nn, face, t) {
  const n = part.length; if (n < 4) return;
  const s = Math.sign(face) || 1, top = part[n - 1], tn = nn[n - 1], pi = Math.max(1, Math.floor(n * 0.5)), pt = part[pi], pn = nn[pi];
  const L = off([top.x, top.y], tn, top.r * (0.15 * s - 0.55)), R = off([top.x, top.y], tn, top.r * (0.15 * s + 0.75)), V = off([pt.x, pt.y], pn, pt.r * 0.32 * s);
  // the fur showing through
  ctx.save(); ctx.beginPath(); ctx.moveTo(L[0], L[1]); ctx.quadraticCurveTo((L[0] + V[0]) / 2 - s * 1.5, (L[1] + V[1]) / 2, V[0], V[1]); ctx.quadraticCurveTo((R[0] + V[0]) / 2 + s * 1.5, (R[1] + V[1]) / 2, R[0], R[1]); ctx.closePath();
  const g = ctx.createLinearGradient(V[0], V[1], (L[0] + R[0]) / 2, (L[1] + R[1]) / 2); g.addColorStop(0, C.bellyShade); g.addColorStop(1, C.belly); ctx.fillStyle = g; ctx.fill();
  ctx.clip(); ctx.globalAlpha = 0.35; ctx.strokeStyle = C.furShade; ctx.lineWidth = 0.7;
  for (let i = 0; i < 6; i++) { const u = (i + .5) / 6, x = lerp(L[0], R[0], u), y = lerp(L[1], R[1], u); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(lerp(x, V[0], .35), lerp(y, V[1], .35) + 1); ctx.stroke(); }
  ctx.restore();
  // ribbed binding
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const vpath = () => { ctx.beginPath(); ctx.moveTo(L[0], L[1]); ctx.quadraticCurveTo((L[0] + V[0]) / 2 - s * 1.5, (L[1] + V[1]) / 2, V[0], V[1]); ctx.quadraticCurveTo((R[0] + V[0]) / 2 + s * 1.5, (R[1] + V[1]) / 2, R[0], R[1]); };
  vpath(); ctx.strokeStyle = C.line; ctx.lineWidth = 3.6; ctx.stroke(); vpath(); ctx.strokeStyle = C.coat; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.setLineDash([0.6, 1.1]); vpath(); ctx.strokeStyle = C.coatShade; ctx.lineWidth = 2; ctx.stroke(); ctx.setLineDash([]);
  // creases pulling to the point
  ctx.globalAlpha = 0.45; ctx.strokeStyle = C.coatShade; ctx.lineWidth = 0.9;
  for (const k of [-1, 1]) { const a = off([pt.x, pt.y], pn, pt.r * (0.32 * s + k * 0.55)); ctx.beginPath(); ctx.moveTo(V[0] + k * 1.2, V[1] + 1.5); ctx.quadraticCurveTo((a[0] + V[0]) / 2, (a[1] + V[1]) / 2 + 2, a[0], a[1] + 3); ctx.stroke(); }
  ctx.restore();
}

// The hood when it's down: big, soft and slouching behind his head.
function drawHoodDown(ctx, head, face, t) {
  const s = Math.sign(face) || 1;
  const flop = Math.sin((t || 0) * 1.3) * 0.8;
  const k = (x, y) => [head[0] + x * s * 1.25, head[1] + y * 1.25];
  softShape(ctx, [k(-14, 8), k(-18, 0 + flop), k(-17, -8), k(-11, -12), k(-4, -9), k(0, 2), k(-1, 12), k(-8, 15)], C.coat, 1.7);
  // floppy point hanging down the back
  softShape(ctx, [k(-16, -2), k(-21, 6 + flop), k(-19, 15 + flop), k(-14, 10)], C.coat, 1.4);
  ctx.globalAlpha = 0.85; ctx.strokeStyle = C.lining; ctx.lineWidth = 1.7;
  smoothPath(ctx, [k(-14, -5), k(-8, -9), k(-3, -6)], false); ctx.stroke();
  ctx.globalAlpha = 0.85; ctx.strokeStyle = C.coatShine; ctx.lineWidth = 1;
  smoothPath(ctx, [k(-16.5, 3), k(-15.5, -5), k(-11, -10)], false); ctx.stroke();
  ctx.globalAlpha = 0.5; ctx.strokeStyle = C.coatShade; ctx.lineWidth = 1;
  smoothPath(ctx, [k(-10, -6), k(-8, 4), k(-10, 12)], false); ctx.stroke();
  ctx.globalAlpha = 1;
}

// ---------------------------------------------------------------- head
// Head frame: centre (0,0), unmirrored; v: -1 facing left … 0 facing you … 1 facing right.
function earRoot(side, v, hood) {
  return hood ? [side * 11.5 - 2.5 * v, -3.5] : [side * (9.6 - 2.6 * Math.abs(v)) - 3.6 * v, -5.8];
}
function earLayer(side, face) { const s = Math.sign(face) || 1; return side === s ? 'back' : 'front'; }
// droopy hangs straight down along his cheeks; perked lifts up and out
function earRestAngle(side, perk, headAng) {
  const droop = side * 0.12, up = side * (Math.PI - 0.55);
  return lerp(droop, up, perk) + headAng;
}
// where the tongue starts (head frame)
function mouthPoint(v) { return [9.4 * v, 8]; }

function drawHead(ctx, p, v, t, glowK) {
  const av = Math.abs(v);
  if (p.hood) {
    const tight = p.tight || 0;
    ctx.save(); ctx.translate(-1.2 * v, 0.5); ctx.scale(1.1, 1.03); drawHoodUp(ctx, v, t); ctx.restore();
    // stitched brim round the opening
    hoodOpening(ctx, v, 2, tight); ctx.strokeStyle = C.line; ctx.lineWidth = 4.2; ctx.stroke();
    ctx.strokeStyle = C.coat; ctx.lineWidth = 2.8; ctx.stroke();
    ctx.save(); hoodOpening(ctx, v, 3.1, tight); ctx.setLineDash([1.1, 1.3]); ctx.globalAlpha = 0.6; ctx.strokeStyle = '#c4c5d4'; ctx.lineWidth = 0.55; ctx.stroke(); ctx.restore();
    // little gathers where the drawstrings pull the opening in
    ctx.save(); ctx.globalAlpha = 0.7; ctx.strokeStyle = C.coatShade; ctx.lineWidth = 0.8; ctx.lineCap = 'round';
    for (const g of [-0.55, -0.2, 0.2, 0.55]) {
      const gx = 4.2 * v + g * (9 - 2 * av), gy = 13.6;
      ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx + g * 1.4, gy + 3); ctx.stroke();
    }
    ctx.restore();
    ctx.save();
    hoodOpening(ctx, v, 0, tight); ctx.clip();
    drawFace(ctx, p, v, t, glowK);
    const sh = ctx.createLinearGradient(0, -11, 0, 1);
    sh.addColorStop(0, 'rgba(18,10,28,0.65)'); sh.addColorStop(1, 'rgba(18,10,28,0)');
    ctx.fillStyle = sh; ctx.fillRect(-20, -14, 40, 15);
    ctx.restore();
    ctx.save(); hoodOpening(ctx, v, 0, tight);
    ctx.globalAlpha = 0.95; ctx.strokeStyle = C.lining; ctx.lineWidth = 2; ctx.stroke();
    ctx.globalAlpha = 0.6; ctx.strokeStyle = C.coatShine; ctx.lineWidth = 0.8; hoodOpening(ctx, v, 3.4, tight);
    ctx.save(); ctx.clip(); ctx.restore(); ctx.restore();
    drawHoodStrings(ctx, v, t, tight);
    return;
  }
  drawFace(ctx, p, v, t, glowK);
}

// His face: the round, soft face from before he was a snake, now in tan fur.
// A little tuft on top, a small cream muzzle, a tiny nose, big gentle eyes.
function drawFace(ctx, p, v, t, glowK) {
  const av = Math.abs(v), s = Math.sign(v) || 1;
  const R = HEAD_R;

  const shape = [];
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    const rx = R + (Math.cos(a) * s > 0 ? 0.6 * av : -0.4 * av), ry = R - 1;
    const fluff = (i === 6 || i === 12 || i === 7 || i === 11) ? 1.6 : 0;
    shape.push([Math.cos(a) * (rx + fluff), Math.sin(a) * (ry + fluff * 0.6) + 1]);
  }
  smoothPath(ctx, shape);
  ctx.strokeStyle = C.line; ctx.lineWidth = 1.7; ctx.stroke();
  const g = ctx.createRadialGradient(-3 + 3 * v, -6, 2, 0, 1, R + 3);
  g.addColorStop(0, C.furLight); g.addColorStop(0.6, C.fur); g.addColorStop(1, C.furShade);
  ctx.fillStyle = g; ctx.fill();
  // tuft
  const tx = 2 * v;
  ctx.fillStyle = C.fur; ctx.strokeStyle = C.line; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(tx - 4, -10.5); ctx.quadraticCurveTo(tx - 2, -16, tx + 0.5, -14.5);
  ctx.quadraticCurveTo(tx + 1, -17, tx + 3.6, -15); ctx.quadraticCurveTo(tx + 3, -12, tx + 4, -10.5); ctx.closePath();
  ctx.stroke(); ctx.fill();

  // small cream muzzle
  const mx0 = 7.5 * v, mrx = 6.2 - 1.6 * av;
  ctx.fillStyle = C.cream;
  ctx.beginPath(); ctx.ellipse(mx0, 6.2, mrx, 4.4, 0, 0, Math.PI * 2); ctx.fill();
  ctx.globalAlpha = 0.5; ctx.fillStyle = C.creamShade;
  ctx.beginPath(); ctx.ellipse(mx0 - 1.2 * s, 7.6, mrx * 0.8, 2.6, 0, 0, Math.PI); ctx.fill(); ctx.globalAlpha = 1;
  // nose
  const nx = 9.4 * v;
  ctx.fillStyle = C.nose; ctx.beginPath();
  ctx.moveTo(nx - 1.8, 3.4); ctx.quadraticCurveTo(nx, 2.6, nx + 1.8, 3.4); ctx.quadraticCurveTo(nx + 0.4, 5.6, nx, 5.6); ctx.quadraticCurveTo(nx - 0.4, 5.6, nx - 1.8, 3.4); ctx.fill();
  circle(ctx, [nx - 0.5, 3.3], 0.45, 'rgba(255,255,255,0.6)');
  // mouth (open when his tongue is out)
  const my = 7.2;
  ctx.strokeStyle = C.mouth; ctx.lineWidth = 0.9; ctx.lineCap = 'round';
  if (p.tongue > 0.05) {
    ctx.fillStyle = C.mouthIn; ctx.beginPath();
    ctx.moveTo(nx - 2.4, my - 0.4); ctx.quadraticCurveTo(nx, my + 3 * p.tongue + 0.8, nx + 2.4, my - 0.4); ctx.quadraticCurveTo(nx, my + 0.4, nx - 2.4, my - 0.4); ctx.fill();
  } else {
    ctx.beginPath();
    switch (p.mouth) {
      case 'smile': case 'grin':
        ctx.moveTo(nx - 2.4, my - 0.3); ctx.quadraticCurveTo(nx - 1.2, my + 1.3, nx, my); ctx.quadraticCurveTo(nx + 1.2, my + 1.3, nx + 2.4, my - 0.3); ctx.stroke(); break;
      case 'o': ctx.fillStyle = C.mouth; ctx.ellipse(nx, my + 0.8, 0.9, 1.2, 0, 0, Math.PI * 2); ctx.fill(); break;
      case 'sad': ctx.moveTo(nx - 1.6, my + 0.8); ctx.quadraticCurveTo(nx, my - 0.2, nx + 1.6, my + 0.8); ctx.stroke(); break;
      case 'smirk': ctx.moveTo(nx - 1.4, my + 0.3); ctx.quadraticCurveTo(nx + 0.4, my + 0.4, nx + 2, my - 0.6); ctx.stroke(); break;
      default: ctx.moveTo(nx, 5.6); ctx.lineTo(nx, my - 0.2); ctx.moveTo(nx - 1.4, my + 0.2); ctx.quadraticCurveTo(nx, my - 0.3, nx + 1.4, my + 0.2); ctx.stroke();
    }
  }

  // eyes
  const lx = (p.lookX || 0) * 1.1, ly = (p.lookY || 0) * 0.9;
  const spread = 6.6 - 1.3 * av, center = 4.6 * v;
  for (const side of [-1, 1]) {
    const far = side === s && av > 0.05;
    drawEye(ctx, center + side * spread, -0.2, far ? 1 - 0.42 * av : 1 + 0.05 * av, p, lx, ly, side);
  }
  ctx.fillStyle = C.blush;
  for (const side of [-1, 1]) {
    const far = side === s;
    ctx.globalAlpha = p.blush ? 1 : 0.45;
    ctx.beginPath(); ctx.ellipse(center + side * (spread + 1.5), 4.6, far ? 1.6 * (1 - 0.4 * av) : 2.2, 1.1, 0, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
  }
  const browY = -9.8;
  const b = { neutral: [-0.3, -0.3], sad: [0.6, -1.2], up: [-1.2, -1.2], down: [-0.2, 0.6] }[p.brows] || [0, 0];
  for (const side of [-1, 1]) {
    const cx = center + side * spread, far = side === s;
    const w = far ? 2 * (1 - 0.4 * av) : 2.2;
    ctx.globalAlpha = 0.7; ctx.strokeStyle = C.furDeep; ctx.lineWidth = 1; ctx.beginPath();
    ctx.moveTo(cx - side * w, browY + b[0]); ctx.quadraticCurveTo(cx, browY - 1 + (b[0] + b[1]) / 2, cx + side * w, browY + b[1]); ctx.stroke();
    ctx.globalAlpha = 1;
  }
  // mystical mark on the forehead
  const gx = 1.5 * v;
  ctx.save();
  ctx.globalAlpha = 0.45 + 0.5 * glowK;
  ctx.fillStyle = `rgb(${C.glow})`;
  ctx.beginPath(); ctx.arc(gx, -10.2, 1.7, 0.15 * Math.PI, 1.15 * Math.PI); ctx.arc(gx + 0.7, -10.6, 1.3, 1.15 * Math.PI, 0.15 * Math.PI, true); ctx.fill();
  if (glowK > 0.05) {
    const gg = ctx.createRadialGradient(gx, -10, 0, gx, -10, 6);
    gg.addColorStop(0, `rgba(${C.glow},${0.35 * glowK})`); gg.addColorStop(1, `rgba(${C.glow},0)`);
    ctx.globalAlpha = 1; ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(gx, -10, 6, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

// Big, gentle eyes (unchanged from the version you liked).
function drawEye(ctx, x, y, sxk, p, lx, ly, side = 1) {
  const e = p.eyes;
  ctx.save(); ctx.translate(x, y); ctx.scale(sxk * side, 1);
  const rx = 5.2, ry = 5.2;
  const inner = [-rx, 0.8], outer = [rx, 0.2];
  const lid = { open: 0, wide: -0.1, soft: 0.08, half: 0.42, narrow: 0.4, sparkle: 0 }[e] ?? 0.08;
  const upY = -ry * 1.3 * (1 - lid), loY = ry * 1.05;
  const almond = () => {
    ctx.beginPath();
    ctx.moveTo(inner[0], inner[1]);
    ctx.bezierCurveTo(-rx * 0.6, upY, rx * 0.6, upY, outer[0], outer[1]);
    ctx.bezierCurveTo(rx * 0.75, loY * 1.05, -rx * 0.7, loY * 1.05, inner[0], inner[1]);
    ctx.closePath();
  };
  if (e === 'closed') {
    ctx.strokeStyle = C.lid; ctx.lineWidth = 1.3; ctx.lineCap = 'round'; ctx.beginPath();
    ctx.moveTo(inner[0], inner[1]); ctx.quadraticCurveTo(0, 3, outer[0], outer[1] + 0.6); ctx.stroke();
    for (const k of [0.25, 0.55]) seg(ctx, [lerp(inner[0], outer[0], k), 1.8 - k], [lerp(inner[0], outer[0], k) + 0.4, 3 - k], 0.6, C.lid);
    ctx.restore(); return;
  }
  if (e === 'happy') {
    ctx.strokeStyle = C.lid; ctx.lineWidth = 1.4; ctx.lineCap = 'round'; ctx.beginPath();
    ctx.moveTo(inner[0] + 0.5, 1.4); ctx.quadraticCurveTo(0, -3, outer[0] - 0.5, outer[1] + 1.2); ctx.stroke();
    ctx.restore(); return;
  }
  almond(); ctx.fillStyle = p.red ? '#ffa8b2' : '#f8f4fb'; ctx.fill();
  ctx.save(); almond(); ctx.clip();
  if (p.red) {   // bloodshot: pink whites and little red veins creeping in from the corners
    const rg = ctx.createRadialGradient(0, 0, 1, 0, 0, rx * 1.3); rg.addColorStop(0, 'rgba(255,120,130,.1)'); rg.addColorStop(1, 'rgba(220,20,50,.8)'); ctx.fillStyle = rg; ctx.fillRect(-rx - 2, -ry * 1.4, rx * 2 + 4, ry * 2.6);
    ctx.strokeStyle = 'rgba(200,20,40,.8)'; ctx.lineWidth = 0.45;
    [[-rx, 0.6, -2.4, -0.6, -1.6, 0.9], [rx, 0.2, 2.6, 0.9, 1.8, -0.6], [-rx + .4, 1.4, -2.8, 2.2, -2, 1.6], [rx - .3, -0.6, 3, -1.6, 2.2, -0.4]].forEach(([a, b, c2, d, e2, f2]) => { ctx.beginPath(); ctx.moveTo(a, b); ctx.quadraticCurveTo((a + c2) / 2, d, c2, d); ctx.moveTo((a + c2) / 2, (b + d) / 2); ctx.lineTo(e2, f2); ctx.stroke(); });
  }
  const ix = lx * 1.3 * side + 0.4, iy = ly * 0.9 + 0.2;
  const ir = e === 'wide' ? 4.0 : 4.5;
  const ig = ctx.createRadialGradient(ix - 0.6, iy - 1.2, 0.3, ix, iy, ir);
  ig.addColorStop(0, C.irisLight); ig.addColorStop(0.55, C.iris); ig.addColorStop(1, C.irisDeep);
  ctx.fillStyle = ig; ctx.beginPath(); ctx.arc(ix, iy, ir, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(40,60,110,0.6)'; ctx.lineWidth = 0.6; ctx.stroke();
  const pr = e === 'wide' ? 1.7 : e === 'sparkle' ? 2.5 : 2.2;
  ctx.fillStyle = C.pupil; ctx.beginPath(); ctx.ellipse(ix, iy + 0.2, pr, pr * 1.1, 0, 0, Math.PI * 2); ctx.fill();
  circle(ctx, [ix - 1.5, iy - 1.6], 1.45, 'rgba(255,255,255,0.97)');
  circle(ctx, [ix + 1.5, iy + 1.5], 0.7, 'rgba(255,255,255,0.85)');
  circle(ctx, [ix + 0.6, iy - 2.4], 0.4, 'rgba(255,255,255,0.8)');
  if (e === 'sparkle') circle(ctx, [ix + 1.8, iy - 1.6], 0.7, '#fff');
  if (p.red) { ctx.fillStyle = 'rgba(230,30,60,.22)'; ctx.fillRect(-rx - 2, -ry * 1.4, rx * 2 + 4, ry * 2.6); ctx.strokeStyle = 'rgba(200,10,40,.9)'; ctx.lineWidth = .5; [[-rx, .4, -1.6], [rx, .2, 1.8], [-rx + .6, 2, -2.2], [rx - .4, -1.2, 2.4]].forEach(([a0, b0, c0]) => { ctx.beginPath(); ctx.moveTo(a0, b0); ctx.quadraticCurveTo((a0 + c0) / 2, b0 + .8, c0, b0 - .4); ctx.stroke(); }); }
  const sh = ctx.createLinearGradient(0, upY, 0, upY + 2.2);
  sh.addColorStop(0, 'rgba(80,50,30,0.25)'); sh.addColorStop(1, 'rgba(80,50,30,0)');
  ctx.fillStyle = sh; ctx.fillRect(-rx - 1, upY - 1, rx * 2 + 4, 4);
  ctx.restore();
  ctx.strokeStyle = C.lid; ctx.lineWidth = 1.35; ctx.lineCap = 'round'; ctx.beginPath();
  ctx.moveTo(inner[0] - 0.2, inner[1] + 0.1);
  ctx.bezierCurveTo(-rx * 0.6, upY - 0.2, rx * 0.6, upY - 0.2, outer[0], outer[1]);
  ctx.stroke();
  ctx.lineWidth = 0.8;
  ctx.beginPath(); ctx.moveTo(rx * 0.75, upY * 0.55); ctx.quadraticCurveTo(rx + 0.6, upY * 0.7, rx + 1.2, upY * 0.95); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(rx - 0.2, outer[1] - 1); ctx.quadraticCurveTo(rx + 1.2, outer[1] - 1.4, rx + 1.8, outer[1] - 2.4); ctx.stroke();
  ctx.globalAlpha = 0.5; ctx.lineWidth = 0.6; ctx.beginPath();
  ctx.moveTo(-rx * 0.3, loY * 0.95); ctx.quadraticCurveTo(rx * 0.4, loY * 0.95, outer[0] - 0.3, outer[1] + 0.8); ctx.stroke();
  ctx.globalAlpha = 1;
  ctx.restore();
}

// The big hood pulled up (the same cowl you liked, sized for his fox head).
function drawHoodUp(ctx, v, t) {
  const av = Math.abs(v), s = Math.sign(v) || 1;
  const sway = Math.sin(t * 1.3);
  // a fitted streetwear cowl: snug over the crown, a slight peak pulled low
  // over his brow, the sides falling straight down into his collar
  const P = [[-11, 18], [-15.5, 11], [-17.5, 1.5], [-17.5, -8], [-15, -15.5], [-9, -19.5], [-1, -21], [7, -20.2], [13.5, -16.8], [16.8, -11.2], [16, -1], [14.5, 9], [8, 17.5]];
  const F = [[-10, 18], [-16.5, 12], [-18, 2], [-17.5, -8], [-14.5, -16], [-8.5, -19.5], [0, -21], [8.5, -19.5], [14.5, -15.6], [17.5, -8], [18, 2], [16.5, 12], [10, 18]];
  const k = (x, y) => [x * s, y];
  const mix = (i) => [lerp(F[i][0], P[i][0], av), lerp(F[i][1], P[i][1], av)];
  const outer = P.map((_, i) => { const q = mix(i); return k(q[0], q[1] + (i === 1 ? sway * 0.3 : 0)); });
  smoothPath(ctx, outer);
  ctx.strokeStyle = C.line; ctx.lineWidth = 1.8; ctx.stroke();
  const hg = ctx.createLinearGradient(-14 * s, -22, 10 * s, 16);
  hg.addColorStop(0, C.coatLight); hg.addColorStop(0.35, C.coat); hg.addColorStop(1, C.coatShade);
  ctx.fillStyle = hg; ctx.fill();

  ctx.save(); smoothPath(ctx, outer); ctx.clip();
  ctx.lineCap = 'round';
  const line = (pts, w, col, a, dash) => {
    ctx.globalAlpha = a; ctx.strokeStyle = col; ctx.lineWidth = w; ctx.setLineDash(dash || []);
    smoothPath(ctx, pts.map((q) => k(q[0], q[1])), false); ctx.stroke(); ctx.setLineDash([]);
  };
  // the seam down the middle of the hood (two panels), with top-stitching
  const pa = av, fa = 1 - av;
  if (pa > 0.05) {
    const seam = [[12, -17], [5, -20.6], [-3, -20.8], [-10, -17.6], [-14.5, -10.5], [-15.5, -1], [-13.5, 9], [-10.5, 16]];
    line(seam, 1.1, C.coatShade, pa);
    line(seam.map((q) => [q[0] + 1.1, q[1] + 1.4]), 0.55, '#bfc0cf', 0.55 * pa, [1.1, 1.3]);
  }
  if (fa > 0.05) {
    line([[4.2 * v, -11.8], [4.2 * v, -17], [0, -22.4]], 1.1, C.coatShade, fa);
    line([[4.2 * v + 1.2, -12], [4.2 * v + 1, -17], [1.4, -22]], 0.55, '#bfc0cf', 0.5 * fa, [1.1, 1.3]);
  }
  // a couple of soft folds where it gathers at the back of the neck
  line([[-15, 4], [-11.5, 9.5], [-6, 13.5]], 1.2, C.coatShade, 0.75);
  line([[-16, 11], [-12, 14.5]], 1, C.coatShade, 0.6);
  // patent-leather shine across the crown and down the back
  line([[-14.5, -9], [-11, -16.5], [-3, -20.6], [6, -20]], 1.3, C.coatShine, 0.9);
  line([[-16.3, -4], [-16.4, 5]], 0.8, C.coatShine, 0.5);
  line([[12.5, -15.5], [15.2, -11]], 0.9, C.coatShine, 0.7 * av);
  // little embroidered patch on the side: his glowing mark
  if (av > 0.35) {
    const px = -10.5, py = 6;
    ctx.globalAlpha = (av - 0.35) / 0.65;
    ctx.fillStyle = '#1d1c25'; ctx.strokeStyle = '#3a3a48'; ctx.lineWidth = 0.7;
    ctx.beginPath(); ctx.ellipse(px * s, py, 3.4, 3, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = `rgb(${C.glow})`;
    ctx.beginPath(); ctx.arc(px * s, py, 1.7, 0.15 * Math.PI, 1.15 * Math.PI); ctx.arc(px * s + 0.7 * s, py - 0.4, 1.3, 1.15 * Math.PI, 0.15 * Math.PI, true); ctx.fill();
  }
  ctx.restore();
  ctx.globalAlpha = 1;

  for (const side of [-1, 1]) {
    ctx.fillStyle = C.coatShade; ctx.beginPath(); ctx.ellipse(side * 11.5 - 2.5 * v, -3.5, 1.6, 3.6, side * 0.3, 0, Math.PI * 2); ctx.fill();
  }
}

// The hood's face opening: round at the top, gathered in towards the chin
// where the drawstrings pull it (more when he pulls them tight).
function hoodOpening(ctx, v, grow = 0, tight = 0) {
  const av = Math.abs(v), ox = 4.2 * v, orx = 12.8 - 2.6 * av + grow, ory = 13 + grow;
  const pinch = 0.24 + 0.14 * tight;
  ctx.beginPath();
  for (let i = 0; i <= 40; i++) {
    const a = (i / 40) * Math.PI * 2, sn = Math.sin(a);
    const kx = 1 - pinch * Math.pow(Math.max(0, sn), 2.2);
    const x = ox + Math.cos(a) * orx * kx, y = 1.4 + sn * ory * (sn > 0 ? 1 - 0.06 * tight : 1);
    if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y);
  }
  ctx.closePath();
}

// The hood's two drawstrings, coming out of eyelets either side of the bottom
// of the face opening (drawn over his face). tight: 0 loose … 1 pulled snug.
function drawHoodStrings(ctx, v, t, tight = 0) {
  const av = Math.abs(v), s = Math.sign(v) || 1;
  const ox = 4.2 * v, orx = 12.8 - 2.6 * av, ory = 13;
  for (const side of [-1, 1]) {
    const far = side === s && av > 0.3;
    const ex = ox + side * orx * (0.42 - 0.08 * tight) * (far ? 1 - 0.3 * av : 1), ey = 1.4 + ory * 0.9;
    const sw = Math.sin(t * 1.6 + side) * 1.2;
    const len = (side === -1 ? 17 : 12.5) + tight * 4;   // worn uneven
    const end = [ex + side * 1.2 + sw * 0.6, ey + len];
    ctx.lineCap = 'round';
    ctx.strokeStyle = C.line; ctx.lineWidth = 1.9;
    ctx.beginPath(); ctx.moveTo(ex, ey); ctx.quadraticCurveTo(ex + side * 2 + sw, ey + len * 0.55, end[0], end[1]); ctx.stroke();
    ctx.strokeStyle = C.string; ctx.lineWidth = 1.1; ctx.stroke();
    // metal eyelet and tip
    circle(ctx, [ex, ey], 1.5, C.clasp); circle(ctx, [ex, ey], 0.7, C.coatShade);
    ctx.strokeStyle = C.line; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(end[0], end[1] - 0.5); ctx.lineTo(end[0] + sw * 0.1, end[1] + 2.6); ctx.stroke();
    ctx.strokeStyle = C.clasp; ctx.lineWidth = 1.5; ctx.stroke();
  }
}

// ---------------------------------------------------------------- ears & tongue
// A heavy bloodhound ear through its physics points (screen coords).
function drawEar(ctx, lock, glowK) {
  const pts = lock.pts;
  if (!pts || pts.length < 2) return;
  const n = pts.length;
  const left = [], right = [], norms = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
    const nrm = perp(a, b); norms.push(nrm);
    const t = i / (n - 1);
    // narrow at the root, broad and round at the bottom
    const w = lock.w * (0.35 + 0.75 * Math.sin(Math.min(1, t * 1.15) * Math.PI * 0.55)) * (t > 0.86 ? 0.4 + 0.6 * Math.sqrt(Math.max(0, 1 - (t - 0.86) / 0.14)) : 1);
    left.push(off(pts[i], nrm, w)); right.push(off(pts[i], nrm, -w));
  }
  const tip = pts[n - 1], pre = pts[n - 2];
  const td = [tip[0] - pre[0], tip[1] - pre[1]], tl = Math.hypot(td[0], td[1]) || 1;
  const tipOut = [tip[0] + td[0] / tl * 4, tip[1] + td[1] / tl * 4];
  const outline = left.concat([tipOut], right.slice().reverse());
  smoothPath(ctx, outline);
  ctx.strokeStyle = C.line; ctx.lineWidth = 1.6; ctx.lineJoin = 'round'; ctx.stroke();
  const g = ctx.createLinearGradient(pts[0][0], pts[0][1], tip[0], tip[1]);
  g.addColorStop(0, C.furShade); g.addColorStop(0.5, C.fur); g.addColorStop(1, C.earEdge);
  ctx.fillStyle = g; ctx.fill();
  ctx.save(); smoothPath(ctx, outline); ctx.clip();
  // the fold of a bloodhound ear and a few soft creases
  ctx.globalAlpha = 0.5; ctx.strokeStyle = C.earInner; ctx.lineWidth = 2.4;
  smoothPath(ctx, pts.slice(1).map((q, i) => off(q, norms[i + 1], (lock.layer === 'front' ? -1 : 1) * lock.w * 0.3)), false); ctx.stroke();
  ctx.globalAlpha = 0.45; ctx.strokeStyle = C.furDeep; ctx.lineWidth = 0.7;
  for (const k of [0.45, 0.62, 0.78]) {
    const i = Math.floor(k * (n - 1));
    const a = off(pts[i], norms[i], lock.w * 0.6), b = off(pts[i + 1] || pts[i], norms[i], -lock.w * 0.2);
    ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(pts[i][0], pts[i][1] + 1.5, b[0], b[1]); ctx.stroke();
  }
  ctx.globalAlpha = 0.5; ctx.strokeStyle = C.furLight; ctx.lineWidth = 1.4;
  smoothPath(ctx, left.slice(1, -2), false); ctx.stroke();
  ctx.restore();
  // glowing freckles near the tip (mystical, brighter at night)
  ctx.save();
  for (const [d, r] of [[pts[n - 2], 1.0], [pts[n - 3], 0.75]]) {
    ctx.globalAlpha = 0.3 + 0.6 * glowK; circle(ctx, d, r, `rgb(${C.glow})`);
    if (glowK > 0.05) {
      const gg = ctx.createRadialGradient(d[0], d[1], 0, d[0], d[1], 5);
      gg.addColorStop(0, `rgba(${C.glow},${0.4 * glowK})`); gg.addColorStop(1, `rgba(${C.glow},0)`);
      ctx.globalAlpha = 1; ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(d[0], d[1], 5, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.restore();
}

// His long tongue, lolling out (screen coords).
function drawTongue(ctx, pts) {
  if (!pts || pts.length < 2) return;
  const n = pts.length;
  const L = [], R = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
    const nrm = perp(a, b);
    const w = 2 + 1.2 * (i / (n - 1));
    L.push(off(pts[i], nrm, w)); R.push(off(pts[i], nrm, -w));
  }
  const tip = pts[n - 1], pre = pts[n - 2];
  const td = [tip[0] - pre[0], tip[1] - pre[1]], tl = Math.hypot(td[0], td[1]) || 1;
  const tipOut = [tip[0] + td[0] / tl * 3.4, tip[1] + td[1] / tl * 3.4];
  const outline = L.concat([tipOut], R.slice().reverse());
  smoothPath(ctx, outline);
  ctx.strokeStyle = 'rgba(120,40,60,0.9)'; ctx.lineWidth = 1.2; ctx.stroke();
  ctx.fillStyle = C.tongue; ctx.fill();
  ctx.globalAlpha = 0.8; ctx.strokeStyle = C.tongueDeep; ctx.lineWidth = 0.8;
  smoothPath(ctx, pts.slice(1, -1), false); ctx.stroke();
  ctx.globalAlpha = 0.7; ctx.strokeStyle = C.tongueLight; ctx.lineWidth = 0.9;
  smoothPath(ctx, L.slice(1, -1).map((q, i) => mid(q, pts[i + 1])), false); ctx.stroke();
  ctx.globalAlpha = 1;
}

// ---------------------------------------------------------------- torch
function drawTailTorch(ctx, tip) {
  // the torch stands upright; the tip of his tail is wrapped round its handle
  const base = [tip[0], tip[1] + 3], top = [tip[0], tip[1] - 15];
  seg(ctx, base, top, 3.4, C.line);
  seg(ctx, base, top, 2.1, C.stick);
  seg(ctx, [top[0], top[1] + 2.2], top, 3.4, '#3e2918');
  for (let j = 0; j < 3; j++) {
    const y = tip[1] + 1.5 - j * 3.1, rx = 3.3 - j * 0.35;
    ctx.fillStyle = j % 2 ? C.furLight : C.fur; ctx.strokeStyle = C.line; ctx.lineWidth = 0.9;
    ctx.beginPath(); ctx.ellipse(tip[0], y, rx, 1.7, -0.18, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }
  // the very tip tucked over the top band
  ctx.fillStyle = C.furShade; ctx.beginPath(); ctx.ellipse(tip[0] + 2.4, tip[1] - 5.2, 1.4, 1, 0.5, 0, Math.PI * 2); ctx.fill();
  return top;
}
function drawFlame(ctx, tip, t) {
  const f = Math.sin(t * 17) * 0.6 + Math.sin(t * 29 + 1) * 0.4;
  const h = 9 + f * 1.6, w = 4 + f * 0.4;
  ctx.save(); ctx.translate(tip[0], tip[1]); ctx.rotate(Math.sin(t * 5) * 0.12);
  for (const [c, k] of [['rgba(220,60,30,0.95)', 1.05], ['rgba(255,140,40,0.95)', 0.78], ['rgba(255,235,170,0.95)', 0.4]]) {
    ctx.fillStyle = c; ctx.beginPath();
    ctx.moveTo(0, -h * k - 1);
    ctx.bezierCurveTo(w * k, -h * k * 0.45, w * k, 0, 0, 1);
    ctx.bezierCurveTo(-w * k, 0, -w * k, -h * k * 0.45, 0, -h * k - 1);
    ctx.fill();
  }
  ctx.restore();
}
function drawGlow(ctx, x, y, t) {
  const f = 1 + Math.sin(t * 13) * 0.04 + Math.sin(t * 7.3) * 0.03;
  const r = 125 * f;
  const g = ctx.createRadialGradient(x, y, 2, x, y, r);
  g.addColorStop(0, 'rgba(255,170,90,0.42)');
  g.addColorStop(0.25, 'rgba(255,120,60,0.2)');
  g.addColorStop(1, 'rgba(255,90,40,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
}

// ---------------------------------------------------------------- main
// m = {
//   face,                         -1 … 1 (continuous while he turns)
//   head: [x,y], headAng,         head centre and tilt (screen coords)
//   neck: [{x,y,r}],              raised neck, base → just under the head
//   body: [{x,y,r,z,clip}],       base of neck → tail tip; z < 0 = behind, clip = window rect hiding it
//   pose: { eyes, mouth, brows, blush, hood, tongue },
//   ears: [{ pts, w, layer }], tongue: [[x,y]…] | null,
//   tailAng,                      direction the tail tip points (for the torch)
// }
// Returns the flame position when the torch is lit.
function drawLocin(ctx, m, t, torchLit) {
  let p = Object.assign({ eyes: 'soft', mouth: 'flat', brows: 'neutral', blush: false, hood: false, tongue: 0 }, m.pose || {});
  const glowK = p.glow ?? (torchLit ? 1 : 0.15);
  const face = m.face || 1, s = Math.sign(face) || 1;
  const v = Math.max(-1, Math.min(1, face));
  let body = m.body || [];
  let flame = null;
  // wearing an inline skate: the end of his tail lifts up into the boot like a leg, so the skate sits on the ground under it
  { const ow = m.outfit; if (ow && ow.tail && typeof shoeTail === 'function' && !torchLit && !(p.coil > 0.3) && !(p.curled > 0.5)) body = shoeTail(body, ow.tail); }   // shoes are worn like a foot
  const skateOn = false;   // (the skate used to stand him up on it; now it's worn lying on its side until he goes skating)
  if (skateOn) { const n = body.length, LIFT = 11, Lr = 18; let acc = 0; body = body.slice(); body[n - 1] = Object.assign({}, body[n - 1], { gy: body[n - 1].y + (body[n - 1].r || 2) });
    for (let i = n - 1; i > 0 && acc < Lr; i--) { const k = 1 - acc / Lr, q = Object.assign({}, body[i]); q.y -= LIFT * k * k; q.gy = body[n - 1].gy; body[i] = q; acc += Math.hypot(m.body[i].x - m.body[i - 1].x, m.body[i].y - m.body[i - 1].y); } }

  // far ear behind everything
  const o = m.outfit || {};
  const hasOutfits = typeof drawEyewear === 'function';
  const earAcc = (e) => { if (hasOutfits && o.ears) drawEarwear(ctx, o.ears, e, t); };
  for (const e of m.ears || []) if (e.layer === 'back') { drawEar(ctx, e, glowK); earAcc(e); }

  // body: runs behind windows first, then the rest (tail end first so the front overlaps)
  const runs = [];
  let cur = null;
  for (let i = body.length - 1; i >= 0; i--) {
    const b = body[i];
    const back = b.z < 0;
    const key = back ? 'b' + (b.clip ? b.clip.id : '') : (b.ws ? 'w' : 'f');
    if (!cur || cur.key !== key) {
      cur = { key, back, clip: back ? b.clip : null, ws: b.ws || 0, wr: b.wr || null, pts: cur ? [cur.pts[cur.pts.length - 1]] : [] };
      runs.push(cur);
    }
    cur.pts.push(b);
  }
  const belly = (nrm) => nrm[1] > 0.05 || (Math.abs(nrm[1]) <= 0.05 && nrm[0] * s < 0);
  runs.forEach((r, i) => { r.capStart = i === 0; r.capEnd = i === runs.length - 1 ? false : false; });
  const tubeOpts = (r) => ({ capStart: r === runs[0], capEnd: false, dim: r.back, marks: true, bellyFrom: 0.35 });
  // wrapped round a window's edge his belly presses against the window
  const bellyFor = (r) => (r.ws ? (nrm) => nrm[0] * -r.ws > 0 : belly);
  // a long hoodie down his body: drawn stretch by stretch with his body, so it wraps round windows with him
  const longK = hasOutfits && typeof hoodieLen === 'function' ? hoodieLen(o) : 0;
  const garment = (r) => { if (r.pts.length < 2) return; const i0 = body.indexOf(r.pts[0]), i1 = body.indexOf(r.pts[r.pts.length - 1]); if (i0 < 0 || i1 < 0) return;
    if (hasOutfits && o.legs && typeof drawLegwear === 'function') drawLegwear(ctx, o.legs, body, t, o.legsColor, [Math.min(i0, i1), Math.max(i0, i1)]);
    if (!(longK > 0)) return;
    window.TOP_WAY = /^#[0-9a-f]{6}$/i.test(o.topColor || '') ? o.topColor : null; drawLongwear(ctx, body, o.top, t, s, { len: longK, flare: 8 * (1 - 0.45 * (p.curled || 0)), idx: [Math.min(i0, i1), Math.max(i0, i1)] }); window.TOP_WAY = null; };
  for (const r of runs) if (r.back && r.pts.length > 1) {
    const go = () => { drawTube(ctx, r.pts, bellyFor(r), tubeOpts(r)); shadeRun(ctx, r.pts); garment(r); if (longK > 0) { ctx.save(); ctx.globalAlpha = 0.28; drawTube(ctx, r.pts.map((q) => ({ x: q.x, y: q.y, r: q.r + 2.2 })), () => false, { fill: 'rgb(30,20,40)', plain: true }); ctx.restore(); } };
    if (r.clip) withHoleClip(ctx, r.clip, go); else go();
  }
  // soft shadows his coils cast on the window behind them
  for (const r of runs) if (!r.back && r.wr && r.pts.length > 1) {
    ctx.save();
    ctx.beginPath(); ctx.rect(r.wr.x, r.wr.y, r.wr.w, r.wr.h); ctx.clip();
    ctx.filter = 'blur(2.2px)'; ctx.globalAlpha = 0.3;
    ctx.translate(-r.ws * 3.5, 4);
    drawTube(ctx, r.pts.map((q) => ({ x: q.x, y: q.y, r: q.r + 0.5 })), belly, { fill: 'rgb(40,25,15)', plain: true, capStart: true });
    ctx.restore();
  }
  for (const r of runs) if (!r.back && r.pts.length > 1) { drawTube(ctx, r.pts, bellyFor(r), tubeOpts(r)); shadeRun(ctx, r.pts); garment(r); }

  // belt, wallet chain and something on the tip of his tail
  if (hasOutfits && body.length > 2) {
    const bf = drawBelt(ctx, o.belt, body, t);
    if (o.chain) drawWalletChain(ctx, body, t, bf);
    if (!torchLit && o.tail && !(p.coil > 0.3)) drawTailwear(ctx, o.tail, body, t, o.tailColor);
  }
  // tail-tip torch
  if (torchLit && body.length > 2) {
    const tip = body[body.length - 1];
    flame = drawTailTorch(ctx, [tip.x, tip.y]);
  }

  // raised neck in its hoodie
  const neck = m.neck || [];
  // a top with no hood at all (the V-neck tee): never a hood up or down, just a neckline
  const noHood = !!(hasOutfits && o.top && typeof TOPS !== 'undefined' && TOPS[o.top] && TOPS[o.top].noHood), hoodNow = p.hood && !noHood;
  if (noHood && p.hood) p = Object.assign({}, p, { hood: false });
  const dressed = () => {
    if (neck.length > 1) {
      drawTube(ctx, neck, (nrm) => nrm[0] * s > 0, { capStart: false, capEnd: false, bellyFrom: 0.3 });
      window.DRAW_NOHOOD = noHood; drawHoodie(ctx, neck, s, hoodNow, t, p.curled, longK > 0); window.DRAW_NOHOOD = false;
      if (hasOutfits) drawTopPattern(ctx, neck, s, t, o.top, p.curled);
    }
    if (!hoodNow && !noHood) drawHoodDown(ctx, m.head, face, t);
    // head
    ctx.save();
    ctx.translate(m.head[0], m.head[1]);
    ctx.rotate(m.headAng || 0);
    drawHead(ctx, p, v, t, glowK);
    if (hasOutfits) { if (!p.hood) drawHeadwear(ctx, o.head, v, t, o.headColor, o.headColor2); drawEyewear(ctx, o.eyes, v, t); }
    ctx.restore();
  };
  if (hasOutfits && o.top) withTop(o.top, dressed, o.topColor); else dressed();
  if (hasOutfits && o.neck) drawNeckwear(ctx, o.neck, m.head, m.headAng, v, t);

  // tongue, then the near ear over it
  if (m.tongue && p.tongue > 0.05) drawTongue(ctx, m.tongue);
  for (const e of m.ears || []) if (e.layer === 'front') { drawEar(ctx, e, glowK); earAcc(e); }

  if (flame) drawFlame(ctx, flame, t);
  return flame ? [flame[0], flame[1] - 5] : null;
}

function drawShadow(ctx, x, y, width, height = 0) {
  const k = 1 / (1 + Math.max(0, height) / 110);
  const rx = width * (0.55 + 0.45 * k), ry = Math.min(rx * 0.34, 5);
  ctx.save();
  ctx.translate(x + 1, y + 1);
  ctx.scale(1, ry / rx);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
  g.addColorStop(0, `rgba(8,6,14,${0.42 * k})`);
  g.addColorStop(0.6, `rgba(8,6,14,${0.26 * k})`);
  g.addColorStop(1, 'rgba(8,6,14,0)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(0, 0, rx, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawHeart(ctx, x, y, s, alpha) {
  ctx.save(); ctx.globalAlpha = alpha; ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = '#e0607a'; ctx.strokeStyle = C.line; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(0, 3);
  ctx.bezierCurveTo(-6, -1, -3, -6, 0, -3); ctx.bezierCurveTo(3, -6, 6, -1, 0, 3);
  ctx.stroke(); ctx.fill(); ctx.restore();
}

function drawZ(ctx, x, y, s, alpha) {
  ctx.save(); ctx.globalAlpha = alpha;
  ctx.font = `700 ${Math.round(10 * s)}px -apple-system, sans-serif`;
  ctx.lineWidth = 2; ctx.strokeStyle = C.line; ctx.strokeText('z', x, y);
  ctx.fillStyle = '#f3e6d0'; ctx.fillText('z', x, y);
  ctx.restore();
}

function drawDust(ctx, d) {
  ctx.fillStyle = `rgba(${d.color || '200,190,175'},${(d.color ? 0.85 : 0.5) * (1 - d.t / d.life)})`;
  ctx.beginPath(); ctx.arc(d.x, d.y, d.r * (0.6 + d.t / d.life), 0, Math.PI * 2); ctx.fill();
}

function drawEmote(ctx, x, y, kind, age) {
  const pop = Math.min(1, age * 6);
  const s = 0.6 + 0.4 * pop + (age < 0.25 ? Math.sin(age * 25) * 0.1 : 0);
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.lineJoin = 'round';
  if (kind === 'note') {
    ctx.translate(0, Math.sin(age * 6) * 2);
    ctx.fillStyle = '#f3ecf8'; ctx.strokeStyle = C.line; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.ellipse(-2, 4, 2.6, 2, -0.4, 0, Math.PI * 2); ctx.stroke(); ctx.fill();
    seg(ctx, [0.4, 3.5], [0.4, -6], 1.3, '#f3ecf8'); seg(ctx, [0.4, -6], [4, -4], 1.3, '#f3ecf8');
  } else if (kind === 'sweat') {
    for (const [dx, dy, k] of [[0, 0, 1], [6, 5, 0.7]]) {
      ctx.save(); ctx.translate(dx, dy + Math.min(4, age * 4) * k); ctx.scale(k, k);
      ctx.fillStyle = '#9fd0f0'; ctx.strokeStyle = C.line; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(0, -5); ctx.quadraticCurveTo(4, 1, 0, 3); ctx.quadraticCurveTo(-4, 1, 0, -5);
      ctx.stroke(); ctx.fill(); circle(ctx, [-1, -0.5], 0.8, 'rgba(255,255,255,0.8)'); ctx.restore();
    }
  } else if (kind === 'spark') {
    ctx.rotate(age * 2);
    ctx.fillStyle = `rgb(${C.glow})`; ctx.strokeStyle = C.line; ctx.lineWidth = 1;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) { const r = i % 2 ? 2 : 6; const a = (i / 8) * Math.PI * 2; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
    ctx.closePath(); ctx.stroke(); ctx.fill();
  } else if (kind === 'sniff') {
    // little puffs of sniffing in front of his nose
    ctx.strokeStyle = 'rgba(90,60,40,0.75)'; ctx.lineWidth = 1; ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const k = ((age * 2.4 + i / 3) % 1);
      ctx.globalAlpha = Math.sin(k * Math.PI);
      ctx.beginPath(); ctx.arc(3 + k * 6, 0, 2.5 + k * 2.5, -0.9, 0.9); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  } else if (kind === 'dizzy') {
    for (let i = 0; i < 3; i++) {
      const a = age * 5 + (i * Math.PI * 2) / 3;
      ctx.save(); ctx.translate(Math.cos(a) * 9, Math.sin(a) * 3);
      ctx.fillStyle = '#f2c14e'; ctx.beginPath();
      for (let k = 0; k < 10; k++) { const r = k % 2 ? 1.2 : 3; const b = (k / 10) * Math.PI * 2; ctx.lineTo(Math.cos(b) * r, Math.sin(b) * r); }
      ctx.closePath(); ctx.fill(); ctx.restore();
    }
  }
  ctx.restore();
}

// A little wet gleam where he licked a window.
function drawLick(ctx, x, y, alpha) {
  ctx.save(); ctx.globalAlpha = alpha;
  ctx.fillStyle = 'rgba(190,230,255,0.55)';
  ctx.beginPath(); ctx.ellipse(x, y, 4.2, 2.6, -0.3, 0, Math.PI * 2); ctx.fill();
  circle(ctx, [x - 1.4, y - 0.8], 0.9, 'rgba(255,255,255,0.95)');
  ctx.restore();
}
