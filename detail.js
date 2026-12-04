// Hand-drawn, detailed versions of the outdoor pieces (loaded after trees.js, which shares its helpers as DT).
// Same idea as the trees: every piece is modelled with light and shade, real materials (cast iron, weathered steel,
// chrome, enamel paint) and the small details that make things read as real, then painted once into an image at the
// size it's shown and reused; only what moves (glows, glints, water) is drawn live. Sizes and anchor points are kept
// exactly as before, so Locin still plays on everything the same way.
(function () {
  if (typeof DT === 'undefined' || typeof FURNITURE === 'undefined') return;
  const { cached, put, scaleOf, rngOf } = DT;
  const box = (k, c, x0, y0, w, h, paint) => cached(k, scaleOf(c), x0, y0, w, h, paint);
  // a filled shape with a soft outline
  const shape = (g, path, fill, line = 'rgba(17,9,19,.92)', lw = 1) => { path(); g.fillStyle = fill; g.fill(); if (line) { path(); g.strokeStyle = line; g.lineWidth = lw; g.stroke(); } };
  const lin = (g, x0, y0, x1, y1, stops) => { const gr = g.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, c]) => gr.addColorStop(o, c)); return gr; };
  // a cylinder's shading across its width: dark rim, lit band, core shadow, reflected light
  const cyl = (g, x0, x1, base, light, dark) => lin(g, x0, 0, x1, 0, [[0, dark], [.18, base], [.34, light], [.46, base], [.78, dark], [.92, base], [1, dark]]);
  // speckles inside the current clip: rust, grime, pitting
  const speckle = (g, rnd, x0, y0, w, h, n, cols, rmin, rmax) => { for (let i = 0; i < n; i++) { g.fillStyle = cols[Math.floor(rnd() * cols.length)]; g.beginPath(); g.ellipse(x0 + rnd() * w, y0 + rnd() * h, rmin + rnd() * (rmax - rmin), (rmin + rnd() * (rmax - rmin)) * (.5 + rnd() * .5), rnd() * 3, 0, 7); g.fill(); } };
  const bolt = (g, x, y, r) => { g.fillStyle = lin(g, x - r, y - r, x + r, y + r, [[0, '#f6d77a'], [.5, '#b88a2a'], [1, '#5a3e10']]); g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.strokeStyle = 'rgba(40,20,0,.6)'; g.lineWidth = .3; g.stroke(); g.fillStyle = 'rgba(255,250,220,.8)'; g.beginPath(); g.arc(x - r * .35, y - r * .35, r * .3, 0, 7); g.fill(); };

  // ---------------------------------------------------------------- fire hydrant
  function paintHydrant(g) {
    const rnd = rngOf(5), R = { base: '#c8231c', light: '#ff6a55', dark: '#5a0a08' };
    // flange at the foot, with its ring of bolts
    shape(g, () => { g.beginPath(); g.roundRect(-15, -7, 30, 7, 1.6); }, cyl(g, -15, 15, R.base, R.light, R.dark));
    g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(-15, -2, 30, 2);
    for (const bx of [-11, -5.5, 0, 5.5, 11]) bolt(g, bx, -4, 1.1);
    // the barrel, slightly waisted
    const barrel = () => { g.beginPath(); g.moveTo(-10.5, -7); g.bezierCurveTo(-9.6, -16, -9.6, -26, -10.4, -34); g.lineTo(10.4, -34); g.bezierCurveTo(9.6, -26, 9.6, -16, 10.5, -7); g.closePath(); };
    shape(g, barrel, cyl(g, -10.5, 10.5, R.base, R.light, R.dark));
    g.save(); barrel(); g.clip();
    // chipped paint showing rust and the grey primer, and grime gathering low down
    speckle(g, rnd, -11, -34, 22, 27, 26, ['rgba(110,50,20,.55)', 'rgba(150,90,60,.4)', 'rgba(70,60,60,.35)'], .3, 1.3);
    g.fillStyle = lin(g, 0, -20, 0, -7, [[0, 'rgba(40,20,10,0)'], [1, 'rgba(40,20,10,.35)']]); g.fillRect(-11, -20, 22, 13);
    // drips of rust from the nozzles
    g.strokeStyle = 'rgba(110,40,15,.45)'; g.lineWidth = .7; for (const dx of [-8.6, 8.4]) { g.beginPath(); g.moveTo(dx, -18); g.quadraticCurveTo(dx + .3, -13, dx - .2, -9); g.stroke(); }
    // a raised casting seam and the maker's lettering
    g.strokeStyle = 'rgba(255,170,150,.35)'; g.lineWidth = .5; g.beginPath(); g.moveTo(.6, -33); g.lineTo(.6, -8); g.stroke();
    g.fillStyle = 'rgba(80,10,8,.6)'; g.font = '600 2.2px serif'; g.textAlign = 'center'; g.fillText('MUELLER', -3, -10.5);
    g.restore();
    // the bonnet ring and the dome
    shape(g, () => { g.beginPath(); g.roundRect(-13, -39, 26, 5.4, 1.6); }, cyl(g, -13, 13, R.base, R.light, R.dark));
    for (const bx of [-10, -3.4, 3.4, 10]) bolt(g, bx, -36.3, .9);
    shape(g, () => { g.beginPath(); g.moveTo(-9.5, -39); g.bezierCurveTo(-9.5, -48, -5, -51, 0, -51); g.bezierCurveTo(5, -51, 9.5, -48, 9.5, -39); g.closePath(); },
      (() => { const gr = g.createRadialGradient(-3, -47, .5, 0, -42, 12); gr.addColorStop(0, '#ff8a76'); gr.addColorStop(.35, R.base); gr.addColorStop(1, R.dark); return gr; })());
    // the five-sided operating nut on top
    shape(g, () => { g.beginPath(); g.moveTo(-3, -50.5); g.lineTo(-3.2, -55); g.lineTo(0, -56.6); g.lineTo(3.2, -55); g.lineTo(3, -50.5); g.closePath(); }, lin(g, -3, 0, 3, 0, [[0, '#7a1410'], [.4, '#d8382c'], [1, '#4a0806']]));
    // side nozzles with their caps and chains
    for (const s of [-1, 1]) {
      const x0 = s > 0 ? 9.6 : -16.4;
      shape(g, () => { g.beginPath(); g.roundRect(x0, -26, 6.8, 8.4, 1.2); }, lin(g, 0, -26, 0, -17.6, [[0, R.light], [.4, R.base], [1, R.dark]]));
      const cx = s > 0 ? 16.4 : -18.4;
      shape(g, () => { g.beginPath(); g.roundRect(cx, -25.4, 2.4, 7.2, .8); }, lin(g, 0, -25.4, 0, -18.2, [[0, '#ffe08a'], [.5, '#c49a30'], [1, '#6a4a10']]));
      g.strokeStyle = 'rgba(60,50,40,.8)'; g.lineWidth = .45; g.setLineDash([.8, .5]); g.beginPath(); g.moveTo(cx + 1.2, -18); g.quadraticCurveTo(s * 12, -12, s * 9.6, -14); g.stroke(); g.setLineDash([]);
    }
    // the big pumper nozzle on the front, with its cap
    shape(g, () => { g.beginPath(); g.arc(0, -20, 5.8, 0, 7); }, (() => { const gr = g.createRadialGradient(-1.6, -21.8, .4, 0, -20, 6.4); gr.addColorStop(0, '#ff7a64'); gr.addColorStop(.5, R.base); gr.addColorStop(1, R.dark); return gr; })());
    shape(g, () => { g.beginPath(); g.arc(0, -20, 3.8, 0, 7); }, (() => { const gr = g.createRadialGradient(-1, -21, .2, 0, -20, 4); gr.addColorStop(0, '#ffe7a0'); gr.addColorStop(.6, '#c8962c'); gr.addColorStop(1, '#6a4a10'); return gr; })());
    g.fillStyle = '#7a5410'; g.beginPath(); g.moveTo(0, -22.4); g.lineTo(2.1, -18.8); g.lineTo(-2.1, -18.8); g.closePath(); g.fill();
    // highlights where the enamel catches the light
    g.fillStyle = 'rgba(255,240,230,.55)'; g.beginPath(); g.ellipse(-5.6, -22, .9, 10, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(-4.2, -46, 1.6, 2.6, -.5, 0, 7); g.fill();
  }
  function drawHydrant3(c, x, y, t = 0, lit = false, f = null) {
    odShadow(c, x, y + 2, 26 * OS);
    c.save(); c.translate(x, y); c.scale(OS, OS);
    // the puddle he leaves (live: it grows and dries)
    if (f && f.puddle > 0) { const p = f.puddle, gr = c.createRadialGradient(-4, 0, 1, -4, 0, 16 + p * 30); gr.addColorStop(0, `rgba(255,220,80,${Math.min(.55, p * .55)})`); gr.addColorStop(.8, `rgba(240,190,40,${Math.min(.45, p * .45)})`); gr.addColorStop(1, 'rgba(240,190,40,0)');
      c.save(); c.scale(1, .2); c.fillStyle = gr; c.beginPath(); c.arc(-4, 0, 16 + p * 30, 0, 7); c.fill(); c.restore();
      c.fillStyle = `rgba(255,255,230,${Math.min(.5, p * .5)})`; c.beginPath(); c.ellipse(-12 - p * 8, -.4, 4 + p * 4, .6, 0, 0, 7); c.fill(); }
    put(c, box('hydrant', c, -22, -60, 44, 64, paintHydrant));
    c.restore();
  }

  // ---------------------------------------------------------------- gothic street light
  const IRON = { base: '#24232a', light: '#6a6878', dark: '#060608', hi: '#9a98aa' };
  function paintGothicIron(g) {
    const rnd = rngOf(9);
    // a heavy cast base on four claw feet, with a band of tracery
    shape(g, () => { g.beginPath(); g.moveTo(-21, 0); g.quadraticCurveTo(-17, -3, -13, -7); g.bezierCurveTo(-11, -14, -9, -20, -8, -27); g.lineTo(8, -27); g.bezierCurveTo(9, -20, 11, -14, 13, -7); g.quadraticCurveTo(17, -3, 21, 0); g.closePath(); }, cyl(g, -21, 21, IRON.base, IRON.light, IRON.dark));
    for (const s of [-1, 1]) { shape(g, () => { g.beginPath(); g.moveTo(s * 13, -6); g.bezierCurveTo(s * 18, -6, s * 22, -3, s * 22, 0); g.lineTo(s * 14, 0); g.closePath(); }, lin(g, 0, -6, 0, 0, [[0, IRON.light], [1, IRON.dark]]));
      for (const k of [0, 1, 2]) { g.fillStyle = IRON.dark; g.beginPath(); g.ellipse(s * (15.5 + k * 2.4), -.4, .9, 1.4, 0, 0, 7); g.fill(); } }
    g.strokeStyle = 'rgba(160,156,180,.45)'; g.lineWidth = .5;
    for (let i = 0; i < 5; i++) { const x = -8 + i * 4; g.beginPath(); g.moveTo(x - 1.6, -10); g.quadraticCurveTo(x, -17, x + 1.6, -10); g.stroke(); g.beginPath(); g.arc(x, -19.5, 1, 0, 7); g.stroke(); }
    shape(g, () => { g.beginPath(); g.roundRect(-10.5, -33, 21, 7, 1.4); }, cyl(g, -10.5, 10.5, IRON.base, IRON.light, IRON.dark));
    // the fluted post
    const post = () => { g.beginPath(); g.moveTo(-5.2, -33); g.lineTo(-3.4, -206); g.lineTo(3.4, -206); g.lineTo(5.2, -33); g.closePath(); };
    shape(g, post, cyl(g, -5.2, 5.2, IRON.base, IRON.light, IRON.dark));
    g.save(); post(); g.clip();
    for (const o of [-3, -1.5, 0, 1.5, 3]) { g.strokeStyle = 'rgba(0,0,0,.55)'; g.lineWidth = .45; g.beginPath(); g.moveTo(o, -34); g.lineTo(o * .66, -204); g.stroke(); g.strokeStyle = 'rgba(190,186,210,.22)'; g.beginPath(); g.moveTo(o + .5, -34); g.lineTo(o * .66 + .4, -204); g.stroke(); }
    speckle(g, rnd, -6, -206, 12, 172, 40, ['rgba(120,70,40,.35)', 'rgba(200,200,220,.12)'], .2, .7);
    g.restore();
    // collars
    for (const [yy, w] of [[-122, 7.4], [-176, 5.6]]) shape(g, () => { g.beginPath(); g.roundRect(-w, yy, w * 2, 5, 1.2); }, cyl(g, -w, w, IRON.base, IRON.light, IRON.dark));
    // spiked finial
    shape(g, () => { g.beginPath(); g.moveTo(-5, -206); g.bezierCurveTo(-4, -212, -1.4, -218, 0, -230); g.bezierCurveTo(1.4, -218, 4, -212, 5, -206); g.closePath(); }, cyl(g, -5, 5, IRON.base, IRON.light, IRON.dark));
    shape(g, () => { g.beginPath(); g.arc(0, -210, 3.2, 0, 7); }, (() => { const gr = g.createRadialGradient(-1, -211, .2, 0, -210, 3.4); gr.addColorStop(0, IRON.hi); gr.addColorStop(1, IRON.dark); return gr; })());
    // the scrolling arm and its curl, drawn as round iron rod
    const rod = (path, w) => { g.lineCap = 'round'; path(); g.strokeStyle = IRON.dark; g.lineWidth = w; g.stroke(); path(); g.strokeStyle = IRON.base; g.lineWidth = w * .7; g.stroke(); g.save(); g.translate(-.3, -.4); path(); g.strokeStyle = 'rgba(170,166,190,.55)'; g.lineWidth = w * .22; g.stroke(); g.restore(); };
    rod(() => { g.beginPath(); g.moveTo(2, -196); g.quadraticCurveTo(20, -213, 34, -208); }, 3.6);
    rod(() => { g.beginPath(); g.moveTo(4, -184); g.bezierCurveTo(13, -184, 19, -196, 12.5, -200.5); g.bezierCurveTo(6.5, -204, 4, -196.5, 9, -194.5); }, 1.8);
    rod(() => { g.beginPath(); g.moveTo(34, -208); g.lineTo(34, -201); }, 1.6);
    for (const [lx, ly] of [[12, -205], [24, -210]]) { g.fillStyle = IRON.dark; g.beginPath(); g.moveTo(lx - 1, ly); g.lineTo(lx, ly - 4.5); g.lineTo(lx + 1, ly); g.fill(); }
  }
  // the lantern: a pointed-arch cage of iron round four panes of seeded glass
  function paintLantern(g, lit) {
    g.save(); g.translate(34, -196);
    shape(g, () => { g.beginPath(); g.moveTo(-11, -4); g.quadraticCurveTo(-4, -8, 0, -16); g.quadraticCurveTo(4, -8, 11, -4); g.closePath(); }, cyl(g, -11, 11, IRON.base, IRON.light, IRON.dark));
    const pane = () => { g.beginPath(); g.moveTo(-8, -4); g.lineTo(-8, 16); g.lineTo(-4, 22); g.lineTo(4, 22); g.lineTo(8, 16); g.lineTo(8, -4); g.closePath(); };
    pane();
    if (lit) { const gr = g.createRadialGradient(0, 6, 1, 0, 8, 16); gr.addColorStop(0, '#fffbe6'); gr.addColorStop(.35, '#ffd98a'); gr.addColorStop(1, '#e07a22'); g.fillStyle = gr; } else g.fillStyle = lin(g, -8, -4, 8, 22, [[0, 'rgba(150,170,190,.9)'], [.4, 'rgba(70,80,100,.92)'], [1, 'rgba(40,46,60,.95)']]);
    g.fill();
    g.save(); pane(); g.clip();
    if (!lit) { g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.moveTo(-7, -3); g.lineTo(-3, -3); g.lineTo(-7, 12); g.closePath(); g.fill(); }
    // the bulb inside, and the little bubbles in old glass
    g.fillStyle = lit ? 'rgba(255,255,255,.9)' : 'rgba(220,220,200,.5)'; g.beginPath(); g.ellipse(0, 7, 2.4, 3.4, 0, 0, 7); g.fill();
    const rnd = rngOf(lit ? 3 : 4); for (let i = 0; i < 14; i++) { g.fillStyle = lit ? 'rgba(255,255,240,.45)' : 'rgba(255,255,255,.25)'; g.beginPath(); g.arc(-7 + rnd() * 14, -3 + rnd() * 24, .25 + rnd() * .35, 0, 7); g.fill(); }
    g.restore();
    g.strokeStyle = IRON.dark; g.lineWidth = 1.5; pane(); g.stroke();
    g.lineWidth = 1.2; g.beginPath(); g.moveTo(0, -4); g.lineTo(0, 22); g.moveTo(-8, 8); g.quadraticCurveTo(-4, 1.6, 0, .6); g.quadraticCurveTo(4, 1.6, 8, 8); g.stroke();
    g.strokeStyle = 'rgba(160,156,180,.5)'; g.lineWidth = .4; g.beginPath(); g.moveTo(-7.6, -3.6); g.lineTo(-7.6, 15.6); g.stroke();
    g.fillStyle = IRON.dark; g.beginPath(); g.moveTo(-1.2, 22); g.lineTo(0, 29); g.lineTo(1.2, 22); g.fill();
    g.restore();
  }
  function drawGothicLight3(c, x, y, t = 0, lit = false) {
    odShadow(c, x, y + 2, 40 * OS);
    c.save(); c.translate(x, y); c.scale(OS, OS);
    const lx = 34, ly = -196;
    if (lit) {   // the pool of light, the cone, the halo, haze and moths stay live
      const fl = .92 + .08 * Math.sin(t * 7) * Math.sin(t * 2.3);
      const pool = c.createRadialGradient(lx, -2, 4, lx, -2, 90); pool.addColorStop(0, `rgba(255,190,110,${.42 * fl})`); pool.addColorStop(1, 'rgba(255,190,110,0)'); c.fillStyle = pool; c.beginPath(); c.ellipse(lx, -2, 90, 14, 0, 0, 7); c.fill();
      const cone = c.createLinearGradient(0, ly, 0, 0); cone.addColorStop(0, `rgba(255,200,120,${.3 * fl})`); cone.addColorStop(1, 'rgba(255,200,120,.02)'); c.fillStyle = cone; c.beginPath(); c.moveTo(lx - 8, ly + 18); c.lineTo(lx - 74, 0); c.lineTo(lx + 74, 0); c.lineTo(lx + 8, ly + 18); c.closePath(); c.fill();
      const halo = c.createRadialGradient(lx, ly + 8, 2, lx, ly + 8, 70); halo.addColorStop(0, `rgba(255,214,150,${.55 * fl})`); halo.addColorStop(1, 'rgba(255,214,150,0)'); c.fillStyle = halo; c.beginPath(); c.arc(lx, ly + 8, 70, 0, 7); c.fill();
      for (let i = 0; i < 7; i++) { const hx = lx - 50 + ((i * 37 + t * (6 + i)) % 100), hy = -40 - (i * 23) % 120; c.fillStyle = 'rgba(255,230,200,.05)'; c.beginPath(); c.ellipse(hx, hy, 26, 8, 0, 0, 7); c.fill(); }
    }
    put(c, box('gothicIron', c, -26, -236, 70, 240, paintGothicIron));
    put(c, box(lit ? 'lanternOn' : 'lanternOff', c, 20, -216, 28, 50, (g) => paintLantern(g, lit)));
    if (lit) for (let i = 0; i < 3; i++) { const a = t * (2.4 + i * .7) + i * 2, mx = lx + Math.cos(a) * (14 + i * 5), my = ly + 8 + Math.sin(a * 1.3) * (10 + i * 3); c.fillStyle = 'rgba(255,245,220,.85)'; c.beginPath(); c.ellipse(mx, my, 1.6, .9, a, 0, 7); c.fill(); }
    c.restore();
  }

  // ---------------------------------------------------------------- corten arcs
  function paintCorten(g) {
    const rnd = rngOf(13);
    const wall = (cx, amp, ph, H, len, tone, seed) => {
      const N = 60, P = []; for (let i = 0; i <= N; i++) { const u = i / N, px = cx - len / 2 + len * u, pz = Math.sin(u * Math.PI * 1.3 + ph) * amp; P.push({ x: px, z: pz, lean: Math.sin(u * Math.PI + ph) * 12 }); }
      const quads = []; for (let i = 0; i < N; i++) { const a = P[i], b = P[i + 1]; quads.push({ a, b, z: (a.z + b.z) / 2, facing: b.z - a.z }); }
      quads.sort((p, q) => p.z - q.z);
      const outline = () => { g.beginPath(); P.forEach((q, i) => (i ? g.lineTo(q.x, -q.z * .32) : g.moveTo(q.x, -q.z * .32))); for (let i = N; i >= 0; i--) g.lineTo(P[i].x + P[i].lean, -P[i].z * .32 - H); g.closePath(); };
      quads.forEach(({ a, b, facing }) => { const by0 = -a.z * .32, by1 = -b.z * .32, k = Math.max(-1, Math.min(1, facing / 3)), L = tone + k * 24;
        g.beginPath(); g.moveTo(a.x, by0); g.lineTo(b.x, by1); g.lineTo(b.x + b.lean, by1 - H); g.lineTo(a.x + a.lean, by0 - H); g.closePath();
        g.fillStyle = lin(g, 0, by0 - H, 0, by0, [[0, `hsl(21,58%,${L * .6}%)`], [.5, `hsl(19,62%,${L * .48}%)`], [1, `hsl(15,55%,${L * .3}%)`]]); g.fill(); g.strokeStyle = g.fillStyle; g.lineWidth = .5; g.stroke(); });
      g.save(); outline(); g.clip();
      const r2 = rngOf(seed), x0 = cx - len / 2 - 20, w = len + 40;
      // the patina: blotches of brighter orange rust and dark purple-brown oxide, and fine pitting all over
      speckle(g, r2, x0, -H - 30, w, H + 40, 180, ['rgba(205,105,45,.22)', 'rgba(150,60,25,.25)', 'rgba(70,28,22,.28)', 'rgba(230,150,90,.14)'], 1.5, 7);
      speckle(g, r2, x0, -H - 30, w, H + 40, 900, ['rgba(40,14,6,.35)', 'rgba(240,160,100,.22)'], .15, .5);
      // rain streaks running down from the top edge
      for (let i = 0; i < 70; i++) { const q = P[Math.floor(r2() * N)], top = -q.z * .32 - H + q.lean * 0, len2 = 10 + r2() * H * .7, x = q.x + q.lean * .9 + (r2() - .5) * 3;
        g.strokeStyle = r2() < .5 ? 'rgba(60,20,8,.22)' : 'rgba(220,130,70,.16)'; g.lineWidth = .4 + r2() * 1.2; g.beginPath(); g.moveTo(x, top + 2); g.quadraticCurveTo(x + (r2() - .5) * 2, top + len2 * .5, x - q.lean * len2 / H, top + len2); g.stroke(); }
      // damp and dark where it meets the ground
      g.fillStyle = lin(g, 0, -H * .35, 0, 4, [[0, 'rgba(30,10,4,0)'], [.75, 'rgba(30,10,4,.22)'], [1, 'rgba(20,6,2,.45)']]); g.fillRect(x0, -H * .35 - 20, w, H * .35 + 30);
      g.restore();
      // the plate's thickness along the top edge, catching the light, and the cut ends
      g.strokeStyle = 'rgba(250,180,130,.75)'; g.lineWidth = 1.5; g.beginPath(); P.forEach((q, i) => (i ? g.lineTo(q.x + q.lean, -q.z * .32 - H) : g.moveTo(q.x + q.lean, -q.z * .32 - H))); g.stroke();
      g.strokeStyle = 'rgba(70,24,8,.8)'; g.lineWidth = .6; g.beginPath(); P.forEach((q, i) => (i ? g.lineTo(q.x + q.lean, -q.z * .32 - H + 1.1) : g.moveTo(q.x + q.lean, -q.z * .32 - H + 1.1))); g.stroke();
      for (const q of [P[0], P[N]]) { g.strokeStyle = 'rgba(50,16,6,.9)'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(q.x, -q.z * .32); g.lineTo(q.x + q.lean, -q.z * .32 - H); g.stroke(); g.strokeStyle = 'rgba(240,150,90,.5)'; g.lineWidth = .6; g.beginPath(); g.moveTo(q.x - .6, -q.z * .32); g.lineTo(q.x + q.lean - .6, -q.z * .32 - H); g.stroke(); }
    };
    wall(-10, 34, 0, 150, 230, 78, 101); wall(20, 30, 2.2, 132, 220, 92, 202);
  }
  function drawCorten3(c, x, y, t = 0) {
    odShadow(c, x, y + 2, 150 * OS);
    c.save(); c.translate(x, y); c.scale(OS, OS); put(c, box('corten', c, -150, -175, 300, 196, paintCorten)); c.restore();
  }

  // ---------------------------------------------------------------- chrome loop
  const loopP = (u) => { const a = u * Math.PI * 2; return [Math.sin(a) * 56 + Math.sin(2 * a) * 26, -70 - Math.cos(a) * 46 - Math.cos(2 * a) * 34]; };
  function paintChrome(g) {
    // a brushed-steel plinth
    shape(g, () => { g.beginPath(); g.roundRect(-34, -14, 68, 14, 1.6); }, lin(g, -34, 0, 34, 0, [[0, '#2c2c34'], [.3, '#8a8a96'], [.5, '#5a5a64'], [.8, '#9a9aa6'], [1, '#2a2a30']]));
    g.save(); g.beginPath(); g.roundRect(-34, -14, 68, 14, 1.6); g.clip(); for (let i = 0; i < 60; i++) { g.strokeStyle = `rgba(255,255,255,${.04 + (i % 3) * .03})`; g.lineWidth = .3; g.beginPath(); g.moveTo(-34, -13.5 + i * .23); g.lineTo(34, -13.5 + i * .23); g.stroke(); } g.restore();
    g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(-33, -14, 66, .7);
    // the tube, swept as hundreds of discs back to front; each disc reflects the world as polished steel does:
    // bright sky above, a dark band where the horizon is, warm ground below, and a thin rim of light
    const N = 420, pts = []; for (let i = 0; i < N; i++) { const u = i / N, [px, py] = loopP(u), [ax, ay] = loopP(u - .002), [bx, by] = loopP(u + .002), l = Math.hypot(bx - ax, by - ay) || 1; let nx = (by - ay) / l, ny = -(bx - ax) / l; if (ny > 0) { nx = -nx; ny = -ny; } pts.push({ px, py, nx, ny, z: Math.sin(u * Math.PI * 4 + .4) }); }
    // back strands first, then the front ones, each in order along the tube so neighbouring discs blend seamlessly
    const r = 15;
    for (const front of [false, true]) for (const { px, py, nx, ny, z } of pts) { if ((z >= 0) !== front) continue;
      const gr = g.createLinearGradient(px + nx * r, py + ny * r, px - nx * r, py - ny * r); gr.addColorStop(0, '#ffffff'); gr.addColorStop(.12, '#dbe8f6'); gr.addColorStop(.36, '#8fa8c4'); gr.addColorStop(.47, '#151a26'); gr.addColorStop(.53, '#3c3328'); gr.addColorStop(.66, '#c8ad88'); gr.addColorStop(.86, '#5c5a60'); gr.addColorStop(1, '#1a1a20');
      g.fillStyle = gr; g.beginPath(); g.arc(px, py, r, 0, 7); g.fill();
      const hx = px + nx * r * .55 - .3 * r * .4, hy = py + ny * r * .55, hl = g.createRadialGradient(hx, hy, 0, hx, hy, r * .36); hl.addColorStop(0, 'rgba(255,255,255,.85)'); hl.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = hl; g.beginPath(); g.arc(hx, hy, r * .36, 0, 7); g.fill(); }
  }
  function drawChromeLoop3(c, x, y, t = 0) {
    odShadow(c, x, y + 2, 100 * OS);
    c.save(); c.translate(x, y); c.scale(OS, OS); put(c, box('chrome', c, -100, -175, 200, 180, paintChrome));
    // glints sliding round it as the light moves
    for (let i = 0; i < 4; i++) { const u = (i / 4 + t * .02) % 1, [px, py] = loopP(u), gr = c.createRadialGradient(px - 5, py - 8, 0, px - 5, py - 8, 6); gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.beginPath(); c.arc(px - 5, py - 8, 6, 0, 7); c.fill(); }
    c.restore();
  }

  // ---------------------------------------------------------------- red stabile
  function paintStabile(g) {
    const rnd = rngOf(17);
    // each plate is cut steel: a painted face with a soft sheen, and its edge thickness showing as a darker strip
    const plate = (draw, x0, x1, th = 2.4) => {
      g.save(); g.translate(th * .6, th * .5); draw(); g.closePath(); g.fillStyle = '#5a0804'; g.fill(); g.restore();   // the edge behind
      draw(); g.closePath(); g.fillStyle = lin(g, x0, 0, x1, 0, [[0, '#ff5a3e'], [.35, '#e8241a'], [.7, '#c01208'], [1, '#860602']]); g.fill();
      g.save(); draw(); g.closePath(); g.clip();
      g.fillStyle = lin(g, 0, -240, 0, 0, [[0, 'rgba(255,255,255,.18)'], [.5, 'rgba(255,255,255,0)'], [1, 'rgba(0,0,0,.22)']]); g.fillRect(-130, -250, 260, 255);
      speckle(g, rnd, x0 - 10, -240, x1 - x0 + 20, 245, 60, ['rgba(255,255,255,.08)', 'rgba(60,0,0,.12)'], .3, 1.6);
      g.restore();
      draw(); g.closePath(); g.strokeStyle = 'rgba(60,4,2,.6)'; g.lineWidth = .7; g.stroke();
    };
    plate(() => { g.beginPath(); g.moveTo(-110, 0); g.quadraticCurveTo(-70, -60, -30, -150); g.lineTo(-14, -142); g.quadraticCurveTo(-60, -70, -84, 0); }, -110, -14);
    plate(() => { g.beginPath(); g.moveTo(100, 0); g.quadraticCurveTo(60, -50, 10, -150); g.lineTo(-4, -140); g.quadraticCurveTo(40, -70, 70, 0); }, -4, 100);
    plate(() => { g.beginPath(); g.moveTo(-8, 0); g.quadraticCurveTo(-4, -60, -20, -120); g.lineTo(-8, -124); g.quadraticCurveTo(10, -60, 10, 0); }, -20, 10);
    plate(() => { g.beginPath(); g.moveTo(-60, -168); g.quadraticCurveTo(-10, -126, 40, -150); g.quadraticCurveTo(90, -176, 110, -236); g.quadraticCurveTo(80, -200, 40, -186); g.quadraticCurveTo(-10, -170, -60, -168); }, -60, 110);
    plate(() => { g.beginPath(); g.moveTo(-34, -150); g.lineTo(-2, -144); g.lineTo(2, -164); g.lineTo(-30, -170); }, -34, 2, 1.6);
    // the gusset bolts, each with a washer and a highlight
    for (const [bx, by] of [[-22, -150], [-10, -156], [-18, -164], [-6, -148], [-26, -158], [-14, -146]]) { g.fillStyle = '#7a0a04'; g.beginPath(); g.arc(bx, by, 2.2, 0, 7); g.fill(); g.fillStyle = lin(g, bx - 1.4, by - 1.4, bx + 1.4, by + 1.4, [[0, '#ff8a70'], [1, '#4a0402']]); g.beginPath(); g.arc(bx, by, 1.4, 0, 7); g.fill(); }
    // long sheens along the curves
    g.strokeStyle = 'rgba(255,230,220,.35)'; g.lineWidth = 2.4; g.lineCap = 'round'; g.beginPath(); g.moveTo(-100, -6); g.quadraticCurveTo(-64, -64, -31, -140); g.moveTo(-50, -167); g.quadraticCurveTo(-10, -131, 36, -153); g.moveTo(88, -6); g.quadraticCurveTo(54, -56, 12, -142); g.stroke();
    // a little rust bleeding from the feet
    for (const fx of [-97, 85, 1]) { g.fillStyle = 'rgba(90,40,20,.4)'; g.beginPath(); g.ellipse(fx, -3, 10, 3, 0, 0, 7); g.fill(); }
  }
  function drawStabile3(c, x, y, t = 0) {
    odShadow(c, x, y + 2, 110 * OS);
    c.save(); c.translate(x, y); c.scale(OS, OS); put(c, box('stabile', c, -120, -245, 240, 250, paintStabile)); c.restore();
  }

  // swap them in
  const set = (k, fn) => { if (FURNITURE[k]) FURNITURE[k].draw = fn; };
  set('hydrant', drawHydrant3); set('lamppost', drawGothicLight3); set('corten', drawCorten3); set('chromeloop', drawChromeLoop3); set('stabile', drawStabile3);
  window.DD = { box, shape, lin, cyl, speckle, bolt };
})();
