// A facelift for the four original homes (cabin, ruin, burrow, lookout), in the hand-inked style the newer pieces use.
// Each home is still drawn by its own code; while it draws, every big surface it fills is recognised by its outline
// and given a proper material right then, before the windows and doors go on top of it: real planks with grain
// and knots on the cabin, scalloped shingles, a hill of grass blades over the burrow, cut stone round its door,
// panelled concrete with rivets and rust on the lookout. Then ground clutter, cast shadows and ink hatching go on.
// Loaded after houses2.js (and after ink.js when it's there).
(function () {
  if (typeof HOUSE_STYLES === 'undefined' || typeof fShape !== 'function') return;
  const K = '#120c14', H = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  // hand-ruled hatching: short slanted strokes, a little uneven, kept inside the box (and the shape's clip)
  const hatch = (g, x0, y0, x1, y1, gap, ang, a, seed) => { g.save(); g.beginPath(); g.rect(x0, y0, x1 - x0, y1 - y0); g.clip(); g.strokeStyle = K; g.globalAlpha = a; g.lineCap = 'round';
    const dx = Math.cos(ang), dy = Math.sin(ang), L = Math.hypot(x1 - x0, y1 - y0);
    for (let k = -L, i = 0; k < L; k += gap, i++) { const ox = x0 + (x1 - x0) / 2 - dy * k, oy = y0 + (y1 - y0) / 2 + dx * k, l = L * (.35 + H(seed + i) * .5), sh = (H(seed * 3 + i) - .5) * L * .4;
      g.lineWidth = .3 + H(i + seed) * .25; g.beginPath(); g.moveTo(ox + dx * (sh - l / 2), oy + dy * (sh - l / 2)); g.lineTo(ox + dx * (sh + l / 2), oy + dy * (sh + l / 2)); g.stroke(); }
    g.restore(); };

  // ---------------------------------------------------------------- materials (drawn inside the shape's clip)
  const M = {
    planks(g, b, o) {   // horizontal boards: each a slightly different tone, grain running along it, knots, nail heads
      const step = o.step || 7.2;
      for (let y = b.y1, i = 0; y > b.y0 - step; y -= step, i++) {
        g.fillStyle = `rgba(${H(i) < .5 ? '255,235,200' : '60,30,10'},${.05 + H(i * 3) * .08})`; g.fillRect(b.x0, y - step, b.x1 - b.x0, step);
        g.fillStyle = 'rgba(60,30,12,.28)'; g.fillRect(b.x0, y - 1.3, b.x1 - b.x0, 1.3);            // shadow under each board
        g.fillStyle = 'rgba(255,240,210,.22)'; g.fillRect(b.x0, y - step + .2, b.x1 - b.x0, .6);    // lit top edge
        g.strokeStyle = 'rgba(80,45,20,.28)'; g.lineWidth = .35;
        for (let k = 0; k < 3; k++) { const yy = y - step * (.3 + k * .22); g.beginPath(); for (let x = b.x0; x <= b.x1; x += 3) g.lineTo(x, yy + Math.sin(x * .19 + i * 2 + k) * .55); g.stroke(); }
        const kx = b.x0 + H(i * 7) * (b.x1 - b.x0); if (H(i * 11) < .55) { g.fillStyle = 'rgba(70,35,15,.5)'; g.beginPath(); g.ellipse(kx, y - step / 2, 1.5, .9, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(70,35,15,.3)'; g.beginPath(); g.ellipse(kx, y - step / 2, 2.6, 1.6, 0, 0, 7); g.stroke(); }
        for (const nx of [b.x0 + 2.4, b.x1 - 2.4]) { g.fillStyle = 'rgba(40,30,30,.65)'; g.beginPath(); g.arc(nx, y - step / 2, .5, 0, 7); g.fill(); }
      }
      if (o.shade) hatch(g, b.x0, b.y0, b.x1, b.y1, 2.2, .95, o.shade, 3);
    },
    shingles(g, b) {   // scalloped edges on every row of shingles, with moss in the gaps
      g.strokeStyle = 'rgba(0,0,0,.55)'; g.lineWidth = .45;
      for (let y = b.y0, r = 0; y < b.y1 + 4; y += 4.2, r++) { g.beginPath(); for (let x = b.x0 - 4 + (r % 2) * 2.5; x < b.x1 + 4; x += 5) { g.moveTo(x, y); g.arc(x + 2.5, y, 2.5, Math.PI, 0, true); } g.stroke(); }
      g.strokeStyle = 'rgba(200,210,255,.14)'; g.lineWidth = .4; for (let y = b.y0 + 1, r = 0; y < b.y1; y += 4.2, r++) { g.beginPath(); g.moveTo(b.x0, y); g.lineTo(b.x1, y); g.stroke(); }
      for (let i = 0; i < 26; i++) { g.fillStyle = ['rgba(80,140,70,.8)', 'rgba(120,170,80,.7)'][i % 2]; g.beginPath(); g.arc(b.x0 + H(i + 4) * (b.x1 - b.x0), b.y0 + H(i * 9) * (b.y1 - b.y0), .5 + H(i) * .9, 0, 7); g.fill(); }
      hatch(g, b.x0, b.y0, b.x1, b.y1, 2.4, .5, .22, 9);
    },
    door(g, b) {   // vertical boards on the door, with iron straps
      for (let x = b.x0 + 4.3; x < b.x1; x += 4.3) { g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x, b.y0, .7, b.y1 - b.y0); g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(x + .7, b.y0, .4, b.y1 - b.y0); }
      g.strokeStyle = 'rgba(60,40,30,.25)'; g.lineWidth = .3; for (let x = b.x0 + 1; x < b.x1; x += 1.4) { g.beginPath(); g.moveTo(x, b.y0); for (let y = b.y0; y < b.y1; y += 3) g.lineTo(x + Math.sin(y * .3 + x) * .3, y); g.stroke(); }
      for (const y of [b.y1 - 7, b.y0 + 12]) { g.fillStyle = '#2a2530'; g.fillRect(b.x0 + 1, y, b.x1 - b.x0 - 2, 1.6); for (let x = b.x0 + 3; x < b.x1 - 1; x += 5) { g.fillStyle = '#9aa0a8'; g.beginPath(); g.arc(x, y + .8, .45, 0, 7); g.fill(); } }
    },
    grassHill(g, b) {   // the burrow's hill: a dense coat of grass blades in three greens, clover and a few stones
      for (let i = 0; i < 520; i++) { const x = b.x0 + H(i) * (b.x1 - b.x0), y = b.y0 + H(i * 1.7 + 3) * (b.y1 - b.y0), l = 1.4 + H(i * 3) * 2.6, a = -Math.PI / 2 + (H(i * 5) - .5) * .9;
        g.strokeStyle = ['rgba(30,80,40,.55)', 'rgba(70,140,60,.55)', 'rgba(150,200,90,.6)'][i % 3]; g.lineWidth = .45; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * l * .5 + .6, y + Math.sin(a) * l * .5, x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
      for (let i = 0; i < 18; i++) { const x = b.x0 + H(i * 13) * (b.x1 - b.x0), y = b.y0 + 10 + H(i * 17) * (b.y1 - b.y0 - 10); for (let k = 0; k < 3; k++) { g.fillStyle = 'rgba(90,160,80,.85)'; g.beginPath(); g.arc(x + Math.cos(k * 2.1) * .9, y + Math.sin(k * 2.1) * .9, .8, 0, 7); g.fill(); } }
      hatch(g, b.x0 + (b.x1 - b.x0) * .55, b.y0, b.x1, b.y1, 2.3, .9, .2, 5);
      g.fillStyle = 'rgba(40,25,10,.18)'; g.fillRect(b.x0, b.y1 - 5, b.x1 - b.x0, 5);
    },
    stoneArch(g, b) {   // cut stone round the burrow's door: blocks fanning round the arch, mortar, chips
      const cx = (b.x0 + b.x1) / 2, cy = b.y1, R = (b.x1 - b.x0) / 2;
      g.strokeStyle = 'rgba(60,55,50,.6)'; g.lineWidth = .6;
      for (let k = 0; k <= 14; k++) { const a = Math.PI + k / 14 * Math.PI; g.beginPath(); g.moveTo(cx + Math.cos(a) * (R - 12), cy + Math.sin(a) * (R - 12) * 1.04); g.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R * 1.04); g.stroke(); }
      for (let i = 0; i < 40; i++) { g.fillStyle = H(i) < .5 ? 'rgba(255,255,255,.18)' : 'rgba(0,0,0,.12)'; g.beginPath(); g.arc(b.x0 + H(i * 3) * (b.x1 - b.x0), b.y0 + H(i * 7) * (b.y1 - b.y0), .4 + H(i * 5) * .6, 0, 7); g.fill(); }
      hatch(g, cx, b.y0, b.x1, b.y1, 2.2, .9, .2, 7);
    },
    concrete(g, b) {   // the lookout tower: cast panels with seams, bolt heads, rust running down and the dark side hatched
      for (let y = b.y1 - 16; y > b.y0; y -= 16) { g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(b.x0, y, b.x1 - b.x0, .8); g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(b.x0, y + .8, b.x1 - b.x0, .4);
        for (const x of [b.x0 + 2.6, b.x1 - 2.6]) { g.fillStyle = '#5a5e66'; g.beginPath(); g.arc(x, y + 3, .7, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.arc(x - .2, y + 2.8, .25, 0, 7); g.fill(); } }
      for (let i = 0; i < 7; i++) { const x = b.x0 + 2 + H(i * 9) * (b.x1 - b.x0 - 4), y = b.y0 + H(i * 4) * (b.y1 - b.y0) * .8, l = 8 + H(i) * 22; const gr = g.createLinearGradient(0, y, 0, y + l); gr.addColorStop(0, 'rgba(140,70,30,.45)'); gr.addColorStop(1, 'rgba(140,70,30,0)'); g.fillStyle = gr; g.fillRect(x, y, .8 + H(i * 2), l); }
      for (let i = 0; i < 120; i++) { g.fillStyle = H(i) < .5 ? 'rgba(0,0,0,.1)' : 'rgba(255,255,255,.12)'; g.fillRect(b.x0 + H(i * 3) * (b.x1 - b.x0), b.y0 + H(i * 7) * (b.y1 - b.y0), .5, .5); }
      hatch(g, b.x0 + (b.x1 - b.x0) * .58, b.y0, b.x1, b.y1, 1.9, 1.1, .32, 2);
    },
  };
  const RULES = {
    cabin: [[[-48, -92, 48, 0], 'planks', {}], [[48, -58, 74, 0], 'planks', { step: 6, shade: .35 }], [[0, -112, 86, -38], 'shingles'], [[-13, -37, 13, 0], 'door']],
    burrow: [[[-96, -80, 98, 0], 'grassHill'], [[-54, -56, 54, 0], 'stoneArch']],
    lookout: [[[-14, -130, 14, 0], 'concrete']],
  };

  // ---------------------------------------------------------------- recognising the surfaces as they're drawn
  const P = CanvasRenderingContext2D.prototype, B = { x0: 0, y0: 0, x1: 0, y1: 0 }, add = (x, y) => { if (x < B.x0) B.x0 = x; if (y < B.y0) B.y0 = y; if (x > B.x1) B.x1 = x; if (y > B.y1) B.y1 = y; };
  const orig = {}; let active = null;
  const hooks = {
    beginPath() { B.x0 = B.y0 = 1e9; B.x1 = B.y1 = -1e9; return orig.beginPath.call(this); },
    moveTo(x, y) { add(x, y); return orig.moveTo.call(this, x, y); }, lineTo(x, y) { add(x, y); return orig.lineTo.call(this, x, y); },
    quadraticCurveTo(a, b, x, y) { add(x, y); return orig.quadraticCurveTo.call(this, a, b, x, y); }, bezierCurveTo(a, b, c, d, x, y) { add(x, y); return orig.bezierCurveTo.call(this, a, b, c, d, x, y); },
    rect(x, y, w, h) { add(x, y); add(x + w, y + h); return orig.rect.call(this, x, y, w, h); }, roundRect(x, y, w, h, r) { add(x, y); add(x + w, y + h); return orig.roundRect.call(this, x, y, w, h, r); },
    arc(x, y, r, a, b, c) { add(x - r, y - r); add(x + r, y + r); return orig.arc.call(this, x, y, r, a, b, c); },
    ellipse(x, y, rx, ry, ...q) { add(x - rx, y - ry); add(x + rx, y + ry); return orig.ellipse.call(this, x, y, rx, ry, ...q); },
  };
  const on = () => { for (const k in hooks) { orig[k] = P[k]; P[k] = hooks[k]; } }, off = () => { for (const k in hooks) P[k] = orig[k]; };
  const _fShape = fShape;
  fShape = window.fShape = function (ctx, fill, lw) {
    _fShape(ctx, fill, lw);
    if (!active) return;
    const r = active.find(([b]) => Math.abs(b[0] - B.x0) < 3 && Math.abs(b[1] - B.y0) < 3 && Math.abs(b[2] - B.x1) < 3 && Math.abs(b[3] - B.y1) < 3); if (!r) return;
    const [bb, mat, o] = r, rules = active; active = null; off();   // draw the material with the real canvas calls
    ctx.save(); ctx.clip(); M[mat](ctx, { x0: bb[0], y0: bb[1], x1: bb[2], y1: bb[3] }, o || {}); ctx.restore(); ctx.beginPath();
    on(); active = rules;
  };

  // ---------------------------------------------------------------- around the house: ground clutter and extra life
  function ground(g, w, seed, t) {
    // a cast shadow down to the right, grass tufts, pebbles, a few flowers
    for (let i = 0; i < 34; i++) { const x = -w + H(seed + i) * w * 2, s = .6 + H(seed + i * 3) * .7; if (H(i * 5 + seed) < .3) { g.fillStyle = ['#8c8a84', '#a7a49b', '#6f6d68'][i % 3]; g.beginPath(); g.ellipse(x, -.6, 1.6 * s, 1 * s, 0, 0, 7); g.fill(); g.strokeStyle = K; g.lineWidth = .35; g.stroke(); continue; }
      for (let k = 0; k < 5; k++) { const a = -Math.PI / 2 + (k - 2) * .3 + Math.sin(t * 1.3 + i) * .05; g.strokeStyle = ['#2f5a2e', '#4f8a3e', '#86b85a'][k % 3]; g.lineWidth = .6; g.beginPath(); g.moveTo(x + k * .5, 0); g.quadraticCurveTo(x + k * .5 + Math.cos(a) * 2, Math.sin(a) * 2.6 * s, x + k * .5 + Math.cos(a) * 3.4 * s, Math.sin(a) * 4.6 * s); g.stroke(); }
      if (H(i * 7 + seed) < .2) { g.fillStyle = ['#ffffff', '#ffd23a', '#ff8ab3'][i % 3]; g.beginPath(); g.arc(x + 1, -4.6 * s, .9, 0, 7); g.fill(); } }
  }
  function ruinExtra(g, t) {
    // more ivy climbing the old tower, cracks in the stone, a crow on the top and moss on the ledges
    g.strokeStyle = '#2e5a22'; g.lineWidth = .9; const vine = (pts) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); pts.forEach(([x, y], i) => { if (i % 2) return; g.save(); g.translate(x, y); g.rotate(H(x + y) * 6); g.fillStyle = ['#3d7a2c', '#5a9a3a', '#2e5a22'][i % 3]; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(2, -3, 5, -2, 4.4, 1); g.bezierCurveTo(3, 3, 1, 2, 0, 0); g.fill(); g.restore(); }); };
    vine([[-82, 0], [-80, -12], [-83, -24], [-79, -36], [-82, -48], [-78, -60], [-80, -72], [-76, -84]]);
    vine([[-40, 0], [-42, -10], [-39, -20], [-43, -30], [-40, -42]]);
    g.strokeStyle = 'rgba(30,24,20,.75)'; g.lineWidth = .55; for (const [x, y] of [[-60, -96], [-50, -40], [-72, -20], [80, -24]]) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + 2, y + 4); g.lineTo(x - 1, y + 8); g.lineTo(x + 3, y + 12); g.moveTo(x + 2, y + 4); g.lineTo(x + 5, y + 6); g.stroke(); }
    // the crow, hopping now and then
    const hop = Math.max(0, Math.sin(t * 1.3)) ** 8 * 3, cx = -62, cy = -113 - hop;
    g.fillStyle = '#16141a'; g.beginPath(); g.ellipse(cx, cy, 4, 2.6, -.2, 0, 7); g.fill(); g.beginPath(); g.arc(cx + 3.4, cy - 2, 1.8, 0, 7); g.fill(); g.beginPath(); g.moveTo(cx - 3, cy); g.lineTo(cx - 7, cy + 1.5); g.lineTo(cx - 3.4, cy + 1.6); g.fill();
    g.fillStyle = '#d9a03a'; g.beginPath(); g.moveTo(cx + 5, cy - 2.2); g.lineTo(cx + 7.2, cy - 1.6); g.lineTo(cx + 5, cy - 1.2); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(cx + 3.9, cy - 2.4, .4, 0, 7); g.fill();
    g.strokeStyle = '#16141a'; g.lineWidth = .5; g.beginPath(); g.moveTo(cx, cy + 2); g.lineTo(cx, cy + 4 + hop); g.moveTo(cx + 1, cy + 2); g.lineTo(cx + 1.4, cy + 4 + hop); g.stroke();
  }
  function lookoutExtra(g, t, lit) {
    // a ladder up the side, guy wires, an antenna with a blinking light, a water tank and a little satellite dish
    g.strokeStyle = '#3a3a40'; g.lineWidth = .8; g.beginPath(); g.moveTo(16, 0); g.lineTo(16, -126); g.moveTo(21, 0); g.lineTo(21, -126); g.stroke();
    for (let y = -4; y > -126; y -= 4) { g.beginPath(); g.moveTo(16, y); g.lineTo(21, y); g.stroke(); }
    for (let y = -20; y > -120; y -= 12) { g.beginPath(); g.arc(18.5, y, 4, -Math.PI * .9, -Math.PI * .1, true); g.stroke(); }
    g.strokeStyle = 'rgba(40,40,46,.6)'; g.lineWidth = .4; g.beginPath(); g.moveTo(-14, -126); g.lineTo(-58, 0); g.moveTo(14, -126); g.lineTo(58, 0); g.stroke();
    g.strokeStyle = '#2a2a30'; g.lineWidth = 1; g.beginPath(); g.moveTo(10, -160); g.lineTo(10, -182); g.moveTo(7, -172); g.lineTo(13, -172); g.moveTo(8, -177); g.lineTo(12, -177); g.stroke();
    const on = Math.sin(t * 3) > 0; g.fillStyle = on ? '#ff2a2a' : '#5a1a1a'; g.beginPath(); g.arc(10, -183, 1.3, 0, 7); g.fill(); if (on) { const gr = g.createRadialGradient(10, -183, 0, 10, -183, 6); gr.addColorStop(0, 'rgba(255,60,60,.6)'); gr.addColorStop(1, 'rgba(255,60,60,0)'); g.fillStyle = gr; g.beginPath(); g.arc(10, -183, 6, 0, 7); g.fill(); }
    g.save(); g.translate(-16, -162); g.rotate(-.5); g.beginPath(); g.ellipse(0, 0, 5, 2.6, 0, Math.PI, 0); g.fillStyle = '#d9dde3'; g.fill(); g.strokeStyle = K; g.lineWidth = .6; g.stroke(); g.beginPath(); g.moveTo(0, -1); g.lineTo(0, -4); g.stroke(); g.restore();
  }
  function cabinExtra(g, t) {
    // a welcome mat, a lantern-lit path of stepping stones and a cat asleep on the woodpile
    g.fillStyle = '#8a3a2a'; g.beginPath(); g.roundRect(-11, -1.4, 22, 2.4, .6); g.fill(); g.strokeStyle = K; g.lineWidth = .4; g.stroke();
    for (let i = 0; i < 4; i++) { g.fillStyle = '#a09a90'; g.beginPath(); g.ellipse(-26 - i * 9, .6, 3.6, 1.2, 0, 0, 7); g.fill(); g.strokeStyle = K; g.lineWidth = .4; g.stroke(); }
    const br = Math.sin(t * 1.5) * .25; g.fillStyle = '#e88a3a'; g.beginPath(); g.ellipse(62, -16.5, 5.4, 2.6 + br, 0, 0, 7); g.fill(); g.beginPath(); g.arc(66.5, -17.5, 2.2, 0, 7); g.fill();
    g.beginPath(); g.moveTo(65.4, -19); g.lineTo(65.6, -21); g.lineTo(66.8, -19.4); g.moveTo(67.4, -19.3); g.lineTo(68.2, -21); g.lineTo(68.6, -19); g.fill(); g.strokeStyle = '#b05a1a'; g.lineWidth = .5; g.beginPath(); g.moveTo(59, -17); g.quadraticCurveTo(56, -14, 59, -14.5); g.stroke();
    g.strokeStyle = K; g.lineWidth = .35; g.beginPath(); g.moveTo(66, -17.4); g.lineTo(67, -17.2); g.stroke(); g.fillStyle = '#c86a2a'; for (let k = 0; k < 3; k++) g.fillRect(59 + k * 2, -18.3, .6, 1.4);
    const z = (t * .6) % 1; g.globalAlpha = 1 - z; g.fillStyle = '#556'; g.font = '3px monospace'; g.fillText('z', 69 + z * 3, -22 - z * 5); g.globalAlpha = 1;
  }
  const EXTRA = { cabin: [80, cabinExtra], ruin: [110, ruinExtra], burrow: [110, null], lookout: [70, lookoutExtra] };

  // ---------------------------------------------------------------- wrap each home's draw
  for (const k of ['cabin', 'ruin', 'burrow', 'lookout']) {
    const S = HOUSE_STYLES[k]; if (!S || S._h4) continue; const base = S.draw, rules = RULES[k] || [], [gw, extra] = EXTRA[k];
    S.draw = function (ctx, x, y, t = 0, lit = true, f) {
      // the house itself, its surfaces given their materials as they go down
      active = rules.length ? rules : null; if (active) on();
      try { base.call(this, ctx, x, y, t, lit, f); } finally { if (active) { off(); active = null; } }
      ctx.save(); ctx.translate(x, y); ctx.scale(HSC, HSC); try { if (extra) extra(ctx, t, lit); ground(ctx, gw, k.length * 17, t); } finally { ctx.restore(); }
    };
    S._h4 = true;
  }
  if (typeof FURNITURE !== 'undefined' && FURNITURE.house && HOUSE_STYLES.cabin) FURNITURE.house.draw = HOUSE_STYLES.cabin.draw;
})();
