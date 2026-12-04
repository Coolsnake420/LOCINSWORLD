// The houses from outside, version 2: bigger next to the playground, with more depth and more personality.
// Each style keeps its door in the middle of its base (that's where creatures go in and out).
// Loaded after furniture.js; replaces the house drawings in HOUSE_STYLES and FURNITURE.house.

const HSC = 1.7;   // houses are drawn in their old units and shown this much bigger

function hRound(ctx, x, y, w, h, r) { fRound(ctx, x, y, w, h, r); }
function hShape(ctx, fill, lw = 1.4) { fShape(ctx, fill, lw); }
function hPoly(ctx, pts) { ctx.beginPath(); pts.forEach(([a, b], i) => (i ? ctx.lineTo(a, b) : ctx.moveTo(a, b))); ctx.closePath(); }
function hGlow(ctx, x, y, r, a) { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(255,196,110,${a})`); g.addColorStop(1, 'rgba(255,196,110,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); }
function hSmoke(ctx, x, y, t, n = 5) { for (let i = 0; i < n; i++) { const k = (t * 0.22 + i / n) % 1; ctx.globalAlpha = 0.5 * (1 - k); ctx.fillStyle = '#ece8f2'; ctx.beginPath(); ctx.arc(x + Math.sin(k * 6 + i) * 4 + k * 12, y - k * 40, 2.5 + k * 7, 0, Math.PI * 2); ctx.fill(); } ctx.globalAlpha = 1; }
// a little lantern on a bracket, warm when lit
function hLantern(ctx, x, y, lit, t) {
  // a little wall lantern: a curled iron bracket, a peaked cap with a ring, four glass panes in a frame, a candle inside
  const L = F.line; ctx.save(); ctx.lineCap = 'round';
  ctx.strokeStyle = '#2a2a30'; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(x - 7, y - 7); ctx.lineTo(x - 7, y - 1); ctx.moveTo(x - 7, y - 5); ctx.quadraticCurveTo(x - 1, y - 8, x, y - 5); ctx.stroke();
  ctx.lineWidth = .8; ctx.beginPath(); ctx.arc(x - 4.4, y - 3.2, 1.3, 0, 5); ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y - 6, 1.1, 0, 7); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x - 4.2, y - 1); ctx.lineTo(x, y - 4.6); ctx.lineTo(x + 4.2, y - 1); ctx.closePath(); ctx.fillStyle = '#2f2c36'; ctx.fill(); ctx.strokeStyle = L; ctx.lineWidth = .7; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x - 3.4, y - .6); ctx.lineTo(x - 2.8, y + 7.4); ctx.lineTo(x + 2.8, y + 7.4); ctx.lineTo(x + 3.4, y - .6); ctx.closePath();
  ctx.fillStyle = lit ? fGrad(ctx, 0, y, 0, y + 8, [[0, '#fff6d8'], [1, '#ffb867']]) : fGrad(ctx, x - 3, 0, x + 3, 0, [[0, '#8fa6b8'], [.5, '#c9d8e4'], [1, '#6a7f90']]); ctx.fill();
  // the candle and its flame
  ctx.fillStyle = '#f3ead8'; ctx.fillRect(x - .9, y + 3.4, 1.8, 3.4);
  if (lit) { const f = Math.sin(t * 9) * .3; ctx.fillStyle = '#ff9a3a'; ctx.beginPath(); ctx.ellipse(x + f * .4, y + 2.2, .9, 1.6 + f, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#fff4c0'; ctx.beginPath(); ctx.ellipse(x, y + 2.6, .45, .8, 0, 0, 7); ctx.fill(); }
  else { ctx.strokeStyle = '#2a2a30'; ctx.lineWidth = .5; ctx.beginPath(); ctx.moveTo(x, y + 3.4); ctx.lineTo(x, y + 2.6); ctx.stroke(); }
  ctx.strokeStyle = '#2a2a30'; ctx.lineWidth = .8; ctx.beginPath(); ctx.moveTo(x - 3.4, y - .6); ctx.lineTo(x - 2.8, y + 7.4); ctx.lineTo(x + 2.8, y + 7.4); ctx.lineTo(x + 3.4, y - .6); ctx.closePath(); ctx.moveTo(x, y - .6); ctx.lineTo(x, y + 7.4); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.fillRect(x - 2.4, y + .3, .7, 4.4);
  ctx.fillStyle = '#2f2c36'; ctx.fillRect(x - 3.6, y + 7.2, 7.2, 1.3); ctx.beginPath(); ctx.moveTo(x - 1.6, y + 8.5); ctx.lineTo(x, y + 10); ctx.lineTo(x + 1.6, y + 8.5); ctx.fill();
  ctx.restore();
  if (lit) hGlow(ctx, x, y + 4, 26 + Math.sin(t * 7) * 1.2, 0.38);
}
// a mailbox on a post, flag up when there's something in it
function hMailbox(ctx, x, y, col = '#d6455d') {
  ctx.fillStyle = '#6b4a32'; ctx.fillRect(x - 1.5, y - 22, 3, 22); ctx.strokeStyle = F.line; ctx.lineWidth = 0.8; ctx.strokeRect(x - 1.5, y - 22, 3, 22);
  ctx.beginPath(); ctx.moveTo(x - 8, y - 22); ctx.lineTo(x - 8, y - 30); ctx.arc(x - 3, y - 30, 5, Math.PI, 0); ctx.lineTo(x + 2, y - 22); ctx.closePath(); hShape(ctx, col, 1);
  ctx.fillStyle = '#f2c14e'; ctx.fillRect(x + 2, y - 33, 1.4, 7); ctx.fillRect(x + 3.4, y - 33, 4, 2.6);
  ctx.save(); ctx.translate(x - 9, y - 27); ctx.rotate(-0.3); ctx.fillStyle = '#f6efe2'; ctx.fillRect(-4, -2, 6, 4); ctx.restore();
}
function hPotPlant(ctx, x, y, s = 1, pot = '#c26a43', bloom = null) {
  ctx.beginPath(); ctx.moveTo(x - 4.5 * s, y - 7 * s); ctx.lineTo(x + 4.5 * s, y - 7 * s); ctx.lineTo(x + 3.5 * s, y); ctx.lineTo(x - 3.5 * s, y); ctx.closePath(); hShape(ctx, pot, 0.8);
  fBush(ctx, x, y - 8 * s, 6 * s, ['#2b6440', '#3f8a57', '#6db07a'], bloom, Math.round(x));
}

// ---------------------------------------------------------------- THE CABIN
// A little timber A-frame seen a touch from the side: the gable front, the roof running back with
// patchwork shingles (a few bright ones he fixed himself), a lit side window, firewood, a mailbox,
// potted plants by the door and a lantern. A snake-shaped weathervane spins on the chimney.
function drawCabin2(ctx, x, y, t = 0, lit = true) {
  fShadow(ctx, x + 10, y + 1, 84);
  ctx.save(); ctx.translate(x, y);
  // side wall going back to the right
  hPoly(ctx, [[48, 0], [48, -44], [74, -58], [74, -14]]); hShape(ctx, fGrad(ctx, 48, 0, 74, 0, [[0, '#9c7048'], [1, '#7c5434']]));
  ctx.save(); hPoly(ctx, [[48, 0], [48, -44], [74, -58], [74, -14]]); ctx.clip(); ctx.strokeStyle = 'rgba(60,35,20,.4)'; ctx.lineWidth = 0.8; for (let i = 1; i < 10; i++) { ctx.beginPath(); ctx.moveTo(48, -i * 6); ctx.lineTo(74, -i * 6 - 14); ctx.stroke(); } ctx.restore();
  hPoly(ctx, [[56, -18], [56, -34], [67, -40], [67, -24]]); hShape(ctx, lit ? fGrad(ctx, 56, -40, 67, -18, [[0, '#ffe7b0'], [1, '#ffaa55']]) : '#2d2a3c', 1.1);
  ctx.strokeStyle = '#5e3b25'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(61.5, -21); ctx.lineTo(61.5, -37); ctx.stroke(); if (lit) hGlow(ctx, 62, -29, 22, 0.25);
  // firewood stacked against the side
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4 - r; c++) { const lx = 54 + c * 5.4 + r * 2.7, ly = -3 - r * 4.6; ctx.beginPath(); ctx.arc(lx, ly, 2.6, 0, Math.PI * 2); hShape(ctx, '#c08a5a', 0.7); ctx.fillStyle = '#8a5a3b'; ctx.beginPath(); ctx.arc(lx, ly, 1.1, 0, Math.PI * 2); ctx.fill(); }
  // the roof plane running back: patchwork shingles
  const roofP = [[0, -98], [58, -38], [86, -52], [28, -112]];
  hPoly(ctx, roofP); hShape(ctx, '#23222b', 1.6);
  ctx.save(); hPoly(ctx, roofP); ctx.clip();
  const sh = ['#2c2b36', '#34323f', '#23222b', '#3b3946'], pop = ['#ff6a00', '#ff2fd2', '#39c9a7', '#f2c14e'];
  for (let r = 0; r < 14; r++) for (let c = 0; c < 8; c++) { const u = c / 8 + (r % 2) * 0.06, v = r / 14, px = 0 + u * 28 + v * 58, py = -98 - u * 14 + v * 60; const pk = (r * 7 + c * 13) % 23 === 0;
    ctx.fillStyle = pk ? pop[(r + c) % 4] : sh[(r * 3 + c) % 4]; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + 3.6, py - 1.8); ctx.lineTo(px + 7.6, py + 2.5); ctx.lineTo(px + 4, py + 4.3); ctx.closePath(); ctx.fill(); }
  ctx.restore();
  ctx.strokeStyle = 'rgba(200,210,255,.45)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(2, -100); ctx.lineTo(30, -114); ctx.stroke();
  // moss along the eave
  for (let i = 0; i < 9; i++) { const u = i / 8; fBush(ctx, 58 + u * 28, -38 - u * 14 - 1, 2.6 + (i % 3), ['#2b6440', '#3f8a57', '#7fb069'], null, i); }
  // chimney with a snake weathervane
  hRound(ctx, 44, -102, 11, 30, 1.5); hShape(ctx, F.red, 1.3); ctx.strokeStyle = 'rgba(80,20,25,.45)'; ctx.lineWidth = 0.7; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(44, -98 + i * 5); ctx.lineTo(55, -98 + i * 5); ctx.stroke(); }
  hRound(ctx, 42, -105, 15, 4.5, 1.5); hShape(ctx, '#7c2328', 1.2);
  ctx.strokeStyle = F.line; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(49.5, -105); ctx.lineTo(49.5, -122); ctx.stroke();
  { const a = Math.sin(t * 0.6) * 0.9; ctx.save(); ctx.translate(49.5, -122); ctx.scale(Math.cos(a), 1); ctx.strokeStyle = '#2a2a30'; ctx.lineWidth = 2; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-9, 0); ctx.bezierCurveTo(-5, -5, -1, 4, 3, -1); ctx.quadraticCurveTo(6, -4, 9, -2); ctx.stroke(); ctx.fillStyle = `rgb(${F.glow})`; ctx.beginPath(); ctx.arc(8.6, -2.2, 1.3, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
  hSmoke(ctx, 50, -110, t);
  // the front gable
  hPoly(ctx, [[-48, 0], [-48, -44], [0, -92], [48, -44], [48, 0]]); hShape(ctx, fGrad(ctx, -48, 0, 48, 0, [[0, '#c28f5e'], [0.5, '#ddb07c'], [1, '#b58252']]));
  ctx.save(); hPoly(ctx, [[-48, 0], [-48, -44], [0, -92], [48, -44], [48, 0]]); ctx.clip(); ctx.strokeStyle = 'rgba(90,55,30,0.32)'; ctx.lineWidth = 0.8; for (let i = 1; i < 13; i++) { const yy = -i * 7.2; ctx.beginPath(); ctx.moveTo(-50, yy); ctx.lineTo(50, yy); ctx.stroke(); }
  ctx.fillStyle = 'rgba(90,55,30,0.18)'; for (let i = 0; i < 26; i++) { const kx = ((i * 37) % 90) - 45, ky = -((i * 53) % 86); ctx.beginPath(); ctx.ellipse(kx, ky, 1.6, 0.8, 0, 0, Math.PI * 2); ctx.fill(); } ctx.restore();
  // roof edge over the gable, with a row of pennants
  hPoly(ctx, [[-58, -38], [0, -100], [58, -38], [50, -35], [0, -88], [-50, -35]]); hShape(ctx, fGrad(ctx, 0, -100, 0, -35, [[0, '#4a4c63'], [0.4, '#16151c'], [1, '#08080b']]));
  ctx.strokeStyle = F.red; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(-50, -35.5); ctx.lineTo(0, -87.5); ctx.lineTo(50, -35.5); ctx.stroke();
  for (let i = 0; i < 11; i++) { const u = (i + 0.5) / 11, px = -44 + u * 88, py = -40 - (1 - Math.abs(u - 0.5) * 2) * 42 + 4; ctx.fillStyle = ['#ff2fd2', '#ff6a00', '#ffe600', '#39ff14', '#00e5ff', '#8a5cff'][i % 6]; ctx.beginPath(); ctx.moveTo(px - 2.6, py); ctx.lineTo(px + 2.6, py); ctx.lineTo(px, py + 5); ctx.fill(); }
  // round attic window with a flower box below
  ctx.beginPath(); ctx.arc(0, -60, 10, 0, Math.PI * 2); hShape(ctx, lit ? fGrad(ctx, 0, -70, 0, -50, [[0, '#ffe7b0'], [1, '#ffb867']]) : '#2d2a3c', 1.5);
  ctx.strokeStyle = F.woodDark; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(-10, -60); ctx.lineTo(10, -60); ctx.moveTo(0, -70); ctx.lineTo(0, -50); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, -60, 11.5, 0, Math.PI * 2); ctx.strokeStyle = '#f2e6cf'; ctx.lineWidth = 2.6; ctx.stroke();
  if (lit) hGlow(ctx, 0, -60, 40, 0.3);
  hRound(ctx, -13, -48, 26, 5, 1.5); hShape(ctx, '#8a5a3b', 1); for (let i = 0; i < 6; i++) { ctx.fillStyle = ['#ff6a8a', '#f2c14e', '#ffffff'][i % 3]; ctx.beginPath(); ctx.arc(-10 + i * 4, -49.5, 1.8, 0, Math.PI * 2); ctx.fill(); }
  // front windows either side of the door, with shutters
  [-32, 22].forEach((wx) => { hRound(ctx, wx, -34, 12, 13, 1.5); hShape(ctx, lit ? fGrad(ctx, 0, -34, 0, -21, [[0, '#ffe7b0'], [1, '#ffaa55']]) : '#2d2a3c', 1.1);
    ctx.strokeStyle = F.woodDark; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(wx + 6, -34); ctx.lineTo(wx + 6, -21); ctx.moveTo(wx, -27.5); ctx.lineTo(wx + 12, -27.5); ctx.stroke();
    [wx - 5, wx + 13].forEach((sx) => { hRound(ctx, sx, -35, 4.5, 15, 1); hShape(ctx, '#2d6669', 0.9); ctx.fillStyle = '#1b4547'; ctx.fillRect(sx + 1.4, -30, 1.6, 4); });
    if (lit) hGlow(ctx, wx + 6, -27, 22, 0.22); });
  // door: round top, little round window, a wreath
  ctx.beginPath(); ctx.moveTo(-13, 0); ctx.lineTo(-13, -24); ctx.arc(0, -24, 13, Math.PI, 0); ctx.lineTo(13, 0); ctx.closePath(); hShape(ctx, fGrad(ctx, -13, 0, 13, 0, [[0, '#1b4547'], [0.5, '#2d6669'], [1, '#1b4547']]));
  ctx.strokeStyle = 'rgba(10,30,30,0.45)'; ctx.lineWidth = 0.8; for (const dx of [-6, 0, 6]) { ctx.beginPath(); ctx.moveTo(dx, -33 + Math.abs(dx) * 0.4); ctx.lineTo(dx, -1); ctx.stroke(); }
  ctx.beginPath(); ctx.arc(0, -25, 4, 0, Math.PI * 2); hShape(ctx, lit ? '#ffd38a' : '#3a3448', 0.9);
  ctx.fillStyle = F.brassLight; ctx.beginPath(); ctx.arc(8, -13, 1.6, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#3f8a57'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.arc(0, -25, 7, 0, Math.PI * 2); ctx.stroke(); ctx.fillStyle = '#d6455d'; [0, 2.1, 4.2].forEach((a) => { ctx.beginPath(); ctx.arc(Math.cos(a) * 7, -25 + Math.sin(a) * 7, 1.1, 0, Math.PI * 2); ctx.fill(); });
  // step and doormat
  hRound(ctx, -18, -3, 36, 4, 1.5); hShape(ctx, '#9a9086', 1); hRound(ctx, -11, -4.5, 22, 3, 1); hShape(ctx, F.red, 0.8);
  // lantern by the door, plants and a mailbox
  hLantern(ctx, 46, -40, lit, t);
  hPotPlant(ctx, -21, 0, 1.1, '#c26a43', ['#ff6a8a', '#ffffff']); hPotPlant(ctx, 21, 0, 0.9, '#2f6f73', ['#f2c14e']);
  hMailbox(ctx, -62, 2);
  ctx.restore();
}

// ---------------------------------------------------------------- extras on the other houses
function decorRuin(ctx, x, y, t, lit) { ctx.save(); ctx.translate(x, y); hMailbox(ctx, -112, 2, '#2f6f73'); hPotPlant(ctx, 34, 0, 1, '#d9d4cb', ['#ff2fd2']); ctx.restore(); }
function decorBurrow(ctx, x, y, t, lit) { ctx.save(); ctx.translate(x, y); hLantern(ctx, -28, -38, lit, t); hMailbox(ctx, 104, 2, '#c65a2e');
  for (let i = 0; i < 5; i++) { const mx = -90 + i * 9 + (i % 2) * 3, my = 0; ctx.fillStyle = '#f6efe2'; ctx.fillRect(mx - 1, my - 5, 2, 5); ctx.beginPath(); ctx.ellipse(mx, my - 5, 4, 2.6, 0, Math.PI, 0); ctx.fillStyle = i % 2 ? '#d6455d' : '#ff9a3c'; ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(mx - 1.5, my - 6, .7, 0, 7); ctx.arc(mx + 1.5, my - 6.4, .6, 0, 7); ctx.fill(); }
  ctx.restore(); }
function decorLookout(ctx, x, y, t, lit) { ctx.save(); ctx.translate(x, y); hLantern(ctx, 18, -36, lit, t); hMailbox(ctx, -36, 2, '#7a3cc4');
  // a flag on the roof and lit windows
  ctx.strokeStyle = F.line; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(0, -162); ctx.lineTo(0, -186); ctx.stroke(); const fl = Math.sin(t * 3) * 2; ctx.beginPath(); ctx.moveTo(0, -186); ctx.quadraticCurveTo(8, -186 + fl, 16, -182 + fl); ctx.lineTo(0, -177); ctx.closePath(); hShape(ctx, fGrad(ctx, 0, 0, 16, 0, [[0, '#ff2fd2'], [1, '#ff6a00']]), 1);
  if (lit) [[-7, -100], [-7, -64]].forEach(([wx, wy]) => hGlow(ctx, wx, wy, 18, .25));
  ctx.restore(); }

// ---------------------------------------------------------------- swap them in, scaled up
(function () {
  if (typeof HOUSE_STYLES === 'undefined') return;
  const wrap = (fn, extra) => function (ctx, x, y, t = 0, lit = true) { ctx.save(); ctx.translate(x, y); ctx.scale(HSC, HSC); fn(ctx, 0, 0, t, lit); if (extra) extra(ctx, 0, 0, t, lit); ctx.restore(); };
  const base = { cabin: [drawCabin2, null, 150, 126], ruin: [HOUSE_STYLES.ruin.draw, decorRuin], burrow: [HOUSE_STYLES.burrow.draw, decorBurrow], lookout: [HOUSE_STYLES.lookout.draw, decorLookout] };
  Object.entries(base).forEach(([k, [fn, extra, w, h]]) => { const H = HOUSE_STYLES[k]; H.draw = wrap(fn, extra); H.w = (w || H.w) * HSC; H.h = (h || H.h) * HSC; H.v2 = true; });
  if (typeof FURNITURE !== 'undefined' && FURNITURE.house) { FURNITURE.house.draw = HOUSE_STYLES.cabin.draw; FURNITURE.house.w = HOUSE_STYLES.cabin.w; FURNITURE.house.h = HOUSE_STYLES.cabin.h; FURNITURE.house.perches = [{ x1: -12 * HSC, x2: 12 * HSC, y: 0, kind: 'door' }]; }
})();
