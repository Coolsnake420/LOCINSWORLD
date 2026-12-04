// Inked room pieces, group 3: the soft and living things in the house (beanbag, rug, floor lamp, big plant, snack
// table, record player, fish tank, trinket cabinet, little tree, campfire). Box-built furniture gets its inking
// from the box primitive (ink.js); these are drawn by hand. Same sizes, spots, lamps and motion as before.
(function () {
  if (typeof ITEMS === 'undefined' || !window.INK) return;
  const { K } = INK, L = (g, path, w) => INK.line(g, path, w), hsh = (i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const set = (k, fn) => { if (ITEMS[k]) ITEMS[k].draw = fn; };
  const sh = (c, k) => ishade(c, k);

  // ---------------------------------------------------------------- beanbag
  set('beanbag', function (g, R, b, o) {
    const { u0, u1, z0, z1 } = b, p = R.P((u0 + u1) / 2, 1, (z0 + z1) / 2), s = R.S((z0 + z1) / 2), c = o.it.col || '#ff6a00';
    g.save(); g.translate(p[0], p[1]); g.scale(s, s);
    INK.floor(g, 1, 0, 19, 5, .42);
    const bag = () => { g.beginPath(); g.moveTo(-18, 0); g.bezierCurveTo(-20, -16, -4, -24, 6, -18); g.bezierCurveTo(18, -14, 20, -4, 16, 0); g.quadraticCurveTo(0, 2, -18, 0); g.closePath(); };
    INK.fill(g, bag, c);
    INK.inside(g, bag, () => {
      // vinyl: the dent where you sit, the slumped right side in hard shade, a sharp sheen on the top roll
      g.fillStyle = sh(c, -.28); g.beginPath(); g.moveTo(4, -18); g.bezierCurveTo(16, -14, 21, -4, 17, 1); g.lineTo(2, 2); g.bezierCurveTo(10, -4, 10, -12, 4, -18); g.fill();
      INK.hatch(g, 6, -18, 20, 2, 1.1, -1.1, .25, 'rgba(14,6,18,.5)', 4);
      g.fillStyle = sh(c, -.14); g.beginPath(); g.ellipse(-2, -9, 8, 3.4, -.1, 0, 7); g.fill();
      g.strokeStyle = 'rgba(14,6,18,.6)'; g.lineWidth = .5; g.beginPath(); g.moveTo(-10, -10); g.quadraticCurveTo(-2, -4.6, 7, -9); g.stroke(); g.beginPath(); g.moveTo(-14, -3); g.quadraticCurveTo(-11, -7, -12, -12); g.stroke(); g.beginPath(); g.moveTo(9, -3); g.quadraticCurveTo(12, -8, 10, -14); g.stroke();
      g.fillStyle = sh(c, .25); g.beginPath(); g.ellipse(-8, -15, 7, 2.2, -.35, 0, 7); g.fill(); INK.spec(g, [[-13, -14], [-6, -18.6], [-4.6, -18], [-11.4, -13.4]], .9);
      g.strokeStyle = 'rgba(14,6,18,.5)'; g.lineWidth = .3; g.setLineDash([.8, .7]); g.beginPath(); g.moveTo(-17, -1.2); g.quadraticCurveTo(0, 1, 15.5, -1.2); g.stroke(); g.setLineDash([]);
      INK.wear(g, -18, -20, 36, 20, 8, 3);
    });
    L(g, bag, .9);
    g.restore();
  });

  // ---------------------------------------------------------------- rug
  set('rug', function (g, R, b, o) {
    const { u0, u1, z0, z1 } = b, P = R.P, c = o.it.col || '#c65a2e', q = [P(u0, 1, z0), P(u1, 1, z0), P(u1, 1, z1), P(u0, 1, z1)];
    const poly = (pp) => () => { g.beginPath(); pp.forEach((v, i) => (i ? g.lineTo(...v) : g.moveTo(...v))); g.closePath(); };
    const rect = (k) => [P(u0 + (u1 - u0) * k * .5, 1, z0 + (z1 - z0) * k * .5), P(u1 - (u1 - u0) * k * .5, 1, z0 + (z1 - z0) * k * .5), P(u1 - (u1 - u0) * k * .5, 1, z1 - (z1 - z0) * k * .5), P(u0 + (u1 - u0) * k * .5, 1, z1 - (z1 - z0) * k * .5)];
    const all = poly(q);
    INK.fill(g, all, c);
    INK.inside(g, all, () => {
      for (let i = 1; i < 5; i++) INK.fill(g, poly(rect(i / 5)), i % 2 ? '#f2e6cf' : sh(c, -.12 * i));
      // a woven diamond border and the knots of the pile
      const [a, b2] = [q[0], q[1]], n = 22; g.fillStyle = sh(c, -.35); for (let i = 0; i < n; i++) { const k = (i + .5) / n, x = a[0] + (b2[0] - a[0]) * k, y = a[1] + 2; g.beginPath(); g.moveTo(x, y - 1); g.lineTo(x + 1.6, y); g.lineTo(x, y + 1); g.lineTo(x - 1.6, y); g.closePath(); g.fill(); }
      const ys = Math.min(q[0][1], q[1][1]), ye = Math.max(q[2][1], q[3][1]), xs = Math.min(q[0][0], q[3][0]), xe = Math.max(q[1][0], q[2][0]);
      g.fillStyle = 'rgba(14,6,18,.12)'; for (let y = ys; y < ye; y += 1.4) for (let x = xs + (((y - ys) / 1.4) % 2) * .7; x < xe; x += 1.4) g.fillRect(x, y, .45, .45);
      // a shadow strip along the back edge where it lifts a touch, wear in the middle
      g.fillStyle = 'rgba(14,6,22,.18)'; g.fillRect(xs, ye - 2, xe - xs, 2);
      INK.wear(g, xs, ys, xe - xs, ye - ys, 18, 7, 'rgba(255,250,235,.4)');
    });
    L(g, all, .7);
    g.lineCap = 'round'; for (let i = 0; i <= 16; i++) { const a = P(u0 + (u1 - u0) * i / 16, 1, z0); g.strokeStyle = K; g.lineWidth = .9; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(a[0] + (hsh(i) - .5), a[1] + 2.6); g.stroke(); g.strokeStyle = '#f2e6cf'; g.lineWidth = .5; g.stroke(); }
  });

  // ---------------------------------------------------------------- floor lamp
  set('lamp', function (g, R, b, o) {
    const { u0, u1, z0, z1 } = b, p = R.P((u0 + u1) / 2, 1, (z0 + z1) / 2), s = R.S((z0 + z1) / 2), c = o.it.col || '#f2e2c2';
    g.save(); g.translate(p[0], p[1]); g.scale(s, s);
    INK.floor(g, 0, 0, 8, 2.2, .42);
    const base = () => { g.beginPath(); g.ellipse(0, -.6, 7, 2, 0, 0, 7); }; INK.fill(g, base, '#2a2a30'); INK.inside(g, base, () => { g.fillStyle = '#5a5a66'; g.beginPath(); g.ellipse(-2, -1.2, 3.4, .7, 0, 0, 7); g.fill(); }); L(g, base, .6);
    const pole = () => { g.beginPath(); g.rect(-.9, -54, 1.8, 53.5); }; INK.fill(g, pole, '#3a3a44'); INK.inside(g, pole, () => { g.fillStyle = '#9a9aa8'; g.fillRect(-.6, -54, .5, 54); }); L(g, pole, .5);
    const knob = () => { g.beginPath(); g.ellipse(0, -30, 1.6, 1.2, 0, 0, 7); }; INK.fill(g, knob, '#5a5a66'); L(g, knob, .4);
    // a pleated drum shade: each pleat ruled, the inside glowing, a hard shadow down its right side
    const top = -64, shade = () => { g.beginPath(); g.moveTo(-6, top); g.lineTo(6, top); g.lineTo(10, top + 13); g.lineTo(-10, top + 13); g.closePath(); };
    INK.fill(g, shade, c);
    INK.inside(g, shade, () => { g.fillStyle = sh(c, -.22); g.beginPath(); g.moveTo(2, top); g.lineTo(6, top); g.lineTo(10, top + 13); g.lineTo(4, top + 13); g.closePath(); g.fill();
      for (let i = -6; i <= 6; i++) { g.strokeStyle = 'rgba(80,60,30,.45)'; g.lineWidth = .3; g.beginPath(); g.moveTo(i, top); g.lineTo(i * 1.65, top + 13); g.stroke(); }
      if (o.night) { g.fillStyle = 'rgba(255,240,200,.5)'; g.fillRect(-10, top + 9, 20, 4); } g.fillStyle = 'rgba(14,6,22,.3)'; g.fillRect(-10, top, 20, 1); });
    L(g, shade, .7);
    g.restore();
    o.lamps.push([p[0], p[1] - 52 * s, 70 * s]);
  });

  // ---------------------------------------------------------------- big plant
  set('plant', function (g, R, b, o) {
    const { u0, u1, z0, z1 } = b, p = R.P((u0 + u1) / 2, 1, (z0 + z1) / 2), s = R.S((z0 + z1) / 2), pot = o.it.col || '#c26a43', t = o.t || 0;
    g.save(); g.translate(p[0], p[1]); g.scale(s, s);
    INK.floor(g, 2, 0, 12, 3, .42);
    // leaves: long ribbed paddles, each inked with a midrib, a hard shadow half and a sharp sheen; back ones darker
    const leaves = [[-.2, 22, '#3a7048'], [-.9, 26, '#3f7a4c'], [.85, 27, '#3f7a4c'], [-.45, 34, '#4f8f5a'], [.4, 33, '#4f8f5a'], [0, 40, '#5aa069']];
    leaves.forEach(([a0, Ln, cc], i) => { const a = a0 + Math.sin(t * .7 + i) * .02; g.save(); g.translate(0, -16); g.rotate(a);
      g.strokeStyle = K; g.lineWidth = 1.3; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -Ln * .55); g.stroke(); g.strokeStyle = '#4a7a40'; g.lineWidth = .6; g.stroke();
      const leaf = () => { g.beginPath(); g.moveTo(0, -Ln * .38); g.bezierCurveTo(-7, -Ln * .5, -6, -Ln * .95, 0, -Ln * 1.04); g.bezierCurveTo(6, -Ln * .95, 7, -Ln * .5, 0, -Ln * .38); g.closePath(); };
      INK.fill(g, leaf, cc); INK.inside(g, leaf, () => { g.fillStyle = sh(cc, -.3); g.fillRect(0, -Ln * 1.1, 8, Ln); INK.hatch(g, 1, -Ln * 1.05, 7, -Ln * .38, .9, -1.2, .2, 'rgba(10,30,10,.45)', i);
        g.strokeStyle = 'rgba(14,30,10,.45)'; g.lineWidth = .3; for (let k = 1; k < 6; k++) { const y = -Ln * (.42 + k * .1); g.beginPath(); g.moveTo(0, y + 1); g.quadraticCurveTo(-3, y, -5.6, y - 1.6); g.moveTo(0, y + 1); g.quadraticCurveTo(3, y, 5.6, y - 1.6); g.stroke(); }
        g.strokeStyle = 'rgba(230,255,220,.7)'; g.lineWidth = .45; g.beginPath(); g.moveTo(0, -Ln * .4); g.lineTo(0, -Ln * 1); g.stroke(); INK.spec(g, [[-3.6, -Ln * .55], [-2.8, -Ln * .55], [-2.6, -Ln * .85], [-3.4, -Ln * .82]], .55); });
      L(g, leaf, .55); g.restore(); });
    // a glazed pot with a rolled rim and soil
    const potP = () => { g.beginPath(); g.moveTo(-9, -16); g.lineTo(9, -16); g.lineTo(7, 0); g.lineTo(-7, 0); g.closePath(); };
    INK.fill(g, potP, pot); INK.inside(g, potP, () => { INK.cyl(g, -9, 9, -16, 0, { base: pot, lite: sh(pot, .25), hi: sh(pot, .45), shad: sh(pot, -.3), deep: sh(pot, -.5), rim: sh(pot, -.15) }); INK.grime(g, -9, -16, 18, 16, 16, 5); INK.wear(g, -9, -16, 18, 16, 6, 3); });
    L(g, potP, .8);
    const rim = () => { g.beginPath(); g.rect(-10, -18.4, 20, 3); }; INK.fill(g, rim, sh(pot, .12)); INK.inside(g, rim, () => { g.fillStyle = sh(pot, -.25); g.fillRect(4, -18.4, 6, 3); g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(-9, -18, 9, .5); }); L(g, rim, .6);
    g.restore();
  });

  // ---------------------------------------------------------------- snack table
  set('snacks', function (g, R, b, o) {
    const { u0, u1, z0, z1 } = b, H = (px) => 1 - px / R.h, c = o.it.col || '#e9c46a';
    rShadow(g, R, u0, u1, z0, z1, .3);
    [[u0 + .01, z0 + .02], [u1 - .02, z0 + .02], [u0 + .01, z1 - .03], [u1 - .02, z1 - .03]].forEach(([u, z]) => iBox(g, R, u, u + .012, H(24), 1, z, z + .015, '#5a3a24', { mat: 'wood' }));
    iBox(g, R, u0, u1, H(26), H(23), z0, z1, c, { mat: 'wood' });
    const at = (u, z) => R.P(u0 + (u1 - u0) * u, H(26), z0 + (z1 - z0) * z), s = R.S((z0 + z1) / 2);
    const local = (pp, fn) => { g.save(); g.translate(pp[0], pp[1]); g.scale(s, s); fn(); g.restore(); };
    // a fruit bowl: each fruit round and lit, with its own stalk or leaf
    local(at(.3, .5), () => { const bowl = () => { g.beginPath(); g.ellipse(0, -1, 8, 2.6, 0, 0, 7); }; INK.fill(g, bowl, '#f6efe2'); INK.inside(g, bowl, () => { g.fillStyle = '#cfc4ae'; g.fillRect(2, -4, 8, 6); }); L(g, bowl, .5);
      [['#d6455d', -4, -3], ['#5aa069', 4, -3], ['#f2c14e', 0, -4.5], ['#ff9ad5', -1, -6.5]].forEach(([fc, dx, dy], i) => { const f = () => { g.beginPath(); g.arc(dx, dy, 2.6, 0, 7); }; INK.fill(g, f, fc); INK.inside(g, f, () => { g.fillStyle = sh(fc, -.3); g.beginPath(); g.arc(dx + 1.4, dy + 1, 2.6, 0, 7); g.fill(); }); INK.spec(g, [[dx - 1.4, dy - .8], [dx - .8, dy - 1.6], [dx - .4, dy - 1.4], [dx - 1, dy - .6]], .9); L(g, f, .45);
        g.strokeStyle = K; g.lineWidth = .4; g.beginPath(); g.moveTo(dx, dy - 2.4); g.lineTo(dx + .5, dy - 3.6); g.stroke(); if (i === 1) { g.fillStyle = '#3f7a4c'; g.beginPath(); g.ellipse(dx + 1.4, dy - 3.4, 1.2, .5, -.5, 0, 7); g.fill(); } }); });
    // a popcorn box with red stripes and fluffy kernels
    local(at(.72, .4), () => { const box = () => { g.beginPath(); g.moveTo(-4, 0); g.lineTo(-5, -12); g.lineTo(5, -13); g.lineTo(4, 0); g.closePath(); }; INK.fill(g, box, '#ffffff'); INK.inside(g, box, () => { g.fillStyle = '#e0302a'; for (let i = -5; i < 6; i += 3) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i - .3, -13); g.lineTo(i + 1.5, -13); g.lineTo(i + 1.6, 0); g.fill(); } g.fillStyle = 'rgba(14,6,22,.3)'; g.fillRect(1.6, -13, 4, 13); }); L(g, box, .6);
      for (let i = 0; i < 9; i++) { const x = -4 + hsh(i) * 8, y = -13.5 - hsh(i * 3) * 3; const k = () => { g.beginPath(); g.arc(x, y, 1.3, 0, 7); }; INK.fill(g, k, i % 3 ? '#fff6d8' : '#ffe08a'); L(g, k, .25); } });
    // a soda can
    local(at(.88, .75), () => { const can = () => { g.beginPath(); g.rect(-1.8, -7, 3.6, 7); }; INK.fill(g, can, '#2f9fd6'); INK.inside(g, can, () => { INK.cyl(g, -1.8, 1.8, -7, 0, { base: '#2f9fd6', lite: '#8ad6ff', hi: '#ffffff', shad: '#14608a', deep: '#0a3a5a' }); g.fillStyle = '#ffffff'; g.fillRect(-1.8, -4.4, 3.6, .7); }); L(g, can, .45); const top = () => { g.beginPath(); g.ellipse(0, -7, 1.8, .6, 0, 0, 7); }; INK.fill(g, top, '#d9d4cb'); L(g, top, .3); });
    // a pink-frosted donut
    local(at(.55, .85), () => { const d = () => { g.beginPath(); g.ellipse(0, -1, 4, 1.8, 0, 0, 7); }; INK.fill(g, d, '#c8865a'); INK.inside(g, d, () => { g.fillStyle = '#f4b6c8'; g.beginPath(); g.ellipse(0, -1.5, 3.8, 1.5, 0, 0, 7); g.fill(); ['#ffe14d', '#39d353', '#00c8ff', '#ffffff'].forEach((cc, i) => { g.fillStyle = cc; g.fillRect(-2.6 + i * 1.6, -2 + (i % 2) * .7, .7, .3); }); }); g.fillStyle = '#5a3a24'; g.beginPath(); g.ellipse(0, -1.5, 1, .4, 0, 0, 7); g.fill(); L(g, d, .45); });
  });

  // ---------------------------------------------------------------- record player
  set('records', function (g, R, b, o) {
    const { u0, u1, z0, z1 } = b, H = (px) => 1 - px / R.h, du = u1 - u0, c = o.it.col || '#5a3b24', t = o.t || 0;
    rShadow(g, R, u0, u1, z0, z1, .35);
    const f = iBox(g, R, u0, u1, H(26), 1, z0, z1, c, { grad: true, mat: 'wood' });
    onQuad(g, f, (x, y, w, h) => { for (let i = 0; i < 9; i++) { const bx = x + 3 + i * (w - 6) / 9, bw = (w - 6) / 9 - .6; g.fillStyle = BOOKC[(i * 5) % BOOKC.length]; g.fillRect(bx, y + 4, bw, h - 7); g.fillStyle = 'rgba(14,6,22,.35)'; g.fillRect(bx + bw * .6, y + 4, bw * .4, h - 7); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(bx + .3, y + 4, .4, h - 7); g.strokeStyle = K; g.lineWidth = .35; g.strokeRect(bx, y + 4, bw, h - 7); } });
    const p = R.P(u0 + du * .45, H(26), (z0 + z1) / 2), s = R.S((z0 + z1) / 2);
    g.save(); g.translate(p[0], p[1]); g.scale(s, s);
    const plat = () => { g.beginPath(); g.ellipse(0, -1.5, 14, 4, 0, 0, 7); }; INK.fill(g, plat, '#c8c2b8'); INK.inside(g, plat, () => { g.fillStyle = '#e9e4dc'; g.beginPath(); g.ellipse(-1, -2, 13, 3.4, 0, 0, 7); g.fill(); }); L(g, plat, .5);
    // the record: grooves catching the light in two arcs that turn with it, the label, the spindle
    const rec = () => { g.beginPath(); g.ellipse(0, -2.5, 11, 3.2, 0, 0, 7); }; INK.fill(g, rec, '#111116');
    INK.inside(g, rec, () => { for (let r = 3.6; r < 11; r += .9) { g.strokeStyle = 'rgba(255,255,255,.06)'; g.lineWidth = .3; g.beginPath(); g.ellipse(0, -2.5, r, r * .29, 0, 0, 7); g.stroke(); }
      g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = .9; for (const a of [t * 4, t * 4 + Math.PI]) { g.beginPath(); g.ellipse(0, -2.5, 8, 2.3, 0, a, a + .7); g.stroke(); } });
    L(g, rec, .5);
    const lab = () => { g.beginPath(); g.ellipse(0, -2.5, 3, 1, 0, 0, 7); }; INK.fill(g, lab, '#ff2fd2'); L(g, lab, .3); g.fillStyle = '#ddd'; g.beginPath(); g.arc(0, -2.6, .4, 0, 7); g.fill();
    // the tone arm: a counterweight, a chrome arm, the headshell resting on the record
    const cw = () => { g.beginPath(); g.ellipse(13.4, -4.6, 1.8, 1.4, 0, 0, 7); }; INK.fill(g, cw, '#5a5a66'); L(g, cw, .35);
    g.lineCap = 'round'; g.strokeStyle = K; g.lineWidth = 1.5; g.beginPath(); g.moveTo(13, -3); g.quadraticCurveTo(9, -5, 6, -4); g.stroke(); g.strokeStyle = '#dfe4ea'; g.lineWidth = .7; g.stroke();
    const hs = () => { g.beginPath(); g.rect(4.4, -4.8, 2.2, 1.6); }; INK.fill(g, hs, '#2a2a30'); L(g, hs, .3);
    // music notes, drawn as notes (stems and flags)
    for (let i = 0; i < 2; i++) { const k = (t * .4 + i * .5) % 1, nx = -8 + k * 6, ny = -10 - k * 16; g.globalAlpha = 1 - k; g.fillStyle = '#ffe14d'; g.strokeStyle = K; g.lineWidth = .4;
      g.beginPath(); g.ellipse(nx, ny, 1.4, 1, -.4, 0, 7); g.fill(); g.stroke(); g.lineWidth = .6; g.beginPath(); g.moveTo(nx + 1.2, ny - .3); g.lineTo(nx + 1.2, ny - 5.6); g.quadraticCurveTo(nx + 3.4, ny - 4.6, nx + 3, ny - 2.6); g.stroke(); g.strokeStyle = '#ffe14d'; g.lineWidth = .3; g.stroke(); }
    g.globalAlpha = 1; g.restore();
  });

  // ---------------------------------------------------------------- fish tank
  set('fishtank', function (g, R, b, o) {
    const { u0, u1, z0, z1 } = b, H = (px) => 1 - px / R.h, t = o.t || 0;
    rShadow(g, R, u0, u1, z0, z1, .35);
    iBox(g, R, u0, u1, H(20), 1, z0, z1, o.it.col || '#2a2a30', { grad: true, mat: 'metal' });
    const tank = quad(R, u0 + .004, u1 - .004, H(46), H(20), z0 + .02);
    const tp = () => { g.beginPath(); tank.forEach((v, i) => (i ? g.lineTo(...v) : g.moveTo(...v))); g.closePath(); };
    INK.fill(g, tp, '#3aa8d8');
    onQuad(g, tank, (x, y, w, h) => {
      g.fillStyle = '#6cd2f4'; g.fillRect(x, y, w, h * .4); g.fillStyle = '#1e7ab0'; g.fillRect(x, y + h * .72, w, h * .28);
      // god-rays from the lid light
      for (let i = 0; i < 4; i++) { g.fillStyle = 'rgba(255,255,255,.08)'; g.beginPath(); g.moveTo(x + w * (.1 + i * .24), y); g.lineTo(x + w * (.18 + i * .24), y); g.lineTo(x + w * (.1 + i * .24), y + h); g.lineTo(x + w * (.0 + i * .24), y + h); g.closePath(); g.fill(); }
      // gravel, a rock arch, weed swaying
      for (let i = 0; i < 40; i++) { g.fillStyle = ['#e9d6a8', '#c8a878', '#f4e8c8', '#8a6a4a'][i % 4]; g.beginPath(); g.ellipse(x + hsh(i) * w, y + h - 1 - hsh(i * 3) * 4, .9, .6, 0, 0, 7); g.fill(); }
      const rock = () => { g.beginPath(); g.moveTo(x + w * .55, y + h - 2); g.quadraticCurveTo(x + w * .58, y + h * .55, x + w * .68, y + h * .56); g.quadraticCurveTo(x + w * .78, y + h * .58, x + w * .8, y + h - 2); g.lineTo(x + w * .74, y + h - 2); g.quadraticCurveTo(x + w * .7, y + h * .72, x + w * .62, y + h - 2); g.closePath(); };
      INK.fill(g, rock, '#7a7468'); INK.inside(g, rock, () => { g.fillStyle = '#4a4640'; g.fillRect(x + w * .68, y + h * .5, w * .14, h * .5); }); L(g, rock, .5);
      [.2, .4].forEach((k, i) => { g.lineCap = 'round'; for (const [ww, cc] of [[2, K], [1.2, '#3f8a57']]) { g.strokeStyle = cc; g.lineWidth = ww; g.beginPath(); g.moveTo(x + w * k, y + h - 3); for (let j = 1; j < 6; j++) g.lineTo(x + w * k + Math.sin(t * 2 + j + i) * 2, y + h - 3 - j * h * .12); g.stroke(); } });
      // the fish: inked bodies with fins, a stripe, an eye with a glint
      [['#ff6a00', .3, 1], ['#ffe14d', .6, -1], ['#ff2fd2', .45, 1]].forEach(([fc, yy, dir], i) => { const fx = x + w * (.5 + .38 * Math.sin(t * (.6 + i * .2) + i * 2)), fy = y + h * yy + Math.sin(t * 1.5 + i) * 2, f2 = Math.cos(t * (.6 + i * .2) + i * 2) > 0 ? 1 : -1;
        g.save(); g.translate(fx, fy); g.scale(f2, 1);
        const tail = () => { g.beginPath(); g.moveTo(-3, 0); g.lineTo(-6, -2.2 + Math.sin(t * 9 + i) * .4); g.lineTo(-5.2, 0); g.lineTo(-6, 2.2 - Math.sin(t * 9 + i) * .4); g.closePath(); }; INK.fill(g, tail, fc); L(g, tail, .35);
        const body = () => { g.beginPath(); g.ellipse(0, 0, 3.6, 2.1, 0, 0, 7); }; INK.fill(g, body, fc); INK.inside(g, body, () => { g.fillStyle = 'rgba(14,6,22,.35)'; g.fillRect(-4, .4, 8, 2); g.fillStyle = '#ffffff'; g.fillRect(-.6, -2.2, .9, 4.4); }); L(g, body, .4);
        g.fillStyle = '#fff'; g.beginPath(); g.arc(1.8, -.4, .7, 0, 7); g.fill(); g.fillStyle = K; g.beginPath(); g.arc(2, -.4, .4, 0, 7); g.fill(); g.restore(); });
      for (let i = 0; i < 6; i++) { const k = (t * .5 + i / 6) % 1, bx = x + w * .84 + Math.sin(k * 9) * .8, by = y + h * (1 - k); g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = .3; g.beginPath(); g.arc(bx, by, .5 + k * .5, 0, 7); g.stroke(); }
      // the glass front: a dark refraction edge and hard reflections
      g.strokeStyle = 'rgba(10,40,60,.6)'; g.lineWidth = 2; g.strokeRect(x, y, w, h); INK.spec(g, [[x + 2, y + 2], [x + w * .1, y + 2], [x + w * .03, y + h - 2], [x + 2, y + h - 2]], .3); INK.spec(g, [[x + w * .13, y + 2], [x + w * .15, y + 2], [x + w * .07, y + h - 2], [x + w * .05, y + h - 2]], .45);
      g.fillStyle = 'rgba(255,255,255,.8)'; g.fillRect(x, y + h * .4 - .3, w, .5);
    });
    L(g, tp, .8);
    // the lid with its light strip
    const lid = quad(R, u0, u1, H(48), H(46), z0 + .01); rFill(g, lid, '#2a2a30', K, .7);
    glow(g, (tank[0][0] + tank[1][0]) / 2, (tank[0][1] + tank[2][1]) / 2, 40 * R.S(z0), 'rgba(80,200,255,A)', .14);
  });

  // ---------------------------------------------------------------- trinket cabinet
  set('cabinet', function (g, R, b, o) {
    const { u0, u1, v0, z0, z1 } = b, c = o.it.col || '#3a2a4a';
    rShadow(g, R, u0, u1, z0, z1, .4);
    const back = quad(R, u0, u1, v0, 1, z1 - .01); rFill(g, back, sh(c, -.3));
    const f = quad(R, u0, u1, v0, 1, z0), [a, bb, , d] = f, x = a[0], y = a[1], w = bb[0] - a[0], h = d[1] - a[1];
    g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); INK.hatch(g, x, y, x + w, y + h, 1.6, 1.1, .25, 'rgba(10,4,14,.35)', 3); const lg = g.createRadialGradient(x + w / 2, y + 6, 1, x + w / 2, y + 6, w * .9); lg.addColorStop(0, 'rgba(255,230,180,.35)'); lg.addColorStop(1, 'rgba(255,230,180,0)'); g.fillStyle = lg; g.fillRect(x, y, w, h); g.restore();
    // a lacquered frame: posts, crown and plinth, each cel-shaded and inked
    const part = (px, py, pw, ph) => { const pp = () => { g.beginPath(); g.rect(px, py, pw, ph); }; INK.fill(g, pp, c); INK.inside(g, pp, () => { g.fillStyle = sh(c, .25); g.fillRect(px, py, pw, Math.min(1, ph * .3)); g.fillStyle = sh(c, -.3); g.fillRect(px + pw * .6, py, pw * .4, ph); INK.wear(g, px, py, pw, ph, 3, px); }); L(g, pp, .6); };
    part(x, y, 3, h); part(x + w - 3, y, 3, h); part(x - 1, y - 1, w + 2, 5); part(x, y + h - 7, w, 7);
    for (let r = 0; r < 3; r++) { const sy = y + 4 + (r + 1) * (h - 11) / 3; const sp = () => { g.beginPath(); g.rect(x + 3, sy - 1.5, w - 6, 2); }; INK.fill(g, sp, sh(c, .15)); INK.inside(g, sp, () => { g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(x + 3, sy - 1.5, w - 6, .5); }); L(g, sp, .4);
      g.fillStyle = 'rgba(10,4,14,.4)'; g.fillRect(x + 3, sy + .5, w - 6, 1.6); for (let k = 0; k < 3; k++) o.spots.push({ x: x + 3 + (w - 6) * (k + .5) / 3, y: sy - 1, s: R.S(z0) * .8 }); }
    glow(g, x + w / 2, y + 6, w * .7, 'rgba(255,230,180,A)', .25);
    // the glass door: brass knob, hinges, a pair of hard reflections
    g.fillStyle = 'rgba(200,230,255,.1)'; g.fillRect(x + 3, y + 4, w - 6, h - 11);
    INK.spec(g, [[x + 6, y + h - 12], [x + 8, y + h - 12], [x + 18, y + 8], [x + 16, y + 8]], .4); INK.spec(g, [[x + 10, y + h - 12], [x + 10.6, y + h - 12], [x + 20.6, y + 8], [x + 20, y + 8]], .3);
    const knob = () => { g.beginPath(); g.arc(x + w - 6, y + h / 2, 1.4, 0, 7); }; INK.fill(g, knob, '#d8a84a'); L(g, knob, .4);
    for (const hy of [y + 8, y + h - 14]) { g.fillStyle = '#d8a84a'; g.fillRect(x + 2.4, hy, 1.4, 3); g.strokeStyle = K; g.lineWidth = .3; g.strokeRect(x + 2.4, hy, 1.4, 3); }
  });

  // ---------------------------------------------------------------- little tree
  set('tree', function (g, R, b, o) {
    const { u0, u1, z0, z1 } = b, H = (px) => 1 - px / R.h, du = u1 - u0, c = o.it.col || '#b5763d', t = o.t || 0;
    rShadow(g, R, u0 + du * .25, u1 - du * .25, z0, z1, .35);
    iBox(g, R, u0 + du * .25, u1 - du * .25, H(26), 1, z0, z1, c, { grad: true, mat: 'wood' });
    const p = R.P((u0 + u1) / 2, H(26), (z0 + z1) / 2), s = R.S((z0 + z1) / 2);
    g.save(); g.translate(p[0], p[1]); g.scale(s, s);
    // a tapering trunk of real bark (shared with the outdoor trees) forking into two boughs
    if (window.DT && DT.limb) { const rnd = DT.rngOf(17), bark = { mid: '#6b4a32', light: '#9a7050', hi: '#c49a70', dark: '#2a180c', crack: '#1a0e06', line: 'rgba(14,6,4,.7)' };
      DT.limb(g, [[0, 0], [-4, -30], [4, -60], [2, -92]], 6, 2.6, bark, rnd); DT.limb(g, [[-1, -48], [-12, -60], [-22, -80]], 3, 1.2, bark, rnd); DT.limb(g, [[3, -64], [14, -72], [24, -90]], 3, 1.2, bark, rnd); }
    // leaves: clumps of individual leaves, lit from the top left, inked round each clump
    const clump = (cx, cy, r, i) => { g.save(); g.fillStyle = '#2f4a22'; g.beginPath(); g.ellipse(cx + 1, cy + 1.5, r, r * .78, 0, 0, 7); g.fill(); g.restore();
      for (let k = 0; k < r * 4; k++) { const a = hsh(i * 31 + k) * 7, d = Math.sqrt(hsh(i * 17 + k * 3)) * r, x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d * .78, up = (cy - y) / r - (x - cx) / r * .3;
        g.fillStyle = up > .4 ? '#b8d47a' : up > -.1 ? '#7a9a4a' : '#4f6f3a'; g.save(); g.translate(x, y); g.rotate(hsh(k + i) * 6.28); g.beginPath(); g.ellipse(0, 0, 1.6, .9, 0, 0, 7); g.fill(); g.restore(); }
      g.save(); g.strokeStyle = K; g.lineWidth = .5; g.globalAlpha = .75; g.beginPath(); for (let k = 0; k <= 24; k++) { const a = k / 24 * 6.28, rr = r * (.92 + hsh(k + i * 5) * .14); g.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * .8); } g.closePath(); g.stroke(); g.restore(); };
    const sw = Math.sin(t * .8) * .8;
    [[-22, -86, 20], [24, -96, 22], [2, -112, 26], [-10, -100, 18], [14, -80, 16]].forEach(([dx, dy, r], i) => clump(dx + sw * (i % 2 ? 1 : -.6), dy + r * .4, r * .86, i + 3));
    g.restore();
  });

  // ---------------------------------------------------------------- campfire
  set('campfire', function (g, R, b, o) {
    const { u0, u1, z0, z1 } = b, p = R.P((u0 + u1) / 2, 1, (z0 + z1) / 2), s = R.S((z0 + z1) / 2), t = o.t || 0;
    g.save(); g.translate(p[0], p[1]); g.scale(s, s);
    INK.floor(g, 0, 0, 22, 6, .4);
    // stones: each a lumpy rock with a lit top, a hard shadow and a crack or two, glowing on the fire side
    const back = [], front = [];
    for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; (Math.sin(a) < 0 ? back : front).push([Math.cos(a) * 19, Math.sin(a) * 6, i]); }
    const stone = ([x, y, i]) => { const st = () => { g.beginPath(); for (let k = 0; k <= 10; k++) { const a = k / 10 * 6.28, r = 1 + (hsh(i * 9 + k) - .5) * .25; g.lineTo(x + Math.cos(a) * 5 * r, y + Math.sin(a) * 3.4 * r); } g.closePath(); };
      INK.fill(g, st, ['#9a9086', '#b3aa9b', '#857b70'][i % 3]); INK.inside(g, st, () => { g.fillStyle = 'rgba(14,6,22,.45)'; g.fillRect(x, y - 1, 6, 5); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(x - 4, y - 3.4, 4, 1.2); g.fillStyle = 'rgba(255,140,60,.35)'; g.beginPath(); g.ellipse(x * .7, y * .7, 3, 2, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(14,6,18,.5)'; g.lineWidth = .3; g.beginPath(); g.moveTo(x - 1, y - 2); g.lineTo(x + .6, y); g.lineTo(x + .2, y + 1.6); g.stroke(); });
      L(g, st, .5); };
    back.forEach(stone);
    // charred logs crossed in the middle, glowing at the ends
    [[-.5, '#6a4026'], [.5, '#4a2c18']].forEach(([a, c]) => { g.save(); g.translate(0, -2); g.rotate(a); const lg = () => { g.beginPath(); g.roundRect(-12, -2.4, 24, 4.8, 2.4); }; INK.fill(g, lg, c);
      INK.inside(g, lg, () => { g.fillStyle = '#1a0e06'; g.fillRect(-6, -2.4, 12, 4.8); g.fillStyle = 'rgba(255,120,40,.8)'; for (let k = 0; k < 7; k++) g.fillRect(-5 + k * 1.6, -1 + (k % 2), .9, .5); g.fillStyle = 'rgba(14,6,22,.4)'; g.fillRect(-12, .6, 24, 2); });
      L(g, lg, .5); const end = () => { g.beginPath(); g.ellipse(12, 0, 1.4, 2.4, 0, 0, 7); }; INK.fill(g, end, '#c89a6a'); INK.inside(g, end, () => { g.strokeStyle = '#6a4026'; g.lineWidth = .3; g.beginPath(); g.ellipse(12, 0, .7, 1.2, 0, 0, 7); g.stroke(); }); L(g, end, .3); g.restore(); });
    // flames: hard-edged cel tongues, red outside to white-hot in, flickering — drawn over the inking
    const T0 = g.getTransform(), fl = Math.sin(t * 13) * 1.2;
    const fire = (gg) => { gg.setTransform(T0);
      [['#d8301e', 1], ['#ff8a28', .72], ['#ffd860', .46], ['#fff8e0', .22]].forEach(([cc, k], j) => { gg.fillStyle = cc; gg.beginPath(); gg.moveTo(0, -(14 + 16 * k + fl * (1 + j * .3))); gg.bezierCurveTo(6 * k, -14 * k - 4, 10 * k, -6, 7 * k, -1); gg.quadraticCurveTo(0, 1, -7 * k, -1); gg.bezierCurveTo(-10 * k, -6, -6 * k, -14 * k - 4, 0, -(14 + 16 * k + fl * (1 + j * .3))); gg.fill(); });
      for (let i = 0; i < 3; i++) { const ph = (t * 1.6 + i / 3) % 1, x = Math.sin(i * 4 + t * 3) * 5, y = -14 - ph * 16; gg.fillStyle = `rgba(255,140,40,${1 - ph})`; gg.beginPath(); gg.moveTo(x, y - 3); gg.quadraticCurveTo(x + 1.6, y, x, y + 1); gg.quadraticCurveTo(x - 1.6, y, x, y - 3); gg.fill(); }
      for (let i = 0; i < 5; i++) { const k = (t * .8 + i / 5) % 1; gg.fillStyle = `rgba(255,220,120,${1 - k})`; gg.fillRect(Math.sin(i * 3 + k * 5) * 6, -(20 + k * 30), .9, .9); } };
    front.forEach(stone);
    if (window.RS && RS.post) RS.post.push(fire); else { g.save(); fire(g); g.restore(); }
    g.restore();
    o.lamps.push([p[0], p[1] - 10 * s, 90 * s]);
  });
})();
