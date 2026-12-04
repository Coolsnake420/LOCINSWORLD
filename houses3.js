// Three more homes: a white farmhouse with a wraparound porch, a city brownstone with a stoop, and a
// concrete condo that floats at the very top of your screen. The condo's front door is a tiny elevator
// down on the floor; the lift between them is invisible.
// Loaded after houses2.js, interior.js and dreamy.js. Drawn in the old house units, shown HSC bigger.

// ---------------------------------------------------------------- little helpers
function h3Win(ctx, x, y, w, h, lit, frame = '#f6f2ea', bars = 1, arch = false) {
  ctx.beginPath(); if (arch) { ctx.moveTo(x, y + h); ctx.lineTo(x, y + w / 2); ctx.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0); ctx.lineTo(x + w, y + h); ctx.closePath(); } else hRound(ctx, x, y, w, h, 1);
  hShape(ctx, lit ? fGrad(ctx, 0, y, 0, y + h, [[0, '#ffe9b8'], [1, '#ffab5a']]) : fGrad(ctx, 0, y, 0, y + h, [[0, '#3c4660'], [1, '#232838']]), 1);
  if (!lit) { ctx.strokeStyle = 'rgba(255,255,255,.28)'; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(x + w * .25, y + h * .75); ctx.lineTo(x + w * .7, y + h * .2); ctx.stroke(); }
  ctx.strokeStyle = frame; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(x + w / 2, y + (arch ? w * .15 : 0)); ctx.lineTo(x + w / 2, y + h);
  for (let i = 1; i <= bars; i++) { const yy = y + h * i / (bars + 1); ctx.moveTo(x, yy); ctx.lineTo(x + w, yy); } ctx.stroke();
  if (lit) hGlow(ctx, x + w / 2, y + h / 2, w * 1.6, 0.2);
}
function h3Flowers(ctx, x, y, w, cols) { hRound(ctx, x, y, w, 3.6, 1); hShape(ctx, '#6b4a32', 0.8); for (let i = 0; i < Math.floor(w / 3.4); i++) { ctx.fillStyle = i % 2 ? '#3f8a57' : cols[i % cols.length]; ctx.beginPath(); ctx.arc(x + 2 + i * 3.4, y - 0.8 - (i % 3) * 0.6, 1.6, 0, 7); ctx.fill(); } }

