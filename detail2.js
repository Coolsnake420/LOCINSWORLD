// Hand-drawn, detailed playground pieces: the ornate swing, the slide from outer space, the trampoline and the
// slackline. Loaded after detail.js; same approach (static parts painted once and reused, moving parts live) and
// the same geometry as before, so the way Locin plays on them doesn't change.
(function () {
  if (typeof DT === 'undefined' || typeof DD === 'undefined' || typeof FURNITURE === 'undefined') return;
  const { put, rngOf } = DT, { box, shape, lin, cyl, speckle } = DD;
  // lacquer, gold leaf and brocade
  const GOLD = { base: '#d4a63a', light: '#fff0b0', dark: '#6a4610' }, LAC = { base: '#b3141a', light: '#ff6a5a', dark: '#4a0408' };
  const goldGrad = (g, x0, x1) => cyl(g, x0, x1, GOLD.base, GOLD.light, GOLD.dark);
  const lacGrad = (g, x0, x1) => cyl(g, x0, x1, LAC.base, LAC.light, LAC.dark);

  // ---------------------------------------------------------------- the ornate swing
  function paintSwingFrame(g) {
    const bar = SWING1_GEO.bar, rnd = rngOf(61);
    const column = (cx) => {
      // stepped gilt plinth with a carved band
      shape(g, () => { g.beginPath(); g.roundRect(cx - 17, -14, 34, 14, 1.6); }, goldGrad(g, cx - 17, cx + 17));
      shape(g, () => { g.beginPath(); g.roundRect(cx - 13, -23, 26, 9, 1.6); }, goldGrad(g, cx - 13, cx + 13));
      g.strokeStyle = 'rgba(90,60,10,.6)'; g.lineWidth = .5; for (let k = -14; k <= 14; k += 4) { g.beginPath(); g.arc(cx + k, -7, 1.4, Math.PI, 0); g.stroke(); }
      // the twisted (solomonic) shaft: red lacquer wound with a gilt spiral, shaded as a cylinder
      const sh = () => { g.beginPath(); g.rect(cx - 9, bar + 14, 18, -23 - bar - 14); };
      shape(g, sh, lacGrad(g, cx - 9, cx + 9));
      g.save(); sh(); g.clip();
      for (let k = -2; k < 19; k++) { const yy = -23 - k * 8.6;
        g.strokeStyle = 'rgba(40,20,0,.5)'; g.lineWidth = 3.4; g.beginPath(); g.moveTo(cx - 10, yy + .8); g.quadraticCurveTo(cx, yy - 5.2, cx + 10, yy - 8.6 + .8); g.stroke();
        g.strokeStyle = lin(g, cx - 10, 0, cx + 10, 0, [[0, GOLD.dark], [.3, GOLD.light], [.55, GOLD.base], [1, GOLD.dark]]); g.lineWidth = 2.6; g.beginPath(); g.moveTo(cx - 10, yy); g.quadraticCurveTo(cx, yy - 6, cx + 10, yy - 8.6); g.stroke(); }
      g.fillStyle = lin(g, cx - 9, 0, cx + 9, 0, [[0, 'rgba(0,0,0,.35)'], [.3, 'rgba(255,255,255,.18)'], [.55, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.45)']]); g.fillRect(cx - 9, bar, 18, -bar);
      g.restore();
      // a Corinthian capital: bell, curled volutes and acanthus leaves
      shape(g, () => { g.beginPath(); g.moveTo(cx - 10, bar + 14); g.bezierCurveTo(cx - 12, bar + 9, cx - 16, bar + 6, cx - 16, bar + 3); g.lineTo(cx + 16, bar + 3); g.bezierCurveTo(cx + 16, bar + 6, cx + 12, bar + 9, cx + 10, bar + 14); g.closePath(); }, goldGrad(g, cx - 16, cx + 16));
      for (const s of [-1, 1]) { shape(g, () => { g.beginPath(); g.arc(cx + s * 14.5, bar + 7.5, 4.2, 0, 7); }, (() => { const gr = g.createRadialGradient(cx + s * 14.5 - 1.4, bar + 6, .3, cx + s * 14.5, bar + 7.5, 4.6); gr.addColorStop(0, GOLD.light); gr.addColorStop(.6, GOLD.base); gr.addColorStop(1, GOLD.dark); return gr; })());
        g.strokeStyle = GOLD.dark; g.lineWidth = .6; g.beginPath(); for (let a = 0; a < 9; a += .3) { const r = 3.6 - a * .38; g.lineTo(cx + s * 14.5 + Math.cos(a * s) * r, bar + 7.5 + Math.sin(a * s) * r); } g.stroke(); }
      for (let k = -2; k <= 2; k++) { g.fillStyle = lin(g, 0, bar + 13, 0, bar + 6, [[0, GOLD.dark], [1, GOLD.light]]); g.beginPath(); g.moveTo(cx + k * 3.4 - 1.8, bar + 13.5); g.quadraticCurveTo(cx + k * 3.4 - 2.2, bar + 8, cx + k * 3.4 + .4, bar + 6); g.quadraticCurveTo(cx + k * 3.4 + 1.4, bar + 9, cx + k * 3.4 + 1.8, bar + 13.5); g.fill(); }
    };
    column(-96); column(96);
    // the lacquered beam with scroll ends and a gold key fret
    const beam = () => { g.beginPath(); g.moveTo(-122, bar + 4); g.quadraticCurveTo(-131, bar - 4, -124, bar - 13); g.quadraticCurveTo(-116, bar - 8, -112, bar - 6); g.lineTo(112, bar - 6); g.quadraticCurveTo(116, bar - 8, 124, bar - 13); g.quadraticCurveTo(131, bar - 4, 122, bar + 4); g.closePath(); };
    shape(g, beam, lin(g, 0, bar - 13, 0, bar + 4, [[0, LAC.light], [.35, LAC.base], [1, LAC.dark]]));
    g.save(); beam(); g.clip(); speckle(g, rnd, -130, bar - 14, 260, 20, 120, ['rgba(255,255,255,.06)', 'rgba(0,0,0,.12)'], .2, .8); g.fillStyle = 'rgba(255,255,255,.28)'; g.fillRect(-115, bar - 5.6, 230, 1); g.restore();
    g.strokeStyle = GOLD.dark; g.lineWidth = 1.6; g.beginPath(); for (let k = -108; k < 108; k += 12) { g.moveTo(k, bar + .4); g.lineTo(k, bar - 3.6); g.lineTo(k + 6, bar - 3.6); g.lineTo(k + 6, bar - .6); g.lineTo(k + 3, bar - .6); } g.stroke();
    g.strokeStyle = GOLD.light; g.lineWidth = .9; g.stroke();
    // scroll ends carved as dragon curls
    for (const s of [-1, 1]) { g.strokeStyle = GOLD.base; g.lineWidth = 1.4; g.beginPath(); for (let a = 0; a < 10; a += .25) { const r = 6 - a * .55; g.lineTo(s * (121 - Math.cos(a) * r), bar - 5 + Math.sin(a) * r); } g.stroke(); }
    // the pagoda crest with a flaming pearl
    shape(g, () => { g.beginPath(); g.moveTo(-28, bar - 6); g.quadraticCurveTo(-15, bar - 9, -11, bar - 22); g.lineTo(11, bar - 22); g.quadraticCurveTo(15, bar - 9, 28, bar - 6); g.closePath(); }, lin(g, 0, bar - 22, 0, bar - 6, [[0, GOLD.light], [.5, GOLD.base], [1, GOLD.dark]]));
    for (let k = -8; k <= 8; k += 4) { g.fillStyle = 'rgba(90,60,10,.6)'; g.fillRect(k - .4, bar - 20, .8, 12); }
    shape(g, () => { g.beginPath(); g.arc(0, bar - 27.5, 5.2, 0, 7); }, (() => { const gr = g.createRadialGradient(-1.6, bar - 29.5, .4, 0, bar - 27.5, 5.6); gr.addColorStop(0, '#fff2e0'); gr.addColorStop(.4, '#ff6a4a'); gr.addColorStop(1, '#8a0a08'); return gr; })());
  }
  function paintThrone(g) {
    // a carved gilt back with a velvet medallion, a tufted velvet seat and scroll arms
    shape(g, () => { g.beginPath(); g.moveTo(-17, -2); g.lineTo(-15, -26); g.quadraticCurveTo(-16, -36, -6, -38); g.quadraticCurveTo(0, -45, 6, -38); g.quadraticCurveTo(16, -36, 15, -26); g.lineTo(17, -2); g.closePath(); }, goldGrad(g, -17, 17));
    g.strokeStyle = 'rgba(90,60,10,.55)'; g.lineWidth = .5; for (let k = 0; k < 7; k++) { g.beginPath(); g.arc(0, -22, 10.5 + k * .01, Math.PI * (1.05 + k * .13), Math.PI * (1.12 + k * .13)); g.stroke(); }
    shape(g, () => { g.beginPath(); g.ellipse(0, -22, 7.2, 9.2, 0, 0, 7); }, (() => { const gr = g.createRadialGradient(-2, -25, .5, 0, -22, 10); gr.addColorStop(0, '#b04ac0'); gr.addColorStop(.6, '#5a1470'); gr.addColorStop(1, '#2a0638'); return gr; })());
    g.fillStyle = 'rgba(255,230,150,.9)'; for (const [x, y] of [[0, -22], [-3, -27], [3, -27], [-3, -17], [3, -17]]) { g.beginPath(); g.arc(x, y, .7, 0, 7); g.fill(); }
    shape(g, () => { g.beginPath(); g.roundRect(-21.5, -4.5, 43, 10, 4.5); }, lin(g, 0, -4.5, 0, 5.5, [[0, '#e85aa8'], [.4, '#b0207a'], [1, '#5a0640']]));
    g.save(); g.beginPath(); g.roundRect(-21.5, -4.5, 43, 10, 4.5); g.clip();
    for (let k = -15; k <= 15; k += 7.5) { const gr = g.createRadialGradient(k, .2, 0, k, .2, 3.6); gr.addColorStop(0, 'rgba(40,0,30,.45)'); gr.addColorStop(1, 'rgba(40,0,30,0)'); g.fillStyle = gr; g.beginPath(); g.arc(k, .2, 3.6, 0, 7); g.fill(); g.fillStyle = '#f0c860'; g.beginPath(); g.arc(k, .2, .9, 0, 7); g.fill(); }
    g.fillStyle = 'rgba(255,200,230,.35)'; g.fillRect(-19, -3.8, 38, 1.2); g.restore();
    for (const s of [-1, 1]) shape(g, () => { g.beginPath(); g.arc(s * 21.5, -6.5, 4.2, 0, 7); }, (() => { const gr = g.createRadialGradient(s * 21.5 - 1.3, -8, .3, s * 21.5, -6.5, 4.6); gr.addColorStop(0, GOLD.light); gr.addColorStop(.6, GOLD.base); gr.addColorStop(1, GOLD.dark); return gr; })());
    g.strokeStyle = GOLD.base; g.lineWidth = 2; g.lineCap = 'round'; g.beginPath(); g.moveTo(-6, 5.5); g.quadraticCurveTo(0, 12, 6, 5.5); g.stroke(); g.strokeStyle = GOLD.light; g.lineWidth = .6; g.stroke();
  }
  function drawSwing3(ctx, x, y, t = 0, lit = false, f = null) {
    pgShadow(ctx, x, y + 1, 110 * PGS);
    ctx.save(); ctx.translate(x, y); ctx.scale(PGS, PGS);
    const G = SWING1_GEO, bar = G.bar;
    put(ctx, box('swingFrame', ctx, -135, bar - 36, 270, -bar + 40, paintSwingFrame));
    // the hanging paper lanterns, swaying (live)
    [-70, 70].forEach((lx, i) => { const s = Math.sin(t * 1.4 + i) * .08; ctx.save(); ctx.translate(lx, bar + 4); ctx.rotate(s);
      ctx.strokeStyle = GOLD.dark; ctx.lineWidth = .8; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 10); ctx.stroke();
      if (lit) { const gl = ctx.createRadialGradient(0, 22, 2, 0, 22, 34); gl.addColorStop(0, 'rgba(255,130,60,.5)'); gl.addColorStop(1, 'rgba(255,130,60,0)'); ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(0, 22, 34, 0, 7); ctx.fill(); }
      const body = () => { ctx.beginPath(); ctx.ellipse(0, 22, 9, 12, 0, 0, 7); };
      body(); { const gr = ctx.createRadialGradient(-2.5, 18, 1, 0, 22, 12.5); if (lit) { gr.addColorStop(0, '#fff0c0'); gr.addColorStop(.5, '#ff6a3a'); gr.addColorStop(1, '#a8101a'); } else { gr.addColorStop(0, '#ff8a70'); gr.addColorStop(.55, '#c8161c'); gr.addColorStop(1, '#5a0408'); } ctx.fillStyle = gr; ctx.fill(); }
      ctx.save(); body(); ctx.clip(); for (const o of [-6, -3, 0, 3, 6]) { ctx.strokeStyle = 'rgba(60,0,0,.35)'; ctx.lineWidth = .5; ctx.beginPath(); ctx.ellipse(0, 22, Math.abs(o) + .3, 12, 0, 0, 7); ctx.stroke(); } ctx.restore();
      body(); ctx.strokeStyle = 'rgba(50,0,0,.6)'; ctx.lineWidth = .6; ctx.stroke();
      for (const yy of [9.5, 32]) shape(ctx, () => { ctx.beginPath(); ctx.roundRect(-5.5, yy, 11, 3, .8); }, goldGrad(ctx, -5.5, 5.5));
      for (let k = -3; k <= 3; k += 1.5) { ctx.strokeStyle = k % 3 ? '#c0161a' : '#e8242a'; ctx.lineWidth = .7; ctx.beginPath(); ctx.moveTo(k, 35); ctx.lineTo(k + Math.sin(t * 2 + k) * .4, 44); ctx.stroke(); }
      ctx.restore(); });
    // gilded chains: each link a little ring of gold, turning as it goes
    const a = (f && f.sw && f.sw[0] != null) ? f.sw[0] : Math.sin(t * 1.1) * .035, [px, py] = G.seat(0, a), dx = Math.cos(a), dy = -Math.sin(a);
    [-15, 15].forEach((o) => { const ax = o * .9, bx = px + o * dx, by = py - 20 + o * dy * .2, n = 18, ang = Math.atan2(by - bar, bx - ax) - Math.PI / 2;
      for (let k = 0; k < n; k++) { const u = (k + .5) / n, cx = ax + (bx - ax) * u, cy = bar + (by - bar) * u, edge = k % 2;
        ctx.save(); ctx.translate(cx, cy); ctx.rotate(ang);
        if (edge) { ctx.fillStyle = lin(ctx, -.9, 0, .9, 0, [[0, GOLD.dark], [.5, GOLD.light], [1, GOLD.dark]]); ctx.beginPath(); ctx.roundRect(-.8, -3.2, 1.6, 6.4, .8); ctx.fill(); }
        else { ctx.lineWidth = 1.2; ctx.strokeStyle = GOLD.dark; ctx.beginPath(); ctx.ellipse(0, 0, 2.2, 3.4, 0, 0, 7); ctx.stroke(); ctx.lineWidth = .7; ctx.strokeStyle = GOLD.light; ctx.beginPath(); ctx.ellipse(-.3, -.3, 2, 3.1, 0, 3.4, 5.6); ctx.stroke(); }
        ctx.restore(); } });
    ctx.save(); ctx.translate(px, py); ctx.rotate(-a); put(ctx, box('throne', ctx, -28, -48, 56, 64, paintThrone)); ctx.restore();
    ctx.restore();
  }

  // ---------------------------------------------------------------- the slide from outer space
  const STEEL = { base: '#8a92a6', light: '#eef2fa', dark: '#2e3242' };
  function paintSpaceSlide(g, G) {
    const top = -G.H, rnd = rngOf(71);
    const post = (x0, y0, x1, y1, w, P) => { const l = Math.hypot(x1 - x0, y1 - y0), a = Math.atan2(y1 - y0, x1 - x0); g.save(); g.translate(x0, y0); g.rotate(a - Math.PI / 2); shape(g, () => { g.beginPath(); g.rect(-w / 2, 0, w, l); }, cyl(g, -w / 2, w / 2, P.base, P.light, P.dark), 'rgba(20,16,30,.5)', .5); g.restore(); };
    // the tower: two steel legs with diagonal bracing, bolted at every joint
    post(-40, 0, -36, top, 5, STEEL); post(-4, 0, -4, top + 20, 5, { base: '#5a6070', light: '#b8c0d0', dark: '#1e2230' });
    for (let yy = -30; yy > top + 30; yy -= 60) { post(-38, yy, -5, yy - 30, 2.2, STEEL); post(-5, yy, -38, yy - 30, 2.2, { base: '#6a7284', light: '#cad2e2', dark: '#262a38' });
      for (const [bx, by] of [[-38, yy], [-5, yy], [-38, yy - 30], [-5, yy - 30]]) { g.fillStyle = '#d8dce6'; g.beginPath(); g.arc(bx, by, 1.2, 0, 7); g.fill(); g.fillStyle = '#3a3e4a'; g.beginPath(); g.arc(bx + .3, by + .3, .5, 0, 7); g.fill(); } }
    // struts under the chute
    [.45, .7, .86].forEach((u) => { const [px, py] = bez(...G.chuteC, u); post(px, 0, px, py + 8, 4, { base: '#5a6070', light: '#b8c0d0', dark: '#1e2230' }); });
    // the chute: a deep, glossy channel, iridescent from violet to gold, with a lip on each side
    const Cc = G.chuteC, tp = [], bt = [], md = [];
    // the curve, then the flat run-out that eases down onto the ground (G.chute past u = 1), the channel narrowing a little
    for (let i = 0; i <= 100; i++) { const u = i / 80, [px, py] = G.chute(u), [qx, qy] = G.chute(u + .01), dx = qx - px, dy = qy - py, l = Math.hypot(dx, dy) || 1, hw = u > 1 ? 9 - (u - 1) * 8 : 9, lo = Math.min(py + dx / l * hw, -.5);
      tp.push([px + dy / l * hw, py - dx / l * hw]); bt.push([px - dy / l * hw, lo]); md.push([px, py]); }
    { const [ex] = G.chute(1.25); tp.push([ex + 3, -2.5]); }
    const chute = () => { g.beginPath(); tp.forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b))); for (let i = bt.length - 1; i >= 0; i--) g.lineTo(...bt[i]); g.closePath(); };
    shape(g, chute, lin(g, 0, top, 140, 0, [[0, '#6a3cff'], [.3, '#e02fd2'], [.55, '#ff3f8a'], [.8, '#ff6a00'], [1, '#ffb000']]), 'rgba(30,10,40,.6)', .8);
    g.save(); chute(); g.clip();
    // the inside of the channel in shade, the lip catching the light, and long reflections running down it
    g.lineCap = 'round';
    const along = (k, col, w) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); for (let i = 0; i < md.length; i++) { const p = md[i], q = i < tp.length ? tp[i] : p, x = p[0] + (q[0] - p[0]) * k, y = p[1] + (q[1] - p[1]) * k; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); };
    along(-.75, 'rgba(20,0,40,.35)', 5); along(.2, 'rgba(255,255,255,.18)', 4); along(.75, 'rgba(255,255,255,.75)', 1.6); along(-.2, 'rgba(255,255,255,.35)', .8);
    g.restore();
    // the ladder: steel rails and yellow treads, running up off the screen
    post(-46, 0, -42, top, 5, STEEL);
    for (let yy = -14; yy > top + 6; yy -= 15) { shape(g, () => { g.beginPath(); g.roundRect(-45, yy - 1.8, 10, 3.6, 1.2); }, lin(g, 0, yy - 1.8, 0, yy + 1.8, [[0, '#fff3a0'], [.4, '#ffc400'], [1, '#a86400']]), 'rgba(60,30,0,.5)', .4);
      g.strokeStyle = 'rgba(90,50,0,.4)'; g.lineWidth = .3; for (let k = -44; k < -35; k += 1.2) { g.beginPath(); g.moveTo(k, yy - 1.2); g.lineTo(k + .6, yy + 1.2); g.stroke(); } }
    // feet bolted to concrete pads
    [-46, -40, -4].forEach((fx) => shape(g, () => { g.beginPath(); g.ellipse(fx, 0, 6.4, 2.4, 0, 0, 7); }, lin(g, fx - 6, 0, fx + 6, 0, [[0, '#6a6a70'], [.4, '#c8c8cc'], [1, '#4a4a50']])));
    // the sign
    post(-66, 0, -66, -31, 2.6, STEEL);
    shape(g, () => { g.beginPath(); g.roundRect(-80, -49, 28, 18, 3); }, lin(g, 0, -49, 0, -31, [[0, '#1e1e40'], [1, '#0a0a1a']]));
    g.fillStyle = '#7ff9ff'; g.shadowColor = '#7ff9ff'; g.shadowBlur = 3; g.font = '700 6px sans-serif'; g.textAlign = 'center'; g.fillText('↑ ∞', -66, -37); g.shadowBlur = 0;
  }
  function drawSpaceSlide3(ctx, x, y, t = 0, lit = false, f = null) {
    const G = spaceGeo(f && f._skyH), top = -G.H, Hk = Math.round(G.H / 20) * 20, G2 = spaceGeo(Hk);
    pgShadow(ctx, x + 30 * PGS, y + 1, 110 * PGS);
    ctx.save(); ctx.translate(x, y); ctx.scale(PGS, PGS);
    // the picture is kept per tower height (rounded), and stretched the last few units to fit exactly
    const L = box('space' + Hk, ctx, -90, -Hk - 10, 260, Hk + 16, (g) => paintSpaceSlide(g, G2));
    ctx.save(); ctx.translate(0, 6); ctx.scale(1, (G.H + 10) / (Hk + 10)); ctx.translate(0, -6); put(ctx, L); ctx.restore();
    // little runway lights running down the edge
    for (let i = 0; i < 24; i++) { const u = ((i / 24) + t * .25) % 1, [px, py] = bez(...G.chuteC, u), on = Math.max(0, Math.sin(u * 40 - t * 6));
      const gl = ctx.createRadialGradient(px + 6, py + 9, 0, px + 6, py + 9, 4); gl.addColorStop(0, `rgba(160,255,250,${.35 + .65 * on})`); gl.addColorStop(1, 'rgba(160,255,250,0)'); ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(px + 6, py + 9, 4, 0, 7); ctx.fill(); }
    ctx.restore();
  }

  // ---------------------------------------------------------------- trampoline
  function paintTrampLegs(g) {
    // powder-coated legs with their rubber feet
    [-56, -20, 20, 56].forEach((lx) => { const fx = lx + (lx < 0 ? -6 : 6); g.save(); g.translate(lx, -40); g.rotate(Math.atan2(fx - lx, 40) * -1); shape(g, () => { g.beginPath(); g.rect(-2, 0, 4, 40.5); }, cyl(g, -2, 2, '#3a2696', '#9a86ff', '#140a40'), 'rgba(10,6,30,.6)', .5); g.restore();
      shape(g, () => { g.beginPath(); g.ellipse(fx, 0, 4, 1.6, 0, 0, 7); }, '#1a1a1e'); });
  }
  function drawTrampoline3(c, x, y, t = 0, lit = false, f = null) {
    odShadow(c, x, y + 2, 90 * OS);
    c.save(); c.translate(x, y); c.scale(OS, OS);
    const dip = f && f.dip ? f.dip : 0;
    put(c, box('trampLegs', c, -70, -44, 140, 48, paintTrampLegs));
    // the frame ring under the pad
    c.beginPath(); c.ellipse(0, -40, 70, 13, 0, 0, 7); c.fillStyle = lin(c, -70, 0, 70, 0, [[0, '#1a1a22'], [.5, '#5a5a66'], [1, '#1a1a22']]); c.fill();
    // the jumping mat: woven black polypropylene, sagging when he lands, with its sheen
    c.beginPath(); c.moveTo(-59, -40); c.quadraticCurveTo(0, -40 + dip * 2 + 8.6, 59, -40); c.quadraticCurveTo(0, -40 + dip * 2 - 9.6, -59, -40); c.closePath();
    c.fillStyle = (() => { const gr = c.createRadialGradient(-12, -44 + dip, 2, 0, -40 + dip, 60); gr.addColorStop(0, '#3a3a44'); gr.addColorStop(.6, '#17171d'); gr.addColorStop(1, '#0a0a0e'); return gr; })(); c.fill();
    c.save(); c.clip(); c.strokeStyle = 'rgba(255,255,255,.05)'; c.lineWidth = .4; for (let k = -60; k <= 60; k += 2.4) { c.beginPath(); c.moveTo(k, -52); c.lineTo(k, -28); c.stroke(); c.beginPath(); c.moveTo(-60, -40 + k * .2); c.lineTo(60, -40 + k * .2 + dip); c.stroke(); } c.restore();
    // the padded safety rim: neon vinyl, shaded round
    c.beginPath(); c.ellipse(0, -40, 70, 13, 0, 0, 7); c.ellipse(0, -40 + dip * .4, 60, 9, 0, 0, 7, true);
    c.fillStyle = lin(c, -70, 0, 70, 0, [[0, '#39ff14'], [.33, '#00e5ff'], [.66, '#8a5cff'], [1, '#ff2fd2']]); c.fill();
    c.save(); c.clip();
    c.fillStyle = lin(c, 0, -53, 0, -27, [[0, 'rgba(255,255,255,.45)'], [.35, 'rgba(255,255,255,0)'], [.7, 'rgba(0,0,0,.1)'], [1, 'rgba(0,0,0,.45)']]); c.fillRect(-72, -54, 144, 28);
    c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = .6; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; c.beginPath(); c.moveTo(Math.cos(a) * 60, -40 + Math.sin(a) * 9); c.lineTo(Math.cos(a) * 70, -40 + Math.sin(a) * 13); c.stroke(); }
    c.restore();
    c.beginPath(); c.ellipse(0, -40, 70, 13, 0, 0, 7); c.strokeStyle = 'rgba(20,10,30,.55)'; c.lineWidth = .9; c.stroke();
    c.restore();
  }

  // ---------------------------------------------------------------- slackline
  const WEB = '#ffcc00';
  function drawSlackBundle3(c, x, y, t = 0) {
    odShadow(c, x, y + 2, 22 * OS);
    c.save(); c.translate(x, y); c.scale(OS, OS);
    put(c, box('slackBundle', c, -18, -20, 44, 22, (g) => {
      // a rolled-up strap: the coil's face showing each turn of webbing, and the steel ratchet beside it
      shape(g, () => { g.beginPath(); g.ellipse(0, -8, 14, 8, 0, 0, 7); }, (() => { const gr = g.createRadialGradient(-4, -11, 1, 0, -8, 15); gr.addColorStop(0, '#fff27a'); gr.addColorStop(.6, '#ffc400'); gr.addColorStop(1, '#c07000'); return gr; })());
      for (let r = 13; r > 1.5; r -= 1.3) { g.strokeStyle = r % 2.6 < 1.3 ? 'rgba(120,60,0,.45)' : 'rgba(255,255,220,.4)'; g.lineWidth = .45; g.beginPath(); g.ellipse(0, -8, r, r * .57, 0, 0, 7); g.stroke(); }
      g.fillStyle = '#3a2a10'; g.beginPath(); g.ellipse(0, -8, 1.4, .8, 0, 0, 7); g.fill();
      shape(g, () => { g.beginPath(); g.roundRect(10, -7, 13, 7, 1.4); }, lin(g, 0, -7, 0, 0, [[0, '#f0f2f6'], [.45, '#9aa3ab'], [1, '#3e444c']]));
      g.strokeStyle = '#2a2e36'; g.lineWidth = .5; for (let k = 12; k < 22; k += 1.6) { g.beginPath(); g.moveTo(k, -6.4); g.lineTo(k, -.8); g.stroke(); }
      shape(g, () => { g.beginPath(); g.roundRect(15, -10, 3, 4, .6); }, '#1e1e24');
    }));
    c.restore();
  }
  function drawSlackline3(c, S, t, rider) {
    c.save();
    const dip = rider ? rider.dip : 0, at = rider ? rider.u : .5;
    const pt = (u) => { const [x, y] = slackPoint(S, u); const near = Math.max(0, 1 - Math.abs(u - at) * 3); return [x, y + dip * near * Math.sin(Math.PI * u)]; };
    // tree-protector sleeves and the loop round each trunk
    [[S.x1 - 8, S.y1], [S.x2 + 8, S.y2]].forEach(([x, y]) => { c.fillStyle = lin(c, x - 9, 0, x + 9, 0, [[0, '#4a3a2a'], [.5, '#8a7050'], [1, '#3a2a1a']]); c.beginPath(); c.roundRect(x - 9, y - 4, 18, 8, 1.5); c.fill();
      c.fillStyle = lin(c, x - 9, 0, x + 9, 0, [[0, '#b07a00'], [.45, WEB], [1, '#9a6000']]); c.fillRect(x - 9, y - 1.6, 18, 3.2); c.strokeStyle = 'rgba(30,20,0,.5)'; c.lineWidth = .5; c.strokeRect(x - 9, y - 4, 18, 8); });
    // the webbing: flat, with a sheen along one edge, woven texture and its own soft shadow
    const P = []; for (let i = 0; i <= 50; i++) P.push(pt(i / 50));
    c.lineCap = 'butt'; c.lineJoin = 'round';
    c.strokeStyle = 'rgba(20,10,0,.25)'; c.lineWidth = 4.6; c.beginPath(); P.forEach(([x, y], i) => (i ? c.lineTo(x + 1, y + 2) : c.moveTo(x + 1, y + 2))); c.stroke();
    c.strokeStyle = '#a86800'; c.lineWidth = 3.8; c.beginPath(); P.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke();
    c.strokeStyle = WEB; c.lineWidth = 2.8; c.stroke();
    c.strokeStyle = 'rgba(255,255,220,.7)'; c.lineWidth = .7; c.beginPath(); P.forEach(([x, y], i) => (i ? c.lineTo(x, y - 1) : c.moveTo(x, y - 1))); c.stroke();
    c.strokeStyle = 'rgba(120,70,0,.4)'; c.lineWidth = .4; c.setLineDash([1, 1.4]); c.beginPath(); P.forEach(([x, y], i) => (i ? c.lineTo(x, y + .6) : c.moveTo(x, y + .6))); c.stroke(); c.setLineDash([]);
    // the ratchet near the left end
    const [rx, ry] = pt(.08); c.save(); c.translate(rx, ry);
    c.fillStyle = lin(c, 0, -4, 0, 4, [[0, '#f0f2f6'], [.45, '#9aa3ab'], [1, '#3e444c']]); c.beginPath(); c.roundRect(-7.5, -4, 15, 8, 1.8); c.fill(); c.strokeStyle = 'rgba(20,20,30,.6)'; c.lineWidth = .6; c.stroke();
    c.strokeStyle = '#2a2e36'; c.lineWidth = .5; for (let k = -5.5; k < 6; k += 1.6) { c.beginPath(); c.moveTo(k, -3.2); c.lineTo(k, 3.2); c.stroke(); }
    c.fillStyle = '#1e1e24'; c.beginPath(); c.roundRect(-2, -7, 4, 3.4, .6); c.fill();
    c.restore();
    c.restore();
  }

  const set = (k, fn) => { if (FURNITURE[k]) FURNITURE[k].draw = fn; };
  set('swings', drawSwing3); set('slide', drawSpaceSlide3); set('trampoline', drawTrampoline3); set('slackline', drawSlackBundle3);
  window.drawSlackline = drawSlackline3;
})();
