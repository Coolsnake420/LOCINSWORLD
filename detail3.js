// Hand-drawn, detailed versions of the pool, the puddle lake, and the cosy pieces (couch, hammock, floor lamp, rug,
// monstera). Loaded after detail2.js. Static parts are painted once and reused; water, glows and swaying stay live.
(function () {
  if (typeof DT === 'undefined' || typeof DD === 'undefined' || typeof FURNITURE === 'undefined') return;
  const { put, rngOf } = DT, { box, shape, lin, cyl, speckle } = DD;
  const rad = (g, x, y, r, stops, fx = -.3, fy = -.35) => { const gr = g.createRadialGradient(x + r * fx, y + r * fy, r * .05, x, y, r); stops.forEach(([o, c]) => gr.addColorStop(o, c)); return gr; };

  // ---------------------------------------------------------------- the pool, Miami night
  const POOL_S = [[-124, -42], [124, -42], [140, -70], [-108, -70]];
  function paintPoolDeck(g) {
    const rnd = rngOf(81);
    // black glass tiles: each one a slightly different black with a reflection across it
    const deck = () => { g.beginPath(); g.moveTo(-160, 0); g.lineTo(160, 0); g.lineTo(176, -76); g.lineTo(-136, -76); g.closePath(); };
    shape(g, deck, lin(g, 0, -76, 0, 0, [[0, '#1a1430'], [1, '#07060c']]), 'rgba(0,0,0,.8)', .9);
    g.save(); deck(); g.clip();
    for (let r = 0; r < 5; r++) for (let i = -10; i <= 10; i++) { const y0 = -76 + r * 15.2, y1 = y0 + 15.2, sh = (y0 / -76) * 16, x0 = i * 17 + 16 - sh, x1 = x0 + 17;
      g.fillStyle = `rgba(${20 + rnd() * 18},${16 + rnd() * 14},${36 + rnd() * 24},.9)`; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y0); g.lineTo(x1 - 3.2, y1); g.lineTo(x0 - 3.2, y1); g.closePath(); g.fill();
      g.fillStyle = `rgba(255,140,220,${.03 + rnd() * .05})`; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0 + 6, y0); g.lineTo(x0 + 2, y1); g.lineTo(x0 - 3.2, y1); g.closePath(); g.fill(); }
    g.strokeStyle = 'rgba(0,0,0,.7)'; g.lineWidth = .5; for (let i = -10; i <= 10; i++) { g.beginPath(); g.moveTo(i * 17 + 16, -76); g.lineTo(i * 17, 0); g.stroke(); } for (let r = 1; r < 5; r++) { g.beginPath(); g.moveTo(-170, -76 + r * 15.2); g.lineTo(180, -76 + r * 15.2); g.stroke(); }
    g.restore();
    // the coping round the water: a thin bevelled stone edge
    g.beginPath(); POOL_S.forEach((q, i) => (i ? g.lineTo(...q) : g.moveTo(...q))); g.closePath(); g.strokeStyle = '#2a2440'; g.lineWidth = 4; g.stroke(); g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = 1; g.stroke();
    // a lounger: chrome frame, white slatted cushion
    g.lineCap = 'round';
    for (const [w, col] of [[3, '#3a3a44'], [1.6, '#e6eef4']]) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(-150, -6); g.lineTo(-150, -22); g.lineTo(-134, -22); g.lineTo(-126, -37); g.moveTo(-134, -22); g.lineTo(-134, -8); g.stroke(); }
    shape(g, () => { g.beginPath(); g.moveTo(-152, -25); g.lineTo(-134, -25); g.lineTo(-126, -40); g.lineTo(-122, -38); g.lineTo(-131, -21.5); g.lineTo(-152, -21.5); g.closePath(); }, lin(g, 0, -40, 0, -21, [[0, '#ffffff'], [1, '#c8c4d8']]), 'rgba(30,20,40,.5)', .5);
    // the chrome ladder hooked over the far edge
    for (const lx of [96, 106]) for (const [w, col] of [[3.4, '#2a2a34'], [1.8, '#dfe8f0'], [.6, '#ffffff']]) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(lx, -60); g.lineTo(lx + 2, -84); g.quadraticCurveTo(lx + 3, -92, lx - 5, -90); g.stroke(); }
    g.strokeStyle = '#c8d0da'; g.lineWidth = 1.2; for (const yy of [-66, -74]) { g.beginPath(); g.moveTo(96.6, yy); g.lineTo(106.6, yy); g.stroke(); }
  }
  function paintPalm(g) {
    // a royal palm, black against the glow but with its rings and fronds edged in neon light
    const trunk = () => { g.beginPath(); g.moveTo(-3.4, 0); g.quadraticCurveTo(-11, -60, 3.6, -118); g.lineTo(8.4, -118); g.quadraticCurveTo(-3.6, -60, 4.4, 0); g.closePath(); };
    trunk(); g.fillStyle = lin(g, -6, 0, 8, 0, [[0, '#0e0a18'], [.5, '#05040a'], [1, '#14101e']]); g.fill();
    g.save(); trunk(); g.clip(); for (let k = 0; k < 40; k++) { const y = -k * 2.9; g.strokeStyle = k % 2 ? 'rgba(0,229,255,.12)' : 'rgba(0,0,0,.6)'; g.lineWidth = .7; g.beginPath(); g.moveTo(-12, y); g.quadraticCurveTo(-2, y - 1.4, 10, y); g.stroke(); } g.restore();
    trunk(); g.strokeStyle = 'rgba(0,229,255,.55)'; g.lineWidth = .8; g.stroke();
  }
  function frond(c, a, len, t, k) {
    // a frond leaves the crown in direction a and arcs over under its own weight; its leaflets hang down from it
    const bx = 6, by = -118, d = [Math.cos(a), Math.sin(a)], sag = len * (.55 + .2 * Math.abs(d[0]));
    const P = (u) => [bx + d[0] * len * u, by + d[1] * len * u + sag * u * u];
    c.lineCap = 'round';
    for (let i = 2; i <= 22; i++) { const u = i / 22, [px, py] = P(u), [qx, qy] = P(Math.min(1, u + .02)), tx = qx - px, ty = qy - py, tl = Math.hypot(tx, ty) || 1, l = 10 * (1 - u * .5), sw = Math.sin(t * 1.3 + k + i * .3) * .6;
      for (const s of [-1, 1]) { const nx = -ty / tl * s, ny = tx / tl * s, ex = px + nx * l * .55 + tx / tl * l * .35 + sw, ey = py + Math.abs(ny) * l * .3 + l * .75;
        c.beginPath(); c.moveTo(px, py); c.quadraticCurveTo(px + nx * l * .45, py + ny * l * .2, ex, ey); c.strokeStyle = '#06050c'; c.lineWidth = 1.2 * (1 - u * .4); c.stroke(); } }
    c.beginPath(); for (let i = 0; i <= 22; i++) { const [px, py] = P(i / 22); i ? c.lineTo(px, py) : c.moveTo(px, py); } c.strokeStyle = '#05040a'; c.lineWidth = 1.6; c.stroke();
    c.strokeStyle = 'rgba(255,47,210,.6)'; c.lineWidth = .6; c.stroke();
  }
  function drawPool3(c, x, y, t = 0) {
    c.save(); c.translate(x, y); c.scale(OS, OS);
    const halo = c.createRadialGradient(10, -8, 10, 10, -8, 190); halo.addColorStop(0, 'rgba(255,110,60,.28)'); halo.addColorStop(.5, 'rgba(255,47,210,.12)'); halo.addColorStop(1, 'rgba(255,47,210,0)');
    c.fillStyle = halo; c.beginPath(); c.ellipse(10, -8, 190, 20, 0, 0, 7); c.fill();
    // the palm at the back corner, swaying gently
    c.save(); c.translate(128, -66); c.rotate(Math.sin(t * .7) * .03); put(c, box('palm', c, -14, -122, 30, 124, paintPalm));
    for (let k = 0; k < 9; k++) frond(c, -3.05 + k * .39 + Math.sin(t + k) * .04, 40 + (k % 3) * 6, t, k);
    c.restore();
    put(c, box('poolDeck', c, -162, -96, 340, 98, paintPoolDeck));
    // the water surface: lit from below, ripples drifting across, the palm reflected
    const S = POOL_S; c.beginPath(); S.forEach((q, i) => (i ? c.lineTo(...q) : c.moveTo(...q))); c.closePath();
    c.fillStyle = lin(c, -124, 0, 140, 0, [[0, '#08465a'], [.35, '#0e8494'], [.7, '#e0782a'], [1, '#ffa040']]); c.fill();
    c.save(); c.clip();
    const gl = c.createRadialGradient(80, -56, 4, 80, -56, 120); gl.addColorStop(0, 'rgba(255,210,130,.75)'); gl.addColorStop(1, 'rgba(255,140,60,0)'); c.fillStyle = gl; c.fillRect(-130, -72, 280, 32);
    // caustics: the bright web of light wobbling on the water
    for (let i = 0; i < 14; i++) { const yy = -69 + i * 2.1, ph = t * 1.4 + i * 1.7; c.strokeStyle = `rgba(210,255,255,${.12 + .1 * Math.sin(ph)})`; c.lineWidth = .7; c.beginPath(); for (let k = 0; k <= 40; k++) { const xx = -124 + k * 6.6 + (i / 14) * 16; c.lineTo(xx, yy + Math.sin(k * .9 + ph) * .9 + Math.sin(k * 2.3 - ph * 1.3) * .4); } c.stroke(); }
    c.fillStyle = 'rgba(0,0,0,.35)'; c.save(); c.translate(130, -66); c.scale(1, -.25); c.beginPath(); c.moveTo(-3, 0); c.quadraticCurveTo(-10, -60, 4, -118); c.lineTo(8, -118); c.quadraticCurveTo(-4, -60, 4, 0); c.fill(); c.restore();
    c.fillStyle = 'rgba(255,255,255,.22)'; c.beginPath(); c.ellipse(-60 + Math.sin(t * .5) * 6, -62, 26, 1.4, 0, 0, 7); c.fill();
    c.restore();
    // the glass front wall: looking into the lit water, light rays and bubbles
    c.save(); c.beginPath(); c.rect(-124, -42, 248, 36); c.clip();
    c.fillStyle = lin(c, -124, 0, 124, 0, [[0, '#06344a'], [.35, '#0d6a7a'], [.7, '#c45a1a'], [1, '#ff8a2a']]); c.fillRect(-124, -42, 248, 36);
    const g2 = c.createRadialGradient(80, -20, 4, 80, -20, 110); g2.addColorStop(0, 'rgba(255,200,110,.8)'); g2.addColorStop(1, 'rgba(255,120,40,0)'); c.fillStyle = g2; c.fillRect(-124, -42, 248, 36);
    for (let i = 0; i < 6; i++) { const rx = -110 + i * 44 + Math.sin(t * .6 + i) * 6; c.fillStyle = 'rgba(255,255,230,.06)'; c.beginPath(); c.moveTo(rx, -42); c.lineTo(rx + 10, -42); c.lineTo(rx + 2, -6); c.lineTo(rx - 10, -6); c.closePath(); c.fill(); }
    c.fillStyle = lin(c, 0, -42, 0, -6, [[0, 'rgba(255,255,255,0)'], [1, 'rgba(0,0,0,.35)']]); c.fillRect(-124, -42, 248, 36);
    for (let i = 0; i < 18; i++) { const bx = -110 + odHash(i) * 220, by = -6 - ((t * (8 + odHash(i + 3) * 10) + odHash(i + 9) * 40) % 38), r = 1 + odHash(i + 5) * 1.4;
      c.strokeStyle = 'rgba(220,255,255,.6)'; c.lineWidth = .5; c.beginPath(); c.arc(bx + Math.sin(t * 2 + i) * 1.5, by, r, 0, 7); c.stroke(); c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.arc(bx + Math.sin(t * 2 + i) * 1.5 - r * .35, by - r * .35, r * .3, 0, 7); c.fill(); }
    c.fillStyle = 'rgba(255,255,255,.12)'; c.beginPath(); c.moveTo(-90, -6); c.lineTo(-70, -42); c.lineTo(-58, -42); c.lineTo(-78, -6); c.fill(); c.beginPath(); c.moveTo(30, -6); c.lineTo(42, -42); c.lineTo(48, -42); c.lineTo(36, -6); c.fill();
    c.restore();
    c.strokeStyle = '#05040a'; c.lineWidth = 2.4; c.strokeRect(-124, -42, 248, 36); c.lineWidth = 1.4; c.beginPath(); for (const gx of [-62, 0, 62]) { c.moveTo(gx, -42); c.lineTo(gx, -6); } c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.18)'; c.lineWidth = .5; c.beginPath(); for (const gx of [-61, 1, 63]) { c.moveTo(gx, -41); c.lineTo(gx, -7); } c.stroke();
    // neon: pink round the water, teal along the glass, flickering a touch
    const fl = .85 + .15 * Math.sin(t * 13) * Math.sin(t * 3.1);
    c.save(); c.lineWidth = 2.4; c.shadowBlur = 14;
    c.shadowColor = '#ff2fd2'; c.strokeStyle = `rgba(255,100,225,${fl})`; c.beginPath(); S.forEach((q, i) => (i ? c.lineTo(...q) : c.moveTo(...q))); c.closePath(); c.stroke();
    c.shadowBlur = 0; c.strokeStyle = `rgba(255,220,250,${fl * .9})`; c.lineWidth = .8; c.stroke();
    c.shadowBlur = 14; c.shadowColor = '#00e5ff'; c.strokeStyle = 'rgba(120,250,255,.95)'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(-126, -4); c.lineTo(126, -4); c.stroke();
    c.shadowBlur = 0; c.strokeStyle = 'rgba(230,255,255,.95)'; c.lineWidth = .8; c.stroke(); c.restore();
    c.restore();
  }

  // ---------------------------------------------------------------- the puddle lake
  const PUD = { rx: 130, ry: 16, cy: -10 };
  const pudPath = (g, k = 0) => { g.beginPath(); for (let i = 0; i <= 60; i++) { const a = i / 60 * Math.PI * 2, r = 1 + .06 * Math.sin(a * 3 + 1) + .04 * Math.sin(a * 5); const px = Math.cos(a) * (PUD.rx + k) * r, py = PUD.cy + Math.sin(a) * (PUD.ry + k * .3) * r; i ? g.lineTo(px, py) : g.moveTo(px, py); } g.closePath(); };
  function paintPuddleEdge(g) {
    const rnd = rngOf(91);
    // the cut edge of the desktop, a thin sheet with a lit lip and a dark inner wall
    pudPath(g, 4); g.fillStyle = 'rgba(0,0,0,.28)'; g.fill();
    pudPath(g, 1.4); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 1.2; g.stroke();
    // pebbles: rounded and lit, with a wet sheen on the ones at the water's edge
    for (const [px, py, r] of [[-128, -4, 4], [-120, 0, 3], [-112, -1.5, 2.2], [122, -6, 5], [130, -1, 3], [114, -2, 2.4], [-60, 4, 2]]) {
      shape(g, () => { g.beginPath(); g.ellipse(px, py, r, r * .62, rnd() * .4, 0, 7); }, rad(g, px, py, r, [[0, '#d6d8dc'], [.5, '#8e939a'], [1, '#4a4e56']]), 'rgba(30,30,40,.4)', .4);
      g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.ellipse(px - r * .3, py - r * .3, r * .3, r * .14, 0, 0, 7); g.fill(); }
    // a reed clump: blades of different greens and two bulrush heads
    for (let i = 0; i < 9; i++) { const bx = 106 + i * 2.6, h = 26 + rnd() * 14, lean = (rnd() - .3) * 8;
      g.fillStyle = lin(g, bx - 1, 0, bx + 1, 0, [[0, '#2c5a34'], [.5, i % 2 ? '#6aa860' : '#4e8c4c'], [1, '#26502e']]); g.beginPath(); g.moveTo(bx - 1, -3); g.quadraticCurveTo(bx + lean * .3, -h * .6, bx + lean, -h); g.quadraticCurveTo(bx + lean * .3 + 1, -h * .6, bx + 1.2, -3); g.closePath(); g.fill(); }
    for (const [bx, by] of [[118, -36], [124, -31]]) { shape(g, () => { g.beginPath(); g.ellipse(bx, by, 2.2, 6.2, .2, 0, 7); }, lin(g, bx - 2, 0, bx + 2, 0, [[0, '#4a2e1a'], [.5, '#8a5a36'], [1, '#3a2010']]), null); g.strokeStyle = '#4a6a3a'; g.lineWidth = .6; g.beginPath(); g.moveTo(bx + .4, by - 6); g.lineTo(bx + 1.2, by - 10); g.stroke(); }
  }
  function drawPuddle3(c, x, y, t = 0) {
    c.save(); c.translate(x, y); c.scale(OS, OS);
    const { rx, ry, cy } = PUD;
    // the water, deep in the middle, with the sky's reflection and the inside wall of the hole
    pudPath(c, 0); c.fillStyle = lin(c, 0, cy - ry, 0, cy + ry, [[0, '#04101a'], [.45, '#0c3448'], [1, '#2a7c94']]); c.fill();
    c.save(); pudPath(c, 0); c.clip();
    c.fillStyle = 'rgba(0,0,0,.5)'; c.beginPath(); c.ellipse(0, cy - ry + 2, rx, 7, 0, 0, 7); c.fill();
    c.fillStyle = lin(c, -rx, 0, rx, 0, [[0, 'rgba(170,210,240,0)'], [.5, 'rgba(170,210,240,.18)'], [1, 'rgba(170,210,240,0)']]); c.fillRect(-rx, cy + 1, rx * 2, ry);
    for (let i = 0; i < 3; i++) { const ph = (t * .35 + i / 3) % 1; c.strokeStyle = `rgba(210,240,255,${.38 * (1 - ph)})`; c.lineWidth = .8; c.beginPath(); c.ellipse(40, cy + 4, 6 + ph * 40, (6 + ph * 40) * .22, 0, 0, 7); c.stroke(); c.strokeStyle = `rgba(0,20,30,${.25 * (1 - ph)})`; c.beginPath(); c.ellipse(40, cy + 4.6, 6 + ph * 40, (6 + ph * 40) * .22, 0, .3, 2.8); c.stroke(); }
    for (let i = 0; i < 6; i++) { const sx = -100 + i * 34 + Math.sin(t * .4 + i) * 4; c.fillStyle = 'rgba(255,255,255,.16)'; c.beginPath(); c.ellipse(sx, cy + 2 + (i % 2) * 3, 14, 1, 0, 0, 7); c.fill(); }
    c.restore();
    put(c, box('puddleEdge', c, -140, -52, 280, 64, paintPuddleEdge));
    // a lily pad with its notch and veins, and a flower
    c.save(); c.translate(-70, cy + 4);
    c.beginPath(); c.ellipse(0, 0, 14, 4, 0, .3, Math.PI * 2 - .1); c.lineTo(0, 0); c.closePath(); c.fillStyle = rad(c, 0, 0, 14, [[0, '#9ad874'], [.6, '#5aa24a'], [1, '#2e6a30']]); c.fill(); c.strokeStyle = 'rgba(20,50,20,.5)'; c.lineWidth = .5; c.stroke();
    c.strokeStyle = 'rgba(200,255,180,.35)'; c.lineWidth = .35; for (let k = 0; k < 9; k++) { const a = .5 + k * .62; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * 12, Math.sin(a) * 3.4); c.stroke(); }
    for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; c.fillStyle = k % 2 ? '#ffd6e6' : '#ff9ec4'; c.beginPath(); c.ellipse(3 + Math.cos(a) * 2, -3 + Math.sin(a) * 1.2, 2.2, 1.1, a, 0, 7); c.fill(); }
    c.fillStyle = '#ffd84a'; c.beginPath(); c.arc(3, -3.4, 1, 0, 7); c.fill();
    c.restore();
    // the rubber duck, bobbing, with its reflection
    const by = Math.sin(t * 2) * 1; c.save(); c.translate(30, cy + 2 + by);
    c.fillStyle = 'rgba(255,212,0,.25)'; c.beginPath(); c.ellipse(0, 4, 8, 1.6, 0, 0, 7); c.fill();
    shape(c, () => { c.beginPath(); c.ellipse(0, 0, 8, 5, 0, 0, 7); }, rad(c, 0, 0, 8.5, [[0, '#fff7a0'], [.5, '#ffd400'], [1, '#c88a00']]), 'rgba(80,50,0,.5)', .5);
    shape(c, () => { c.beginPath(); c.arc(5, -6, 4, 0, 7); }, rad(c, 5, -6, 4.3, [[0, '#fff7a0'], [.5, '#ffd400'], [1, '#c88a00']]), 'rgba(80,50,0,.5)', .5);
    shape(c, () => { c.beginPath(); c.moveTo(8.5, -6.4); c.quadraticCurveTo(12.4, -5.6, 8.5, -4.2); c.closePath(); }, '#ff7a00', 'rgba(80,30,0,.5)', .4);
    c.fillStyle = '#111'; c.beginPath(); c.arc(6, -7, .8, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(5.7, -7.3, .25, 0, 7); c.fill();
    c.restore();
    // the paper boat drifting across
    const bx = ((t * 6) % 160) - 80; c.save(); c.translate(bx * .6 + 60, cy - 4 + Math.sin(t * 1.5) * .8);
    shape(c, () => { c.beginPath(); c.moveTo(-7, 0); c.lineTo(7, 0); c.lineTo(4, 4); c.lineTo(-4, 4); c.closePath(); }, lin(c, 0, 0, 0, 4, [[0, '#ffffff'], [1, '#d8d4cc']]), 'rgba(40,40,40,.4)', .4);
    shape(c, () => { c.beginPath(); c.moveTo(-3, 0); c.lineTo(0, -7); c.lineTo(3, 0); c.closePath(); }, lin(c, -3, 0, 3, 0, [[0, '#ffffff'], [1, '#cfcac0']]), 'rgba(40,40,40,.4)', .4);
    c.strokeStyle = 'rgba(0,0,0,.12)'; c.lineWidth = .3; c.beginPath(); c.moveTo(0, -7); c.lineTo(0, 0); c.stroke();
    c.restore();
    c.restore();
  }

  // ---------------------------------------------------------------- velvet couch
  const VEL = { base: '#2d6669', light: '#5fa6a6', dark: '#123436' };
  function paintCouch(g) {
    const rnd = rngOf(101);
    // velvet has a bright sheen at the edges where the pile turns, and is dark where it faces you
    const velvet = (path, x0, y0, x1, y1) => { shape(g, path, lin(g, x0, y0, x1, y1, [[0, VEL.light], [.25, VEL.base], [.7, VEL.dark], [1, '#0a2224']]), 'rgba(6,20,22,.6)', .7);
      g.save(); path(); g.clip(); g.filter = 'blur(1.2px)'; path(); g.strokeStyle = 'rgba(170,230,225,.5)'; g.lineWidth = 2.4; g.stroke(); g.filter = 'none'; speckle(g, rnd, x0 - 60, y0 - 10, 140, y1 - y0 + 20, 140, ['rgba(255,255,255,.05)', 'rgba(0,0,0,.08)'], .2, .6); g.restore(); };
    for (const lx of [-50, 50]) shape(g, () => { g.beginPath(); g.moveTo(lx - 3, -7); g.lineTo(lx + 3, -7); g.lineTo(lx + 2, 0); g.lineTo(lx - 2, 0); g.closePath(); }, lin(g, lx - 3, 0, lx + 3, 0, [[0, '#3a2414'], [.5, '#8a5a3b'], [1, '#2a180c']]));
    velvet(() => { fRound(g, -54, -52, 108, 34, 14); }, 0, -52, 0, -18);
    // deep buttoned tufting: diamond pleats between the buttons
    for (let r = 0; r < 2; r++) for (let k = 0; k < 4; k++) { const bx = -33 + k * 22 + (r ? 11 : 0), by = -42 + r * 9; if (bx > 42) continue;
      g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = .9; g.beginPath(); g.moveTo(bx - 9, by - 4.5); g.quadraticCurveTo(bx - 4, by - 1, bx, by); g.quadraticCurveTo(bx + 4, by - 1, bx + 9, by - 4.5); g.moveTo(bx - 9, by + 4.5); g.quadraticCurveTo(bx - 4, by + 1, bx, by); g.quadraticCurveTo(bx + 4, by + 1, bx + 9, by + 4.5); g.stroke();
      g.strokeStyle = 'rgba(160,220,215,.2)'; g.lineWidth = .6; g.beginPath(); g.moveTo(bx - 8, by - 5.5); g.quadraticCurveTo(bx - 4, by - 2, bx, by - 1); g.stroke();
      shape(g, () => { g.beginPath(); g.arc(bx, by, 1.5, 0, 7); }, rad(g, bx, by, 1.6, [[0, '#6ab0b0'], [1, '#0a2a2c']]), null); }
    for (const s of [-1, 1]) velvet(() => { fRound(g, s < 0 ? -44 : 1, -27, 43, 15, 6); }, 0, -27, 0, -12);
    g.strokeStyle = 'rgba(0,0,0,.4)'; g.lineWidth = .8; g.beginPath(); g.moveTo(0, -25); g.lineTo(0, -13); g.stroke();
    velvet(() => { fRound(g, -52, -15, 104, 9, 3); }, 0, -15, 0, -6);
    // piped rolled arms with a button rosette on the scroll
    for (const s of [-1, 1]) { velvet(() => { fRound(g, s * 52 - 9, -36, 18, 30, 8); }, s * 52 - 9, 0, s * 52 + 9, 0);
      shape(g, () => { g.beginPath(); g.ellipse(s * 52, -33, 8.5, 4.6, 0, 0, 7); }, rad(g, s * 52, -33, 9, [[0, VEL.light], [.6, VEL.base], [1, VEL.dark]]), 'rgba(6,20,22,.6)', .6);
      for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = .4; g.beginPath(); g.moveTo(s * 52, -33); g.lineTo(s * 52 + Math.cos(a) * 7.5, -33 + Math.sin(a) * 4); g.stroke(); }
      shape(g, () => { g.beginPath(); g.arc(s * 52, -33, 1.6, 0, 7); }, '#0a2a2c', null); }
    // the red velvet pillow, plump, with corner points and a centre dimple
    g.save(); g.translate(-32, -33); g.rotate(-.25);
    shape(g, () => { g.beginPath(); g.moveTo(-10, -9); g.quadraticCurveTo(0, -6, 10, -9); g.quadraticCurveTo(7, 0, 10, 9); g.quadraticCurveTo(0, 6, -10, 9); g.quadraticCurveTo(-7, 0, -10, -9); g.closePath(); }, rad(g, 0, 0, 13, [[0, '#e86a6e'], [.55, '#a32d33'], [1, '#4a0c10']]), 'rgba(40,6,8,.6)', .6);
    g.strokeStyle = 'rgba(40,0,0,.35)'; g.lineWidth = .6; for (const [a, b] of [[-10, -9], [10, -9], [10, 9], [-10, 9]]) { g.beginPath(); g.moveTo(a * .9, b * .9); g.quadraticCurveTo(a * .4, b * .2, 0, 0); g.stroke(); }
    g.restore();
  }
  function paintThrow(g) {
    // the cream cable-knit throw draped over the arm
    const path = () => { g.beginPath(); g.moveTo(38, -40); g.quadraticCurveTo(52, -46, 63, -38); g.lineTo(64, -12); g.lineTo(59, -9); g.lineTo(55, -12); g.lineTo(50, -10); g.quadraticCurveTo(44, -24, 38, -40); g.closePath(); };
    shape(g, path, lin(g, 38, 0, 64, 0, [[0, '#cbb894'], [.45, '#f6ecd8'], [1, '#c4b08a']]), 'rgba(80,60,30,.5)', .6);
    g.save(); path(); g.clip();
    for (let col = 0; col < 4; col++) for (let k = 0; k < 9; k++) { const x = 46 + col * 4.4 + (k % 2) * .4, y = -38 + k * 3.2; g.strokeStyle = 'rgba(140,110,70,.5)'; g.lineWidth = .5; g.beginPath(); g.moveTo(x - 1.4, y); g.quadraticCurveTo(x, y + 1.6, x + 1.4, y); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.moveTo(x - 1.2, y - .5); g.quadraticCurveTo(x, y + .9, x + 1.2, y - .5); g.stroke(); }
    g.fillStyle = lin(g, 38, 0, 64, 0, [[0, 'rgba(0,0,0,.25)'], [.4, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.2)']]); g.fillRect(36, -48, 30, 40);
    g.restore();
  }
  function drawCouch3(ctx, x, y, t = 0) {
    fShadow(ctx, x, y + 1, 70);
    ctx.save(); ctx.translate(x, y);
    put(ctx, box('couch', ctx, -64, -56, 128, 58, paintCouch));
    const sw = Math.sin(t * 1.1) * .6; ctx.save(); ctx.translate(0, -40); ctx.transform(1, 0, sw * .02, 1, 0, 0); ctx.translate(0, 40); put(ctx, box('throw', ctx, 34, -50, 34, 44, paintThrow)); ctx.restore();
    for (let i = 0; i < 4; i++) { ctx.strokeStyle = '#efe3cc'; ctx.lineWidth = .9; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(51 + i * 4 + sw, -11); ctx.lineTo(51 + i * 4 + sw * 1.4, -6); ctx.stroke(); }
    ctx.restore();
  }

  // ---------------------------------------------------------------- hammock
  function paintHammockStand(g) {
    const rnd = rngOf(111), wood = (path, x0, x1) => { shape(g, path, cyl(g, x0, x1, '#8a5a3b', '#c89064', '#3e2414'), 'rgba(30,16,6,.6)', .6); g.save(); path(); g.clip(); for (let k = 0; k < 20; k++) { g.strokeStyle = rnd() < .5 ? 'rgba(40,20,8,.35)' : 'rgba(255,220,180,.15)'; g.lineWidth = .3 + rnd() * .4; const xx = x0 + rnd() * (x1 - x0); g.beginPath(); g.moveTo(xx, 0); g.quadraticCurveTo(xx + (rnd() - .5) * 2, -40, xx + (rnd() - .5) * 3, -80); g.stroke(); } g.restore(); };
    shape(g, () => { fRound(g, -70, -6, 140, 6, 3); }, lin(g, 0, -6, 0, 0, [[0, '#a87048'], [1, '#3e2414']]), 'rgba(30,16,6,.6)', .6);
    for (const s of [-1, 1]) { wood(() => { g.beginPath(); g.moveTo(s * 64 - 4, -5); g.lineTo(s * 60 - 3, -72); g.lineTo(s * 60 + 3, -72); g.lineTo(s * 64 + 4, -5); g.closePath(); }, s * 64 - 4, s * 64 + 4);
      shape(g, () => { g.beginPath(); g.arc(s * 60, -72, 3.6, 0, 7); }, rad(g, s * 60, -72, 3.8, [[0, '#d8a07a'], [1, '#4a2a14']]));
      shape(g, () => { g.beginPath(); g.arc(s * 60, -68, 1.6, 0, 7); }, rad(g, s * 60, -68, 1.8, [[0, '#f0f2f6'], [1, '#5a5e66']]), null); }
  }
  function drawHammock3(ctx, x, y, t = 0, sag = 0) {
    fShadow(ctx, x, y + 1, 78);
    ctx.save(); ctx.translate(x, y);
    put(ctx, box('hammockStand', ctx, -74, -78, 148, 80, paintHammockStand));
    const swing = Math.sin(t * .9) * 2, L0 = [-60, -68], R0 = [60, -68], cl = [-42 + swing * .3, -50], cr = [42 + swing * .3, -50];
    // ropes: twisted cotton, fanning from each ring to the spreader
    for (let i = 0; i < 6; i++) { const o = (i - 2.5) * 2.2;
      for (const [a, b] of [[L0, cl], [R0, cr]]) { ctx.strokeStyle = '#b8a888'; ctx.lineWidth = .8; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1] + o); ctx.stroke(); ctx.strokeStyle = 'rgba(255,255,240,.6)'; ctx.lineWidth = .3; ctx.beginPath(); ctx.moveTo(a[0], a[1] - .2); ctx.lineTo(b[0], b[1] + o - .2); ctx.stroke(); } }
    for (const p of [cl, cr]) { ctx.fillStyle = lin(ctx, p[0] - 1.6, 0, p[0] + 1.6, 0, [[0, '#4a2a14'], [.5, '#b07a52'], [1, '#3a2010']]); ctx.beginPath(); ctx.roundRect(p[0] - 1.6, p[1] - 9, 3.2, 18, 1.4); ctx.fill(); }
    // the cloth: woven stripes, shaded by how it curves, sagging under him
    const dip = 30 + sag * 8;
    const top = (u) => [lerpF(cl[0], cr[0], u), lerpF(cl[1], cr[1], u) - 6 + Math.sin(u * Math.PI) * (dip - 8) + swing * Math.sin(u * Math.PI)];
    const bot = (u) => [lerpF(cl[0], cr[0], u), lerpF(cl[1], cr[1], u) + 6 + Math.sin(u * Math.PI) * dip + swing * Math.sin(u * Math.PI)];
    const cloth = () => { ctx.beginPath(); for (let i = 0; i <= 30; i++) { const p = top(i / 30); i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); } for (let i = 30; i >= 0; i--) { const p = bot(i / 30); ctx.lineTo(p[0], p[1]); } ctx.closePath(); };
    ctx.save(); cloth(); ctx.clip();
    const cols = ['#f2e8d4', '#b8323a', '#f2e8d4', '#2d6669', '#f2e8d4', '#b8323a', '#f2e8d4', '#e0a040'];
    for (let k = 0; k < cols.length; k++) { ctx.fillStyle = cols[k]; ctx.beginPath(); for (let i = 0; i <= 30; i++) { const u = i / 30, a = top(u), b = bot(u), v = k / cols.length, p = [a[0], a[1] + (b[1] - a[1]) * v]; i ? ctx.lineTo(...p) : ctx.moveTo(...p); } for (let i = 30; i >= 0; i--) { const u = i / 30, a = top(u), b = bot(u), v = (k + 1) / cols.length; ctx.lineTo(a[0], a[1] + (b[1] - a[1]) * v + .3); } ctx.closePath(); ctx.fill(); }
    // the weave, and the light: bright where it faces up at the ends, shaded in the hollow
    ctx.strokeStyle = 'rgba(0,0,0,.06)'; ctx.lineWidth = .4; for (let i = 0; i <= 60; i++) { const u = i / 60, a = top(u), b = bot(u); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
    ctx.fillStyle = lin(ctx, -50, 0, 50, 0, [[0, 'rgba(255,250,235,.25)'], [.3, 'rgba(0,0,0,.12)'], [.55, 'rgba(0,0,0,.28)'], [.8, 'rgba(0,0,0,.1)'], [1, 'rgba(255,250,235,.2)']]); ctx.fillRect(-60, -70, 120, 80);
    ctx.fillStyle = lin(ctx, 0, -60, 0, -10, [[0, 'rgba(255,255,255,.1)'], [1, 'rgba(0,0,0,.25)']]); ctx.fillRect(-60, -70, 120, 80);
    ctx.restore();
    cloth(); ctx.strokeStyle = 'rgba(40,20,10,.55)'; ctx.lineWidth = .8; ctx.stroke();
    // the macramé fringe along the bottom edge
    for (let i = 1; i < 30; i++) { const p = bot(i / 30); ctx.strokeStyle = '#efe3cc'; ctx.lineWidth = .7; ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(p[0] + swing * .2, p[1] + 3.5 + (i % 3)); ctx.stroke(); }
    ctx.restore();
    return { cl: [cl[0] + x, cl[1] + y], cr: [cr[0] + x, cr[1] + y], dip, swing };
  }

  // ---------------------------------------------------------------- floor lamp
  const BRASS = { base: '#b88a3a', light: '#fff0b8', dark: '#4a3008' };
  function paintLamp(g, lit) {
    shape(g, () => { g.beginPath(); g.ellipse(0, -2.4, 13, 3.8, 0, 0, 7); }, cyl(g, -13, 13, BRASS.base, BRASS.light, BRASS.dark));
    shape(g, () => { g.beginPath(); g.ellipse(0, -4.6, 6, 2, 0, 0, 7); }, cyl(g, -6, 6, BRASS.base, BRASS.light, BRASS.dark), null);
    shape(g, () => { fRound(g, -1.8, -78, 3.6, 74, 1.5); }, cyl(g, -1.8, 1.8, BRASS.base, BRASS.light, BRASS.dark), 'rgba(40,24,0,.5)', .4);
    for (const yy of [-40, -60]) shape(g, () => { g.beginPath(); g.ellipse(0, yy, 3.2, 2.2, 0, 0, 7); }, cyl(g, -3.2, 3.2, BRASS.base, BRASS.light, BRASS.dark), null);
    // the pleated linen shade: each pleat shaded, lit from inside at night
    const shade = () => { g.beginPath(); g.moveTo(-11, -100); g.lineTo(11, -100); g.lineTo(19, -76); g.lineTo(-19, -76); g.closePath(); };
    shape(g, shade, lit ? lin(g, 0, -100, 0, -76, [[0, '#fffbea'], [1, '#ffd890']]) : lin(g, -19, 0, 19, 0, [[0, '#cbb48a'], [.4, '#f6ead0'], [1, '#bfa478']]), 'rgba(60,40,20,.5)', .6);
    g.save(); shade(); g.clip();
    for (let i = -8; i <= 8; i++) { const x0 = i * 1.4, x1 = i * 2.4; g.strokeStyle = lit ? 'rgba(220,150,60,.3)' : 'rgba(120,90,50,.35)'; g.lineWidth = .5; g.beginPath(); g.moveTo(x0, -100); g.lineTo(x1, -76); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = .4; g.beginPath(); g.moveTo(x0 + .5, -100); g.lineTo(x1 + .9, -76); g.stroke(); }
    if (lit) { const gr = g.createRadialGradient(0, -82, 1, 0, -84, 16); gr.addColorStop(0, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(-20, -100, 40, 26); }
    g.restore();
    g.strokeStyle = '#a32d33'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(-19, -76.6); g.lineTo(19, -76.6); g.stroke(); g.strokeStyle = '#e0565c'; g.lineWidth = .4; g.beginPath(); g.moveTo(-19, -77.2); g.lineTo(19, -77.2); g.stroke();
    g.strokeStyle = '#7a1c22'; g.lineWidth = 1; g.beginPath(); g.moveTo(-11, -99.6); g.lineTo(11, -99.6); g.stroke();
  }
  function drawLamp3(ctx, x, y, t = 0, lit = false) {
    if (lit) { const f = 1 + Math.sin(t * 2.3) * .02, gr = ctx.createRadialGradient(x, y - 78, 4, x, y - 70, 150 * f); gr.addColorStop(0, 'rgba(255,214,150,.5)'); gr.addColorStop(.35, 'rgba(255,190,120,.22)'); gr.addColorStop(1, 'rgba(255,170,100,0)'); ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(x, y - 70, 150 * f, 0, Math.PI * 2); ctx.fill(); }
    fShadow(ctx, x, y + 1, 20);
    ctx.save(); ctx.translate(x, y); put(ctx, box(lit ? 'lampOn' : 'lampOff', ctx, -22, -104, 44, 106, (g) => paintLamp(g, lit)));
    const cx = 6 + Math.sin(t * 1.4) * .6; ctx.strokeStyle = '#c9a14f'; ctx.lineWidth = .5; ctx.setLineDash([.6, .4]); ctx.beginPath(); ctx.moveTo(6, -76); ctx.lineTo(cx, -66); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = rad(ctx, cx, -65, 1.4, [[0, '#fff0b8'], [1, '#7a5a10']]); ctx.beginPath(); ctx.arc(cx, -65, 1.3, 0, 7); ctx.fill();
    ctx.restore();
  }

  // ---------------------------------------------------------------- woven rug
  function paintRug(g) {
    const rnd = rngOf(121);
    g.save(); g.translate(0, -6); g.scale(1, .24);
    g.fillStyle = 'rgba(20,12,30,.25)'; g.beginPath(); g.arc(0, 14, 63, 0, 7); g.fill();
    // braided rings: each a rope of coloured strands, so it reads as a coiled braid
    const rings = [[60, '#a32d33'], [53, '#efe3cc'], [44, '#2d6669'], [37, '#efe3cc'], [28, '#a32d33'], [20, '#efe3cc'], [11, '#c9a14f']];
    rings.forEach(([r, c]) => { g.beginPath(); g.arc(0, 0, r, 0, 7); g.fillStyle = c; g.fill(); });
    for (let r = 4; r < 61; r += 3.4) { for (let i = 0; i < r * 2.2; i++) { const a = i / (r * 2.2) * Math.PI * 2; g.save(); g.translate(Math.cos(a) * r, Math.sin(a) * r); g.rotate(a + .7); g.fillStyle = 'rgba(0,0,0,.13)'; g.fillRect(-1.6, -.5, 3.2, 1); g.fillStyle = 'rgba(255,255,255,.1)'; g.fillRect(-1.6, -1.2, 3.2, .7); g.restore(); } }
    // wear in the middle, and the shading of a rug lying on the floor
    const gr = g.createRadialGradient(0, -10, 4, 0, 0, 62); gr.addColorStop(0, 'rgba(255,250,230,.12)'); gr.addColorStop(.7, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.25)'); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 60, 0, 7); g.fill();
    g.strokeStyle = 'rgba(40,20,10,.6)'; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 60, 0, 7); g.stroke();
    g.restore();
    // tassels at the sides
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { g.strokeStyle = i % 2 ? '#efe3cc' : '#d8c6a6'; g.lineWidth = .8; g.beginPath(); g.moveTo(s * 59.5, -7.5 + i * 1.2); g.quadraticCurveTo(s * 63, -7 + i * 1.4, s * (65 + rnd() * 1.5), -6.6 + i * 1.8); g.stroke(); }
  }
  function drawRug3(ctx, x, y) { ctx.save(); ctx.translate(x, y); put(ctx, box('rug', ctx, -70, -24, 140, 28, paintRug)); ctx.restore(); }

  // ---------------------------------------------------------------- monstera
  function paintMonsteraPot(g) {
    const rnd = rngOf(131);
    // a terracotta pot: unglazed clay with a chalky bloom, a rolled rim and soil
    const pot = () => { g.beginPath(); g.moveTo(-14, -26); g.lineTo(14, -26); g.lineTo(11, 0); g.lineTo(-11, 0); g.closePath(); };
    shape(g, pot, cyl(g, -14, 14, '#c26a43', '#f0a07a', '#6a2e16'), 'rgba(50,20,8,.6)', .6);
    g.save(); pot(); g.clip(); speckle(g, rnd, -15, -27, 30, 28, 70, ['rgba(255,240,220,.18)', 'rgba(80,30,10,.2)'], .2, .9); g.fillStyle = 'rgba(255,245,230,.18)'; g.beginPath(); g.ellipse(-6, -2, 6, 3, 0, 0, 7); g.fill(); g.restore();
    shape(g, () => { fRound(g, -16, -30, 32, 7, 2.5); }, lin(g, 0, -30, 0, -23, [[0, '#f2a882'], [.5, '#c87048'], [1, '#7a3a1e']]), 'rgba(50,20,8,.6)', .6);
    g.fillStyle = '#2a1a10'; g.beginPath(); g.ellipse(0, -29.6, 14.4, 1.6, 0, 0, 7); g.fill();
  }
  function monsteraLeaf(c, w, rnd) {
    // a split, holed monstera leaf: glossy dark green, lighter along the midrib
    const path = () => { c.beginPath(); c.moveTo(0, 6); c.bezierCurveTo(-w, 2, -w * .85, -w * 1.15, 0, -w * .9); c.bezierCurveTo(w * .85, -w * 1.15, w, 2, 0, 6); c.closePath(); };
    path(); c.fillStyle = lin(c, -w, 0, w, 0, [[0, '#1e4a2c'], [.45, '#4d9a5e'], [.55, '#3f8a52'], [1, '#235a34']]); c.fill();
    c.save(); path(); c.clip();
    c.fillStyle = 'rgba(255,255,255,.12)'; c.beginPath(); c.ellipse(-w * .3, -w * .4, w * .35, w * .2, -.4, 0, 7); c.fill();
    // the splits (fenestrations) cut in from the edge, and a few holes
    c.globalCompositeOperation = 'destination-out';
    for (const sy of [-.62, -.3, 0, .25]) for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * w * 1.1, sy * w - 2.2); c.lineTo(s * w * .3, sy * w - .6); c.lineTo(s * w * .3, sy * w + .6); c.lineTo(s * w * 1.1, sy * w + 2); c.closePath(); c.fill(); }
    for (const [hx, hy] of [[-.18, -.45], [.2, -.2], [-.16, .05]]) { c.beginPath(); c.ellipse(hx * w, hy * w, 1.1, .6, 0, 0, 7); c.fill(); }
    c.globalCompositeOperation = 'source-over';
    c.strokeStyle = 'rgba(200,240,190,.45)'; c.lineWidth = .7; c.beginPath(); c.moveTo(0, 5); c.lineTo(0, -w * .82); c.stroke();
    c.strokeStyle = 'rgba(20,50,25,.4)'; c.lineWidth = .35; for (const sy of [-.75, -.45, -.15, .12]) for (const s of [-1, 1]) { c.beginPath(); c.moveTo(0, sy * w + 2); c.quadraticCurveTo(s * w * .2, sy * w, s * w * .34, sy * w); c.stroke(); }
    c.restore();
    path(); c.strokeStyle = 'rgba(15,40,20,.55)'; c.lineWidth = .5; c.stroke();
  }
  function drawPlant3(ctx, x, y, t = 0) {
    fShadow(ctx, x, y + 1, 22);
    ctx.save(); ctx.translate(x, y);
    const rnd = rngOf(7), leaves = [[-.9, 34, 15], [-.35, 44, 16], [.25, 46, 17], [.85, 36, 15], [-1.35, 24, 12], [1.3, 26, 12]];
    for (const [a0, len, w] of leaves) { const a = a0 + Math.sin(t * .8 + a0 * 3) * .04, bx = 0, by = -26, tip = [bx + Math.sin(a) * len, by - Math.cos(a) * len];
      ctx.strokeStyle = '#2b6440'; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(bx, by); ctx.quadraticCurveTo(bx + Math.sin(a) * len * .3, by - len * .6, tip[0], tip[1]); ctx.stroke();
      ctx.strokeStyle = 'rgba(200,240,190,.3)'; ctx.lineWidth = .4; ctx.stroke();
      ctx.save(); ctx.translate(tip[0], tip[1]); ctx.rotate(a); put(ctx, box('mleaf' + w, ctx, -w - 2, -w * 1.2, w * 2 + 4, w * 1.2 + 8, (g) => monsteraLeaf(g, w, rnd))); ctx.restore(); }
    put(ctx, box('mpot', ctx, -18, -32, 36, 34, paintMonsteraPot));
    ctx.restore();
  }

  const set = (k, fn) => { if (FURNITURE[k]) FURNITURE[k].draw = fn; };
  set('pool', drawPool3); set('lake', drawPuddle3); set('couch', drawCouch3); set('hammock', drawHammock3); set('lamp', drawLamp3); set('rug', drawRug3); set('plant', drawPlant3);
})();