// ---------------------------------------------------------------- THE FARMHOUSE
// White clapboard, a green standing-seam roof with two dormers, a porch all the way across with a swing,
// a rocking chair and sunflowers, and a little windmill spinning out the side.
function drawFarmhouse(ctx, x, y, t = 0, lit = true) {
  fShadow(ctx, x + 8, y + 1, 112);
  ctx.save(); ctx.translate(x, y);
  // windmill out to the right
  { const wx = 90; ctx.strokeStyle = '#8a8f96'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(wx - 9, 0); ctx.lineTo(wx - 2, -104); ctx.moveTo(wx + 9, 0); ctx.lineTo(wx + 2, -104);
    for (let i = 0; i < 7; i++) { const a = -i * 15, b = -(i + 1) * 15, wa = 9 - i * 1, wb = 9 - (i + 1) * 1; ctx.moveTo(wx - wa, a); ctx.lineTo(wx + wb, b); ctx.moveTo(wx + wa, a); ctx.lineTo(wx - wb, b); } ctx.stroke();
    hRound(ctx, wx - 4, -110, 8, 7, 1.5); hShape(ctx, '#c9474f', 1);
    ctx.save(); ctx.translate(wx, -106); ctx.rotate(t * 1.4); for (let i = 0; i < 12; i++) { ctx.rotate(Math.PI / 6); ctx.beginPath(); ctx.moveTo(1.5, -1); ctx.lineTo(17, -3); ctx.lineTo(17, 2.5); ctx.lineTo(1.5, 1); ctx.closePath(); hShape(ctx, i % 2 ? '#f2f2ee' : '#dfe3e6', 0.6); } ctx.beginPath(); ctx.arc(0, 0, 2.6, 0, 7); hShape(ctx, '#3a3a40', 0.8); ctx.restore();
    ctx.beginPath(); ctx.moveTo(wx + 2, -106); ctx.lineTo(wx + 16, -104); ctx.lineTo(wx + 16, -112); ctx.closePath(); hShape(ctx, '#c9474f', 0.8); }
  // side wing going back on the right
  hPoly(ctx, [[56, 0], [56, -64], [74, -74], [74, -12]]); hShape(ctx, fGrad(ctx, 56, 0, 74, 0, [[0, '#d9d3c6'], [1, '#bdb6a8']]));
  ctx.save(); hPoly(ctx, [[56, 0], [56, -64], [74, -74], [74, -12]]); ctx.clip(); ctx.strokeStyle = 'rgba(90,80,70,.3)'; ctx.lineWidth = 0.7; for (let i = 1; i < 14; i++) { ctx.beginPath(); ctx.moveTo(56, -i * 5); ctx.lineTo(74, -i * 5 - 10); ctx.stroke(); } ctx.restore();
  // the roof: a big green standing-seam slab, a stone chimney, two dormers
  const roof = [[-66, -60], [66, -60], [74, -70], [48, -104], [-48, -104]];
  hRound(ctx, 30, -120, 12, 30, 1); hShape(ctx, fGrad(ctx, 30, 0, 42, 0, [[0, '#a59d8f'], [1, '#867f73']]), 1.2); ctx.fillStyle = 'rgba(60,55,50,.35)'; for (let i = 0; i < 6; i++) ctx.fillRect(30 + (i % 2) * 5, -116 + i * 4.5, 5, 0.8);
  hRound(ctx, 28.5, -123, 15, 4, 1); hShape(ctx, '#6f685e', 1); hSmoke(ctx, 36, -126, t, 4);
  hPoly(ctx, roof); hShape(ctx, fGrad(ctx, 0, -104, 0, -60, [[0, '#3f7a68'], [1, '#2a5a4c']]), 1.5);
  ctx.save(); hPoly(ctx, roof); ctx.clip(); for (let i = -64; i < 74; i += 5) { ctx.strokeStyle = 'rgba(15,40,32,.55)'; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(i, -60); ctx.lineTo(i * 0.73, -104); ctx.stroke(); ctx.strokeStyle = 'rgba(190,240,220,.22)'; ctx.lineWidth = 0.6; ctx.beginPath(); ctx.moveTo(i + 1, -60); ctx.lineTo(i * 0.73 + 0.8, -104); ctx.stroke(); } ctx.restore();
  ctx.strokeStyle = 'rgba(210,255,235,.4)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-48, -104); ctx.lineTo(48, -104); ctx.stroke();
  [-26, 26].forEach((dx) => { hPoly(ctx, [[dx - 12, -66], [dx - 12, -84], [dx, -96], [dx + 12, -84], [dx + 12, -66]]); hShape(ctx, '#f3efe6', 1.2);
    hPoly(ctx, [[dx - 15, -83], [dx, -99], [dx + 15, -83], [dx + 12, -82], [dx, -95], [dx - 12, -82]]); hShape(ctx, '#2a5a4c', 1); h3Win(ctx, dx - 6.5, -84, 13, 15, lit, '#f6f2ea', 1); });
  // the clapboard front
  hRound(ctx, -60, -62, 116, 62, 0); hShape(ctx, fGrad(ctx, -60, 0, 56, 0, [[0, '#ece7dc'], [0.5, '#f8f5ee'], [1, '#e2ddd0']]), 1.4);
  ctx.save(); hRound(ctx, -60, -62, 116, 62, 0); ctx.clip(); for (let yy = -58; yy < 0; yy += 4.2) { ctx.fillStyle = 'rgba(120,110,95,.22)'; ctx.fillRect(-60, yy, 116, 1); ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.fillRect(-60, yy + 1, 116, 0.6); } ctx.restore();
  ctx.fillStyle = '#f8f5ee'; ctx.fillRect(-62, -62, 4, 62); ctx.fillRect(54, -62, 4, 62);
  // upstairs windows with black shutters
  [-44, -7, 30].forEach((wx) => { h3Win(ctx, wx, -57, 13, 16, lit); [wx - 5, wx + 13].forEach((sx) => { hRound(ctx, sx, -58, 5, 18, 0.6); hShape(ctx, '#23262b', 0.7); ctx.fillStyle = 'rgba(255,255,255,.15)'; for (let i = 0; i < 5; i++) ctx.fillRect(sx + 1, -56 + i * 3.4, 3, 0.7); }); });
  // porch roof running across
  hPoly(ctx, [[-70, -36], [70, -36], [66, -42], [-66, -42]]); hShape(ctx, '#2a5a4c', 1.2);
  ctx.fillStyle = '#f3efe6'; ctx.fillRect(-70, -36, 140, 3); ctx.strokeStyle = F.line; ctx.lineWidth = 0.8; ctx.strokeRect(-70, -36, 140, 3);
  // downstairs: windows, the door with a screen door and transom
  [-46, 28].forEach((wx) => { h3Win(ctx, wx, -30, 16, 20, lit, '#f6f2ea', 1); [wx - 5, wx + 16].forEach((sx) => { hRound(ctx, sx, -31, 5, 22, 0.6); hShape(ctx, '#23262b', 0.7); }); });
  hRound(ctx, -11, -33, 22, 4, 0.6); hShape(ctx, lit ? '#ffd38a' : '#3c4660', 0.8);
  hRound(ctx, -10, -28, 20, 28, 1); hShape(ctx, fGrad(ctx, -10, 0, 10, 0, [[0, '#9e2f33'], [0.5, '#c9474f'], [1, '#9e2f33']]), 1.2);
  ctx.strokeStyle = 'rgba(60,15,20,.45)'; ctx.lineWidth = 0.8; ctx.strokeRect(-7, -25, 14, 9); ctx.strokeRect(-7, -13, 14, 10);
  ctx.fillStyle = F.brassLight; ctx.beginPath(); ctx.arc(6.5, -13, 1.4, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(40,40,45,.55)'; ctx.lineWidth = 0.6; ctx.strokeRect(-10.5, -28.5, 21, 28);
  // posts, rails and the deck
  hRound(ctx, -72, -6, 144, 6, 1); hShape(ctx, fGrad(ctx, 0, -6, 0, 0, [[0, '#b99a78'], [1, '#8a6a4c']]), 1.1);
  for (const px of [-66, -36, 36, 66]) { hRound(ctx, px - 2, -36, 4, 30, 0.5); hShape(ctx, '#f8f5ee', 0.8); }
  [[-66, -36], [-36, -14], [14, 36], [36, 66]].forEach(([a, b]) => { ctx.fillStyle = '#f8f5ee'; ctx.fillRect(a, -18, b - a, 2); ctx.fillRect(a, -8, b - a, 1.6); ctx.strokeStyle = F.line; ctx.lineWidth = 0.5; ctx.strokeRect(a, -18, b - a, 2); for (let xx = a + 3; xx < b - 1; xx += 3.5) { ctx.fillStyle = '#f8f5ee'; ctx.fillRect(xx, -16, 1.2, 8); } });
  // steps
  for (let i = 0; i < 2; i++) { hRound(ctx, -14 - i * 3, -4 + i * 2.5, 28 + i * 6, 3, 0.6); hShape(ctx, '#c9b49a', 0.7); }
  // the porch swing (left) and a rocking chair (right)
  { const sw = Math.sin(t * 1.6) * 2.2; ctx.strokeStyle = '#555'; ctx.lineWidth = 0.6; ctx.beginPath(); ctx.moveTo(-60, -36); ctx.lineTo(-60 + sw, -22); ctx.moveTo(-44, -36); ctx.lineTo(-44 + sw, -22); ctx.stroke(); hRound(ctx, -62 + sw, -23, 20, 3, 1); hShape(ctx, '#8a5a3b', 0.7); hRound(ctx, -62 + sw, -28, 20, 5, 1); hShape(ctx, '#b07a52', 0.7); ctx.fillStyle = '#e9c46a'; ctx.beginPath(); ctx.arc(-56 + sw, -25, 2.2, 0, 7); ctx.fill(); }
  { const rk = Math.sin(t * 1.2) * 0.08; ctx.save(); ctx.translate(48, -6); ctx.rotate(rk); ctx.strokeStyle = '#6b4a32'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(-6, -1); ctx.quadraticCurveTo(0, 1.5, 7, -1); ctx.moveTo(-4, 0); ctx.lineTo(-4, -8); ctx.lineTo(5, -8); ctx.lineTo(5, 0); ctx.moveTo(-4, -8); ctx.lineTo(-6, -20); ctx.stroke(); ctx.restore(); }
  // sunflowers and a pumpkin
  for (let i = 0; i < 4; i++) { const sx = -80 + i * 4.5, sh = 26 + (i % 2) * 8; ctx.strokeStyle = '#3f7a4c'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(sx, 0); ctx.lineTo(sx + 1, -sh); ctx.stroke(); ctx.fillStyle = '#3f8a57'; ctx.beginPath(); ctx.ellipse(sx + 3, -sh * 0.5, 3, 1.4, -0.4, 0, 7); ctx.fill();
    ctx.fillStyle = '#f2c14e'; for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2 + Math.sin(t + i) * 0.1; ctx.beginPath(); ctx.ellipse(sx + 1 + Math.cos(a) * 3.6, -sh + Math.sin(a) * 3.6, 2, 1, a, 0, 7); ctx.fill(); } ctx.beginPath(); ctx.arc(sx + 1, -sh, 2.2, 0, 7); hShape(ctx, '#5a3b24', 0.6); }
  ctx.beginPath(); ctx.ellipse(22, -2.6, 4.6, 3, 0, 0, 7); hShape(ctx, '#ff8a2a', 0.8); ctx.strokeStyle = '#3f7a4c'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(22, -5.4); ctx.lineTo(23, -7.4); ctx.stroke();
  hLantern(ctx, 18, -32, lit, t);
  hMailbox(ctx, -98, 2, '#2a5a4c');
  ctx.restore();
}

