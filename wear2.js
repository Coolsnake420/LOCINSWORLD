// The new closet pieces, drawn by hand in detail and fitted onto Locin: a high-top with our own slither stripe, a
// Y2K platform, a frosted-tip visor, a straw sun hat, new trucker/beanie/bucket hats, a white V-neck and a single,
// enormous JNCO-style jean leg (his whole lower half). Loaded after shoes.js. All original designs, no brand marks.
(function () {
  const K = '#120c14';
  const rng = (s) => () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
  const sh = (c, k) => { const m = /^#?([0-9a-f]{6})$/i.exec(c || ''); if (!m) return c; const n = parseInt(m[1], 16), f = (v) => Math.max(0, Math.min(255, Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k)))); return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`; };
  const lin = (g, x0, y0, x1, y1, stops) => { const gr = g.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, c]) => gr.addColorStop(o, c)); return gr; };
  const ink = (g, w = 1.6) => { g.strokeStyle = K; g.lineWidth = w; g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke(); };
  const stitch = (g, pts, col = 'rgba(255,255,255,.75)', w = .9, dash = [2.6, 2]) => { g.save(); g.setLineDash(dash); g.strokeStyle = col; g.lineWidth = w; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); g.restore(); };
  const stitchPath = (g, fn, col, w = .9) => { g.save(); g.setLineDash([2.6, 2]); g.strokeStyle = col || 'rgba(255,255,255,.75)'; g.lineWidth = w; g.beginPath(); fn(); g.stroke(); g.restore(); };
  const gloss = (g, fn, a = .5) => { g.save(); fn(); g.clip(); g.globalAlpha = a; g.fillStyle = lin(g, 0, -40, 0, 40, [[0, '#fff'], [.5, 'rgba(255,255,255,0)']]); g.fillRect(-200, -200, 400, 400); g.restore(); };
  const texture = (g, fn, x, y, w, h, kind, col, seed = 3) => { const r = rng(seed); g.save(); fn(); g.clip();
    if (kind === 'suede') for (let i = 0; i < w * h / 6; i++) { g.fillStyle = r() < .5 ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.08)'; g.fillRect(x + r() * w, y + r() * h, 1, 1); }
    if (kind === 'mesh') { g.strokeStyle = col || 'rgba(0,0,0,.22)'; g.lineWidth = .6; for (let i = -h; i < w; i += 3.2) { g.beginPath(); g.moveTo(x + i, y); g.lineTo(x + i + h, y + h); g.moveTo(x + i + h, y); g.lineTo(x + i, y + h); g.stroke(); } }
    if (kind === 'canvas') { g.strokeStyle = 'rgba(0,0,0,.08)'; g.lineWidth = .5; for (let i = 0; i < h; i += 1.6) { g.beginPath(); g.moveTo(x, y + i); g.lineTo(x + w, y + i); g.stroke(); } for (let i = 0; i < w; i += 1.6) { g.strokeStyle = 'rgba(255,255,255,.05)'; g.beginPath(); g.moveTo(x + i, y); g.lineTo(x + i, y + h); g.stroke(); } }
    if (kind === 'denim') { for (let i = -h; i < w; i += 1.7) { g.strokeStyle = 'rgba(255,255,255,.08)'; g.lineWidth = .7; g.beginPath(); g.moveTo(x + i, y + h); g.lineTo(x + i + h * .5, y); g.stroke(); } for (let i = 0; i < w * h / 10; i++) { g.fillStyle = r() < .5 ? 'rgba(255,255,255,.08)' : 'rgba(0,0,0,.07)'; g.fillRect(x + r() * w, y + r() * h, 1.4, .7); } }
    if (kind === 'knit') { g.strokeStyle = 'rgba(0,0,0,.16)'; g.lineWidth = .8; for (let xx = x; xx < x + w; xx += 3.4) for (let yy = y; yy < y + h; yy += 3.6) { g.beginPath(); g.moveTo(xx, yy); g.lineTo(xx + 1.7, yy + 2.6); g.lineTo(xx + 3.4, yy); g.stroke(); } }
    if (kind === 'straw') { g.lineWidth = 1; for (let yy = y; yy < y + h; yy += 2.6) { g.strokeStyle = (yy / 2.6) % 2 < 1 ? 'rgba(120,80,20,.28)' : 'rgba(255,240,190,.3)'; g.beginPath(); for (let xx = x; xx < x + w; xx += 4) { g.moveTo(xx, yy + ((xx / 4) % 2) * .8); g.lineTo(xx + 3, yy + ((xx / 4) % 2) * .8); } g.stroke(); } }
    g.restore(); };

  // ================================================================ SHOES (side view, toe to the right, ground y = 0)
  // 1. HIGH-TOP: canvas-and-leather basketball high, padded collar, our own wavy "slither" stripe, gum-white cupsole
  function hightop(g, cw) {
    const [up, panel, stripe, sole, lace] = cw;
    const shoe = () => { g.beginPath(); g.moveTo(-50, -10); g.lineTo(-52, -62); g.quadraticCurveTo(-50, -70, -40, -71); g.lineTo(-14, -70); g.quadraticCurveTo(-6, -64, -4, -48); g.quadraticCurveTo(10, -36, 28, -30); g.quadraticCurveTo(52, -26, 58, -16); g.lineTo(60, -10); g.closePath(); };
    g.save();
    // outsole and cupsole
    g.beginPath(); g.moveTo(-55, -14); g.lineTo(62, -14); g.quadraticCurveTo(68, -8, 63, 0); g.lineTo(-54, 0); g.quadraticCurveTo(-58, -6, -55, -14); g.fillStyle = sole; g.fill(); ink(g);
    g.fillStyle = sh(sole, -.25); g.fillRect(-54, -3.5, 116, 3.5); for (let x = -50; x < 60; x += 4) { g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x, -3.4, 1.6, 3.4); }
    stitch(g, [[-52, -9], [60, -9]], 'rgba(0,0,0,.35)', .7);
    // upper
    shoe(); g.fillStyle = lin(g, 0, -72, 0, -10, [[0, sh(up, .15)], [1, sh(up, -.2)]]); g.fill(); texture(g, shoe, -60, -75, 125, 70, 'canvas'); shoe(); ink(g, 1.8);
    // toe cap and heel counter in leather
    const toe = () => { g.beginPath(); g.moveTo(26, -10); g.quadraticCurveTo(26, -28, 34, -29.5); g.quadraticCurveTo(52, -26, 58, -16); g.lineTo(60, -10); g.closePath(); };
    toe(); g.fillStyle = lin(g, 0, -30, 0, -10, [[0, sh(panel, .2)], [1, sh(panel, -.15)]]); g.fill(); ink(g, 1.3); gloss(g, toe, .35); stitchPath(g, () => { g.moveTo(29, -12); g.quadraticCurveTo(29, -26, 35, -27); g.quadraticCurveTo(50, -24, 55, -15); });
    const heel = () => { g.beginPath(); g.moveTo(-50, -10); g.lineTo(-51.5, -46); g.quadraticCurveTo(-38, -44, -30, -30); g.quadraticCurveTo(-26, -18, -24, -10); g.closePath(); };
    heel(); g.fillStyle = lin(g, 0, -46, 0, -10, [[0, sh(panel, .2)], [1, sh(panel, -.2)]]); g.fill(); ink(g, 1.3); gloss(g, heel, .3); stitchPath(g, () => { g.moveTo(-48, -42); g.quadraticCurveTo(-37, -40, -32, -29); g.quadraticCurveTo(-28, -18, -27, -12); });
    // the slither stripe: a wavy band sweeping from heel to toe, edged and stitched
    const st = () => { g.beginPath(); g.moveTo(-34, -22); g.bezierCurveTo(-20, -40, -2, -14, 14, -28); g.bezierCurveTo(22, -34, 30, -26, 38, -24); g.lineTo(36, -17); g.bezierCurveTo(28, -19, 22, -26, 14, -20); g.bezierCurveTo(-2, -6, -18, -32, -30, -15); g.closePath(); };
    st(); g.fillStyle = stripe; g.fill(); ink(g, 1.3); gloss(g, st, .3);
    stitchPath(g, () => { g.moveTo(-31, -21); g.bezierCurveTo(-19, -36, -2, -12, 14, -25); g.bezierCurveTo(22, -31, 30, -24, 36, -22); }, 'rgba(255,255,255,.6)', .7);
    // padded collar, tongue, and the ankle patch
    g.beginPath(); g.moveTo(-52, -62); g.quadraticCurveTo(-50, -73, -38, -73); g.lineTo(-16, -72); g.quadraticCurveTo(-10, -71, -9, -66); g.lineTo(-18, -64); g.quadraticCurveTo(-34, -63, -51, -58); g.closePath(); g.fillStyle = sh(panel, -.05); g.fill(); ink(g, 1.3);
    g.beginPath(); g.moveTo(-14, -70); g.quadraticCurveTo(-12, -82, -2, -82); g.quadraticCurveTo(6, -80, 4, -70); g.lineTo(-2, -50); g.closePath(); g.fillStyle = sh(up, .1); g.fill(); ink(g, 1.3);
    g.fillStyle = sh(up, .55); g.fillRect(-7, -79, 7, 4); g.strokeStyle = K; g.lineWidth = .7; g.strokeRect(-7, -79, 7, 4);
    g.beginPath(); g.arc(-36, -52, 6.2, 0, 7); g.fillStyle = '#f6f2e8'; g.fill(); ink(g, 1.2); g.beginPath(); g.arc(-36, -52, 4.2, 0, 7); g.strokeStyle = stripe; g.lineWidth = 1.4; g.stroke();
    g.strokeStyle = stripe; g.lineWidth = 1.2; g.beginPath(); for (let k = 0; k <= 40; k++) { const a = k / 40 * Math.PI * 3.2, rr = .4 + k / 40 * 3.2; g.lineTo(-36 + Math.cos(a) * rr, -52 + Math.sin(a) * rr); } g.stroke();
    // eyelets and laces criss-crossing down the instep
    const eye = [[-11, -66], [-9, -58], [-6, -50], [0, -43], [8, -38], [16, -34]];
    for (let i = 0; i < eye.length - 1; i++) { g.strokeStyle = K; g.lineWidth = 3.4; g.beginPath(); g.moveTo(eye[i][0] + 3, eye[i][1]); g.lineTo(eye[i + 1][0] - 2, eye[i + 1][1] + 2); g.stroke(); g.strokeStyle = lace; g.lineWidth = 2.2; g.stroke(); }
    for (const [x, y] of eye) { g.beginPath(); g.arc(x, y, 2, 0, 7); g.fillStyle = '#d8d4cc'; g.fill(); ink(g, .9); g.beginPath(); g.arc(x, y, .8, 0, 7); g.fillStyle = K; g.fill(); }
    // the lace bow hanging off the top
    g.strokeStyle = lace; g.lineWidth = 2; g.beginPath(); g.moveTo(-11, -66); g.bezierCurveTo(-22, -74, -26, -62, -16, -60); g.moveTo(-11, -66); g.bezierCurveTo(-4, -78, 6, -70, -4, -63); g.moveTo(-11, -66); g.quadraticCurveTo(-18, -54, -22, -44); g.stroke();
    // heel pull tab
    g.beginPath(); g.moveTo(-52, -70); g.lineTo(-57, -73); g.lineTo(-58, -64); g.lineTo(-52, -62); g.fillStyle = stripe; g.fill(); ink(g, 1);
    g.restore();
  }
  // 2. SKATE SHOE: fat puffy tongue, suede panels, thick padded collar, gum sole with a herringbone edge
  function skate(g, cw) {
    const [up, suede, accent, sole, lace] = cw;
    const shoe = () => { g.beginPath(); g.moveTo(-52, -12); g.quadraticCurveTo(-56, -40, -46, -44); g.quadraticCurveTo(-28, -50, -16, -46); g.quadraticCurveTo(-4, -32, 20, -28); g.quadraticCurveTo(56, -26, 62, -14); g.lineTo(62, -12); g.closePath(); };
    g.beginPath(); g.moveTo(-56, -16); g.lineTo(64, -16); g.quadraticCurveTo(70, -8, 64, 0); g.lineTo(-55, 0); g.quadraticCurveTo(-60, -8, -56, -16); g.fillStyle = sole; g.fill(); ink(g);
    for (let x = -52; x < 62; x += 5) { g.strokeStyle = 'rgba(80,40,10,.45)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, -2); g.lineTo(x + 2.5, -6); g.lineTo(x + 5, -2); g.stroke(); }
    g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(-54, -15, 116, 2);
    shoe(); g.fillStyle = lin(g, 0, -50, 0, -12, [[0, sh(up, .1)], [1, sh(up, -.18)]]); g.fill(); texture(g, shoe, -60, -55, 125, 45, 'canvas'); shoe(); ink(g, 1.8);
    // suede toe and heel, big rounded panels
    const toe = () => { g.beginPath(); g.moveTo(20, -12); g.quadraticCurveTo(18, -27, 30, -28.5); g.quadraticCurveTo(56, -26, 62, -14); g.lineTo(62, -12); g.closePath(); };
    toe(); g.fillStyle = suede; g.fill(); texture(g, toe, 16, -32, 50, 22, 'suede', null, 7); toe(); ink(g, 1.3); stitchPath(g, () => { g.moveTo(23, -13); g.quadraticCurveTo(22, -25, 31, -26); g.quadraticCurveTo(52, -24, 58, -14); }, 'rgba(255,255,255,.55)');
    const heel = () => { g.beginPath(); g.moveTo(-52, -12); g.quadraticCurveTo(-56, -38, -46, -42); g.quadraticCurveTo(-34, -32, -26, -12); g.closePath(); };
    heel(); g.fillStyle = suede; g.fill(); texture(g, heel, -58, -45, 34, 35, 'suede', null, 9); heel(); ink(g, 1.3);
    // the side flash: a flat curvy accent band
    const fl = () => { g.beginPath(); g.moveTo(-26, -16); g.bezierCurveTo(-10, -18, 0, -36, 14, -34); g.bezierCurveTo(6, -28, 2, -20, 10, -14); g.closePath(); };
    fl(); g.fillStyle = accent; g.fill(); ink(g, 1.2);
    // vent holes on the toe
    for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(44 + i * 4, -22 + i * .6, .9, 0, 7); g.fillStyle = K; g.fill(); }
    // puffy collar and the huge tongue
    g.beginPath(); g.ellipse(-36, -46, 15, 5.5, -.15, 0, 7); g.fillStyle = sh(up, .25); g.fill(); ink(g, 1.4);
    const tg = () => { g.beginPath(); g.moveTo(-20, -46); g.quadraticCurveTo(-26, -66, -12, -68); g.quadraticCurveTo(2, -66, 0, -50); g.quadraticCurveTo(2, -38, -4, -34); g.closePath(); };
    tg(); g.fillStyle = lin(g, -20, -68, 0, -36, [[0, sh(up, .3)], [1, sh(up, -.05)]]); g.fill(); ink(g, 1.5); gloss(g, tg, .35);
    g.save(); tg(); g.clip(); g.strokeStyle = 'rgba(0,0,0,.18)'; g.lineWidth = .8; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(-24, -62 + i * 5); g.quadraticCurveTo(-12, -60 + i * 5, 2, -64 + i * 5); g.stroke(); } g.restore();
    g.fillStyle = accent; g.beginPath(); g.roundRect(-17, -63, 11, 6, 1.5); g.fill(); g.strokeStyle = K; g.lineWidth = .8; g.stroke();
    // fat laces
    const eye = [[-14, -44], [-9, -39], [-3, -35], [4, -31.5], [11, -29.5]];
    for (let i = 0; i < eye.length; i++) { g.strokeStyle = K; g.lineWidth = 4.4; g.beginPath(); g.moveTo(eye[i][0] - 4, eye[i][1] + 1.6); g.lineTo(eye[i][0] + 4, eye[i][1] - 1.6); g.stroke(); g.strokeStyle = lace; g.lineWidth = 3; g.stroke(); }
    g.strokeStyle = lace; g.lineWidth = 2.6; g.beginPath(); g.moveTo(-14, -45); g.bezierCurveTo(-26, -52, -30, -42, -20, -40); g.moveTo(-14, -45); g.quadraticCurveTo(-22, -32, -26, -26); g.stroke();
  }
  // 3. PLATFORM (Y2K): a chunky waved sole stacked three layers high, mesh and patent overlays, reflective hits
  function platform(g, cw) {
    const [up, over, pop, sole, lace] = cw;
    const layers = [[0, -8, sole], [-8, -17, sh(sole, -.08)], [-17, -25, pop]];
    for (const [y0, y1, col] of layers) { g.beginPath(); g.moveTo(-56, y1); for (let x = -56; x <= 64; x += 4) g.lineTo(x, y1 + Math.sin(x / 7) * 1.6); g.quadraticCurveTo(70, (y0 + y1) / 2, 64, y0); g.lineTo(-55, y0); g.quadraticCurveTo(-61, (y0 + y1) / 2, -56, y1); g.fillStyle = col; g.fill(); ink(g, 1.4); }
    g.fillStyle = 'rgba(255,255,255,.3)'; for (const y of [-7, -16]) g.fillRect(-52, y, 112, 1.2);
    const shoe = () => { g.beginPath(); g.moveTo(-52, -24); g.quadraticCurveTo(-58, -58, -44, -62); g.lineTo(-20, -62); g.quadraticCurveTo(-8, -46, 16, -40); g.quadraticCurveTo(56, -36, 62, -26); g.lineTo(62, -24); g.closePath(); };
    shoe(); g.fillStyle = up; g.fill(); texture(g, shoe, -60, -66, 125, 44, 'mesh', 'rgba(0,0,0,.18)'); shoe(); ink(g, 1.8);
    // patent overlays: a swoopy cage of shiny bands
    const bands = [() => { g.beginPath(); g.moveTo(-50, -26); g.bezierCurveTo(-40, -40, -20, -26, -6, -42); g.lineTo(-2, -38); g.bezierCurveTo(-18, -20, -38, -34, -46, -24); g.closePath(); },
      () => { g.beginPath(); g.moveTo(0, -26); g.bezierCurveTo(12, -40, 26, -28, 40, -38); g.lineTo(44, -34); g.bezierCurveTo(30, -22, 16, -34, 6, -24); g.closePath(); },
      () => { g.beginPath(); g.moveTo(30, -24); g.quadraticCurveTo(30, -36, 44, -37); g.quadraticCurveTo(60, -34, 62, -24); g.closePath(); }];
    for (const b of bands) { b(); g.fillStyle = lin(g, 0, -42, 0, -24, [[0, sh(over, .45)], [.5, over], [1, sh(over, -.3)]]); g.fill(); ink(g, 1.2); gloss(g, b, .55); }
    // reflective dots
    for (const [x, y] of [[-40, -48], [-34, -52], [50, -30]]) { g.beginPath(); g.arc(x, y, 1.8, 0, 7); g.fillStyle = '#e9f6ff'; g.fill(); g.strokeStyle = K; g.lineWidth = .7; g.stroke(); }
    // sock collar and tongue loop
    g.beginPath(); g.moveTo(-46, -62); g.quadraticCurveTo(-40, -74, -26, -72); g.quadraticCurveTo(-18, -70, -20, -62); g.closePath(); g.fillStyle = pop; g.fill(); texture(g, () => { g.beginPath(); g.moveTo(-46, -62); g.quadraticCurveTo(-40, -74, -26, -72); g.quadraticCurveTo(-18, -70, -20, -62); g.closePath(); }, -48, -76, 32, 16, 'knit'); g.beginPath(); g.moveTo(-46, -62); g.quadraticCurveTo(-40, -74, -26, -72); g.quadraticCurveTo(-18, -70, -20, -62); g.closePath(); ink(g, 1.3);
    g.beginPath(); g.ellipse(-16, -64, 3, 6, .4, 0, 7); g.strokeStyle = K; g.lineWidth = 3; g.stroke(); g.strokeStyle = over; g.lineWidth = 1.6; g.stroke();
    // toggle laces with a bungee lock
    const eye = [[-16, -58], [-9, -51], [-2, -46], [6, -42]];
    for (let i = 0; i < eye.length - 1; i++) { g.strokeStyle = K; g.lineWidth = 2.6; g.beginPath(); g.moveTo(...eye[i]); g.lineTo(...eye[i + 1]); g.stroke(); g.strokeStyle = lace; g.lineWidth = 1.4; g.stroke(); }
    g.strokeStyle = lace; g.lineWidth = 1.4; g.beginPath(); g.moveTo(-16, -58); g.quadraticCurveTo(-22, -52, -24, -44); g.stroke();
    g.beginPath(); g.roundRect(-27.5, -46, 7, 5, 2); g.fillStyle = pop; g.fill(); ink(g, .9);
  }

  // ================================================================ HATS (front three-quarter, brim at y = 0)
  // FROSTED-TIP VISOR: a sun visor band with a curved bill, and fake spiky hair bursting out the open top with
  // dark roots and bleached, gelled tips
  function frostVisor(g, cw) {
    const [band, bill, root, tip] = cw, r = rng(11);
    // the hair, behind the band: dozens of chunky gelled spikes, dark at the root, bleached at the tip
    const spikes = []; for (let i = 0; i < 17; i++) { const u = i / 16, a = -Math.PI / 2 + (u - .5) * 2.1 + (r() - .5) * .15, L = 26 + (1 - Math.abs(u - .5) * 1.6) * 14 + r() * 6; spikes.push([a, L, 7.5 + r() * 3, (u - .5) * 52]); }
    spikes.sort((a, b) => Math.abs(b[0] + Math.PI / 2) - Math.abs(a[0] + Math.PI / 2));
    // a dark mass of hair filling the open top, then the gelled spikes standing up out of it
    g.beginPath(); g.ellipse(0, -26, 33, 13, 0, Math.PI, 0); g.fillStyle = root; g.fill(); ink(g, 1.2);
    for (const [a, L, w, bx0] of spikes) { const bx = bx0, by = -26 - Math.cos((bx0 / 30) * 1.2) * 8, bend = (r() - .5) * .35, tx = bx + Math.cos(a + bend) * L, ty = by + Math.sin(a + bend) * L, nx = -Math.sin(a), ny = Math.cos(a);
      const sp = () => { g.beginPath(); g.moveTo(bx + nx * w, by + ny * w); g.bezierCurveTo(bx + nx * w * .8 + (tx - bx) * .4, by + ny * w * .8 + (ty - by) * .4, tx + nx * 2, ty + ny * 2, tx, ty); g.bezierCurveTo(tx - nx * 1.5, ty - ny * 1.5, bx - nx * w * .7 + (tx - bx) * .45, by - ny * w * .7 + (ty - by) * .45, bx - nx * w, by - ny * w); g.closePath(); };
      sp(); g.fillStyle = lin(g, bx, by, tx, ty, [[0, root], [.42, sh(root, .25)], [.55, sh(tip, -.15)], [.7, tip], [1, '#ffffff']]); g.fill(); ink(g, 1.2);
      // gel shine and a split down the middle of each clump
      g.save(); sp(); g.clip(); g.strokeStyle = 'rgba(255,255,255,.65)'; g.lineWidth = 1.1; g.beginPath(); g.moveTo(bx + nx * w * .35, by + ny * w * .35); g.quadraticCurveTo((bx + tx) / 2 + nx * 2, (by + ty) / 2 + ny * 2, tx, ty); g.stroke();
        g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = .7; g.beginPath(); g.moveTo(bx - nx * w * .2, by - ny * w * .2); g.quadraticCurveTo((bx + tx) / 2 - nx, (by + ty) / 2 - ny, bx + (tx - bx) * .8, by + (ty - by) * .8); g.stroke(); g.restore(); }
    // the band: a terry headband wrapping round, seen from the front
    const bd = () => { g.beginPath(); g.moveTo(-34, -24); g.quadraticCurveTo(0, -32, 34, -24); g.lineTo(34, -10); g.quadraticCurveTo(0, -18, -34, -10); g.closePath(); };
    bd(); g.fillStyle = lin(g, 0, -32, 0, -10, [[0, sh(band, .2)], [1, sh(band, -.15)]]); g.fill(); texture(g, bd, -36, -34, 72, 26, 'knit'); bd(); ink(g, 1.6);
    stitchPath(g, () => { g.moveTo(-32, -21.5); g.quadraticCurveTo(0, -29.5, 32, -21.5); }, 'rgba(255,255,255,.6)');
    // a little chrome star badge on the front
    g.save(); g.translate(0, -19); g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? 2.2 : 5.2; g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } g.closePath(); g.fillStyle = lin(g, 0, -5, 0, 5, [[0, '#fff'], [.5, '#9aa1ad'], [1, '#e4e7ec']]); g.fill(); ink(g, .9); g.restore();
    // the bill: a wide curved brim
    const bl = () => { g.beginPath(); g.moveTo(-36, -11); g.quadraticCurveTo(0, -20, 36, -11); g.quadraticCurveTo(30, 6, 0, 8); g.quadraticCurveTo(-30, 6, -36, -11); g.closePath(); };
    bl(); g.fillStyle = lin(g, 0, -16, 0, 8, [[0, sh(bill, .25)], [1, sh(bill, -.25)]]); g.fill(); ink(g, 1.6); gloss(g, bl, .35);
    for (const k of [.82, .64]) stitchPath(g, () => { g.moveTo(-36 * k, -11 + 2); g.quadraticCurveTo(0, -18 + 2 + (1 - k) * 18, 36 * k, -11 + 2); }, 'rgba(255,255,255,.5)', .8);
  }
  // BUCKET HAT: soft crown, sloped brim with rings of stitching, a little woven tag
  function bucket(g, cw) {
    const [c1, c2, tag] = cw;
    const brim = () => { g.beginPath(); g.ellipse(0, -6, 44, 13, 0, 0, 7); };
    brim(); g.fillStyle = lin(g, 0, -19, 0, 7, [[0, sh(c1, .1)], [1, sh(c1, -.3)]]); g.fill(); texture(g, brim, -46, -20, 92, 28, 'canvas'); brim(); ink(g, 1.6);
    for (const k of [.92, .82, .72]) { g.save(); g.setLineDash([2.4, 1.8]); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = .8; g.beginPath(); g.ellipse(0, -6, 44 * k, 13 * k, 0, 0, Math.PI); g.stroke(); g.restore(); }
    const cr = () => { g.beginPath(); g.moveTo(-30, -10); g.quadraticCurveTo(-32, -42, -16, -44); g.quadraticCurveTo(0, -47, 16, -44); g.quadraticCurveTo(32, -42, 30, -10); g.quadraticCurveTo(0, -4, -30, -10); g.closePath(); };
    cr(); g.fillStyle = lin(g, -30, 0, 30, 0, [[0, sh(c2, -.2)], [.4, sh(c2, .15)], [1, sh(c2, -.25)]]); g.fill(); texture(g, cr, -32, -48, 64, 42, 'canvas'); cr(); ink(g, 1.6);
    stitchPath(g, () => { g.moveTo(0, -46); g.quadraticCurveTo(-3, -28, 0, -7); }, 'rgba(0,0,0,.3)');
    stitchPath(g, () => { g.moveTo(-29, -15); g.quadraticCurveTo(0, -9, 29, -15); }, 'rgba(255,255,255,.55)');
    for (const x of [-20, 20]) { g.beginPath(); g.arc(x, -30, 1.6, 0, 7); g.fillStyle = '#d8d4cc'; g.fill(); ink(g, .7); }
    if (cw[3] === 'leopard') { const rr = rng(13); for (const f of [brim, cr]) { g.save(); f(); g.clip(); for (let i = 0; i < 46; i++) { const x = -44 + rr() * 88, y = -46 + rr() * 50, a = rr() * 6;
      g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = '#c8954a'; g.beginPath(); g.ellipse(0, 0, 2.6, 1.9, 0, 0, 7); g.fill(); g.strokeStyle = '#2a1a10'; g.lineWidth = 1.1; g.beginPath(); g.arc(0, 0, 2.6, -2.4, .4); g.stroke(); g.beginPath(); g.arc(0, 0, 2.6, 1.2, 2.2); g.stroke(); g.restore(); } g.restore(); }
      brim(); ink(g, 1.6); cr(); ink(g, 1.6); }
    g.beginPath(); g.roundRect(14, -20, 10, 6, 1); g.fillStyle = tag; g.fill(); ink(g, .8); g.fillStyle = '#fff'; g.fillRect(16, -18, 6, .8); g.fillRect(16, -16.4, 4, .8);
  }
  // TRUCKER: foam front panel with a patch, mesh back, rope across the brim, snapback strap
  function trucker(g, cw) {
    const [front, mesh, brim, patch] = cw;
    const back = () => { g.beginPath(); g.moveTo(-28, -10); g.quadraticCurveTo(-34, -40, -6, -46); g.lineTo(20, -46); g.quadraticCurveTo(36, -38, 32, -10); g.closePath(); };
    back(); g.fillStyle = mesh; g.fill(); texture(g, back, -36, -48, 72, 40, 'mesh', 'rgba(0,0,0,.4)'); back(); ink(g, 1.5);
    const fr = () => { g.beginPath(); g.moveTo(-28, -10); g.quadraticCurveTo(-34, -40, -10, -48); g.quadraticCurveTo(10, -52, 16, -44); g.quadraticCurveTo(20, -26, 18, -10); g.closePath(); };
    fr(); g.fillStyle = lin(g, -30, -50, 20, -10, [[0, sh(front, .3)], [1, sh(front, -.1)]]); g.fill(); ink(g, 1.6);
    g.beginPath(); g.arc(-5, -48, 3, 0, 7); g.fillStyle = front; g.fill(); ink(g, 1);
    // the patch: a stitched oval with a tiny lightning bolt
    g.beginPath(); g.ellipse(-6, -29, 13, 9, -.1, 0, 7); g.fillStyle = patch; g.fill(); ink(g, 1.2); g.save(); g.setLineDash([1.6, 1.2]); g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = .7; g.beginPath(); g.ellipse(-6, -29, 11, 7, -.1, 0, 7); g.stroke(); g.restore();
    g.beginPath(); g.moveTo(-4, -36); g.lineTo(-10, -28); g.lineTo(-5, -28); g.lineTo(-8, -21); g.lineTo(0, -30); g.lineTo(-5, -30); g.closePath(); g.fillStyle = '#ffe33a'; g.fill(); ink(g, .8);
    const bl = () => { g.beginPath(); g.moveTo(-30, -10); g.quadraticCurveTo(-46, -8, -56, 2); g.quadraticCurveTo(-34, 6, 18, -6); g.lineTo(18, -10); g.closePath(); };
    bl(); g.fillStyle = lin(g, 0, -10, 0, 4, [[0, sh(brim, .15)], [1, sh(brim, -.3)]]); g.fill(); ink(g, 1.6);
    g.strokeStyle = '#f2efe6'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-28, -8); g.quadraticCurveTo(-8, -9, 14, -9); g.stroke();
    stitchPath(g, () => { g.moveTo(-50, 0); g.quadraticCurveTo(-30, 2, 14, -6); }, 'rgba(255,255,255,.5)', .8);
    g.fillStyle = K; g.fillRect(24, -14, 8, 3); g.beginPath(); g.arc(26, -12.5, .8, 0, 7); g.fillStyle = '#ddd'; g.fill();
  }
  // BEANIE: chunky rib knit, a folded cuff, a woven label and a big fluffy pom
  function beanie(g, cw) {
    const [c1, c2, pom] = cw, r = rng(5);
    const body = () => { g.beginPath(); g.moveTo(-30, -14); g.quadraticCurveTo(-32, -52, 0, -54); g.quadraticCurveTo(32, -52, 30, -14); g.closePath(); };
    body(); g.fillStyle = lin(g, -30, 0, 30, 0, [[0, sh(c1, -.2)], [.4, sh(c1, .12)], [1, sh(c1, -.25)]]); g.fill();
    g.save(); body(); g.clip(); for (let x = -30; x <= 30; x += 4) { g.strokeStyle = 'rgba(0,0,0,.2)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x, -14); g.quadraticCurveTo(x * .6, -40, x * .1, -54); g.stroke(); }
      for (let i = 0; i < 4; i++) { g.fillStyle = c2; g.fillRect(-34, -40 + i * 7 - (i > 1 ? 0 : 0), 68, 2.6); } g.restore();
    texture(g, body, -32, -56, 64, 44, 'knit'); body(); ink(g, 1.6);
    const cuff = () => { g.beginPath(); g.moveTo(-32, -22); g.quadraticCurveTo(0, -28, 32, -22); g.lineTo(32, -6); g.quadraticCurveTo(0, -12, -32, -6); g.closePath(); };
    cuff(); g.fillStyle = sh(c1, -.08); g.fill(); g.save(); cuff(); g.clip(); for (let x = -32; x <= 32; x += 3) { g.strokeStyle = 'rgba(0,0,0,.22)'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(x, -28); g.lineTo(x, -4); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.12)'; g.beginPath(); g.moveTo(x + 1.3, -28); g.lineTo(x + 1.3, -4); g.stroke(); } g.restore(); cuff(); ink(g, 1.6);
    g.beginPath(); g.roundRect(-8, -20, 16, 8, 1); g.fillStyle = c2; g.fill(); ink(g, .9); g.fillStyle = '#fff'; g.font = 'bold 5px monospace'; g.textAlign = 'center'; g.fillText('LCN', 0, -14.5);
    // the pom: a cloud of fluffy strands
    for (let i = 0; i < 90; i++) { const a = r() * Math.PI * 2, d = r() * 11; g.strokeStyle = i % 3 ? pom : sh(pom, -.2); g.lineWidth = 1.3; g.beginPath(); g.moveTo(Math.cos(a) * d * .3, -62 + Math.sin(a) * d * .3); g.lineTo(Math.cos(a) * (d + 3), -62 + Math.sin(a) * (d + 3)); g.stroke(); }
  }
  // COTTAGECORE STRAW HAT: a wide woven sun hat with a satin ribbon, a bow with long tails, and daisies tucked in
  function straw(g, cw) {
    const [straw, ribbon, flower] = cw, r = rng(2);
    const brim = () => { g.beginPath(); g.ellipse(0, -10, 56, 15, 0, 0, 7); };
    brim(); g.fillStyle = lin(g, 0, -25, 0, 5, [[0, sh(straw, .2)], [1, sh(straw, -.25)]]); g.fill(); texture(g, brim, -58, -26, 116, 32, 'straw'); brim(); ink(g, 1.5);
    // a frayed edge
    for (let i = 0; i < 70; i++) { const a = i / 70 * Math.PI * 2, x = Math.cos(a) * 56, y = -10 + Math.sin(a) * 15; g.strokeStyle = sh(straw, -.15); g.lineWidth = .7; g.beginPath(); g.moveTo(x, y); g.lineTo(x * 1.04 + (r() - .5), y + Math.sin(a) * 1.6 + (r() - .5)); g.stroke(); }
    const cr = () => { g.beginPath(); g.moveTo(-26, -16); g.quadraticCurveTo(-28, -46, 0, -47); g.quadraticCurveTo(28, -46, 26, -16); g.quadraticCurveTo(0, -10, -26, -16); g.closePath(); };
    cr(); g.fillStyle = lin(g, -26, 0, 26, 0, [[0, sh(straw, -.15)], [.45, sh(straw, .15)], [1, sh(straw, -.22)]]); g.fill(); texture(g, cr, -28, -48, 56, 36, 'straw'); cr(); ink(g, 1.5);
    const rb = () => { g.beginPath(); g.moveTo(-26.5, -24); g.quadraticCurveTo(0, -30, 26.5, -24); g.lineTo(26.5, -16); g.quadraticCurveTo(0, -10, -26.5, -16); g.closePath(); };
    rb(); g.fillStyle = lin(g, 0, -30, 0, -12, [[0, sh(ribbon, .3)], [.5, ribbon], [1, sh(ribbon, -.2)]]); g.fill(); ink(g, 1.2); gloss(g, rb, .4);
    // bow with trailing tails
    g.save(); g.translate(18, -20);
    for (const s of [-1, 1]) { g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(s * 12, -12, s * 16, -2); g.quadraticCurveTo(s * 12, 8, 0, 0); g.fillStyle = sh(ribbon, .1); g.fill(); ink(g, 1); }
    for (const [dx, len] of [[-2, 30], [3, 26]]) { g.beginPath(); g.moveTo(dx - 2, 1); g.bezierCurveTo(dx + 6, 10, dx - 4, 20, dx + 4, len); g.lineTo(dx + 9, len - 3); g.bezierCurveTo(dx + 2, 18, dx + 10, 10, dx + 3, 1); g.closePath(); g.fillStyle = ribbon; g.fill(); ink(g, 1); }
    g.beginPath(); g.ellipse(0, 0, 3.2, 4, 0, 0, 7); g.fillStyle = sh(ribbon, -.1); g.fill(); ink(g, 1); g.restore();
    // daisies
    for (const [x, y, s] of [[-18, -22, 1], [-10, -27, .8], [-24, -16, .75]]) { g.save(); g.translate(x, y); g.scale(s, s); for (let i = 0; i < 9; i++) { g.save(); g.rotate(i / 9 * Math.PI * 2); g.beginPath(); g.ellipse(0, -4.6, 1.6, 3.6, 0, 0, 7); g.fillStyle = flower; g.fill(); g.strokeStyle = 'rgba(0,0,0,.4)'; g.lineWidth = .5; g.stroke(); g.restore(); } g.beginPath(); g.arc(0, 0, 2.2, 0, 7); g.fillStyle = '#f2b51c'; g.fill(); ink(g, .7); g.restore(); }
    g.fillStyle = '#5c8a3a'; for (const [x, y, a] of [[-29, -20, -.6], [-6, -30, .4]]) { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.ellipse(0, 0, 2, 5, 0, 0, 7); g.fill(); g.restore(); }
  }

  // ================================================================ CLOTHES (flat, laid out like in a shop)
  // WHITE V-NECK: a clean deep-V tee: ribbed collar, shoulder seams, soft folds, a little hem tag
  function vneck(g, cw) {
    const [body, rib] = cw;
    const tee = () => { g.beginPath(); g.moveTo(-14, -60); g.lineTo(-30, -56); g.lineTo(-50, -44); g.lineTo(-42, -28); g.lineTo(-32, -33); g.lineTo(-32, 0); g.quadraticCurveTo(0, 3, 32, 0); g.lineTo(32, -33); g.lineTo(42, -28); g.lineTo(50, -44); g.lineTo(30, -56); g.lineTo(14, -60); g.lineTo(0, -34); g.closePath(); };
    tee(); g.fillStyle = lin(g, 0, -60, 0, 0, [[0, sh(body, .05)], [1, sh(body, -.08)]]); g.fill(); texture(g, tee, -52, -62, 104, 66, 'canvas'); tee(); ink(g, 1.6);
    // folds
    g.strokeStyle = 'rgba(80,80,100,.22)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(-24, -6); g.quadraticCurveTo(-16, -20, -22, -32); g.moveTo(18, -4); g.quadraticCurveTo(26, -18, 20, -28); g.moveTo(-6, -2); g.quadraticCurveTo(-2, -12, 4, -16); g.stroke();
    // the V collar rib
    const v = () => { g.beginPath(); g.moveTo(-14, -60); g.lineTo(0, -34); g.lineTo(14, -60); g.lineTo(10, -60); g.lineTo(0, -40); g.lineTo(-10, -60); g.closePath(); };
    v(); g.fillStyle = rib; g.fill(); g.save(); v(); g.clip(); g.strokeStyle = 'rgba(0,0,0,.15)'; g.lineWidth = .6; for (let i = 0; i < 20; i++) { g.beginPath(); g.moveTo(-14 + i * 1.5, -60); g.lineTo(-2 + i * .2, -34); g.stroke(); } g.restore(); v(); ink(g, 1.2);
    g.fillStyle = sh(body, -.3); g.beginPath(); g.moveTo(-10, -60); g.lineTo(0, -40); g.lineTo(10, -60); g.closePath(); g.fill();
    stitch(g, [[-30, -56], [-32, -33]], 'rgba(0,0,0,.2)', .7); stitch(g, [[30, -56], [32, -33]], 'rgba(0,0,0,.2)', .7);
    stitch(g, [[-31, -3], [0, -.2], [31, -3]], 'rgba(0,0,0,.25)', .7); stitch(g, [[-46, -36], [-40, -32]], 'rgba(0,0,0,.25)', .7); stitch(g, [[46, -36], [40, -32]], 'rgba(0,0,0,.25)', .7);
    g.fillStyle = '#39ff14'; g.fillRect(24, -6, 4, 5); g.strokeStyle = K; g.lineWidth = .5; g.strokeRect(24, -6, 4, 5);
  }
  // ONE-LEG JEANS: a single huge JNCO-style leg (it's Locin's whole lower half): fitted at the waist with a big
  // studded belt, wide and baggy all the way down, ripped knee with hanging threads, a frayed cuff dragging behind,
  // whiskering, contrast stitching, a back-pocket flap with an embroidered design, and a wallet chain
  function oneLeg(g, cw) {
    const [denim, thread, belt, emb] = cw, r = rng(21);
    const leg = () => { g.beginPath(); g.moveTo(-22, -150); g.lineTo(22, -150); g.quadraticCurveTo(24, -120, 34, -90); g.quadraticCurveTo(46, -50, 52, -6); g.quadraticCurveTo(10, 2, -40, -2); g.quadraticCurveTo(-34, -60, -26, -100); g.quadraticCurveTo(-22, -126, -22, -150); g.closePath(); };
    leg(); g.fillStyle = lin(g, -40, 0, 52, 0, [[0, sh(denim, -.3)], [.35, sh(denim, .1)], [.6, sh(denim, .2)], [1, sh(denim, -.25)]]); g.fill(); texture(g, leg, -44, -152, 100, 156, 'denim', null, 4); leg(); ink(g, 2);
    // fade down the middle of the thigh and whiskers at the hip
    g.save(); leg(); g.clip(); g.fillStyle = 'rgba(255,255,255,.12)'; g.beginPath(); g.ellipse(8, -100, 16, 34, .1, 0, 7); g.fill();
      g.strokeStyle = 'rgba(255,255,255,.28)'; g.lineWidth = 1.2; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(-18, -128 + i * 4); g.quadraticCurveTo(-4, -126 + i * 5, 6, -134 + i * 6); g.stroke(); }
      // stacked bunches at the bottom
      g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 1.5; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(-36 + i * 4, -30 + i * 6); g.quadraticCurveTo(6, -38 + i * 8, 48, -26 + i * 6); g.stroke(); } g.restore();
    // outseam and inseam: double contrast stitching
    for (const o of [0, 3]) stitchPath(g, () => { g.moveTo(19 + o, -148); g.quadraticCurveTo(21 + o, -118, 30 + o, -90); g.quadraticCurveTo(42 + o, -50, 48 + o, -8); }, thread, .9);
    stitchPath(g, () => { g.moveTo(-19, -148); g.quadraticCurveTo(-19, -124, -23, -100); g.quadraticCurveTo(-31, -60, -36, -6); }, thread, .9);
    // ripped knee: a ragged hole, white threads stretched across, frayed edges
    const kx = 6, ky = -70;
    g.beginPath(); for (let i = 0; i <= 24; i++) { const a = i / 24 * Math.PI * 2, rr = (i % 2 ? 7 : 10) + r() * 3; g.lineTo(kx + Math.cos(a) * rr * 1.5, ky + Math.sin(a) * rr * .8); } g.closePath(); g.fillStyle = '#e8dcc8'; g.fill(); g.strokeStyle = '#f6efe4'; g.lineWidth = 2; g.stroke();
    g.fillStyle = 'rgba(120,90,70,.35)'; g.beginPath(); g.ellipse(kx - 2, ky + 2, 10, 4, 0, 0, 7); g.fill();
    g.strokeStyle = '#f8f4ec'; g.lineWidth = 1; for (let i = -6; i <= 6; i += 1.6) { g.beginPath(); g.moveTo(kx - 14, ky + i + (r() - .5)); g.quadraticCurveTo(kx, ky + i + 1.2, kx + 15, ky + i + (r() - .5)); g.stroke(); }
    for (let i = 0; i < 22; i++) { const a = r() * Math.PI * 2, x = kx + Math.cos(a) * 15, y = ky + Math.sin(a) * 8.5; g.strokeStyle = 'rgba(240,235,225,.85)'; g.lineWidth = .7; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 3 + (r() - .5) * 2, y + Math.sin(a) * 3 + 1); g.stroke(); }
    // a second smaller nick up the thigh
    g.fillStyle = '#efe6d6'; g.beginPath(); g.ellipse(-8, -112, 5, 1.6, -.2, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = .6; for (let i = -1; i <= 1; i++) { g.beginPath(); g.moveTo(-13, -112 + i); g.lineTo(-3, -112.6 + i); g.stroke(); }
    // the back-pocket flap with an embroidered flame
    const pk = () => { g.beginPath(); g.moveTo(-16, -138); g.lineTo(6, -138); g.lineTo(5, -118); g.lineTo(-5, -114); g.lineTo(-15, -118); g.closePath(); };
    pk(); g.fillStyle = sh(denim, .05); g.fill(); ink(g, 1.1); stitchPath(g, () => { g.moveTo(-14, -136); g.lineTo(4, -136); g.lineTo(3.4, -119.5); g.lineTo(-5, -116); g.lineTo(-13.4, -119.5); g.closePath(); }, thread, .7);
    g.beginPath(); g.moveTo(-5, -120); g.bezierCurveTo(-12, -124, -8, -130, -6, -134); g.bezierCurveTo(-5, -129, -2, -130, -1, -133); g.bezierCurveTo(2, -128, 3, -124, -5, -120); g.fillStyle = emb; g.fill(); g.strokeStyle = sh(emb, -.4); g.lineWidth = .6; g.stroke();
    // frayed cuff, folded up once and dragging out behind
    const cf = () => { g.beginPath(); g.moveTo(-41, -2); g.quadraticCurveTo(6, 4, 53, -6); g.lineTo(58, 6); g.quadraticCurveTo(6, 14, -50, 8); g.closePath(); };
    cf(); g.fillStyle = sh(denim, .18); g.fill(); texture(g, cf, -52, -8, 112, 24, 'denim', null, 8); cf(); ink(g, 1.6);
    stitchPath(g, () => { g.moveTo(-44, 1); g.quadraticCurveTo(6, 7, 54, -2); }, thread, .9);
    for (let x = -50; x < 58; x += 1.6) { const y = 8 + (x + 50) / 108 * -2 + Math.sin(x) * .6; g.strokeStyle = 'rgba(235,230,220,.8)'; g.lineWidth = .6; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - .5) * 1.6, y + 1.6 + r() * 2.6); g.stroke(); }
    // the waistband with belt loops
    const wb = () => { g.beginPath(); g.moveTo(-23, -160); g.lineTo(23, -160); g.lineTo(23, -149); g.lineTo(-23, -149); g.closePath(); };
    wb(); g.fillStyle = sh(denim, .08); g.fill(); ink(g, 1.4);
    // the studded belt: black leather, a double row of pyramid studs, a big chrome buckle
    const bt = () => { g.beginPath(); g.roundRect(-27, -158.5, 54, 8, 1.5); };
    bt(); g.fillStyle = lin(g, 0, -159, 0, -150, [[0, sh(belt, .25)], [1, sh(belt, -.2)]]); g.fill(); ink(g, 1.3);
    for (let x = -22; x <= 22; x += 5.2) for (const y of [-156.2, -152.8]) { g.beginPath(); g.moveTo(x, y - 1.6); g.lineTo(x + 1.6, y); g.lineTo(x, y + 1.6); g.lineTo(x - 1.6, y); g.closePath(); g.fillStyle = lin(g, x - 1.6, y - 1.6, x + 1.6, y + 1.6, [[0, '#fff'], [.5, '#a3a9b3'], [1, '#4a4f5a']]); g.fill(); g.strokeStyle = K; g.lineWidth = .5; g.stroke(); }
    g.beginPath(); g.roundRect(-30, -161, 12, 13, 2); g.lineWidth = 2.6; g.strokeStyle = K; g.stroke(); g.lineWidth = 1.6; g.strokeStyle = lin(g, 0, -161, 0, -148, [[0, '#fff'], [.5, '#8d939c'], [1, '#e4e7ec']]); g.stroke();
    for (const x of [-12, 12]) { g.beginPath(); g.rect(x - 2, -161, 4, 13); g.fillStyle = sh(denim, .1); g.fill(); ink(g, .8); }
    // the wallet chain looping off the belt down the side
    g.strokeStyle = K; g.lineWidth = 3; g.beginPath(); g.moveTo(22, -153); g.bezierCurveTo(46, -128, 40, -102, 26, -108); g.stroke();
    for (let i = 0; i <= 12; i++) { const u = i / 12, x = (1 - u) ** 3 * 22 + 3 * (1 - u) ** 2 * u * 46 + 3 * (1 - u) * u * u * 40 + u ** 3 * 26, y = (1 - u) ** 3 * -153 + 3 * (1 - u) ** 2 * u * -128 + 3 * (1 - u) * u * u * -102 + u ** 3 * -108;
      g.beginPath(); g.ellipse(x, y, 2.2, 1.3, u * 2 + (i % 2) * 1.4, 0, 7); g.strokeStyle = K; g.lineWidth = 1.6; g.stroke(); g.strokeStyle = '#d6dbe3'; g.lineWidth = .9; g.stroke(); }
  }
  // COTTAGECORE PRAIRIE TOP: puff sleeves, a smocked yoke, a lace collar, tiny floral print, ribbon tie
  function prairie(g, cw) {
    const [base, flower, lace, tie] = cw, r = rng(9);
    const top = () => { g.beginPath(); g.moveTo(-16, -58); g.quadraticCurveTo(-24, -60, -30, -54); g.lineTo(-31, -2); g.quadraticCurveTo(0, 4, 31, -2); g.lineTo(30, -54); g.quadraticCurveTo(24, -60, 16, -58); g.quadraticCurveTo(0, -48, -16, -58); g.closePath(); };
    // puff sleeves first, behind
    for (const s of [-1, 1]) { const pf = () => { g.beginPath(); g.moveTo(s * 24, -56); g.bezierCurveTo(s * 50, -66, s * 62, -40, s * 50, -26); g.quadraticCurveTo(s * 42, -22, s * 32, -30); g.closePath(); };
      pf(); g.fillStyle = lin(g, s * 30, -60, s * 55, -26, [[0, sh(base, .15)], [1, sh(base, -.15)]]); g.fill(); ink(g, 1.5);
      g.save(); pf(); g.clip(); g.strokeStyle = 'rgba(0,0,0,.14)'; g.lineWidth = 1; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(s * (28 + i * 5), -58 + i); g.quadraticCurveTo(s * (40 + i * 3), -44, s * (36 + i * 3), -28); g.stroke(); } g.restore();
      g.beginPath(); g.moveTo(s * 50, -26); g.quadraticCurveTo(s * 42, -22, s * 32, -30); g.strokeStyle = lace; g.lineWidth = 3; g.stroke(); for (let i = 0; i < 6; i++) { const u = i / 5; g.beginPath(); g.arc(s * (50 - 18 * u), -26 - (1 - Math.abs(u - .5) * 2) * 1.5 - u * 3 + 2, 1.4, 0, 7); g.fillStyle = lace; g.fill(); g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = .4; g.stroke(); } }
    top(); g.fillStyle = lin(g, 0, -60, 0, 0, [[0, sh(base, .1)], [1, sh(base, -.08)]]); g.fill(); top(); ink(g, 1.6);
    // tiny floral print
    g.save(); top(); g.clip(); for (let i = 0; i < 46; i++) { const x = -30 + r() * 60, y = -56 + r() * 56; for (let k = 0; k < 5; k++) { g.fillStyle = flower; g.beginPath(); g.arc(x + Math.cos(k * 1.26) * 1.3, y + Math.sin(k * 1.26) * 1.3, .9, 0, 7); g.fill(); } g.fillStyle = '#f5d24a'; g.beginPath(); g.arc(x, y, .55, 0, 7); g.fill(); g.fillStyle = '#6a9a4a'; g.beginPath(); g.ellipse(x + 2, y + 1.4, 1.2, .5, .6, 0, 7); g.fill(); }
      // smocking across the yoke
      g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = .7; for (let row = 0; row < 3; row++) { g.beginPath(); for (let x = -28; x <= 28; x += 3) g.lineTo(x, -40 + row * 3.4 + ((x / 3) % 2 ? 1.2 : -1.2)); g.stroke(); }
      g.strokeStyle = 'rgba(0,0,0,.12)'; g.lineWidth = 1.2; for (let x = -24; x <= 24; x += 8) { g.beginPath(); g.moveTo(x, -32); g.quadraticCurveTo(x + 2, -16, x - 1, -2); g.stroke(); } g.restore();
    // scalloped lace collar
    g.beginPath(); g.moveTo(-17, -58); g.quadraticCurveTo(0, -48, 17, -58); for (let i = 0; i <= 8; i++) { const u = 1 - i / 8, x = -17 + 34 * u, y = -58 + Math.sin(u * Math.PI) * 10 + 5; g.quadraticCurveTo(x + 2.2, y + 3.4, x, y); } g.closePath(); g.fillStyle = lace; g.fill(); ink(g, 1.1);
    g.save(); g.fillStyle = 'rgba(0,0,0,.18)'; for (let i = 0; i < 8; i++) { const u = (i + .5) / 8, x = -17 + 34 * u, y = -56 + Math.sin(u * Math.PI) * 10 + 4; g.beginPath(); g.arc(x, y, .8, 0, 7); g.fill(); } g.restore();
    // ribbon tie at the neck
    g.save(); g.translate(0, -47); for (const s of [-1, 1]) { g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(s * 8, -6, s * 10, 0); g.quadraticCurveTo(s * 8, 5, 0, 0); g.fillStyle = tie; g.fill(); ink(g, .9); }
      g.strokeStyle = tie; g.lineWidth = 2; g.beginPath(); g.moveTo(-1, 1); g.quadraticCurveTo(-4, 8, -2, 14); g.moveTo(1, 1); g.quadraticCurveTo(5, 9, 3, 13); g.stroke(); g.beginPath(); g.arc(0, 0, 1.8, 0, 7); g.fillStyle = sh(tie, -.15); g.fill(); g.restore();
    // ruffled hem
    g.beginPath(); g.moveTo(-31, -2); for (let i = 0; i <= 14; i++) { const x = -31 + i * 62 / 14; g.quadraticCurveTo(x - 2.2, 6, x, 2 + (i % 2)); } g.lineTo(31, -2); g.quadraticCurveTo(0, 4, -31, -2); g.fillStyle = sh(base, -.04); g.fill(); ink(g, 1.2);
  }


  // ---- colourways made from the one colour the closet lets you pick
  const mix = (a, b, k) => { const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); const A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
  const hex = (c, d) => (/^#[0-9a-f]{6}$/i.test(c || '') ? c : d);
  const light = (c) => { const n = parseInt(c.slice(1), 16); return ((n >> 16) * .3 + ((n >> 8) & 255) * .59 + (n & 255) * .11) > 150; };

  // ================================================================ SHOES (worn on the tip of his tail)
  // drawShoeLocal's frame: (0,0) is the opening his tail goes in, +y runs down to the ground at H, the toe points +x
  const NEWSHOE = {
    hightop: { draw: hightop, open: [-30, -70], H: 15, pal: (c) => [c, '#f4f0e6', light(c) ? '#1a1a20' : '#f4f0e6', '#f6f2e8', light(c) ? '#1a1a20' : '#f4f0e6'] },
    platform: { draw: platform, open: [-32, -68], H: 16, pal: (c) => [mix(c, '#ffffff', .72), c, mix(c, '#ff5fc8', .5), '#ffffff', c] },
  };
  NEWSHOE.skateshoe = { draw: skate, open: [-30, -48], H: 13, pal: (c) => [c, mix(c, '#2a2a30', .35), '#f2f0ea', '#e8c48a', '#f2f0ea'] };
  SHOE_H.platform = 16; TAILWEAR.platform = 'Y2K platform'; SHOE_H.skateshoe = 13; TAILWEAR.skateshoe = 'Suede skate shoe';
  const _shoe = drawShoeLocal;
  drawShoeLocal = window.drawShoeLocal = function (ctx, kind, c, t) {
    const S = NEWSHOE[kind]; if (!S) return _shoe(ctx, kind, c, t);
    const s = S.H / -S.open[1]; ctx.save(); ctx.translate(-S.open[0] * s, S.H); ctx.scale(s, s); S.draw(ctx, S.pal(hex(c, kind === 'hightop' ? '#c42326' : kind === 'skateshoe' ? '#3a5a8c' : '#7fbfff'))); ctx.restore();
  };

  // ================================================================ HATS (his head: a circle of r 13.5 at 0,0; v = facing, -1…1)
  const NEWHAT = {
    frostvisor: { draw: frostVisor, s: .37, y: -5, pal: (a, b) => [hex(a, '#f4f2ee'), hex(b, '#1c1c22'), '#3a2416', '#fff2b8'] },
    straw: { draw: straw, s: .4, y: -4, pal: (a, b) => ['#e6c98a', hex(a, '#f7a8c8'), hex(b, '#ffffff')] },
    trucker: { draw: trucker, s: .38, y: -1, flip: true, pal: (a, b) => [hex(b, '#f4f0e6'), hex(a, '#1f8f8c'), hex(a, '#1f8f8c'), '#1d2340'] },
    beanie: { draw: beanie, s: .44, y: -1, pal: (a, b) => [hex(a, '#3a3a42'), hex(b, '#c42326'), hex(b, '#f4f0e6')] },
    pombeanie: null,
    bucket: { draw: bucket, s: .44, y: -5, pal: (a, b) => [hex(a, '#3f6fa8'), hex(a, '#4a7cb8'), hex(b, '#ff8a3a')] },
  };
  HEADWEAR.frostvisor = 'Frosted-tip visor'; HEADWEAR.straw = 'Straw sun hat';
  const _hat = drawHeadwear;
  drawHeadwear = window.drawHeadwear = function (ctx, kind, v, t, color, color2) {
    const Hh = NEWHAT[kind]; if (!Hh) return _hat(ctx, kind, v, t, color, color2);
    ctx.save(); ctx.translate(1.4 * (v || 0), Hh.y); const sx = Hh.s * (Hh.flip && v > 0 ? -1 : 1) * (1 - .12 * Math.abs(v || 0)); ctx.scale(sx, Hh.s);
    Hh.draw(ctx, Hh.pal(color, color2)); ctx.restore();
  };

  // ================================================================ TOPS: the white V-neck (a tee with a deep V and no hood)
  if (typeof LONGWEAR !== 'undefined') LONGWEAR.vneck = { name: 'White V-neck', coat: '#fbfaf6', coatLight: '#ffffff', coatShade: '#d9d8d2', coatShine: 'rgba(255,255,255,.9)', lining: '#ecebe6', string: '#ecebe6', clasp: '#ecebe6', noHood: true, vneck: true,
    long: { len: .34, base: '#fbfaf6', alt: '#ecebe6', pattern: 'plain', details: [] } };
  if (typeof TOPS !== 'undefined' && typeof LONGWEAR !== 'undefined') { TOPS.vneck = LONGWEAR.vneck; }

  // ================================================================ LEGS: one huge JNCO-style jean leg down his body
  // fitted at the waist (under the belt), baggy all the way down, a ripped knee, contrast stitching, a frayed cuff
  window.LEGWEAR = { jnco: 'One-leg jeans', cargo: 'One-leg cargos', cords: 'One-leg cords', plaid: 'One-leg plaid skaters' };
  const LEG_DEF = { jnco: '#4a76b0', cargo: '#5f6b3a', cords: '#8a5a32', plaid: '#b81d2b' };
  const WASH = { '#4a76b0': '#e8a33c', '#2c2c34': '#c9c9d6', '#9cc3e6': '#e8a33c' };
  window.drawLegwear = function (ctx, kind, body, t, color, range) {
    if (!LEG_DEF[kind] || body.length < 20) return;
    const den = hex(kind !== 'jnco' && (!color || color === '#4a76b0') ? LEG_DEF[kind] : color, LEG_DEF[kind]), thread = kind === 'jnco' ? WASH[den] || '#e8a33c' : kind === 'cargo' ? '#2c3020' : kind === 'cords' ? '#f0d9a8' : '#141216', a0 = 1, a1 = body.length - 5;
    const lo = Math.max(a0, range ? range[0] : a0), hi = Math.min(a1, range ? range[1] : a1); if (hi - lo < 1) return;
    const pts = [], n = a1 - a0;
    for (let i = lo; i <= hi; i++) { const p = body[i], u = (i - a0) / n, q = body[Math.max(0, i - 1)], w = body[Math.min(body.length - 1, i + 1)], dx = w.x - q.x, dy = w.y - q.y, l = Math.hypot(dx, dy) || 1;
      const r = (p.r || 3) + 1.4 + Math.pow(u, 1.3) * (kind === 'cords' ? 4.5 : 7) + Math.sin(i * 1.7) * .25; pts.push({ x: p.x, y: p.y, nx: -dy / l, ny: dx / l, r, u }); }
    const side = (k) => pts.map((p) => [p.x + p.nx * p.r * k, p.y + p.ny * p.r * k]);
    const A = side(1), B = side(-1);
    const shape = () => { ctx.beginPath(); A.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); for (let i = B.length - 1; i >= 0; i--) ctx.lineTo(...B[i]); ctx.closePath(); };
    ctx.save(); ctx.lineJoin = 'round';
    shape(); const mid = pts[Math.floor(pts.length / 2)], gr = ctx.createLinearGradient(mid.x + mid.nx * mid.r, mid.y + mid.ny * mid.r, mid.x - mid.nx * mid.r, mid.y - mid.ny * mid.r);
    gr.addColorStop(0, sh(den, -.3)); gr.addColorStop(.4, sh(den, .14)); gr.addColorStop(.62, sh(den, .22)); gr.addColorStop(1, sh(den, -.28)); ctx.fillStyle = gr; ctx.fill();
    // twill, fades and stacked creases
    ctx.save(); shape(); ctx.clip();
    for (let i = 0; i < pts.length; i += 1) { const p = pts[i]; ctx.strokeStyle = 'rgba(255,255,255,.07)'; ctx.lineWidth = .5; ctx.beginPath(); ctx.moveTo(p.x + p.nx * p.r, p.y + p.ny * p.r); ctx.lineTo(p.x - p.nx * p.r + 2, p.y - p.ny * p.r + 2); ctx.stroke(); }
    const along = (k) => { ctx.beginPath(); pts.forEach((p, i) => { const x = p.x + p.nx * p.r * k, y = p.y + p.ny * p.r * k; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); };
    if (kind === 'cords') { for (let k = -.9; k <= .9; k += .18) { along(k); ctx.strokeStyle = 'rgba(0,0,0,.22)'; ctx.lineWidth = .9; ctx.stroke(); along(k + .07); ctx.strokeStyle = 'rgba(255,240,220,.14)'; ctx.lineWidth = .6; ctx.stroke(); } }
    if (kind === 'plaid') { // a tartan: dark bands both ways, thin yellow overcheck
      for (const k of [-.55, .05, .62]) { along(k); ctx.strokeStyle = 'rgba(12,10,20,.42)'; ctx.lineWidth = 3.4; ctx.stroke(); along(k + .2); ctx.strokeStyle = 'rgba(242,196,28,.55)'; ctx.lineWidth = .45; ctx.stroke(); }
      for (let i = 2; i < pts.length; i += 5) { const p = pts[i]; ctx.strokeStyle = 'rgba(12,10,20,.38)'; ctx.lineWidth = 3.2; ctx.beginPath(); ctx.moveTo(p.x + p.nx * p.r * 1.1, p.y + p.ny * p.r * 1.1); ctx.lineTo(p.x - p.nx * p.r * 1.1, p.y - p.ny * p.r * 1.1); ctx.stroke();
        const q = pts[Math.min(pts.length - 1, i + 2)]; ctx.strokeStyle = 'rgba(242,196,28,.5)'; ctx.lineWidth = .45; ctx.beginPath(); ctx.moveTo(q.x + q.nx * q.r * 1.1, q.y + q.ny * q.r * 1.1); ctx.lineTo(q.x - q.nx * q.r * 1.1, q.y - q.ny * q.r * 1.1); ctx.stroke(); } }
    for (let i = 3; i < pts.length; i += 3) { const p = pts[i]; if (p.u < .55) continue; ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = .8; ctx.beginPath(); ctx.moveTo(p.x + p.nx * p.r, p.y + p.ny * p.r); ctx.quadraticCurveTo(p.x + 2, p.y + 2, p.x - p.nx * p.r, p.y - p.ny * p.r); ctx.stroke(); }
    ctx.restore();
    shape(); ctx.strokeStyle = K; ctx.lineWidth = 1.2; ctx.stroke();
    // double contrast stitching down the outseam
    for (const k of [.72, .6]) { ctx.save(); ctx.setLineDash([1.4, 1.1]); ctx.strokeStyle = thread; ctx.lineWidth = .5; ctx.beginPath(); pts.forEach((p, i) => { const x = p.x + p.nx * p.r * k, y = p.y + p.ny * p.r * k; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.stroke(); ctx.restore(); }
    // cargo: a big bellows pocket on the thigh with a flap, a snap and a little loop
    const kn = pts.find((p) => p.u >= .42), pk = pts.find((p) => p.u >= .3);
    if (kind === 'cargo' && pk) { ctx.save(); ctx.translate(pk.x + pk.nx * pk.r * .2, pk.y + pk.ny * pk.r * .2); ctx.rotate(Math.atan2(pk.ny, pk.nx) + Math.PI / 2);
      ctx.beginPath(); ctx.roundRect(-6, -pk.r * .55, 12, pk.r * 1.15, 1.6); ctx.fillStyle = sh(den, .1); ctx.fill(); ctx.strokeStyle = K; ctx.lineWidth = .9; ctx.stroke();
      ctx.save(); ctx.setLineDash([1, .9]); ctx.strokeStyle = thread; ctx.lineWidth = .4; ctx.beginPath(); ctx.roundRect(-5, -pk.r * .45, 10, pk.r * .95, 1.2); ctx.stroke(); ctx.restore();
      ctx.beginPath(); ctx.moveTo(-6.6, -pk.r * .62); ctx.lineTo(6.6, -pk.r * .62); ctx.lineTo(6, -pk.r * .2); ctx.lineTo(-6, -pk.r * .2); ctx.closePath(); ctx.fillStyle = sh(den, -.08); ctx.fill(); ctx.strokeStyle = K; ctx.lineWidth = .9; ctx.stroke();
      ctx.beginPath(); ctx.arc(0, -pk.r * .3, .9, 0, 7); ctx.fillStyle = '#c9ced6'; ctx.fill(); ctx.restore(); }
    if (kind === 'cords' && kn) { // a patched knee, stitched on by hand
      ctx.save(); ctx.translate(kn.x, kn.y); ctx.rotate(Math.atan2(kn.ny, kn.nx) + Math.PI / 2); ctx.beginPath(); ctx.ellipse(0, 0, 4.6, 3.4, 0, 0, 7); ctx.fillStyle = '#e0b44a'; ctx.fill(); ctx.strokeStyle = K; ctx.lineWidth = .8; ctx.stroke();
      ctx.strokeStyle = '#3a2416'; ctx.lineWidth = .45; for (let a = 0; a < 6.28; a += .45) { ctx.beginPath(); ctx.moveTo(Math.cos(a) * 3.6, Math.sin(a) * 2.6); ctx.lineTo(Math.cos(a) * 5.4, Math.sin(a) * 4.1); ctx.stroke(); } ctx.restore(); }
    if (kind === 'plaid' && kn) { // safety pins down the outseam
      for (const u of [.5, .58, .66]) { const p = pts.find((q) => q.u >= u); if (!p) continue; const x = p.x + p.nx * p.r * .8, y = p.y + p.ny * p.r * .8; ctx.strokeStyle = '#e6e9ee'; ctx.lineWidth = .6; ctx.beginPath(); ctx.ellipse(x, y, 2.2, .8, Math.atan2(p.ny, p.nx) + Math.PI / 2, 0, 7); ctx.stroke(); } }
    if (kind === 'jnco' && kn) { const r = rng(7); ctx.save(); ctx.translate(kn.x, kn.y); ctx.rotate(Math.atan2(kn.ny, kn.nx) + Math.PI / 2);
      ctx.beginPath(); for (let i = 0; i <= 18; i++) { const a = i / 18 * Math.PI * 2, rr = (i % 2 ? 2.2 : 3) + r() * .8; ctx.lineTo(Math.cos(a) * rr * 1.6, Math.sin(a) * rr * .8); } ctx.closePath(); ctx.fillStyle = '#e4d3bd'; ctx.fill(); ctx.strokeStyle = '#f7f1e6'; ctx.lineWidth = .8; ctx.stroke();
      ctx.strokeStyle = '#fbf8f2'; ctx.lineWidth = .4; for (let y = -1.6; y <= 1.6; y += .7) { ctx.beginPath(); ctx.moveTo(-4.4, y); ctx.quadraticCurveTo(0, y + .4, 4.4, y); ctx.stroke(); }
      ctx.restore(); }
    // the frayed cuff where the leg ends (only on the stretch that has the end)
    if (hi === a1) { const e = pts[pts.length - 1], pr = pts[Math.max(0, pts.length - 3)], ang = Math.atan2(e.y - pr.y, e.x - pr.x);
      ctx.save(); ctx.translate(e.x, e.y); ctx.rotate(ang); ctx.beginPath(); ctx.roundRect(-3.2, -e.r - 1, 4.2, e.r * 2 + 2, 1.2); ctx.fillStyle = sh(den, .2); ctx.fill(); ctx.strokeStyle = K; ctx.lineWidth = 1; ctx.stroke();
      ctx.save(); ctx.setLineDash([1.2, 1]); ctx.strokeStyle = thread; ctx.lineWidth = .45; ctx.beginPath(); ctx.moveTo(-2.2, -e.r); ctx.lineTo(-2.2, e.r); ctx.stroke(); ctx.restore();
      if (kind === 'cargo') { ctx.strokeStyle = '#141216'; ctx.lineWidth = .6; ctx.beginPath(); ctx.moveTo(-1, e.r * .3); ctx.quadraticCurveTo(4, e.r * .5, 3, e.r + 4); ctx.stroke(); ctx.beginPath(); ctx.roundRect(1.8, e.r + 3.4, 2.4, 3, .8); ctx.fillStyle = '#2c3020'; ctx.fill(); }
      else if (kind === 'jnco' && ((ctx.strokeStyle = 'rgba(245,240,230,.85)'), (ctx.lineWidth = .4), true)) for (let y = -e.r; y <= e.r; y += .9) { ctx.beginPath(); ctx.moveTo(1, y); ctx.lineTo(2.4 + Math.sin(y * 3) * .6, y + .3); ctx.stroke(); } ctx.restore(); }
    ctx.restore();
  };
  // the jeans hanging on the closet rail
  // on the closet rail: the real leg as he wears it, hung straight down from a clip hanger, so each pair shows its own details
  window.drawLegwearFlat = function (ctx, kind, color) { if (!LEG_DEF[kind]) return;
    const body = []; for (let i = 0; i < 44; i++) body.push({ x: Math.sin(i * .2) * .6, y: -150 + i * 4.2, r: 3.2 });
    ctx.save(); ctx.scale(1.9, 1.15); ctx.translate(0, -18); drawLegwear(ctx, kind, body, 0, color); ctx.restore();
    // the waistband and its clips
    ctx.fillStyle = '#2a2a30'; ctx.fillRect(-11, -190, 22, 6); ctx.fillStyle = '#c9ced6'; for (const x of [-9, 7]) ctx.fillRect(x, -193, 3, 8); };
  // a flat picture of any new piece (for the closet's racks)
  window.WEAR2 = { hightop, platform, frostVisor, straw, trucker, beanie, bucket, vneck, oneLeg, prairie };

  // ================================================================ the styles that use them
  if (typeof STYLES !== 'undefined') {
    Object.assign(STYLES.y2k, { top: 'vneck', len: undefined, head: 'frostvisor', headColor: '#f4f2ee', headColor2: '#1c1c22', legs: 'jnco', legsColor: '#4a76b0', belt: 'studded', chain: true, tail: 'platform', tailColor: '#7fbfff', eyes: 'shield', ears: undefined, neck: 'ballchain' });
    Object.assign(STYLES.cottagecore, { legs: 'cords', legsColor: '#8a5a32', head: 'straw', headColor: '#f7a8c8', headColor2: '#ffffff' });
    Object.assign(STYLES.skater, { legs: 'plaid', legsColor: '#b81d2b', head: 'beanie', headColor: '#3a3a42', headColor2: '#c42326', tail: 'hightop', tailColor: '#c42326' });
    Object.assign(STYLES.gorpcore, { legs: 'cargo', legsColor: '#5f6b3a', head: 'bucket', headColor: '#5a6a3a', headColor2: '#ff8a3a' });
  }
  if (typeof OUTFIT_SLOTS !== 'undefined') OUTFIT_SLOTS.legs = window.LEGWEAR;
})();
