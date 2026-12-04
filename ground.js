// Grounding: outdoor pieces sit IN the desktop, not on top of it. Trees send their trunks on down past the floor
// line, flaring into roots that run off the bottom of the screen and fade into it; everything standing on the floor
// gets a tight dark contact shadow where it meets the ground. The trunk's width and colour are measured off the
// piece's own drawing (once, then cached), so the roots always match the bark above them.
(function () {
  const TREES = { willow: 1, magnolia: 1, cherry: 1, tree: 1, pine: 1 };
  const FOOT = { lamppost: [26, 4], hydrant: [30, 4], slide: [0, 0], swings: [0, 0], trampoline: [150, 5], prail: [300, 4], corten: [180, 6], stabile: [160, 5], chromeloop: [140, 6], lake: [0, 0], pool: [0, 0], house: [0, 0], wardrobe: [0, 0] };
  const meas = {};
  function measure(kind) {
    if (kind in meas) return meas[kind];
    let out = null;
    try {
      const D = FURNITURE[kind], W = Math.ceil(D.w) + 80, H = Math.ceil(D.h) + 80, c = document.createElement('canvas'); c.width = W; c.height = H;
      const g = c.getContext('2d'); D.draw(g, W / 2, H - 20, 0, false, { id: '_m', kind });
      const row = (dy) => { const y = H - 20 - dy, d = g.getImageData(0, y, W, 1).data, runs = []; let s = -1;
        for (let x = 0; x <= W; x++) { const on = x < W && d[x * 4 + 3] > 200; if (on && s < 0) s = x; if (!on && s >= 0) { runs.push([s, x - 1]); s = -1; } }
        const cx = W / 2 + (D.cx || 0); runs.sort((a, b) => Math.abs((a[0] + a[1]) / 2 - cx) - Math.abs((b[0] + b[1]) / 2 - cx)); return runs[0] ? { r: runs[0], d } : null; };
      const a = row(12), b = row(30);
      if (a) { const [l, r] = a.r; let R = 0, G = 0, B = 0, n = 0; for (let x = l + 2; x <= r - 2; x++) { R += a.d[x * 4]; G += a.d[x * 4 + 1]; B += a.d[x * 4 + 2]; n++; }
        const col = n ? [R / n, G / n, B / n].map(Math.round) : [90, 64, 48];
        out = { l: l - W / 2, r: r - W / 2, col, src: c, sx: l, sw: r - l + 1, sy: H - 20 - 12, up: b ? [b.r[0] - W / 2, b.r[1] - W / 2] : [l - W / 2, r - W / 2] }; }
    } catch (e) {}
    return (meas[kind] = out);
  }
  const rgb = (c, k = 0) => `rgb(${c.map((v) => Math.max(0, Math.min(255, Math.round(k >= 0 ? v + (255 - v) * k : v * (1 + k))))).join(',')})`;
  const roots = {};
  // the roots, drawn once into their own little canvas and faded toward the bottom
  function rootImage(kind, sc, depth) {
    const key = kind + ':' + sc.toFixed(2) + ':' + Math.round(depth); if (roots[key] !== undefined) return roots[key];
    const m = measure(kind); if (!m || m.r - m.l < 4) return (roots[key] = null);
    const tw = (m.r - m.l) * sc, mid = (m.l + m.r) / 2, W = Math.ceil(tw * 4 + 60), H = Math.ceil(depth + 4), c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d'), ox = W / 2, col = m.col, half = tw / 2;
    // a fixed little random so each kind's roots are always the same shape
    let s = kind.length * 977; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    const body = () => { g.beginPath(); g.moveTo(ox - half, 0);
      g.bezierCurveTo(ox - half, H * .3, ox - half * 1.25, H * .5, ox - half * 1.5, H + 2);
      g.lineTo(ox + half * 1.5, H + 2); g.bezierCurveTo(ox + half * 1.25, H * .5, ox + half, H * .3, ox + half, 0); g.closePath(); };
    const grad = g.createLinearGradient(ox - half * 2, 0, ox + half * 2, 0); grad.addColorStop(0, rgb(col, -.45)); grad.addColorStop(.45, rgb(col, .06)); grad.addColorStop(1, rgb(col, -.55));
    // the trunk itself carries on down: its own bark, one real row of it stretched and widening as it goes
    for (let y = 0; y < H; y++) { const k = 1 + .5 * Math.pow(y / H, 1.4); g.drawImage(m.src, m.sx, m.sy, m.sw, 1, ox - half * k, y, tw * k, 1); }
    g.save(); body(); g.globalCompositeOperation = 'source-atop'; g.fillStyle = grad; g.globalAlpha = .22; g.fillRect(0, 0, W, H); g.restore();
    // the roots flaring out either side and diving down off the screen
    g.globalCompositeOperation = 'destination-over'; const n = 3 + Math.round(rnd());
    for (let i = 0; i < n; i++) { const side = i % 2 ? 1 : -1, sp = half * (.5 + rnd() * .8), w0 = half * (.25 + rnd() * .2), y0 = H * (.04 + rnd() * .2);
      g.beginPath(); g.moveTo(ox + side * half * .6, y0 - w0 * .6);
      g.quadraticCurveTo(ox + side * (half + sp * .5), y0, ox + side * (half + sp), H + 2);
      g.lineTo(ox + side * (half + sp - w0 * 1.2), H + 2);
      g.quadraticCurveTo(ox + side * (half + sp * .3), y0 + w0 * 1.6, ox + side * half * .5, y0 + w0);
      g.closePath(); g.fillStyle = rgb(col, side < 0 ? -.3 : -.45); g.fill();
      g.strokeStyle = 'rgba(28,18,36,.75)'; g.lineWidth = 1.4; g.stroke(); }
    g.globalCompositeOperation = 'source-over'; g.beginPath(); g.moveTo(ox - half, 0); g.bezierCurveTo(ox - half, H * .3, ox - half * 1.25, H * .5, ox - half * 1.5, H + 2); g.moveTo(ox + half, 0); g.bezierCurveTo(ox + half, H * .3, ox + half * 1.25, H * .5, ox + half * 1.5, H + 2); g.strokeStyle = 'rgba(28,18,36,.85)'; g.lineWidth = 1.6; g.stroke();
    // bark: a few long grooves following the flare
    g.save(); body(); g.clip(); g.strokeStyle = rgb(col, -.6); g.globalAlpha = .55; g.lineWidth = 1;
    for (let i = 0; i < 6; i++) { const u = (i + .5) / 6 - .5; g.beginPath(); g.moveTo(ox + u * half * 1.7, 0); g.quadraticCurveTo(ox + u * half * 2.2, H * .5, ox + u * half * 3.6, H); g.stroke(); }
    g.restore();
    // a cap of earth right at the floor line, so the trunk passes through the ground rather than sitting on it
    // fade it into the screen
    g.globalCompositeOperation = 'destination-in'; const f = g.createLinearGradient(0, 0, 0, H); f.addColorStop(0, '#000'); f.addColorStop(.35, '#000'); f.addColorStop(.75, 'rgba(0,0,0,.6)'); f.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = f; g.fillRect(0, 0, W, H);
    return (roots[key] = { c, ox, mid });
  }
  // how far below the piece the grounding reaches (so the dirty rect covers it)
  function reach(f, p, world) { if (!TREES[f.kind]) return FOOT[f.kind] ? 8 : 0; return Math.max(0, Math.min(90, world.h - p.y)); }
  // drawn BEFORE the piece itself: roots behind, the piece's own trunk base sits over them
  function under(ctx, f, p, world) {
    if (f.base !== 'floor' || Math.abs(p.y - world.floorY) > 4) return;
    const sc = f.scale || 1, fl = f.flip === -1 ? -1 : 1;
    if (TREES[f.kind]) { const depth = reach(f, p, world); if (depth < 6) return; const R = rootImage(f.kind, sc * (typeof OS !== 'undefined' ? 1 : 1), depth); if (!R) return;
      ctx.drawImage(R.c, p.x + R.mid * fl * sc - R.ox, p.y - 1); return; }
    const ft = FOOT[f.kind]; if (!ft || !ft[0]) return;
    const w = ft[0] * sc * (typeof OS !== 'undefined' ? OS : 1) / 2, h = ft[1] * sc;
    const gr = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, w); gr.addColorStop(0, 'rgba(12,6,18,.45)'); gr.addColorStop(.7, 'rgba(12,6,18,.22)'); gr.addColorStop(1, 'rgba(12,6,18,0)');
    ctx.save(); ctx.translate(p.x, p.y); ctx.scale(1, h / w); ctx.translate(-p.x, -p.y); ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(p.x, p.y, w, 0, 7); ctx.fill(); ctx.restore();
  }
  window.GROUND = { under, reach, measure, rootImage };
})();
