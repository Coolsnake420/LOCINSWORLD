// Inked room pieces, group 2: the dreamy pieces. Same sizes, anchors, motion and lamp glows as before.
(function () {
  if (typeof ITEMS === 'undefined' || !window.INK) return;
  const { K } = INK, L = (g, path, w) => INK.line(g, path, w), hsh = (i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const set = (k, fn) => { if (ITEMS[k]) ITEMS[k].draw = fn; };
  const ring = (g, x, y, r) => () => { g.beginPath(); g.arc(x, y, r, 0, 7); };
  // a cel-shaded sphere: a hard terminator, a darker core band, a reflected rim, a sharp window highlight
  function celBall(g, cx, cy, r, kind, t) {
    const b = ring(g, cx, cy, r);
    if (kind === 'chrome') {
      INK.fill(g, b, '#9aa6bc');
      INK.inside(g, b, () => {
        // polished steel reflects the room: sky band on top, the dark horizon, warm floor below — in hard flat bands
        g.fillStyle = '#e6eef8'; g.fillRect(cx - r, cy - r, r * 2, r * .62); g.fillStyle = '#ffffff'; g.fillRect(cx - r, cy - r * .62, r * 2, r * .12);
        g.fillStyle = '#20263a'; g.fillRect(cx - r, cy - r * .02, r * 2, r * .2); g.fillStyle = '#8a6a5a'; g.fillRect(cx - r, cy + r * .18, r * 2, r * .5); g.fillStyle = '#c8a888'; g.fillRect(cx - r, cy + r * .68, r * 2, r * .4);
        g.fillStyle = 'rgba(10,8,30,.55)'; g.beginPath(); g.arc(cx + r * .45, cy + r * .2, r * 1.05, 0, 7); g.arc(cx, cy, r, 0, 7, true); g.fill('evenodd');
        g.fillStyle = 'rgba(10,8,30,.4)'; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.arc(cx - r * .2, cy - r * .15, r * .92, 0, 7, true); g.fill('evenodd');
        INK.hatch(g, cx + r * .3, cy - r, cx + r, cy + r, r * .14, -1.1, r * .02, 'rgba(10,6,18,.5)', 9);
      });
    } else if (kind === 'rainbow') {
      INK.fill(g, b, '#ff3d8b');
      INK.inside(g, b, () => { for (let i = 0; i < 7; i++) { g.fillStyle = `hsl(${(i * 50 + t * 60) % 360},90%,${50 + i * 4}%)`; g.beginPath(); g.arc(cx - r * .3 * (i / 6), cy - r * .3 * (i / 6), r * (1 - i * .13), 0, 7); g.fill(); }
        g.fillStyle = 'rgba(10,8,30,.4)'; g.beginPath(); g.arc(cx + r * .4, cy + r * .3, r * 1.05, 0, 7); g.arc(cx, cy, r, 0, 7, true); g.fill('evenodd'); INK.hatch(g, cx + r * .35, cy - r * .2, cx + r, cy + r, r * .14, -1.1, r * .02, 'rgba(10,6,18,.5)', 4); });
    } else {
      INK.fill(g, b, 'rgba(170,220,255,.35)');
      INK.inside(g, b, () => { g.fillStyle = 'rgba(120,80,255,.45)'; g.beginPath(); g.arc(cx + r * .3, cy + r * .35, r * .8, 0, 7); g.fill(); g.strokeStyle = 'rgba(60,30,140,.7)'; g.lineWidth = r * .14; b(); g.stroke(); g.strokeStyle = 'rgba(220,240,255,.8)'; g.lineWidth = r * .04; g.beginPath(); g.arc(cx, cy, r * .86, 2.2, 3.8); g.stroke(); });
    }
    INK.spec(g, [[cx - r * .62, cy - r * .2], [cx - r * .5, cy - r * .55], [cx - r * .2, cy - r * .7], [cx - r * .3, cy - r * .5]], .95);
    INK.spec(g, [[cx - r * .1, cy - r * .74], [cx + r * .05, cy - r * .78], [cx + r * .05, cy - r * .7], [cx - r * .1, cy - r * .66]], .8);
    L(g, b, Math.max(.6, r * .07));
  }
  window.INK.ball = celBall;

  // ---------------------------------------------------------------- sky bust
  set('bust', function (g, R, b, o) {
    const { p, s } = dStand(R, b, o), t = o.t || 0, v = (o.it.variant || 0) % 3;
    g.save(); g.translate(p[0], p[1]); g.scale(s, s);
    INK.floor(g, 3, 0, 17, 4, .42);
    // the plinth: a cel-shaded block with a moulded cap and a chipped corner
    const pl = () => { g.beginPath(); g.rect(-15, -30, 30, 30); }, cap = () => { g.beginPath(); g.rect(-17, -33, 34, 3.4); };
    INK.fill(g, pl, '#ece6f2'); INK.inside(g, pl, () => { g.fillStyle = '#b8aecb'; g.fillRect(6, -30, 9, 30); INK.hatch(g, 6, -30, 15, 0, 1.2, -1.1, .25, 'rgba(14,6,18,.5)', 5); g.fillStyle = 'rgba(14,6,22,.25)'; g.fillRect(-15, -30, 30, 2.2); INK.grime(g, -15, -30, 30, 30, 22, 3); INK.wear(g, -15, -30, 30, 30, 8, 4); });
    L(g, pl, .9); INK.fill(g, cap, '#f8f4fc'); INK.inside(g, cap, () => { g.fillStyle = '#c8bed8'; g.fillRect(-17, -31, 34, 1.4); }); L(g, cap, .7);
    g.fillStyle = '#b8aecb'; g.beginPath(); g.moveTo(15, -30); g.lineTo(12.6, -30); g.lineTo(15, -27); g.fill(); g.strokeStyle = K; g.lineWidth = .4; g.stroke();
    // the bust itself (same profile as before), now modelled in cel tones with inked curls and features
    const by = -33, P = (px, py) => [px, by + py];
    const bust = () => { g.beginPath(); const m = (q) => g.moveTo(...P(...q)), l = (q) => g.lineTo(...P(...q)), qc = (c, q) => g.quadraticCurveTo(...P(...c), ...P(...q)), bc = (c1, c2, q) => g.bezierCurveTo(...P(...c1), ...P(...c2), ...P(...q));
      m([-18, 0]); bc([-19, -6], [-15, -10], [-9, -13]); qc([-7, -16], [-7.5, -20]); bc([-12, -23], [-13.5, -31], [-10, -37]); bc([-7, -43], [1, -46], [6, -42.5]);
      bc([9, -40], [10.5, -37], [10.4, -34]); qc([10, -32.6], [11, -31.6]); l([14.2, -27.6]); qc([13.6, -26.6], [11.2, -26.8]); qc([12.4, -25.6], [11.4, -24.8]); qc([12.2, -23.6], [11, -22.8]);
      qc([11.6, -20.4], [9.6, -19.2]); qc([6, -18.2], [4.4, -18.6]); l([4.8, -15]); bc([9, -14], [15, -10], [17.6, -5]); qc([18.6, -2], [18, 0]); qc([0, 2.4], [-18, 0]); g.closePath(); };
    INK.fill(g, bust, v === 1 ? '#c8d0dc' : v === 2 ? '#f6eef2' : '#7ab8f0');
    INK.inside(g, bust, () => {
      if (v === 0) skyClip(g, t, -20, by - 48, 40, 52, 5, 1);
      else if (v === 1) { g.fillStyle = '#eef2f8'; g.fillRect(-20, by - 48, 40, 22); g.fillStyle = '#ffffff'; g.fillRect(-20, by - 30, 40, 2); g.fillStyle = '#3a4258'; g.fillRect(-20, by - 26, 40, 3); g.fillStyle = '#d8a8e8'; g.fillRect(-20, by - 23, 40, 26); }
      else marbleFill(g, -20, by - 48, 40, 52, 9, '#f6d6e4');
      // the turned-away side in a hard shadow shape that follows the forms: back of the head, neck, under the jaw, the drape
      g.fillStyle = v === 0 ? 'rgba(20,24,80,.42)' : 'rgba(30,20,60,.32)';
      g.beginPath(); g.moveTo(...P(-18, 0)); g.bezierCurveTo(...P(-19, -6), ...P(-15, -10), ...P(-9, -13)); g.quadraticCurveTo(...P(-7, -16), ...P(-7.5, -20)); g.bezierCurveTo(...P(-12, -23), ...P(-13.5, -31), ...P(-10, -37));
      g.bezierCurveTo(...P(-6, -33), ...P(-5, -27), ...P(-3, -24)); g.lineTo(...P(-2, -18)); g.quadraticCurveTo(...P(4, -16), ...P(9, -12)); g.lineTo(...P(-6, -2)); g.closePath(); g.fill();
      g.fillRect(...P(2, -19.6), 9, 2.2);
      INK.hatch(g, -20, by - 40, -4, by, 1.3, -1.1, .28, 'rgba(14,6,30,.5)', 7);
      // curls: inked spirals with a lit edge
      [[-8, -38], [-10.5, -33], [-9.5, -27.5], [-4, -42], [1, -43.5], [-6, -24.5], [-6, -33]].forEach(([cx, cy], i) => { const [x, y] = P(cx, cy);
        g.strokeStyle = 'rgba(14,6,30,.75)'; g.lineWidth = .55; g.beginPath(); for (let a = 0; a < 9; a += .3) { const r = 2.6 - a * .26; g.lineTo(x + Math.cos(a + i) * r, y + Math.sin(a + i) * r); } g.stroke();
        g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = .35; g.beginPath(); g.arc(x - .3, y - .3, 2.2, 3.6, 5.2); g.stroke(); });
      // ear, eye under a heavy lid, brow, nostril, lips
      g.strokeStyle = 'rgba(14,6,30,.75)'; g.lineWidth = .5; g.beginPath(); g.ellipse(...P(-1.6, -30), 1.8, 3, 0, 0, 7); g.stroke(); g.beginPath(); g.arc(...P(-1.2, -30), .9, 1.2, 4.6); g.stroke();
      g.lineWidth = .6; g.beginPath(); g.moveTo(...P(4.6, -37.6)); g.quadraticCurveTo(...P(7, -38.8), ...P(9.6, -37.4)); g.stroke();
      g.beginPath(); g.moveTo(...P(6, -33.4)); g.quadraticCurveTo(...P(8, -34.6), ...P(9.4, -33)); g.stroke(); g.fillStyle = 'rgba(14,6,30,.6)'; g.beginPath(); g.ellipse(...P(7.8, -32.6), 1.1, .5, 0, 0, 7); g.fill();
      g.beginPath(); g.moveTo(...P(11.8, -26.4)); g.lineTo(...P(12.8, -26.8)); g.stroke(); g.beginPath(); g.moveTo(...P(10, -23.6)); g.lineTo(...P(11.6, -23.8)); g.stroke();
      // drape folds: inked creases each with a shadow beneath
      [[-12, -2, 4, -12], [-6, -1, 9, -10], [0, 0, 13, -7]].forEach(([x0, y0, x1, y1]) => { g.strokeStyle = 'rgba(14,6,30,.7)'; g.lineWidth = .6; g.beginPath(); g.moveTo(...P(x0, y0)); g.quadraticCurveTo(...P((x0 + x1) / 2, (y0 + y1) / 2 + 3), ...P(x1, y1)); g.stroke();
        g.fillStyle = 'rgba(14,6,30,.22)'; g.beginPath(); g.moveTo(...P(x0, y0)); g.quadraticCurveTo(...P((x0 + x1) / 2, (y0 + y1) / 2 + 3), ...P(x1, y1)); g.quadraticCurveTo(...P((x0 + x1) / 2 + 1, (y0 + y1) / 2 + 5), ...P(x0 + 2, y0)); g.fill(); });
      INK.spec(g, [P(8.2, -41), P(9.6, -38.8), P(9.2, -38.4), P(7.8, -40.6)], .9); INK.spec(g, [P(12.6, -28.2), P(13.4, -27.6), P(13, -27.2)], .9);
    });
    L(g, bust, .9);
    g.restore();
  });

  // ---------------------------------------------------------------- floating sphere
  set('orb', function (g, R, b, o) {
    const { p, s } = dStand(R, b, o), t = o.t || 0, bob = Math.sin(t * 1.6 + (o.it.u || 0) * 9) * 4, r = 13, cy = -50 + bob;
    g.save(); g.translate(p[0], p[1]); g.scale(s, s);
    INK.floor(g, 0, 0, r * (.9 - bob / 40), r * .25, .4);
    celBall(g, 0, cy, r, ['chrome', 'rainbow', 'glass'][(o.it.variant || 0) % 3], t);
    g.restore();
  });

  // ---------------------------------------------------------------- chrome donut
  set('torus', function (g, R, b, o) {
    const { p, s } = dStand(R, b, o), t = o.t || 0, cy = -52 + Math.sin(t * 1.3) * 3, R1 = 14, tilt = .25 + .75 * Math.abs(Math.sin(t * .8));
    g.save(); g.translate(p[0], p[1]); g.scale(s, s);
    INK.floor(g, 0, 0, R1, R1 * .22, .38);
    g.translate(0, cy); g.rotate(Math.sin(t * .5) * .4);
    const outer = () => { g.beginPath(); g.ellipse(0, 0, R1 + 4.5, (R1 + 4.5) * tilt, 0, 0, 7); g.ellipse(0, 0, Math.max(.1, R1 - 4.5), Math.max(.1, (R1 - 4.5) * tilt), 0, 0, 7, true); };
    g.fillStyle = '#9aa6bc'; outer(); g.fill('evenodd');
    g.save(); outer(); g.clip('evenodd');
    const hh = (R1 + 5) * tilt + 5;
    g.fillStyle = '#e6eef8'; g.fillRect(-20, -hh, 40, hh * .7); g.fillStyle = '#20263a'; g.fillRect(-20, -hh * .3, 40, hh * .22); g.fillStyle = '#8a6a5a'; g.fillRect(-20, -hh * .08, 40, hh * .6); g.fillStyle = '#f2c6ff'; g.fillRect(-20, hh * .52, 40, hh * .5);
    g.fillStyle = 'rgba(10,8,30,.45)'; g.beginPath(); g.ellipse(4, 2, R1 + 5, (R1 + 5) * tilt + 2, 0, 0, Math.PI); g.fill();
    INK.hatch(g, 6, -hh, 20, hh, 1.4, -1.1, .25, 'rgba(10,6,18,.45)', 3);
    g.restore();
    g.save(); g.strokeStyle = K; g.lineWidth = .9; g.beginPath(); g.ellipse(0, 0, R1 + 4.5, (R1 + 4.5) * tilt, 0, 0, 7); g.stroke(); g.beginPath(); g.ellipse(0, 0, Math.max(.1, R1 - 4.5), Math.max(.1, (R1 - 4.5) * tilt), 0, 0, 7); g.stroke(); g.restore();
    g.strokeStyle = '#ffffff'; g.lineWidth = 1.1; g.lineCap = 'round'; g.beginPath(); g.ellipse(0, -1.5, R1 + 1, (R1 + 1) * tilt, 0, Math.PI * 1.1, Math.PI * 1.55); g.stroke();
    g.restore();
  });

  // ---------------------------------------------------------------- spinning pyramid
  set('pyramid', function (g, R, b, o) {
    const { p, s } = dStand(R, b, o), t = o.t || 0, cy = -46 + Math.sin(t * 1.4) * 3, a = t * .9, rb = 13, hgt = 24;
    g.save(); g.translate(p[0], p[1]); g.scale(s, s);
    INK.floor(g, 0, 0, rb, rb * .25, .38);
    const base = [0, 1, 2, 3].map((k) => { const ang = a + k * Math.PI / 2; return { x: Math.cos(ang) * rb, y: cy + 8 + Math.sin(ang) * rb * .32, z: Math.sin(ang), n: Math.cos(ang + Math.PI / 4) }; }), apex = { x: 0, y: cy - hgt };
    const cols = [['#ff4fa3', '#ffb3d6', '#8a1050'], ['#3fd6ff', '#b8f2ff', '#0a5a7a'], ['#ffe45c', '#fff6b8', '#8a7000'], ['#9b6bff', '#d6c4ff', '#3a1a8a']];
    const faces = [0, 1, 2, 3].map((k) => ({ k, a: base[k], b: base[(k + 1) % 4], z: (base[k].z + base[(k + 1) % 4].z) / 2, lit: Math.cos(a + k * Math.PI / 2 + Math.PI / 4 + 2.4) })).sort((m, n) => m.z - n.z);
    for (const f of faces) { if (f.z < -.1) continue; const path = () => { g.beginPath(); g.moveTo(f.a.x, f.a.y); g.lineTo(f.b.x, f.b.y); g.lineTo(apex.x, apex.y); g.closePath(); };
      const [c, hi, dk] = cols[f.k], mx = (f.a.x + f.b.x) / 2; f.lit = mx < -4 ? 1 : mx > 4 ? -1 : 0; INK.fill(g, path, f.lit > .3 ? hi : f.lit > -.3 ? c : dk);
      INK.inside(g, path, () => { if (f.lit < .3) INK.hatch(g, -15, cy - hgt, 15, cy + 12, 1.1, f.lit < -.3 ? -1.1 : .9, .25, 'rgba(10,6,18,.5)', f.k); g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = .4; g.beginPath(); g.moveTo(apex.x, apex.y + 4); g.lineTo((f.a.x + f.b.x) / 2, (f.a.y + f.b.y) / 2); g.stroke(); });
      L(g, path, .8); }
    INK.spec(g, [[apex.x - .6, apex.y + 1], [apex.x + .6, apex.y + 1], [apex.x - 2, apex.y + 9], [apex.x - 2.8, apex.y + 8]], .9);
    g.restore();
  });

  // ---------------------------------------------------------------- marble column
  set('column', function (g, R, b, o) {
    const { p, s } = dStand(R, b, o), H = 112, w = 8;
    g.save(); g.translate(p[0], p[1]); g.scale(s, s);
    INK.floor(g, 3, 0, 15, 3.5, .42);
    const marble = (path, x0, x1, y0, y1, seed) => { INK.fill(g, path, '#f2eef8'); INK.inside(g, path, () => {
      g.fillStyle = '#c4bad6'; g.fillRect(x0 + (x1 - x0) * .64, y0, (x1 - x0) * .36, y1 - y0); INK.hatch(g, x0 + (x1 - x0) * .64, y0, x1, y1, 1.1, -1.15, .22, 'rgba(14,6,30,.45)', seed);
      g.fillStyle = '#ffffff'; g.fillRect(x0 + (x1 - x0) * .14, y0, (x1 - x0) * .1, y1 - y0);
      g.strokeStyle = 'rgba(80,70,110,.55)'; g.lineWidth = .3; for (let i = 0; i < 3; i++) { g.beginPath(); let x = x0 + hsh(seed + i) * (x1 - x0), y = y0; g.moveTo(x, y); while (y < y1) { y += 3 + hsh(x + y) * 4; x += (hsh(y + seed) - .5) * 3; g.lineTo(x, y); } g.stroke(); }
      INK.grime(g, x0, y0, x1 - x0, y1 - y0, Math.round((x1 - x0) * (y1 - y0) / 30), seed, 'rgba(40,30,60,.2)'); INK.wear(g, x0, y0, x1 - x0, y1 - y0, 6, seed); }); L(g, path, .8); };
    marble(() => { g.beginPath(); g.rect(-12, -6, 24, 6); }, -12, 12, -6, 0, 1);
    marble(() => { g.beginPath(); g.rect(-10, -10, 20, 4); }, -10, 10, -10, -6, 2);
    // the fluted shaft: each flute a shaded channel with a lit ridge between
    const shaft = () => { g.beginPath(); g.moveTo(-w, -10); g.lineTo(-w * .88, -H + 10); g.lineTo(w * .88, -H + 10); g.lineTo(w, -10); g.closePath(); };
    marble(shaft, -w, w, -H + 10, -10, 3);
    INK.inside(g, shaft, () => { for (let k = -3; k <= 3; k++) { const x = k * w / 3.6; g.strokeStyle = 'rgba(40,30,70,.45)'; g.lineWidth = .7; g.beginPath(); g.moveTo(x + .5, -H + 12); g.lineTo(x + .55, -10); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = .3; g.beginPath(); g.moveTo(x - .5, -H + 12); g.lineTo(x - .55, -10); g.stroke(); } });
    // an Ionic capital with scrolled volutes
    marble(() => { g.beginPath(); g.rect(-13, -H, 26, 6); }, -13, 13, -H, -H + 6, 4);
    for (const sx of [-1, 1]) { const vol = () => { g.beginPath(); g.arc(sx * 11, -H + 7, 3.6, 0, 7); }; INK.fill(g, vol, '#ffffff'); INK.inside(g, vol, () => { g.fillStyle = '#c4bad6'; g.fillRect(sx * 11, -H + 7, 4, 4); }); L(g, vol, .6);
      g.strokeStyle = K; g.lineWidth = .4; g.beginPath(); for (let a = 0; a < 10; a += .3) { const r = 3.2 - a * .3; g.lineTo(sx * 11 + Math.cos(a * sx) * r, -H + 7 + Math.sin(a * sx) * r); } g.stroke(); }
    g.strokeStyle = K; g.lineWidth = .5; for (let k = -9; k <= 9; k += 3) { g.beginPath(); g.arc(k, -H + 9.6, 1.2, 0, Math.PI); g.stroke(); }
    g.restore();
  });

  // ---------------------------------------------------------------- CRT telly
  set('crt', function (g, R, b, o) {
    const { u0, u1, z0, z1 } = b, t = o.t || 0, H = (px) => 1 - px / R.h, col = o.it.col || '#d9d2c3';
    rShadow(g, R, u0, u1, z0, z1, .35);
    iBox(g, R, u0 + .01, u1 - .01, H(14), 1, z0 + .02, z1, '#2a2a30', { mat: 'metal' });
    const f = iBox(g, R, u0, u1, H(50), H(14), z0, z1, col, { grad: true });
    onQuad(g, f, (x, y, w, h) => { const sx = x + w * .1, sy = y + h * .12, sw = w * .66, shh = h * .72;
      // the bezel: a deep recess with a hard shadow along its top
      g.fillStyle = '#16161c'; g.beginPath(); g.roundRect(sx - 1.6, sy - 1.6, sw + 3.2, shh + 3.2, 5); g.fill(); g.strokeStyle = K; g.lineWidth = .7; g.stroke();
      g.save(); g.beginPath(); g.roundRect(sx, sy, sw, shh, 5); g.clip();
      for (let i = 0; i < 7; i++) { g.fillStyle = `hsl(${(i * 52 + t * 80) % 360},90%,58%)`; g.fillRect(sx + i * sw / 7, sy, sw / 7 + 1, shh); }
      // the phosphor mask, scanlines, a rolling bar, the curved glass's dark corners and a hard window reflection
      g.fillStyle = 'rgba(0,0,0,.28)'; for (let xx = sx; xx < sx + sw; xx += 1.2) g.fillRect(xx, sy, .4, shh);
      g.fillStyle = 'rgba(0,0,0,.25)'; for (let yy = sy; yy < sy + shh; yy += 1.6) g.fillRect(sx, yy, sw, .6);
      const gy = sy + ((t * 40) % shh); g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(sx, gy, sw, 2.4);
      const vg = g.createRadialGradient(sx + sw / 2, sy + shh / 2, Math.min(sw, shh) * .3, sx + sw / 2, sy + shh / 2, Math.max(sw, shh) * .75); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.6)'); g.fillStyle = vg; g.fillRect(sx, sy, sw, shh);
      INK.spec(g, [[sx + sw * .08, sy + shh * .1], [sx + sw * .34, sy + shh * .06], [sx + sw * .3, sy + shh * .14], [sx + sw * .1, sy + shh * .2]], .55);
      g.restore();
      g.fillStyle = 'rgba(14,6,22,.5)'; g.fillRect(sx, sy, sw, 1.2);
      // knobs, speaker grille, a power LED, a maker's badge
      for (let k = 0; k < 2; k++) { const kx = x + w * .88, ky = y + h * (.22 + k * .2); g.fillStyle = K; g.beginPath(); g.arc(kx + .3, ky + .4, 2.4, 0, 7); g.fill(); g.fillStyle = '#4a4a52'; g.beginPath(); g.arc(kx, ky, 2.2, 0, 7); g.fill(); g.fillStyle = '#8a8a92'; g.beginPath(); g.arc(kx - .5, ky - .5, 1.2, 0, 7); g.fill(); g.strokeStyle = '#ddd'; g.lineWidth = .4; g.beginPath(); g.moveTo(kx, ky); g.lineTo(kx + Math.cos(k * 2 + 1) * 1.8, ky + Math.sin(k * 2 + 1) * 1.8); g.stroke(); }
      g.fillStyle = K; for (let i = 0; i < 4; i++) g.fillRect(x + w * .82, y + h * (.62 + i * .05), w * .12, .6);
      g.fillStyle = '#3fd6ff'; g.fillRect(x + w * .84, y + h * .86, 3, 1.4); INK.code(g, x + w * .1, y + h * .93, 'TELEVUE', Math.max(1.2, h * .05), 'rgba(40,30,20,.7)', 1); });
    // rabbit ears: inked rods with ball tips
    const top = R.P((u0 + u1) / 2, H(50), (z0 + z1) / 2), s = R.S((z0 + z1) / 2);
    const base = () => { g.beginPath(); g.ellipse(top[0], top[1] - 1 * s, 4 * s, 1.6 * s, 0, 0, 7); }; INK.fill(g, base, '#2a2a30'); L(g, base, .5);
    for (const [dx, dy] of [[-10, -16], [12, -14]]) { const e = [top[0] + dx * s, top[1] + dy * s]; g.strokeStyle = K; g.lineWidth = 1.4; g.beginPath(); g.moveTo(top[0], top[1] - 1 * s); g.lineTo(...e); g.stroke(); g.strokeStyle = '#c8ccd4'; g.lineWidth = .6; g.stroke(); g.fillStyle = K; g.beginPath(); g.arc(e[0], e[1], 1.1, 0, 7); g.fill(); g.fillStyle = '#ddd'; g.beginPath(); g.arc(e[0] - .3, e[1] - .3, .5, 0, 7); g.fill(); }
  });

  // ---------------------------------------------------------------- lava lamp
  set('lavalamp', function (g, R, b, o) {
    const { p, s } = dStand(R, b, o), t = o.t || 0, cols = [['#ff3d8b', '#ffe0f0', '#a0105a'], ['#39ff14', '#d6ffd0', '#108a00'], ['#ff8a00', '#fff1c4', '#a04a00']][(o.it.variant || 0) % 3];
    g.save(); g.translate(p[0], p[1]); g.scale(s, s);
    INK.floor(g, 0, 0, 8, 2, .4);
    const steel = { base: '#9aa3b0', lite: '#e8eef6', hi: '#ffffff', shad: '#5a6270', deep: '#3a404c', rim: '#7a828e' };
    const base = () => { g.beginPath(); g.moveTo(-6, 0); g.lineTo(-3.6, -12); g.lineTo(3.6, -12); g.lineTo(6, 0); g.closePath(); };
    INK.fill(g, base, steel.base); INK.inside(g, base, () => { INK.cyl(g, -6, 6, -12, 0, steel); for (let i = 0; i < 6; i++) { g.fillStyle = 'rgba(255,200,120,.9)'; g.fillRect(-3.2 + i * 1.3, -2.6, .5, 1.2); } }); L(g, base, .8);
    const glass = () => { g.beginPath(); g.moveTo(-3.6, -12); g.quadraticCurveTo(-6, -28, -2.4, -40); g.lineTo(2.4, -40); g.quadraticCurveTo(6, -28, 3.6, -12); g.closePath(); };
    INK.fill(g, glass, cols[1]);
    INK.inside(g, glass, () => {
      for (let k = 0; k < 4; k++) { const ph = (t * .25 + k * .27) % 1, by = -13 - ph * 26, bx = Math.sin(t + k) * 1.5, rx = 2 + k % 2, ry = 3 + Math.sin(t * 2 + k);
        g.fillStyle = cols[2]; g.beginPath(); g.ellipse(bx + .5, by + .5, rx, ry, 0, 0, 7); g.fill(); g.fillStyle = cols[0]; g.beginPath(); g.ellipse(bx, by, rx, ry, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.ellipse(bx - rx * .35, by - ry * .4, rx * .3, ry * .2, 0, 0, 7); g.fill(); }
      g.fillStyle = cols[0]; g.fillRect(-6, -14, 12, 2.4);
      g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(1.4, -42, 6, 32);
    });
    INK.spec(g, [[-3.4, -14], [-2.8, -14], [-2.2, -36], [-2.8, -36]], .9); L(g, glass, .8);
    const capP = () => { g.beginPath(); g.moveTo(-2.6, -40); g.lineTo(-2, -44); g.lineTo(2, -44); g.lineTo(2.6, -40); g.closePath(); }; INK.fill(g, capP, steel.base); INK.inside(g, capP, () => INK.cyl(g, -2.6, 2.6, -44, -40, steel)); L(g, capP, .6);
    g.restore();
    glow(g, p[0], p[1] - 26 * s, 26 * s, 'rgba(255,120,200,A)', .18); o.lamps.push([p[0], p[1] - 26 * s, 50 * s]);
  });

  // ---------------------------------------------------------------- neon palm
  set('vpalm', function (g, R, b, o) {
    const { p, s } = dStand(R, b, o), t = o.t || 0;
    g.save(); g.translate(p[0], p[1]); g.scale(s, s);
    INK.floor(g, 2, 0, 14, 3.5, .42);
    // a glossy pink planter
    const pot = () => { g.beginPath(); g.moveTo(-9, -14); g.lineTo(9, -14); g.lineTo(7, 0); g.lineTo(-7, 0); g.closePath(); };
    INK.fill(g, pot, '#ff4fa3'); INK.inside(g, pot, () => { INK.cyl(g, -9, 9, -14, 0, { base: '#ff4fa3', lite: '#ffa8d4', hi: '#ffe6f2', shad: '#a8106a', deep: '#5a0636', rim: '#d82a86' }); g.fillStyle = 'rgba(14,6,22,.35)'; g.fillRect(-9, -14, 18, 1.6); }); L(g, pot, .8);
    const rim = () => { g.beginPath(); g.rect(-10, -16, 20, 2.4); }; INK.fill(g, rim, '#ff7abd'); L(g, rim, .6);
    // a trunk of stacked rings, each cel-shaded and inked
    for (let k = 0; k < 12; k++) { const u = k / 12, u2 = (k + 1) / 12, x0 = Math.sin(u * 2.6) * 6 + 2 * u, y0 = -14 - u * 82, x1 = Math.sin(u2 * 2.6) * 6 + 2 * u2, y1 = -14 - u2 * 82, w = 2.6 - u * .8;
      const seg = () => { g.beginPath(); g.moveTo(x0 - w, y0); g.lineTo(x1 - w + .3, y1); g.lineTo(x1 + w - .3, y1); g.lineTo(x0 + w, y0); g.closePath(); };
      INK.fill(g, seg, '#ffb86b'); INK.inside(g, seg, () => { g.fillStyle = '#c86a2a'; g.fillRect(x0 + w * .2, y1, w, y0 - y1); g.fillStyle = 'rgba(14,6,22,.4)'; g.fillRect(x0 - w, y0 - 1.4, w * 2, 1.4); }); L(g, seg, .5); }
    // fronds bent from neon tube: ink under-stroke, coloured tube, white-hot core
    const top = [2, -96]; const T0 = g.getTransform();
    const fronds = (gg) => { gg.setTransform(T0); gg.lineCap = 'round'; for (let k = 0; k < 7; k++) { const a = -Math.PI / 2 + (k - 3) * .5 + Math.sin(t * 1.2 + k) * .05, Lf = 30, col = k % 2 ? '#3fd6ff' : '#39ffbd';
        const pth = () => { gg.beginPath(); gg.moveTo(...top); gg.quadraticCurveTo(top[0] + Math.cos(a) * Lf * .6, top[1] + Math.sin(a) * Lf * .6 - 8, top[0] + Math.cos(a) * Lf, top[1] + Math.sin(a) * Lf + 10); };
        gg.strokeStyle = 'rgba(10,6,14,.85)'; gg.lineWidth = 4.2; pth(); gg.stroke(); gg.shadowColor = col; gg.shadowBlur = 8; gg.strokeStyle = col; gg.lineWidth = 2.8; pth(); gg.stroke(); gg.shadowBlur = 0; gg.strokeStyle = '#ffffff'; gg.lineWidth = .7; pth(); gg.stroke(); } };
    if (window.RS && RS.post) RS.post.push(fronds); else { g.save(); fronds(g); g.restore(); }
    g.restore();
  });

  // ---------------------------------------------------------------- spinning cube
  set('checkcube', function (g, R, b, o) {
    const { p, s } = dStand(R, b, o), t = o.t || 0;
    g.save(); g.translate(p[0], p[1]); g.scale(s, s);
    INK.floor(g, 2, 0, 12, 3, .42);
    const ped = () => { g.beginPath(); g.rect(-9, -34, 18, 34); };
    INK.fill(g, ped, '#3a3a4c'); INK.inside(g, ped, () => { INK.cyl(g, -9, 9, -34, 0, { base: '#3a3a4c', lite: '#7a7a96', hi: '#a8a8c4', shad: '#1e1e2a', deep: '#0e0e16', rim: '#2a2a38' }); g.fillStyle = '#ff2fd2'; g.fillRect(-9, -31, 18, .8); g.fillStyle = 'rgba(14,6,22,.4)'; g.fillRect(-9, -34, 18, 1.6); INK.grime(g, -9, -34, 18, 34, 30, 7, 'rgba(0,0,0,.3)'); INK.wear(g, -9, -34, 18, 34, 10, 2); });
    L(g, ped, .9);
    const cy = -52 + Math.sin(t * 1.5) * 2, a = t * .9, e = 9;
    const V = [[-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1], [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]].map(([px, py, pz]) => { const ca = Math.cos(a), sa = Math.sin(a), x1 = px * ca - pz * sa, z1 = px * sa + pz * ca, cb = Math.cos(.5), sb = Math.sin(.5), y1 = py * cb - z1 * sb, z2 = py * sb + z1 * cb; return [x1 * e, cy + y1 * e, z2]; });
    const F = [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [3, 2, 6, 7], [0, 3, 7, 4], [1, 2, 6, 5]].map((f) => ({ f, z: f.reduce((m, i) => m + V[i][2], 0) / 4 })).sort((m, n) => n.z - m.z).slice(3);
    F.forEach(({ f }, fi) => { const [A, B, C2, D] = f.map((i) => V[i]), shade = [0, .18, .4][fi] || 0;
      for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const pt = (u, v) => [A[0] + (B[0] - A[0]) * u + (D[0] - A[0]) * v, A[1] + (B[1] - A[1]) * u + (D[1] - A[1]) * v];
        const q = [pt(i / 3, j / 3), pt((i + 1) / 3, j / 3), pt((i + 1) / 3, (j + 1) / 3), pt(i / 3, (j + 1) / 3)]; g.beginPath(); q.forEach((pp, k) => (k ? g.lineTo(...pp) : g.moveTo(...pp))); g.closePath(); g.fillStyle = (i + j) % 2 ? '#111118' : '#f4f4fa'; g.fill(); }
      const face = () => { g.beginPath(); g.moveTo(...A); g.lineTo(...B); g.lineTo(...C2); g.lineTo(...D); g.closePath(); };
      if (shade) { g.fillStyle = `rgba(30,10,60,${shade})`; face(); g.fill(); }
      g.strokeStyle = 'rgba(255,47,210,.95)'; g.lineWidth = .9; face(); g.stroke(); });
    g.restore();
  });

  // ---------------------------------------------------------------- mirror ball
  set('mirrorball', function (g, R, b, o) {
    const q = quad(R, b.u0, b.u1, b.v0, b.v1, 1), [a, bb, , d] = q, cx = (a[0] + bb[0]) / 2, r = (bb[0] - a[0]) / 2 * .8, cy = d[1] - r - 2, t = o.t || 0;
    g.strokeStyle = K; g.lineWidth = .9; g.beginPath(); g.moveTo(cx, a[1] - 30); g.lineTo(cx, cy - r); g.stroke(); g.strokeStyle = '#aaa'; g.lineWidth = .35; g.stroke();
    const cap = () => { g.beginPath(); g.rect(cx - 2, cy - r - 2.2, 4, 2.6); }; INK.fill(g, cap, '#8a8a92'); L(g, cap, .4);
    const ball = () => { g.beginPath(); g.arc(cx, cy, r, 0, 7); };
    INK.fill(g, ball, '#5a6070');
    INK.inside(g, ball, () => {
      // facets laid on the sphere in rows, each one a tiny flat mirror catching a different bit of the room
      const n = 9; for (let j = 0; j < n; j++) { const la = -Math.PI / 2 + (j + .5) / n * Math.PI, yy = cy + Math.sin(la) * r, rw = Math.cos(la) * r, m = Math.max(3, Math.round(n * 1.6 * Math.cos(la)));
        for (let i = 0; i < m; i++) { const lo = ((i + .5) / m - .5) * Math.PI + (t * .5 % (Math.PI / m)), xx = cx + Math.sin(lo) * rw; if (Math.cos(lo) < 0) continue;
          const k = .5 + .5 * Math.sin(i * 1.7 + j * 2.3 + t * 3), fw = Math.max(.6, Math.cos(lo) * rw * Math.PI / m - .5), fh = r * Math.PI / n * Math.cos(la * .2) - .6;
          g.fillStyle = k > .8 ? '#ffffff' : `rgb(${120 + k * 120 | 0},${125 + k * 120 | 0},${150 + k * 100 | 0})`; g.fillRect(xx - fw / 2, yy - fh / 2, fw, fh); } }
      g.fillStyle = 'rgba(10,8,30,.5)'; g.beginPath(); g.arc(cx + r * .4, cy + r * .3, r * 1.05, 0, 7); g.arc(cx, cy, r, 0, 7, true); g.fill('evenodd');
      INK.hatch(g, cx + r * .3, cy - r * .2, cx + r, cy + r, 1.1, -1.1, .22, 'rgba(10,6,18,.5)', 3);
    });
    INK.spec(g, [[cx - r * .5, cy - r * .5], [cx - r * .3, cy - r * .62], [cx - r * .25, cy - r * .5], [cx - r * .45, cy - r * .4]], 1);
    L(g, ball, .8);
    g.save(); g.globalCompositeOperation = 'lighter'; for (let k = 0; k < 10; k++) { const ang = k * .63 + t * .6, dd = r * (2 + (k % 3)); g.fillStyle = `hsla(${(k * 40 + t * 50) % 360},100%,70%,.35)`; g.beginPath(); g.arc(cx + Math.cos(ang) * dd, cy + Math.sin(ang) * dd * .6, 1.6, 0, 7); g.fill(); } g.restore();
  });
})();
