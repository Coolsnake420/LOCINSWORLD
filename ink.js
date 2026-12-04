// Hand-inked pieces in a gritty late-80s anime style: a brush-weight ink line (heavier on the shadow side), flat
// cel tones with hard-edged shadows, ruled hatching in the deep shade, sharp white speculars, and the small
// mechanical clutter (rivets, cables, stencilled codes, hazard stripes, scratches, grime) that makes it feel built
// and used. The toolkit (INK) works in each piece's own units; the pieces below replace earlier drawings and keep
// their sizes, anchor points and behaviour (smoke spots, lamp glows) exactly.
(function () {
  const K = '#110913';
  const hsh = (i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const rngOf = (seed) => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const INK = window.INK = {
    K, rngOf,
    // the ink line: a firm stroke, doubled a touch towards the lower right so it swells on the shadow side
    line(g, path, w = 1, col = K) { w *= .7; g.save(); g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = col; g.lineWidth = w; path(); g.stroke(); g.translate(w * .3, w * .4); g.globalAlpha = .85; path(); g.stroke(); g.restore(); },
    fill(g, path, col) { path(); g.fillStyle = col; g.fill(); },
    // inside a clip of `path`, run fn
    inside(g, path, fn) { g.save(); path(); g.clip(); fn(); g.restore(); },
    // flat bands across a vertical cylinder from x0 to x1: [from, to, colour] in 0..1 of its width
    bands(g, x0, x1, y0, y1, list) { for (const [a, b, c] of list) { g.fillStyle = c; g.fillRect(x0 + (x1 - x0) * a, y0, (x1 - x0) * (b - a), y1 - y0); } },
    // the standard cel cylinder: lit strip, base, hard shadow, deep core, reflected rim
    cyl(g, x0, x1, y0, y1, P) { INK.bands(g, x0, x1, y0, y1, [[0, 1, P.base], [.06, .16, P.lite], [.16, .24, P.hi || P.lite], [.58, 1, P.shad], [.74, .9, P.deep], [.9, .96, P.rim || P.shad]]); },
    // hand-ruled hatching inside the current clip: tapered strokes at an angle, spaced `gap`, a little uneven
    hatch(g, x0, y0, x1, y1, gap, ang = .9, w = .45, col = K, seed = 1) {
      g.save(); g.beginPath(); g.rect(Math.min(x0, x1), Math.min(y0, y1), Math.abs(x1 - x0), Math.abs(y1 - y0)); g.clip(); g.fillStyle = col; const dx = Math.cos(ang), dy = Math.sin(ang), L = Math.hypot(x1 - x0, y1 - y0) * 1.2, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
      for (let k = -L; k < L; k += gap) { const j = (hsh(seed + k) - .5) * gap * .35, px = cx - dy * (k + j), py = cy + dx * (k + j), l = L * (.5 + hsh(seed * 3 + k) * .5), ww = w * (.7 + hsh(k + seed * 7) * .6);
        g.beginPath(); g.moveTo(px - dx * l, py - dy * l); g.lineTo(px + dx * l * .1 - dy * ww, py + dy * l * .1 + dx * ww); g.lineTo(px + dx * l, py + dy * l); g.lineTo(px + dx * l * .1 + dy * ww, py + dy * l * .1 - dx * ww); g.closePath(); g.fill(); }
      g.restore(); },
    // a sharp specular: a hard white shape
    spec(g, pts, a = 1, col = '#ffffff') { g.save(); g.globalAlpha = a; g.fillStyle = col; g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.closePath(); g.fill(); g.restore(); },
    rivet(g, x, y, r, col = '#9aa0a8') { g.fillStyle = K; g.beginPath(); g.arc(x + r * .25, y + r * .3, r * 1.15, 0, 7); g.fill(); g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x - r * .35, y - r * .35, r * .32, 0, 7); g.fill(); },
    // stencilled code text
    code(g, x, y, txt, size, col = K, a = .85) { g.save(); g.globalAlpha = a; g.fillStyle = col; g.font = `800 ${size}px "Helvetica Neue", Arial, sans-serif`; g.textBaseline = 'middle'; g.fillText(txt, x, y); g.restore(); },
    // hazard stripes in a rectangle
    hazard(g, x, y, w, h, c1 = '#f2c200', c2 = K) { g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.fillStyle = c1; g.fillRect(x, y, w, h); g.fillStyle = c2; for (let k = -h; k < w + h; k += h * 1.4) { g.beginPath(); g.moveTo(x + k, y + h); g.lineTo(x + k + h * .7, y + h); g.lineTo(x + k + h * 1.4, y); g.lineTo(x + k + h * .7, y); g.closePath(); g.fill(); } g.restore(); },
    // scratches and chips, inside the current clip
    wear(g, x0, y0, w, h, n, seed = 1, lite = 'rgba(255,255,255,.55)') { for (let i = 0; i < n; i++) { const x = x0 + hsh(seed + i) * w, y = y0 + hsh(seed * 2 + i * 3) * h, l = 1 + hsh(i + seed * 5) * 3, a = (hsh(i * 7 + seed) - .5) * 1.2;
        g.strokeStyle = i % 3 ? lite : 'rgba(10,5,12,.55)'; g.lineWidth = .3 + hsh(i) * .3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); } },
    grime(g, x0, y0, w, h, n, seed = 1, col = 'rgba(30,18,10,.28)') { for (let i = 0; i < n; i++) { g.fillStyle = col; g.beginPath(); g.ellipse(x0 + hsh(seed + i) * w, y0 + hsh(seed + i * 5) * h, .12 + hsh(i * 3) * .45, .08 + hsh(i * 9) * .28, hsh(i) * 3, 0, 7); g.fill(); } },
    // a cable: an inked tube with a hard highlight
    cable(g, pts, w, col, hi = 'rgba(255,255,255,.7)') { const path = () => { g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); }; g.save(); g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = K; g.lineWidth = w + 1.2; path(); g.stroke(); g.strokeStyle = col; g.lineWidth = w; path(); g.stroke(); g.translate(-w * .2, -w * .25); g.strokeStyle = hi; g.lineWidth = w * .22; path(); g.stroke(); g.restore(); },
    // a hard cast shadow on the floor (cel shadows have edges)
    floor(g, x, y, rx, ry, a = .45) { g.save(); g.fillStyle = `rgba(14,6,22,${a})`; g.beginPath(); g.ellipse(x + rx * .15, y, rx, ry, 0, 0, 7); g.fill(); g.restore(); },
  };
  if (typeof ITEMS === 'undefined') return;
  const wrapStand = (draw) => function (g, R, b, o) { const { p, s } = dStand(R, b, o); g.save(); g.translate(p[0], p[1]); g.scale(s, s); const r = draw.call(this, g, o, o.t || 0, s, p); g.restore(); return r; };

  // ---------------------------------------------------------------- beaker bong
  const GLASS = [['#7fe0c0', 'rgba(150,240,210,.22)', '#1f7a66'], ['#b08cff', 'rgba(190,160,255,.24)', '#4a2a9a'], ['#ff8ac0', 'rgba(255,160,210,.22)', '#9a2a66'], ['#9ec8ff', 'rgba(170,205,255,.22)', '#2a4a8a']];
  if (ITEMS.bong) ITEMS.bong.draw = function (g, R, b, o) {
    const { p, s } = dStand(R, b, o), t = o.t || 0, [edge, tint, dark] = GLASS[(o.it.variant || 0) % 4];
    i2Use(o, p[0] - 13 * s, p[1], s, 'bong');
    g.save(); g.translate(p[0], p[1]); g.scale(s, s);
    INK.floor(g, 0, 0, 12, 2.6, .4);
    const body = () => { g.beginPath(); g.moveTo(-10.5, 0); g.lineTo(-3.4, -20); g.lineTo(-3, -54); g.lineTo(3, -54); g.lineTo(3.4, -20); g.lineTo(10.5, 0); g.closePath(); };
    // the glass: a faint tint, a thick dark rim inside the outline where the glass is edge-on, the water
    INK.fill(g, body, tint);
    INK.inside(g, body, () => {
      // water with a crisp meniscus, darker at the bottom, a band of light through it
      g.fillStyle = 'rgba(70,170,160,.55)'; g.fillRect(-12, -10, 24, 10); g.fillStyle = 'rgba(20,70,80,.45)'; g.fillRect(-12, -4, 24, 4);
      g.fillStyle = 'rgba(230,255,250,.9)'; g.fillRect(-12, -10.4, 24, .7);
      for (let i = 0; i < 6; i++) { const ph = (t * 1.3 + i * .21) % 1, bx = -5 + i * 2, by = -1.5 - ph * 8; g.strokeStyle = 'rgba(240,255,255,.85)'; g.lineWidth = .35; g.beginPath(); g.arc(bx + Math.sin(t * 3 + i) * .4, by, .5 + (i % 3) * .25, 0, 7); g.stroke(); }
      // edge-on glass reads dark-and-bright along both sides
      g.strokeStyle = dark; g.lineWidth = 1.3; body(); g.stroke(); g.strokeStyle = edge; g.lineWidth = .5; g.save(); g.translate(.9, 0); body(); g.stroke(); g.restore();
      // the downstem seen through the glass
      g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 2; g.beginPath(); g.moveTo(-2, -6); g.lineTo(8, -18); g.stroke(); g.strokeStyle = 'rgba(20,40,50,.5)'; g.lineWidth = .5; g.beginPath(); g.moveTo(-1.6, -4.8); g.lineTo(8.4, -16.8); g.stroke();
    });
    // hard speculars: a long window reflection up the left, a short one on the right, a glint on the base
    INK.spec(g, [[-7.6, -2], [-6.4, -2.4], [-2.2, -19], [-2, -48], [-2.6, -48], [-3, -19]], .95);
    INK.spec(g, [[1.8, -30], [2.2, -30], [2.2, -44], [1.8, -44]], .6);
    INK.spec(g, [[6, -3], [8.6, -3], [8.2, -1.6], [5.8, -1.6]], .7);
    // ice pinch and a coloured lip, and a sticker
    INK.line(g, () => { g.beginPath(); g.moveTo(-3.1, -34); g.lineTo(-1.3, -33); g.moveTo(3.1, -34); g.lineTo(1.3, -33); }, .5, dark);
    g.fillStyle = edge; g.fillRect(-3.4, -55, 6.8, 2.2); g.fillStyle = 'rgba(255,255,255,.8)'; g.fillRect(-3, -54.8, 2, .6);
    g.save(); g.translate(4.4, -10.5); g.rotate(-.35); g.fillStyle = '#f2ece0'; g.fillRect(-2.6, -1.6, 5.2, 3.2); INK.hazard(g, -2.6, .7, 5.2, .9, '#ff3d2e'); INK.code(g, -2.2, -.5, 'H₂O', 1.3); g.strokeStyle = K; g.lineWidth = .3; g.strokeRect(-2.6, -1.6, 5.2, 3.2); g.restore();
    INK.line(g, body, .9);
    // the bowl: a thick glass cone with a cherry of weed
    const bowl = () => { g.beginPath(); g.moveTo(5.6, -21); g.lineTo(13.4, -21); g.lineTo(11.2, -15); g.lineTo(8, -15); g.closePath(); };
    INK.fill(g, bowl, tint); INK.inside(g, bowl, () => { g.fillStyle = dark; g.globalAlpha = .5; g.fillRect(10.5, -22, 4, 8); });
    i2Nug(g, 9.5, -21.2, 2.4, 1); INK.line(g, bowl, .8); INK.spec(g, [[6.4, -20.4], [7.2, -20.4], [8.6, -15.6], [8, -15.6]], .8);
    if (o.smoking) { g.fillStyle = '#ff6a1a'; g.beginPath(); g.arc(9.5, -22, .9, 0, 7); g.fill(); }
    g.restore();
    if (o.smoking) i2Wisp(g, p[0] + 9.5 * s, p[1] - 22 * s, s, t, .5);
  };

  // ---------------------------------------------------------------- tesla coil
  if (ITEMS.tesla) ITEMS.tesla.draw = function (g, R, b, o) {
    const { p, s } = dStand(R, b, o), t = o.t || 0;
    g.save(); g.translate(p[0], p[1]); g.scale(s, s);
    INK.floor(g, 0, 0, 13, 3, .45);
    // the steel base box: hazard band, vents, a big knife switch, cable out the back
    INK.cable(g, [[9, -2], [14, -1], [17, 1.5], [24, 2]], 1.6, '#2a2a30');
    const base = () => { g.beginPath(); g.rect(-11, -8, 22, 8); };
    INK.fill(g, base, '#3a3c44'); INK.inside(g, base, () => { INK.bands(g, -11, 11, -8, 0, [[.6, 1, '#24252c'], [.82, .9, '#17181d']]); g.fillStyle = '#5a5d68'; g.fillRect(-11, -8, 22, 1.1); INK.hazard(g, -11, -2.2, 22, 2.2); INK.wear(g, -11, -8, 22, 8, 14, 3); for (let k = 0; k < 4; k++) { g.fillStyle = K; g.fillRect(-8.5 + k * 2, -6.4, 1, 3); } });
    INK.line(g, base, .9);
    [[-9.6, -6.8], [9.6, -6.8]].forEach(([x, y]) => INK.rivet(g, x, y, .55));
    INK.code(g, 1.2, -5.2, 'HV-7', 2.1, '#d8dde6');
    // a dial
    g.fillStyle = '#e8e2cf'; g.beginPath(); g.arc(7, -5, 1.7, 0, 7); g.fill(); g.strokeStyle = K; g.lineWidth = .5; g.stroke(); g.strokeStyle = '#d0201a'; g.lineWidth = .35; g.beginPath(); g.moveTo(7, -5); g.lineTo(7 + Math.cos(-2 + Math.sin(t * 9) * .4) * 1.4, -5 + Math.sin(-2 + Math.sin(t * 9) * .4) * 1.4); g.stroke();
    // the secondary: a black former wound with copper, cel-shaded as a cylinder, its windings ruled across
    const tube = () => { g.beginPath(); g.rect(-4.4, -47, 8.8, 39); };
    INK.fill(g, tube, '#c8702a');
    INK.inside(g, tube, () => {
      INK.cyl(g, -4.4, 4.4, -47, -8, { base: '#c8702a', lite: '#ffc58a', hi: '#ffe8c8', shad: '#7a3a10', deep: '#4a1e06', rim: '#a85a24' });
      g.strokeStyle = 'rgba(40,14,2,.7)'; g.lineWidth = .28; for (let y = -46.6; y < -8; y += .75) { g.beginPath(); g.moveTo(-4.4, y); g.lineTo(4.4, y + .3); g.stroke(); }
      INK.hatch(g, 1.6, -47, 4.4, -8, .9, -1.2, .22, K, 7);
      INK.spec(g, [[-3.2, -46], [-2.4, -46], [-2.4, -9], [-3.2, -9]], .85);
    });
    INK.line(g, tube, .9);
    for (const y of [-47.5, -8.4]) { const ring = () => { g.beginPath(); g.rect(-5.6, y - 1, 11.2, 2); }; INK.fill(g, ring, '#1b1b22'); g.fillStyle = '#6a6e7a'; g.fillRect(-5.6, y - 1, 11.2, .5); INK.line(g, ring, .6); }
    // the toroid: polished aluminium donut — sky in the top half, a dark horizon band, the floor below
    const tor = () => { g.beginPath(); g.ellipse(0, -52, 12.4, 4.8, 0, 0, 7); };
    INK.fill(g, tor, '#9aa4b4');
    INK.inside(g, tor, () => { g.fillStyle = '#e6ecf4'; g.fillRect(-13, -57, 26, 3.2); g.fillStyle = '#ffffff'; g.fillRect(-13, -56, 26, .8); g.fillStyle = '#1e2230'; g.fillRect(-13, -52.6, 26, 1.4); g.fillStyle = '#5a5060'; g.fillRect(-13, -51.2, 26, 3.6);
      INK.hatch(g, 4, -52, 13, -47, .8, -1, .22, K, 3); g.fillStyle = 'rgba(200,150,255,.45)'; g.fillRect(-13, -49, 26, 1.2); });
    g.fillStyle = '#20222c'; g.beginPath(); g.ellipse(0, -53.2, 4.6, 1.5, 0, 0, 7); g.fill();
    INK.line(g, tor, 1);
    INK.spec(g, [[-9, -54.8], [-5, -55.8], [-4.6, -55.2], [-8.6, -54.3]], 1);
    { const T0 = g.getTransform(); const bolt = (g) => { g.setTransform(T0);
    // lightning: forked, flickering, white cores with violet halos
      const seed = Math.floor(t * 9); g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
      for (let k = 0; k < 4; k++) { const r = (n) => hsh(seed * 12.9 + k * 78.2 + n * 3.7); if (r(0) < .3) continue;
        const a = Math.PI + r(1) * Math.PI * (r(9) < .5 ? .5 : 1) - (r(9) < .5 ? 0 : Math.PI * .25), L = 18 + r(2) * 24, pts = [[Math.cos(a) * 12, -52 + Math.sin(a) * 4.6]];
        for (let i = 1; i <= 7; i++) { const q = pts[i - 1]; pts.push([q[0] + Math.cos(a) * L / 7 + (r(i + 5) - .5) * 6, q[1] + Math.sin(a) * L / 9 + (r(i + 9) - .5) * 6]); }
        for (const [w, col] of [[3.2, 'rgba(150,80,255,.35)'], [1.5, 'rgba(210,170,255,.9)'], [.5, '#ffffff']]) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); pts.forEach((q, i) => (i ? g.lineTo(...q) : g.moveTo(...q))); g.stroke();
          const f = pts[3 + (k % 3)]; g.beginPath(); g.moveTo(...f); g.lineTo(f[0] + (r(20) - .5) * 9, f[1] + (r(21) - .2) * 8); g.stroke(); } }
      g.restore();
      }; if (RS.post) RS.post.push(bolt); else { g.save(); bolt(g); g.restore(); } }
    g.restore();
    glow(g, p[0], p[1] - 52 * s, 50 * s, 'rgba(190,120,255,A)', .3 + .15 * Math.sin(t * 20)); o.lamps.push([p[0], p[1] - 52 * s, 60 * s]);
  };

  // ---------------------------------------------------------------- plasma globe
  if (ITEMS.plasma) ITEMS.plasma.draw = function (g, R, b, o) {
    const { p, s } = dStand(R, b, o), t = o.t || 0, hue = (o.it.variant || 0) % 2 ? 200 : 300, cy = -20, r = 11;
    g.save(); g.translate(p[0], p[1]); g.scale(s, s);
    INK.floor(g, 0, 0, 9.5, 2.4, .45);
    // a black lacquered base with a chrome collar and a switch
    const base = () => { g.beginPath(); g.moveTo(-8.4, 0); g.lineTo(-5.4, -9); g.lineTo(5.4, -9); g.lineTo(8.4, 0); g.closePath(); };
    INK.fill(g, base, '#1d1d26'); INK.inside(g, base, () => { INK.bands(g, -8.4, 8.4, -9, 0, [[.1, .22, '#4a4a5a'], [.62, 1, '#101016']]); INK.hatch(g, 2, -9, 8.4, 0, .8, -1.1, .2, '#000', 4); INK.wear(g, -8, -9, 16, 9, 8, 5); });
    INK.line(g, base, .9);
    const col = () => { g.beginPath(); g.rect(-5, -10.6, 10, 2); }; INK.fill(g, col, '#b8c0cc'); g.fillStyle = '#ffffff'; g.fillRect(-4, -10.4, 2.4, .5); INK.line(g, col, .6);
    g.fillStyle = '#d0201a'; g.fillRect(3.4, -4.6, 1.8, 1.4); g.strokeStyle = K; g.lineWidth = .3; g.strokeRect(3.4, -4.6, 1.8, 1.4);
    // inside the glass: deep violet, tendrils wandering from the electrode to the glass where fingers would touch
    const ball = () => { g.beginPath(); g.arc(0, cy, r, 0, 7); };
    INK.fill(g, ball, `hsl(${hue},60%,10%)`);
    INK.inside(g, ball, () => {
      g.fillStyle = `hsla(${hue},70%,22%,.8)`; g.beginPath(); g.arc(0, cy, r * .7, 0, 7); g.fill();
      g.lineCap = 'round';
      for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2 + Math.sin(t * .7 + k) * .8 + t * .2, pts = [];
        for (let i = 0; i <= 8; i++) { const u = i / 8, j = Math.sin(t * 6 + k * 3 + i * 2) * 1.5 * u; pts.push([Math.cos(a) * r * u + Math.cos(a + 1.57) * j, cy + Math.sin(a) * r * u + Math.sin(a + 1.57) * j]); }
        for (const [w, c] of [[2.2, `hsla(${hue},100%,55%,.35)`], [.9, `hsla(${hue + 20},100%,75%,.95)`], [.3, '#fff']]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); pts.forEach((q, i) => (i ? g.lineTo(...q) : g.moveTo(...q))); g.stroke(); }
        const e = pts[8]; g.fillStyle = `hsla(${hue},100%,85%,.95)`; g.beginPath(); g.arc(e[0], e[1], 1.1, 0, 7); g.fill(); }
      g.fillStyle = '#ffffff'; g.beginPath(); g.arc(0, cy, 2.4, 0, 7); g.fill(); g.strokeStyle = `hsl(${hue},100%,70%)`; g.lineWidth = .6; g.stroke();
      // the glass: a dark refraction band at its edge and a hard window reflection
      g.strokeStyle = 'rgba(0,0,0,.55)'; g.lineWidth = 2.2; ball(); g.stroke();
      INK.spec(g, [[-7.6, cy - 4], [-5.4, cy - 7.6], [-4.4, cy - 7], [-6.6, cy - 3.4]], .95);
      INK.spec(g, [[-8.8, cy + 1], [-8.2, cy - 1], [-7.6, cy - .8], [-8.2, cy + 1.2]], .7);
      INK.spec(g, [[4, cy + 7.6], [7, cy + 5], [7.4, cy + 5.6], [4.4, cy + 8.2]], .35);
    });
    INK.line(g, ball, 1);
    g.restore();
    glow(g, p[0], p[1] + cy * s, 36 * s, `hsla(${hue},100%,65%,A)`, .3); o.lamps.push([p[0], p[1] + cy * s, 44 * s]);
  };
})();

