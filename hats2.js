// The rest of the hats, redrawn with the same care as the newer ones: a real sport visor, a felt beret, a jewelled
// little crown, a glowing halo, a party hat, a floppy wizard hat, a chef's toque, a sailor cap and a silk top hat.
// Drawn in the hat frame (his head is a circle of about 36 round 0,0; the brow line sits at y ≈ -10).
(function () {
  if (typeof drawHeadwear !== 'function') return;
  const K = '#1a1016';
  const hx = (c, d) => (typeof c === 'string' && /^#[0-9a-f]{6}$/i.test(c) ? c : d);
  const sh = (c, k) => { const n = parseInt(c.slice(1), 16), f = (v) => Math.max(0, Math.min(255, Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k)))); return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`; };
  const ink = (g, w = 1.5) => { g.strokeStyle = K; g.lineWidth = w; g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke(); };
  const lg = (g, x0, y0, x1, y1, s) => { const q = g.createLinearGradient(x0, y0, x1, y1); s.forEach(([o, c]) => q.addColorStop(o, c)); return q; };
  const stitch = (g, f, col = 'rgba(255,255,255,.55)') => { f(); g.strokeStyle = col; g.lineWidth = .8; g.setLineDash([2, 1.6]); g.stroke(); g.setLineDash([]); };
  const H = {
    visor(g, a, b) { // a curved band round the brow, a long stiff brim with stitching, a sweatband peeking, a coiled-tail logo
      const c = hx(a, '#7a3cc4'), c2 = hx(b, '#ffffff');
      const band = () => { g.beginPath(); g.moveTo(-32, -6); g.quadraticCurveTo(-30, -22, 0, -24); g.quadraticCurveTo(30, -22, 32, -6); g.quadraticCurveTo(0, -12, -32, -6); g.closePath(); };
      band(); g.fillStyle = lg(g, 0, -24, 0, -6, [[0, sh(c, .25)], [1, sh(c, -.25)]]); g.fill(); ink(g);
      stitch(g, () => { g.beginPath(); g.moveTo(-29, -9); g.quadraticCurveTo(0, -14, 29, -9); });
      g.fillStyle = sh(c2, -.1); g.beginPath(); g.moveTo(-31, -7); g.quadraticCurveTo(0, -12, 31, -7); g.lineTo(31, -5); g.quadraticCurveTo(0, -10, -31, -5); g.fill();
      const brim = () => { g.beginPath(); g.moveTo(-30, -7); g.quadraticCurveTo(0, -13, 30, -7); g.quadraticCurveTo(40, 2, 22, 8); g.quadraticCurveTo(0, 12, -22, 8); g.quadraticCurveTo(-40, 2, -30, -7); g.closePath(); };
      brim(); g.fillStyle = lg(g, 0, -10, 0, 10, [[0, sh(c, .1)], [1, sh(c, -.35)]]); g.fill(); ink(g);
      for (const k of [.82, .64, .46]) stitch(g, () => { g.beginPath(); g.moveTo(-26 * k - 4, -4); g.quadraticCurveTo(0, 10 * k, 26 * k + 4, -4); });
      g.strokeStyle = c2; g.lineWidth = 1.4; g.beginPath(); for (let k = 0; k <= 20; k++) { const an = k / 20 * Math.PI * 3, r = .5 + k / 20 * 4; g.lineTo(Math.cos(an) * r, -17 + Math.sin(an) * r); } g.stroke();
    },
    beret(g, a, b) { // a soft felt disc slouched to one side, with its little stalk and a leather band
      const c = hx(a, '#c42326');
      g.beginPath(); g.ellipse(6, -26, 40, 15, -.18, 0, 7); g.fillStyle = lg(g, 0, -42, 0, -10, [[0, sh(c, .22)], [.6, c], [1, sh(c, -.35)]]); g.fill(); ink(g);
      g.save(); g.beginPath(); g.ellipse(6, -26, 40, 15, -.18, 0, 7); g.clip(); g.fillStyle = 'rgba(0,0,0,.18)'; g.beginPath(); g.ellipse(14, -16, 34, 9, -.18, 0, 7); g.fill();
        g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = .6; for (let i = 0; i < 40; i++) { const x = -30 + (i * 37) % 76, y = -36 + (i * 13) % 20; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 1.4, y + .6); g.stroke(); } g.restore();
      g.beginPath(); g.moveTo(-26, -12); g.quadraticCurveTo(0, -18, 26, -12); g.lineTo(26, -8); g.quadraticCurveTo(0, -14, -26, -8); g.closePath(); g.fillStyle = '#3a2416'; g.fill(); ink(g, 1);
      g.beginPath(); g.moveTo(10, -40); g.quadraticCurveTo(11, -46, 14, -47); g.strokeStyle = sh(c, -.3); g.lineWidth = 2.4; g.stroke();
    },
    crown(g) { // gold points, jewels in each, a velvet cushion inside and a fur trim with little spots
      g.beginPath(); g.ellipse(0, -18, 22, 9, 0, Math.PI, 0); g.fillStyle = '#7a1f3a'; g.fill();
      const body = () => { g.beginPath(); g.moveTo(-26, -8); g.lineTo(-28, -32); g.lineTo(-17, -22); g.lineTo(-9, -40); g.lineTo(0, -24); g.lineTo(9, -40); g.lineTo(17, -22); g.lineTo(28, -32); g.lineTo(26, -8); g.closePath(); };
      body(); g.fillStyle = lg(g, -26, 0, 26, 0, [[0, '#a8741a'], [.3, '#ffe28a'], [.55, '#f2c14e'], [1, '#8a5a12']]); g.fill(); ink(g);
      for (const [x, y] of [[-28, -32], [-9, -40], [9, -40], [28, -32]]) { g.beginPath(); g.arc(x, y, 2.6, 0, 7); g.fillStyle = '#fff3c0'; g.fill(); ink(g, .8); }
      [[-17, -18, '#39c6e8'], [0, -17, '#e0302a'], [17, -18, '#3fbf6a']].forEach(([x, y, col]) => { g.beginPath(); g.moveTo(x, y - 4); g.lineTo(x + 3, y); g.lineTo(x, y + 4); g.lineTo(x - 3, y); g.closePath(); g.fillStyle = col; g.fill(); ink(g, .7); g.fillStyle = 'rgba(255,255,255,.8)'; g.fillRect(x - 1, y - 2, 1, 1.4); });
      g.beginPath(); g.moveTo(-27, -10); g.quadraticCurveTo(0, -15, 27, -10); g.lineTo(27, -3); g.quadraticCurveTo(0, -8, -27, -3); g.closePath(); g.fillStyle = '#fbf8f0'; g.fill(); ink(g, 1);
      g.fillStyle = '#1a1016'; for (let x = -22; x <= 22; x += 7) { g.beginPath(); g.ellipse(x, -7.5, 1.1, 1.8, 0, 0, 7); g.fill(); }
    },
    halo(g, a, b, t = 0) { // a ring of light floating above him, glowing, a sparkle going round
      const y = -48 + Math.sin(t * 2) * 2;
      g.save(); g.shadowColor = '#fff3a0'; g.shadowBlur = 14; g.strokeStyle = '#ffe680'; g.lineWidth = 5; g.beginPath(); g.ellipse(0, y, 26, 7, 0, 0, 7); g.stroke(); g.restore();
      g.strokeStyle = '#fffbe0'; g.lineWidth = 2; g.beginPath(); g.ellipse(0, y - .6, 26, 7, 0, Math.PI * 1.05, Math.PI * 1.95); g.stroke();
      const an = t * 2.4, sx = Math.cos(an) * 26, sy = y + Math.sin(an) * 7; g.fillStyle = '#ffffff'; g.beginPath(); for (let k = 0; k < 8; k++) { const q = k / 8 * 6.283, r = k % 2 ? 1 : 4; g.lineTo(sx + Math.cos(q) * r, sy + Math.sin(q) * r); } g.fill();
    },
    party(g, a, b) { // a striped paper cone, a fat pom-pom, the elastic under his chin, a little confetti
      const c = hx(a, '#ff4fd8'), c2 = hx(b, '#39c6e8');
      const cone = () => { g.beginPath(); g.moveTo(-18, -12); g.lineTo(4, -62); g.lineTo(20, -12); g.quadraticCurveTo(0, -6, -18, -12); g.closePath(); };
      cone(); g.fillStyle = c; g.fill(); g.save(); cone(); g.clip(); g.strokeStyle = c2; g.lineWidth = 6; for (let i = -3; i < 8; i++) { g.beginPath(); g.moveTo(-30, -4 - i * 10); g.lineTo(30, -22 - i * 10); g.stroke(); }
      g.fillStyle = '#f2e21c'; for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(-10 + (i * 17) % 26, -18 - (i * 23) % 38, 1.3, 0, 7); g.fill(); }
      g.fillStyle = 'rgba(0,0,0,.18)'; g.beginPath(); g.moveTo(8, -50); g.lineTo(20, -12); g.lineTo(10, -10); g.closePath(); g.fill(); g.restore(); cone(); ink(g);
      g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 1; g.beginPath(); g.moveTo(-18, -12); g.quadraticCurveTo(0, -6, 20, -12); g.stroke();
      for (let i = 0; i < 12; i++) { const q = i / 12 * 6.283; g.beginPath(); g.ellipse(4 + Math.cos(q) * 4, -64 + Math.sin(q) * 4, 3.4, 1.6, q, 0, 7); g.fillStyle = i % 2 ? '#fff3c0' : '#f2c14e'; g.fill(); }
      g.strokeStyle = 'rgba(240,240,240,.7)'; g.lineWidth = .7; g.beginPath(); g.moveTo(-17, -11); g.quadraticCurveTo(-30, 20, 0, 34); g.stroke();
    },
    wizard(g, a, b) { // a tall floppy cone bent over at the tip, stars and moons, a wide brim with a buckled band
      const c = hx(a, '#3a2a8a'), c2 = hx(b, '#f2c14e');
      g.beginPath(); g.ellipse(0, -10, 42, 10, 0, 0, 7); g.fillStyle = lg(g, 0, -20, 0, 0, [[0, sh(c, .1)], [1, sh(c, -.4)]]); g.fill(); ink(g);
      const cone = () => { g.beginPath(); g.moveTo(-22, -12); g.quadraticCurveTo(-14, -50, 0, -66); g.quadraticCurveTo(14, -76, 30, -64); g.quadraticCurveTo(18, -62, 12, -52); g.quadraticCurveTo(14, -30, 22, -12); g.quadraticCurveTo(0, -6, -22, -12); g.closePath(); };
      cone(); g.fillStyle = lg(g, -22, 0, 22, 0, [[0, sh(c, .25)], [.5, c], [1, sh(c, -.35)]]); g.fill(); ink(g);
      g.save(); cone(); g.clip(); g.fillStyle = c2;
      const star = (x, y, r) => { g.beginPath(); for (let k = 0; k < 10; k++) { const q = k / 10 * 6.283 - 1.57, rr = k % 2 ? r * .42 : r; g.lineTo(x + Math.cos(q) * rr, y + Math.sin(q) * rr); } g.fill(); };
      star(-6, -32, 4); star(8, -44, 3); star(2, -20, 2.4); star(20, -64, 2.6);
      g.beginPath(); g.arc(-8, -48, 3.4, 0, 7); g.fill(); g.fillStyle = c; g.beginPath(); g.arc(-6.6, -49, 3, 0, 7); g.fill(); g.restore();
      g.beginPath(); g.moveTo(-22, -16); g.quadraticCurveTo(0, -10, 22, -16); g.lineTo(22, -11); g.quadraticCurveTo(0, -5, -22, -11); g.closePath(); g.fillStyle = sh(c, -.5); g.fill(); ink(g, 1);
      g.beginPath(); g.roundRect(-4, -16, 8, 7, 1); g.strokeStyle = c2; g.lineWidth = 1.6; g.stroke();
    },
    chef(g) { // a tall pleated toque: a puffed top of soft lobes over a crisp pleated band
      const lobes = [[-14, -44, 13], [0, -50, 15], [14, -44, 13], [-7, -36, 12], [8, -36, 12]];
      g.strokeStyle = K; g.lineWidth = 3; lobes.forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); });
      lobes.forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = lg(g, x - r, y - r, x + r, y + r, [[0, '#ffffff'], [1, '#d9dde2']]); g.fill(); });
      g.strokeStyle = 'rgba(150,160,175,.5)'; g.lineWidth = .8; [[-6, -46], [7, -47], [0, -38]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 5, .6, 2.4); g.stroke(); });
      const band = () => { g.beginPath(); g.moveTo(-22, -30); g.lineTo(22, -30); g.lineTo(24, -8); g.quadraticCurveTo(0, -4, -24, -8); g.closePath(); };
      band(); g.fillStyle = lg(g, -24, 0, 24, 0, [[0, '#ffffff'], [.6, '#f1f3f6'], [1, '#c9ced6']]); g.fill(); ink(g);
      g.strokeStyle = 'rgba(150,160,175,.6)'; g.lineWidth = .7; for (let x = -18; x <= 18; x += 4.5) { g.beginPath(); g.moveTo(x, -29); g.lineTo(x * 1.06, -8); g.stroke(); }
    },
    sailor(g, a, b) { // a white cap, a navy band, an anchor badge, two ribbon tails off the back
      const c = hx(b, '#1d2a5a');
      g.strokeStyle = c; g.lineWidth = 3; g.beginPath(); g.moveTo(22, -12); g.quadraticCurveTo(32, 0, 28, 16); g.moveTo(24, -12); g.quadraticCurveTo(38, -2, 36, 12); g.stroke();
      g.beginPath(); g.moveTo(-26, -14); g.quadraticCurveTo(-30, -36, 0, -38); g.quadraticCurveTo(30, -36, 26, -14); g.closePath(); g.fillStyle = lg(g, 0, -38, 0, -14, [[0, '#ffffff'], [1, '#d9dde2']]); g.fill(); ink(g);
      g.beginPath(); g.moveTo(-27, -16); g.quadraticCurveTo(0, -22, 27, -16); g.lineTo(27, -8); g.quadraticCurveTo(0, -14, -27, -8); g.closePath(); g.fillStyle = c; g.fill(); ink(g, 1.1);
      g.strokeStyle = '#f2c14e'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(0, -30); g.lineTo(0, -23); g.moveTo(-3, -28); g.lineTo(3, -28); g.moveTo(-3.5, -25); g.quadraticCurveTo(0, -21, 3.5, -25); g.stroke(); g.beginPath(); g.arc(0, -31, 1.2, 0, 7); g.stroke();
    },
    tophat(g, a, b) { // a tall silk hat with a satin band, a sheen, a little feather tucked in
      const c = hx(a, '#1a1a20'), c2 = hx(b, '#c42326');
      g.beginPath(); g.ellipse(0, -10, 36, 8, 0, 0, 7); g.fillStyle = sh(c, .1); g.fill(); ink(g);
      const crown = () => { g.beginPath(); g.moveTo(-20, -12); g.lineTo(-23, -62); g.quadraticCurveTo(0, -68, 23, -62); g.lineTo(20, -12); g.quadraticCurveTo(0, -8, -20, -12); g.closePath(); };
      crown(); g.fillStyle = lg(g, -22, 0, 22, 0, [[0, sh(c, .2)], [.25, sh(c, .45)], [.4, c], [1, sh(c, -.4)]]); g.fill(); ink(g);
      g.beginPath(); g.ellipse(0, -63, 23, 4.5, 0, 0, 7); g.fillStyle = sh(c, .25); g.fill(); ink(g, 1.1);
      g.beginPath(); g.moveTo(-20.6, -22); g.quadraticCurveTo(0, -18, 20.6, -22); g.lineTo(21, -13); g.quadraticCurveTo(0, -9, -21, -13); g.closePath(); g.fillStyle = c2; g.fill(); ink(g, 1);
      g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(-20, -21, 40, 1.4);
      g.strokeStyle = '#f2ecd6'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(14, -16); g.quadraticCurveTo(24, -36, 18, -50); g.stroke(); g.lineWidth = .6; for (let i = 0; i < 9; i++) { const y = -20 - i * 3.4, x = 15 + Math.sin(i * .5) * 4; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 5, y - 3); g.moveTo(x, y); g.lineTo(x - 4, y - 3); g.stroke(); }
    },
  };
  Object.assign(H, {
    sherpa(g, a) { // a fluffy sherpa-fleece hat: a soft dome over a thick rolled cuff, every bit of it little curly loops, a tiny woven tag
      const c = hx(a, '#f28a1a'), r = ((s) => () => ((s = (s * 16807 + 3) % 2147483647) / 2147483647))(11);
      const dome = () => { g.beginPath(); g.moveTo(-28, -22); g.quadraticCurveTo(-30, -54, 0, -56); g.quadraticCurveTo(30, -54, 28, -22); g.closePath(); };
      const cuff = () => { g.beginPath(); g.moveTo(-36, -26); g.quadraticCurveTo(0, -36, 36, -26); g.quadraticCurveTo(39, -14, 36, -4); g.quadraticCurveTo(0, -12, -36, -4); g.quadraticCurveTo(-39, -14, -36, -26); g.closePath(); };
      const fluff = (path, n, y0, y1) => { g.save(); path(); g.clip(); for (let i = 0; i < n; i++) { const x = -38 + r() * 76, y = y0 + r() * (y1 - y0), rr = 1.6 + r() * 1.6; g.strokeStyle = r() < .5 ? sh(c, .3) : sh(c, -.25); g.lineWidth = 1; g.beginPath(); g.arc(x, y, rr, r() * 6, r() * 6 + 4.2); g.stroke(); } g.restore(); };
      const bumpy = (path) => { path(); g.strokeStyle = K; g.lineWidth = 3.2; g.setLineDash([2.2, 1.6]); g.stroke(); g.setLineDash([]); path(); g.strokeStyle = K; g.lineWidth = 1.2; g.stroke(); };
      bumpy(dome); dome(); g.fillStyle = lg(g, 0, -56, 0, -20, [[0, sh(c, .2)], [1, sh(c, -.15)]]); g.fill(); fluff(dome, 220, -58, -20);
      bumpy(cuff); cuff(); g.fillStyle = lg(g, 0, -34, 0, -4, [[0, sh(c, .15)], [.6, c], [1, sh(c, -.3)]]); g.fill(); fluff(cuff, 260, -36, -2);
      g.save(); g.translate(-30, -14); g.rotate(-.08); g.fillStyle = '#f2e21c'; g.fillRect(-2.2, -6, 4.4, 12); g.strokeStyle = K; g.lineWidth = .5; g.strokeRect(-2.2, -6, 4.4, 12); g.fillStyle = '#1a1016'; for (let i = 0; i < 4; i++) g.fillRect(-.6, -4.5 + i * 2.6, 1.2, 1.4); g.restore();
    },
    wordcap(g, a, b) { // a neon foam-front trucker: big puffy black letters, a rope across the bill, a mesh side, a round sticker on the brim, a little flag pin
      const c = hx(a, '#d8ff1c'), word = 'RETARD';
      g.beginPath(); g.moveTo(-34, -12); g.quadraticCurveTo(-36, -40, -20, -50); g.lineTo(30, -46); g.quadraticCurveTo(38, -30, 34, -12); g.closePath(); g.fillStyle = sh(c, -.12); g.fill(); ink(g);
      g.save(); g.clip(); g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = .6; for (let x = 14; x < 38; x += 2.4) { g.beginPath(); g.moveTo(x, -50); g.lineTo(x - 4, -10); g.stroke(); } for (let y = -48; y < -10; y += 2.4) { g.beginPath(); g.moveTo(14, y); g.lineTo(38, y + 1); g.stroke(); } g.restore();
      const front = () => { g.beginPath(); g.moveTo(-32, -12); g.lineTo(-31, -44); g.quadraticCurveTo(-8, -62, 18, -48); g.lineTo(20, -12); g.closePath(); };
      front(); g.fillStyle = lg(g, -32, 0, 20, 0, [[0, sh(c, -.1)], [.4, sh(c, .25)], [1, sh(c, -.05)]]); g.fill(); ink(g);
      g.save(); front(); g.clip(); g.font = '900 15px Impact, "Arial Black", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.save(); g.translate(-6, -30); g.scale(.82, 1.25);
        g.fillStyle = 'rgba(0,0,0,.35)'; g.fillText(word, .8, 1.2); g.fillStyle = '#141216'; g.fillText(word, 0, 0); g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = .4; g.strokeText(word, -.3, -.3); g.restore(); g.restore();
      g.strokeStyle = sh(c, -.25); g.lineWidth = 1.6; g.beginPath(); g.moveTo(-31, -14); g.quadraticCurveTo(-6, -18, 22, -13); g.stroke(); g.strokeStyle = sh(c, .3); g.lineWidth = .6; g.setLineDash([1.2, 1]); g.stroke(); g.setLineDash([]);
      const bill = () => { g.beginPath(); g.moveTo(-32, -13); g.quadraticCurveTo(-6, -18, 22, -13); g.quadraticCurveTo(28, -4, 16, 4); g.quadraticCurveTo(-16, 8, -40, 0); g.quadraticCurveTo(-44, -8, -32, -13); g.closePath(); };
      bill(); g.fillStyle = lg(g, 0, -16, 0, 6, [[0, sh(c, .2)], [1, sh(c, -.25)]]); g.fill(); ink(g);
      for (const k of [.3, .55, .8]) stitch(g, () => { g.beginPath(); g.moveTo(-36 * k - 2, -9 + 10 * k); g.quadraticCurveTo(-8, -10 + 14 * k, 18 * k, -10 + 9 * k); }, 'rgba(0,0,0,.25)');
      g.beginPath(); g.arc(10, -1, 4.2, 0, 7); g.fillStyle = lg(g, 6, -5, 14, 3, [[0, '#9ad9ff'], [.4, '#ffffff'], [.7, '#c4a6ff'], [1, '#6ad0e0']]); g.fill(); g.strokeStyle = '#1d2a5a'; g.lineWidth = .8; g.stroke(); g.fillStyle = '#1d2a5a'; g.beginPath(); g.arc(10, -1, 1.2, 0, 7); g.fill();
      g.fillStyle = '#b81d2b'; g.fillRect(25, -34, 7, 5); g.fillStyle = '#ffffff'; g.fillRect(25, -32.6, 7, .9); g.fillStyle = '#1d2a5a'; g.fillRect(25, -34, 3, 2.4); g.strokeStyle = '#c9a14f'; g.lineWidth = .6; g.strokeRect(25, -34, 7, 5);
    },
    huntercap(g, a) { // blaze-orange cap with a leafy camo bill and an outlined, embroidered word with speed lines
      const c = hx(a, '#ff6a14');
      const crown = () => { g.beginPath(); g.moveTo(-32, -12); g.quadraticCurveTo(-34, -48, 0, -50); g.quadraticCurveTo(34, -48, 32, -12); g.closePath(); };
      crown(); g.fillStyle = lg(g, -32, 0, 32, 0, [[0, sh(c, -.15)], [.45, sh(c, .15)], [1, sh(c, -.2)]]); g.fill(); ink(g);
      g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = .8; g.beginPath(); g.moveTo(0, -50); g.lineTo(0, -14); g.stroke(); g.fillStyle = sh(c, -.4); g.beginPath(); g.arc(0, -50, 2.4, 0, 7); g.fill(); ink(g, .6);
      for (const x of [-16, 16]) { g.beginPath(); g.arc(x, -40, 1, 0, 7); g.fillStyle = sh(c, -.4); g.fill(); }
      g.save(); g.translate(-2, -29); g.rotate(-.12); g.font = 'italic 900 13px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
        g.lineWidth = 3.4; g.strokeStyle = '#3a2416'; g.strokeText('LOCIN', 0, 0); g.lineWidth = 1.6; g.strokeStyle = '#e9e1cf'; g.strokeText('LOCIN', 0, 0); g.fillStyle = '#6b5a44'; g.fillText('LOCIN', 0, 0);
        g.font = 'italic 800 5px Georgia, serif'; g.fillStyle = '#3a2416'; g.fillText('LIGHT', 14, 9); g.strokeStyle = '#3a2416'; g.lineWidth = .8; for (const k of [0, 1.6, 3.2]) { g.beginPath(); g.moveTo(-22, 8 + k); g.lineTo(4, 6 + k); g.stroke(); } g.restore();
      const bill = () => { g.beginPath(); g.moveTo(-32, -13); g.quadraticCurveTo(0, -20, 32, -13); g.quadraticCurveTo(40, -4, 24, 4); g.quadraticCurveTo(0, 8, -24, 4); g.quadraticCurveTo(-40, -4, -32, -13); g.closePath(); };
      bill(); g.fillStyle = '#8a7a58'; g.fill(); g.save(); bill(); g.clip();
        const leaf = (x, y, an, s, col) => { g.save(); g.translate(x, y); g.rotate(an); g.fillStyle = col; g.beginPath(); g.ellipse(0, 0, s, s * .35, 0, 0, 7); g.fill(); g.restore(); };
        for (let i = 0; i < 60; i++) leaf(-40 + (i * 37) % 80, -18 + (i * 23) % 26, i * 1.3, 3 + (i % 4), ['#5a4a30', '#3a3a22', '#6b7a44', '#a8946a', '#2f3a22'][i % 5]);
        g.strokeStyle = '#3a2a1a'; g.lineWidth = 1; for (const x of [-20, 6, 22]) { g.beginPath(); g.moveTo(x, -16); g.quadraticCurveTo(x + 4, -6, x - 2, 6); g.stroke(); }
        g.fillStyle = 'rgba(255,255,255,.15)'; g.fillRect(-40, -18, 80, 4); g.restore(); bill(); ink(g);
      for (const k of [.4, .7]) stitch(g, () => { g.beginPath(); g.moveTo(-34 * k, -12 + 10 * k); g.quadraticCurveTo(0, -14 + 14 * k, 34 * k, -12 + 10 * k); }, 'rgba(40,30,20,.6)');
    },
    devilknit(g, a) { // chunky red knit with two little pointy ears on top, earflaps, braided ties and fat pompoms
      const c = hx(a, '#d22a2a');
      const pom = (x, y) => { for (let i = 0; i < 18; i++) { const q = i / 18 * 6.283; g.strokeStyle = i % 2 ? sh(c, .2) : sh(c, -.25); g.lineWidth = 1.4; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(q) * 6.5, y + Math.sin(q) * 6.5); g.stroke(); } g.beginPath(); g.arc(x, y, 4, 0, 7); g.fillStyle = c; g.fill(); };
      for (const s of [-1, 1]) { g.strokeStyle = sh(c, -.25); g.lineWidth = 2.6; g.beginPath(); g.moveTo(s * 30, 8); g.quadraticCurveTo(s * 34, 30, s * 30, 50); g.stroke(); g.strokeStyle = sh(c, .2); g.lineWidth = 1; g.setLineDash([2, 2]); g.stroke(); g.setLineDash([]); pom(s * 30, 54); }
      const hat = () => { g.beginPath(); g.moveTo(-34, 10); g.lineTo(-36, -18); g.quadraticCurveTo(-38, -40, -24, -46); g.lineTo(-30, -66); g.lineTo(-12, -52); g.quadraticCurveTo(0, -55, 12, -52); g.lineTo(30, -66); g.lineTo(24, -46); g.quadraticCurveTo(38, -40, 36, -18); g.lineTo(34, 10); g.quadraticCurveTo(28, 14, 24, 8); g.lineTo(26, -10); g.quadraticCurveTo(0, -18, -26, -10); g.lineTo(-24, 8); g.quadraticCurveTo(-28, 14, -34, 10); g.closePath(); };
      hat(); g.fillStyle = lg(g, -36, 0, 36, 0, [[0, sh(c, -.2)], [.45, sh(c, .12)], [1, sh(c, -.25)]]); g.fill();
      g.save(); hat(); g.clip(); for (let y = -66; y < 14; y += 4) for (let x = -38 + ((y / 4) % 2) * 2; x < 38; x += 4) { g.fillStyle = sh(c, -.3); g.beginPath(); g.ellipse(x, y + 1.4, 1.5, 1, 0, 0, 7); g.fill(); g.fillStyle = sh(c, .25); g.beginPath(); g.ellipse(x - .4, y, 1.3, .9, 0, 0, 7); g.fill(); } g.restore();
      hat(); ink(g); g.strokeStyle = sh(c, -.35); g.lineWidth = 2.6; g.beginPath(); g.moveTo(-26, -10); g.quadraticCurveTo(0, -18, 26, -10); g.stroke();
    },
    dreadhelm(g, a) { // a stitched black-leather helmet with big round mirrored goggles and thick leather dreads falling off the back
      const c = '#2a2628';
      g.lineCap = 'round';
      for (let i = 0; i < 11; i++) { const x0 = -26 + i * 5.4, y0 = -46 + Math.abs(i - 5) * 3; g.strokeStyle = K; g.lineWidth = 5.4; g.beginPath(); g.moveTo(x0, y0); const sd = i < 5.5 ? -1 : 1, fx = sd * (36 + Math.abs(i - 5) * 3); g.bezierCurveTo(x0 + sd * 10, y0 - 14, fx + sd * 6, y0 + 10, fx - sd * 2 + Math.sin(i) * 3, y0 + 96 - Math.abs(i - 5) * 4); g.stroke();
        g.strokeStyle = i % 2 ? '#3a3638' : '#4a4446'; g.lineWidth = 3.4; g.stroke(); g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = 1; g.stroke(); }
      const helm = () => { g.beginPath(); g.moveTo(-36, 16); g.quadraticCurveTo(-42, -34, -10, -50); g.quadraticCurveTo(20, -58, 36, -30); g.quadraticCurveTo(42, -8, 36, 16); g.quadraticCurveTo(28, 6, 26, -2); g.lineTo(-26, -2); g.quadraticCurveTo(-28, 8, -36, 16); g.closePath(); };
      helm(); g.fillStyle = lg(g, -36, -50, 36, 16, [[0, '#5a5456'], [.5, c], [1, '#141214']]); g.fill(); ink(g);
      g.save(); helm(); g.clip(); g.strokeStyle = 'rgba(0,0,0,.5)'; g.lineWidth = .9; for (const p of [[[-30, 0], [-8, -48]], [[-6, -50], [30, -8]], [[-34, -20], [34, -20]]]) { g.beginPath(); g.moveTo(...p[0]); g.quadraticCurveTo(0, -36, ...p[1]); g.stroke(); }
        g.strokeStyle = '#c9b48a'; g.lineWidth = .7; for (const [x0, y0, x1, y1] of [[-30, 0, -8, -48], [-6, -50, 30, -8], [-34, -20, 34, -20]]) for (let u = 0; u <= 1; u += .07) { const x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u - Math.sin(u * Math.PI) * 10; g.beginPath(); g.moveTo(x - 1.4, y - 1.4); g.lineTo(x + 1.4, y + 1.4); g.moveTo(x + 1.4, y - 1.4); g.lineTo(x - 1.4, y + 1.4); g.stroke(); }
        for (const [x, y] of [[-24, -30], [20, -38], [-4, -44], [28, -14]]) { g.beginPath(); g.arc(x, y, 2.2, 0, 7); g.fillStyle = '#141214'; g.fill(); g.fillStyle = 'rgba(255,255,255,.3)'; g.beginPath(); g.arc(x - .6, y - .6, .8, 0, 7); g.fill(); }
        g.fillStyle = 'rgba(255,255,255,.12)'; g.beginPath(); g.ellipse(-14, -38, 14, 5, -.5, 0, 7); g.fill(); g.restore();
      for (const s of [-1, 1]) { const x = s * 16, y = -2; g.beginPath(); g.arc(x, y, 13, 0, 7); g.fillStyle = '#1a1618'; g.fill(); ink(g, 1.4);
        g.beginPath(); g.arc(x, y, 10, 0, 7); const m = g.createLinearGradient(x - 10, y - 10, x + 10, y + 10); m.addColorStop(0, '#ffe36a'); m.addColorStop(.45, '#ff7a1a'); m.addColorStop(.75, '#e0302a'); m.addColorStop(1, '#7a1020'); g.fillStyle = m; g.fill();
        g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.ellipse(x - 4, y - 4, 3.6, 1.6, -.7, 0, 7); g.fill(); g.strokeStyle = '#c9b48a'; g.lineWidth = .6; g.setLineDash([1.2, 1.4]); g.beginPath(); g.arc(x, y, 11.8, 0, 7); g.stroke(); g.setLineDash([]); }
    },
    coif(g, a, b, t = 0) { // a chainmail coif: steel rings over the whole head and ears, a face opening, the mail draping down over his shoulders
      const shape = () => { g.beginPath(); g.moveTo(-58, 74); g.quadraticCurveTo(-52, 40, -44, 20); g.quadraticCurveTo(-48, -44, 0, -50); g.quadraticCurveTo(48, -44, 44, 20); g.quadraticCurveTo(52, 40, 58, 74); g.quadraticCurveTo(0, 84, -58, 74); g.closePath();
        g.moveTo(0, -30); g.bezierCurveTo(-30, -30, -32, 10, -26, 28); g.quadraticCurveTo(-14, 46, 0, 46); g.quadraticCurveTo(14, 46, 26, 28); g.bezierCurveTo(32, 10, 30, -30, 0, -30); g.closePath(); };
      g.save(); shape(); g.fillStyle = '#2a2c32'; g.fill('evenodd'); g.clip('evenodd');
      // the rings: rows of little overlapping links, each with a bright top edge, lit from the upper left, shadowed at the sides
      for (let row = 0; row < 46; row++) { const y = -52 + row * 2.9;
        for (let i = 0; i < 46; i++) { const x = -60 + i * 2.7 + (row % 2) * 1.35, d = Math.hypot(x / 50, (y - 10) / 70), lit = Math.max(0, 1 - d) * .8 + .2 + ((-x - y) / 140);
          const v = Math.max(40, Math.min(240, 90 + lit * 140)); g.strokeStyle = `rgb(${v - 10},${v - 6},${v})`; g.lineWidth = .8; g.beginPath(); g.ellipse(x, y, 1.5, 1.25, 0, Math.PI * .95, Math.PI * 2.05); g.stroke();
          g.strokeStyle = `rgba(20,20,26,.7)`; g.lineWidth = .5; g.beginPath(); g.ellipse(x, y + .3, 1.5, 1.25, 0, .1, Math.PI - .1); g.stroke();
          if ((row * 7 + i * 3) % 23 === 0) { g.fillStyle = 'rgba(255,255,255,.85)'; g.fillRect(x - 1, y - 1.4, 1, .7); } } }
      // a sweeping sheen that slides over the mail
      const sx = -60 + ((t * 18) % 160); const sh2 = g.createLinearGradient(sx - 20, -50, sx + 20, 70); sh2.addColorStop(0, 'rgba(255,255,255,0)'); sh2.addColorStop(.5, 'rgba(255,255,255,.18)'); sh2.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = sh2; g.fillRect(-60, -52, 120, 136);
      g.restore(); shape(); g.strokeStyle = K; g.lineWidth = 1.6; g.stroke();
      // a leather lace round the face opening
      g.beginPath(); g.moveTo(0, -30); g.bezierCurveTo(-30, -30, -32, 10, -26, 28); g.quadraticCurveTo(-14, 46, 0, 46); g.quadraticCurveTo(14, 46, 26, 28); g.bezierCurveTo(32, 10, 30, -30, 0, -30); g.strokeStyle = '#4a3424'; g.lineWidth = 2.6; g.stroke(); g.strokeStyle = 'rgba(255,220,180,.3)'; g.lineWidth = .7; g.setLineDash([1.6, 1.6]); g.stroke(); g.setLineDash([]);
    },
  });
  Object.assign(HEADWEAR, { sherpa: 'Sherpa hat', wordcap: 'Neon word trucker', huntercap: 'Blaze hunter cap', devilknit: 'Devil knit', dreadhelm: 'Dread goggle helm', coif: 'Chainmail coif' });
  // the over-the-top shades: two round mirror lenses in a riveted metal frame, and two arched bands rising up over his forehead
  if (typeof EYEWEAR !== 'undefined' && typeof drawEyewear === 'function') {
    EYEWEAR.overtop = 'Over-the-top shades';
    const _eye = drawEyewear;
    drawEyewear = window.drawEyewear = function (ctx, kind, v, t) {
      if (kind !== 'overtop') return _eye.apply(this, arguments);
      const av = Math.abs(v || 0), c = 4.6 * (v || 0), sp = 6.6 - 1.3 * av, y = -.2, metal = (x0, y0, x1, y1) => lg(ctx, x0, y0, x1, y1, [[0, '#f4f6f9'], [.35, '#b8bec8'], [.7, '#d9dde2'], [1, '#7d838d']]);
      ctx.save(); ctx.lineJoin = 'round';
      for (const s of [-1, 1]) { const x = c + s * sp;
        ctx.beginPath(); ctx.moveTo(x + s * 2.6, y - 2.2); ctx.bezierCurveTo(x + s * 4.6, y - 9, x + s * 2.4, y - 15, x - s * 1.4 + c * .1, y - 17.5); ctx.lineTo(x - s * 3.4 + c * .1, y - 16.6); ctx.bezierCurveTo(x - s * .2, y - 13.5, x + s * 1.6, y - 8, x - s * .4, y - 3.2); ctx.closePath();
        ctx.fillStyle = metal(x - 3, y - 18, x + 3, y); ctx.fill(); ctx.strokeStyle = K; ctx.lineWidth = .55; ctx.stroke();
        ctx.fillStyle = '#5a606a'; for (const k of [.25, .5, .75]) { ctx.beginPath(); ctx.arc(x + s * (2.4 - k * 3.2) , y - 3 - k * 12.5, .35, 0, 7); ctx.fill(); }
        ctx.beginPath(); ctx.arc(x, y, 3.9, 0, 7); ctx.fillStyle = metal(x - 4, y - 4, x + 4, y + 4); ctx.fill(); ctx.strokeStyle = K; ctx.lineWidth = .6; ctx.stroke();
        ctx.beginPath(); ctx.arc(x, y, 3, 0, 7); const lens = ctx.createLinearGradient(x - 3, y - 3, x + 3, y + 3); lens.addColorStop(0, '#ffd36a'); lens.addColorStop(.4, '#ff5a2a'); lens.addColorStop(.75, '#d8207a'); lens.addColorStop(1, '#6a1030'); ctx.fillStyle = lens; ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.beginPath(); ctx.ellipse(x - 1.1, y - 1.1, 1, .45, -.7, 0, 7); ctx.fill();
        ctx.fillStyle = '#5a606a'; for (let k = 0; k < 8; k++) { const q = k / 8 * 6.283; ctx.beginPath(); ctx.arc(x + Math.cos(q) * 3.45, y + Math.sin(q) * 3.45, .22, 0, 7); ctx.fill(); } }
      ctx.beginPath(); ctx.moveTo(c - sp + 3.4, y - 1); ctx.quadraticCurveTo(c, y - 2.6, c + sp - 3.4, y - 1); ctx.lineTo(c + sp - 3.4, y + .6); ctx.quadraticCurveTo(c, y - .6, c - sp + 3.4, y + .6); ctx.closePath(); ctx.fillStyle = metal(c - 3, y - 2, c + 3, y + 1); ctx.fill(); ctx.strokeStyle = K; ctx.lineWidth = .5; ctx.stroke();
      ctx.restore();
    };
  }
  const S = { visor: [.4, -2], beret: [.4, -3], crown: [.38, -4], halo: [.4, 0], party: [.38, -3], wizard: [.38, -3], chef: [.38, -3], sailor: [.4, -3], tophat: [.38, -3], sherpa: [.4, -2], wordcap: [.4, -2], huntercap: [.4, -2], devilknit: [.4, 0], dreadhelm: [.4, 0], coif: [.4, 0] };
  const _hat = drawHeadwear;
  drawHeadwear = window.drawHeadwear = function (ctx, kind, v, t, color, color2) {
    const f = H[kind]; if (!f) return _hat.apply(this, arguments);
    const [s, y] = S[kind]; ctx.save(); ctx.translate(1.4 * (v || 0), y); ctx.scale(s * (1 - .12 * Math.abs(v || 0)) * (v > 0 && kind === 'beret' ? -1 : 1), s); f(ctx, color, color2, t || 0); ctx.restore();
  };
  window.HATS2 = H;
})();
