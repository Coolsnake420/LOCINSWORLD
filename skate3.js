// More inline skates for the shoe rack: a soft-boot rec blade, a low carbon speed skate with five big wheels on a long
// frame, and a 90s neon hard-shell with see-through wheels and a heel brake. They ride, spin and get worn on the tip
// of his tail just like the aggressive skate. All original designs, no brand marks. Loaded after skate2.js.
(function () {
  if (!window.SKATE2) return;
  const K = '#120c14', S2 = window.SKATE2;
  const sh = (c, k) => { const m = /^#?([0-9a-f]{6})$/i.exec(c || ''); if (!m) return c; const n = parseInt(m[1], 16), f = (v) => Math.max(0, Math.min(255, Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k)))); return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`; };
  const ink = (g, w = 1.4) => { g.strokeStyle = K; g.lineWidth = w; g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke(); };
  const lg = (g, x0, y0, x1, y1, s) => { const gr = g.createLinearGradient(x0, y0, x1, y1); s.forEach(([o, c]) => gr.addColorStop(o, c)); return gr; };
  const lum = (c) => { const n = parseInt((c || '#888888').replace('#', ''), 16); return ((n >> 16) * .3 + ((n >> 8) & 255) * .59 + (n & 255) * .11) / 255; };
  function wheel(g, x, r, roll, col, y = -r, clear = false) {
    g.save(); g.translate(x, y);
    g.beginPath(); g.arc(0, 0, r, 0, 7);
    if (clear) { g.globalAlpha = .72; g.fillStyle = lg(g, 0, -r, 0, r, [[0, sh(col, .55)], [.5, col], [1, sh(col, -.25)]]); g.fill(); g.globalAlpha = 1; }
    else { g.fillStyle = lg(g, 0, -r, 0, r, [[0, sh(col, .35)], [.55, col], [1, sh(col, -.35)]]); g.fill(); }
    ink(g, 1.1);
    g.rotate(roll); g.beginPath(); g.arc(0, 0, r * .52, 0, 7); g.fillStyle = clear ? 'rgba(255,255,255,.55)' : '#d9dde2'; g.fill(); g.strokeStyle = K; g.lineWidth = .7; g.stroke();
    for (let k = 0; k < 5; k++) { g.save(); g.rotate(k * Math.PI * 2 / 5); g.fillStyle = clear ? sh(col, -.35) : '#6d737d'; g.beginPath(); g.ellipse(0, -r * .32, r * .09, r * .17, 0, 0, 7); g.fill(); g.restore(); }
    g.beginPath(); g.arc(0, 0, r * .14, 0, 7); g.fillStyle = '#3a3e46'; g.fill();
    if (clear) { g.rotate(-roll); g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(-r * .45, -r * .45, r * .18, r * .1, -.7, 0, 7); g.fill(); }
    g.restore();
  }
  const bolt = (g, x, y, r = 2.2) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = lg(g, x - r, y - r, x + r, y + r, [[0, '#fff'], [1, '#8a909a']]); g.fill(); ink(g, .7); g.beginPath(); g.arc(x, y, r * .4, 0, 7); g.fillStyle = '#3a3e46'; g.fill(); };
  function frame(g, x0, x1, top, bot, col, cut) {
    g.beginPath(); g.moveTo(x0, top); g.lineTo(x1, top); g.quadraticCurveTo(x1 + 3, (top + bot) / 2, x1 - 1, bot); g.lineTo(x0 + 1, bot); g.quadraticCurveTo(x0 - 3, (top + bot) / 2, x0, top); g.closePath();
    g.fillStyle = lg(g, 0, top, 0, bot, [[0, sh(col, .45)], [.5, col], [1, sh(col, -.35)]]); g.fill(); ink(g, 1.2);
    if (cut) for (const c of cut) { g.beginPath(); g.ellipse(c, (top + bot) / 2 - .5, 3.6, (bot - top) * .26, 0, 0, 7); g.fillStyle = 'rgba(10,8,14,.75)'; g.fill(); }
  }
  function brake(g, x, col = '#1c1b22') {
    g.beginPath(); g.moveTo(x, -24); g.lineTo(x - 10, -22); g.quadraticCurveTo(x - 16, -16, x - 15, -6); g.lineTo(x - 8, -5); g.quadraticCurveTo(x - 6, -14, x, -16); g.closePath();
    g.fillStyle = lg(g, x - 16, -24, x, -5, [[0, sh(col, .3)], [1, col]]); g.fill(); ink(g, 1.1);
    g.fillStyle = '#e8e2d2'; g.beginPath(); g.roundRect(x - 16, -8, 8, 3.4, 1); g.fill(); ink(g, .7);
  }

  // ---- REC BLADE: soft mesh boot, padded collar, plastic cuff with a buckle, four 80s, a heel brake
  function rec(g, c, roll) {
    const R = 8, acc = c, dark = '#26252c', mesh = '#3c3b44';
    brake(g, -34);
    for (const x of [-27, -9, 9, 27]) wheel(g, x, R, roll, lum(c) > .6 ? '#30303a' : '#f0ece2');
    frame(g, -36, 37, -19, -10, '#b9bec6', [-18, 0, 18]);
    for (const x of [-27, -9, 9, 27]) bolt(g, x, -R);
    // sole
    g.beginPath(); g.moveTo(-36, -19); g.lineTo(37, -19); g.quadraticCurveTo(40, -22, 38, -25); g.lineTo(-35, -25); g.closePath(); g.fillStyle = dark; g.fill(); ink(g, 1.2);
    // soft boot
    const boot = () => { g.beginPath(); g.moveTo(-35, -25); g.lineTo(-36, -64); g.quadraticCurveTo(-36, -76, -26, -78); g.lineTo(-10, -78); g.quadraticCurveTo(-4, -66, 2, -54); g.quadraticCurveTo(18, -46, 30, -40); g.quadraticCurveTo(41, -34, 38, -25); g.closePath(); };
    boot(); g.fillStyle = lg(g, 0, -78, 0, -25, [[0, sh(mesh, .2)], [1, sh(mesh, -.25)]]); g.fill();
    g.save(); boot(); g.clip(); g.strokeStyle = 'rgba(255,255,255,.08)'; g.lineWidth = .6; for (let i = -80; i < 80; i += 2.6) { g.beginPath(); g.moveTo(i, -25); g.lineTo(i + 40, -80); g.moveTo(i, -80); g.lineTo(i + 40, -25); g.stroke(); }
      // toe cap and heel in coloured synthetic
      g.beginPath(); g.moveTo(14, -25); g.quadraticCurveTo(16, -42, 28, -41); g.quadraticCurveTo(42, -36, 40, -25); g.closePath(); g.fillStyle = lg(g, 0, -42, 0, -25, [[0, sh(acc, .25)], [1, sh(acc, -.2)]]); g.fill(); ink(g, 1);
      g.beginPath(); g.moveTo(-37, -25); g.lineTo(-37, -48); g.quadraticCurveTo(-26, -46, -22, -36); g.lineTo(-20, -25); g.closePath(); g.fillStyle = lg(g, 0, -48, 0, -25, [[0, sh(acc, .2)], [1, sh(acc, -.25)]]); g.fill(); ink(g, 1);
      // a swoosh-free wave of reflective piping along the side
      g.strokeStyle = 'rgba(235,240,245,.85)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(-30, -32); g.bezierCurveTo(-12, -40, 0, -28, 20, -34); g.stroke();
    g.restore(); boot(); ink(g, 1.6);
    // padded collar and tongue
    g.beginPath(); g.moveTo(-33, -74); g.quadraticCurveTo(-30, -84, -20, -84); g.lineTo(-8, -82); g.quadraticCurveTo(-6, -78, -10, -76); g.lineTo(-30, -72); g.closePath(); g.fillStyle = '#1c1b22'; g.fill(); ink(g, 1.1);
    g.beginPath(); g.moveTo(-10, -80); g.quadraticCurveTo(-2, -86, 2, -80); g.quadraticCurveTo(4, -66, 6, -54); g.lineTo(-1, -56); g.closePath(); g.fillStyle = sh(acc, -.1); g.fill(); ink(g, 1);
    // laces
    g.strokeStyle = '#f2f0ea'; g.lineWidth = 1.3; for (let i = 0; i < 4; i++) { const x = -2 + i * 5.4, y = -60 + i * 4.4; g.beginPath(); g.moveTo(x - 3, y); g.lineTo(x + 3, y + 2.6); g.moveTo(x + 3, y); g.lineTo(x - 3, y + 2.6); g.stroke(); }
    // plastic cuff with buckle strap
    const cuff = () => { g.beginPath(); g.moveTo(-38, -46); g.quadraticCurveTo(-40, -72, -30, -76); g.lineTo(-24, -76); g.quadraticCurveTo(-26, -62, -22, -50); g.quadraticCurveTo(-28, -44, -38, -46); g.closePath(); };
    cuff(); g.fillStyle = lg(g, -40, 0, -22, 0, [[0, sh(acc, .3)], [1, sh(acc, -.25)]]); g.fill(); ink(g, 1.3); bolt(g, -29, -50, 2.8);
    g.beginPath(); g.moveTo(-38, -68); g.lineTo(-6, -72); g.lineTo(-5, -66); g.lineTo(-37, -62); g.closePath(); g.fillStyle = '#1c1b22'; g.fill(); ink(g, .9);
    g.beginPath(); g.roundRect(-16, -73, 9, 7, 1.5); g.fillStyle = lg(g, 0, -73, 0, -66, [[0, '#ffffff'], [1, '#8a909a']]); g.fill(); ink(g, .8);
  }

  // ---- SPEED SKATE: low glossy carbon shoe, one strap, a long frame and five big wheels
  function speed(g, c, roll) {
    const R = 8.4, carbon = '#17171c';
    const xs = [-40, -20, 0, 20, 40];
    for (const x of xs) wheel(g, x, R, roll, c === '#16161c' ? '#d9dde2' : c);
    frame(g, -46, 47, -21, -12, '#2a2c33', [-30, -10, 10, 30]);
    g.fillStyle = sh(c, .1); g.fillRect(-40, -17.5, 80, 1.6);
    for (const x of xs) bolt(g, x, -R, 2);
    // two mounting posts up to the shoe
    for (const x of [-30, 26]) { g.beginPath(); g.moveTo(x - 4, -21); g.lineTo(x - 3, -27); g.lineTo(x + 3, -27); g.lineTo(x + 4, -21); g.closePath(); g.fillStyle = '#3a3e46'; g.fill(); ink(g, .8); }
    // low boot: carbon heel cup, gloss
    const shoe = () => { g.beginPath(); g.moveTo(-36, -27); g.lineTo(-38, -50); g.quadraticCurveTo(-36, -58, -26, -57); g.lineTo(-14, -56); g.quadraticCurveTo(-6, -48, 4, -42); g.quadraticCurveTo(26, -38, 36, -33); g.quadraticCurveTo(42, -30, 38, -27); g.closePath(); };
    shoe(); g.fillStyle = lg(g, 0, -58, 0, -27, [[0, '#3a3a44'], [.4, carbon], [1, '#050507']]); g.fill();
    g.save(); shoe(); g.clip(); g.globalAlpha = .18; for (let x = -40; x < 42; x += 3) for (let y = -58; y < -26; y += 3) { g.fillStyle = ((x + y) / 3) % 2 ? '#8a8f9a' : '#000'; g.fillRect(x, y, 1.5, 1.5); } g.globalAlpha = 1;
      g.fillStyle = 'rgba(255,255,255,.22)'; g.beginPath(); g.ellipse(-24, -48, 9, 3, -.2, 0, 7); g.fill(); g.beginPath(); g.ellipse(22, -37, 10, 2, -.2, 0, 7); g.fill();
      g.fillStyle = c; g.beginPath(); g.moveTo(-38, -36); g.lineTo(38, -30); g.lineTo(38, -28); g.lineTo(-38, -33); g.closePath(); g.fill();
    g.restore(); shoe(); ink(g, 1.6);
    // sole edge
    g.fillStyle = '#e9e4d8'; g.beginPath(); g.moveTo(-37, -27); g.lineTo(39, -27); g.lineTo(38, -25); g.lineTo(-36, -25); g.closePath(); g.fill(); ink(g, .8);
    // tongue + laces + a velcro strap across the instep
    g.beginPath(); g.moveTo(-14, -56); g.quadraticCurveTo(-10, -64, -4, -60); g.quadraticCurveTo(2, -50, 8, -44); g.lineTo(2, -44); g.closePath(); g.fillStyle = '#2a2a32'; g.fill(); ink(g, .9);
    g.strokeStyle = sh(c, .2); g.lineWidth = 1.2; for (let i = 0; i < 3; i++) { const x = -6 + i * 6, y = -55 + i * 4.5; g.beginPath(); g.moveTo(x - 3, y); g.lineTo(x + 3, y + 2.4); g.moveTo(x + 3, y); g.lineTo(x - 3, y + 2.4); g.stroke(); }
    g.beginPath(); g.moveTo(-24, -56); g.lineTo(-12, -58); g.lineTo(-4, -46); g.lineTo(-16, -44); g.closePath(); g.fillStyle = c; g.fill(); ink(g, .9);
    g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = .5; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(-22 + k * 2.5, -55.5); g.lineTo(-14 + k * 2.5, -45); g.stroke(); }
  }

  // ---- 90s NEON: white hard shell with paint splatter, a coloured cuff, three buckles, see-through wheels, brake
  function retro(g, c, roll) {
    const R = 7.6, shell = '#f4f2ee';
    brake(g, -34, '#2a2930');
    for (const x of [-26, -9, 8, 25]) wheel(g, x, R, roll, c, -R, true);
    frame(g, -35, 35, -18, -9, '#1c1b22', null);
    for (const x of [-26, -9, 8, 25]) bolt(g, x, -R, 1.9);
    const body = () => { g.beginPath(); g.moveTo(-34, -18); g.lineTo(36, -18); g.quadraticCurveTo(41, -22, 38, -28); g.quadraticCurveTo(28, -40, 10, -46); g.quadraticCurveTo(0, -52, -2, -62); g.lineTo(-30, -62); g.quadraticCurveTo(-36, -50, -34, -18); g.closePath(); };
    body(); g.fillStyle = lg(g, 0, -62, 0, -18, [[0, '#ffffff'], [.7, shell], [1, '#c9c6c0']]); g.fill();
    g.save(); body(); g.clip();
      const r = ((s) => () => ((s = (s * 16807) % 2147483647) / 2147483647))(11);
      const cols = [c, '#ff2fa6', '#ffe62e', '#2ee6ff'];
      for (let i = 0; i < 30; i++) { g.fillStyle = cols[i % 4]; g.globalAlpha = .85; const x = -34 + r() * 72, y = -60 + r() * 42, s = .8 + r() * 2.6; g.beginPath(); g.ellipse(x, y, s, s * (.5 + r()), r() * 3, 0, 7); g.fill(); }
      g.globalAlpha = 1; g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.ellipse(24, -32, 9, 3, -.4, 0, 7); g.fill();
      g.fillStyle = '#1c1b22'; g.fillRect(-40, -22, 84, 4);
    g.restore(); body(); ink(g, 1.6);
    // tall coloured cuff
    const cuff = () => { g.beginPath(); g.moveTo(-36, -38); g.quadraticCurveTo(-40, -74, -28, -82); g.lineTo(-6, -80); g.quadraticCurveTo(0, -66, -6, -50); g.quadraticCurveTo(-18, -40, -36, -38); g.closePath(); };
    cuff(); g.fillStyle = lg(g, -38, -82, -4, -40, [[0, sh(c, .35)], [1, sh(c, -.25)]]); g.fill(); ink(g, 1.5); bolt(g, -21, -46, 3.2);
    g.beginPath(); g.moveTo(-28, -82); g.quadraticCurveTo(-26, -90, -16, -89); g.lineTo(-8, -86); g.lineTo(-7, -80); g.closePath(); g.fillStyle = '#1c1b22'; g.fill(); ink(g, 1);
    // three buckles: two on the shell, one on the cuff
    const buckle = (x0, y0, x1, y1) => { g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.strokeStyle = '#1c1b22'; g.lineWidth = 4.4; g.lineCap = 'butt'; g.stroke(); g.strokeStyle = K; g.lineWidth = .6; g.stroke();
      const mx = x1 - (x1 - x0) * .3, my = y1 - (y1 - y0) * .3; g.save(); g.translate(mx, my); g.rotate(Math.atan2(y1 - y0, x1 - x0)); g.beginPath(); g.roundRect(-5, -3.4, 10, 6.8, 1.4); g.fillStyle = lg(g, 0, -3, 0, 3, [[0, '#fff'], [1, '#9aa0a8']]); g.fill(); ink(g, .7); g.restore(); };
    buckle(-1, -58, 16, -42); buckle(14, -44, 30, -32); buckle(-38, -70, -6, -74);
  }

  const MODELS = { recblade: { name: 'Rec blade', draw: rec, col: '#2fb36a', open: [16, 80] }, speedblade: { name: 'Speed skate', draw: speed, col: '#ff6a1a', open: [14, 58] }, retroblade: { name: '90s neon blade', draw: retro, col: '#7a3cff', open: [16, 84] } };
  window.SKATE_KEYS = ['skate'].concat(Object.keys(MODELS));
  window.isSkate = (k) => window.SKATE_KEYS.includes(k);
  if (typeof TAILWEAR !== 'undefined') { TAILWEAR.skate = 'Aggressive skate'; for (const [k, m] of Object.entries(MODELS)) TAILWEAR[k] = m.name; }
  if (typeof OUTFIT_SLOTS !== 'undefined' && OUTFIT_SLOTS.tail && OUTFIT_SLOTS.tail !== TAILWEAR) for (const [k, m] of Object.entries(MODELS)) OUTFIT_SLOTS.tail[k] = m.name;
  window.SKATE_COLS = Object.fromEntries(Object.entries(MODELS).map(([k, m]) => [k, m.col]));

  const sideOf = (model, g, color, roll) => { const m = MODELS[model]; if (m) m.draw(g, color || m.col, roll); else S2.side(g, S2.pal(color || '#1f8f8c'), roll); };
  function turned(g, model, color, c, roll) {
    const a = Math.abs(c);
    if (a < .32) { const m = MODELS[model]; const P = S2.pal(color || (m ? m.col : '#1f8f8c')); if (model === 'retroblade') P.wheel = color || m.col; if (model === 'speedblade') { P.shell = '#17171c'; P.cuff = '#17171c'; } if (model === 'recblade') P.shell = '#3c3b44'; S2.front(g, P, roll); return; }
    g.save(); g.scale(Math.sign(c) * (.25 + .75 * a), 1); sideOf(model, g, color, roll); g.restore();
  }
  const SC = 18 / 78;
  const _big = window.drawBigSkate, _bigF = window.drawBigSkateFront, _worn = window.drawSkateWorn;
  drawBigSkate = window.drawBigSkate = function (ctx, x, y, dir, color, t, roll, model) {
    if (!MODELS[model]) return _big.apply(this, arguments);
    ctx.save(); ctx.translate(x, y); ctx.scale(1.7 * SC, 1.7 * SC);
    turned(ctx, model, color, typeof dir === 'number' && Math.abs(dir) <= 1 ? dir : (dir || 1), roll || 0); ctx.restore();
  };
  drawBigSkateFront = window.drawBigSkateFront = function (ctx, x, y, color, t, model) {
    if (!MODELS[model]) return _bigF.apply(this, arguments);
    ctx.save(); ctx.translate(x, y); ctx.scale(1.7 * SC, 1.7 * SC); turned(ctx, model, color, 0, t * 6); ctx.restore();
  };
  window.drawSkateWorn = function (ctx, tip, prev, color, t, model) {
    const m = MODELS[model]; if (!m) return _worn.apply(this, arguments);
    const ang = Math.atan2(tip.y - prev.y, tip.x - prev.x), flip = Math.cos(ang) < 0 ? -1 : 1, wob = Math.sin(t * 9) * .04;
    ctx.save(); ctx.translate(tip.x, tip.y); ctx.rotate(ang + wob * flip); ctx.scale(1, flip);
    ctx.translate(-2, 0); ctx.rotate(-Math.PI / 2); ctx.scale(.36, .36); ctx.translate(m.open[0], m.open[1]);
    m.draw(ctx, color || m.col, t * .5); ctx.restore();
  };
  const _tw = drawTailwear;
  drawTailwear = window.drawTailwear = function (ctx, kind, body, t, color) {
    if (!MODELS[kind] || !body || body.length < 4) return _tw.apply(this, arguments);
    const tip = body[body.length - 1], prev = body[body.length - 4], ang = Math.atan2(tip.y - prev.y, tip.x - prev.x);
    ctx.save(); ctx.globalAlpha *= .18; ctx.fillStyle = '#1a1020'; ctx.beginPath(); ctx.ellipse(tip.x + Math.cos(ang) * 12, tip.y + 5, 16, 2.2, 0, 0, 7); ctx.fill(); ctx.restore();
    window.drawSkateWorn(ctx, tip, prev, color, t, kind);
  };
  window.SKATE3 = { MODELS, sideOf, turned };
})();
