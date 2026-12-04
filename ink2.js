// Inked room pieces, group 1: the rest of the smoke shop and the fantastic lights. Same sizes, anchor points and
// behaviour as before (smoke spots, lamp glows, the butterfly's flight); only the drawing changes.
(function () {
  if (typeof ITEMS === 'undefined' || !window.INK) return;
  const { K } = INK, L = (g, path, w) => INK.line(g, path, w), hsh = (i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const set = (k, fn) => { if (ITEMS[k]) ITEMS[k].draw = fn; };
  const poly = (g, pts) => () => { g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.closePath(); };
  // a glass piece: tint, edge-on dark rim with a coloured inner edge, ink line
  const glass = (g, path, tint, dark, edge, w = 1) => { INK.fill(g, path, tint); INK.inside(g, path, () => { g.strokeStyle = dark; g.lineWidth = 1.3; path(); g.stroke(); g.save(); g.translate(.8, 0); g.strokeStyle = edge; g.lineWidth = .45; path(); g.stroke(); g.restore(); }); L(g, path, w); };
  // a cut nug: a knot of calyxes, dark in the creases, frosted with trichomes, orange hairs
  const nug = (g, x, y, r, seed) => {
    for (let i = 0; i < 8; i++) { const a = hsh(seed + i) * 7, d = hsh(seed * 3 + i) * r * .5, rr = r * (.35 + hsh(i + seed * 7) * .3), cx = x + Math.cos(a) * d, cy = y + Math.sin(a) * d * .7;
      g.fillStyle = i % 3 ? '#5e8e36' : '#7fb04a'; g.beginPath(); g.ellipse(cx, cy, rr, rr * .8, a, 0, 7); g.fill(); g.strokeStyle = 'rgba(20,40,10,.7)'; g.lineWidth = .25; g.stroke(); }
    g.fillStyle = 'rgba(240,255,230,.8)'; for (let i = 0; i < 10; i++) { const a = hsh(seed + i * 9) * 7, d = hsh(i + seed) * r * .8; g.fillRect(x + Math.cos(a) * d, y + Math.sin(a) * d * .7 - r * .2, .3, .3); }
    g.strokeStyle = '#e8762a'; g.lineWidth = .25; for (let i = 0; i < 6; i++) { const a = hsh(seed * 5 + i) * 7, d = r * .6; g.beginPath(); g.moveTo(x + Math.cos(a) * d * .5, y + Math.sin(a) * d * .4); g.quadraticCurveTo(x + Math.cos(a + .4) * d, y + Math.sin(a + .4) * d * .6 - .5, x + Math.cos(a) * d * 1.1, y + Math.sin(a) * d * .7); g.stroke(); }
    g.save(); g.beginPath(); g.ellipse(x, y, r * .9, r * .7, 0, 0, 7); g.strokeStyle = K; g.lineWidth = .35; g.globalAlpha = .7; g.stroke(); g.restore();
  };
  window.INK.nug = nug;
  // a joint/bowl ember
  const ember = (g, x, y, r, on) => { if (!on) return; g.fillStyle = '#ff6a1a'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = '#ffe08a'; g.beginPath(); g.arc(x - r * .2, y - r * .2, r * .45, 0, 7); g.fill(); };

  // ---------------------------------------------------------------- tall tube
  set('tubebong', function (g, R, b, o) {
    const { p, s } = dStand(R, b, o), t = o.t || 0, v = (o.it.variant || 0) % 3, hues = [[290, 200], [30, 330], [160, 260]][v];
    i2Use(o, p[0] - 12 * s, p[1], s, 'bong');
    g.save(); g.translate(p[0], p[1]); g.scale(s, s);
    INK.floor(g, 0, 0, 9.5, 2.3, .42);
    // heavy base foot
    const foot = () => { g.beginPath(); g.ellipse(0, -1, 9, 2.4, 0, 0, 7); };
    glass(g, foot, 'rgba(190,220,240,.4)', 'rgba(40,70,90,.6)', '#bfe8ff', .8);
    const tube = () => { g.beginPath(); g.roundRect(-5, -72, 10, 71, 2); };
    const h0 = hues[0] + Math.sin(t * .3) * 20, h1 = hues[1] + Math.cos(t * .3) * 20;
    INK.fill(g, tube, `hsla(${h1},70%,70%,.2)`);
    INK.inside(g, tube, () => {
      // fumed colour in hard bands up the neck (the way silver/gold fuming bands glass), the water, the disc perc
      for (let i = 0; i < 7; i++) { g.fillStyle = `hsla(${i % 2 ? h0 : h1},80%,${55 + i * 3}%,.22)`; g.fillRect(-6, -72 + i * 4.2, 12, 2.2); }
      g.fillStyle = 'rgba(70,170,160,.55)'; g.fillRect(-6, -14, 12, 14); g.fillStyle = 'rgba(20,70,80,.45)'; g.fillRect(-6, -5, 12, 5); g.fillStyle = 'rgba(230,255,250,.9)'; g.fillRect(-6, -14.4, 12, .6);
      for (let i = 0; i < 5; i++) { const ph = (t * 1.5 + i * .2) % 1; g.strokeStyle = 'rgba(240,255,255,.85)'; g.lineWidth = .3; g.beginPath(); g.arc(-2.5 + i * 1.3, -2 - ph * 11, .45 + (i % 2) * .2, 0, 7); g.stroke(); }
      g.strokeStyle = 'rgba(30,60,80,.6)'; g.lineWidth = .6; g.beginPath(); g.ellipse(0, -30.5, 4.8, 1.2, 0, 0, 7); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = .4; g.beginPath(); g.ellipse(0, -31.2, 4.6, 1.1, 0, Math.PI, 0); g.stroke();
      for (let i = 0; i < 8; i++) { g.fillStyle = 'rgba(20,40,60,.7)'; g.fillRect(-3.4 + i * .95, -30.8, .45, .5); }
      g.strokeStyle = 'rgba(20,40,60,.55)'; g.lineWidth = 1.2; tube(); g.stroke(); g.save(); g.translate(.7, 0); g.strokeStyle = 'rgba(220,240,255,.7)'; g.lineWidth = .4; tube(); g.stroke(); g.restore();
      // the downstem seen through the glass
      g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-1, -8); g.lineTo(8, -20); g.stroke();
    });
    INK.spec(g, [[-3.4, -4], [-2.6, -4], [-2.6, -68], [-3.4, -68]], .9); INK.spec(g, [[2.4, -40], [2.8, -40], [2.8, -60], [2.4, -60]], .5);
    // yellow decal band and the name up the tube
    g.fillStyle = '#ffd400'; g.fillRect(-5, -61, 10, 1.6); g.fillStyle = K; g.fillRect(-5, -59.6, 10, .3);
    g.save(); g.translate(.6, -46); g.rotate(-Math.PI / 2); INK.code(g, -9, 0, 'LOCIN', 3.8, '#ffd400', 1); g.restore();
    g.save(); g.translate(.6, -46); g.rotate(-Math.PI / 2); g.strokeStyle = K; g.lineWidth = .25; g.font = '800 3.8px "Helvetica Neue", Arial, sans-serif'; g.textBaseline = 'middle'; g.strokeText('LOCIN', -9, 0); g.restore();
    L(g, tube, .9);
    const bowl = poly(g, [[6, -22], [12, -22], [10.5, -17.5], [7.5, -17.5]]);
    glass(g, bowl, 'rgba(255,255,255,.28)', 'rgba(40,60,80,.5)', '#ffffff', .7); nug(g, 9, -22.4, 2.2, 3); ember(g, 9, -23, .8, o.smoking);
    g.restore();
    if (o.smoking) i2Wisp(g, p[0] + 9 * s, p[1] - 24 * s, s, t, .5);
  });

  // ---------------------------------------------------------------- mushroom bong
  set('shroombong', function (g, R, b, o) {
    const { p, s } = dStand(R, b, o), t = o.t || 0, v = (o.it.variant || 0) % 3, cap = [['#e0302a', '#ff7a6a', '#7a1010', '#3a0606'], ['#7a3cc4', '#b48aff', '#3a1470', '#1a0636'], ['#2f8f6a', '#7ad8b0', '#14503a', '#062418']][v];
    i2Use(o, p[0] - 15 * s, p[1], s, 'bong');
    g.save(); g.translate(p[0], p[1]); g.scale(s, s);
    INK.floor(g, 0, 0, 12.5, 2.8, .42);
    // glazed ceramic stem: cream, with crackle glaze and a hard shadow up its right side and under the cap
    const stem = () => { g.beginPath(); g.moveTo(-8, 0); g.quadraticCurveTo(-10, -12, -6, -22); g.lineTo(6, -22); g.quadraticCurveTo(10, -12, 8, 0); g.closePath(); };
    INK.fill(g, stem, '#f4ecdc');
    INK.inside(g, stem, () => { g.fillStyle = '#d2c4a8'; g.beginPath(); g.moveTo(2.5, 0); g.quadraticCurveTo(5, -12, 3.6, -22); g.lineTo(9, -22); g.lineTo(9, 0); g.closePath(); g.fill(); INK.hatch(g, 4, -22, 10, 0, 1.1, -1.2, .22, 'rgba(14,6,18,.55)', 11);
      g.fillStyle = 'rgba(60,30,30,.45)'; g.fillRect(-10, -22, 20, 2.4);
      g.strokeStyle = 'rgba(120,90,60,.45)'; g.lineWidth = .2; for (let i = 0; i < 18; i++) { const x = -7 + hsh(i) * 14, y = -20 + hsh(i * 3) * 19; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (hsh(i * 5) - .5) * 3, y + (hsh(i * 7) - .5) * 3); g.lineTo(x + (hsh(i * 9) - .5) * 4, y + (hsh(i * 11) - .5) * 2); g.stroke(); }
      INK.spec(g, [[-6.4, -2], [-5.6, -2], [-4.6, -19], [-5.4, -19]], .8); });
    L(g, stem, .9);
    // the little bowl sticking out of the stem
    const bowl = poly(g, [[7, -12], [13, -15], [14, -12], [8, -9]]);
    INK.fill(g, bowl, '#f4ecdc'); INK.inside(g, bowl, () => { g.fillStyle = '#c8b898'; g.fillRect(7, -12, 8, 4); }); L(g, bowl, .7); nug(g, 13.5, -15, 2, 5); ember(g, 13.5, -15.6, .8, o.smoking);
    // the cap: glossy glaze, cel-shaded in three tones, gills underneath, raised white warts each with its own shadow
    const capP = () => { g.beginPath(); g.moveTo(-14, -20); g.quadraticCurveTo(-15, -38, 0, -38); g.quadraticCurveTo(15, -38, 14, -20); g.quadraticCurveTo(0, -23, -14, -20); g.closePath(); };
    INK.fill(g, capP, cap[0]);
    INK.inside(g, capP, () => {
      g.fillStyle = cap[2]; g.beginPath(); g.moveTo(3, -38); g.quadraticCurveTo(15, -36, 14.5, -20); g.lineTo(-2, -21); g.quadraticCurveTo(8, -27, 3, -38); g.fill();
      INK.hatch(g, 6, -36, 15, -20, 1, -1.1, .25, 'rgba(14,6,18,.6)', 21);
      g.fillStyle = cap[3]; g.fillRect(-15, -23, 30, 3);
      g.strokeStyle = 'rgba(0,0,0,.5)'; g.lineWidth = .3; for (let i = -12; i <= 12; i += 1.4) { g.beginPath(); g.moveTo(i, -20.5); g.lineTo(i * .8, -22.6); g.stroke(); }
      g.fillStyle = cap[1]; g.beginPath(); g.ellipse(-6, -33, 6, 3, -.35, 0, 7); g.fill();
      INK.spec(g, [[-9, -33.5], [-5, -36.2], [-4.2, -35.6], [-8.2, -32.8]], .95);
    });
    [[-8, -28, 2.4], [0, -34, 2.8], [8, -28, 2.2], [-3, -24.5, 1.4], [5, -33, 1.4], [-10.5, -23.5, 1.1], [10.8, -23.4, 1]].forEach(([dx, dy, r]) => {
      g.fillStyle = 'rgba(14,6,18,.45)'; g.beginPath(); g.ellipse(dx + .5, dy + .45, r, r * .7, 0, 0, 7); g.fill();
      const w = () => { g.beginPath(); g.ellipse(dx, dy, r, r * .7, 0, 0, 7); }; INK.fill(g, w, '#fff8ee'); INK.inside(g, w, () => { g.fillStyle = '#d8ccb8'; g.fillRect(dx, dy, r, r); }); L(g, w, .35); });
    L(g, capP, 1);
    // the mouthpiece poking out the top
    const mp = () => { g.beginPath(); g.roundRect(-2, -44, 4, 7, 1.5); }; INK.fill(g, mp, '#f4ecdc'); INK.inside(g, mp, () => { g.fillStyle = '#c8b898'; g.fillRect(.6, -44, 2, 7); }); L(g, mp, .6);
    g.restore();
    if (o.smoking) i2Wisp(g, p[0] + 13.5 * s, p[1] - 17 * s, s, t, .5);
  });

  // ---------------------------------------------------------------- electric rig
  set('erig', function (g, R, b, o) {
    const { p, s } = dStand(R, b, o), t = o.t || 0, v = (o.it.variant || 0) % 3, sh = [['#1b1b22', '#3e3e4c', '#0a0a10'], ['#f2efe9', '#ffffff', '#b8b2a8'], ['#6b7f6a', '#94aa92', '#38463a']][v];
    const hue = (t * 40) % 360, ring = `hsl(${hue},90%,62%)`;
    i2Use(o, p[0] - 12 * s, p[1], s, 'rig');
    g.save(); g.translate(p[0], p[1]); g.scale(s, s);
    INK.floor(g, 0, 0, 10.5, 2.4, .42);
    const base = () => { g.beginPath(); g.moveTo(-9, -1); g.bezierCurveTo(-11, -12, -7, -20, 0, -20); g.bezierCurveTo(7, -20, 11, -12, 9, -1); g.quadraticCurveTo(0, 1.5, -9, -1); g.closePath(); };
    INK.fill(g, base, sh[0]);
    INK.inside(g, base, () => { g.fillStyle = sh[2]; g.beginPath(); g.moveTo(3, -20); g.bezierCurveTo(9, -18, 12, -10, 10, 0); g.lineTo(2, 1); g.bezierCurveTo(6, -8, 6, -14, 3, -20); g.fill(); INK.hatch(g, 4, -19, 11, 0, 1, -1.1, .22, v === 1 ? 'rgba(14,6,18,.45)' : 'rgba(0,0,0,.7)', 5);
      g.fillStyle = sh[1]; g.beginPath(); g.ellipse(-4.4, -12, 2.4, 5.4, .2, 0, 7); g.fill(); INK.spec(g, [[-5.6, -15], [-4.8, -16.4], [-4, -16], [-4.8, -14.6]], .9);
      INK.wear(g, -9, -20, 18, 20, 8, 7); });
    L(g, base, .9);
    // the glowing ring and a tiny status LED row
    g.save(); g.shadowColor = ring; g.shadowBlur = 6; g.strokeStyle = ring; g.lineWidth = 1.3; g.beginPath(); g.ellipse(0, -4, 7.6, 1.6, 0, 0, Math.PI); g.stroke(); g.strokeStyle = '#ffffff'; g.lineWidth = .35; g.stroke(); g.restore();
    for (let i = 0; i < 4; i++) { g.fillStyle = i <= Math.floor((t * 2) % 4) ? ring : 'rgba(255,255,255,.15)'; g.fillRect(-2.6 + i * 1.5, -8.4, .9, .5); }
    // the glass bubbler, the water inside it, the carb cap
    const bub = () => { g.beginPath(); g.moveTo(-4.5, -20); g.quadraticCurveTo(-6, -28, -2, -31); g.lineTo(-1.6, -37); g.lineTo(1.6, -37); g.lineTo(2, -31); g.quadraticCurveTo(6, -28, 4.5, -20); g.closePath(); };
    INK.fill(g, bub, 'rgba(200,230,255,.3)');
    INK.inside(g, bub, () => { g.fillStyle = 'rgba(90,190,180,.55)'; g.fillRect(-6, -25, 12, 5); g.fillStyle = 'rgba(230,255,250,.9)'; g.fillRect(-6, -25.3, 12, .5); g.strokeStyle = 'rgba(30,60,80,.6)'; g.lineWidth = 1.1; bub(); g.stroke(); });
    L(g, bub, .7); INK.spec(g, [[-3.8, -22], [-3.2, -22], [-1.2, -30], [-1.8, -30]], .9);
    const cc = () => { g.beginPath(); g.roundRect(-2.4, -40, 4.8, 3, 1); }; INK.fill(g, cc, '#c9ced6'); INK.inside(g, cc, () => { g.fillStyle = '#7a808c'; g.fillRect(.6, -40, 2, 3); g.fillStyle = '#fff'; g.fillRect(-1.8, -39.6, 1, .5); }); L(g, cc, .5);
    g.restore();
    glow(g, p[0], p[1] - 4 * s, 18 * s, `hsla(${hue},90%,62%,A)`, o.night ? .25 : .12);
    o.lamps.push([p[0], p[1] - 4 * s, 26 * s]);
    if (o.smoking) i2Wisp(g, p[0], p[1] - 40 * s, s, t, .45);
  });

  // ---------------------------------------------------------------- rolling tray
  set('rolltray', function (g, R, b, o) {
    const t = o.t || 0, v = (o.it.variant || 0) % 3, zc = (b.z0 + b.z1) / 2, uc = (b.u0 + b.u1) / 2, du = (b.u1 - b.u0) / 2 * .95, dz = (b.z1 - b.z0) / 2 * .95;
    const c = [R.P(uc - du, 1, zc - dz), R.P(uc + du, 1, zc - dz), R.P(uc + du, 1, zc + dz), R.P(uc - du, 1, zc + dz)], s = R.S(zc);
    const at = (fu, fz) => R.P(uc + du * fu, 1, zc + dz * fz);
    const pal = [['#ff2fd2', '#ffe600', '#00e5ff', '#1a0a2a'], ['#2f6440', '#e9c46a', '#d6455d', '#10201a'], ['#1b1b22', '#ff6a00', '#f2efe9', '#000000']][v];
    const tray = poly(g, c);
    g.save(); g.translate(1.2 * s, 1.6 * s); tray(); g.fillStyle = 'rgba(14,6,22,.4)'; g.fill(); g.restore();
    // a loud print: sun rays and a checker band, flat colours, all inked
    INK.fill(g, tray, pal[0]);
    INK.inside(g, tray, () => {
      const [cx, cy] = at(.2, -.1);
      for (let i = 0; i < 16; i++) { const a0 = i / 16 * Math.PI * 2, a1 = a0 + Math.PI / 16; g.fillStyle = i % 2 ? pal[1] : pal[0]; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a0) * 90 * s, cy + Math.sin(a0) * 30 * s); g.lineTo(cx + Math.cos(a1) * 90 * s, cy + Math.sin(a1) * 30 * s); g.closePath(); g.fill(); }
      g.fillStyle = pal[2]; g.beginPath(); g.ellipse(cx, cy, 6 * s, 2.2 * s, 0, 0, 7); g.fill(); g.strokeStyle = K; g.lineWidth = .4; g.stroke();
      const [ax, ay] = at(-1, .75), [bx, by] = at(1, .75); g.fillStyle = pal[3]; g.beginPath(); g.moveTo(ax, ay - 1.6 * s); g.lineTo(bx, by - 1.6 * s); g.lineTo(bx, by + 6 * s); g.lineTo(ax, ay + 6 * s); g.fill();
      for (let i = 0; i < 30; i++) { const [qx, qy] = at(-1 + i / 15, .75); if (i % 2) { g.fillStyle = pal[1]; g.fillRect(qx, qy - 1.6 * s, (bx - ax) / 30, 1.6 * s); } }
      INK.grime(g, c[0][0], c[0][1], c[1][0] - c[0][0], c[2][1] - c[0][1], 26, 4, 'rgba(60,50,20,.3)');
    });
    // the rolled steel lip
    tray(); g.strokeStyle = '#8a929c'; g.lineWidth = 2.2 * s; g.stroke(); g.strokeStyle = '#eef2f6'; g.lineWidth = .8 * s; g.stroke(); L(g, tray, .7);
    // papers
    { const [px, py] = at(-.6, -.2); g.save(); g.translate(px, py); g.scale(s, s); const pk = () => { g.beginPath(); g.roundRect(-5, -2.6, 10, 4, .6); }; INK.fill(g, pk, '#f6f1e4'); INK.inside(g, pk, () => { g.fillStyle = '#c0392b'; g.fillRect(-5, -2.6, 10, 1.4); g.fillStyle = '#d8cfba'; g.fillRect(-5, .6, 10, .8); INK.code(g, -3.6, -.4, 'KING', 1.4, '#c0392b'); }); L(g, pk, .5);
      const leaf = () => { g.beginPath(); g.rect(-3, -4.2, 6, 1.6); }; INK.fill(g, leaf, '#ffffff'); L(g, leaf, .3); g.restore(); }
    // grinder: knurled aluminium, a crumb of weed on its lid
    { const [px, py] = at(-.05, .1); g.save(); g.translate(px, py); g.scale(s, s);
      const body = () => { g.beginPath(); g.moveTo(-5, -4); g.lineTo(-5, 0); g.ellipse(0, 0, 5, 2, 0, Math.PI, 0, true); g.lineTo(5, -4); g.closePath(); };
      INK.fill(g, body, '#b8c0ca'); INK.inside(g, body, () => { INK.cyl(g, -5, 5, -6, 3, { base: '#b8c0ca', lite: '#eef2f6', hi: '#ffffff', shad: '#6a7280', deep: '#3e4450', rim: '#8a929c' }); g.strokeStyle = 'rgba(14,6,18,.6)'; g.lineWidth = .25; for (let i = 0; i < 14; i++) { g.beginPath(); g.moveTo(-4.8 + i * .7, -3.6); g.lineTo(-4.8 + i * .7, -2.2); g.stroke(); } g.fillStyle = K; g.fillRect(-5, -1.4, 10, .35); });
      L(g, body, .5); const lid = () => { g.beginPath(); g.ellipse(0, -4, 5, 2, 0, 0, 7); }; INK.fill(g, lid, '#dfe4ea'); INK.inside(g, lid, () => { g.fillStyle = '#9aa2ae'; g.fillRect(0, -4, 6, 3); }); L(g, lid, .5); nug(g, 1, -4.4, .9, 13); g.restore(); }
    // buds
    { const [px, py] = at(.5, -.25); nug(g, px - 2 * s, py - 1 * s, 2.4 * s, 2); nug(g, px + 2.4 * s, py - .6 * s, 2 * s, 7); nug(g, px, py - 3 * s, 1.8 * s, 4); }
    // a rolled joint: twisted tip, crutch, ash and ember when he's smoking
    { const [px, py] = at(.35, .55); g.save(); g.translate(px, py); g.rotate(-.18); g.scale(s, s);
      const j = () => { g.beginPath(); g.moveTo(-8, -.9); g.lineTo(6, -1.4); g.lineTo(6, 1.4); g.lineTo(-8, .9); g.closePath(); }; INK.fill(g, j, '#fbf8f0');
      INK.inside(g, j, () => { g.fillStyle = '#d8d0bc'; g.fillRect(-8, .2, 15, 2); g.strokeStyle = 'rgba(14,6,18,.35)'; g.lineWidth = .2; for (let i = -6; i < 6; i += 2.2) { g.beginPath(); g.moveTo(i, -1.2); g.lineTo(i + 1.4, 1.2); g.stroke(); } g.fillStyle = '#d6c7a6'; g.fillRect(-8, -1, 2.4, 2); });
      L(g, j, .4); if (o.smoking) { g.fillStyle = '#8a8a8a'; g.fillRect(6, -1.3, 1.2, 2.6); ember(g, 7.4, 0, 1.2, true); } else { g.strokeStyle = '#fbf8f0'; g.lineWidth = .5; g.beginPath(); g.moveTo(6, 0); g.quadraticCurveTo(7.5, -.8, 8, .4); g.stroke(); }
      g.restore(); if (o.smoking) i2Wisp(g, px + 7 * s, py - 2 * s, s, t, .45); }
    // lighter
    { const [px, py] = at(-.55, .55); g.save(); g.translate(px, py); g.scale(s, s); const lt = () => { g.beginPath(); g.roundRect(-1.6, -5, 3.2, 5, .8); }; const col = ['#ff2fd2', '#ffe600', '#00e5ff'][(v + 1) % 3];
      INK.fill(g, lt, col); INK.inside(g, lt, () => { g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(.4, -5, 1.4, 5); INK.spec(g, [[-1.1, -4.4], [-.6, -4.4], [-.6, -.6], [-1.1, -.6]], .8); }); L(g, lt, .45);
      const hd = () => { g.beginPath(); g.rect(-1.6, -6.4, 3.2, 1.5); }; INK.fill(g, hd, '#c9ced6'); INK.inside(g, hd, () => { g.fillStyle = '#6a7280'; g.fillRect(.4, -6.4, 1.2, 1.5); }); L(g, hd, .35); g.fillStyle = K; g.beginPath(); g.arc(-.4, -6.6, .6, 0, 7); g.fill(); g.restore(); }
    const [ux, uy] = at(-1.2, 0); i2Use(o, ux, uy, s, 'joint');
  });

  // ---------------------------------------------------------------- arc floor lamp
  set('arclamp', function (g, R, b, o) {
    const { p, s } = dStand(R, b, o), v = (o.it.variant || 0) % 3, shade = [['#c9ced6', '#ffffff', '#6a7280', '#3a404c'], ['#1b1b22', '#4a4a58', '#08080c', '#000'], ['#d8a84a', '#fff0b0', '#7a5a10', '#3a2a06']][v];
    const x = p[0] - 30 * s, y = p[1];
    g.save(); g.translate(x, y); g.scale(s, s);
    INK.floor(g, 0, 0, 11, 3, .45);
    // the marble block: cel faces and veins
    const front = () => { g.beginPath(); g.rect(-8, -12, 16, 12); };
    INK.fill(g, front, '#f2ede4'); INK.inside(g, front, () => { g.fillStyle = '#cfc8bc'; g.fillRect(3, -12, 5, 12); INK.hatch(g, 3, -12, 8, 0, 1, -1.1, .22, 'rgba(14,6,18,.45)', 2);
      g.strokeStyle = 'rgba(70,64,80,.55)'; g.lineWidth = .35; g.beginPath(); g.moveTo(-8, -9); g.bezierCurveTo(-4, -7, -2, -10, 2, -6); g.lineTo(8, -4); g.moveTo(-6, -2); g.quadraticCurveTo(-2, -4, 1, -1); g.stroke(); g.lineWidth = .2; g.beginPath(); g.moveTo(-3, -8); g.lineTo(-1, -11); g.stroke(); });
    L(g, front, .8); g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = .5; g.beginPath(); g.moveTo(-7.4, -11.4); g.lineTo(2.6, -11.4); g.stroke();
    // the long arc: brushed steel tube with an ink edge, a hard highlight running its length and joint collars
    const P0 = [0, -12], C1 = [0, -150], C2 = [64, -150], P3 = [62, -92], arc = () => { g.beginPath(); g.moveTo(...P0); g.bezierCurveTo(...C1, ...C2, ...P3); };
    g.lineCap = 'round'; g.strokeStyle = K; g.lineWidth = 3.4; arc(); g.stroke(); g.strokeStyle = '#8a929c'; g.lineWidth = 2.4; arc(); g.stroke(); g.strokeStyle = '#dfe4ea'; g.lineWidth = 1.2; g.save(); g.translate(-.4, -.2); arc(); g.stroke(); g.strokeStyle = '#ffffff'; g.lineWidth = .4; arc(); g.stroke(); g.restore();
    for (const u of [.08, .5]) { const bz = (a, b2, c2, d, u2) => (1 - u2) ** 3 * a + 3 * (1 - u2) ** 2 * u2 * b2 + 3 * (1 - u2) * u2 * u2 * c2 + u2 ** 3 * d, cx = bz(P0[0], C1[0], C2[0], P3[0], u), cy = bz(P0[1], C1[1], C2[1], P3[1], u); const k = () => { g.beginPath(); g.ellipse(cx, cy, 2.2, 2.2, 0, 0, 7); }; INK.fill(g, k, '#5a6270'); INK.spec(g, [[cx - 1.2, cy - 1], [cx - .4, cy - 1.6], [cx, cy - 1.2], [cx - .8, cy - .6]], .8); L(g, k, .4); }
    const hx = P3[0], hy = P3[1] + 4;
    if (o.night) { const cg = g.createLinearGradient(0, hy, 0, 0); cg.addColorStop(0, 'rgba(255,214,150,.35)'); cg.addColorStop(1, 'rgba(255,214,150,0)'); g.fillStyle = cg; g.beginPath(); g.moveTo(hx - 12, hy + 6); g.lineTo(hx - 34, 0); g.lineTo(hx + 34, 0); g.lineTo(hx + 12, hy + 6); g.closePath(); g.fill(); }
    // the domed shade, cel-shaded with a hard window reflection and a lit inner rim
    const dome = () => { g.beginPath(); g.moveTo(hx - 14, hy + 6); g.bezierCurveTo(hx - 14, hy - 10, hx + 14, hy - 10, hx + 14, hy + 6); g.closePath(); };
    INK.fill(g, dome, shade[0]);
    INK.inside(g, dome, () => { g.fillStyle = shade[2]; g.beginPath(); g.moveTo(hx + 2, hy - 6); g.bezierCurveTo(hx + 12, hy - 5, hx + 15, hy, hx + 15, hy + 7); g.lineTo(hx + 4, hy + 7); g.quadraticCurveTo(hx + 7, hy, hx + 2, hy - 6); g.fill(); INK.hatch(g, hx + 5, hy - 6, hx + 15, hy + 7, 1, -1.1, .25, 'rgba(0,0,0,.55)', 3);
      g.fillStyle = shade[1]; g.beginPath(); g.ellipse(hx - 6, hy - 2, 3.4, 5, .5, 0, 7); g.fill(); INK.spec(g, [[hx - 9, hy], [hx - 7, hy - 5], [hx - 6, hy - 4.6], [hx - 8, hy + .4]], .95); g.fillStyle = shade[3]; g.fillRect(hx - 15, hy + 4, 30, 2); });
    L(g, dome, .9);
    const lip = () => { g.beginPath(); g.ellipse(hx, hy + 6, 13, 2.2, 0, 0, 7); }; INK.fill(g, lip, o.night ? '#fff8e0' : '#e8e0cc'); INK.inside(g, lip, () => { g.fillStyle = o.night ? '#ffffff' : '#fff8e8'; g.beginPath(); g.ellipse(hx, hy + 6.4, 5, 1, 0, 0, 7); g.fill(); }); L(g, lip, .6);
    g.restore();
    o.lamps.push([x + 62 * s, y - 80 * s, 80 * s]);
  });

  // ---------------------------------------------------------------- neon butterfly
  set('butterfly', function (g, R, b, o) {
    const t = o.t || 0, seed = (o.it.u || 0) * 7 + (o.it.z || 0) * 3, col = ['#ff2fd2', '#00e5ff', '#b6ff00'][(o.it.variant || 0) % 3];
    const home = R.P((b.u0 + b.u1) / 2, .5, (b.z0 + b.z1) / 2), cyc = (t * .07 + seed) % 1, rest = cyc > .82;
    const fu = .5 + Math.sin(t * .31 + seed) * .38 + Math.sin(t * .77 + seed * 2) * .06, fv = .45 + Math.sin(t * .53 + seed) * .25, fz = .45 + Math.sin(t * .41 + seed * 3) * .3;
    const [px, py] = rest ? home : R.P(fu, fv, fz), s = R.S(rest ? (b.z0 + b.z1) / 2 : fz);
    const flap = rest ? .35 + .1 * Math.sin(t * 2) : Math.abs(Math.sin(t * 14 + seed)) * .9 + .1, dir = Math.cos(t * .31 + seed) > 0 ? 1 : -1;
    const draw = (g) => {
      g.save(); g.translate(px, py); g.scale(dir * s, s); g.lineJoin = 'round'; g.lineCap = 'round';
      // bent glass tubing: each wing a loop of tube with its veins bent in, the dark mounting wire behind
      const wing = (sx, big) => { g.save(); g.scale(sx * flap, 1); const pth = () => { g.beginPath(); if (big) { g.moveTo(0, -1); g.bezierCurveTo(6, -12, 15, -9, 11, -1); g.quadraticCurveTo(7, 2, 0, 0); } else { g.moveTo(0, 1); g.bezierCurveTo(8, 3, 10, 10, 4, 9); g.quadraticCurveTo(1, 6, 0, 1); } };
        g.globalAlpha = .18; g.fillStyle = col; pth(); g.fill(); g.globalAlpha = 1;
        g.strokeStyle = 'rgba(10,6,14,.8)'; g.lineWidth = 2.1; pth(); g.stroke(); g.shadowColor = col; g.shadowBlur = 8; g.strokeStyle = col; g.lineWidth = 1.3; pth(); g.stroke(); g.shadowBlur = 0; g.strokeStyle = '#ffffff'; g.lineWidth = .4; pth(); g.stroke();
        g.strokeStyle = col; g.lineWidth = .5; g.beginPath(); if (big) { g.moveTo(1, -1); g.lineTo(9, -7); g.moveTo(2, -1); g.lineTo(10, -2); } else { g.moveTo(1, 2); g.lineTo(6, 7); } g.stroke(); g.restore(); };
      wing(1, true); wing(-1, true); wing(1, false); wing(-1, false);
      g.strokeStyle = 'rgba(10,6,14,.85)'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(0, -3); g.lineTo(0, 6); g.stroke();
      g.shadowColor = col; g.shadowBlur = 8; g.strokeStyle = col; g.lineWidth = 1.3; g.beginPath(); g.moveTo(0, -3); g.lineTo(0, 6); g.moveTo(0, -3); g.quadraticCurveTo(2, -7, 4, -8); g.moveTo(0, -3); g.quadraticCurveTo(-2, -7, -4, -8); g.stroke();
      g.shadowBlur = 0; g.strokeStyle = '#fff'; g.lineWidth = .4; g.beginPath(); g.moveTo(0, -3); g.lineTo(0, 6); g.stroke();
      // the electrode caps at each end of the tube
      for (const [ex, ey] of [[4, -8], [-4, -8], [0, 6]]) { g.fillStyle = '#2a2a30'; g.beginPath(); g.arc(ex, ey, .8, 0, 7); g.fill(); g.strokeStyle = K; g.lineWidth = .3; g.stroke(); }
      g.restore();
      glow(g, px, py, 34 * s, col === '#ff2fd2' ? 'rgba(255,47,210,A)' : col === '#00e5ff' ? 'rgba(0,229,255,A)' : 'rgba(182,255,0,A)', .3);
      if (!rest) { g.fillStyle = col; for (let i = 1; i < 6; i++) { const tt = t - i * .08, [qx, qy] = R.P(.5 + Math.sin(tt * .31 + seed) * .38 + Math.sin(tt * .77 + seed * 2) * .06, .45 + Math.sin(tt * .53 + seed) * .25, .45 + Math.sin(tt * .41 + seed * 3) * .3); g.globalAlpha = .5 - i * .08; g.beginPath(); g.arc(qx, qy, (1.4 - i * .2) * s, 0, 7); g.fill(); } g.globalAlpha = 1; }
    };
    // it glows, so it goes on top of the inked layer
    const T0 = g.getTransform(); if (window.RS && RS.post) RS.post.push((gg) => { gg.setTransform(T0); draw(gg); }); else draw(g);
  });

  // ---------------------------------------------------------------- cube light
  set('cubelight', function (g, R, b, o) {
    const { p, s } = dStand(R, b, o), t = o.t || 0, v = (o.it.variant || 0) % 2, h = v ? (t * 25) % 360 : 40, c = (l) => `hsl(${h},85%,${l}%)`;
    g.save(); g.translate(p[0], p[1]); g.scale(s, s);
    INK.floor(g, 0, 0, 9, 2.2, .42);
    const e = 7, top = [[0, -16], [e, -12.5], [0, -9], [-e, -12.5]], Lf = [[-e, -12.5], [0, -9], [0, 0], [-e, -3.5]], Rf = [[0, -9], [e, -12.5], [e, -3.5], [0, 0]];
    // frosted acrylic: glowing faces, brighter at their centres, a darker frame of the inner edges and a hard glint
    const face = (pp, l, l2) => { const f = poly(g, pp); INK.fill(g, f, c(l)); INK.inside(g, f, () => { const cx = pp.reduce((a, q) => a + q[0], 0) / 4, cy = pp.reduce((a, q) => a + q[1], 0) / 4; g.fillStyle = c(l2); g.beginPath(); g.ellipse(cx, cy, 2.6, 2.6, 0, 0, 7); g.fill(); g.strokeStyle = c(l - 22); g.lineWidth = 1.3; f(); g.stroke(); }); };
    face(Lf, 62, 80); face(Rf, 46, 62); face(top, 84, 95);
    [Lf, Rf, top].forEach((pp) => L(g, poly(g, pp), .6));
    INK.spec(g, [[-5.6, -11.6], [-4.8, -11.2], [-4.8, -5.6], [-5.6, -6]], .9);
    // the base plinth with its little cable
    INK.cable(g, [[5, -.6], [9, .4], [12, .4]], .7, '#1b1b22');
    g.restore();
    glow(g, p[0], p[1] - 8 * s, 34 * s, `hsla(${h},85%,65%,A)`, .35); o.lamps.push([p[0], p[1] - 8 * s, 40 * s]);
  });
})();
