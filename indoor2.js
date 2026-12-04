// More things for the house: a smoke shop (bongs, an electric rig, a rolling tray) and some fantastic lights
// (a big arched floor lamp, a neon butterfly that flies round the room, a desk cube light, a tesla coil and a
// plasma globe). Loaded after interior.js and dreamy.js. Same item contract as the rest: draw(g, R, b, o).
// Smoke things record where Locin sits to use them (o.uses); the overlay puts him there when he lights up.

function i2Use(o, x, y, s, k) { if (o.uses) o.uses.push({ x, y, s, k }); }
// glass: a translucent fill with a bright edge and a long highlight
function i2Glass(g, path, tint, s) {
  path(); g.fillStyle = tint; g.fill();
  g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = .9 * s; g.stroke();
  g.strokeStyle = 'rgba(20,30,40,.35)'; g.lineWidth = .5 * s; g.stroke();
}
function i2Hi(g, x0, y0, x1, y1, s, a = .55) { g.strokeStyle = `rgba(255,255,255,${a})`; g.lineWidth = 1.3 * s; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); }
function i2Nug(g, x, y, r, seed = 0) {
  for (let i = 0; i < 6; i++) { const a = i * 1.1 + seed, rr = r * (.55 + ((i * 37 + seed * 13) % 10) / 22); g.fillStyle = i % 2 ? '#5f8f3a' : '#7aa84a'; g.beginPath(); g.arc(x + Math.cos(a) * r * .45, y + Math.sin(a) * r * .3, rr, 0, 7); g.fill(); }
  g.fillStyle = 'rgba(255,160,60,.8)'; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(x + Math.cos(i * 2.3 + seed) * r * .6, y + Math.sin(i * 1.7) * r * .4, r * .12, 0, 7); g.fill(); }
  g.fillStyle = 'rgba(255,255,255,.5)'; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(x + Math.cos(i * 1.9) * r * .5, y + Math.sin(i * 2.9) * r * .35, r * .06, 0, 7); g.fill(); }
}
// a curl of smoke drifting up from a point (a bowl, the tip of a joint)
function i2Wisp(g, x, y, s, t, a = .35) {
  g.save(); g.lineCap = 'round';
  for (let k = 0; k < 3; k++) { const ph = (t * .4 + k / 3) % 1; g.strokeStyle = `rgba(235,235,245,${a * (1 - ph)})`; g.lineWidth = (2 + ph * 5) * s; g.beginPath();
    for (let i = 0; i <= 8; i++) { const u = i / 8, yy = y - (ph * 30 + u * 14) * s, xx = x + Math.sin(u * 4 + t * 1.5 + k) * (3 + ph * 6) * s; i ? g.lineTo(xx, yy) : g.moveTo(xx, yy); } g.stroke(); }
  g.restore();
}
const I2_GLASS = [['rgba(170,230,210,.28)', '#7fe0c0'], ['rgba(190,160,255,.3)', '#b08cff'], ['rgba(255,170,210,.28)', '#ff8ac0'], ['rgba(180,210,255,.25)', '#9ec8ff']];

