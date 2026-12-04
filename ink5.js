// Inked room pieces, group 4: things on the walls. Wall pieces are drawn straight onto the wall (not into the
// inked furniture layer), so each one is inked by hand here. Picture contents are kept; frames, hardware, glass and
// light are redrawn. Same sizes, trinket spots and lamp glows as before.
(function () {
  if (typeof ITEMS === 'undefined' || !window.INK) return;
  const { K } = INK, L = (g, path, w) => INK.line(g, path, w), hsh = (i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const orig = {}; ['art', 'poster', 'wallshelf'].forEach((k) => { if (ITEMS[k]) orig[k] = ITEMS[k].draw; });
  const set = (k, fn) => { if (ITEMS[k]) ITEMS[k].draw = fn; };
  const box = (R, b) => { const q = quad(R, b.u0, b.u1, b.v0, b.v1, 1), [a, bb, , d] = q; return { q, x: a[0], y: a[1], w: bb[0] - a[0], h: d[1] - a[1] }; };
  const rectP = (g, x, y, w, h) => () => { g.beginPath(); g.rect(x, y, w, h); };
  // a hard shadow cast down-right onto the wall
  const wallShadow = (g, path, dx = 1.6, dy = 2.2, a = .3) => { g.save(); g.translate(dx, dy); g.fillStyle = `rgba(14,6,22,${a})`; path(); g.fill(); g.restore(); };
  // a moulded picture frame: outer bevel lit on top/left, shaded on bottom/right, a carved inner lip, mitred corners
  function frame(g, x, y, w, h, t, col, lite, dark) {
    const outer = rectP(g, x - t, y - t, w + t * 2, h + t * 2), ringP = () => { g.beginPath(); g.rect(x - t, y - t, w + t * 2, h + t * 2); g.rect(x, y, w, h); };
    g.save(); g.translate(1.6, 2.2); g.fillStyle = 'rgba(14,6,22,.3)'; g.beginPath(); g.rect(x - t, y - t, w + t * 2, h + t * 2); g.rect(x - 1.6, y - 2.2, w, h); g.fill('evenodd'); g.restore();
    g.fillStyle = col; ringP(); g.fill('evenodd');
    g.fillStyle = lite; g.beginPath(); g.moveTo(x - t, y - t); g.lineTo(x + w + t, y - t); g.lineTo(x + w, y); g.lineTo(x, y); g.lineTo(x, y + h); g.lineTo(x - t, y + h + t); g.closePath(); g.fill();
    g.fillStyle = dark; g.beginPath(); g.moveTo(x + w + t, y - t); g.lineTo(x + w + t, y + h + t); g.lineTo(x - t, y + h + t); g.lineTo(x, y + h); g.lineTo(x + w, y + h); g.lineTo(x + w, y); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(14,6,18,.6)'; g.lineWidth = .3; g.beginPath(); g.moveTo(x - t, y - t); g.lineTo(x, y); g.moveTo(x + w + t, y - t); g.lineTo(x + w, y); g.moveTo(x + w + t, y + h + t); g.lineTo(x + w, y + h); g.moveTo(x - t, y + h + t); g.lineTo(x, y + h); g.stroke();
    g.strokeStyle = 'rgba(14,6,18,.45)'; g.lineWidth = .35; g.strokeRect(x - t * .5, y - t * .5, w + t, h + t);
    g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = .4; g.beginPath(); g.moveTo(x - t + .5, y + h + t - .5); g.lineTo(x - t + .5, y - t + .5); g.lineTo(x + w + t - .5, y - t + .5); g.stroke();
    L(g, outer, .7); g.strokeStyle = K; g.lineWidth = .5; g.strokeRect(x, y, w, h);
  }

  // ---------------------------------------------------------------- paintings
  set('art', function (g, R, b, o) {
    const { x, y, w, h } = box(R, b), v = (o.it.variant || 0) % 5;
    orig.art.call(this, g, R, b, o);   // the picture itself
    // canvas weave and a varnish sheen over the picture, with a dark shadow line under the frame's top
    g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
    g.fillStyle = 'rgba(0,0,0,.035)'; for (let yy = y; yy < y + h; yy += 1.3) g.fillRect(x, yy, w, .3); for (let xx = x; xx < x + w; xx += 1.3) g.fillRect(xx, y, .3, h);
    g.fillStyle = 'rgba(14,6,22,.35)'; g.fillRect(x, y, w, 1.4); g.fillRect(x, y, 1.2, h);
    INK.spec(g, [[x + w * .62, y], [x + w * .74, y], [x + w * .4, y + h], [x + w * .28, y + h]], .12);
    g.restore();
    if (v === 2) frame(g, x, y, w, h, 2.2, '#24222c', '#4a4858', '#0c0b10'); else frame(g, x, y, w, h, 2.2, '#c9a14f', '#ffe08a', '#6a4a10');
    if (v !== 2) { g.fillStyle = '#6a4a10'; for (let i = 0; i < Math.round(w / 3); i++) { g.beginPath(); g.arc(x + 1 + i * 3, y - 1.1, .35, 0, 7); g.fill(); } }
  });

  // ---------------------------------------------------------------- poster
  set('poster', function (g, R, b, o) {
    const { x, y, w, h } = box(R, b);
    g.save(); g.translate(x + w / 2, y + h / 2); g.rotate(-.03); g.translate(-w / 2, -h / 2);
    const sheet = () => { g.beginPath(); g.moveTo(0, 0); g.lineTo(w, 0); g.lineTo(w, h - 4); g.quadraticCurveTo(w - 2, h - 1, w - 5, h); g.lineTo(0, h); g.closePath(); };
    wallShadow(g, sheet, 1.2, 1.8, .3);
    INK.fill(g, sheet, '#16141c');
    INK.inside(g, sheet, () => {
      // a screen-printed gig poster: rays behind, Locin's silhouette, block type, a halftone fade
      for (let i = 0; i < 12; i++) { const a0 = i / 12 * Math.PI * 2, a1 = a0 + Math.PI / 12; g.fillStyle = i % 2 ? '#2a1e3a' : '#16141c'; g.beginPath(); g.moveTo(w / 2, h * .62); g.lineTo(w / 2 + Math.cos(a0) * h, h * .62 + Math.sin(a0) * h); g.lineTo(w / 2 + Math.cos(a1) * h, h * .62 + Math.sin(a1) * h); g.closePath(); g.fill(); }
      ['#ff2fd2', '#ff6a00', '#ffe600', '#39ff14', '#00e5ff', '#8a5cff'].forEach((c, i) => { g.fillStyle = c; g.fillRect(0, h * .55 + i * h * .045, w, h * .045); });
      g.fillStyle = '#16141c'; g.beginPath(); g.ellipse(w / 2, h * .58, w * .16, h * .1, 0, Math.PI, 0); g.fill(); g.beginPath(); g.ellipse(w / 2 + w * .05, h * .45, w * .12, h * .07, 0, 0, 7); g.fill();
      g.fillStyle = '#f2efe6'; g.font = `900 ${h * .17}px "Helvetica Neue", Arial, sans-serif`; g.textAlign = 'center'; g.fillText('LOCIN', w / 2, h * .25); g.font = `700 ${h * .075}px "Helvetica Neue", Arial, sans-serif`; g.fillText('WORLD TOUR', w / 2, h * .35);
      g.fillStyle = '#ffe600'; g.font = `700 ${h * .055}px "Helvetica Neue", Arial, sans-serif`; g.fillText('ONE NIGHT ONLY', w / 2, h * .94);
      g.fillStyle = 'rgba(255,255,255,.18)'; for (let yy = h * .78; yy < h; yy += 1.3) for (let xx = (yy * 3) % 1.3; xx < w; xx += 1.3) { g.beginPath(); g.arc(xx, yy, .2 + (yy - h * .78) / h * 1.2, 0, 7); g.fill(); }
      INK.wear(g, 0, 0, w, h, 12, 5, 'rgba(255,255,255,.4)'); g.strokeStyle = 'rgba(255,255,255,.3)'; g.lineWidth = .3; g.beginPath(); g.moveTo(0, h * .48); g.lineTo(w, h * .5); g.stroke();
    });
    // the curled-up corner and two strips of tape
    g.fillStyle = '#d8d4cc'; g.beginPath(); g.moveTo(w, h - 4); g.quadraticCurveTo(w - 3, h - 3.2, w - 5, h); g.quadraticCurveTo(w - 3.6, h - 2.4, w, h - 4); g.fill(); g.strokeStyle = K; g.lineWidth = .3; g.stroke();
    L(g, sheet, .6);
    [[-1, -1, -.4], [w - 5, -1, .3]].forEach(([tx, ty, r]) => { g.save(); g.translate(tx + 3, ty + 1); g.rotate(r); g.fillStyle = 'rgba(240,230,190,.85)'; g.fillRect(-3, -1, 6, 2.2); g.strokeStyle = 'rgba(14,6,18,.4)'; g.lineWidth = .25; g.strokeRect(-3, -1, 6, 2.2); g.restore(); });
    g.restore();
  });

  // ---------------------------------------------------------------- clock
  set('clock', function (g, R, b, o) {
    const q = quad(R, b.u0, b.u1, b.v0, b.v1, 1), cx = (q[0][0] + q[1][0]) / 2, cy = (q[0][1] + q[2][1]) / 2, r = (q[1][0] - q[0][0]) / 2, now = new Date(), hh = (now.getHours() % 12 + now.getMinutes() / 60) / 12 * 6.283, mm = now.getMinutes() / 60 * 6.283, ss = now.getSeconds() / 60 * 6.283, c = o.it.col || '#ff6a00';
    const rim = () => { g.beginPath(); g.arc(cx, cy, r, 0, 7); };
    wallShadow(g, rim, 1.2, 1.8);
    INK.fill(g, rim, c); INK.inside(g, rim, () => { g.fillStyle = ishade(c, -.3); g.beginPath(); g.arc(cx + r * .3, cy + r * .3, r, 0, 7); g.fill(); g.fillStyle = ishade(c, .3); g.beginPath(); g.arc(cx - r * .5, cy - r * .5, r * .5, 0, 7); g.fill(); });
    L(g, rim, .7);
    const face = () => { g.beginPath(); g.arc(cx, cy, r * .8, 0, 7); }; INK.fill(g, face, '#f6efe2'); INK.inside(g, face, () => { g.fillStyle = 'rgba(14,6,22,.22)'; g.beginPath(); g.arc(cx - r * .1, cy - r * .1, r * .8, 0, 7); g.arc(cx, cy, r * .8, 0, 7, true); g.fill('evenodd'); });
    L(g, face, .4);
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, r0 = r * (i % 3 ? .68 : .6), r1 = r * .74; g.strokeStyle = K; g.lineWidth = i % 3 ? .35 : .7; g.beginPath(); g.moveTo(cx + Math.sin(a) * r0, cy - Math.cos(a) * r0); g.lineTo(cx + Math.sin(a) * r1, cy - Math.cos(a) * r1); g.stroke(); }
    g.lineCap = 'round'; g.strokeStyle = K; g.lineWidth = 1.3; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.sin(hh) * r * .42, cy - Math.cos(hh) * r * .42); g.stroke(); g.lineWidth = .9; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.sin(mm) * r * .62, cy - Math.cos(mm) * r * .62); g.stroke();
    g.strokeStyle = '#d6455d'; g.lineWidth = .35; g.beginPath(); g.moveTo(cx - Math.sin(ss) * r * .15, cy + Math.cos(ss) * r * .15); g.lineTo(cx + Math.sin(ss) * r * .68, cy - Math.cos(ss) * r * .68); g.stroke();
    g.fillStyle = K; g.beginPath(); g.arc(cx, cy, .9, 0, 7); g.fill();
    INK.spec(g, [[cx - r * .55, cy - r * .2], [cx - r * .4, cy - r * .55], [cx - r * .3, cy - r * .5], [cx - r * .45, cy - r * .15]], .6);
  });

  // ---------------------------------------------------------------- shelves
  const plank = (g, x, sy, w, T, c) => {
    // the top surface, the front edge (lit at the top, shaded underneath), wood grain, its hard shadow on the wall
    g.fillStyle = 'rgba(14,6,22,.3)'; g.fillRect(x + 2, sy + T * .2, w - 1, T * 1.1);
    const top = () => { g.beginPath(); g.moveTo(x - 1.5, sy - T); g.lineTo(x + w + 1.5, sy - T); g.lineTo(x + w, sy - T * 1.6); g.lineTo(x, sy - T * 1.6); g.closePath(); };
    INK.fill(g, top, ishade(c, .25)); L(g, top, .4);
    const fr = rectP(g, x - 1.5, sy - T, w + 3, T);
    INK.fill(g, fr, c); INK.inside(g, fr, () => { g.fillStyle = ishade(c, -.28); g.fillRect(x - 2, sy - T * .35, w + 4, T * .4); g.strokeStyle = 'rgba(40,18,6,.45)'; g.lineWidth = .3; for (let k = 0; k < 2; k++) { g.beginPath(); g.moveTo(x - 1.5, sy - T * (.7 - k * .25)); for (let xx = x; xx <= x + w; xx += 3) g.lineTo(xx, sy - T * (.7 - k * .25) + Math.sin(xx * .2 + k) * .3); g.stroke(); } g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(x - 1.5, sy - T, w + 3, .45); INK.wear(g, x, sy - T, w, T, 4, x); });
    L(g, fr, .6);
  };
  set('wallshelf', function (g, R, b, o) {
    const { x, y, w, h } = box(R, b), c = o.it.col || '#8a5a3b';
    books(g, x + 2, y + h - 3, w * .55, h * .8, o.it.seed || 4);
    // ink the book spines: an edge line per book and a shadow under the shelf above
    g.save(); g.beginPath(); g.rect(x + 2, y, w * .55, h - 3); g.clip(); g.fillStyle = 'rgba(14,6,22,.25)'; g.fillRect(x + 2, y + h - 5, w * .55, 2); g.restore();
    plant(g, x + w * .75, y + h - 3, .55, '#e9e4dc');
    const ball = () => { g.beginPath(); g.arc(x + w * .92, y + h - 6, 2.6, 0, 7); }; INK.fill(g, ball, '#ffe14d'); INK.inside(g, ball, () => { g.fillStyle = '#c8a000'; g.beginPath(); g.arc(x + w * .92 + 1.2, y + h - 5, 2.6, 0, 7); g.fill(); }); INK.spec(g, [[x + w * .92 - 1.4, y + h - 7], [x + w * .92 - .6, y + h - 7.8], [x + w * .92 - .3, y + h - 7.4]], .9); L(g, ball, .4);
    plank(g, x, y + h, w, 3, c);
    [x + 4, x + w - 6].forEach((bx) => { const br = () => { g.beginPath(); g.moveTo(bx, y + h); g.lineTo(bx + 2, y + h); g.lineTo(bx + 2, y + h + 3); g.closePath(); }; INK.fill(g, br, '#3a2618'); L(g, br, .3); });
  });
  set('trinketshelf', function (g, R, b, o) {
    const { x, y, w, h } = box(R, b), c = o.it.col || '#8a5a3b', T = Math.max(2.4, h * .085);
    for (let r = 0; r < 2; r++) { const sy = y + (r + 1) * h / 2;
      [x + w * .16, x + w * .84].forEach((bx) => { const br = () => { g.beginPath(); g.moveTo(bx - 1, sy); g.lineTo(bx + 1, sy); g.lineTo(bx + 1, sy + T * 1.8); g.lineTo(bx - 1, sy + T * .6); g.closePath(); }; INK.fill(g, br, '#c9a24a'); INK.inside(g, br, () => { g.fillStyle = '#7a5a10'; g.fillRect(bx, sy, 1.2, T * 2); }); L(g, br, .35); g.fillStyle = K; g.beginPath(); g.arc(bx, sy + T * 1.1, .35, 0, 7); g.fill(); });
      plank(g, x, sy, w, T, c);
      for (let k = 0; k < 4; k++) o.spots.push({ x: x + w * (k + .5) / 4, y: sy - T * 1.3, s: .8 }); }
  });

  // ---------------------------------------------------------------- string lights
  set('lights', function (g, R, b, o) {
    const { x, y, w } = box(R, b), t = o.t || 0, P = (u) => [x + w * u, y + Math.sin(u * Math.PI * 3) * 3 + 5 * Math.sin(u * Math.PI)];
    g.lineCap = 'round'; g.strokeStyle = K; g.lineWidth = .9; g.beginPath(); for (let i = 0; i <= 40; i++) { const pp = P(i / 40); i ? g.lineTo(...pp) : g.moveTo(...pp); } g.stroke(); g.strokeStyle = '#3a3a44'; g.lineWidth = .4; g.stroke();
    for (const u of [0, 1]) { const [px, py] = P(u); g.fillStyle = K; g.beginPath(); g.arc(px, py, .9, 0, 7); g.fill(); }
    const cols = [['#ff2fd2', '255,47,210'], ['#ffe600', '255,230,0'], ['#39ff14', '57,255,20'], ['#00e5ff', '0,229,255'], ['#ff6a00', '255,106,0']];
    for (let i = 0; i < 14; i++) { const u = (i + .5) / 14, [px, py0] = P(u), py = py0 + 3, [c, rgb] = cols[i % 5], on = .6 + .4 * Math.sin(t * 2 + i);
      glow(g, px, py, 7, `rgba(${rgb},A)`, .35 * on);
      const sock = rectP(g, px - .8, py - 3.4, 1.6, 1.6); INK.fill(g, sock, '#2a2a30'); L(g, sock, .25);
      const bulb = () => { g.beginPath(); g.ellipse(px, py, 1.4, 2, 0, 0, 7); }; INK.fill(g, bulb, c); INK.inside(g, bulb, () => { g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.ellipse(px - .4, py - .5, .45, .9, 0, 0, 7); g.fill(); }); L(g, bulb, .25); }
  });

  // ---------------------------------------------------------------- neon sign (keeps the custom words and fit)
  const neonDraw = ITEMS.neon && ITEMS.neon.draw;
  set('neon', function (g, R, b, o) {
    const { x, y, w, h } = box(R, b);
    // a smoked acrylic backing board on stand-offs, with the transformer box and its cable
    const back = () => { g.beginPath(); g.roundRect(x - 3, y - 2, w + 6, h + 4, 3); };
    wallShadow(g, back, 1.6, 2.4, .35);
    INK.fill(g, back, 'rgba(14,10,22,.55)'); INK.inside(g, back, () => { INK.spec(g, [[x - 2, y], [x + w * .18, y - 2], [x + w * .1, y + h + 2], [x - 3, y + h + 2]], .08); });
    L(g, back, .5);
    for (const [sx, sy] of [[x - 1, y], [x + w + 1, y], [x - 1, y + h], [x + w + 1, y + h]]) { g.fillStyle = '#c8ccd4'; g.beginPath(); g.arc(sx, sy, .9, 0, 7); g.fill(); g.strokeStyle = K; g.lineWidth = .3; g.stroke(); }
    const tr = rectP(g, x + w + 4, y + h - 3, 5, 4); INK.fill(g, tr, '#2a2a30'); L(g, tr, .4); g.strokeStyle = K; g.lineWidth = .6; g.beginPath(); g.moveTo(x + w + 6.5, y + h + 1); g.quadraticCurveTo(x + w + 7, y + h + 10, x + w + 4, y + h + 18); g.stroke();
    // the original tube lettering, with a dark under-stroke so the tubes read as glass you could touch
    g.save(); const font = ['italic 700 {S}px Georgia, serif', '800 {S}px "Arial Rounded MT Bold", "Helvetica Neue", sans-serif', '700 {S}px "Brush Script MT", "Snell Roundhand", cursive'][(o.it.variant || 0) % 3], txt = String(o.it.text || 'home');
    let S = h * .9; g.font = font.replace('{S}', S); const mw = g.measureText(txt).width; if (mw > w * .92) { S *= (w * .92) / mw; g.font = font.replace('{S}', S); }
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.strokeStyle = 'rgba(10,6,14,.85)'; g.lineWidth = Math.max(1.8, S * .19); g.strokeText(txt, x + w / 2 + .4, y + h / 2 + .5); g.restore();
    neonDraw.call(this, g, R, b, o);
  });

  // ---------------------------------------------------------------- window
  const winDraw = ITEMS.window && ITEMS.window.draw;
  set('window', function (g, R, b, o) {
    const { q, x, y, w, h } = box(R, b);
    winDraw.call(this, g, R, b, o);
    // re-ink the frame: a painted wooden casement with a hard shadow inside its top edge, glazing bars, a deep sill
    g.save(); rPoly(g, q); g.clip(); g.fillStyle = 'rgba(14,6,22,.35)'; g.fillRect(x, y, w, 2.4); g.fillRect(x, y, 2, h); INK.spec(g, [[x + w * .1, y + h], [x + w * .3, y], [x + w * .36, y], [x + w * .16, y + h]], .12); g.restore();
    g.strokeStyle = K; g.lineWidth = .5; g.strokeRect(x - 1.5, y - 1.5, w + 3, h + 3); g.strokeRect(x + 1.5, y + 1.5, w - 3, h - 3);
    g.beginPath(); g.moveTo(x + w / 2 - .8, y); g.lineTo(x + w / 2 - .8, y + h); g.moveTo(x + w / 2 + .8, y); g.lineTo(x + w / 2 + .8, y + h); g.moveTo(x, y + h / 2 - .8); g.lineTo(x + w, y + h / 2 - .8); g.moveTo(x, y + h / 2 + .8); g.lineTo(x + w, y + h / 2 + .8); g.stroke();
    // curtains: folds as inked stripes of light and shade, tie-backs
    for (const [cx0, dir] of [[x - 4, 1], [x + w - 3, -1]]) { const cur = rectP(g, cx0, y - 3, 7, h + 5); INK.fill(g, cur, '#e07a8a'); INK.inside(g, cur, () => { for (let k = 0; k < 3; k++) { g.fillStyle = 'rgba(120,20,40,.45)'; g.fillRect(cx0 + 1 + k * 2.3, y - 3, .9, h + 5); g.fillStyle = 'rgba(255,220,225,.5)'; g.fillRect(cx0 + .3 + k * 2.3, y - 3, .5, h + 5); } }); L(g, cur, .5);
      g.fillStyle = '#c9a14f'; g.fillRect(cx0, y + h * .6, 7, 1.4); g.strokeStyle = K; g.lineWidth = .3; g.strokeRect(cx0, y + h * .6, 7, 1.4); }
    const rod = rectP(g, x - 6, y - 4.6, w + 12, 1.6); INK.fill(g, rod, '#3a2618'); L(g, rod, .35);
    const sill = rectP(g, x - 3, y + h, w + 6, 2.5); INK.fill(g, sill, '#8a5a3b'); INK.inside(g, sill, () => { g.fillStyle = '#c08a5a'; g.fillRect(x - 3, y + h, w + 6, .7); g.fillStyle = '#4a2c18'; g.fillRect(x - 3, y + h + 1.7, w + 6, .8); }); L(g, sill, .45);
  });

  // ---------------------------------------------------------------- bunting
  set('bunting', function (g, R, b, o) {
    const { x, y, w } = box(R, b), t = o.t || 0;
    g.strokeStyle = K; g.lineWidth = .7; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + w / 2, y + 8, x + w, y); g.stroke(); g.strokeStyle = '#8a6a4a'; g.lineWidth = .3; g.stroke();
    for (let i = 0; i < 9; i++) { const u = (i + .5) / 9, px = x + w * u, py = y + 8 * 2 * u * (1 - u), c = ['#ff2fd2', '#ff6a00', '#ffe600', '#39ff14', '#00e5ff', '#8a5cff'][i % 6], sw = Math.sin(t * 1.4 + i) * .6;
      const flag = () => { g.beginPath(); g.moveTo(px - 3.5, py); g.lineTo(px + 3.5, py); g.lineTo(px + sw, py + 7); g.closePath(); };
      INK.fill(g, flag, c); INK.inside(g, flag, () => { g.fillStyle = 'rgba(14,6,22,.35)'; g.beginPath(); g.moveTo(px + .5, py); g.lineTo(px + 3.5, py); g.lineTo(px + sw, py + 7); g.closePath(); g.fill(); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(px - 3.5, py, 7, .6); });
      L(g, flag, .4); }
  });

  // ---------------------------------------------------------------- mirror
  set('mirror', function (g, R, b, o) {
    const { x, y, w, h } = box(R, b), cx = x + w / 2, cy = y + h / 2, rx = w / 2, ry = h / 2, c = o.it.col || '#c9a14f';
    const outer = () => { g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, 7); };
    wallShadow(g, outer, 1.4, 2);
    INK.fill(g, outer, c);
    INK.inside(g, outer, () => { g.fillStyle = ishade(c, -.35); g.beginPath(); g.ellipse(cx + rx * .25, cy + ry * .2, rx, ry, 0, 0, 7); g.fill(); g.fillStyle = ishade(c, .35); g.beginPath(); g.ellipse(cx - rx * .4, cy - ry * .45, rx * .5, ry * .3, -.4, 0, 7); g.fill();
      // a beaded rim
      for (let i = 0; i < 28; i++) { const a = i / 28 * 6.283, px = cx + Math.cos(a) * rx * .9, py = cy + Math.sin(a) * ry * .92; g.fillStyle = ishade(c, Math.sin(a + 2.4) > 0 ? -.3 : .3); g.beginPath(); g.arc(px, py, .55, 0, 7); g.fill(); } });
    L(g, outer, .7);
    const glass = () => { g.beginPath(); g.ellipse(cx, cy, rx * .78, ry * .82, 0, 0, 7); };
    INK.fill(g, glass, '#a8c0d0');
    INK.inside(g, glass, () => { g.fillStyle = '#d8eaf4'; g.fillRect(x, y, w, h * .45); g.fillStyle = '#6a8090'; g.fillRect(x, y + h * .62, w, h * .4); g.fillStyle = 'rgba(14,6,22,.35)'; g.fillRect(x, y, w, ry * .3);
      INK.spec(g, [[cx - rx * .5, cy + ry * .3], [cx - rx * .1, cy - ry * .6], [cx + rx * .05, cy - ry * .6], [cx - rx * .35, cy + ry * .3]], .7); INK.spec(g, [[cx - rx * .05, cy + ry * .4], [cx + rx * .2, cy - ry * .2], [cx + rx * .26, cy - ry * .2], [cx + rx * .01, cy + ry * .4]], .5); });
    L(g, glass, .45);
  });
})();
