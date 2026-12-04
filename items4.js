// The first batch of room pieces as solids, so they can be seen from all four sides.
(function () {
  const { box, pillow, cyl, tube } = T3;
  const W = '#8a5a3b', WD = '#6b4029';
  const stripes = (col, every = 5, w = 2) => (g, F) => { const P = F.P, xs = P.map((p) => p[0]), ys = P.map((p) => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    g.fillStyle = col; for (let x = x0 - (y1 - y0); x < x1; x += every) { g.beginPath(); g.moveTo(x, y1); g.lineTo(x + w, y1); g.lineTo(x + w + (y1 - y0) * .2, y0); g.lineTo(x + (y1 - y0) * .2, y0); g.fill(); } };
  const grain = (col) => (g, F) => { const P = F.P, xs = P.map((p) => p[0]), ys = P.map((p) => p[1]); g.strokeStyle = col; g.lineWidth = .6;
    for (let y = Math.min(...ys) + 2; y < Math.max(...ys); y += 3.2) { g.beginPath(); g.moveTo(Math.min(...xs), y); for (let x = Math.min(...xs); x < Math.max(...xs); x += 6) g.lineTo(x, y + Math.sin(x * .3 + y) * .6); g.stroke(); } };
  const panels = (g, F) => { const P = F.P; g.strokeStyle = 'rgba(40,20,10,.45)'; g.lineWidth = .9; const c = P.reduce((a, p) => [a[0] + p[0] / P.length, a[1] + p[1] / P.length], [0, 0]);
    g.beginPath(); P.forEach((p, i) => { const q = [c[0] + (p[0] - c[0]) * .78, c[1] + (p[1] - c[1]) * .7]; i ? g.lineTo(...q) : g.moveTo(...q); }); g.closePath(); g.stroke(); grain('rgba(60,30,15,.25)')(g, F); };
  const stitch = (g, F) => { const P = F.P; g.setLineDash([1.6, 1.4]); g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = .6; const c = P.reduce((a, p) => [a[0] + p[0] / P.length, a[1] + p[1] / P.length], [0, 0]);
    g.beginPath(); P.forEach((p, i) => { const q = [c[0] + (p[0] - c[0]) * .86, c[1] + (p[1] - c[1]) * .8]; i ? g.lineTo(...q) : g.moveTo(...q); }); g.closePath(); g.stroke(); g.setLineDash([]); };
  const ITEMS4 = {
    bed(S, it = {}) {
      const W = it.frame || '#8a5a3b', WD = T3.shade(W, .78), DU = it.col || '#2f6f73';
      for (const [x, z] of [[-48, -26], [-48, 22], [46, -26], [46, 22]]) S.add('leg', box(x, 0, z, x + 4, 5, z + 4, WD));
      S.add('frame', box(-50, 4, -28, 50, 13, 28, W, { paintFront: grain('rgba(60,30,15,.3)'), paintBack: grain('rgba(60,30,15,.3)'), paintLeft: grain('rgba(60,30,15,.3)'), paintRight: grain('rgba(60,30,15,.3)') }));
      S.add('mattress', pillow(-48, 13, -26, 48, 23, 26, '#f6efe2', 3, { paintFront: stitch }));
      S.add('duvet', pillow(-16, 22, -27.5, 49, 27, 27.5, DU, 3, { paintTop: stripes('rgba(255,255,255,.2)', 7, 2.5), paintFront: stripes('rgba(255,255,255,.2)', 7, 2.5), paintBack: stripes('rgba(255,255,255,.2)', 7, 2.5) }), { bias: .5 });
      S.add('duvetfold', pillow(-20, 22.5, -27.5, -12, 28.5, 27.5, T3.shade(DU, 1.25), 2.5), { bias: .6 });
      S.add('pillowA', pillow(-46, 23, -23, -28, 31, -2, '#fffaf0', 3.5), { bias: .2 });
      S.add('pillowB', pillow(-46, 23, 2, -28, 31, 23, '#f4b6c8', 3.5), { bias: .2 });
      S.add('throw', pillow(30, 26.5, 8, 46, 29, 28.6, '#e8a33c', 1.4, { paintTop: stripes('rgba(120,40,20,.35)', 4, 1) }), { bias: 1 });
      S.add('book', box(6, 27, -14, 16, 29, -6, '#c42326', { top: '#d8473f', paintTop: (g, F) => { g.fillStyle = '#f2c14e'; const c = F.P.reduce((a, p) => [a[0] + p[0] / 4, a[1] + p[1] / 4], [0, 0]); g.fillRect(c[0] - 3, c[1] - .6, 6, 1.2); } }), { bias: 1 });
      S.add('headboard', box(-55, 4, -30, -49, 50, 30, W, { paintRight: panels, paintLeft: panels, front: '#7a4b30', back: '#7a4b30' }));
      S.add('headcap', box(-56.5, 50, -31.5, -47.5, 53, 31.5, WD));
      S.add('footboard', box(48, 4, -30, 53, 24, 30, W, { paintLeft: panels, paintRight: panels }));
      S.add('footcap', box(47, 24, -31, 54, 26.5, 31, WD));
    },
    couch(S, it = {}) {
      const F = it.col || '#7a4bc4', FD = T3.shade(F, .78), FL = T3.shade(F, 1.15);
      for (const [x, z] of [[-48, -15], [-48, 12], [45, -15], [45, 12]]) S.add('leg', cyl(x + 1.5, 0, z + 1.5, 1.6, 5, 1.2, '#2a1d14', 10));
      S.add('base', box(-46, 5, -16, 46, 14, 15, FD, { paintFront: stitch }));
      S.add('back', pillow(-46, 14, -16, 46, 38, -8, F, 3.5, { paintBack: stitch, paintFront: stitch }));
      S.add('seatL', pillow(-42, 14, -9, -1, 21, 16, F, 2.8, { paintFront: stitch }), { bias: .3 });
      S.add('seatR', pillow(1, 14, -9, 42, 21, 16, F, 2.8, { paintFront: stitch }), { bias: .3 });
      S.add('backL', pillow(-41, 20, -11, -1, 35, -5, FL, 3), { bias: .2 });
      S.add('backR', pillow(1, 20, -11, 41, 35, -5, FL, 3), { bias: .2 });
      S.add('armL', pillow(-52, 5, -16, -42, 27, 16, F, 3.5, { paintFront: stitch, paintLeft: stitch }));
      S.add('armR', pillow(42, 5, -16, 52, 27, 16, F, 3.5, { paintFront: stitch, paintRight: stitch }));
      S.add('cushY', pillow(-39, 20, -6, -27, 31, 0, '#f2c14e', 2.5), { bias: .5 });
      S.add('cushT', pillow(28, 20, -6, 39, 30, 0, '#1f8f8c', 2.5, { paintFront: stripes('rgba(255,255,255,.35)', 3, 1) }), { bias: .5 });
    },
    bong(S) {
      const G = '#bfe8e4';
      S.add('water', cyl(0, 1, 0, 10.2, 11, 8.2, '#4fc9a2', 22, { cap: true, top: '#7fe0c0' }), { glass: .75, ink: false });
      S.add('base', cyl(0, 0, 0, 11.5, 2, 11.5, '#9fd6d0', 24), { glass: .55 });
      S.add('body', cyl(0, 2, 0, 11.5, 28, 4.6, G, 24, { cap: false }), { glass: .38 });
      S.add('neck', cyl(0, 28, 0, 4.6, 58, 4.6, G, 18, { cap: false }), { glass: .38 });
      S.add('ice', box(-4.8, 38, -.4, 4.8, 39, .4, '#ffffff'), { glass: .7, ink: false });
      S.add('lip', cyl(0, 58, 0, 5.8, 61, 5.8, '#7ad0f0', 18), { glass: .7, gloss: .6 });
      S.add('logo', box(-3, 12, 10.4, 3, 18, 10.6, '#ff4fd8'), { glass: .85, ink: false });
      S.line('stem', [[3, 14, 3], [7, 21, 7], [10, 26, 10]], 1.1, '#cfeeea');
      S.add('bowl', cyl(10.5, 25, 10.5, 1.8, 30, 3.8, '#3fbf6a', 16, { top: '#2a6a3a' }), { lw: 1 });
    },
    rolltray(S) {
      S.add('tray', box(-21, 0, -14, 21, 1.4, 14, '#ff5fa8', { paintTop: (g, F) => { const P = F.P, c = P.reduce((a, p) => [a[0] + p[0] / 4, a[1] + p[1] / 4], [0, 0]);
        g.fillStyle = '#f2e21c'; for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(c[0] + i * 12 - 3, c[1] - 30); g.lineTo(c[0] + i * 12 + 2, c[1] - 4); g.lineTo(c[0] + i * 12 - 1, c[1] - 4); g.lineTo(c[0] + i * 12 + 3, c[1] + 30); g.lineTo(c[0] + i * 12 - 1, c[1] + 2); g.lineTo(c[0] + i * 12 + 2, c[1] + 2); g.closePath(); g.fill(); } } }));
      for (const [a, b] of [[[-21, 1.6, -14], [21, 1.6, -14]], [[21, 1.6, -14], [21, 1.6, 14]], [[21, 1.6, 14], [-21, 1.6, 14]], [[-21, 1.6, 14], [-21, 1.6, -14]]]) S.line('lip', [a, b], .9, '#e6e9ee');
      S.add('grinder', cyl(-12, 1.4, -5, 5, 7, 5, '#9aa0a8', 20, { top: '#d9dde2' }), { bias: 1, gloss: .8 });
      S.add('grindtop', cyl(-12, 7, -5, 5.2, 9, 5.2, '#7a3cc4', 20, { top: '#a77be6' }), { bias: 1.2 });
      S.add('papers', box(3, 1.4, -11, 14, 2.6, -4, '#f28a2a', { top: '#ff9f43', paintTop: (g, F) => { const c = F.P.reduce((a, p) => [a[0] + p[0] / 4, a[1] + p[1] / 4], [0, 0]); g.fillStyle = '#fff3d6'; g.beginPath(); g.arc(c[0], c[1], 3, 0, 7); g.fill(); } }), { bias: 1 });
      S.add('lighter', box(5, 1.4, 5, 15, 3.6, 8.5, '#2f8fe0', { top: '#5aaaf0' }), { bias: 1 });
      S.add('lighterhead', box(15, 1.4, 5, 17.5, 3.6, 8.5, '#c9ced6'), { bias: 1 });
      S.line('joint', [[-8, 2.6, 8], [2, 2.8, 10.5]], 1.1, '#fbf8f0');
      S.add('ember', cyl(2.4, 1.6, 10.6, 1, 3.6, 1, '#ff7a3a', 10), { lw: .5, bias: 1.4 });
    },
    lamp(S) {
      S.add('base', cyl(0, 0, 0, 9, 2.2, 7.5, '#2a2a30', 24, { top: '#4a4a52' }));
      S.add('pole', cyl(0, 2.2, 0, 1.2, 60, 1.2, '#c9a14f', 12));
      S.add('switch', cyl(0, 30, 1.2, 1.6, 33, 1.6, '#2a2a30', 10), { bias: .2 });
      S.add('shade', cyl(0, 56, 0, 11, 74, 7, '#f6e7c8', 26, { cap: false, paintSide: (g, F) => { g.strokeStyle = 'rgba(150,110,60,.25)'; g.lineWidth = .5; const P = F.P; g.beginPath(); g.moveTo(P[0][0], P[0][1]); g.lineTo(P[3][0], P[3][1]); g.stroke(); } }), { amb: .78, dif: .35 });
      S.add('trimT', cyl(0, 73.2, 0, 7.2, 74.2, 7.2, '#c9a14f', 26, { cap: false }), { bias: .3 });
      S.add('trimB', cyl(0, 55.6, 0, 11.2, 56.8, 11.2, '#c9a14f', 26, { cap: false }), { bias: .3 });
      S.line('chain', [[4, 58, 4], [4.6, 49, 4.6]], .3, '#c9a14f');
      S.add('pull', cyl(4.6, 47, 4.6, .9, 49, .9, '#c9a14f', 8), { lw: .5, bias: 2 });
    },
    arclamp(S) {
      S.add('base', box(-9, 0, -9, 9, 10, 9, '#f2f0ea', { paintFront: (g, F) => { g.strokeStyle = 'rgba(120,120,130,.4)'; g.lineWidth = .6; const P = F.P; g.beginPath(); g.moveTo(P[0][0], (P[0][1] + P[2][1]) / 2); g.quadraticCurveTo((P[0][0] + P[1][0]) / 2, P[2][1], P[1][0], (P[1][1] + P[2][1]) / 2 + 2); g.stroke(); } }));
      const path = []; for (let i = 0; i <= 24; i++) { const u = i / 24, a = u * Math.PI * .82; path.push([30 - Math.cos(a) * 30 + u * 14, 10 + Math.sin(a) * 66 + u * 12, 0]); }
      path.unshift([0, 9, 0]);
      S.line('arm', path.slice(1), 1.4, '#d9dde2');
      const e = path[path.length - 1];
      S.add('shade', cyl(e[0] + 2, e[1] - 12, 0, 12, e[1] - 4, 4, '#e6e9ee', 26, { cap: true, top: '#c9ced6' }), { bias: .4, gloss: .9 });
      S.add('bulb', cyl(e[0] + 2, e[1] - 13, 0, 5, e[1] - 11.6, 5, '#fff6c8', 18), { amb: 1.1, dif: 0, ink: false, bias: .5 });
    },
  };
  const wood = (c) => ({ paintFront: grain('rgba(50,25,10,.28)'), paintBack: grain('rgba(50,25,10,.28)'), paintLeft: grain('rgba(50,25,10,.28)'), paintRight: grain('rgba(50,25,10,.28)'), top: T3.shade(c, 1.12) });
  Object.assign(ITEMS4, {
    armchair(S, it = {}) { const F = it.col || '#c65a2e', FD = T3.shade(F, .78);
      for (const [x, z] of [[-17, -11], [-17, 9], [15, -11], [15, 9]]) S.add('leg', cyl(x + 1, 0, z + 1, 1.3, 5, 1, '#2a1d14', 8));
      S.add('base', box(-18, 5, -12, 18, 13, 12, FD, { paintFront: stitch }));
      S.add('back', pillow(-18, 13, -12, 18, 34, -6, F, 3.5, { paintFront: stitch }));
      S.add('seat', pillow(-13, 13, -7, 13, 19, 13, T3.shade(F, 1.1), 2.6, { paintFront: stitch }), { bias: .3 });
      S.add('armL', pillow(-21, 5, -12, -13, 24, 12, F, 3, { paintFront: stitch }));
      S.add('armR', pillow(13, 5, -12, 21, 24, 12, F, 3, { paintFront: stitch }));
      S.add('cush', pillow(-8, 18, -7, 7, 28, -2, '#f2c14e', 2.4, { paintFront: stripes('rgba(255,255,255,.35)', 3, 1) }), { bias: .5 }); },
    beanbag(S, it = {}) { const F = it.col || '#7a3cc4';
      S.add('bag', cyl(0, 0, 0, 16, 8, 15, F, 24, { cap: false }), { gloss: .3 });
      S.add('top', cyl(0, 8, 0, 15, 15, 9, T3.shade(F, 1.1), 24, { top: T3.shade(F, 1.2) }), { gloss: .3 });
      S.add('dent', cyl(-2, 14.8, 1, 6, 15.4, 5, T3.shade(F, .8), 16), { ink: false, bias: .3 }); },
    desk(S, it = {}) { const W = it.frame || '#8a5a3b';
      S.add('top', box(-36, 27, -14, 36, 31, 14, W, wood(W)));
      for (const x of [-34, 30]) S.add('leg', box(x, 0, -12, x + 4, 27, -8, T3.shade(W, .8)));
      S.add('drawers', box(14, 4, -12, 34, 27, 12, W, Object.assign(wood(W), { paintFront: (g, F) => { panels(g, F); const P = F.P; g.fillStyle = '#c9a14f'; for (const k of [.3, .7]) { const x = (P[0][0] + P[1][0]) / 2, y = P[0][1] + (P[2][1] - P[0][1]) * k; g.fillRect(x - 3, y - .8, 6, 1.6); } } })));
      S.add('monitor', box(-16, 38, -6, 12, 56, -4, '#1a1a22', { front: '#26323f', paintFront: (g, F) => { const P = F.P; g.fillStyle = '#3fc6e8'; g.globalAlpha = .6; g.beginPath(); P.forEach(([x, y], i) => { const c = [(P[0][0] + P[2][0]) / 2, (P[0][1] + P[2][1]) / 2]; const q = [c[0] + (x - c[0]) * .86, c[1] + (y - c[1]) * .8]; i ? g.lineTo(...q) : g.moveTo(...q); }); g.fill(); g.globalAlpha = 1; } }), { bias: .3 });
      S.add('stand', box(-3, 31, -6, 1, 38, -4, '#2a2a30'), { bias: .2 });
      S.add('foot', box(-8, 31, -8, 6, 32, -2, '#2a2a30'), { bias: .2 });
      S.add('keys', box(-14, 31, 2, 8, 32.4, 8, '#e6e9ee'), { bias: .4 });
      S.add('mug', cyl(-26, 31, 4, 3, 37, 3, '#ff8ab3', 14, { top: '#3a2416' }), { bias: .5 }); },
    kitchen(S) {
      S.add('base', box(-48, 0, -14, 48, 30, 14, '#e9e4da', { paintFront: (g, F) => { const P = F.P; g.strokeStyle = 'rgba(80,60,40,.45)'; g.lineWidth = .8; for (let k = 1; k < 4; k++) { const x = P[0][0] + (P[1][0] - P[0][0]) * k / 4; g.beginPath(); g.moveTo(x, P[0][1] - 2); g.lineTo(x, P[2][1] + 2); g.stroke(); } g.fillStyle = '#c9a14f'; for (let k = 0; k < 4; k++) { const x = P[0][0] + (P[1][0] - P[0][0]) * (k + .5) / 4, y = (P[0][1] + P[2][1]) / 2 - 6; g.fillRect(x - 2.5, y, 5, 1.4); } } }));
      S.add('top', box(-49, 30, -15, 49, 34, 15, '#3a3a42', { top: '#55555f' }));
      S.add('sink', box(-30, 33.6, -9, -10, 34.2, 7, '#c9ced6'), { bias: .2, gloss: .8 });
      S.line('tap', [[-20, 34, -11], [-20, 44, -11], [-20, 44, -5]], 1, '#c9ced6');
      S.add('kettle', cyl(20, 34, -2, 5, 44, 3.5, '#e0302a', 18, { top: '#2a2a30' }), { bias: .3, gloss: .6 });
      S.add('board', box(4, 34, 2, 16, 35.4, 11, '#c08a52'), { bias: .3 }); },
    fridge(S, it = {}) { const F = it.col || '#9fd6d0';
      S.add('body', pillow(-17, 0, -13, 17, 74, 13, F, 4, { paintFront: (g, F2) => { const P = F2.P; g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = .9; const y = P[0][1] + (P[2][1] - P[0][1]) * .38; g.beginPath(); g.moveTo(P[0][0], y); g.lineTo(P[1][0], y); g.stroke();
        g.fillStyle = '#e6e9ee'; const x = P[1][0] - 5; g.fillRect(x, P[2][1] + 6, 2, 14); g.fillRect(x, y + 6, 2, 18);
        [['#ff8ab3', .3, .2], ['#f2c41c', .6, .55], ['#7a3cc4', .2, .7], ['#ffffff', .55, .25]].forEach(([c, u, v]) => { g.fillStyle = c; g.fillRect(P[0][0] + (P[1][0] - P[0][0]) * u, P[2][1] + (P[0][1] - P[2][1]) * v, 4, 5); }); } }), { gloss: .5 }); },
    snacks(S, it = {}) { const W = it.frame || '#c08a52';
      S.add('top', cyl(0, 22, 0, 18, 26, 18, W, 24, { top: T3.shade(W, 1.15) }));
      S.add('leg', cyl(0, 0, 0, 2, 22, 2, T3.shade(W, .7), 10));
      S.add('foot', cyl(0, 0, 0, 9, 2, 9, T3.shade(W, .7), 18));
      S.add('bowl', cyl(-5, 26, -3, 5, 31, 7, '#ff8ab3', 16, { top: '#f2c41c' }), { bias: .5 });
      S.add('soda', cyl(7, 26, 4, 2.4, 34, 2.4, '#3fc6e8', 12, { top: '#c9ced6' }), { bias: .5, gloss: .6 }); },
    bookshelf(S, it = {}) { const W = it.frame || '#8a5a3b', WD = T3.shade(W, .72); const cols = ['#c42326', '#1f8f8c', '#f2c41c', '#7a3cc4', '#3a5a8c', '#ff8ab3', '#5f6b3a', '#e8a33c'];
      // an open case: back, two sides, top and bottom, and shelves, so the books show from the front
      S.add('back', box(-26, 0, -10, 26, 80, -8, WD, wood(WD)));
      S.add('sideL', box(-26, 0, -10, -23, 80, 10, W, wood(W)), { bias: 1 });
      S.add('sideR', box(23, 0, -10, 26, 80, 10, W, wood(W)), { bias: 1 });
      S.add('topb', box(-27, 77, -11, 27, 81, 11, W, wood(W)), { bias: 1.5 });
      for (let s2 = 0; s2 < 4; s2++) { const y = 2 + s2 * 19;
        S.add('shelf' + s2, box(-23, y, -8, 23, y + 2, 10, T3.shade(W, 1.1)), { lw: .8 });
        let x = -22; for (let b = 0; b < 10 && x < 19; b++) { const w = 2.6 + ((s2 * 7 + b * 3) % 4), h = 11 + ((s2 + b * 5) % 5), lean = b === 6 ? 1 : 0;
          S.add(`b${s2}_${b}`, box(x, y + 2, -7, x + w, y + 2 + h, 6, cols[(s2 * 3 + b) % 8], { top: '#f2ecd6' }), { lw: .6 }); x += w + .3 + lean; } } },
    wardrobe(S, it = {}) { const st = (typeof WARDROBE_STYLES !== 'undefined' && WARDROBE_STYLES[window.LOCIN_WARDROBE || 'oak']) || null, W = st ? st[2] : '#8a5a3b';
      S.add('body', box(-23, 4, -13, 23, 74, 13, W, Object.assign(wood(W), { paintFront: (g, F) => { const P = F.P, mx = (P[0][0] + P[1][0]) / 2; g.strokeStyle = 'rgba(30,15,5,.6)'; g.lineWidth = 1; g.beginPath(); g.moveTo(mx, P[0][1]); g.lineTo(mx, P[2][1]); g.stroke(); panels(g, F); g.fillStyle = '#c9a14f'; g.beginPath(); g.arc(mx - 3, (P[0][1] + P[2][1]) / 2, 1.2, 0, 7); g.arc(mx + 3, (P[0][1] + P[2][1]) / 2, 1.2, 0, 7); g.fill(); } })));
      S.add('crown', box(-25, 74, -15, 25, 78, 15, T3.shade(W, .8)));
      for (const [x, z] of [[-22, -12], [-22, 9], [19, -12], [19, 9]]) S.add('foot', cyl(x + 1.5, 0, z + 1.5, 1.6, 4, 1.2, T3.shade(W, .7), 8)); },
    records(S) {
      S.add('cab', box(-23, 0, -12, 23, 22, 12, '#5a3a24', wood('#5a3a24')));
      S.add('deck', box(-22, 22, -11, 22, 25, 11, '#2a2a30', { top: '#3a3a42' }));
      S.add('platter', cyl(-4, 25, 0, 9, 26, 9, '#c9ced6', 24), { bias: .2 });
      S.add('vinyl', cyl(-4, 26, 0, 8.4, 26.8, 8.4, '#141216', 24, { top: '#141216', paintTop: (g, F) => {} }), { bias: .3, gloss: .7 });
      S.add('label', cyl(-4, 26.8, 0, 2.6, 27, 2.6, '#ff4fd8', 16), { bias: .4, ink: false });
      S.line('arm', [[15, 27, -7], [15, 30, -7], [6, 28, 2]], .7, '#e6e9ee');
      for (let i = 0; i < 6; i++) S.add('lp' + i, box(-20 + i * 3.2, 2, -9, -18 + i * 3.2, 19, 9, ['#c42326', '#f2c41c', '#1f8f8c', '#7a3cc4', '#ffffff', '#e8a33c'][i]), { bias: .5, lw: .6 }); },
    cabinet(S, it = {}) { const W = it.frame || '#6b4029';
      S.add('body', box(-27, 0, -11, 27, 70, 11, W, Object.assign(wood(W), { front: '#bfe8e4', paintFront: (g, F) => { const P = F.P; g.strokeStyle = W; g.lineWidth = 3; g.beginPath(); P.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.stroke(); const mx = (P[0][0] + P[1][0]) / 2; g.beginPath(); g.moveTo(mx, P[0][1]); g.lineTo(mx, P[2][1]); g.stroke();
        g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.moveTo(P[3][0] + 4, P[3][1] + 4); g.lineTo(P[3][0] + 10, P[3][1] + 4); g.lineTo(P[0][0] + 4, P[0][1] - 4); g.lineTo(P[0][0] + 1, P[0][1] - 4); g.fill(); } })), { amb: .6 });
      for (const y of [22, 44]) S.add('sh' + y, box(-25, y, -9, 25, y + 1.5, 9, T3.shade(W, 1.1)), { bias: -.2, ink: false });
      S.add('crown', box(-29, 70, -13, 29, 74, 13, T3.shade(W, .8))); },
    plant(S) {
      S.add('pot', cyl(0, 0, 0, 8, 14, 10, '#c65a2e', 20, { top: '#4a2e1c' }));
      S.add('rim', cyl(0, 13, 0, 10.6, 16, 10.6, '#d9733e', 20, { cap: false }));
      // big glossy pointed leaves on arching stems, each a flat blade with a midrib
      const leaves = [[-16, 40, 2], [14, 46, 4], [-6, 56, -6], [9, 34, -10], [2, 58, 7], [-13, 30, 10], [16, 30, -4], [-2, 44, -12]];
      for (const [x, y, z] of leaves) { const mid = [x * .45, (y + 16) / 2 + 6, z * .45]; S.line('stem', [[0, 15, 0], mid, [x * .75, y - 3, z * .75]], .55, '#3f6e2e');
        const bx = x * .75, by = y - 3, bz = z * .75, l = Math.hypot(x, z) || 1, dx = x / l, dz = z / l, L = 13, Wd = 5;
        const tip = [bx + dx * L, by + 3, bz + dz * L], s1 = [bx + dx * L * .45 - dz * Wd, by + 3, bz + dz * L * .45 + dx * Wd], s2 = [bx + dx * L * .45 + dz * Wd, by + 2, bz + dz * L * .45 - dx * Wd];
        S.add('leaf', [{ pts: [[bx, by, bz], s1, tip, s2], col: '#3f9a4a', paint: (g, F) => { const P = F.P; g.strokeStyle = 'rgba(220,255,200,.55)'; g.lineWidth = .7; g.beginPath(); g.moveTo(P[0][0], P[0][1]); g.lineTo(P[2][0], P[2][1]); g.stroke(); } }], { bias: .5, lw: .8, gloss: .5 }); } },
    tubebong(S) { const G = '#d8c8f0';
      S.add('base', cyl(0, 0, 0, 7, 2, 7, '#7a3cc4', 20), { glass: .65 });
      S.add('water', cyl(0, 2, 0, 5.4, 14, 5.4, '#9ad9ff', 18), { glass: .7, ink: false });
      S.add('tube', cyl(0, 2, 0, 5.6, 72, 5.6, G, 18, { cap: false }), { glass: .35 });
      S.add('lip', cyl(0, 72, 0, 6.6, 74, 6.6, '#7a3cc4', 18), { glass: .8, gloss: .5 });
      S.add('perc', cyl(0, 26, 0, 4.6, 30, 4.6, '#ffffff', 16), { glass: .6, ink: false });
      S.line('stem', [[2, 10, 2], [6, 18, 6]], .9, '#e6ddf8');
      S.add('bowl', cyl(6.5, 17, 6.5, 1.4, 21, 3, '#7a3cc4', 14), { lw: .8 }); },
    shroombong(S) {
      S.add('stalk', cyl(0, 0, 0, 9, 24, 7, '#f2ecd6', 20, { cap: false }), { glass: .85 });
      S.add('cap', cyl(0, 22, 0, 15, 32, 6, '#e0302a', 22, { top: '#e0302a' }), { gloss: .5 });
      S.add('top', cyl(0, 32, 0, 6, 36, 2, '#e0302a', 18), { gloss: .5 });
      for (const [a, h] of [[0, 27], [2.1, 29], [4.2, 26], [1, 31]]) S.add('spot', cyl(Math.cos(a) * 9, h, Math.sin(a) * 9, 1.8, h + .8, 1.8, '#ffffff', 10), { ink: false, bias: .6 });
      S.line('stem', [[4, 8, 4], [10, 14, 10]], .9, '#f2ecd6');
      S.add('bowl', cyl(10.5, 13, 10.5, 1.4, 17, 3, '#3fbf6a', 14), { lw: .8 }); },
  });
  window.ITEMS4 = ITEMS4;
  // Draw a solid in a room: local units are the item's own pixels (x across, y up, z toward the front),
  // turned in quarter turns, placed at its spot in the room and seen through the room's perspective.
  // b: the item's box from itemBox; lift: how far up (a fraction of the room) it sits on something.
  window.drawSolidInRoom = function (g, R, it, b, lift, rw, rh, DEPTH_K) {
    const sc = b.sc, turn = ((it.r || 0) % 4 + 4) % 4, fl = it.f === -1 ? -1 : 1;
    const turnP = ([x, y, z]) => { x *= fl; for (let i = 0; i < turn; i++) { const t = x; x = -z; z = t; } return [x, y, z]; };
    const toRoom = (p) => { const [x, y, z] = turnP(p); return [b.uc + x * sc / rw, 1 - lift - y * sc / rh, b.zc - z * sc / rw / DEPTH_K]; };
    const cp = Math.cos(.38), sp = Math.sin(.38), custom = { rot: (p) => { const [x, y, z] = turnP(p); return [x, y * cp - z * sp, y * sp + z * cp]; }, proj: (p) => { const [u, v, z] = toRoom(p); return R.P(u, v, z); } };
    const S = T3.Scene(0, 0, 1, custom); ITEMS4[it.k](S, it); S.draw(g, 0, 0);
  };
})();