Object.assign(ITEMS, {
  // ---- smoke shop
  bong: { name: 'Beaker bong', type: 'floor', w: 22, h: 58, d: 0.1, cat: 'Smoke', variants: 4, smoke: true, draw(g, R, b, o) {
    const { p, s } = dStand(R, b, o), t = o.t || 0, x = p[0], y = p[1], [tint, edge] = I2_GLASS[(o.it.variant || 0) % 4];
    floorShadow(g, x, y, 11 * s, 2.6 * s, .3);
    const body = () => { g.beginPath(); g.moveTo(x - 10 * s, y); g.lineTo(x - 3.4 * s, y - 20 * s); g.lineTo(x - 3 * s, y - 54 * s); g.lineTo(x + 3 * s, y - 54 * s); g.lineTo(x + 3.4 * s, y - 20 * s); g.lineTo(x + 10 * s, y); g.closePath(); };
    // water, bubbling a little
    g.save(); body(); g.clip(); g.fillStyle = 'rgba(120,200,190,.45)'; g.fillRect(x - 12 * s, y - 9 * s, 24 * s, 9 * s);
    for (let i = 0; i < 5; i++) { const ph = (t * 1.4 + i * .23) % 1; g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = .5; g.beginPath(); g.arc(x - 4 * s + i * 2 * s, y - 2 * s - ph * 7 * s, .9 * s, 0, 7); g.stroke(); } g.restore();
    i2Glass(g, body, tint, s);
    g.strokeStyle = edge; g.lineWidth = 1.6 * s; g.beginPath(); g.moveTo(x - 3.2 * s, y - 52 * s); g.lineTo(x + 3.2 * s, y - 52 * s); g.stroke();   // a coloured lip
    g.strokeStyle = edge; g.lineWidth = .8 * s; g.beginPath(); g.moveTo(x - 3.2 * s, y - 34 * s); g.lineTo(x - 1.4 * s, y - 33 * s); g.moveTo(x + 3.2 * s, y - 34 * s); g.lineTo(x + 1.4 * s, y - 33 * s); g.stroke();   // ice pinch
    i2Hi(g, x - 6.6 * s, y - 3 * s, x - 2.4 * s, y - 18 * s, s); i2Hi(g, x - 1.8 * s, y - 24 * s, x - 1.8 * s, y - 50 * s, s, .4);
    // downstem and bowl, out to the side
    g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 1.4 * s; g.beginPath(); g.moveTo(x - 2 * s, y - 6 * s); g.lineTo(x + 8 * s, y - 18 * s); g.stroke();
    i2Glass(g, () => { g.beginPath(); g.moveTo(x + 6 * s, y - 20 * s); g.lineTo(x + 13 * s, y - 20 * s); g.lineTo(x + 11 * s, y - 15 * s); g.lineTo(x + 8 * s, y - 15 * s); g.closePath(); }, tint, s);
    i2Nug(g, x + 9.5 * s, y - 20.5 * s, 2.4 * s, 1);
    i2Use(o, x - 13 * s, y, s, 'bong');
    if (o.smoking) i2Wisp(g, x + 9.5 * s, y - 22 * s, s, t, .5);
  } },
  tubebong: { name: 'Tall tube', type: 'floor', noFlip: true, w: 16, h: 74, d: 0.1, cat: 'Smoke', variants: 3, smoke: true, draw(g, R, b, o) {
    const { p, s } = dStand(R, b, o), t = o.t || 0, x = p[0], y = p[1], v = (o.it.variant || 0) % 3;
    floorShadow(g, x, y, 9 * s, 2.2 * s, .3);
    // heavy base disc, straight tube, a disc perc, fumed colour that drifts as you look at it
    g.fillStyle = 'rgba(190,220,240,.35)'; g.beginPath(); g.ellipse(x, y - 1 * s, 9 * s, 2.4 * s, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = .8 * s; g.stroke();
    const tube = () => { g.beginPath(); g.roundRect(x - 5 * s, y - 72 * s, 10 * s, 71 * s, 2 * s); };
    const fume = g.createLinearGradient(0, y, 0, y - 72 * s), hues = [[290, 200], [30, 330], [160, 260]][v];
    fume.addColorStop(0, `hsla(${hues[0] + Math.sin(t * .3) * 20},80%,60%,.35)`); fume.addColorStop(1, `hsla(${hues[1] + Math.cos(t * .3) * 20},80%,62%,.35)`);
    g.save(); tube(); g.clip(); g.fillStyle = 'rgba(120,200,190,.45)'; g.fillRect(x - 6 * s, y - 14 * s, 12 * s, 14 * s); g.restore();
    i2Glass(g, tube, fume, s);
    g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = .8 * s; for (const yy of [-30, -31.5]) { g.beginPath(); g.ellipse(x, y + yy * s, 4.6 * s, 1.2 * s, 0, 0, 7); g.stroke(); }
    for (let i = 0; i < 6; i++) { g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.arc(x - 3 * s + i * 1.2 * s, y - 30.8 * s, .35 * s, 0, 7); g.fill(); }
    g.strokeStyle = '#ffd400'; g.lineWidth = 1.3 * s; g.beginPath(); g.moveTo(x - 5 * s, y - 60 * s); g.lineTo(x + 5 * s, y - 60 * s); g.stroke();
    g.fillStyle = '#ffd400'; g.font = `700 ${4 * s}px sans-serif`; g.textAlign = 'center'; g.save(); g.translate(x, y - 46 * s); g.rotate(-Math.PI / 2); g.fillText('LOCIN', 0, 1.4 * s); g.restore(); g.textAlign = 'left';
    i2Hi(g, x - 2.6 * s, y - 4 * s, x - 2.6 * s, y - 68 * s, s, .45);
    g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 1.2 * s; g.beginPath(); g.moveTo(x - 1 * s, y - 8 * s); g.lineTo(x + 8 * s, y - 20 * s); g.stroke();
    i2Glass(g, () => { g.beginPath(); g.moveTo(x + 6 * s, y - 22 * s); g.lineTo(x + 12 * s, y - 22 * s); g.lineTo(x + 10.5 * s, y - 17.5 * s); g.lineTo(x + 7.5 * s, y - 17.5 * s); g.closePath(); }, 'rgba(255,255,255,.25)', s);
    i2Nug(g, x + 9 * s, y - 22.4 * s, 2.2 * s, 3);
    i2Use(o, x - 12 * s, y, s, 'bong');
    if (o.smoking) i2Wisp(g, x + 9 * s, y - 24 * s, s, t, .5);
  } },
  shroombong: { name: 'Mushroom bong', type: 'floor', w: 26, h: 42, d: 0.1, cat: 'Smoke', variants: 3, smoke: true, draw(g, R, b, o) {
    const { p, s } = dStand(R, b, o), t = o.t || 0, x = p[0], y = p[1], cap = ['#e0302a', '#7a3cc4', '#2f8f6a'][(o.it.variant || 0) % 3];
    floorShadow(g, x, y, 12 * s, 2.8 * s, .3);
    // a glazed ceramic toadstool: chunky stem, a fat spotted cap, the mouthpiece poking out the top
    g.beginPath(); g.moveTo(x - 8 * s, y); g.quadraticCurveTo(x - 10 * s, y - 12 * s, x - 6 * s, y - 22 * s); g.lineTo(x + 6 * s, y - 22 * s); g.quadraticCurveTo(x + 10 * s, y - 12 * s, x + 8 * s, y); g.closePath();
    g.fillStyle = (() => { const gr = g.createLinearGradient(x - 9 * s, 0, x + 9 * s, 0); gr.addColorStop(0, '#d8cfc0'); gr.addColorStop(.4, '#fbf6ec'); gr.addColorStop(1, '#bfb4a2'); return gr; })(); g.fill(); g.strokeStyle = IL; g.lineWidth = .8; g.stroke();
    g.fillStyle = 'rgba(0,0,0,.08)'; g.beginPath(); g.ellipse(x, y - 21 * s, 6 * s, 1.6 * s, 0, 0, 7); g.fill();
    g.beginPath(); g.moveTo(x - 14 * s, y - 20 * s); g.quadraticCurveTo(x - 15 * s, y - 38 * s, x, y - 38 * s); g.quadraticCurveTo(x + 15 * s, y - 38 * s, x + 14 * s, y - 20 * s); g.quadraticCurveTo(x, y - 23 * s, x - 14 * s, y - 20 * s); g.closePath();
    const cg = g.createRadialGradient(x - 5 * s, y - 34 * s, 1, x, y - 28 * s, 16 * s); cg.addColorStop(0, '#fff'); cg.addColorStop(.18, cap); cg.addColorStop(1, 'rgba(0,0,0,.6)'); g.fillStyle = cap; g.fill(); g.fillStyle = cg; g.globalAlpha = .5; g.fill(); g.globalAlpha = 1; g.strokeStyle = IL; g.stroke();
    [[-8, -28, 2.4], [0, -34, 2.8], [8, -28, 2.2], [-3, -24.5, 1.4], [5, -33, 1.4]].forEach(([dx, dy, r]) => { g.fillStyle = '#fff8ee'; g.beginPath(); g.ellipse(x + dx * s, y + dy * s, r * s, r * .7 * s, 0, 0, 7); g.fill(); });
    g.fillStyle = '#d8cfc0'; g.beginPath(); g.roundRect(x - 2 * s, y - 44 * s, 4 * s, 7 * s, 1.5 * s); g.fill(); g.strokeStyle = IL; g.stroke();
    // little bowl sticking out of the stem, with a nug
    g.fillStyle = '#fbf6ec'; g.beginPath(); g.moveTo(x + 7 * s, y - 12 * s); g.lineTo(x + 13 * s, y - 15 * s); g.lineTo(x + 14 * s, y - 12 * s); g.lineTo(x + 8 * s, y - 9 * s); g.closePath(); g.fill(); g.stroke();
    i2Nug(g, x + 13.5 * s, y - 15 * s, 2 * s, 5);
    i2Use(o, x - 15 * s, y, s, 'bong');
    if (o.smoking) i2Wisp(g, x + 13.5 * s, y - 17 * s, s, t, .5);
  } },
  erig: { name: 'Dab rig', type: 'floor', w: 18, h: 40, d: 0.1, cat: 'Smoke', variants: 3, smoke: true, draw(g, R, b, o) {
    const { p, s } = dStand(R, b, o), t = o.t || 0, x = p[0], y = p[1], v = (o.it.variant || 0) % 3, shell = ['#1b1b22', '#f2efe9', '#6b7f6a'][v];
    floorShadow(g, x, y, 10 * s, 2.4 * s, .3);
    // a smooth pebble of a base with a glowing ring, and a little glass bubbler with a carb cap on top
    const hue = (t * 40) % 360, ring = `hsl(${hue},90%,62%)`;
    g.beginPath(); g.moveTo(x - 9 * s, y - 1 * s); g.bezierCurveTo(x - 11 * s, y - 12 * s, x - 7 * s, y - 20 * s, x, y - 20 * s); g.bezierCurveTo(x + 7 * s, y - 20 * s, x + 11 * s, y - 12 * s, x + 9 * s, y - 1 * s); g.quadraticCurveTo(x, y + 1.5 * s, x - 9 * s, y - 1 * s); g.closePath();
    const sg = g.createLinearGradient(x - 10 * s, 0, x + 10 * s, 0); sg.addColorStop(0, shell); sg.addColorStop(.35, v === 1 ? '#ffffff' : '#4a4a58'); sg.addColorStop(1, shell); g.fillStyle = sg; g.fill(); g.strokeStyle = IL; g.lineWidth = .8; g.stroke();
    g.save(); g.shadowColor = ring; g.shadowBlur = 8 * s; g.strokeStyle = ring; g.lineWidth = 1.4 * s; g.beginPath(); g.ellipse(x, y - 4 * s, 7.6 * s, 1.6 * s, 0, 0, Math.PI); g.stroke(); g.restore();
    glow(g, x, y - 4 * s, 18 * s, `hsla(${hue},90%,62%,A)`, o.night ? .25 : .12);
    i2Glass(g, () => { g.beginPath(); g.moveTo(x - 4.5 * s, y - 20 * s); g.quadraticCurveTo(x - 6 * s, y - 28 * s, x - 2 * s, y - 31 * s); g.lineTo(x - 1.6 * s, y - 37 * s); g.lineTo(x + 1.6 * s, y - 37 * s); g.lineTo(x + 2 * s, y - 31 * s); g.quadraticCurveTo(x + 6 * s, y - 28 * s, x + 4.5 * s, y - 20 * s); g.closePath(); }, 'rgba(200,230,255,.3)', s);
    g.fillStyle = 'rgba(140,210,200,.45)'; g.beginPath(); g.ellipse(x, y - 23 * s, 3.8 * s, 2 * s, 0, 0, 7); g.fill();
    g.fillStyle = '#c9ced6'; g.beginPath(); g.roundRect(x - 2.4 * s, y - 40 * s, 4.8 * s, 3 * s, 1 * s); g.fill(); g.strokeStyle = IL; g.stroke();
    i2Hi(g, x - 3.6 * s, y - 22 * s, x - 1.2 * s, y - 30 * s, s, .5);
    o.lamps.push([x, y - 4 * s, 26 * s]);
    i2Use(o, x - 12 * s, y, s, 'rig');
    if (o.smoking) i2Wisp(g, x, y - 40 * s, s, t, .45);
  } },
  rolltray: { name: 'Rolling tray', type: 'floor', w: 40, h: 8, d: 0.22, cat: 'Smoke', variants: 3, smoke: true, draw(g, R, b, o) {
    const t = o.t || 0, v = (o.it.variant || 0) % 3, k = 1, zc = (b.z0 + b.z1) / 2, uc = (b.u0 + b.u1) / 2, du = (b.u1 - b.u0) / 2 * .95, dz = (b.z1 - b.z0) / 2 * .95;
    const c = [R.P(uc - du, 1, zc - dz), R.P(uc + du, 1, zc - dz), R.P(uc + du, 1, zc + dz), R.P(uc - du, 1, zc + dz)], s = R.S(zc) * k;
    // the tray: a metal sheet with a rolled lip and a loud print
    const poly = (pp) => { g.beginPath(); pp.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.closePath(); };
    g.save(); g.translate(0, 1.5 * s); poly(c); g.fillStyle = 'rgba(15,8,25,.3)'; g.filter = 'blur(2px)'; g.fill(); g.restore();
    poly(c); const pal = [['#ff2fd2', '#ffe600', '#00e5ff'], ['#2f6440', '#e9c46a', '#d6455d'], ['#1b1b22', '#ff6a00', '#f2efe9']][v];
    const tg = g.createLinearGradient(c[0][0], c[0][1], c[2][0], c[2][1]); tg.addColorStop(0, pal[0]); tg.addColorStop(.5, pal[1]); tg.addColorStop(1, pal[2]); g.fillStyle = tg; g.fill(); g.strokeStyle = '#d9dde3'; g.lineWidth = 2 * s; g.stroke(); g.strokeStyle = IL; g.lineWidth = .7; g.stroke();
    g.save(); poly(c); g.clip(); g.strokeStyle = 'rgba(255,255,255,.25)'; g.lineWidth = 1.4 * s; for (let i = -6; i < 8; i++) { const a = R.P(uc - du + i * du * .3, 1, zc - dz), bb = R.P(uc - du + (i + 3) * du * .3, 1, zc + dz); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(bb[0], bb[1]); g.stroke(); } g.restore();
    const at = (fu, fz) => R.P(uc + du * fu, 1, zc + dz * fz);
    // a pack of papers, a grinder, a pile of buds, a rolled joint, a lighter
    { const [px, py] = at(-.6, -.2); g.fillStyle = '#f6f1e4'; g.beginPath(); g.roundRect(px - 5 * s, py - 2.6 * s, 10 * s, 4 * s, .6 * s); g.fill(); g.strokeStyle = IL; g.lineWidth = .6; g.stroke(); g.fillStyle = '#c0392b'; g.fillRect(px - 5 * s, py - 2.6 * s, 10 * s, 1.4 * s); g.fillStyle = '#fff'; g.fillRect(px - 3 * s, py - 4 * s, 6 * s, 1.6 * s); }
    { const [px, py] = at(-.05, .1), gr = g.createLinearGradient(px - 5 * s, 0, px + 5 * s, 0); gr.addColorStop(0, '#7a8290'); gr.addColorStop(.4, '#eef1f5'); gr.addColorStop(1, '#5a6270'); g.fillStyle = gr; g.beginPath(); g.ellipse(px, py, 5 * s, 2 * s, 0, 0, 7); g.fill(); g.fillRect(px - 5 * s, py - 4 * s, 10 * s, 4 * s); g.beginPath(); g.ellipse(px, py - 4 * s, 5 * s, 2 * s, 0, 0, 7); g.fill(); g.strokeStyle = IL; g.lineWidth = .6; g.stroke();
      g.strokeStyle = 'rgba(0,0,0,.25)'; for (let i = 0; i < 7; i++) { g.beginPath(); g.moveTo(px - 4.6 * s + i * 1.5 * s, py - 3.6 * s); g.lineTo(px - 4.6 * s + i * 1.5 * s, py - .4 * s); g.stroke(); } }
    { const [px, py] = at(.5, -.25); i2Nug(g, px - 2 * s, py - 1 * s, 2.4 * s, 2); i2Nug(g, px + 2.4 * s, py - .6 * s, 2 * s, 7); i2Nug(g, px, py - 3 * s, 1.8 * s, 4); }
    { const [px, py] = at(.35, .55); g.save(); g.translate(px, py); g.rotate(-.18); g.fillStyle = '#fbf8f0'; g.beginPath(); g.moveTo(-8 * s, -.9 * s); g.lineTo(6 * s, -1.4 * s); g.lineTo(6 * s, 1.4 * s); g.lineTo(-8 * s, .9 * s); g.closePath(); g.fill(); g.strokeStyle = IL; g.lineWidth = .5; g.stroke();
      g.fillStyle = '#d6c7a6'; g.fillRect(-8 * s, -.9 * s, 2.2 * s, 1.8 * s); g.fillStyle = o.smoking ? '#ff6a2a' : '#6b5a3a'; g.beginPath(); g.arc(6.2 * s, 0, 1.4 * s, -Math.PI / 2, Math.PI / 2); g.fill(); g.restore(); if (o.smoking) i2Wisp(g, px + 6 * s, py - 2 * s, s, t, .45); }
    { const [px, py] = at(-.55, .55); g.fillStyle = ['#ff2fd2', '#ffe600', '#00e5ff'][(v + 1) % 3]; g.beginPath(); g.roundRect(px - 1.6 * s, py - 5 * s, 3.2 * s, 5 * s, .8 * s); g.fill(); g.strokeStyle = IL; g.lineWidth = .5; g.stroke(); g.fillStyle = '#c9ced6'; g.fillRect(px - 1.6 * s, py - 6.2 * s, 3.2 * s, 1.4 * s); }
    const [ux, uy] = at(-1.2, 0); i2Use(o, ux, uy, s, 'joint');
  } },

  // ---- fantastic lights
  arclamp: { name: 'Arc floor lamp', type: 'floor', w: 80, h: 122, d: 0.14, cat: 'Lights', variants: 3, draw(g, R, b, o) {
    const { p, s } = dStand(R, b, o), x = p[0] - 30 * s, y = p[1], v = (o.it.variant || 0) % 3, shade = ['#c9ced6', '#1b1b22', '#d8a84a'][v];
    floorShadow(g, x, y, 10 * s, 3 * s, .35);
    // a heavy marble block, a long brushed arc, a big domed shade hanging out over the middle of the room
    g.fillStyle = (() => { const gr = g.createLinearGradient(x - 8 * s, 0, x + 8 * s, 0); gr.addColorStop(0, '#e9e4dc'); gr.addColorStop(.5, '#fffdf8'); gr.addColorStop(1, '#c9c3b8'); return gr; })();
    g.beginPath(); g.rect(x - 8 * s, y - 12 * s, 16 * s, 12 * s); g.fill(); g.strokeStyle = IL; g.lineWidth = .8; g.stroke();
    g.strokeStyle = 'rgba(120,110,100,.35)'; g.lineWidth = .5; g.beginPath(); g.moveTo(x - 6 * s, y - 10 * s); g.quadraticCurveTo(x - 1 * s, y - 6 * s, x + 6 * s, y - 9 * s); g.moveTo(x - 4 * s, y - 3 * s); g.quadraticCurveTo(x + 2 * s, y - 5 * s, x + 7 * s, y - 2 * s); g.stroke();
    const P0 = [x, y - 12 * s], C1 = [x, y - 150 * s], C2 = [x + 64 * s, y - 150 * s], P3 = [x + 62 * s, y - 92 * s];
    g.lineCap = 'round'; g.strokeStyle = IL; g.lineWidth = 3.2 * s; g.beginPath(); g.moveTo(...P0); g.bezierCurveTo(...C1, ...C2, ...P3); g.stroke(); g.strokeStyle = '#dfe4ea'; g.lineWidth = 2 * s; g.stroke(); g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = .6 * s; g.stroke();
    const hx = P3[0], hy = P3[1] + 4 * s;
    if (o.night) { g.save(); const cg = g.createLinearGradient(0, hy, 0, y); cg.addColorStop(0, 'rgba(255,214,150,.35)'); cg.addColorStop(1, 'rgba(255,214,150,0)'); g.fillStyle = cg; g.beginPath(); g.moveTo(hx - 12 * s, hy + 6 * s); g.lineTo(hx - 34 * s, y); g.lineTo(hx + 34 * s, y); g.lineTo(hx + 12 * s, hy + 6 * s); g.closePath(); g.fill(); g.restore(); }
    g.beginPath(); g.moveTo(hx - 14 * s, hy + 6 * s); g.bezierCurveTo(hx - 14 * s, hy - 10 * s, hx + 14 * s, hy - 10 * s, hx + 14 * s, hy + 6 * s); g.closePath();
    const sg = g.createLinearGradient(hx - 14 * s, 0, hx + 14 * s, 0); sg.addColorStop(0, shade); sg.addColorStop(.35, v === 1 ? '#4a4a58' : '#ffffff'); sg.addColorStop(1, shade); g.fillStyle = sg; g.fill(); g.strokeStyle = IL; g.lineWidth = .8; g.stroke();
    g.fillStyle = '#fff4d6'; g.beginPath(); g.ellipse(hx, hy + 6 * s, 13 * s, 2.2 * s, 0, 0, 7); g.fill();
    o.lamps.push([hx, hy + 8 * s, 80 * s]);
  } },
  butterfly: { name: 'Neon butterfly', type: 'floor', w: 20, h: 60, d: 0.1, cat: 'Lights', variants: 3, draw(g, R, b, o) {
    // it doesn't stay put: it flutters in loops round the room, glowing, and lands on its spot now and then
    const t = o.t || 0, seed = (o.it.u || 0) * 7 + (o.it.z || 0) * 3, col = ['#ff2fd2', '#00e5ff', '#b6ff00'][(o.it.variant || 0) % 3];
    const home = R.P((b.u0 + b.u1) / 2, .5, (b.z0 + b.z1) / 2), cyc = (t * .07 + seed) % 1, rest = cyc > .82;
    const fu = .5 + Math.sin(t * .31 + seed) * .38 + Math.sin(t * .77 + seed * 2) * .06, fv = .45 + Math.sin(t * .53 + seed) * .25, fz = .45 + Math.sin(t * .41 + seed * 3) * .3;
    const [px, py] = rest ? home : R.P(fu, fv, fz), s = R.S(rest ? (b.z0 + b.z1) / 2 : fz);
    const flap = rest ? .35 + .1 * Math.sin(t * 2) : Math.abs(Math.sin(t * 14 + seed)) * .9 + .1, dir = Math.cos(t * .31 + seed) > 0 ? 1 : -1;
    g.save(); g.translate(px, py); g.scale(dir, 1); g.shadowColor = col; g.shadowBlur = 10 * s; g.strokeStyle = col; g.lineWidth = 1.3 * s; g.lineJoin = 'round';
    const wing = (sx, big) => { g.save(); g.scale(sx * flap, 1); g.beginPath(); if (big) { g.moveTo(0, -1 * s); g.bezierCurveTo(6 * s, -12 * s, 15 * s, -9 * s, 11 * s, -1 * s); g.quadraticCurveTo(7 * s, 2 * s, 0, 0); } else { g.moveTo(0, 1 * s); g.bezierCurveTo(8 * s, 3 * s, 10 * s, 10 * s, 4 * s, 9 * s); g.quadraticCurveTo(1 * s, 6 * s, 0, 1 * s); } g.stroke(); g.fillStyle = col.replace(')', ',.18)').replace('#', '#'); g.globalAlpha = .25; g.fillStyle = col; g.fill(); g.globalAlpha = 1; g.restore(); };
    wing(1, true); wing(-1, true); wing(1, false); wing(-1, false);
    g.beginPath(); g.moveTo(0, -3 * s); g.lineTo(0, 6 * s); g.stroke(); g.beginPath(); g.moveTo(0, -3 * s); g.quadraticCurveTo(2 * s, -7 * s, 4 * s, -8 * s); g.moveTo(0, -3 * s); g.quadraticCurveTo(-2 * s, -7 * s, -4 * s, -8 * s); g.stroke();
    g.restore();
    glow(g, px, py, 34 * s, col === '#ff2fd2' ? 'rgba(255,47,210,A)' : col === '#00e5ff' ? 'rgba(0,229,255,A)' : 'rgba(182,255,0,A)', .3);
    if (!rest) { g.fillStyle = col; for (let i = 1; i < 6; i++) { const tt = t - i * .08, [qx, qy] = R.P(.5 + Math.sin(tt * .31 + seed) * .38 + Math.sin(tt * .77 + seed * 2) * .06, .45 + Math.sin(tt * .53 + seed) * .25, .45 + Math.sin(tt * .41 + seed * 3) * .3); g.globalAlpha = .5 - i * .08; g.beginPath(); g.arc(qx, qy, (1.4 - i * .2) * s, 0, 7); g.fill(); } g.globalAlpha = 1; }
  } },
  cubelight: { name: 'Cube light', type: 'floor', w: 14, h: 16, d: 0.1, cat: 'Lights', variants: 2, draw(g, R, b, o) {
    const { p, s } = dStand(R, b, o), t = o.t || 0, x = p[0], y = p[1], v = (o.it.variant || 0) % 2, h = v ? (t * 25) % 360 : 40, c = (l) => `hsl(${h},85%,${l}%)`;
    floorShadow(g, x, y, 9 * s, 2.2 * s, .3);
    const e = 7 * s, top = [[x, y - 16 * s], [x + e, y - 12.5 * s], [x, y - 9 * s], [x - e, y - 12.5 * s]], L = [[x - e, y - 12.5 * s], [x, y - 9 * s], [x, y], [x - e, y - 3.5 * s]], Rr = [[x, y - 9 * s], [x + e, y - 12.5 * s], [x + e, y - 3.5 * s], [x, y]];
    const face = (pp, col) => { g.beginPath(); pp.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.closePath(); g.fillStyle = col; g.fill(); g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = .6; g.stroke(); };
    face(L, c(60)); face(Rr, c(48)); face(top, c(82));
    glow(g, x, y - 8 * s, 34 * s, `hsla(${h},85%,65%,A)`, .35); o.lamps.push([x, y - 8 * s, 40 * s]);
  } },
  tesla: { name: 'Tesla coil', type: 'floor', w: 26, h: 70, d: 0.12, cat: 'Lights', draw(g, R, b, o) {
    const { p, s } = dStand(R, b, o), t = o.t || 0, x = p[0], y = p[1];
    floorShadow(g, x, y, 12 * s, 3 * s, .35);
    g.fillStyle = '#2a2a30'; g.beginPath(); g.roundRect(x - 10 * s, y - 6 * s, 20 * s, 6 * s, 1.5 * s); g.fill(); g.strokeStyle = IL; g.lineWidth = .8; g.stroke();
    // copper-wound coil on a black tube
    const cg = g.createLinearGradient(x - 4 * s, 0, x + 4 * s, 0); cg.addColorStop(0, '#8a4a1a'); cg.addColorStop(.45, '#ffc07a'); cg.addColorStop(1, '#7a3a10'); g.fillStyle = cg; g.fillRect(x - 4 * s, y - 46 * s, 8 * s, 40 * s);
    g.strokeStyle = 'rgba(80,30,5,.5)'; g.lineWidth = .4; for (let yy = y - 45 * s; yy < y - 6 * s; yy += 1.2 * s) { g.beginPath(); g.moveTo(x - 4 * s, yy); g.lineTo(x + 4 * s, yy + .4 * s); g.stroke(); }
    // the toroid on top
    const tg = g.createLinearGradient(0, y - 56 * s, 0, y - 46 * s); tg.addColorStop(0, '#ffffff'); tg.addColorStop(.5, '#8a96a8'); tg.addColorStop(1, '#3a4250'); g.fillStyle = tg; g.beginPath(); g.ellipse(x, y - 51 * s, 12 * s, 4.6 * s, 0, 0, 7); g.fill(); g.strokeStyle = IL; g.stroke();
    // arcs: jagged violet lightning to random spots, flickering
    const seed = Math.floor(t * 9); g.save(); g.shadowColor = '#c77dff'; g.shadowBlur = 8 * s; g.lineCap = 'round';
    for (let k = 0; k < 3; k++) { const r = (n) => { const q = Math.sin(seed * 12.9 + k * 78.2 + n * 3.7) * 43758.5; return q - Math.floor(q); }; if (r(0) < .25) continue;
      const a = r(1) * Math.PI * 2, L = (18 + r(2) * 22) * s; let px = x + Math.cos(a) * 11 * s, py = y - 51 * s + Math.sin(a) * 4 * s; g.strokeStyle = `rgba(230,200,255,${.6 + r(3) * .4})`; g.lineWidth = (.8 + r(4)) * s; g.beginPath(); g.moveTo(px, py);
      for (let i = 1; i <= 6; i++) { px += Math.cos(a) * L / 6 + (r(i + 5) - .5) * 6 * s; py += Math.sin(a) * L / 12 - (r(i + 9) - .3) * 6 * s; g.lineTo(px, py); } g.stroke(); }
    g.restore();
    glow(g, x, y - 51 * s, 50 * s, 'rgba(190,120,255,A)', .3 + .15 * Math.sin(t * 20)); o.lamps.push([x, y - 51 * s, 60 * s]);
  } },
  plasma: { name: 'Plasma globe', type: 'floor', w: 22, h: 34, d: 0.1, cat: 'Lights', variants: 2, draw(g, R, b, o) {
    const { p, s } = dStand(R, b, o), t = o.t || 0, x = p[0], y = p[1], hue = (o.it.variant || 0) % 2 ? 200 : 300, cy = y - 20 * s, r = 11 * s;
    floorShadow(g, x, y, 9 * s, 2.4 * s, .35);
    g.fillStyle = '#1b1b22'; g.beginPath(); g.moveTo(x - 8 * s, y); g.lineTo(x - 5 * s, y - 9 * s); g.lineTo(x + 5 * s, y - 9 * s); g.lineTo(x + 8 * s, y); g.closePath(); g.fill(); g.strokeStyle = IL; g.lineWidth = .8; g.stroke();
    const bg = g.createRadialGradient(x, cy, 1, x, cy, r); bg.addColorStop(0, `hsla(${hue},80%,30%,.9)`); bg.addColorStop(1, 'rgba(10,5,25,.85)'); g.fillStyle = bg; g.beginPath(); g.arc(x, cy, r, 0, 7); g.fill();
    // tendrils from the core to the glass, wandering
    g.save(); g.beginPath(); g.arc(x, cy, r, 0, 7); g.clip(); g.shadowColor = `hsl(${hue},100%,70%)`; g.shadowBlur = 6 * s; g.lineCap = 'round';
    for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 2 + Math.sin(t * .7 + k) * .8 + t * .2; let px = x, py = cy; g.strokeStyle = `hsla(${hue + Math.sin(t + k) * 30},100%,${70 + 10 * Math.sin(t * 3 + k)}%,.85)`; g.lineWidth = .7 * s; g.beginPath(); g.moveTo(px, py);
      for (let i = 1; i <= 7; i++) { const u = i / 7, j = Math.sin(t * 6 + k * 3 + i * 2) * 1.6 * s; px = x + Math.cos(a) * r * u + Math.cos(a + 1.57) * j; py = cy + Math.sin(a) * r * u + Math.sin(a + 1.57) * j; g.lineTo(px, py); } g.stroke();
      g.fillStyle = `hsla(${hue},100%,85%,.9)`; g.beginPath(); g.arc(px, py, 1 * s, 0, 7); g.fill(); }
    g.fillStyle = '#fff'; g.beginPath(); g.arc(x, cy, 2.2 * s, 0, 7); g.fill(); g.restore();
    g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = .8 * s; g.beginPath(); g.arc(x, cy, r, 0, 7); g.stroke(); i2Hi(g, x - 6 * s, cy - 5 * s, x - 3 * s, cy - 8 * s, s, .7);
    glow(g, x, cy, 36 * s, `hsla(${hue},100%,65%,A)`, .3); o.lamps.push([x, cy, 44 * s]);
  } },
});