// ---------------------------------------------------------------- THE BROWNSTONE
// Three floors of brown stone with a heavy cornice, tall arched parlour windows, a stoop with iron rails up to
// the parlour door, and a garden-level door tucked under it in the middle (that's the one he uses).
function drawBrownstone(ctx, x, y, t = 0, lit = true) {
  fShadow(ctx, x, y + 1, 92);
  ctx.save(); ctx.translate(x, y);
  // a street tree in its pit on the left
  ctx.strokeStyle = '#5a3b24'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-70, 0); ctx.quadraticCurveTo(-72, -40, -68, -78); ctx.stroke(); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-69, -55); ctx.lineTo(-60, -70); ctx.moveTo(-70, -46); ctx.lineTo(-80, -60); ctx.stroke();
  for (let i = 0; i < 9; i++) fBush(ctx, -70 + Math.cos(i * 1.9) * 12, -86 + Math.sin(i * 2.3) * 10, 8 + (i % 3) * 2, ['#2f6440', '#4c8f5c', '#86c47a'], null, i + 3);
  ctx.fillStyle = '#4a4440'; ctx.fillRect(-78, -1.5, 16, 2);
  // side wall going back
  hPoly(ctx, [[50, 0], [50, -176], [62, -182], [62, -8]]); hShape(ctx, fGrad(ctx, 50, 0, 62, 0, [[0, '#5e3727'], [1, '#4a2a1d']]));
  // the stone front
  const stone = fGrad(ctx, -50, 0, 50, 0, [[0, '#6f402d'], [0.5, '#875139'], [1, '#6a3c2a']]);
  hRound(ctx, -50, -176, 100, 176, 0); hShape(ctx, stone, 1.4);
  ctx.save(); hRound(ctx, -50, -176, 100, 176, 0); ctx.clip(); ctx.strokeStyle = 'rgba(40,20,12,.32)'; ctx.lineWidth = 0.6; for (let yy = -8, r = 0; yy > -176; yy -= 8, r++) { ctx.beginPath(); ctx.moveTo(-50, yy); ctx.lineTo(50, yy); ctx.stroke(); for (let xx = -50 + (r % 2) * 9; xx < 50; xx += 18) { ctx.beginPath(); ctx.moveTo(xx, yy); ctx.lineTo(xx, yy + 8); ctx.stroke(); } }
  ctx.fillStyle = 'rgba(255,220,190,.06)'; for (let i = 0; i < 40; i++) ctx.fillRect(((i * 37) % 100) - 50, -((i * 53) % 176), 3, 1); ctx.restore();
  // rusticated garden level
  hRound(ctx, -50, -34, 100, 34, 0); hShape(ctx, fGrad(ctx, 0, -34, 0, 0, [[0, '#5e3727'], [1, '#4c2b1e']]), 1.2);
  ctx.strokeStyle = 'rgba(25,12,8,.45)'; ctx.lineWidth = 1; for (const yy of [-25, -16, -7]) { ctx.beginPath(); ctx.moveTo(-50, yy); ctx.lineTo(50, yy); ctx.stroke(); }
  hRound(ctx, -52, -36, 104, 3, 0.5); hShape(ctx, '#9a6a52', 0.8);
  // floor bands
  [-84, -132].forEach((yy) => { hRound(ctx, -52, yy, 104, 3, 0.5); hShape(ctx, '#9a6a52', 0.8); });
  // the cornice
  hRound(ctx, -56, -186, 112, 12, 1); hShape(ctx, fGrad(ctx, 0, -186, 0, -174, [[0, '#3e2a22'], [1, '#2a1c16']]), 1.4);
  ctx.fillStyle = '#5a4034'; for (let i = 0; i < 14; i++) { ctx.fillRect(-52 + i * 7.7, -175, 3.5, 3); } for (const bx of [-54, 50]) { hRound(ctx, bx, -176, 4, 10, 1); hShape(ctx, '#3e2a22', 0.8); }
  ctx.strokeStyle = 'rgba(255,230,210,.25)'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(-56, -185.5); ctx.lineTo(56, -185.5); ctx.stroke();
  // upper windows with stone lintels and flower boxes on the second floor
  [[-170, false], [-124, true]].forEach(([wy, box]) => [-40, -12, 16].forEach((wx) => { hRound(ctx, wx - 2, wy - 3, 28, 4, 0.5); hShape(ctx, '#a87a62', 0.7); h3Win(ctx, wx + 2, wy + 2, 20, 30, lit, '#efe6da', 1); if (box && wx < 16) h3Flowers(ctx, wx + 1, wy + 34, 22, ['#ff6a8a', '#ffffff', '#f2c14e']); }));
  // tall arched parlour windows
  [-42, -18].forEach((wx) => { h3Win(ctx, wx, -78, 18, 36, lit, '#efe6da', 2, true); ctx.strokeStyle = '#a87a62'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(wx + 9, -69, 11, Math.PI, 0); ctx.stroke(); });
  // garden-level windows behind little railings, and the door in the middle
  [-46].forEach((wx) => { h3Win(ctx, wx, -28, 16, 14, lit, '#efe6da', 0); ctx.strokeStyle = '#1d1d22'; ctx.lineWidth = 0.8; for (let i = 0; i <= 6; i++) { ctx.beginPath(); ctx.moveTo(wx - 2 + i * 3.6, -1); ctx.lineTo(wx - 2 + i * 3.6, -10); ctx.stroke(); } ctx.beginPath(); ctx.moveTo(wx - 3, -10); ctx.lineTo(wx + 21, -10); ctx.stroke(); });
  hRound(ctx, -9, -26, 18, 26, 1); hShape(ctx, fGrad(ctx, -9, 0, 9, 0, [[0, '#1d2a24'], [0.5, '#2c4038'], [1, '#1d2a24']]), 1.2);
  ctx.strokeStyle = 'rgba(0,0,0,.4)'; ctx.lineWidth = 0.7; ctx.strokeRect(-6, -23, 12, 9); ctx.strokeRect(-6, -12, 12, 9); ctx.fillStyle = F.brassLight; ctx.beginPath(); ctx.arc(5.5, -12, 1.3, 0, 7); ctx.fill();
  // the stoop: up from the right to the parlour door
  hPoly(ctx, [[12, -40], [40, -40], [70, 0], [40, 0], [12, -2]]); hShape(ctx, fGrad(ctx, 12, 0, 70, 0, [[0, '#7a4632'], [1, '#5e3727']]), 1.2);
  for (let i = 0; i < 9; i++) { const k = i / 9, sx = 40 + k * 30, sy = -40 + k * 40; ctx.fillStyle = '#a07058'; ctx.fillRect(sx - 1, sy, 4.2, 1.6); }
  hRound(ctx, 12, -42, 28, 3, 0.5); hShape(ctx, '#a07058', 0.7);
  // parlour doors under a pediment
  hPoly(ctx, [[14, -84], [26, -92], [38, -84]]); hShape(ctx, '#a87a62', 0.9);
  hRound(ctx, 16, -82, 20, 40, 1); hShape(ctx, fGrad(ctx, 16, 0, 36, 0, [[0, '#3a2016'], [0.5, '#5a3222'], [1, '#3a2016']]), 1.2);
  ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 0.7; ctx.beginPath(); ctx.moveTo(26, -82); ctx.lineTo(26, -42); ctx.stroke(); for (const px of [17.5, 27.5]) { ctx.strokeRect(px, -79, 7, 14); ctx.strokeRect(px, -62, 7, 16); }
  hRound(ctx, 17, -88, 18, 5, 2); hShape(ctx, lit ? '#ffd38a' : '#3c4660', 0.7); ctx.fillStyle = '#f2e6cf'; ctx.font = '600 3.4px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('418', 26, -84.6); ctx.textAlign = 'left';
  // iron rails down the stoop
  ctx.strokeStyle = '#141418'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(40, -56); ctx.lineTo(72, -14); ctx.moveTo(72, -14); ctx.lineTo(72, 0); ctx.stroke(); ctx.lineWidth = 0.7;
  for (let i = 0; i <= 8; i++) { const k = i / 8, sx = 41 + k * 30, sy = -55 + k * 41; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx, sy + 15); ctx.stroke(); }
  ctx.beginPath(); ctx.arc(72, -16, 2.4, 0, 7); ctx.stroke();
  hLantern(ctx, 46, -78, lit, t);
  // bins by the garden gate
  [[-25, '#3a4a40'], [-16.5, '#3a3f4a']].forEach(([bx, c]) => { hRound(ctx, bx - 4, -11, 8, 11, 1); hShape(ctx, c, 0.8); hRound(ctx, bx - 4.6, -12.5, 9.2, 2.2, 1); hShape(ctx, c, 0.7); });
  ctx.restore();
}