// ---------------------------------------------------------------- the room's box-built furniture, inked
// Most room pieces are built from boxes (rBox) and flat panels (rFill). These give every one of them the inked look:
// a firm ink outline in place of the faint grey one, flat cel faces with a hard occlusion shadow low on the front,
// ruled hatching on the faces turned away, a sharp highlight on the lit edge, and wear, grime and material detail.
(function () {
  if (typeof rFill === 'undefined' || typeof rFaceFX === 'undefined' || !window.INK) return;
  const K = INK.K, hsh = (i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const _fill = rFill;
  window.rFill = rFill = function (g, pts, fill, line, lw = 1) {
    if (!line) return _fill(g, pts, fill, line, lw);
    rPoly(g, pts); g.fillStyle = fill; g.fill();
    g.save(); g.lineJoin = 'round'; g.strokeStyle = K; g.globalAlpha = .9; g.lineWidth = Math.max(.55, lw * .8); g.stroke(); g.restore();
  };
  window.rFaceFX = rFaceFX = function (g, q, kind, mat) {
    const xs = q.map((p) => p[0]), ys = q.map((p) => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), w = x1 - x0, h = y1 - y0;
    if (w < 2 || h < 2) return;
    const seed = Math.round(x0 * 7 + y0 * 13);
    g.save(); rPoly(g, q); g.clip();
    if (kind === 'side') INK.hatch(g, x0, y0, x1, y1, 1.7, 1.15, .32, 'rgba(14,6,18,.55)', seed);
    if (kind === 'front') {
      // a hard band of shade along the bottom where the light doesn't reach, and a hatched strip at its edge
      const bh = Math.max(1.2, h * .2); g.fillStyle = 'rgba(14,6,22,.22)'; g.fillRect(x0, y1 - bh, w, bh);
      g.save(); g.beginPath(); g.rect(x0, y1 - bh * 1.6, w, bh * .6); g.clip(); INK.hatch(g, x0, y1 - bh * 1.6, x1, y1 - bh, 1.5, 1.1, .25, 'rgba(14,6,18,.4)', seed + 3); g.restore();
    }
    if (mat === 'wood') {
      g.strokeStyle = 'rgba(40,18,6,.38)'; g.lineWidth = .45; const step = Math.max(1.6, Math.min(3, h / 10));
      for (let yy = y0 + step / 2, k = 0; yy < y1; yy += step, k++) { g.beginPath(); g.moveTo(x0, yy); for (let xx = x0; xx <= x1; xx += 3) g.lineTo(xx, yy + Math.sin(xx * .11 + k * 1.7) * .7 + Math.sin(xx * .031 + k) * 1.1); g.stroke(); }
      for (let k = 0; k < Math.max(1, Math.round(w * h / 1400)); k++) { const kx = x0 + hsh(seed + k) * w, ky = y0 + hsh(seed * 3 + k) * h; g.strokeStyle = 'rgba(40,18,6,.55)'; g.lineWidth = .4; g.beginPath(); g.ellipse(kx, ky, 2.2, .9, 0, 0, 7); g.stroke(); g.fillStyle = 'rgba(40,18,6,.4)'; g.beginPath(); g.ellipse(kx, ky, .9, .4, 0, 0, 7); g.fill(); }
    } else if (mat === 'fabric') {
      g.fillStyle = 'rgba(255,255,255,.09)'; for (let yy = y0; yy < y1; yy += 1.8) for (let xx = x0 + ((yy / 1.8) % 2) * .9; xx < x1; xx += 1.8) g.fillRect(xx, yy, .7, .7);
      // stitched seams just inside the edges
      g.strokeStyle = 'rgba(14,6,18,.45)'; g.lineWidth = .35; g.setLineDash([1, .9]); g.beginPath(); g.moveTo(x0 + 1.2, y0 + 1.2); g.lineTo(x1 - 1.2, y0 + 1.2); g.moveTo(x0 + 1.2, y1 - 1.2); g.lineTo(x1 - 1.2, y1 - 1.2); g.stroke(); g.setLineDash([]);
      for (let k = 0; k < Math.round(w / 9); k++) { const xx = x0 + hsh(seed + k) * w; g.strokeStyle = 'rgba(14,6,18,.18)'; g.lineWidth = .5; g.beginPath(); g.moveTo(xx, y0); g.quadraticCurveTo(xx + 1.5, (y0 + y1) / 2, xx - .5, y1); g.stroke(); }
    } else if (mat === 'metal') {
      g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = .3; for (let yy = y0; yy < y1; yy += .9) { g.beginPath(); g.moveTo(x0, yy); g.lineTo(x1, yy); g.stroke(); }
      INK.spec(g, [[x0 + w * .22, y0], [x0 + w * .3, y0], [x0 + w * .2, y1], [x0 + w * .12, y1]], .45);
      INK.spec(g, [[x0 + w * .34, y0], [x0 + w * .36, y0], [x0 + w * .26, y1], [x0 + w * .24, y1]], .3);
    }
    INK.grime(g, x0, y0, w, h, Math.round(w * h / 140), seed, 'rgba(30,16,10,.22)');
    INK.wear(g, x0, y0, w, h, Math.round((w + h) / 14), seed + 9);
    g.restore();
    // the lit edge: a hard thin highlight along the top of the front and along the top's near edge
    if (kind === 'front' && h > 3) { g.save(); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = .6; g.beginPath(); g.moveTo(q[0][0] + .7, q[0][1] + .7); g.lineTo(q[1][0] - .7, q[1][1] + .7); g.stroke(); g.restore(); }
    if (kind === 'top' && h > 1.5) { g.save(); g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = .5; g.beginPath(); g.moveTo(q[3][0] + .6, q[3][1] - .5); g.lineTo(q[2][0] - .6, q[2][1] - .5); g.stroke(); g.restore(); }
  };
  // cast shadows on the floor are cel too: a hard-edged pool, not a blur
  if (typeof rShadow !== 'undefined') window.rShadow = rShadow = function (g, R, u0, u1, z0, z1, a = .35, du = .02) {
    const P = R.P, e = .012; rFill(g, [P(u0 - e + du, 1, z0 - .02), P(u1 + e + du, 1, z0 - .02), P(u1 + e + du, 1, z1 + .04), P(u0 - e + du, 1, z1 + .04)], `rgba(14,6,22,${Math.min(.5, a * 1.15)})`); };
  if (typeof floorShadow !== 'undefined') window.floorShadow = floorShadow = function (g, x, y, rx, ry, a = .3) { g.save(); g.fillStyle = `rgba(14,6,22,${Math.min(.5, a * 1.3)})`; g.beginPath(); g.ellipse(x + rx * .12, y, rx, ry, 0, 0, 7); g.fill(); g.restore(); };
})();
