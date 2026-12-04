// A low practice rail (a "p-rail"): a round steel tube on two little posts with flat feet, waxed and scuffed from
// use, a couple of stickers, a chipped paint stripe. Stands on the desktop like the other outdoor pieces;
// (x, y) is the middle of where it stands. If he's wearing his skate he grinds it; otherwise he slides along it.
(function () {
  if (typeof FURNITURE === 'undefined') return;
  const K = 'rgba(28,18,36,0.92)';
  const RAIL = { len: 150, h: 26 };   // half length, height of the top of the tube (local units)
  function drawPRail(c, x, y, t = 0, lit = false, f = null) {
    if (typeof odShadow === 'function') odShadow(c, x, y + 2, 170 * OS);
    c.save(); c.translate(x, y); c.scale(OS, OS);
    const L = RAIL.len, H = RAIL.h, r = 4.2;
    // the posts: square steel with a flat foot plate bolted down, a little angled brace
    for (const px of [-L + 26, L - 26]) {
      c.beginPath(); c.roundRect(px - 13, -3, 26, 4, 1.5); odShape(c, odGrad(c, 0, -3, 0, 1, ['#9aa0a8', '#4b5058']), 1.3);
      [-8, 8].forEach((b) => { c.beginPath(); c.arc(px + b, -1.2, 1.2, 0, 7); c.fillStyle = '#d9dde2'; c.fill(); });
      c.beginPath(); c.rect(px - 3, -H, 6, H - 3); odShape(c, odGrad(c, px - 3, 0, px + 3, 0, ['#5b616a', '#c9ced6', '#7d838d', '#3a3e46']), 1.3);
      c.beginPath(); c.moveTo(px + 3, -H + 8); c.lineTo(px + 11, -3); c.lineTo(px + 7, -3); c.lineTo(px + 3, -H + 13); c.closePath(); odShape(c, '#6a7078', 1);
    }
    // the tube: long, round, chrome-ish; a darker underside, a bright highlight along the top
    c.beginPath(); c.roundRect(-L, -H - r, L * 2, r * 2, r);
    odShape(c, odGrad(c, 0, -H - r, 0, -H + r, ['#ffffff', '#dfe3e8', '#9aa0a8', '#4b5058', '#2a2d33']), 1.5);
    // end caps
    for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * L, -H, 1.8, r, 0, 0, 7); c.fillStyle = '#2a2d33'; c.fill(); }
    // a chipped painted stripe near one end, worn through where he lands
    c.save(); c.beginPath(); c.roundRect(-L, -H - r, L * 2, r * 2, r); c.clip();
    c.fillStyle = '#e0302a'; c.fillRect(L - 46, -H - r, 22, r * 2); c.fillStyle = '#f2c41c'; c.fillRect(L - 24, -H - r, 10, r * 2);
    c.fillStyle = '#c9ced6'; [[L - 40, -H - 2, 4], [L - 33, -H - 3, 3], [L - 20, -H - 2.4, 3.6]].forEach(([a, b, w]) => { c.beginPath(); c.ellipse(a, b, w, 1.2, 0, 0, 7); c.fill(); });
    // wax and scuffs: grey streaks along the top where wheels and frames have slid
    c.strokeStyle = 'rgba(40,36,48,.35)'; c.lineWidth = .7;
    for (let i = 0; i < 14; i++) { const a = -L + 20 + ((i * 53) % (L * 2 - 60)), w = 8 + (i * 17) % 22; c.beginPath(); c.moveTo(a, -H - 1.6 + (i % 3) * .5); c.lineTo(a + w, -H - 1.4 + (i % 3) * .5); c.stroke(); }
    c.fillStyle = 'rgba(255,255,255,.75)'; c.fillRect(-L + 6, -H - r + 1, L * 2 - 12, 1.1);
    c.restore();
    // two stickers on the near post: a lopsided star-ish blob and a little coiled-tail tag (original, no brands)
    const p1 = -L + 26; c.save(); c.translate(p1, -14); c.rotate(-.12);
    c.beginPath(); c.roundRect(-3.4, -4, 6.8, 7, 1); c.fillStyle = '#39ff14'; c.fill(); c.strokeStyle = K; c.lineWidth = .5; c.stroke();
    c.strokeStyle = '#120c14'; c.lineWidth = .7; c.beginPath(); for (let k = 0; k <= 20; k++) { const a = k / 20 * Math.PI * 3, rr = .3 + k / 20 * 2.4; c.lineTo(Math.cos(a) * rr, -.5 + Math.sin(a) * rr); } c.stroke(); c.restore();
    c.save(); c.translate(L - 26, -17); c.rotate(.1); c.beginPath(); c.roundRect(-3.2, -2.6, 6.4, 5.2, 1); c.fillStyle = '#ff8ab3'; c.fill(); c.strokeStyle = K; c.lineWidth = .5; c.stroke(); c.restore();
    // a fresh spark or two when he's just grinding it
    if (f && f._grindT && t - f._grindT < .2) { c.fillStyle = '#ffe9a0'; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc((f._gx || 0) + Math.random() * 8 - 4, -H - r - Math.random() * 3, .9, 0, 7); c.fill(); } }
    c.restore();
  }
  FURNITURE.prail = { name: 'Practice rail', draw: drawPRail, play: true, outdoor: true, w: 320 * OS, h: 36 * OS, cx: 0, perches: [], geo: { rail: [[-RAIL.len, -RAIL.h - 4.2], [RAIL.len, -RAIL.h - 4.2]] } };
  window.PRAIL = RAIL;
})();
