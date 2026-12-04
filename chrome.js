// Locin chrome: barbed wire, chain and tribal frames and the floating orb, rendered as real 3D silver. Every link
// of chain and every strand and barb of wire is a round metal tube with depth, lit like the orb (one silver
// material, the light up and to the right). The tribal frames are flat shapes given a rounded, poured-chrome bevel.
(function () {
  const rng = (s) => () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
  const LIGHT = norm([.55, -.62, .56]), FILL = norm([-.6, -.2, .5]);
  function norm(v) { const l = Math.hypot(...v) || 1; return v.map((x) => x / l); }
  // polished silver: a soft sky from above, a warm-grey floor below, a crisp highlight and a dark rim at the edges
  function silver(nx, ny, nz) {
    const up = -ny, env = 150 + 95 * up - 55 * Math.max(0, ny) * Math.max(0, ny);
    const d1 = Math.max(0, nx * LIGHT[0] + ny * LIGHT[1] + nz * LIGHT[2]), d2 = Math.max(0, nx * FILL[0] + ny * FILL[1] + nz * FILL[2]);
    const hz = norm([LIGHT[0], LIGHT[1], LIGHT[2] + 1]), sp = Math.pow(Math.max(0, nx * hz[0] + ny * hz[1] + nz * hz[2]), 60);
    const rim = Math.pow(1 - Math.max(0, nz), 3);
    let v = env * .45 + d1 * 120 + d2 * 35 + sp * 260 - rim * 120;
    v = Math.max(18, Math.min(255, v));
    return [v * .985, v * .99, Math.min(255, v * 1.02)];
  }
  // ---- the tube renderer
  // tubes: { p: [[x,y,z]...], r: [radius at each point] }. For every pixel, the nearest tube surface in front wins.
  function renderTubes(W, H, k, tubes, o = {}) {
    const w = Math.ceil(W * k), h = Math.ceil(H * k), cell = 10, gw = Math.ceil(w / cell), gh = Math.ceil(h / cell), grid = Array.from({ length: gw * gh }, () => []);
    const segs = [];
    for (const t of tubes) for (let i = 0; i < t.p.length - 1; i++) {
      const a = t.p[i], b = t.p[i + 1], ra = t.r[i] * k, rb = t.r[i + 1] * k, s = { ax: a[0] * k, ay: a[1] * k, az: a[2] * k, bx: b[0] * k, by: b[1] * k, bz: b[2] * k, ra, rb };
      segs.push(s); const R = Math.max(ra, rb) + 1;
      const x0 = Math.max(0, Math.floor((Math.min(s.ax, s.bx) - R) / cell)), x1 = Math.min(gw - 1, Math.floor((Math.max(s.ax, s.bx) + R) / cell)), y0 = Math.max(0, Math.floor((Math.min(s.ay, s.by) - R) / cell)), y1 = Math.min(gh - 1, Math.floor((Math.max(s.ay, s.by) + R) / cell));
      for (let gy = y0; gy <= y1; gy++) for (let gx = x0; gx <= x1; gx++) grid[gy * gw + gx].push(s);
    }
    const img = new ImageData(w, h), D = img.data;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const list = grid[Math.floor(y / cell) * gw + Math.floor(x / cell)]; if (!list.length) continue;
      let best = -1e9, bn = null, cov = 0;
      for (const s of list) {
        const dx = s.bx - s.ax, dy = s.by - s.ay, L2 = dx * dx + dy * dy || 1e-6; let u = ((x + .5 - s.ax) * dx + (y + .5 - s.ay) * dy) / L2; u = u < 0 ? 0 : u > 1 ? 1 : u;
        const cx = s.ax + dx * u, cy = s.ay + dy * u, r = s.ra + (s.rb - s.ra) * u, ex = x + .5 - cx, ey = y + .5 - cy, d2 = ex * ex + ey * ey;
        if (d2 > (r + .7) * (r + .7)) continue;
        const d = Math.sqrt(d2), zz = Math.sqrt(Math.max(0, r * r - d2)), z = s.az + (s.bz - s.az) * u + zz;
        if (z > best) { best = z; const inv = 1 / Math.max(r, .01); bn = [ex * inv, ey * inv, zz * inv]; cov = Math.min(1, r + .7 - d); }
      }
      if (!bn) continue;
      const c = silver(bn[0], bn[1], bn[2]), i = (y * w + x) * 4; D[i] = c[0]; D[i + 1] = c[1]; D[i + 2] = c[2]; D[i + 3] = 255 * Math.max(0, Math.min(1, cov));
    }
    return img;
  }
  // put a rendered image on a canvas with a soft shadow cast down and to the left (the light is up and to the right)
  function compose(g, img, W, H, k, sh = { x: -3, y: 4, blur: 3, a: .65 }) {
    const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; c.getContext('2d').putImageData(img, 0, 0);
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
    const s = document.createElement('canvas'); s.width = c.width; s.height = c.height; const sg = s.getContext('2d'); sg.drawImage(c, 0, 0); sg.globalCompositeOperation = 'source-in'; sg.fillStyle = '#000'; sg.fillRect(0, 0, s.width, s.height);
    g.globalAlpha = sh.a; g.filter = `blur(${sh.blur * k}px)`; g.drawImage(s, sh.x * k, sh.y * k); g.filter = 'none'; g.globalAlpha = 1;
    g.drawImage(c, 0, 0); g.restore();
  }
  // ---- geometry helpers
  function track(x0, y0, W, H, r) {
    const E = [W - 2 * r, H - 2 * r], A = Math.PI * r / 2, P = 2 * (E[0] + E[1]) + 4 * A;
    const segs = [['L', x0 + r, y0, 1, 0, E[0]], ['A', x0 + W - r, y0 + r, -Math.PI / 2, A], ['L', x0 + W, y0 + r, 0, 1, E[1]], ['A', x0 + W - r, y0 + H - r, 0, A],
      ['L', x0 + W - r, y0 + H, -1, 0, E[0]], ['A', x0 + r, y0 + H - r, Math.PI / 2, A], ['L', x0, y0 + H - r, 0, -1, E[1]], ['A', x0 + r, y0 + r, Math.PI, A]];
    function pt(s) { s = ((s % P) + P) % P;
      for (const sg of segs) { const len = sg[0] === 'L' ? sg[5] : sg[4]; if (s <= len) { if (sg[0] === 'L') return { x: sg[1] + sg[3] * s, y: sg[2] + sg[4] * s, tx: sg[3], ty: sg[4], nx: sg[4], ny: -sg[3] };
        const a = sg[3] + s / r; return { x: sg[1] + Math.cos(a) * r, y: sg[2] + Math.sin(a) * r, tx: -Math.sin(a), ty: Math.cos(a), nx: Math.cos(a), ny: Math.sin(a) }; } s -= len; } return pt(0); }
    const corners = [], mids = []; let acc = 0; segs.forEach((sg) => { const len = sg[0] === 'L' ? sg[5] : sg[4]; (sg[0] === 'A' ? corners : mids).push(acc + len / 2); acc += len; });
    return { P, pt, corners, mids };
  }
  // ---- chain: stadium-shaped links of round wire, each turned a quarter from the last, threaded through each other
  function chainTubes(T, o = {}) {
    const a = o.a || 6.5, R = o.R || 6.2, rho = o.rho || 3.1, n = Math.max(4, Math.round(T.P / (2 * a + R + 2) / 2) * 2), pitch = T.P / n, tubes = [];
    for (let i = 0; i < n; i++) {
      const p = T.pt(i * pitch), th = Math.atan2(p.ty, p.tx), al = (i % 2 ? 104 : 22) * Math.PI / 180, ca = Math.cos(al), sa = Math.sin(al), ct = Math.cos(th), st = Math.sin(th), pts = [];
      for (let j = 0; j <= 40; j++) { const u = j / 40 * Math.PI * 2; let lx, ly;   // the stadium: two straight sides joined by half circles
        const per = 4 * a + 2 * Math.PI * R, sd = u / (Math.PI * 2) * per;
        if (sd < 2 * a) { lx = -a + sd; ly = -R; } else if (sd < 2 * a + Math.PI * R) { const q = (sd - 2 * a) / R - Math.PI / 2; lx = a + Math.cos(q) * R; ly = Math.sin(q) * R; }
        else if (sd < 4 * a + Math.PI * R) { lx = a - (sd - 2 * a - Math.PI * R); ly = R; } else { const q = (sd - 4 * a - Math.PI * R) / R + Math.PI / 2; lx = -a + Math.cos(q) * R; ly = Math.sin(q) * R; }
        const y2 = ly * ca, z2 = ly * sa;   // tip the link about its long axis
        pts.push([p.x + lx * ct - y2 * st, p.y + lx * st + y2 * ct, z2]); }
      tubes.push({ p: pts, r: pts.map(() => rho) });
    }
    return tubes;
  }
  // ---- barbed wire: two strands spiralling round each other (a real helix), the line wandering a little as if
  // strung by hand, heavy barbs of two crossed wires with sharp ends and a tight coil wound round the middle
  function barbedTubes(T, o = {}) {
    const r = rng(o.seed || 5), tubes = [], A = 2.1, rho = 1.55, ntw = Math.round(T.P / 17), tw = T.P / ntw;
    const wob = (s) => Math.sin(s / 41 + 1) * 1.3 + Math.sin(s / 17) * .6;
    const ctr = (s) => { const p = T.pt(s), w = wob(s); return { x: p.x + p.nx * w, y: p.y + p.ny * w, p }; };
    for (const ph of [0, Math.PI]) { const pts = []; for (let s = 0; s <= T.P + .01; s += 1.2) { const c = ctr(s), a = s / tw * Math.PI * 2 + ph; pts.push([c.x + c.p.nx * Math.cos(a) * A, c.y + c.p.ny * Math.cos(a) * A, Math.sin(a) * A]); } tubes.push({ p: pts, r: pts.map(() => rho) }); }
    const spots = []; T.corners.forEach((c, i) => { const b = T.corners[(i + 1) % 4] + (i === 3 ? T.P : 0); spots.push(c); const n = Math.max(1, Math.round((b - c) / (o.gap || 54))); for (let j = 1; j < n; j++) spots.push(c + (b - c) * j / n); });
    for (const s of spots) {
      const c = ctr(s), th = Math.atan2(c.p.ty, c.p.tx);
      // the two barb wires: each bent slightly, thick at the middle, filed to points at both ends
      for (const sgn of [1, -1]) { const ang = th + sgn * (Math.PI / 3 + (r() - .5) * .35), L = 15 + r() * 4, bend = (r() - .5) * .5, tilt = (r() - .5) * 4, pts = [], rr = [];
        for (let j = -10; j <= 10; j++) { const u = j / 10, a2 = ang + bend * u * Math.abs(u); pts.push([c.x + Math.cos(a2) * L * u, c.y + Math.sin(a2) * L * u, tilt * u + 1.2]); rr.push(.25 + 1.35 * Math.pow(1 - Math.abs(u), .55)); }
        tubes.push({ p: pts, r: rr }); }
      // the coil: four tight turns round the strands
      const pts = []; for (let j = 0; j <= 80; j++) { const u = j / 80, a = u * Math.PI * 2 * 4, along = (u - .5) * 9; pts.push([c.x + Math.cos(th) * along - Math.sin(th) * Math.cos(a) * 3.4, c.y + Math.sin(th) * along + Math.cos(th) * Math.cos(a) * 3.4, Math.sin(a) * 3.4]); }
      tubes.push({ p: pts, r: pts.map(() => 1.05) });
    }
    return tubes;
  }
  // ---- tribal: drawn as a flat silhouette first, then given a rounded chrome bevel
  function thorn(px, py, ax, ay, len, w, curl) {
    const nx = -ay, ny = ax, L = [], R = [], spine = [];
    for (let i = 0; i <= 18; i++) { const u = i / 18, cx = px + ax * len * u + nx * curl * len * u * u, cy = py + ay * len * u + ny * curl * len * u * u;
      const dx = ax + nx * 2 * curl * u, dy = ay + ny * 2 * curl * u, l = Math.hypot(dx, dy), qx = -dy / l, qy = dx / l, ww = w * Math.pow(1 - u, 1.1) * (u < .08 ? .85 + u * 2 : 1) / 2;
      L.push([cx + qx * ww, cy + qy * ww]); R.push([cx - qx * ww, cy - qy * ww]); spine.push([cx, cy, qx, qy, ww]); }
    return { pts: [...L, ...R.reverse()], spine };
  }
  function tribalMask(g, T, seed, room) {
    // light and whimsical: a fine line round the edge that sprouts slender tendrils, each curling up into a little
    // spiral and ending in a dot, with the odd tiny leaf. Thin, tapering, airy, no heavy thorns.
    const r = rng(seed * 7919 + 13), shapes = [], dots = [];
    const tendril = (x, y, ax, ay, len, w0, turn) => {   // turn: + curls one way, - the other; the curl tightens toward the tip
      let a = Math.atan2(ay, ax), px = x, py = y; const L = [], R = [], n = 34, step = len / n;
      for (let i = 0; i <= n; i++) { const u = i / n, w = w0 * (1 - u * .88);
        const nx = -Math.sin(a), ny = Math.cos(a); L.push([px + nx * w / 2, py + ny * w / 2]); R.push([px - nx * w / 2, py - ny * w / 2]);
        a += turn * (0.02 + 0.32 * u * u * u) * (1 + (i > n * .7 ? .8 : 0)); px += Math.cos(a) * step * (1 - u * .45); py += Math.sin(a) * step * (1 - u * .45); }
      shapes.push(L.concat(R.reverse())); dots.push([px, py, Math.max(1.1, w0 * .55)]);
      return { L, R };
    };
    const leaf = (x, y, ang, len, w) => { const pts = []; for (let i = 0; i <= 16; i++) { const u = i / 16, t = Math.sin(u * Math.PI) * w; pts.push([x + Math.cos(ang) * len * u - Math.sin(ang) * t, y + Math.sin(ang) * len * u + Math.cos(ang) * t]); }
      for (let i = 16; i >= 0; i--) { const u = i / 16, t = Math.sin(u * Math.PI) * w * .25; pts.push([x + Math.cos(ang) * len * u - Math.sin(ang) * t, y + Math.sin(ang) * len * u + Math.cos(ang) * t]); } shapes.push(pts); };
    const reach = Math.min(room * 1.6, 28);
    const sprig = (s, k) => { const p = T.pt(s);
      for (const dir of [1, -1]) {
        // a long tendril running along the edge, then curling out and away
        const q = T.pt(s + dir * 3), ax = q.tx * dir * .8 + q.nx * .6, ay = q.ty * dir * .8 + q.ny * .6, l = Math.hypot(ax, ay);
        tendril(q.x, q.y, ax / l, ay / l, reach * 1.5 * k, 2.4 * k, dir * (r() < .5 ? .9 : 1.1) * (q.tx * q.ny - q.ty * q.nx > 0 ? 1 : -1) * -1);
        // a short one curling back the other way
        if (r() < .8) { const q2 = T.pt(s + dir * 10), bx = q2.nx * .9 + q2.tx * dir * .3, by = q2.ny * .9 + q2.ty * dir * .3, l2 = Math.hypot(bx, by); tendril(q2.x, q2.y, bx / l2, by / l2, reach * .7 * k, 1.7 * k, dir * 1.2); }
        if (r() < .7) { const q3 = T.pt(s + dir * 16); leaf(q3.x, q3.y, Math.atan2(q3.ny, q3.nx) + dir * .7, 7 * k, 2.2 * k); }
      }
      // one straight up the middle with a curl at its tip, and a dot either side
      tendril(p.x, p.y, p.nx, p.ny, reach * .9 * k, 2.2 * k, (r() < .5 ? 1 : -1) * 1.4);
      dots.push([p.x + p.tx * 7 + p.nx * 4, p.y + p.ty * 7 + p.ny * 4, 1.2 * k], [p.x - p.tx * 7 + p.nx * 4, p.y - p.ty * 7 + p.ny * 4, 1.2 * k]); };
    T.corners.forEach((s) => sprig(s, 1)); [T.mids[0], T.mids[2]].forEach((s) => sprig(s, .8));
    if (r() < .6) [T.mids[1], T.mids[3]].forEach((s) => sprig(s, .55));
    // the fine line round the edge, swelling just a touch near the sprigs
    const nodes = [...T.corners, T.mids[0], T.mids[2]], spine = [];
    for (let s = 0; s <= T.P; s += 1.5) { let d = 1e9; for (const n of nodes) d = Math.min(d, Math.abs(s - n), T.P - Math.abs(s - n)); spine.push([s, 1.4 + 1.4 * Math.exp(-d * d / 260)]); }
    g.fillStyle = '#fff';
    { const L = [], R = []; for (const [s, w] of spine) { const p = T.pt(s); L.push([p.x + p.nx * w / 2, p.y + p.ny * w / 2]); R.push([p.x - p.nx * w / 2, p.y - p.ny * w / 2]); }
      g.beginPath(); L.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.moveTo(...R[0]); R.forEach(([x, y]) => g.lineTo(x, y)); g.closePath(); g.fill('evenodd'); }
    for (const pts of shapes) { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); }
    for (const [x, y, rr] of dots) { g.beginPath(); g.arc(x, y, rr, 0, 7); g.fill(); }
  }
  // turn a flat silhouette into rounded chrome: height from the distance to the edge, then lit like the tubes
  function bevel(mask, k) {
    const w = mask.width, h = mask.height, src = mask.getContext('2d').getImageData(0, 0, w, h).data, N = w * h, dist = new Float32Array(N);
    const INF = 1e6; for (let i = 0; i < N; i++) dist[i] = src[i * 4 + 3] > 127 ? INF : 0;
    // two-pass chamfer distance to the outside
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (!dist[i]) continue; let d = dist[i]; if (x) d = Math.min(d, dist[i - 1] + 1); if (y) d = Math.min(d, dist[i - w] + 1); if (x && y) d = Math.min(d, dist[i - w - 1] + 1.414); if (y && x < w - 1) d = Math.min(d, dist[i - w + 1] + 1.414); dist[i] = d; }
    for (let y = h - 1; y >= 0; y--) for (let x = w - 1; x >= 0; x--) { const i = y * w + x; if (!dist[i]) continue; let d = dist[i]; if (x < w - 1) d = Math.min(d, dist[i + 1] + 1); if (y < h - 1) d = Math.min(d, dist[i + w] + 1); if (x < w - 1 && y < h - 1) d = Math.min(d, dist[i + w + 1] + 1.414); if (y < h - 1 && x) d = Math.min(d, dist[i + w - 1] + 1.414); dist[i] = d; }
    const B = 4.2 * k, H = new Float32Array(N); for (let i = 0; i < N; i++) { const t = Math.min(1, dist[i] / B); H[i] = Math.sqrt(1 - (1 - t) * (1 - t)) * B; }
    const img = new ImageData(w, h), D = img.data;
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x; const a = src[i * 4 + 3]; if (!a) continue;
      const gx = (H[i + 1] - H[i - 1]) / 2, gy = (H[i + w] - H[i - w]) / 2, n = norm([-gx, -gy, 1.1]); const c = silver(n[0], n[1], n[2]);
      D[i * 4] = c[0]; D[i * 4 + 1] = c[1]; D[i * 4 + 2] = c[2]; D[i * 4 + 3] = a; }
    return img;
  }
  // ---- the orb: a perfect silver sphere, nothing reflected, lit from up and to the right
  function orb(d) {
    const k = 2, s = d * k, img = new ImageData(s, s), D = img.data, R = s / 2 - 1;
    for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) { const ex = (x + .5 - s / 2) / R, ey = (y + .5 - s / 2) / R, r2 = ex * ex + ey * ey; if (r2 > 1.02) continue;
      const nz = Math.sqrt(Math.max(0, 1 - r2)), c = silver(ex, ey, nz), i = (y * s + x) * 4; D[i] = c[0]; D[i + 1] = c[1]; D[i + 2] = c[2]; D[i + 3] = 255 * Math.max(0, Math.min(1, (1.02 - r2) * 40)); }
    const c = document.createElement('canvas'); c.width = c.height = s; c.style.width = c.style.height = d + 'px'; c.getContext('2d').putImageData(img, 0, 0); return c;
  }
  function frame(el, kind, o = {}) {
    const m = o.margin || 18, r0 = el.getBoundingClientRect(), W = Math.round(r0.width) + 2 * m, H = Math.round(r0.height) + 2 * m, k = 2;
    const c = document.createElement('canvas'); c.className = 'chrome'; c.width = W * k; c.height = H * k; c.style.cssText = `position:absolute;left:${-m}px;top:${-m}px;width:${W}px;height:${H}px;pointer-events:none;z-index:2`;
    const g = c.getContext('2d'), inset = o.inset ?? m, T = track(inset, inset, W - 2 * inset, H - 2 * inset, o.radius || 12);
    if (kind === 'chain') compose(g, renderTubes(W, H, k, chainTubes(T)), W, H, k);
    else if (kind === 'barbed') compose(g, renderTubes(W, H, k, barbedTubes(T, o)), W, H, k, { x: -2.5, y: 3.5, blur: 2.5, a: .6 });
    else { const mk = document.createElement('canvas'); mk.width = W * k; mk.height = H * k; const mg = mk.getContext('2d'); mg.scale(k, k); tribalMask(mg, T, o.seed || 1, m - inset + 10); compose(g, bevel(mk, k), W, H, k, { x: -2.5, y: 3.5, blur: 3, a: .6 });
      if (o.glow) { c.style.filter = `drop-shadow(0 0 6px ${o.glow})`; } }
    if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
    el.appendChild(c); return c;
  }
  window.FRAMES = { frame, orb, track };
})();
