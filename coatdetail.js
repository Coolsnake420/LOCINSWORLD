// Every coat and hoodie on the rail gets its own details, painted over its body: zips, pockets, prints, knit
// bands, numbers, toggles, ruffles. Works on the hanging tube (points with x, y, r down the garment).
(function () {
  const K = 'rgba(28,18,24,.8)';
  const rng = (s) => () => ((s = (s * 16807 + 7) % 2147483647) / 2147483647);
  function covered(pts, key) {
    const G = typeof longSpec === 'function' ? longSpec(LONGWEAR[key] ? key : '_' + key) : null, len = G && G.long ? G.long.len : .2;
    let cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
    const cover = cum[cum.length - 1] * len; let n = 1; while (n < pts.length && cum[n] <= cover) n++; return pts.slice(0, Math.max(2, n));
  }
  window.coatDetails = function (g, pts0, key, t) {
    const T = TOPS[key]; if (!T) return; const P = covered(pts0, key), n = P.length; if (n < 2) return;
    const nn = P.map((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)], dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1; return [-dy / l, dx / l]; });
    const at = (i, k) => { const p = P[Math.max(0, Math.min(n - 1, Math.round(i)))], q = nn[Math.max(0, Math.min(n - 1, Math.round(i)))]; return [p.x + q[0] * p.r * k, p.y + q[1] * p.r * k]; };
    const u2i = (u) => u * (n - 1), top = P[0].y, bot = P[n - 1].y, H = bot - top, W = P[Math.floor(n / 2)].r;
    const along = (k, u0 = 0, u1 = 1) => { g.beginPath(); for (let i = Math.round(u2i(u0)); i <= Math.round(u2i(u1)); i++) { const [x, y] = at(i, k); i === Math.round(u2i(u0)) ? g.moveTo(x, y) : g.lineTo(x, y); } };
    const across = (u, k0 = -1.1, k1 = 1.1) => { const a = at(u2i(u), k0), b = at(u2i(u), k1); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); };
    const band = (u, h, col) => { g.strokeStyle = col; g.lineWidth = h; across(u); g.stroke(); };
    const r = rng(key.length * 131 + key.charCodeAt(0));
    g.save();
    { g.beginPath(); const L = P.map((p, i) => at(i, 1.02)), R = P.map((p, i) => at(i, -1.02)); L.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); for (let i = R.length - 1; i >= 0; i--) g.lineTo(R[i][0], R[i][1]); g.closePath(); g.clip(); }
    g.lineCap = 'round'; g.lineJoin = 'round';
    const zip = (col = '#d8d4e0') => { along(0, .02, .98); g.strokeStyle = K; g.lineWidth = 2.2; g.stroke(); along(0, .02, .98); g.strokeStyle = col; g.lineWidth = 1.2; g.setLineDash([1, 1]); g.stroke(); g.setLineDash([]);
      const [px, py] = at(u2i(.12), 0); g.fillStyle = col; g.beginPath(); g.roundRect(px - 1.4, py, 2.8, 5, 1); g.fill(); g.strokeStyle = K; g.lineWidth = .5; g.stroke(); };
    const pocket = (u = .62, col = 'rgba(0,0,0,.18)') => { const [x0, y0] = at(u2i(u), -.75), [x1] = at(u2i(u), .75), [, y1] = at(u2i(Math.min(.97, u + .22)), 0);
      g.beginPath(); g.moveTo(x0 + 2, y0); g.lineTo(x1 - 2, y0); g.lineTo(x1, y1); g.lineTo(x0, y1); g.closePath(); g.fillStyle = col; g.fill(); g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = .7; g.stroke(); };
    const stitchAlong = (k, col = 'rgba(255,255,255,.45)') => { along(k, .03, .97); g.strokeStyle = col; g.lineWidth = .55; g.setLineDash([1.3, 1.2]); g.stroke(); g.setLineDash([]); };
    const shine = (a = .35) => { along(-.45, .05, .9); g.strokeStyle = `rgba(255,255,255,${a})`; g.lineWidth = 2.4; g.stroke(); along(-.62, .1, .6); g.strokeStyle = `rgba(255,255,255,${a * .6})`; g.lineWidth = 1; g.stroke(); };
    const sprinkle = (fn, count) => { for (let i = 0; i < count; i++) { const u = .05 + r() * .9, k = -.8 + r() * 1.6, [x, y] = at(u2i(u), k); fn(x, y, i); } };
    switch (key) {
      case 'patent': shine(.5); zip(); pocket(.6, 'rgba(255,255,255,.05)'); break;
      case 'puffer': for (let u = .12; u < 1; u += .14) { band(u, 1, 'rgba(70,100,140,.55)'); across(u + .05, -.9, .9); g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 1.6; g.stroke(); } zip('#ffffff'); break;
      case 'cyber': for (const k of [-.7, .7]) { along(k); g.strokeStyle = '#7dff3a'; g.lineWidth = 1.2; g.shadowColor = '#7dff3a'; g.shadowBlur = 4; g.stroke(); g.shadowBlur = 0; }
        band(.45, 3, '#c8ccd8'); { const [x, y] = at(u2i(.45), 0); g.fillStyle = '#2a2d33'; g.fillRect(x - 3, y - 2.4, 6, 4.8); g.strokeStyle = '#c8ccd8'; g.lineWidth = .6; g.strokeRect(x - 3, y - 2.4, 6, 4.8); } shine(.3); break;
      case 'emo': for (let u = .06; u < 1; u += .09) band(u, 2.2, T.accent || '#b81d2b');
        sprinkle((x, y) => { g.strokeStyle = '#d0ccd6'; g.lineWidth = .7; g.beginPath(); g.ellipse(x, y, 2.6, .9, .4, 0, 7); g.stroke(); }, 2); break;
      case 'jersey': { const [x, y] = at(u2i(.45), 0); g.font = `900 ${Math.round(W * 1.15)}px Impact, "Arial Black", sans-serif`; g.textAlign = 'center'; g.lineWidth = 2.4; g.strokeStyle = T.accent || '#7a3cc4'; g.strokeText('99', x, y + W * .4); g.fillStyle = '#ffffff'; g.fillText('99', x, y + W * .4);
        band(.12, 2, '#ffffff'); band(.16, 1.4, T.accent || '#7a3cc4'); } break;
      case 'rugby': for (let u = .14; u < 1; u += .2) band(u, H * .08, '#f2c41c'); { const [x, y] = at(0, 0); g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(x - W * .7, y); g.lineTo(x, y + 7); g.lineTo(x + W * .7, y); g.closePath(); g.fill(); g.strokeStyle = K; g.lineWidth = .6; g.stroke(); } break;
      case 'varsity': break;   // its letter and stripes are already part of the knit
      case 'pjs': sprinkle((x, y, i) => { if (i % 2) { g.fillStyle = '#fff3b0'; g.beginPath(); for (let k = 0; k < 10; k++) { const a = k / 10 * 6.283 - 1.57, rr = k % 2 ? 1 : 2.4; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.fill(); } else { g.fillStyle = '#fff3b0'; g.beginPath(); g.arc(x, y, 2.4, 0, 7); g.fill(); g.fillStyle = T.coat; g.beginPath(); g.arc(x + 1.2, y - .6, 2, 0, 7); g.fill(); } }, 12);
        for (const u of [.15, .3, .45, .6]) { const [x, y] = at(u2i(u), 0); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(x, y, 1.3, 0, 7); g.fill(); g.strokeStyle = K; g.lineWidth = .4; g.stroke(); } break;
      case 'fairisle': for (const u of [.2, .55]) { band(u, H * .1, '#efe3cc'); for (let k = -1; k <= 1; k += .25) { const [x, y] = at(u2i(u), k); g.fillStyle = '#b81d2b'; g.beginPath(); g.moveTo(x, y - 2.4); g.lineTo(x + 2, y); g.lineTo(x, y + 2.4); g.lineTo(x - 2, y); g.closePath(); g.fill(); } band(u - .05, 1, '#2f6f73'); band(u + .05, 1, '#2f6f73'); } break;
      case 'tiedye': { const [x, y] = at(u2i(.45), 0); const cols = ['#ff5fa8', '#f2c41c', '#39c6e8', '#7a3cc4', '#7dff3a']; for (let i = 0; i < 26; i++) { g.strokeStyle = cols[i % 5]; g.globalAlpha = .55; g.lineWidth = 3; g.beginPath(); g.arc(x, y, 3 + i * 2.2, i * .7, i * .7 + 2.6); g.stroke(); } g.globalAlpha = 1; } break;
      case 'raincoat': shine(.6); for (const u of [.18, .36, .54, .72]) { const [x, y] = at(u2i(u), 0); g.fillStyle = '#7a5230'; g.beginPath(); g.roundRect(x - 3, y - 1, 6, 2, 1); g.fill(); g.strokeStyle = '#2a2a30'; g.lineWidth = .6; g.beginPath(); g.moveTo(x - 4, y); g.lineTo(x + 4, y); g.stroke(); } break;
      case 'robe': { const u = .42, [x, y] = at(u2i(u), 0); band(u, 3.4, T.coatShade || '#8a7a60'); g.strokeStyle = T.coatShade || '#8a7a60'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 6, y + 10, x + 3, y + 22); g.moveTo(x, y); g.quadraticCurveTo(x - 4, y + 12, x - 5, y + 18); g.stroke(); along(-.1, 0, .4); g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 1; g.stroke(); } break;
      case 'track': for (const k of [-.75, -.6, .6, .75]) { along(k); g.strokeStyle = '#ffffff'; g.lineWidth = 1.1; g.stroke(); } zip('#e6e9ee'); shine(.3); break;
      case 'camo': sprinkle((x, y, i) => { g.fillStyle = ['#3a4a28', '#6b6a3a', '#2a2a22', '#8a7f55'][i % 4]; g.beginPath(); for (let k = 0; k < 7; k++) { const a = k / 7 * 6.283, rr = 3 + r() * 3; g.lineTo(x + Math.cos(a) * rr * 1.4, y + Math.sin(a) * rr); } g.closePath(); g.fill(); }, 22); break;
      case 'checker': break;
      case 'denim': stitchAlong(.55, '#e8a33c'); stitchAlong(-.55, '#e8a33c'); for (const u of [.15, .3, .45, .6, .75]) { const [x, y] = at(u2i(u), 0); g.fillStyle = '#c9a14f'; g.beginPath(); g.arc(x, y, 1.4, 0, 7); g.fill(); g.strokeStyle = K; g.lineWidth = .4; g.stroke(); }
        { const [x, y] = at(u2i(.2), .5); g.strokeStyle = '#e8a33c'; g.setLineDash([1, 1]); g.lineWidth = .5; g.strokeRect(x - 3.4, y - 2, 6.8, 6); g.setLineDash([]); } break;
      case 'cloud': sprinkle((x, y) => { g.fillStyle = 'rgba(255,255,255,.75)'; for (const [a, b, rr] of [[0, 0, 3], [3, -1, 2.4], [-3, -.6, 2.2], [1.4, -2, 2]]) { g.beginPath(); g.arc(x + a, y + b, rr, 0, 7); g.fill(); } }, 9); break;
      case 'velour': shine(.45); { const [x, y] = at(u2i(.2), -.45); g.fillStyle = '#ffe3f2'; g.beginPath(); g.moveTo(x, y + 2.5); g.bezierCurveTo(x - 4, y - .5, x - 2, y - 3.5, x, y - 1.2); g.bezierCurveTo(x + 2, y - 3.5, x + 4, y - .5, x, y + 2.5); g.fill();
        sprinkle((sx, sy) => { g.fillStyle = 'rgba(255,255,255,.9)'; g.fillRect(sx - .5, sy - .5, 1, 1); }, 14); } zip('#ffd6ec'); break;
      case 'flannel': for (let u = .05; u < 1; u += .11) { band(u, 2.6, 'rgba(20,16,30,.45)'); band(u + .04, .6, 'rgba(255,240,200,.5)'); } for (const k of [-.6, 0, .6]) { along(k); g.strokeStyle = 'rgba(20,16,30,.4)'; g.lineWidth = 2.4; g.stroke(); }
        for (const u of [.15, .3, .45, .6]) { const [x, y] = at(u2i(u), .08); g.fillStyle = '#efe3cc'; g.beginPath(); g.arc(x, y, 1.1, 0, 7); g.fill(); } break;
      case 'fleece': sprinkle((x, y) => { g.fillStyle = 'rgba(255,255,255,.25)'; g.beginPath(); g.arc(x, y, 1, 0, 7); g.fill(); }, 60); zip('#2a2a30'); { const [x, y] = at(u2i(.22), .45); g.strokeStyle = '#2a2a30'; g.lineWidth = 1; g.beginPath(); g.moveTo(x - 3, y - 3); g.lineTo(x + 2, y + 3); g.stroke(); } break;
      case 'prairie': // tiers with ruffled seams, smocking up top, tiny flowers, a ribbon bow at the neck
        for (let i = 0; i < 6; i++) { const u = .1 + i * .045; across(u, -.9, .9); g.strokeStyle = 'rgba(150,110,140,.5)'; g.lineWidth = .5; g.setLineDash([1, 1]); g.stroke(); g.setLineDash([]); }
        for (const u of [.42, .7]) { const [x0, y0] = at(u2i(u), -1.1), [x1, y1] = at(u2i(u), 1.1); g.strokeStyle = T.coatShade || '#cbb894'; g.lineWidth = 1; g.beginPath(); for (let s = 0; s <= 16; s++) { const x = x0 + (x1 - x0) * s / 16, y = y0 + (y1 - y0) * s / 16 + (s % 2 ? 2.4 : 0); s ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }
        sprinkle((x, y, i) => { g.fillStyle = ['#c9a7d8', '#f4a6c8', '#a8d4a0'][i % 3]; for (let k = 0; k < 5; k++) { const a = k / 5 * 6.283; g.beginPath(); g.arc(x + Math.cos(a) * 1.1, y + Math.sin(a) * 1.1, .8, 0, 7); g.fill(); } g.fillStyle = '#f2c14e'; g.beginPath(); g.arc(x, y, .5, 0, 7); g.fill(); }, 16);
        { const [x, y] = at(1, 0); g.fillStyle = '#c9a7d8'; g.beginPath(); g.ellipse(x - 3, y + 2, 3, 1.7, -.3, 0, 7); g.ellipse(x + 3, y + 2, 3, 1.7, .3, 0, 7); g.fill(); g.strokeStyle = '#c9a7d8'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y + 2); g.lineTo(x - 2, y + 9); g.moveTo(x, y + 2); g.lineTo(x + 2.4, y + 8); g.stroke(); g.fillStyle = '#b48ac6'; g.beginPath(); g.arc(x, y + 2, 1.2, 0, 7); g.fill(); } break;
      case 'longhood': stitchAlong(.7); stitchAlong(-.7); pocket(.35); break;
      case 'trench': for (const k of [-.35, .35]) for (const u of [.12, .24, .36]) { const [x, y] = at(u2i(u), k); g.fillStyle = '#3a2416'; g.beginPath(); g.arc(x, y, 1.3, 0, 7); g.fill(); }
        band(.42, 3.2, T.coatShade || '#8a6a40'); { const [x, y] = at(u2i(.42), .1); g.fillStyle = '#c9a14f'; g.fillRect(x - 2.2, y - 2, 4.4, 4); g.fillStyle = T.coatShade || '#8a6a40'; g.fillRect(x - 1, y - 1, 2, 2); } break;
      case 'vneck': break;
      default: stitchAlong(.7); pocket();
    }
    g.restore();
  };
})();
