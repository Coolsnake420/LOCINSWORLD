// Houses: every bush, hedge and window box on the seven houses is drawn as a real clump of leaves (lit from above,
// shadowed underneath, flowers tucked in) instead of overlapping circles; the houses themselves also get a fine
// material grain and the soft light-and-shade finishing pass (see locin.js). Loaded after detail3.js.
(function () {
  if (typeof fBush === 'undefined') return;
  const hash = (i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  window.fBush = function (ctx, cx, cy, r, tones, flowers, seed = 1) {
    const [dark, mid, light] = tones;
    // the shaded mass underneath
    ctx.save(); ctx.fillStyle = dark; ctx.globalAlpha = .9; ctx.beginPath(); ctx.ellipse(cx, cy - r * .1, r * 1.02, r * .72, 0, 0, 7); ctx.fill(); ctx.restore();
    // leaves, back to front: darker low down and at the back, lighter on top towards the light
    const n = Math.max(10, Math.round(r * r * .9));
    for (let i = 0; i < n; i++) { const a = hash(seed * 31 + i) * 7, d = Math.sqrt(hash(seed * 17 + i * 3)) * r, x = cx + Math.cos(a) * d, y = cy - r * .1 + Math.sin(a) * d * .7, up = (cy - y) / r, lr = (cx - x) / r;
      const k = up * .55 + lr * .2 + hash(i + seed) * .4; ctx.fillStyle = k > .45 ? light : k > 0 ? mid : dark;
      const s = Math.max(.6, r * .16); ctx.save(); ctx.translate(x, y); ctx.rotate(hash(i * 7 + seed) * 6.28); ctx.beginPath(); ctx.ellipse(0, 0, s, s * .55, 0, 0, 7); ctx.fill(); ctx.restore(); }
    // a few sunlit leaf tips
    ctx.fillStyle = 'rgba(255,255,220,.35)'; for (let i = 0; i < Math.round(r); i++) { const a = -2.2 + hash(i * 5 + seed) * 1.8, d = r * (.5 + hash(i + seed * 3) * .45); ctx.beginPath(); ctx.ellipse(cx + Math.cos(a) * d, cy - r * .1 + Math.sin(a) * d * .7, Math.max(.4, r * .08), Math.max(.25, r * .05), a, 0, 7); ctx.fill(); }
    if (flowers) for (let i = 0; i < Math.round(4 + r * .8); i++) { const a = i * 2.39 + seed, d = r * .75 * Math.sqrt((i + 1) / (4 + r * .8)), fx = cx + Math.cos(a) * d, fy = cy - r * .25 + Math.sin(a) * d * .6, fr = Math.max(.6, r * .12);
      ctx.fillStyle = flowers[i % flowers.length]; for (let k = 0; k < 5; k++) { const b = k / 5 * 6.28; ctx.beginPath(); ctx.arc(fx + Math.cos(b) * fr * .6, fy + Math.sin(b) * fr * .6, fr * .5, 0, 7); ctx.fill(); }
      ctx.fillStyle = '#ffd84a'; ctx.beginPath(); ctx.arc(fx, fy, fr * .3, 0, 7); ctx.fill(); }
  };
})();
