// The last of the inking: the rooms' own walls and floors, and Locin's clothes, accessories, shoes and the sweets.
// Rooms: inked seams where walls meet, a hard band of shade hatched along every seam, skirting along the back wall.
// Clothes, shoes, accessories and sweets are painted in flat cel tones (see akira.js) so they sit with the furniture;
// Locin's own fur keeps its soft painted finish.
(function () {
  if (!window.INK || !window.AK) return;
  const { K } = INK;
  if (typeof roomCorners !== 'undefined') window.roomCorners = roomCorners = function (g, R, a = .4) {
    const P = R.P, seams = [[P(0, 1, 1), P(1, 1, 1)], [P(0, 0, 1), P(0, 1, 1)], [P(1, 0, 1), P(1, 1, 1)], [P(0, 1, 0), P(0, 1, 1)], [P(1, 1, 0), P(1, 1, 1)], [P(0, 0, 1), P(1, 0, 1)]];
    // a hard-edged band of shade along each seam, ruled over with hatching
    g.save(); g.lineCap = 'butt';
    for (const [p, q] of seams) { const dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, wdt = 7;
      for (const sgn of [1, -1]) { g.save(); g.beginPath(); g.moveTo(...p); g.lineTo(...q); g.lineTo(q[0] + nx * wdt * sgn, q[1] + ny * wdt * sgn); g.lineTo(p[0] + nx * wdt * sgn, p[1] + ny * wdt * sgn); g.closePath(); g.fillStyle = `rgba(14,6,22,${a * .35})`; g.fill(); g.clip();
        INK.hatch(g, Math.min(p[0], q[0]) - wdt, Math.min(p[1], q[1]) - wdt, Math.max(p[0], q[0]) + wdt, Math.max(p[1], q[1]) + wdt, 1.8, sgn > 0 ? 1 : -1, .3, `rgba(14,6,22,${a * .8})`, Math.round(p[0])); g.restore(); } }
    g.strokeStyle = K; g.lineWidth = 1.1; g.globalAlpha = .85; for (const [p, q] of seams) { g.beginPath(); g.moveTo(...p); g.lineTo(...q); g.stroke(); }
    g.restore();
    // skirting board along the foot of the back wall
    const s0 = P(0, 1, 1), s1 = P(1, 1, 1), sk = R.S ? R.S(1) * 3 : 3;
    g.save(); g.fillStyle = 'rgba(245,240,230,.85)'; g.fillRect(s0[0], s0[1] - sk, s1[0] - s0[0], sk); g.fillStyle = 'rgba(14,6,22,.25)'; g.fillRect(s0[0], s0[1] - sk * .35, s1[0] - s0[0], sk * .35); g.strokeStyle = K; g.lineWidth = .6; g.strokeRect(s0[0], s0[1] - sk, s1[0] - s0[0], sk); g.restore();
  };
  // clothes, accessories, shoes, sweets
  ['drawLongwear', 'drawTopPattern', 'drawEyewear', 'drawHeadwear', 'drawBeanieOn', 'drawTruckerOn', 'drawBucketOn', 'drawNeckwear', 'drawEarwear', 'drawBelt', 'drawWalletChain', 'drawTailwear', 'drawShoeLocal', 'drawBigSkate', 'drawBigSkateFront', 'drawSweet', 'drawBowl']
    .forEach((n) => { if (typeof window[n] === 'function') window[n] = AK.celWrap(window[n]); });
  try { if (typeof drawLongwear === 'function' && drawLongwear !== window.drawLongwear) drawLongwear = window.drawLongwear; } catch (e) {}
})();
