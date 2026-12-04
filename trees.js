// The three trees, drawn properly: real branching (thick trunk forking into boughs, boughs into twigs), bark with
// light and fissures, and foliage built from hundreds of individual blossoms and leaves lit from above, with the
// shadowed mass of the crown behind them. That much detail is too slow to draw every frame, so each tree is painted
// once into an image at the size it's shown and reused; the sway and the drifting petals stay live.
// Loaded after outdoors2.js; it swaps the drawing of the willow, magnolia and cherry for these.
(function () {
  const rngOf = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const cache = {};
  function cached(key, ks, x0, y0, w, h, paint) {
    const k = key + '@' + ks.toFixed(2), hit = cache[k]; if (hit) return hit;
    const keys = Object.keys(cache); if (keys.length > 80) delete cache[keys[0]];
    const cv = document.createElement('canvas'); cv.width = Math.max(1, Math.ceil(w * ks)); cv.height = Math.max(1, Math.ceil(h * ks));
    const g = cv.getContext('2d'); g.setTransform(ks, 0, 0, ks, -x0 * ks, -y0 * ks); { const was = window.AK && AK.cel; if (window.AK) AK.cel = true; try { paint(g); } finally { if (window.AK) AK.cel = was; } }
    return (cache[k] = { cv, x0, y0, w, h });
  }
  const put = (c, L) => c.drawImage(L.cv, L.x0, L.y0, L.w, L.h);
  const scaleOf = (c) => { const m = c.getTransform(); return Math.min(6, Math.max(.3, Math.round(Math.hypot(m.a, m.b) * 4) / 4)); };

  // ---------------------------------------------------------------- wood
  // a limb as a tapering, bending tube of bark: lit on its left, shadowed on its right, with fissures running along it
  const smooth = (P, k = 4) => { if (P.length < 3) return P; const out = []; for (let i = 0; i < P.length - 1; i++) { const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(P.length - 1, i + 2)];
    for (let j = 0; j < k; j++) { const u = j / k, u2 = u * u, u3 = u2 * u, f = (a, b, c2, d) => .5 * (2 * b + (-a + c2) * u + (2 * a - 5 * b + 4 * c2 - d) * u2 + (-a + 3 * b - 3 * c2 + d) * u3); out.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]); } } out.push(P[P.length - 1]); return out; };
  function limb(g, pts, w0, w1, bark, rnd) {
    pts = smooth(pts);
    const n = pts.length, L = [], R = [], N = [];
    for (let i = 0; i < n; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, w = (w0 + (w1 - w0) * i / (n - 1)) / 2;
      N.push([-dy / l, dx / l, w]); L.push([pts[i][0] - dy / l * w, pts[i][1] + dx / l * w]); R.push([pts[i][0] + dy / l * w, pts[i][1] - dx / l * w]); }
    const outline = () => { g.beginPath(); g.moveTo(...L[0]); for (let i = 1; i < n; i++) { const m = [(L[i - 1][0] + L[i][0]) / 2, (L[i - 1][1] + L[i][1]) / 2]; g.quadraticCurveTo(...L[i - 1], ...m); } g.lineTo(...L[n - 1]);
      const e = pts[n - 1]; g.quadraticCurveTo(e[0] + (e[0] - pts[n - 2][0]) * .3, e[1] + (e[1] - pts[n - 2][1]) * .3, ...R[n - 1]);
      for (let i = n - 1; i > 0; i--) { const m = [(R[i][0] + R[i - 1][0]) / 2, (R[i][1] + R[i - 1][1]) / 2]; g.quadraticCurveTo(...R[i], ...m); } g.lineTo(...R[0]); g.closePath(); };
    outline(); g.fillStyle = bark.mid; g.fill();
    g.save(); outline(); g.clip();
    // round shading across it, following its length
    const band = (k0, k1, col, a) => { g.globalAlpha = a; g.fillStyle = col; g.beginPath(); for (let i = 0; i < n; i++) { const q = [pts[i][0] + N[i][0] * N[i][2] * k1, pts[i][1] + N[i][1] * N[i][2] * k1]; i ? g.lineTo(...q) : g.moveTo(...q); } for (let i = n - 1; i >= 0; i--) g.lineTo(pts[i][0] + N[i][0] * N[i][2] * k0, pts[i][1] + N[i][1] * N[i][2] * k0); g.closePath(); g.fill(); };
    const lit = N[0][0] < 0 ? 1 : -1;   // the side facing left is towards the light
    band(lit * .1, lit * 1.2, bark.light, .55); band(lit * .35, lit * .8, bark.hi, .35); band(-lit * .35, -lit * 1.2, bark.dark, .6); band(-lit * .8, -lit * 1.2, bark.dark, .5);
    if (window.INK && w0 > 2.5) { g.globalAlpha = 1; g.save(); g.beginPath(); for (let i = 0; i < n; i++) { const q = [pts[i][0] - N[i][0] * N[i][2] * lit * .3, pts[i][1] - N[i][1] * N[i][2] * lit * .3]; i ? g.lineTo(...q) : g.moveTo(...q); } for (let i = n - 1; i >= 0; i--) g.lineTo(pts[i][0] - N[i][0] * N[i][2] * lit * 1.2, pts[i][1] - N[i][1] * N[i][2] * lit * 1.2); g.closePath(); g.clip();
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; pts.forEach((p) => { x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]); }); const m = w0; INK.hatch(g, x0 - m, y0 - m, x1 + m, y1 + m, Math.max(.9, w0 * .09), -1.1, .22, 'rgba(10,4,6,.55)', Math.round(x0 * 3)); g.restore(); }
    g.globalAlpha = 1;
    // fissures and the odd knot on the thicker wood
    if (w0 > 5) {
      g.lineCap = 'round';
      for (let k = 0; k < Math.round(w0 * 2.2); k++) { const off = (rnd() * 2 - 1) * .9, i0 = Math.floor(rnd() * (n - 2)), i1 = Math.min(n - 1, i0 + 1 + Math.floor(rnd() * 3));
        const crack = rnd() < .62; g.strokeStyle = crack ? bark.crack : bark.hi; g.globalAlpha = crack ? .5 : .3; g.lineWidth = .3 + rnd() * .55; g.beginPath();
        for (let i = i0; i <= i1; i++) { const o2 = off * (1 - Math.abs(off) * .1) + (rnd() - .5) * .12, q = [pts[i][0] + N[i][0] * N[i][2] * o2, pts[i][1] + N[i][1] * N[i][2] * o2]; i === i0 ? g.moveTo(...q) : g.lineTo(...q); } g.stroke(); }
      if (w0 > 12) for (let k = 0; k < 2; k++) { const i = 1 + Math.floor(rnd() * (n - 2)), q = [pts[i][0] + N[i][0] * N[i][2] * (rnd() - .5), pts[i][1]]; g.globalAlpha = .7; g.fillStyle = bark.crack; g.beginPath(); g.ellipse(q[0], q[1], 1.6, 2.6, 0, 0, 7); g.fill(); g.globalAlpha = .4; g.strokeStyle = bark.hi; g.lineWidth = .6; g.beginPath(); g.ellipse(q[0] - .4, q[1] - .3, 2.4, 3.4, 0, 3.6, 5.6); g.stroke(); }
      g.globalAlpha = 1;
    }
    g.restore();
    g.beginPath(); g.moveTo(...L[0]); for (let i = 1; i < n; i++) g.lineTo(...L[i]); const e2 = pts[n - 1]; g.quadraticCurveTo(e2[0] + (e2[0] - pts[n - 2][0]) * .3, e2[1] + (e2[1] - pts[n - 2][1]) * .3, ...R[n - 1]); for (let i = n - 2; i >= 0; i--) g.lineTo(...R[i]);
    g.globalAlpha = .95; g.strokeStyle = '#110913'; g.lineWidth = .9; g.stroke(); g.globalAlpha = 1;
  }
  // grow a branch: draw it, then fork. Collects the twig tips (where the leaves and flowers go).
  function grow(g, x, y, ang, len, w, depth, rnd, P, tips) {
    const bend = (rnd() - .5) * P.wiggle, pts = [[x, y]]; let a = ang, px = x, py = y;
    for (let i = 1; i <= 4; i++) { a += bend * .5; a += (-Math.PI / 2 - a) * P.lift; px += Math.cos(a) * len / 4; py += Math.sin(a) * len / 4;
      if (P.crown) { const C = P.crown, ex = (px - C.cx) / C.rx, ey = (py - C.cy) / C.ry, d = Math.hypot(ex, ey); if (d > 1) { px = C.cx + ex / d * C.rx; py = C.cy + ey / d * C.ry; a += (rnd() - .5) * .6; } }
      pts.push([px, py]); }
    if (py < P.top) { py = P.top; pts[pts.length - 1][1] = py; }
    const w1 = Math.max(P.minW, w * P.taper);
    if (P.drawWood !== false) limb(g, pts, w, w1, P.bark, P.wrnd || (P.wrnd = rngOf(99)));
    if (depth <= 0 || len < P.minLen) { tips.push({ x: px, y: py, a, depth }); return; }
    const kids = 2 + (rnd() < P.three ? 1 : 0);
    for (let k = 0; k < kids; k++) { const spread = (k - (kids - 1) / 2) * P.spread * (.7 + rnd() * .6);
      grow(g, px, py, a + spread, len * (P.shrink + rnd() * .12), w1 * .82, depth - 1, rnd, P, tips); }
    if (depth < P.tipsFrom) tips.push({ x: px, y: py, a, depth });
  }

  // ---------------------------------------------------------------- cherry blossom
  const CHERRY_BARK = { mid: '#3b2427', light: '#6b4644', hi: '#9a7570', dark: '#160c0e', crack: '#120809', line: 'rgba(14,6,8,.55)' };
  function blossom(g, x, y, r, rot, light, rnd) {   // five notched petals round a dark pink eye with stamens
    const base = light > .66 ? ['#fff5f8', '#ffd8e6'] : light > .33 ? ['#ffe0ea', '#f7a9c4'] : ['#f6b8cd', '#d97aa0'];
    for (let k = 0; k < 5; k++) { const a = rot + k * Math.PI * 2 / 5, px = x + Math.cos(a) * r * .55, py = y + Math.sin(a) * r * .55;
      const gr = g.createRadialGradient(x, y, 0, x, y, r * 1.1); gr.addColorStop(0, base[1]); gr.addColorStop(.55, base[0]); gr.addColorStop(1, base[0]);
      g.fillStyle = gr; g.beginPath(); g.ellipse(px, py, r * .55, r * .42, a, 0, 7); g.fill(); }
    g.fillStyle = light > .33 ? '#e0577f' : '#b8406a'; g.beginPath(); g.arc(x, y, r * .22, 0, 7); g.fill();
    g.fillStyle = '#ffe08a'; for (let k = 0; k < 4; k++) { const a = rnd() * 7; g.fillRect(x + Math.cos(a) * r * .3 - .2, y + Math.sin(a) * r * .3 - .2, .45, .45); }
  }
  function paintCherry(g) {
    const rnd = rngOf(7);
    // the trunk: a short twisting bole that splits low into three leaders
    limb(g, [[0, 0], [-6, -30], [5, -62], [-4, -92], [-2, -104]], 24, 15, CHERRY_BARK, rnd);
    const P = { wiggle: .55, lift: .02, taper: .62, minW: .8, minLen: 9, three: .4, spread: .7, shrink: .74, top: -250, tipsFrom: 2, bark: CHERRY_BARK, crown: { cx: -2, cy: -168, rx: 108, ry: 56 } };
    const tips = [], wood = document.createElement('canvas').getContext('2d');   // grow once to find the tips, without drawing
    const tg = { ...P, drawWood: false }, r2 = rngOf(11);
    for (const [a, l, w] of [[-2.55, 52, 12], [-1.75, 58, 13], [-.62, 52, 12], [-2.1, 44, 9], [-1.2, 46, 9]]) grow(wood, -2, -100, a, l, w, 4, r2, tg, tips);
    // the shadowed mass of the crown, behind everything
    // the branches themselves, in front of that
    const r3 = rngOf(11);
    for (const [a, l, w] of [[-2.55, 52, 12], [-1.75, 58, 13], [-.62, 52, 12], [-2.1, 44, 9], [-1.2, 46, 9]]) grow(g, -2, -100, a, l, w, 4, r3, P, []);
    // blossom, cluster by cluster, back to front: darker and pinker underneath, nearly white where the light hits the top
    // each twig end carries a round clump: a shadowed underside, then blossoms lit from above, so the crown reads as
    // a heap of soft clumps with branches showing between them rather than one flat sheet
    const clumps = [], CR = { cx: -2, cy: -168, rx: 112, ry: 60 };
    for (let gy = -1; gy <= 1.001; gy += .3) for (let gx = -1; gx <= 1.001; gx += .2) {
      const jx = gx + (rnd() - .5) * .16, jy = gy + (rnd() - .5) * .2, d = Math.hypot(jx, jy * (1 + (jy > 0 ? .4 : 0)));
      if (d > 1 || (d < .75 && rnd() < .14)) continue;   // inside the crown, with the odd gap where the branches show through
      clumps.push({ x: CR.cx + jx * CR.rx, y: CR.cy + jy * CR.ry, r: 12 + rnd() * 8 }); }
    for (const p of tips) if (rnd() < .35 && Math.hypot((p.x - CR.cx) / CR.rx, (p.y - CR.cy) / CR.ry) < 1.05) clumps.push({ x: p.x, y: p.y - 3, r: 9 + rnd() * 5 });
    clumps.sort((a, b) => a.y - b.y);
    for (const C of clumps) {
      g.save(); g.filter = 'blur(2.5px)'; g.globalAlpha = .7; g.fillStyle = '#c86f93'; g.beginPath(); g.ellipse(C.x, C.y + C.r * .25, C.r * .95, C.r * .7, 0, 0, 7); g.fill(); g.restore();
      const n = Math.round(C.r * 2.2), fl = [];
      for (let k = 0; k < n; k++) { const a = rnd() * 7, d = Math.sqrt(rnd()) * C.r; fl.push([C.x + Math.cos(a) * d, C.y + Math.sin(a) * d * .78]); }
      fl.sort((a, b) => a[1] - b[1]).reverse();
      for (const [x, y] of fl) { const up = (C.y - y) / C.r, light = Math.min(1, Math.max(0, .45 + up * .55 + (C.y < -185 ? .15 : 0) + (rnd() - .5) * .3)); blossom(g, x, y, 2.4 + rnd() * 1.2, rnd() * 7, light, rnd); }
    }
    // a few buds and fallen petals at the foot of the tree
    for (let k = 0; k < 18; k++) { g.fillStyle = k % 2 ? '#ffd3e1' : '#f4a6c2'; g.save(); g.translate(-70 + rnd() * 140, -1 + rnd() * 4); g.rotate(rnd() * 3); g.beginPath(); g.ellipse(0, 0, 2.2, 1.1, 0, 0, 7); g.fill(); g.restore(); }
  }
  function drawCherry3(c, x, y, t = 0) {
    odShadow(c, x, y + 2, 120 * OS);
    c.save(); c.translate(x, y); c.scale(OS, OS);
    const L = cached('cherry', scaleOf(c), -150, -270, 300, 278, paintCherry), sw = Math.sin(t * .8) * .006;
    c.save(); c.transform(1, 0, sw, 1, 0, 0); put(c, L); c.restore();
    // petals drifting down and settling
    for (let i = 0; i < 12; i++) { const ph = (t * .1 + odHash(i)) % 1, px = -100 + odHash(i + 30) * 200 + Math.sin(t * 1.3 + i) * 10 + ph * 24, py = -150 + ph * 150;
      c.globalAlpha = Math.min(1, (1 - ph) * 2); c.fillStyle = i % 3 ? '#ffd0e0' : '#f59bbd'; c.save(); c.translate(px, py); c.rotate(t * 2 + i); c.scale(1, Math.abs(Math.sin(t * 3 + i)) * .8 + .2); c.beginPath(); c.ellipse(0, 0, 2.6, 1.5, 0, 0, 7); c.fill(); c.restore(); }
    c.globalAlpha = 1; c.restore();
  }

  // ---------------------------------------------------------------- magnolia
  // An old southern magnolia: a short, massive, buttressed trunk that splits low into great long limbs, the lowest ones
  // reaching out almost level (the kind you climb), all under a huge dense dome of big thick glossy evergreen leaves,
  // dark green on top and rusty brown underneath, with a few big creamy saucer flowers sitting up on the outside.
  const MAG_BARK = { mid: '#5b5450', light: '#8d8682', hi: '#bab2aa', dark: '#24201e', crack: '#1c1816', line: 'rgba(20,16,14,.5)' };
  const MAG_LIMBS = [
    // [points, width at start, width at end]: the low climbing limbs first, then the ones that go up into the crown
    [[[-6, -58], [-34, -72], [-72, -76], [-112, -70], [-146, -80]], 15, 5],
    [[[6, -62], [36, -76], [80, -82], [120, -74], [152, -86]], 15, 5],
    [[[-4, -70], [-26, -104], [-62, -128], [-104, -150], [-128, -176]], 13, 4],
    [[[4, -74], [28, -110], [66, -136], [104, -160], [124, -186]], 13, 4],
    [[[-2, -76], [-10, -124], [-4, -172], [-8, -222], [-4, -256]], 14, 4],
    [[[-4, -110], [-30, -158], [-52, -204], [-66, -236]], 8, 3],
    [[[2, -118], [30, -164], [52, -208], [62, -238]], 8, 3]];
  function magLeaf(g, x, y, a, s, shade, under) {   // a big thick oval leaf, glossy, with its midrib; now and then flipped to its rusty underside
    g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s);
    const body = () => { g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(4, -5.6, 14, -5.4, 18, 0); g.bezierCurveTo(14, 5.2, 4, 5.4, 0, 0); };
    body();
    if (under) g.fillStyle = shade > .5 ? '#a8693a' : '#6e4122';
    else { const top = ['#0c2416', '#14341f', '#1d4a2b', '#2a6238'][Math.min(3, Math.floor(shade * 4))], gr = g.createLinearGradient(0, -5, 0, 5); gr.addColorStop(0, top); gr.addColorStop(1, '#0a1c10'); g.fillStyle = gr; }
    g.fill();
    if (!under && shade > .45) { g.globalAlpha = .25 + shade * .45; g.fillStyle = '#9fd48a'; g.beginPath(); g.moveTo(3, -1.2); g.bezierCurveTo(6, -4, 12, -4.2, 15, -1.6); g.bezierCurveTo(11, -2.6, 7, -2.4, 3, -1.2); g.fill(); g.globalAlpha = 1; }   // the shine
    g.strokeStyle = under ? 'rgba(60,30,10,.6)' : 'rgba(150,200,130,.35)'; g.lineWidth = .45; g.beginPath(); g.moveTo(.5, 0); g.quadraticCurveTo(9, .4, 17, 0); g.stroke();
    g.strokeStyle = 'rgba(6,12,8,.9)'; g.lineWidth = .55; body(); g.stroke();
    g.restore();
  }
  function magFlower(g, x, y, s, rnd) {   // a big creamy saucer: thick waxy petals round a cone of stamens
    g.save(); g.translate(x, y); g.scale(s, s);
    for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 2 + rnd() * .3, back = Math.sin(a) < -.2; g.save(); g.scale(1, .62); g.rotate(a);
      g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-4.6, -3, -4.4, -10, 0, -11.5); g.bezierCurveTo(4.4, -10, 4.6, -3, 0, 0);
      const gr = g.createLinearGradient(0, -11, 0, 0); gr.addColorStop(0, back ? '#efe8d2' : '#fffdf4'); gr.addColorStop(.6, back ? '#e2d8bc' : '#f8f1dc'); gr.addColorStop(1, '#c9b98e'); g.fillStyle = gr; g.fill();
      g.strokeStyle = 'rgba(90,70,40,.75)'; g.lineWidth = .5; g.stroke(); g.restore(); }
    g.fillStyle = '#d9b44a'; g.beginPath(); g.ellipse(0, -1.2, 2.2, 2.8, 0, 0, 7); g.fill(); g.fillStyle = '#8a5a2a'; for (let k = 0; k < 6; k++) { g.beginPath(); g.arc((rnd() - .5) * 2.4, -1.2 + (rnd() - .5) * 3, .35, 0, 7); g.fill(); }
    g.strokeStyle = 'rgba(70,40,10,.8)'; g.lineWidth = .4; g.beginPath(); g.ellipse(0, -1.2, 2.2, 2.8, 0, 0, 7); g.stroke();
    g.restore();
  }
  function paintMagnolia(g) {
    const rnd = rngOf(23), C = { cx: 0, cy: -150, rx: 158, ry: 118 };
    const inCrown = (x, y, k = 1) => Math.hypot((x - C.cx) / C.rx, (y - C.cy) / C.ry) < k;
    // the dark mass of the crown behind everything, so the gaps between clumps read as deep shade, not sky
    g.save(); g.filter = 'blur(5px)'; g.fillStyle = '#0b1d12'; g.globalAlpha = .92; g.beginPath(); g.ellipse(C.cx, C.cy - 4, C.rx * .9, C.ry * .86, 0, 0, 7); g.fill(); g.restore();
    // the trunk: short and massive, flaring into roots at the foot
    // the root flare, a wide skirt of bark spreading into the ground, then the trunk over it
    g.save(); const fl = () => { g.beginPath(); g.moveTo(-28, 2); g.quadraticCurveTo(-14, -1, -13, -26); g.lineTo(13, -26); g.quadraticCurveTo(14, -1, 28, 2); g.closePath(); };
    fl(); g.fillStyle = g.createLinearGradient(-28, 0, 28, 0); g.fillStyle.addColorStop(0, MAG_BARK.light); g.fillStyle.addColorStop(.45, MAG_BARK.mid); g.fillStyle.addColorStop(1, MAG_BARK.dark); g.fill();
    g.strokeStyle = '#110913'; g.lineWidth = .9; g.stroke(); g.restore();
    limb(g, [[0, 4], [-2, -24], [1, -48], [-1, -70]], 30, 22, MAG_BARK, rnd);
    // the limbs, and the branches growing off them toward the outside of the crown
    const tips = [], P = { wiggle: .35, lift: .08, taper: .62, minW: .8, minLen: 9, three: .25, spread: .6, shrink: .72, top: -268, tipsFrom: 2, bark: MAG_BARK, crown: C };
    const r2 = rngOf(41);
    MAG_LIMBS.forEach(([pts, w0, w1], i) => {
      if (i >= 2) limb(g, pts, w0, w1, MAG_BARK, rnd);
      for (let k = 1; k < pts.length; k++) { const [x, y] = pts[k], [px, py] = pts[k - 1], a = Math.atan2(y - py, x - px);
        grow(g, x, y, a + (r2() - .5) * .9 - .35 * Math.sign(Math.cos(a)) * 0, 22 + r2() * 14, Math.max(2, w0 * .35), 2, r2, P, tips); }
      tips.push({ x: pts[pts.length - 1][0], y: pts[pts.length - 1][1], a: 0, depth: 0 }); });
    // the leaves, in clumps over the whole dome, back to front: darker underneath and inside, glossy where the light hits
    const clumps = [];
    for (let gy = -1; gy <= 1.001; gy += .2) for (let gx = -1; gx <= 1.001; gx += .13) {
      const jx = gx + (rnd() - .5) * .1, jy = gy + (rnd() - .5) * .14, d = Math.hypot(jx, jy);
      if (d > 1 || (jy > .3 && Math.abs(jx) < .62) || (jy > .5 && Math.abs(jx) < .84) || (d < .7 && rnd() < .12)) continue;   // the underside is left open, so the climbing limbs show
      clumps.push({ x: C.cx + jx * C.rx, y: C.cy + jy * C.ry, r: 15 + rnd() * 9 }); }
    for (const p of tips) if (rnd() < .5 && inCrown(p.x, p.y, 1.08)) clumps.push({ x: p.x, y: p.y - 2, r: 11 + rnd() * 6 });
    clumps.sort((a, b) => a.y - b.y);
    const flowers = [];
    for (const K of clumps) {
      g.save(); g.filter = 'blur(2px)'; g.globalAlpha = .75; g.fillStyle = '#0a1a10'; g.beginPath(); g.ellipse(K.x, K.y + K.r * .2, K.r, K.r * .72, 0, 0, 7); g.fill(); g.restore();
      const n = Math.round(K.r * .8), L = [];
      for (let k = 0; k < n; k++) { const a = rnd() * Math.PI * 2, d = Math.sqrt(rnd()) * K.r * .8; L.push({ x: K.x + Math.cos(a) * d, y: K.y + Math.sin(a) * d * .75, a: a + (rnd() - .5) * .9 + (Math.sin(a) > 0 ? .5 : 0) }); }
      L.sort((a, b) => a.y - b.y);
      for (const l of L) { const up = (K.y - l.y) / K.r, top = (C.cy - K.y) / C.ry, shade = Math.max(0, Math.min(1, .35 + up * .4 + top * .35 + (K.x < 0 ? .08 : -.06) + (rnd() - .5) * .25));
        magLeaf(g, l.x, l.y, l.a, 1.05 + rnd() * .35, shade, rnd() < .1 && up < .2); }
      if (K.y < C.cy + 40 && rnd() < .17 && !inCrown(K.x, K.y, .55)) flowers.push({ x: K.x + (rnd() - .5) * K.r * .6, y: K.y - K.r * .35 });
    }
    for (const F of flowers) magFlower(g, F.x, F.y, .95 + rnd() * .3, rnd);
    // the two low limbs last, in front of everything, reaching right out of the crown; a few leaves at their ends
    for (let i = 0; i < 2; i++) { const [pts, w0, w1] = MAG_LIMBS[i]; limb(g, pts, w0, w1, MAG_BARK, rnd);
      const [ex, ey] = pts[pts.length - 1]; for (let k = 0; k < 9; k++) { const a = -Math.PI / 2 + (rnd() - .5) * 2.6; magLeaf(g, ex + Math.cos(a) * 6, ey - 2 + Math.sin(a) * 4, a, .8 + rnd() * .25, .55 + rnd() * .3, rnd() < .12); } }
    // fallen leaves and a seed cone at the foot of the tree
    for (let k = 0; k < 7; k++) magLeaf(g, -90 + rnd() * 180, rnd() * 3, (rnd() - .5) * .5 + (rnd() < .5 ? Math.PI : 0), .55, .2, true);
  }
  function drawMagnolia3(c, x, y, t = 0) {
    odShadow(c, x, y + 2, 150 * OS);
    c.save(); c.translate(x, y); c.scale(OS, OS);
    const L = cached('magnolia2', scaleOf(c), -180, -305, 360, 312, paintMagnolia), sw = Math.sin(t * .6) * .004;
    c.save(); c.transform(1, 0, sw, 1, 0, 0); put(c, L); c.restore();
    c.restore();
  }

  // ---------------------------------------------------------------- weeping willow
  const WIL_BARK = { mid: '#4a3a2a', light: '#77624a', hi: '#a08a6c', dark: '#1f160e', crack: '#17100a', line: 'rgba(16,10,6,.55)' };
  // the arching boughs the strands fall from
  const WIL_BOUGHS = [[[-2, -132], [-46, -180], [-96, -182], [-126, -156]], [[2, -140], [50, -188], [100, -184], [128, -156]], [[0, -170], [-24, -216], [-66, -220], [-90, -200]], [[2, -170], [30, -218], [72, -218], [94, -198]], [[0, -176], [4, -228]], [[-1, -150], [-30, -196], [-50, -232]], [[1, -152], [32, -200], [48, -234]]];
  function paintWillowWood(g) {
    const rnd = rngOf(41);
    limb(g, [[0, 0], [-8, -36], [5, -90], [-5, -138], [2, -178]], 30, 12, WIL_BARK, rnd);
    // buttress roots where it meets the ground
    for (const [dx, dy] of [[-22, 2], [20, 2], [-8, 4]]) limb(g, [[dx * .2, -12], [dx * .6, -4], [dx, dy]], 9, 3, WIL_BARK, rnd);
    WIL_BOUGHS.forEach((b) => limb(g, b, 6, 1.8, WIL_BARK, rnd));
  }
  // a layer of hanging strands: back ones darker and cooler, front ones fresher and lit
  function paintWillowStrands(g, layer) {
    const rnd = rngOf(53 + layer), dark = layer === 0, mid = layer === 1;
    const cols = dark ? ['#2c4a2c', '#365a34', '#253f27'] : mid ? ['#4f7d43', '#5f9050', '#466f3c'] : ['#8dbc68', '#a8d47e', '#76a957', '#c4e39a'];
    // the top of the crown: leaves bunched thickly along every bough, hiding the wood
    if (!dark) WIL_BOUGHS.forEach((b) => { for (let i = 0; i < b.length - 1; i++) for (let k = 0; k < (mid ? 70 : 45); k++) {
      const u = rnd(), x = b[i][0] + (b[i + 1][0] - b[i][0]) * u + (rnd() - .5) * 14, y = b[i][1] + (b[i + 1][1] - b[i][1]) * u + (rnd() - .5) * 10 - (mid ? 0 : 3);
      g.save(); g.translate(x, y); g.rotate(rnd() * 7); g.fillStyle = cols[Math.floor(rnd() * cols.length)]; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(1.5, 2.6, 0, 5.6); g.quadraticCurveTo(-.4, 2.6, 0, 0); g.fill(); g.restore(); } });
    WIL_BOUGHS.forEach((b) => { for (let i = 0; i < b.length - 1; i++) for (let j = 0; j < (dark ? 9 : mid ? 8 : 7); j++) {
      const u = rnd(), bx = b[i][0] + (b[i + 1][0] - b[i][0]) * u + (rnd() - .5) * 6, by = b[i][1] + (b[i + 1][1] - b[i][1]) * u, len = 80 + rnd() * 110 + Math.abs(bx) * .2, end = Math.min(-4, by + len), o = (bx > 0 ? 1 : -1) * (4 + rnd() * 8);
      // the strand itself: out from the bough a little, then hanging straight down
      const at = (v) => [bx + o * Math.sin(Math.min(1, v * 3) * Math.PI / 2) + (rnd() - .5) * 0, by + (end - by) * v - Math.sin(Math.min(1, v * 3) * Math.PI) * 5];
      g.strokeStyle = dark ? 'rgba(30,50,28,.8)' : 'rgba(70,100,50,.7)'; g.lineWidth = .45; g.beginPath(); for (let v = 0; v <= 1.001; v += .05) { const q = at(v); v ? g.lineTo(...q) : g.moveTo(...q); } g.stroke();
      // slender leaves all the way down, alternating sides, a little smaller towards the end
      const nl = Math.round((end - by) / 3.2);
      for (let q = 0; q < nl; q++) { const v = q / nl, [lx, ly] = at(v), side = q % 2 ? 1 : -1, s = 1 - v * .35, col = cols[Math.floor(rnd() * cols.length)];
        g.save(); g.translate(lx + (rnd() - .5) * .8, ly); g.rotate(side * (.2 + rnd() * .6)); g.fillStyle = col; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(side * 1.4 * s, 2.4 * s, 0, 5.4 * s); g.quadraticCurveTo(-side * .3 * s, 2.6 * s, 0, 0); g.fill();
        if (!dark && rnd() < .35) { g.fillStyle = 'rgba(240,255,210,.45)'; g.beginPath(); g.ellipse(side * .4 * s, 2 * s, .35 * s, 1.5 * s, 0, 0, 7); g.fill(); }
        g.restore(); }
    } });
  }
  function drawWillow3(c, x, y, t = 0) {
    odShadow(c, x, y + 2, 130 * OS);
    c.save(); c.translate(x, y); c.scale(OS, OS);
    const ks = scaleOf(c), box = [-150, -262, 300, 268];
    const back = cached('willow0', ks, ...box, (g) => paintWillowStrands(g, 0)), wood = cached('willowW', ks, ...box, paintWillowWood),
      midL = cached('willow1', ks, ...box, (g) => paintWillowStrands(g, 1)), front = cached('willow2', ks, ...box, (g) => paintWillowStrands(g, 2));
    // each curtain sways from where it hangs, a little out of step with the others
    const sway = (L, ph, amp) => { const k = Math.sin(t * .9 + ph) * amp, top = -200; c.save(); c.translate(0, top); c.transform(1, 0, k, 1, 0, 0); c.translate(0, -top); put(c, L); c.restore(); };
    sway(back, 0, .02); put(c, wood); sway(midL, 1.3, .03); sway(front, 2.4, .04);
    c.restore();
  }

  // swap them in
  if (typeof FURNITURE !== 'undefined') {
    if (FURNITURE.cherry) FURNITURE.cherry.draw = drawCherry3;
    if (FURNITURE.magnolia) FURNITURE.magnolia.draw = drawMagnolia3;
    if (FURNITURE.willow) FURNITURE.willow.draw = drawWillow3;
  }
  window.DT = { cached, put, scaleOf, rngOf, limb, smooth };   // shared with the other hand-drawn pieces
  window.drawCherry = drawCherry3; window.drawMagnolia = drawMagnolia3; window.drawWillow = drawWillow3;
})();
