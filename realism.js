// A more detailed, more lifelike pass over Locin himself. Loaded after draw.js (and the outfit files): it keeps every
// shape, pose and size exactly as they were, and only changes how each part is rendered — modelled with light and shade
// instead of flat fills, short soft fur instead of a few marks, thinner warmer outlines broken by fur along his back,
// and eyes with real depth (iris fibres, a dark limbal ring, wet highlights, lashes).
(function () {
  const RS = {
    // blurs measured on the drawing, so they look the same at any zoom
    bl(ctx, v) { const m = ctx.getTransform(); return `blur(${(v * Math.max(.25, Math.hypot(m.a, m.b))).toFixed(2)}px)`; },
    hash(i) { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); },
    line: 'rgba(74,44,24,0.78)',
  };
  window.RS = RS;

  // ---------------------------------------------------------------- body
  const _tube = drawTube;
  drawTube = function (ctx, pts, bellyPick, opts = {}) {
    if (opts.plain || opts.fill) return _tube(ctx, pts, bellyPick, opts);
    const n = pts.length; if (n < 2) return;
    const norms = [], L = [], R = [], tg = [];
    for (let i = 0; i < n; i++) {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
      const nn = perp([a.x, a.y], [b.x, b.y]); norms.push(nn); tg.push([nn[1], -nn[0]]);
      L.push(off([pts[i].x, pts[i].y], nn, pts[i].r)); R.push(off([pts[i].x, pts[i].y], nn, -pts[i].r));
    }
    const capA = pts[0], capB = pts[n - 1];
    const outline = () => {
      ctx.beginPath(); ctx.moveTo(L[0][0], L[0][1]);
      for (let i = 1; i < n; i++) { const m = mid(L[i - 1], L[i]); ctx.quadraticCurveTo(L[i - 1][0], L[i - 1][1], m[0], m[1]); }
      ctx.lineTo(L[n - 1][0], L[n - 1][1]);
      if (opts.capEnd !== false) { const db = [capB.x - pts[n - 2].x, capB.y - pts[n - 2].y], dl = Math.hypot(db[0], db[1]) || 1; ctx.quadraticCurveTo(capB.x + db[0] / dl * capB.r * 1.2, capB.y + db[1] / dl * capB.r * 1.2, R[n - 1][0], R[n - 1][1]); }
      else ctx.lineTo(R[n - 1][0], R[n - 1][1]);
      for (let i = n - 2; i >= 0; i--) { const m = mid(R[i + 1], R[i]); ctx.quadraticCurveTo(R[i + 1][0], R[i + 1][1], m[0], m[1]); }
      ctx.lineTo(R[0][0], R[0][1]);
      if (opts.capStart !== false) { const da = [capA.x - pts[1].x, capA.y - pts[1].y], al = Math.hypot(da[0], da[1]) || 1; ctx.quadraticCurveTo(capA.x + da[0] / al * capA.r * 1.2, capA.y + da[1] / al * capA.r * 1.2, L[0][0], L[0][1]); }
      ctx.closePath();
    };
    // which way is up (towards the light) and which way is his belly, at each point
    const up = norms.map((q) => (q[1] < 0 || (Math.abs(q[1]) < .05 && q[0] < 0) ? 1 : -1));
    const bs = norms.map((q, i) => (bellyPick(q, i) ? 1 : -1));
    const at = (i, v, sgn) => off([pts[i].x, pts[i].y], norms[i], sgn[i] * pts[i].r * v);
    const ribbon = (v0, v1, sgn) => { ctx.beginPath(); for (let i = 0; i < n; i++) { const q = at(i, v1, sgn); i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); } for (let i = n - 1; i >= 0; i--) { const q = at(i, v0, sgn); ctx.lineTo(q[0], q[1]); } ctx.closePath(); };
    const band = (v0, v1, sgn, fill, blur, a = 1) => { ctx.save(); ctx.globalAlpha = a; ctx.filter = RS.bl(ctx, blur); ctx.fillStyle = fill; ribbon(v0, v1, sgn); ctx.fill(); ctx.restore(); };

    outline(); ctx.fillStyle = C.fur; ctx.fill();
    ctx.save(); outline(); ctx.clip();
    // the creamy belly, with a soft edge where the fur changes colour
    const k0 = (opts.bellyFrom ?? 0.45) * .85;
    // modelled like a furry cylinder: lit along his back, turning to shadow underneath, with light bouncing up off the floor
    band(-1.5, -.3, up, '#a8773f', 1.6, .4);
    band(-1.5, -.78, up, '#7d5430', 1.1, .38);
    band(k0, 1.4, bs, C.belly, .6);                 // the creamy belly over it, with its own soft shading
    band(k0 + .1, .7, bs, '#fff8ea', .9, .6);
    band(.92, 1.4, bs, C.bellyShade, .7, .6);
    ctx.save(); ctx.strokeStyle = C.bellyShade; ctx.lineWidth = .45; ctx.globalAlpha = .45;   // the soft rows of belly fur
    for (let i = 1; i < n - 1; i += 2) { const a = at(i, k0 + .05, bs), b = at(i, 1.05, bs); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo((a[0] + b[0]) / 2 + tg[i][0] * .5, (a[1] + b[1]) / 2 + tg[i][1] * .5, b[0], b[1]); ctx.stroke(); }
    ctx.restore();
    band(-.98, -.8, up, '#e6c08a', .8, .35);
    band(.05, .9, up, C.furLight, 1.6, .72);
    band(.3, .62, up, '#fff0d2', 1.4, .38);
    band(.9, 1.5, up, '#9a6c3c', .9, .45);
    // the soft saddles of his markings, darker at their rims like a python's, blurred into the fur
    if (opts.marks) {
      ctx.save(); ctx.filter = RS.bl(ctx, .7);
      for (let i = 2; i < n - 3; i += 4) {
        const r = pts[i].r, c = at(i, .5, up), ang = Math.atan2(tg[i][1], tg[i][0]);
        ctx.globalAlpha = .34; ctx.fillStyle = C.furDeep; ctx.beginPath(); ctx.ellipse(c[0], c[1], Math.max(.8, r * .62), Math.max(.6, r * .46), ang, 0, 7); ctx.fill();
        ctx.globalAlpha = .4; ctx.fillStyle = C.fur; ctx.beginPath(); ctx.ellipse(c[0], c[1], Math.max(.4, r * .32), Math.max(.3, r * .22), ang, 0, 7); ctx.fill();
      }
      ctx.restore();
    }
    // short soft fur, laid back towards his tail: lighter where the light catches it, darker in the shade
    ctx.lineCap = 'round';
    for (let i = 1; i < n - 1; i++) {
      const r = pts[i].r; if (r < 1.2) continue;
      for (let q = 0; q < 9; q++) {
        const h = RS.hash(i * 9 + q), v = -.95 + h * 1.9, p = at(i, v, up), len = .7 + RS.hash(i * 7 + q) * .7, bend = -up[i] * .25;
        const lit = v > .25, belly = bs[i] === up[i] ? v > k0 : -v > k0;
        if (belly) continue;
        ctx.globalAlpha = lit ? .3 : .2; ctx.strokeStyle = lit ? '#fff0d0' : '#7a5230'; ctx.lineWidth = .35;
        ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.quadraticCurveTo(p[0] + tg[i][0] * len * .6, p[1] + tg[i][1] * len * .6, p[0] + tg[i][0] * len + norms[i][0] * bend, p[1] + tg[i][1] * len + norms[i][1] * bend); ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
    ctx.restore();
    // a thinner, warmer outline
    ctx.strokeStyle = RS.line; ctx.lineWidth = 1.25; ctx.lineJoin = 'round';
    if (opts.capStart === false || opts.capEnd === false) { smoothPath(ctx, L, false); ctx.stroke(); smoothPath(ctx, R, false); ctx.stroke(); }
    else { outline(); ctx.stroke(); }
    if (opts.dim) { ctx.save(); outline(); ctx.fillStyle = 'rgba(40,24,10,0.28)'; ctx.fill(); ctx.restore(); }
  };

  // ---------------------------------------------------------------- face
  drawFace = function (ctx, p, v, t, glowK) {
    const av = Math.abs(v), s = Math.sign(v) || 1, R = HEAD_R;
    const shape = [];
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2, rx = R + (Math.cos(a) * s > 0 ? 0.6 * av : -0.4 * av), ry = R - 1;
      const fluff = (i === 6 || i === 12 || i === 7 || i === 11) ? 1.6 : 0;
      shape.push([Math.cos(a) * (rx + fluff), Math.sin(a) * (ry + fluff * 0.6) + 1]);
    }
    const head = () => smoothPath(ctx, shape);
    head(); { const g = ctx.createRadialGradient(-3 + 3 * v, -6, 1, 0, 1, R + 3); g.addColorStop(0, '#f6dcab'); g.addColorStop(.35, C.furLight); g.addColorStop(.7, C.fur); g.addColorStop(1, '#a87a45'); ctx.fillStyle = g; ctx.fill(); }
    ctx.save(); head(); ctx.clip();
    // shadow under the chin and round the far side, warm light on the brow
    ctx.save(); ctx.filter = RS.bl(ctx, 2.2);
    ctx.globalAlpha = .45; ctx.fillStyle = '#8a5b30'; ctx.beginPath(); ctx.ellipse(-4 * v, 13, R * .95, 5, 0, 0, 7); ctx.fill();
    ctx.globalAlpha = .3; ctx.beginPath(); ctx.ellipse(-s * (R - 1) * (.4 + av * .6), 2, 4, R, 0, 0, 7); ctx.fill();
    ctx.globalAlpha = .45; ctx.fillStyle = '#fff2d6'; ctx.beginPath(); ctx.ellipse(-2 + 3 * v, -7.5, 7, 3.4, 0, 0, 7); ctx.fill();
    ctx.restore();
    // fine fur radiating out from the middle of his face
    ctx.lineCap = 'round';
    for (let i = 0; i < 45; i++) {
      const a = RS.hash(i) * Math.PI * 2, d = R * (.35 + RS.hash(i + 9) * .7), x = Math.cos(a) * d + 2 * v, y = Math.sin(a) * d * .95 + 1, l = .9 + RS.hash(i + 3);
      const lit = y < -2; ctx.globalAlpha = lit ? .2 : .1; ctx.strokeStyle = lit ? '#fff0cf' : '#8f6236'; ctx.lineWidth = .4;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); ctx.stroke();
    }
    ctx.globalAlpha = 1; ctx.restore();
    head(); ctx.strokeStyle = RS.line; ctx.lineWidth = 1.25; ctx.stroke();
    // soft fur poking past the edge of his face
    for (let i = 0; i < 26; i++) {
      const a = (i / 26) * Math.PI * 2 + .1, k = Math.round((i / 26) * 18) % 18, q = shape[k], d = Math.hypot(q[0], q[1] - 1);
      const x = Math.cos(a) * d, y = Math.sin(a) * d + 1, l = 1 + RS.hash(i + 40) * .9;
      ctx.globalAlpha = .95; ctx.strokeStyle = y < 0 ? C.fur : '#c4955a'; ctx.lineWidth = .8; ctx.beginPath(); ctx.moveTo(x - Math.cos(a) * 1.2, y - Math.sin(a) * 1.2); ctx.lineTo(x + Math.cos(a + .3) * l, y + Math.sin(a + .3) * l); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    // the tuft: a few soft locks of fur, not a blob
    const tx = 2 * v;
    for (const [dx, h, bend, w] of [[-2.6, 5.4, -1.6, 1.7], [.4, 6.6, .6, 1.9], [2.8, 5.2, 2, 1.6], [-.8, 4.4, -.2, 1.3]]) {
      const bx = tx + dx, by = -10.8, top = [bx + bend, by - h];
      ctx.beginPath(); ctx.moveTo(bx - w, by + .6); ctx.quadraticCurveTo(bx - w * .4 + bend * .3, by - h * .55, top[0], top[1]); ctx.quadraticCurveTo(bx + w * .5 + bend * .4, by - h * .5, bx + w, by + .6); ctx.closePath();
      const g = ctx.createLinearGradient(bx, by, top[0], top[1]); g.addColorStop(0, C.fur); g.addColorStop(1, '#f2d39f'); ctx.fillStyle = g; ctx.fill();
      ctx.strokeStyle = RS.line; ctx.lineWidth = .7; ctx.globalAlpha = .7; ctx.stroke(); ctx.globalAlpha = 1;
      ctx.strokeStyle = 'rgba(255,240,210,.6)'; ctx.lineWidth = .4; ctx.beginPath(); ctx.moveTo(bx, by - 1); ctx.quadraticCurveTo(bx + bend * .3, by - h * .5, top[0] - .2, top[1] + 1); ctx.stroke();
    }
    // the muzzle: soft cream fur with a blurred edge, whisker pads and a shaded chin
    const mx0 = 7.5 * v, mrx = 6.2 - 1.6 * av;
    ctx.save(); ctx.filter = RS.bl(ctx, .3);
    { const g = ctx.createRadialGradient(mx0 - .8 * s, 4.6, .5, mx0, 6.2, mrx + .4); g.addColorStop(0, '#fffaf0'); g.addColorStop(.75, C.cream); g.addColorStop(1, 'rgba(234,216,189,.6)'); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(mx0, 6.2, mrx + .4, 4.6, 0, 0, 7); ctx.fill(); }
    ctx.globalAlpha = .45; ctx.fillStyle = C.creamShade; ctx.beginPath(); ctx.ellipse(mx0 - 1.2 * s, 8.2, mrx * .8, 2.2, 0, 0, 7); ctx.fill();
    ctx.restore();
    const nx = 9.4 * v;
    ctx.fillStyle = 'rgba(150,105,80,.3)'; for (const side of [-1, 1]) for (let k = 0; k < 3; k++) { const wx = nx + side * (2.6 + k * .9) * (side === s ? 1 - .5 * av : 1), wy = 5.4 + k * .55 + (k === 1 ? .3 : 0); ctx.beginPath(); ctx.arc(wx, wy, .2, 0, 7); ctx.fill(); }
    // the nose: leathery, with nostrils, a lit top and the groove beneath
    ctx.save();
    ctx.beginPath(); ctx.moveTo(nx - 1.9, 3.4); ctx.quadraticCurveTo(nx, 2.4, nx + 1.9, 3.4); ctx.quadraticCurveTo(nx + .5, 5.8, nx, 5.8); ctx.quadraticCurveTo(nx - .5, 5.8, nx - 1.9, 3.4);
    { const g = ctx.createLinearGradient(nx, 2.6, nx, 5.8); g.addColorStop(0, '#5a3e3a'); g.addColorStop(.45, '#2a1b1c'); g.addColorStop(1, '#140c0d'); ctx.fillStyle = g; ctx.fill(); }
    ctx.fillStyle = '#0a0506'; for (const side of [-1, 1]) { ctx.beginPath(); ctx.ellipse(nx + side * .85, 4.05, .42, .26, side * .5, 0, 7); ctx.fill(); }
    ctx.filter = RS.bl(ctx, .35); ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.beginPath(); ctx.ellipse(nx - .4 - .3 * v, 3.15, .8, .32, -.1, 0, 7); ctx.fill(); ctx.filter = 'none';
    ctx.strokeStyle = 'rgba(70,40,34,.55)'; ctx.lineWidth = .5; ctx.beginPath(); ctx.moveTo(nx, 5.8); ctx.lineTo(nx, 6.9); ctx.stroke();
    ctx.restore();
    // mouth (open when his tongue is out)
    const my = 7.2; ctx.strokeStyle = C.mouth; ctx.lineWidth = .85; ctx.lineCap = 'round';
    if (p.tongue > 0.05) {
      ctx.fillStyle = C.mouthIn; ctx.beginPath(); ctx.moveTo(nx - 2.4, my - .4); ctx.quadraticCurveTo(nx, my + 3 * p.tongue + .8, nx + 2.4, my - .4); ctx.quadraticCurveTo(nx, my + .4, nx - 2.4, my - .4); ctx.fill();
      ctx.fillStyle = 'rgba(40,10,20,.5)'; ctx.beginPath(); ctx.ellipse(nx, my + .5, 1.6, .6 + p.tongue, 0, 0, 7); ctx.fill();
    } else {
      ctx.beginPath();
      switch (p.mouth) {
        case 'smile': case 'grin': ctx.moveTo(nx - 2.4, my - .3); ctx.quadraticCurveTo(nx - 1.2, my + 1.3, nx, my); ctx.quadraticCurveTo(nx + 1.2, my + 1.3, nx + 2.4, my - .3); ctx.stroke(); break;
        case 'o': ctx.fillStyle = C.mouth; ctx.ellipse(nx, my + .8, .9, 1.2, 0, 0, Math.PI * 2); ctx.fill(); break;
        case 'sad': ctx.moveTo(nx - 1.6, my + .8); ctx.quadraticCurveTo(nx, my - .2, nx + 1.6, my + .8); ctx.stroke(); break;
        case 'smirk': ctx.moveTo(nx - 1.4, my + .3); ctx.quadraticCurveTo(nx + .4, my + .4, nx + 2, my - .6); ctx.stroke(); break;
        default: ctx.moveTo(nx - 1.4, my + .2); ctx.quadraticCurveTo(nx, my - .3, nx + 1.4, my + .2); ctx.stroke();
      }
    }
    // eyes, with a soft socket shadow around each
    const lx = (p.lookX || 0) * 1.1, ly = (p.lookY || 0) * .9, spread = 6.6 - 1.3 * av, center = 4.6 * v;
    ctx.save(); ctx.filter = RS.bl(ctx, 1.3); ctx.fillStyle = 'rgba(120,78,40,.32)';
    for (const side of [-1, 1]) { const far = side === s && av > .05, k = far ? 1 - .42 * av : 1; ctx.beginPath(); ctx.ellipse(center + side * spread, -.6, 6.4 * k, 6.2, 0, 0, 7); ctx.fill(); }
    ctx.restore();
    for (const side of [-1, 1]) { const far = side === s && av > 0.05; drawEye(ctx, center + side * spread, -0.2, far ? 1 - 0.42 * av : 1 + 0.05 * av, p, lx, ly, side); }
    // cheeks, warm and soft
    for (const side of [-1, 1]) { const far = side === s, cx = center + side * (spread + 1.5), rx = far ? 1.9 * (1 - .4 * av) : 2.6;
      const g = ctx.createRadialGradient(cx, 4.6, 0, cx, 4.6, rx * 1.3); g.addColorStop(0, `rgba(240,120,130,${p.blush ? .55 : .22})`); g.addColorStop(1, 'rgba(240,120,130,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(cx, 4.6, rx * 1.3, 1.8, 0, 0, 7); ctx.fill(); }
    // brows: a few darker hairs rather than a line
    const browY = -9.8, b = { neutral: [-.3, -.3], sad: [.6, -1.2], up: [-1.2, -1.2], down: [-.2, .6] }[p.brows] || [0, 0];
    for (const side of [-1, 1]) {
      const cx = center + side * spread, far = side === s, w = far ? 2 * (1 - .4 * av) : 2.2;
      for (let k = 0; k < 5; k++) { const u = k / 4, x = cx - side * w + side * 2 * w * u, y = browY + lerp(b[0], b[1], u) - Math.sin(u * Math.PI) * .9;
        ctx.globalAlpha = .55; ctx.strokeStyle = C.furDeep; ctx.lineWidth = .55; ctx.beginPath(); ctx.moveTo(x, y + .5); ctx.lineTo(x + side * .9, y - .4); ctx.stroke(); }
      ctx.globalAlpha = 1;
    }
    // mystical mark on the forehead
    const gx = 1.5 * v;
    ctx.save(); ctx.globalAlpha = .45 + .5 * glowK; ctx.fillStyle = `rgb(${C.glow})`;
    ctx.beginPath(); ctx.arc(gx, -10.2, 1.7, .15 * Math.PI, 1.15 * Math.PI); ctx.arc(gx + .7, -10.6, 1.3, 1.15 * Math.PI, .15 * Math.PI, true); ctx.fill();
    if (glowK > .05) { const gg = ctx.createRadialGradient(gx, -10, 0, gx, -10, 6); gg.addColorStop(0, `rgba(${C.glow},${.35 * glowK})`); gg.addColorStop(1, `rgba(${C.glow},0)`); ctx.globalAlpha = 1; ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(gx, -10, 6, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
  };

  // ---------------------------------------------------------------- eyes
  const _eye = drawEye;
  drawEye = function (ctx, x, y, sxk, p, lx, ly, side = 1) {
    const e = p.eyes;
    if (e === 'closed' || e === 'happy') return _eye(ctx, x, y, sxk, p, lx, ly, side);
    ctx.save(); ctx.translate(x, y); ctx.scale(sxk * side, 1);
    const rx = 5.2, ry = 5.2, inner = [-rx, .8], outer = [rx, .2];
    const lid = { open: 0, wide: -.1, soft: .08, half: .42, narrow: .4, sparkle: 0 }[e] ?? .08;
    const upY = -ry * 1.3 * (1 - lid), loY = ry * 1.05;
    const almond = () => { ctx.beginPath(); ctx.moveTo(inner[0], inner[1]); ctx.bezierCurveTo(-rx * .6, upY, rx * .6, upY, outer[0], outer[1]); ctx.bezierCurveTo(rx * .75, loY * 1.05, -rx * .7, loY * 1.05, inner[0], inner[1]); ctx.closePath(); };
    // the white of the eye is a ball: brightest in the middle, cooler and darker into the corners
    almond(); { const g = ctx.createRadialGradient(.4, 0, .5, 0, .5, rx * 1.2); g.addColorStop(0, p.red ? '#ffc0c6' : '#fdfbff'); g.addColorStop(.7, p.red ? '#ff97a4' : '#e9e6f0'); g.addColorStop(1, p.red ? '#e06478' : '#b9b3c6'); ctx.fillStyle = g; ctx.fill(); }
    ctx.save(); almond(); ctx.clip();
    if (p.red) {
      ctx.strokeStyle = 'rgba(200,20,40,.8)'; ctx.lineWidth = .45;
      [[-rx, .6, -2.4, -.6, -1.6, .9], [rx, .2, 2.6, .9, 1.8, -.6], [-rx + .4, 1.4, -2.8, 2.2, -2, 1.6], [rx - .3, -.6, 3, -1.6, 2.2, -.4]].forEach(([a, b, c2, d, e2, f2]) => { ctx.beginPath(); ctx.moveTo(a, b); ctx.quadraticCurveTo((a + c2) / 2, d, c2, d); ctx.moveTo((a + c2) / 2, (b + d) / 2); ctx.lineTo(e2, f2); ctx.stroke(); });
    }
    const ix = lx * 1.3 * side + .4, iy = ly * .9 + .2, ir = e === 'wide' ? 4.0 : 4.5;
    // iris: lighter round the pupil, fibres radiating out, a dark ring at its edge
    { const g = ctx.createRadialGradient(ix, iy, .3, ix, iy, ir); g.addColorStop(0, '#5a9ad0'); g.addColorStop(.32, '#9fd3f5'); g.addColorStop(.62, C.iris); g.addColorStop(.86, '#3c78b4'); g.addColorStop(1, '#1d3a66'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(ix, iy, ir, 0, 7); ctx.fill(); }
    ctx.save(); ctx.beginPath(); ctx.arc(ix, iy, ir, 0, 7); ctx.clip(); ctx.lineWidth = .28;
    for (let k = 0; k < 34; k++) { const a = k / 34 * Math.PI * 2 + RS.hash(k) * .1, r0 = 1.9 + RS.hash(k + 3) * .5, r1 = ir * (.8 + RS.hash(k + 7) * .2);
      ctx.strokeStyle = k % 2 ? 'rgba(225,245,255,.45)' : 'rgba(30,70,120,.35)'; ctx.beginPath(); ctx.moveTo(ix + Math.cos(a) * r0, iy + Math.sin(a) * r0); ctx.lineTo(ix + Math.cos(a + .05) * r1, iy + Math.sin(a + .05) * r1); ctx.stroke(); }
    // light coming through the bottom of the iris, opposite the highlight
    ctx.filter = RS.bl(ctx, .6); ctx.fillStyle = 'rgba(210,240,255,.45)'; ctx.beginPath(); ctx.ellipse(ix + .6, iy + ir * .62, ir * .6, ir * .28, 0, 0, 7); ctx.fill(); ctx.filter = 'none';
    ctx.restore();
    ctx.strokeStyle = 'rgba(20,35,70,.8)'; ctx.lineWidth = .45; ctx.beginPath(); ctx.arc(ix, iy, ir, 0, 7); ctx.stroke();
    // pupil
    const pr = e === 'wide' ? 1.7 : e === 'sparkle' ? 2.5 : 2.2;
    { const g = ctx.createRadialGradient(ix - .3, iy - .2, 0, ix, iy + .2, pr * 1.1); g.addColorStop(0, '#2b2840'); g.addColorStop(1, '#0c0b16'); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(ix, iy + .2, pr, pr * 1.1, 0, 0, 7); ctx.fill(); }
    // the shadow the upper lid throws onto the eye
    { const sh = ctx.createLinearGradient(0, upY, 0, upY + 3.4); sh.addColorStop(0, 'rgba(70,40,30,.5)'); sh.addColorStop(1, 'rgba(70,40,30,0)'); ctx.fillStyle = sh; ctx.fillRect(-rx - 1, upY - 1, rx * 2 + 4, 5); }
    // wet highlights: a soft window of light, a small sharp spark, and a glint on the lower lid's waterline
    ctx.fillStyle = 'rgba(255,255,255,.97)'; ctx.beginPath(); ctx.ellipse(ix - 1.5, iy - 1.6, 1.5, 1.35, -.3, 0, 7); ctx.fill();   // the big bright highlight that makes him look alive
    ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.beginPath(); ctx.roundRect(ix + .2, iy - 3.1, 1.3, .8, .3); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.beginPath(); ctx.arc(ix + 1.6, iy + 1.5, .55, 0, 7); ctx.fill();
    if (e === 'sparkle') { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ix + 1.8, iy - 1.6, .7, 0, 7); ctx.fill(); }
    ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = .35; ctx.beginPath(); ctx.moveTo(-rx * .45, loY * .9); ctx.quadraticCurveTo(0, loY * 1.02, rx * .5, loY * .82); ctx.stroke();
    if (p.red) { ctx.fillStyle = 'rgba(230,30,60,.18)'; ctx.fillRect(-rx - 2, -ry * 1.4, rx * 2 + 4, ry * 2.6); }
    ctx.restore();
    // the pink inner corner
    ctx.fillStyle = 'rgba(225,140,150,.75)'; ctx.beginPath(); ctx.ellipse(inner[0] + .7, inner[1] + .2, .8, .55, .3, 0, 7); ctx.fill();
    // upper lid: a firm line that thickens at the outer corner, and lashes
    ctx.strokeStyle = C.lid; ctx.lineCap = 'round';
    ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(inner[0] - .2, inner[1] + .1); ctx.bezierCurveTo(-rx * .6, upY - .2, rx * .6, upY - .2, outer[0], outer[1]); ctx.stroke();
    ctx.lineWidth = 1.7; ctx.beginPath(); ctx.moveTo(rx * .35, upY * .82); ctx.bezierCurveTo(rx * .7, upY * .7, rx * .9, upY * .35, outer[0] + .3, outer[1] - .1); ctx.stroke();
    ctx.lineWidth = .55;
    for (const [u, l, a] of [[.42, 1.6, -.6], [.6, 1.9, -.3], [.76, 2.1, 0], [.9, 1.9, .3]]) {
      const bx = lerp(-rx * .6, outer[0], u), by = upY * (1 - u * u) * .9 + outer[1] * u * u;
      ctx.beginPath(); ctx.moveTo(bx, by); ctx.quadraticCurveTo(bx + l * .4, by - l * .7, bx + l * Math.cos(a - .9) * .9, by - l * .95); ctx.stroke();
    }
    // the crease above the lid, and a soft lower lid
    ctx.globalAlpha = .45; ctx.lineWidth = .6; ctx.beginPath(); ctx.moveTo(-rx * .55, upY - 1.6); ctx.quadraticCurveTo(0, upY - 2.6, rx * .75, upY - 1.2); ctx.stroke();
    ctx.globalAlpha = .4; ctx.beginPath(); ctx.moveTo(-rx * .5, loY * .97); ctx.quadraticCurveTo(rx * .4, loY * 1.02, outer[0] - .3, outer[1] + .8); ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.restore();
  };

  // ---------------------------------------------------------------- ears
  const _ear = drawEar;
  drawEar = function (ctx, lock, glowK) {
    const pts = lock.pts; if (!pts || pts.length < 2) return _ear(ctx, lock, glowK);
    const n = pts.length, left = [], right = [], norms = [], W = [];
    for (let i = 0; i < n; i++) {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], nrm = perp(a, b); norms.push(nrm);
      const t = i / (n - 1), w = lock.w * (.35 + .75 * Math.sin(Math.min(1, t * 1.15) * Math.PI * .55)) * (t > .86 ? .4 + .6 * Math.sqrt(Math.max(0, 1 - (t - .86) / .14)) : 1);
      W.push(w); left.push(off(pts[i], nrm, w)); right.push(off(pts[i], nrm, -w));
    }
    const tip = pts[n - 1], pre = pts[n - 2], td = [tip[0] - pre[0], tip[1] - pre[1]], tl = Math.hypot(td[0], td[1]) || 1;
    const outline = left.concat([[tip[0] + td[0] / tl * 4, tip[1] + td[1] / tl * 4]], right.slice().reverse());
    const fold = lock.layer === 'front' ? -1 : 1;
    smoothPath(ctx, outline); { const g = ctx.createLinearGradient(pts[0][0], pts[0][1], tip[0], tip[1]); g.addColorStop(0, '#9c6c3a'); g.addColorStop(.4, C.fur); g.addColorStop(1, '#b07c44'); ctx.fillStyle = g; ctx.fill(); }
    ctx.save(); smoothPath(ctx, outline); ctx.clip();
    const strip = (k0, k1, fill, blur, a) => { ctx.save(); ctx.globalAlpha = a; ctx.filter = RS.bl(ctx, blur); ctx.fillStyle = fill; ctx.beginPath();
      for (let i = 0; i < n; i++) { const q = off(pts[i], norms[i], fold * W[i] * k1); i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); } for (let i = n - 1; i >= 0; i--) { const q = off(pts[i], norms[i], fold * W[i] * k0); ctx.lineTo(q[0], q[1]); } ctx.closePath(); ctx.fill(); ctx.restore(); };
    // a heavy velvet ear: it rolls over along its length, so one edge catches the light and the fold sits in shadow
    strip(-1.4, -.35, '#f3d29c', 1.4, .55);
    strip(.05, .55, '#7a5029', 1.4, .5);
    strip(.55, 1.4, '#b88752', 1.2, .45);
    // shadow where it hangs from his head
    { const g = ctx.createRadialGradient(pts[0][0], pts[0][1], 0, pts[0][0], pts[0][1], lock.w * 2.2); g.addColorStop(0, 'rgba(70,40,20,.55)'); g.addColorStop(1, 'rgba(70,40,20,0)'); ctx.fillStyle = g; ctx.fillRect(pts[0][0] - 20, pts[0][1] - 20, 40, 40); }
    // long fine fur running down it
    ctx.lineCap = 'round';
    for (let k = 0; k < 9; k++) {
      const off0 = -.85 + RS.hash(k + 20) * 1.7, i0 = Math.floor(RS.hash(k + 30) * (n - 4)), len = 3 + Math.floor(RS.hash(k + 40) * 3);
      ctx.globalAlpha = off0 * fold < -.2 ? .16 : .12; ctx.strokeStyle = off0 * fold < -.2 ? '#fde9c4' : '#6e4524'; ctx.lineWidth = .4; ctx.beginPath();
      smoothPath(ctx, pts.slice(i0, Math.min(n, i0 + len + 1)).map((q, j) => off(q, norms[i0 + j], W[i0 + j] * off0)), false); ctx.stroke();
    }
    ctx.globalAlpha = 1; ctx.restore();
    smoothPath(ctx, outline); ctx.strokeStyle = RS.line; ctx.lineWidth = 1.2; ctx.lineJoin = 'round'; ctx.stroke();
    // glowing freckles near the tip (mystical, brighter at night)
    ctx.save();
    for (const [d, r] of [[pts[n - 2], 1.0], [pts[n - 3], .75]]) {
      ctx.globalAlpha = .3 + .6 * glowK; circle(ctx, d, r, `rgb(${C.glow})`);
      if (glowK > .05) { const gg = ctx.createRadialGradient(d[0], d[1], 0, d[0], d[1], 5); gg.addColorStop(0, `rgba(${C.glow},${.4 * glowK})`); gg.addColorStop(1, `rgba(${C.glow},0)`); ctx.globalAlpha = 1; ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(d[0], d[1], 5, 0, Math.PI * 2); ctx.fill(); }
    }
    ctx.restore();
  };

  // ---------------------------------------------------------------- a finishing pass for furniture and room items
  // Everything in a layer gets a soft sense of volume without redrawing each piece by hand: a little light catching the
  // top edges of every shape, soft shade gathering along the bottom edges (as if light falls from above and the edges turn
  // away), and optionally a gentle top-to-bottom falloff. It works from the shapes themselves, so it suits every item.
  const pool = {};
  const canv = (k, w, h) => { const c = pool[k] = pool[k] || document.createElement('canvas'); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } return c; };
  // the soft shade and light, worked out from the shapes in a canvas (blurred, offset copies of the outside of the shapes)
  RS.overlay = function (cv, ks, into) {
    const w = cv.width, h = cv.height, o = into || {};
    o.dark = o.dark || document.createElement('canvas'); o.light = o.light || document.createElement('canvas');
    for (const c of [o.dark, o.light]) if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
    const m = canv('mask', w, h), mg = m.getContext('2d');
    mg.setTransform(1, 0, 0, 1, 0, 0); mg.globalCompositeOperation = 'source-over'; mg.filter = 'none'; mg.globalAlpha = 1;
    mg.clearRect(0, 0, w, h); mg.fillStyle = '#000'; mg.fillRect(0, 0, w, h); mg.globalCompositeOperation = 'destination-out'; mg.drawImage(cv, 0, 0); mg.globalCompositeOperation = 'source-over';
    const b = Math.max(1, 3.2 * ks), d = Math.max(1, 2.4 * ks);
    const dg = o.dark.getContext('2d'); dg.setTransform(1, 0, 0, 1, 0, 0); dg.clearRect(0, 0, w, h); dg.filter = `blur(${b.toFixed(1)}px)`; dg.drawImage(m, 0, -d); dg.filter = 'none';
    mg.globalCompositeOperation = 'source-in'; mg.fillStyle = '#fff4e2'; mg.fillRect(0, 0, w, h); mg.globalCompositeOperation = 'source-over';
    const lg = o.light.getContext('2d'); lg.setTransform(1, 0, 0, 1, 0, 0); lg.clearRect(0, 0, w, h); lg.filter = `blur(${(b * .7).toFixed(1)}px)`; lg.drawImage(m, 0, d * .8); lg.filter = 'none';
    o.w = w; o.h = h; return o;
  };
  RS.applyOverlay = function (cv, o, opt = {}) {
    const g = cv.getContext('2d'), w = cv.width, h = cv.height;
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.filter = 'none'; g.globalCompositeOperation = 'source-atop';
    g.globalAlpha = opt.shade ?? .42; g.drawImage(o.dark, 0, 0);
    g.globalAlpha = opt.light ?? .26; g.drawImage(o.light, 0, 0);
    if (opt.grain) { if (!RS._grain) { const n = document.createElement('canvas'); n.width = n.height = 96; const ng = n.getContext('2d'), id = ng.createImageData(96, 96); for (let i = 0; i < id.data.length; i += 4) { const v = Math.random() < .5 ? 0 : 255; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = Math.random() * 90; } ng.putImageData(id, 0, 0); RS._grain = g.createPattern(n, 'repeat'); }
      g.globalAlpha = opt.grain; g.fillStyle = RS._grain; g.fillRect(0, 0, w, h); }
    if (opt.fall) { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,246,230,.07)'); gr.addColorStop(.55, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(20,10,30,.16)'); g.globalAlpha = 1; g.fillStyle = gr; g.fillRect(0, 0, w, h); }
    g.restore();
  };
  RS.shade = function (cv, ks, opt = {}) { if (cv.width < 4 || cv.height < 4) return; RS.applyOverlay(cv, RS.overlay(cv, ks, RS._tmp = RS._tmp || {}), opt); };
  // draw into a layer the same size as g's canvas, then shade it and put it down on g
  RS.layer = function (g, opt) {
    const cv = g.canvas; if (!cv || !cv.width) return null;
    const L = canv('layer' + cv.width + 'x' + cv.height, cv.width, cv.height), lg = L.getContext('2d'), M = g.getTransform();
    lg.setTransform(1, 0, 0, 1, 0, 0); lg.clearRect(0, 0, L.width, L.height); lg.setTransform(M);
    return { g: lg, done() { RS.shade(L, Math.hypot(M.a, M.b), opt); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.filter = 'none'; g.drawImage(L, 0, 0); g.restore(); } };
  };
  // one piece of furniture, drawn into its own small layer (r: its box in drawing units), shaded, then put down
  const OV = {};
  // a safety valve: if this ever makes a slower Mac struggle, it quietly switches itself off
  const budget = { spent: 0, since: 0, frames: 0 };
  RS.piece = function (ctx, r, draw, opt, key) {
    if (RS.pieceOff) return draw(ctx);
    const t0 = Date.now(); if (!budget.since) budget.since = t0;
    try { return piece(ctx, r, draw, opt, key); } finally {
      budget.spent += Date.now() - t0;
      if (t0 - budget.since > 3000) { if (budget.spent / ((t0 - budget.since) / 16.7) > 7) RS.pieceOff = true; budget.spent = 0; budget.since = t0; }
    }
  };
  function piece(ctx, r, draw, opt, key) {
    const M = ctx.getTransform(), ks = Math.hypot(M.a, M.b) || 1, w = Math.min(4096, Math.ceil(r.w * ks)), h = Math.min(4096, Math.ceil(r.h * ks));
    if (w < 2 || h < 2) return draw(ctx);
    const L = canv('piece' + (key || ''), w, h), lg = L.getContext('2d');
    lg.setTransform(1, 0, 0, 1, 0, 0); lg.globalAlpha = 1; lg.globalCompositeOperation = 'source-over'; lg.filter = 'none'; lg.clearRect(0, 0, w, h);
    lg.setTransform(ks, 0, 0, ks, -r.x * ks, -r.y * ks);
    { const was = window.AK && AK.cel; if (window.AK) AK.cel = true; try { draw(lg); } finally { if (window.AK) AK.cel = was; } }
    // the shading only needs working out now and then: it's soft, so a moving swing or a bouncing mat never shows the lag
    const now = Date.now(), k = key || 'x', o = OV[k] = OV[k] || {};
    if (!o.at || now - o.at > 700 || o.w !== w || o.h !== h || o.rx !== r.x || o.ry !== r.y) { RS.overlay(L, ks, o); o.at = now + Math.random() * 200; o.rx = r.x; o.ry = r.y; }
    RS.applyOverlay(L, o, opt);
    ctx.save(); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none'; ctx.drawImage(L, r.x, r.y, w / ks, h / ks); ctx.restore();
  }


  // ---------------------------------------------------------------- clothes
  // Round shading for any tube of fabric (the hoodie on his neck): light from the upper left, shadow turning away,
  // a little bounce light, and a few soft folds where it bunches. Works for any colour, so it suits every top.
  RS.tubeShade = function (ctx, pts, opt = {}) {
    const n = pts.length; if (n < 2) return;
    const norms = pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)]; return perp([a.x, a.y], [b.x, b.y]); });
    const lit = norms.map((q) => (q[0] * -.55 + q[1] * -.83 >= 0 ? 1 : -1));
    const at = (i, v) => off([pts[i].x, pts[i].y], norms[i], lit[i] * pts[i].r * v);
    const ribbon = (v0, v1) => { ctx.beginPath(); for (let i = 0; i < n; i++) { const q = at(i, v1); i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); } for (let i = n - 1; i >= 0; i--) { const q = at(i, v0); ctx.lineTo(q[0], q[1]); } ctx.closePath(); };
    ctx.save(); ribbon(-1.02, 1.02); ctx.clip();
    const band = (v0, v1, fill, blur) => { ctx.save(); ctx.filter = RS.bl(ctx, blur); ctx.fillStyle = fill; ribbon(v0, v1); ctx.fill(); ctx.restore(); };
    band(-1.6, -.3, 'rgba(8,4,16,.34)', 2.2);
    band(-1.6, -.82, 'rgba(0,0,0,.28)', 1.2);
    band(-.98, -.84, 'rgba(255,255,255,.07)', .8);
    band(.1, .85, `rgba(255,255,255,${opt.gloss ? .16 : .11})`, 2);
    // soft folds: each a shadow with a lit ridge beside it, running round the tube
    const step = opt.foldEvery || 9; let acc = 0, k = 0;
    for (let i = 1; i < n - 1; i++) { acc += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y); if (acc < step) continue; acc = 0; k++;
      const sw = (RS.hash(k) - .5) * 2.4, a = at(i, -.95), b = at(i, .8), c = [(a[0] + b[0]) / 2 + norms[i][1] * sw, (a[1] + b[1]) / 2 - norms[i][0] * sw];
      ctx.save(); ctx.filter = RS.bl(ctx, .9); ctx.lineCap = 'round';
      ctx.strokeStyle = 'rgba(0,0,0,.26)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(c[0], c[1], b[0], b[1]); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,.12)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(a[0] + 1.1, a[1] - .6); ctx.quadraticCurveTo(c[0] + 1.1, c[1] - .6, b[0] + 1.1, b[1] - .6); ctx.stroke();
      ctx.restore(); }
    ctx.restore();
  };
  // creases across a long garment (u along it, v round it, from drawLongwear's own mapping)
  RS.garmentFolds = function (ctx, at, total) {
    ctx.save(); ctx.filter = RS.bl(ctx, .9); ctx.lineCap = 'round';
    for (let u = 7 / total, k = 0; u < .97; u += (11 + RS.hash(k) * 9) / total, k++) {
      const sk = (RS.hash(k + 5) - .5) * 6 / total, a = at(u - sk, -1.05), b = at(u + sk, .95), c = at(u + sk * .3 + 2 / total, 0);
      ctx.strokeStyle = 'rgba(0,0,0,.2)'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(c[0], c[1], b[0], b[1]); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,.1)'; ctx.lineWidth = .9; ctx.beginPath(); ctx.moveTo(a[0] - 1, a[1] - .5); ctx.quadraticCurveTo(c[0] - 1, c[1] - .5, b[0] - 1, b[1] - .5); ctx.stroke();
    }
    ctx.restore();
  };

  // ---------------------------------------------------------------- breathing
  // his chest (the front of his body, under the hoodie) swells and settles very slightly as he breathes
  const _locin = drawLocin;
  drawLocin = function (ctx, m, t, torchLit) {
    if (m && m.body && m.body.length > 8) {
      const br = Math.sin((t || 0) * 1.25), n = m.body.length, B = m.body.map((p, i) => { const k = i / (n - 1); return k < .45 ? Object.assign({}, p, { r: p.r * (1 + .045 * br * (1 - k / .45)) }) : p; });
      for (const key of ['shoeGround']) if (m.body[key] != null) B[key] = m.body[key];
      m = Object.assign({}, m, { body: B });
    }
    return _locin(ctx, m, t, torchLit);
  };
})();