// ---------------------------------------------------------------- THE CONDO
// Two drawings: the condo itself (a board-formed concrete cube with walls of glass, a balcony and a little roof
// garden) that hangs at the top of the screen, and the elevator door down on the floor that leads up to it.
const CONDO_SKY = { w: 150, h: 145 };   // the cube's box, in house units
function drawCondoSky(ctx, x, y, t = 0, lit = true, inside = false) {   // x: centre, y: the TOP of the cube
  ctx.save(); ctx.translate(x, y + 104);   // origin at the cube's base centre
  // a soft shadow underneath, as if it's floating
  ctx.fillStyle = 'rgba(10,8,20,.16)'; ctx.beginPath(); ctx.ellipse(4, 10, 60, 5, 0, 0, 7); ctx.fill();
  // side face going back to the right
  hPoly(ctx, [[56, 0], [56, -92], [70, -100], [70, -8]]); hShape(ctx, fGrad(ctx, 56, 0, 70, 0, [[0, '#a7a39c'], [1, '#8d8a84']]));
  ctx.save(); hPoly(ctx, [[56, 0], [56, -92], [70, -100], [70, -8]]); ctx.clip(); ctx.strokeStyle = 'rgba(60,58,55,.25)'; ctx.lineWidth = 0.6; for (let i = 1; i < 12; i++) { ctx.beginPath(); ctx.moveTo(56, -i * 8); ctx.lineTo(70, -i * 8 - 8); ctx.stroke(); } ctx.restore();
  hPoly(ctx, [[-56, -92], [56, -92], [70, -100], [-42, -100]]); hShape(ctx, '#c9c6bf', 1.2);
  // roof garden peeking over the top
  for (let i = 0; i < 9; i++) fBush(ctx, -44 + i * 11 + (i % 2) * 3, -98 - (i % 3), 4 + (i % 3) * 1.6, ['#2f6440', '#4c8f5c', '#9fd18a'], i === 4 ? ['#ff9ad5'] : null, i + 11);
  { const tx = 40; ctx.strokeStyle = '#5a3b24'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(tx, -99); ctx.lineTo(tx, -114); ctx.stroke(); fBush(ctx, tx, -118, 9, ['#2f6440', '#4c8f5c', '#86c47a'], null, 5); }
  // the concrete front, board-formed with tie holes
  const conc = fGrad(ctx, -56, -92, 56, 0, [[0, '#d6d3cc'], [0.6, '#c3c0b9'], [1, '#b3b0a9']]);
  hRound(ctx, -56, -92, 112, 92, 0); hShape(ctx, conc, 1.4);
  ctx.save(); hRound(ctx, -56, -92, 112, 92, 0); ctx.clip();
  for (let yy = -86; yy < 0; yy += 7) { ctx.fillStyle = 'rgba(90,86,80,.14)'; ctx.fillRect(-56, yy, 112, 0.8); }
  ctx.fillStyle = 'rgba(70,66,60,.35)'; for (let r = 0; r < 4; r++) for (let c = 0; c < 8; c++) { ctx.beginPath(); ctx.arc(-50 + c * 14.3, -84 + r * 24, 0.9, 0, 7); ctx.fill(); }
  ctx.fillStyle = 'rgba(80,90,90,.07)'; for (let i = 0; i < 6; i++) ctx.fillRect(-40 + i * 17, -60, 2, 60); ctx.restore();
  // glass: an upstairs strip window and a full-height wall of glass downstairs
  const glass = (gx, gy, gw, gh, cols) => {
    const g = lit || inside ? fGrad(ctx, 0, gy, 0, gy + gh, [[0, '#ffe2a8'], [1, '#ff9f5a']]) : fGrad(ctx, gx, gy, gx + gw, gy + gh, [[0, '#9cc4d8'], [0.45, '#4f7790'], [0.55, '#6f98ae'], [1, '#2f4a5e']]);
    hRound(ctx, gx, gy, gw, gh, 0); hShape(ctx, g, 1.2);
    ctx.save(); hRound(ctx, gx, gy, gw, gh, 0); ctx.clip();
    if (lit || inside) { // things inside: a lamp, a plant, a shelf of books, a hanging chair
      ctx.fillStyle = 'rgba(80,40,20,.45)'; ctx.beginPath(); ctx.ellipse(gx + gw * .2, gy + gh - 4, 6, 8, 0, Math.PI, 0); ctx.fill(); ctx.fillRect(gx + gw * .7, gy + gh * .35, 18, 2); ctx.fillRect(gx + gw * .7, gy + gh * .6, 18, 2);
      ctx.beginPath(); ctx.arc(gx + gw * .45, gy + gh * .55, 6, 0, 7); ctx.fill(); ctx.fillRect(gx + gw * .45 - 0.4, gy, 0.8, gh * .5);
    } else { ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.beginPath(); ctx.moveTo(gx + gw * .1, gy + gh); ctx.lineTo(gx + gw * .3, gy); ctx.lineTo(gx + gw * .38, gy); ctx.lineTo(gx + gw * .18, gy + gh); ctx.fill(); ctx.beginPath(); ctx.moveTo(gx + gw * .55, gy + gh); ctx.lineTo(gx + gw * .68, gy); ctx.lineTo(gx + gw * .71, gy); ctx.lineTo(gx + gw * .58, gy + gh); ctx.fill(); }
    ctx.restore();
    ctx.strokeStyle = '#1d1d22'; ctx.lineWidth = 1.2; ctx.beginPath(); for (let i = 1; i < cols; i++) { const xx = gx + gw * i / cols; ctx.moveTo(xx, gy); ctx.lineTo(xx, gy + gh); } ctx.stroke();
    if (lit || inside) hGlow(ctx, gx + gw / 2, gy + gh / 2, Math.min(gw * .6, 44), 0.22);
  };
  glass(-48, -84, 70, 22, 4);
  hRound(ctx, 28, -84, 20, 22, 0); hShape(ctx, '#2a2a30', 1); ctx.fillStyle = '#ff2fd2'; ctx.font = '700 4px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('PH', 38, -71.5); ctx.textAlign = 'left';
  glass(-48, -52, 96, 46, 5);
  // a slim balcony slab with a glass rail, a chair and a plant
  hRound(ctx, -60, -8, 120, 4, 0.6); hShape(ctx, '#b3b0a9', 1);
  ctx.fillStyle = 'rgba(190,230,245,.35)'; ctx.fillRect(-58, -20, 116, 12); ctx.strokeStyle = 'rgba(30,30,34,.7)'; ctx.lineWidth = 0.9; ctx.strokeRect(-58, -20, 116, 12); ctx.beginPath(); for (let i = 1; i < 6; i++) { ctx.moveTo(-58 + i * 19.3, -20); ctx.lineTo(-58 + i * 19.3, -8); } ctx.stroke();
  hPotPlant(ctx, 48, -8, 1.1, '#ff6a00', null);
  ctx.strokeStyle = '#1d1d22'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(-40, -8); ctx.lineTo(-38, -18); ctx.lineTo(-30, -18); ctx.moveTo(-38, -13); ctx.lineTo(-29, -13); ctx.lineTo(-28, -8); ctx.stroke();
  // little downlights under the slab
  for (const lx of [-40, -10, 20, 48]) { ctx.fillStyle = lit ? 'rgba(255,230,170,.95)' : 'rgba(255,255,255,.5)'; ctx.beginPath(); ctx.arc(lx, -3.6, 1, 0, 7); ctx.fill(); if (lit) { const g = ctx.createLinearGradient(0, -3, 0, 14); g.addColorStop(0, 'rgba(255,220,150,.28)'); g.addColorStop(1, 'rgba(255,220,150,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(lx - 1, -3); ctx.lineTo(lx + 1, -3); ctx.lineTo(lx + 6, 14); ctx.lineTo(lx - 6, 14); ctx.fill(); } }
  ctx.restore();
}
// the elevator door on the floor: a little concrete portal with steel doors that slide open, a call button and a lit arrow
function drawElevator(ctx, x, y, t = 0, lit = true, f = null) {
  ctx.save(); ctx.translate(x, y);
  fShadow(ctx, 0, 1, 26);
  hRound(ctx, -17, -44, 34, 44, 1.5); hShape(ctx, fGrad(ctx, -17, 0, 17, 0, [[0, '#c7c4bd'], [0.5, '#d8d5ce'], [1, '#b5b2ab']]), 1.3);
  ctx.fillStyle = 'rgba(90,86,80,.18)'; for (let yy = -40; yy < 0; yy += 6) ctx.fillRect(-17, yy, 34, 0.7);
  // floor indicator: an arrow that lights up when the lift is running
  const run = f && f.liftAt != null && t - f.liftAt < 2.4;
  hRound(ctx, -7, -42, 14, 6, 1.5); hShape(ctx, '#1d1d22', 0.8);
  ctx.fillStyle = run ? (Math.sin(t * 10) > 0 ? '#ffb340' : '#ff7a1a') : '#4a3a30'; ctx.beginPath(); ctx.moveTo(-3.5, -37.6); ctx.lineTo(0, -40.6); ctx.lineTo(3.5, -37.6); ctx.closePath(); ctx.fill();
  if (run) hGlow(ctx, 0, -39, 12, 0.35);
  // the doors, sliding apart while he walks through
  let k = 0; if (f && f.openAt != null) { k = Math.min(1, Math.max(0, (t - f.openAt) / 0.35)) * Math.min(1, Math.max(0, ((f.openHold || 0) - t) / 0.35)); }
  const dw = 10 * (1 - k * 0.85);
  hRound(ctx, -11, -34, 22, 34, 0.5); hShape(ctx, lit || k > 0 ? fGrad(ctx, 0, -34, 0, 0, [[0, '#fff1c4'], [1, '#e8c890']]) : '#1f1f26', 1);
  [[-11, 1], [11, -1]].forEach(([ex, s]) => { const x0 = s > 0 ? ex : ex - dw, g = fGrad(ctx, x0, 0, x0 + dw, 0, [[0, '#8e959c'], [0.45, '#e3e7ea'], [0.55, '#c3c9ce'], [1, '#7c838a']]); ctx.fillStyle = g; ctx.fillRect(x0, -34, dw, 34); ctx.strokeStyle = 'rgba(30,30,34,.6)'; ctx.lineWidth = 0.6; ctx.strokeRect(x0, -34, dw, 34); ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.beginPath(); for (let i = 1; i < 5; i++) { ctx.moveTo(x0 + 1, -34 + i * 7); ctx.lineTo(x0 + dw - 1, -34 + i * 7 - 1); } ctx.stroke(); });
  // call button panel
  hRound(ctx, 12.5, -24, 3.5, 7, 1); hShape(ctx, '#9aa0a6', 0.6); ctx.fillStyle = run ? '#ffb340' : '#e9e6df'; ctx.beginPath(); ctx.arc(14.25, -20.5, 1.1, 0, 7); ctx.fill();
  // a doormat
  hRound(ctx, -11, -1.5, 22, 2.2, 0.8); hShape(ctx, '#2a2a30', 0.6);
  ctx.restore();
}

// ---------------------------------------------------------------- the glass in the condo looks out on a city instead of pines
function cityline(g, x0, x1, base, h, night) {
  const n = Math.max(6, Math.round((x1 - x0) / 16)), w = (x1 - x0) / n;
  g.save(); g.beginPath(); g.rect(x0, base - h * 3, x1 - x0, h * 3); g.clip();
  for (let pass = 0; pass < 2; pass++) for (let i = 0; i < n + 1; i++) {
    const s = Math.sin(i * 12.9898 + pass * 7.1) * 43758.5453, r = s - Math.floor(s), bh = h * (pass ? 0.35 + r * 0.6 : 0.6 + r * 0.7), bx = x0 + (i - 0.5 + pass * 0.45) * w, bw = w * (pass ? 0.9 : 0.75);
    g.fillStyle = night ? (pass ? '#1a1d30' : '#262a44') : (pass ? '#7d93a8' : '#a8bccb'); g.fillRect(bx, base - bh, bw, bh);
    if (!pass && r > 0.6) { g.fillRect(bx + bw / 2 - 0.6, base - bh - 8, 1.2, 8); if (night) { g.fillStyle = '#ff4a4a'; g.beginPath(); g.arc(bx + bw / 2, base - bh - 8, 1.4, 0, 7); g.fill(); } }
    g.fillStyle = night ? 'rgba(255,214,120,.8)' : 'rgba(255,255,255,.35)';
    for (let yy = base - bh + 4; yy < base - 3; yy += 6) for (let xx = bx + 2; xx < bx + bw - 3; xx += 5) { const q = Math.sin(xx * 3.1 + yy * 7.7 + i) * 99; if (!night || q - Math.floor(q) > 0.45) g.fillRect(xx, yy, 2, 2.6); }
  }
  g.restore();
}

// ---------------------------------------------------------------- register the outsides
(function () {
  if (typeof HOUSE_STYLES === 'undefined') return;
  const wrap = (fn) => function (ctx, x, y, t = 0, lit = true, f = null) { ctx.save(); ctx.translate(x, y); ctx.scale(HSC, HSC); fn(ctx, 0, 0, t, lit, f); ctx.restore(); };
  HOUSE_STYLES.farmhouse = { name: 'The Farmhouse', draw: wrap(drawFarmhouse), w: 216 * HSC, h: 138 * HSC, v2: true };
  HOUSE_STYLES.brownstone = { name: 'The Brownstone', draw: wrap(drawBrownstone), w: 160 * HSC, h: 192 * HSC, v2: true };
  HOUSE_STYLES.condo = { name: 'The Condo', draw: wrap(drawElevator), w: 40 * HSC, h: 48 * HSC, v2: true,
    // the condo itself floats at the top of the screen, straight above its elevator door
    sky: { w: CONDO_SKY.w * HSC, h: CONDO_SKY.h * HSC, draw(ctx, x, top, t, lit, inside, sc = 1, fl = 1) { ctx.save(); ctx.translate(x, top); ctx.scale(HSC * sc * fl, HSC * sc); drawCondoSky(ctx, 0, 24, t, lit, inside); ctx.restore(); } } };
})();

// ---------------------------------------------------------------- the insides
(function () {
  if (typeof HOUSES2 === 'undefined') return;
  const shadowed = (g, path, fill) => { g.save(); g.shadowColor = 'rgba(10,6,20,0.45)'; g.shadowBlur = 18; g.shadowOffsetY = 6; path(); g.fillStyle = fill; g.fill(); g.restore(); };
  HOUSES2.farmhouse = { w: 420, h: 350,
    rooms: [{ id: 'attic', name: 'Attic bedroom', x: 76, y: 98, w: 268, h: 100, k: .3, vp: [210, 136] }, { id: 'kitchen', name: 'Farm kitchen', x: 18, y: 210, w: 210, h: 124, k: .34, vp: [120, 260] }, { id: 'parlor', name: 'Parlour', x: 236, y: 210, w: 166, h: 124, k: .34, vp: [318, 260] }],
    clip(g) { g.beginPath(); g.moveTo(12, 140); g.lineTo(110, 34); g.lineTo(310, 34); g.lineTo(408, 140); g.lineTo(408, 342); g.lineTo(12, 342); g.closePath(); },
    under(g, o) { shadowed(g, () => { g.beginPath(); g.moveTo(0, 144); g.lineTo(104, 24); g.lineTo(316, 24); g.lineTo(420, 144); g.lineTo(420, 350); g.lineTo(0, 350); g.closePath(); }, '#2a5a4c');
      g.save(); this.clip(g); g.clip(); g.fillStyle = '#f3efe6'; g.fillRect(0, 0, 420, 350); g.fillStyle = 'rgba(120,110,95,.16)'; for (let y = 30; y < 350; y += 8) g.fillRect(0, y, 420, 1); g.restore(); },
    over(g, o) { g.save(); g.lineJoin = 'round'; g.strokeStyle = '#1f453a'; g.lineWidth = 14; g.beginPath(); g.moveTo(6, 146); g.lineTo(106, 28); g.lineTo(314, 28); g.lineTo(414, 146); g.stroke(); g.strokeStyle = '#3f7a68'; g.lineWidth = 9; g.stroke(); g.strokeStyle = 'rgba(210,255,235,.35)'; g.lineWidth = 2; g.stroke();
      g.fillStyle = '#e8e2d4'; g.fillRect(12, 198, 396, 12); g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(12, 208, 396, 2); g.fillStyle = '#e8e2d4'; g.fillRect(228, 210, 8, 126);
      // the stair up to the attic
      g.strokeStyle = '#3a2618'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(222, 334); g.lineTo(214, 200); g.moveTo(204, 334); g.lineTo(196, 200); g.stroke(); g.strokeStyle = '#b07a52'; g.lineWidth = 1.6; g.stroke(); for (let i = 0; i < 9; i++) { const y = 322 - i * 14, x = 203.5 - i * 0.85; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 18, y); g.stroke(); }
      g.restore(); } };
  HOUSES2.brownstone = { w: 280, h: 486,
    rooms: [{ id: 'bed', name: 'Top floor', x: 14, y: 30, w: 252, h: 128, k: .3, vp: [140, 80] }, { id: 'parlor', name: 'Parlour', x: 14, y: 172, w: 252, h: 140, k: .34, vp: [130, 228] }, { id: 'garden', name: 'Garden kitchen', x: 14, y: 326, w: 252, h: 144, k: .34, vp: [150, 380] }],
    clip(g) { g.beginPath(); g.rect(8, 24, 264, 452); },
    under(g, o) { shadowed(g, () => { fRound(g, 0, 0, 280, 486, 4); }, '#6f402d'); g.fillStyle = '#2a1c16'; g.fillRect(-6, 0, 292, 18); g.fillStyle = '#5a4034'; for (let i = 0; i < 26; i++) g.fillRect(2 + i * 11, 18, 5, 5); },
    over(g, o) { [158, 312].forEach((y) => { g.fillStyle = '#5e3727'; g.fillRect(0, y, 280, 14); g.fillStyle = 'rgba(255,220,190,.15)'; g.fillRect(0, y, 280, 2); }); g.strokeStyle = 'rgba(30,15,8,.5)'; g.lineWidth = 2; g.strokeRect(8, 24, 264, 452); } };
  HOUSES2.condo = { w: 440, h: 336,
    rooms: [{ id: 'loft', name: 'Penthouse loft', x: 14, y: 16, w: 412, h: 136, k: .3, vp: [220, 70], glass: 'city' }, { id: 'living', name: 'Living room', x: 14, y: 166, w: 252, h: 154, k: .34, vp: [140, 222], glass: 'city' }, { id: 'kitchen', name: 'Kitchen', x: 274, y: 166, w: 152, h: 154, k: .34, vp: [350, 222] }],
    clip(g) { g.beginPath(); g.rect(8, 10, 424, 316); },
    under(g, o) { shadowed(g, () => { fRound(g, 0, 0, 440, 336, 3); }, '#c3c0b9'); g.save(); fRound(g, 0, 0, 440, 336, 3); g.clip(); g.fillStyle = 'rgba(90,86,80,.16)'; for (let y = 4; y < 336; y += 9) g.fillRect(0, y, 440, 1); g.restore(); },
    over(g, o) { g.fillStyle = '#b3b0a9'; g.fillRect(0, 152, 440, 14); g.fillRect(266, 166, 8, 156); g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(0, 152, 440, 2); g.fillStyle = 'rgba(70,66,60,.4)'; for (let i = 0; i < 12; i++) { g.beginPath(); g.arc(18 + i * 37, 159, 1.2, 0, 7); g.fill(); } g.strokeStyle = 'rgba(60,58,55,.5)'; g.lineWidth = 2; g.strokeRect(8, 10, 424, 316); } };
  if (typeof DEFAULT_INTERIORS === 'undefined') return;
  DEFAULT_INTERIORS.farmhouse = { rooms: { attic: { wall: 'floral', wallCol: '#f6d6c8', floor: 'boards', floorCol: '#b5835a', light: 'warm' }, kitchen: { wall: 'check', wallCol: '#f4e3a3', floor: 'tiles', floorCol: '#e9e4dc', light: 'day' }, parlor: { wall: 'stripes', wallCol: '#cfe3d4', floor: 'boards', floorCol: '#8a5a3b', light: 'warm' } },
    items: [{ k: 'bed', room: 'attic', u: .32, z: .34, col: '#d6455d' }, { k: 'wardrobe', room: 'attic', u: .8, z: .6, col: '#f2e6cf' }, { k: 'window', room: 'attic', u: .52, v: .2 }, { k: 'trinketshelf', room: 'attic', u: .14, v: .28 }, { k: 'plant', room: 'attic', u: .92, z: .2 },
      { k: 'kitchen', room: 'kitchen', u: .4, z: .66, col: '#2f6f73' }, { k: 'fridge', room: 'kitchen', u: .86, z: .6, col: '#f6efe2' }, { k: 'snacks', room: 'kitchen', u: .42, z: .16 }, { k: 'wallshelf', room: 'kitchen', u: .4, v: .12 }, { k: 'clock', room: 'kitchen', u: .8, v: .1 },
      { k: 'rug', room: 'parlor', u: .5, z: .1, col: '#c65a2e' }, { k: 'armchair', room: 'parlor', u: .3, z: .4, col: '#7a3cc4' }, { k: 'records', room: 'parlor', u: .74, z: .55 }, { k: 'lamp', room: 'parlor', u: .1, z: .5 }, { k: 'art', room: 'parlor', u: .5, v: .1, variant: 1 }] };
  DEFAULT_INTERIORS.brownstone = { rooms: { bed: { wall: 'dots', wallCol: '#e8d4f0', floor: 'carpet', floorCol: '#9fc8b4', light: 'dim' }, parlor: { wall: 'panel', wallCol: '#7a4632', floor: 'herring', floorCol: '#b5763d', light: 'warm' }, garden: { wall: 'brick', wallCol: '#b0644a', floor: 'checker', floorCol: '#e9e4dc', light: 'warm' } },
    items: [{ k: 'bed', room: 'bed', u: .36, z: .36, col: '#2f3a52' }, { k: 'wardrobe', room: 'bed', u: .84, z: .6, col: '#3b2a4a' }, { k: 'window', room: 'bed', u: .36, v: .16 }, { k: 'lights', room: 'bed', u: .5, v: .03 },
      { k: 'bookshelf', room: 'parlor', u: .14, z: .62 }, { k: 'couch', room: 'parlor', u: .55, z: .55, col: '#2d6669' }, { k: 'rug', room: 'parlor', u: .55, z: .1, col: '#7a3cc4' }, { k: 'lamp', room: 'parlor', u: .9, z: .4 }, { k: 'art', room: 'parlor', u: .55, v: .1, variant: 2 }, { k: 'trinketshelf', room: 'parlor', u: .18, v: .1 },
      { k: 'kitchen', room: 'garden', u: .4, z: .64, col: '#1f1f26' }, { k: 'fridge', room: 'garden', u: .86, z: .58, col: '#e7a6b9' }, { k: 'snacks', room: 'garden', u: .45, z: .14 }, { k: 'plant', room: 'garden', u: .08, z: .3 }, { k: 'neon', room: 'garden', u: .4, v: .12, text: 'home' }] };
  DEFAULT_INTERIORS.condo = { rooms: { loft: { wall: 'plain', wallCol: '#e9e4dc', floor: 'concrete', floorCol: '#cfc8bb', light: 'day' }, living: { wall: 'plain', wallCol: '#d9d4cb', floor: 'herring', floorCol: '#c9a27a', light: 'warm' }, kitchen: { wall: 'plain', wallCol: '#2a2a30', floor: 'concrete', floorCol: '#a8a299', light: 'neon' } },
    items: [{ k: 'bed', room: 'loft', u: .3, z: .4, col: '#f2e6cf' }, { k: 'plant', room: 'loft', u: .08, z: .55 }, { k: 'wardrobe', room: 'loft', u: .9, z: .6, col: '#1f1f26' }, { k: 'beanbag', room: 'loft', u: .66, z: .14, col: '#ff2fd2' }, { k: 'lamp', room: 'loft', u: .55, z: .5 },
      { k: 'couch', room: 'living', u: .45, z: .5, col: '#1f1f26' }, { k: 'rug', room: 'living', u: .45, z: .08, col: '#e9c46a' }, { k: 'records', room: 'living', u: .86, z: .5 }, { k: 'plant', room: 'living', u: .08, z: .4 }, { k: 'snacks', room: 'living', u: .45, z: .12 },
      { k: 'kitchen', room: 'kitchen', u: .45, z: .64, col: '#d9d4cb' }, { k: 'fridge', room: 'kitchen', u: .88, z: .58, col: '#c7ccd1' }, { k: 'neon', room: 'kitchen', u: .45, v: .12, text: 'up' }, { k: 'trinketshelf', room: 'kitchen', u: .45, v: .4 }] };
})();
