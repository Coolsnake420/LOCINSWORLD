// Foliage, drawn properly: crowns built from many overlapping leaf clumps with a clean inked silhouette, shadow
// pockets inside, sunlit clumps up top, and individual leaves picked out on the edges; pines in drooping tiers
// with needled edges; bushes that are real little shrubs with leaves and five-petal blossoms. Replaces the old
// flat circles everywhere fBush is used and gives the homes' trees (olive, birch, pines) a new crown.
(function () {
  const LINE = () => (typeof F !== 'undefined' && F.line) || 'rgba(40,26,20,.85)';
  const rng = (s) => () => ((s = (s * 16807 + 11) % 2147483647) / 2147483647);
  // lobes scattered through an ellipse, biggest toward the middle
  function lobes(cx, cy, rx, ry, n, r) { const out = [];
    for (let i = 0; i < n; i++) { const a = i * 2.39996 + r() * .6, d = Math.sqrt((i + .5) / n), lx = cx + Math.cos(a) * rx * d * .78, ly = cy + Math.sin(a) * ry * d * .74;
      out.push([lx, ly, Math.min(rx, ry) * (.34 + .22 * (1 - d) + r() * .1)]); }
    return out; }
  function leafMark(ctx, x, y, a, len, w, col) { ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(x, y, len, w, a, 0, 7); ctx.fill(); }
  // tones: [deep, dark, mid, light, highlight]
  window.fCrown = function (ctx, cx, cy, rx, ry, tones, seed = 1, opt = {}) {
    const r = rng(seed * 977 + 13), [deep, dark, mid, light, hi] = tones, L = lobes(cx, cy, rx, ry, opt.n || 16, r), lw = opt.lw || 1.3;
    ctx.save();
    // silhouette with its outline: stroke every lobe fat first, then fill over, so only the outer edge keeps the ink
    ctx.strokeStyle = LINE(); ctx.lineWidth = lw * 2;
    for (const [x, y, rr] of L) { ctx.beginPath(); ctx.arc(x, y, rr, 0, 7); ctx.stroke(); }
    ctx.fillStyle = dark; for (const [x, y, rr] of L) { ctx.beginPath(); ctx.arc(x, y, rr, 0, 7); ctx.fill(); }
    // a clip to the crown for everything inside
    ctx.beginPath(); for (const [x, y, rr] of L) { ctx.moveTo(x + rr, y); ctx.arc(x, y, rr, 0, 7); } ctx.clip();
    // shade underneath, light from the upper left
    const g = ctx.createLinearGradient(cx - rx * .6, cy - ry, cx + rx * .4, cy + ry); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, deep); ctx.globalAlpha = .55; ctx.fillStyle = g; ctx.fillRect(cx - rx * 1.3, cy - ry * 1.3, rx * 2.6, ry * 2.6); ctx.globalAlpha = 1;
    // mid clumps, then the sunlit ones up and to the left, each a little scalloped
    const clump = (x, y, rr, col, k) => { ctx.fillStyle = col; ctx.beginPath(); for (let j = 0; j < 7; j++) { const a = j / 7 * 6.283 + k, q = rr * (.62 + .12 * ((j * 3 + k * 7) % 3)); ctx.moveTo(x + Math.cos(a) * rr * .45 + q, y + Math.sin(a) * rr * .38); ctx.arc(x + Math.cos(a) * rr * .45, y + Math.sin(a) * rr * .38, q, 0, 7); } ctx.fill(); };
    for (const [x, y, rr] of L) clump(x - rr * .12, y - rr * .18, rr * .82, mid, x);
    for (const [x, y, rr] of L) if (y < cy + ry * .25) clump(x - rr * .3, y - rr * .36, rr * .5, light, y);
    // shadow pockets between clumps
    ctx.fillStyle = deep; ctx.globalAlpha = .5;
    for (let i = 0; i < (opt.holes ?? 5); i++) { const a = r() * 6.283, d = r() * .55; ctx.beginPath(); ctx.ellipse(cx + Math.cos(a) * rx * d, cy + Math.sin(a) * ry * d + ry * .15, rx * .07 + r() * 2, ry * .05 + r() * 1.5, r(), 0, 7); ctx.fill(); }
    ctx.globalAlpha = 1;
    // branches peeking through the lower half
    if (opt.wood) { ctx.strokeStyle = opt.wood; ctx.lineWidth = Math.max(.8, rx * .035); ctx.lineCap = 'round';
      ctx.globalAlpha = .8; for (let i = 0; i < 3; i++) { const sx = cx + (r() - .5) * rx * .3, ex = cx + (r() - .5) * rx * .9; ctx.beginPath(); ctx.moveTo(sx, cy + ry * 1.05); ctx.quadraticCurveTo((sx + ex) / 2, cy + ry * .75, ex, cy + ry * (.45 + r() * .15)); ctx.stroke(); } ctx.globalAlpha = 1; }
    // individual leaves: bright ones on the lit side, dark ones below
    const ln = opt.leaf || 'round', leaves = opt.leaves || Math.round((rx + ry) * 1.2);
    for (let i = 0; i < leaves; i++) { const a = r() * 6.283, d = Math.sqrt(r()), x = cx + Math.cos(a) * rx * d * .95, y = cy + Math.sin(a) * ry * d * .95, up = y < cy;
      const col = up && x < cx + rx * .3 ? (r() < .3 ? hi : light) : (r() < .5 ? deep : dark);
      if (ln === 'olive') leafMark(ctx, x, y, -.6 + r() * 1.2 + (x > cx ? .5 : -.5), 2.6 + r() * 1.2, .7, col);
      else if (ln === 'birch') { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x, y - 1.8); ctx.lineTo(x + 1.3, y); ctx.lineTo(x, y + 1.6); ctx.lineTo(x - 1.3, y); ctx.closePath(); ctx.fill(); }
      else leafMark(ctx, x, y, r() * 3, 1.6 + r() * .8, 1.1, col); }
    ctx.restore();
    // leaves breaking the outline on the edge, so the silhouette isn't a row of bubbles
    for (let i = 0; i < (opt.fringe ?? Math.round(rx * .55)); i++) { const a = r() * 6.283, x = cx + Math.cos(a) * rx * (.9 + r() * .12), y = cy + Math.sin(a) * ry * (.9 + r() * .12);
      if (y > cy + ry * .6) continue; const ang = a + (r() - .5);
      ctx.fillStyle = y < cy ? light : dark; ctx.strokeStyle = LINE(); ctx.lineWidth = .6; ctx.beginPath();
      if (ln === 'olive') ctx.ellipse(x, y, 2.8, .8, ang, 0, 7); else ctx.ellipse(x, y, 2, 1.2, ang, 0, 7); ctx.fill(); ctx.stroke(); }
  };
  // a pine in drooping tiers: each tier a sawtooth skirt of needles, dark under, lit along the top, a few cones
  window.fPine = function (ctx, px, base, h, seed = 1, tones = ['#16301f', '#22462f', '#2f5d3f', '#4d8a5c', '#86bf86']) {
    const r = rng(seed * 331 + 7), [deep, dark, mid, light, hi] = tones, tiers = 6;
    // trunk
    ctx.fillStyle = '#4a3527'; ctx.strokeStyle = LINE(); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(px - 2.4, base); ctx.lineTo(px - 1.2, base - h * .5); ctx.lineTo(px + 1.2, base - h * .5); ctx.lineTo(px + 2.4, base); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(0,0,0,.3)'; ctx.lineWidth = .5; for (let y = base - 3; y > base - h * .2; y -= 3) { ctx.beginPath(); ctx.moveTo(px - 1.6, y); ctx.lineTo(px + .4, y - 1); ctx.stroke(); }
    for (let k = 0; k < tiers; k++) {
      const u = k / (tiers - 1), w = h * (.33 - u * .25) * (1 + (r() - .5) * .12), top = base - h * (.2 + u * .7) - h * .2, bot = base - h * (.13 + u * .72) + (k ? 0 : 0);
      const teeth = Math.max(5, Math.round(w / 2.2));
      const skirt = () => { ctx.beginPath(); ctx.moveTo(px, top - h * .06);
        ctx.quadraticCurveTo(px - w * .4, top + (bot - top) * .4, px - w, bot - 1);
        for (let i = 0; i <= teeth; i++) { const x = px - w + (2 * w) * i / teeth, sag = Math.sin(i / teeth * Math.PI) * 2.6; ctx.lineTo(x - w / teeth * .5, bot + sag - 1.4); ctx.lineTo(x, bot + sag + 1.8 + r() * 1.2); }
        ctx.quadraticCurveTo(px + w * .4, top + (bot - top) * .4, px, top - h * .06); ctx.closePath(); };
      skirt(); const g = ctx.createLinearGradient(px - w, 0, px + w, 0); g.addColorStop(0, mid); g.addColorStop(.45, mid); g.addColorStop(1, dark); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = LINE(); ctx.lineWidth = 1.1; ctx.stroke();
      ctx.save(); skirt(); ctx.clip();
      ctx.fillStyle = deep; ctx.globalAlpha = .6; ctx.beginPath(); ctx.ellipse(px, bot + 2, w * .95, (bot - top) * .3, 0, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
      // needle strokes fanning down from the centre
      ctx.lineWidth = .6; for (let i = 0; i < w * 1.6; i++) { const side = r() < .5 ? -1 : 1, d = r(), x0 = px + side * d * w * .5, y0 = top + (bot - top) * (.2 + d * .3);
        ctx.strokeStyle = side < 0 && r() < .7 ? light : (r() < .5 ? dark : deep); ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0 + side * (2 + r() * 3), y0 + 2 + r() * 3); ctx.stroke(); }
      ctx.strokeStyle = hi; ctx.globalAlpha = .7; ctx.lineWidth = .7; ctx.beginPath(); ctx.moveTo(px - 1, top); ctx.quadraticCurveTo(px - w * .35, top + (bot - top) * .4, px - w * .8, bot - 2); ctx.stroke(); ctx.globalAlpha = 1;
      ctx.restore();
      if (k < 3 && r() < .6) { const cx2 = px + (r() - .5) * w * .7; ctx.fillStyle = '#7a4e2a'; ctx.beginPath(); ctx.ellipse(cx2, bot + 1, 1.1, 2, 0, 0, 7); ctx.fill(); ctx.strokeStyle = LINE(); ctx.lineWidth = .4; ctx.stroke(); }
    }
    // the leader at the very top
    ctx.strokeStyle = dark; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(px, base - h * .95); ctx.lineTo(px, base - h - 3); ctx.stroke();
  };
  // bushes: a real little shrub
  const _old = typeof fBush === 'function' ? fBush : null;
  window.fBush = fBush = function (ctx, cx, cy, r, tones, flowers, seed = 1) {
    const [dark, mid, light] = tones, mix = (a, b, k) => { const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); try { const A = p(a), B = p(b); return 'rgb(' + A.map((v, i) => Math.round(v + (B[i] - v) * k)).join(',') + ')'; } catch (e) { return a; } };
    const deep = mix(dark, '#0c1a10', .45), hi = mix(light, '#fffbe0', .45);
    if (r < 3.2) { ctx.fillStyle = dark; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fill(); ctx.fillStyle = light; ctx.beginPath(); ctx.arc(cx - r * .3, cy - r * .3, r * .5, 0, 7); ctx.fill(); return; }
    fCrown(ctx, cx, cy - r * .2, r * 1.05, r * .8, [deep, dark, mid, light, hi], seed + 3, { n: 9, lw: r > 8 ? 1.1 : .8, leaves: Math.round(r * 3), fringe: Math.round(r * .8), holes: 2 });
    if (flowers) { const rr = rng(seed * 101 + 5); const n = Math.max(4, Math.round(r * .9));
      for (let i = 0; i < n; i++) { const a = rr() * 6.283, d = Math.sqrt(rr()) * .8, fx = cx + Math.cos(a) * r * d, fy = cy - r * .3 + Math.sin(a) * r * .6 * d, s = Math.max(.9, r * .1);
        ctx.fillStyle = flowers[i % flowers.length]; for (let k = 0; k < 5; k++) { const b = k / 5 * 6.283 + i; ctx.beginPath(); ctx.arc(fx + Math.cos(b) * s, fy + Math.sin(b) * s, s * .8, 0, 7); ctx.fill(); }
        ctx.fillStyle = '#f2c14e'; ctx.beginPath(); ctx.arc(fx, fy, s * .55, 0, 7); ctx.fill(); } }
  };
})();
