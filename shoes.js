// Shoes, worn like a foot: the end of his tail arcs up and down into the shoe, which stands on the ground.
// (The inline skate is the exception: it's worn lying on its side until he goes skating; see outfit.js.)
// Loaded after closetwear.js. drawLocin calls shoeTail(body, kind) to reshape the tail before drawing,
// then drawTailwear draws the shoe at the tip, its opening where the tail goes in.

// how tall each shoe is from the opening down to the ground (local units, about screen px)
const SHOE_H = { sneaker: 9, hightop: 15, trail: 10, shearling: 17, boot: 19, rainboot: 19, quad: 18, moon: 17, slipper: 8, ballet: 5, clog: 8, flipper: 6, sock: 9 };
// Lift the end of the tail into a little arch that comes down into the shoe's opening.
function shoeTail(body, kind) {
  return body;   // (the tail now stays its own shape and drags the shoe along on its side; see drawTailwear)
  const H = SHOE_H[kind] * 1.25; if (!H || body.length < 12) return body;
  const n = body.length, tip = body[n - 1], ref = body[n - 8];
  if (Math.abs(tip.y - ref.y) > 16 || Math.abs(tip.x - ref.x) < 8) return body;          // climbing or hanging: the shoe just follows the tail
  const N = Math.max(5, Math.round(n * .14)), bi = n - 1 - N, B = body[bi], dir = Math.sign(tip.x - B.x) || 1, reach = Math.max(14, Math.abs(tip.x - B.x));
  const P0 = [B.x, B.y], P1 = [B.x + dir * reach * .35, B.y - H - 12], P2 = [B.x + dir * reach, B.y - H - 14], P3 = [B.x + dir * reach, B.y - H + (B.r || 2) * .3];
  const out = body.slice();
  for (let i = 1; i <= N; i++) { const u = i / N, v = 1 - u, x = v * v * v * P0[0] + 3 * v * v * u * P1[0] + 3 * v * u * u * P2[0] + u * u * u * P3[0], y = v * v * v * P0[1] + 3 * v * v * u * P1[1] + 3 * v * u * u * P2[1] + u * u * u * P3[1];
    out[bi + i] = Object.assign({}, body[bi + i], { x, y }); }
  out.shoeGround = B.y + (B.r || 2) * .8;
  return out;
}
function shoeShade(c, k) { const m = /^#?([0-9a-f]{6})$/i.exec(c || ''); if (!m) return c; const n = parseInt(m[1], 16), f = (v) => Math.max(0, Math.min(255, Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k)))); return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`; }
// the shoe, in a frame where (0,0) is the opening the tail goes into, +y runs down to the sole, the toe points +x
function drawShoeLocal(ctx, kind, c, t) {
  const L = C.line, H = SHOE_H[kind] || 10;
  const fill = (col, lw = 1.1) => { ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = L; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.stroke(); };
  const grad = (col) => { const g = ctx.createLinearGradient(-6, 0, 10, H); g.addColorStop(0, shoeShade(col, .28)); g.addColorStop(1, shoeShade(col, -.22)); return g; };
  // a general shoe outline: shaft half-width w, toe reaches tl in front, the vamp is th tall at the toe, sole thickness so
  const shape = (w, tl, th, heelB = 1.5) => { ctx.beginPath(); ctx.moveTo(-w, 0); ctx.lineTo(-w - .4, H - 3); ctx.quadraticCurveTo(-w - heelB, H, -w + 1, H); ctx.lineTo(tl - 3, H); ctx.quadraticCurveTo(tl + 1.6, H, tl + .4, H - th * .55); ctx.quadraticCurveTo(tl - 1, H - th, tl - 6, H - th); ctx.quadraticCurveTo(w + 1.4, H - th - 1, w, Math.min(H - th, H * .5)); ctx.lineTo(w, 0); ctx.closePath(); };
  const sole = (x0, x1, h, col) => { ctx.beginPath(); ctx.roundRect(x0, H - h, x1 - x0, h + .6, h * .5); fill(col, .9); };
  const opening = (w, col = '#1a1420') => { ctx.beginPath(); ctx.ellipse(0, 0, w, 1.6, 0, 0, Math.PI * 2); ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = L; ctx.lineWidth = .8; ctx.stroke(); };
  const laces = (x0, y0, n, dx, dy) => { ctx.strokeStyle = '#ffffff'; ctx.lineWidth = .7; for (let i = 0; i < n; i++) { ctx.beginPath(); ctx.moveTo(x0 + i * dx - 1.4, y0 + i * dy); ctx.lineTo(x0 + i * dx + 1.4, y0 + i * dy + .9); ctx.stroke(); } };
  if (kind === 'sneaker') {
    shape(4.4, 13, 6.6); fill('#f4f2ee'); sole(-6, 14, 3.2, '#2a2a33');
    ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(-3, H - 4); ctx.quadraticCurveTo(4, H - 8.5, 10, H - 4.6); ctx.lineTo(7, H - 3.4); ctx.quadraticCurveTo(2, H - 5.6, -3, H - 3.2); ctx.fill();
    laces(2.6, 2.2, 3, 1.6, 1.1); opening(4.4);
  } else if (kind === 'hightop') {
    shape(4.6, 13, 6.4); fill(grad(c)); sole(-6, 14, 2.6, '#f4f2ee');
    ctx.beginPath(); ctx.moveTo(8, H - 2.6); ctx.quadraticCurveTo(13.5, H - 3, 13, H - 6); ctx.quadraticCurveTo(11, H - 7, 8, H - 6.4); ctx.closePath(); fill('#f4f2ee', .8);
    ctx.fillStyle = '#f4f2ee'; ctx.beginPath(); ctx.arc(-1.6, H * .45, 2, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = c; ctx.beginPath(); ctx.arc(-1.6, H * .45, .9, 0, Math.PI * 2); ctx.fill();
    laces(3.4, 1.6, 6, .9, 1.7); opening(4.6);
  } else if (kind === 'trail') {
    shape(4.4, 14, 7.2); fill(grad(c)); sole(-6.4, 15, 3.4, '#ff7a1a');
    ctx.fillStyle = '#2a2a33'; for (let x = -5; x < 14; x += 2.6) ctx.fillRect(x, H - .4, 1.4, 1.2);
    ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = .5; for (let y = 3; y < H - 3; y += 1.6) { ctx.beginPath(); ctx.moveTo(-4, y); ctx.lineTo(4, y + 1); ctx.stroke(); }
    ctx.strokeStyle = '#ffe600'; ctx.lineWidth = .8; ctx.beginPath(); ctx.moveTo(3, 2); ctx.lineTo(8, H - 5); ctx.stroke(); ctx.fillStyle = '#ffe600'; ctx.beginPath(); ctx.arc(3, 2, 1, 0, Math.PI * 2); ctx.fill(); opening(4.4);
  } else if (kind === 'shearling') {
    shape(5.4, 13, 7, 2.4); fill(grad(c)); sole(-7, 13.6, 2.2, shoeShade(c, -.45));
    ctx.beginPath(); ctx.roundRect(-6.6, -2.4, 13.2, 5, 2.4); fill('#f6efe2', .9);
    ctx.fillStyle = 'rgba(160,140,110,.4)'; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.arc(-5.6 + i * 1.4, -.4 + (i % 2), .7, 0, Math.PI * 2); ctx.fill(); }
    ctx.strokeStyle = 'rgba(80,50,20,.35)'; ctx.lineWidth = .5; ctx.setLineDash([1, 1]); ctx.beginPath(); ctx.moveTo(-5.4, 4); ctx.lineTo(-5.6, H - 3); ctx.stroke(); ctx.setLineDash([]); opening(5.6, '#e8dcc6');
  } else if (kind === 'boot') {   // cowboy boot: pointed toe, stacked heel, swirly stitching, a dip at the top
    ctx.beginPath(); ctx.moveTo(-5.2, 0); ctx.quadraticCurveTo(0, 2.4, 5.2, 0); ctx.lineTo(5.6, H - 8); ctx.quadraticCurveTo(9, H - 7.6, 15.5, H - 2); ctx.quadraticCurveTo(16.4, H - .6, 14, H - .4); ctx.lineTo(-1, H - .6); ctx.lineTo(-1.6, H + .4);
    ctx.lineTo(-5.4, H + .4); ctx.lineTo(-5.8, H - 4); ctx.closePath(); fill(grad(c));
    ctx.beginPath(); ctx.moveTo(-5.4, H - 3.6); ctx.lineTo(-1.2, H - 3.6); ctx.lineTo(-1.6, H + .4); ctx.lineTo(-5.4, H + .4); ctx.closePath(); fill(shoeShade(c, -.45), .8);
    ctx.strokeStyle = shoeShade(c, .55); ctx.lineWidth = .6; ctx.beginPath(); ctx.moveTo(-2, 4); ctx.bezierCurveTo(2, 2, 3, 7, -1, 8); ctx.bezierCurveTo(-4, 9, -2, 12, 2, 11); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(6, H - 6); ctx.quadraticCurveTo(10, H - 6, 13, H - 2.6); ctx.stroke();
    ctx.fillStyle = '#d6d6dc'; ctx.beginPath(); ctx.moveTo(-6, H - 1.2); ctx.lineTo(-8.6, H - 2.4); ctx.lineTo(-8.6, H); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.ellipse(0, .6, 5.2, 1.5, 0, 0, Math.PI * 2); ctx.fillStyle = '#1a1420'; ctx.fill();
  } else if (kind === 'rainboot') {
    shape(5.2, 12.6, 7.4, 2); fill(grad(c)); sole(-6.8, 13.4, 2.4, shoeShade(c, -.5));
    ctx.fillStyle = 'rgba(255,255,255,.45)'; ctx.beginPath(); ctx.roundRect(-3.6, 2, 1.8, H - 7, 1); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = .6; for (let x = -6; x < 13; x += 2) { ctx.beginPath(); ctx.moveTo(x, H - 1.6); ctx.lineTo(x + 1, H + .4); ctx.stroke(); }
    ctx.beginPath(); ctx.roundRect(-5.8, -1.2, 11.6, 2.6, 1.2); fill(shoeShade(c, -.15), .8); opening(5.2);
  } else if (kind === 'quad') {   // a roller skate: boot, toe stop and four fat wheels
    const lift = 4; ctx.save(); ctx.translate(0, -lift);
    shape(4.8, 13, 7); fill(grad(c)); ctx.beginPath(); ctx.roundRect(-6, H - 1.6, 20, 2.4, 1); fill('#f2f2f2', .8);
    laces(3.2, 2, 5, 1, 1.6); ctx.restore();
    ctx.beginPath(); ctx.arc(14.6, H - 1.2, 1.8, 0, Math.PI * 2); fill('#e0302a', .8);
    for (const wx of [-3.6, 8.6]) { ctx.save(); ctx.translate(wx, H - 1.6); ctx.rotate(t * 3); ctx.beginPath(); ctx.arc(0, 0, 2.8, 0, Math.PI * 2); fill('#ff8ac0', .8); ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(0, 0, 1, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
    ctx.save(); ctx.translate(0, -lift); opening(4.8); ctx.restore();
  } else if (kind === 'moon') {   // a big puffy quilted boot
    ctx.beginPath(); ctx.moveTo(-6, 0); ctx.bezierCurveTo(-8.6, 6, -9, H - 2, -5, H); ctx.lineTo(11, H); ctx.bezierCurveTo(17, H, 16, H - 8, 9, H - 8.6); ctx.bezierCurveTo(7, H - 10, 7.6, 6, 6, 0); ctx.closePath(); fill(grad(c));
    ctx.strokeStyle = shoeShade(c, -.3); ctx.lineWidth = .6; for (const y of [4, 8, 12]) { ctx.beginPath(); ctx.moveTo(-7.4, y); ctx.quadraticCurveTo(0, y + 1.4, 7, y); ctx.stroke(); }
    sole(-7, 14.6, 2.4, '#dcdcdc'); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = .8; ctx.beginPath(); ctx.moveTo(-1, 3); ctx.lineTo(3, 5); ctx.moveTo(3, 3); ctx.lineTo(-1, 5); ctx.stroke(); opening(6);
  } else if (kind === 'slipper') {   // a fluffy bunny slipper, ears and all
    ctx.beginPath(); ctx.moveTo(-6, 0); ctx.bezierCurveTo(-9, 2, -9, H, -4, H); ctx.lineTo(10, H); ctx.bezierCurveTo(16, H, 16, H - 8, 9, H - 8); ctx.bezierCurveTo(6, H - 8, 6, 0, 6, 0); ctx.closePath(); fill('#fff6fb');
    ctx.fillStyle = 'rgba(230,180,200,.5)'; for (let i = 0; i < 10; i++) { ctx.beginPath(); ctx.arc(-6 + i * 2, H - 1 - (i % 3), .9, 0, Math.PI * 2); ctx.fill(); }
    [[8.6, -.35], [11.4, .2]].forEach(([ex, r]) => { ctx.save(); ctx.translate(ex, H - 7.6); ctx.rotate(r + Math.sin(t * 3 + ex) * .08); ctx.beginPath(); ctx.ellipse(0, -5, 1.8, 5.2, 0, 0, Math.PI * 2); fill('#fff6fb', .8); ctx.beginPath(); ctx.ellipse(0, -5, .8, 3.6, 0, 0, Math.PI * 2); ctx.fillStyle = '#ffb3d1'; ctx.fill(); ctx.restore(); });
    ctx.fillStyle = '#1a1420'; ctx.beginPath(); ctx.arc(11.6, H - 4.6, .8, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#ff8ac0'; ctx.beginPath(); ctx.arc(14, H - 3.6, .9, 0, Math.PI * 2); ctx.fill(); opening(6, '#f3d6e2');
  } else if (kind === 'ballet') {   // satin slipper, ribbons criss-crossing up his tail
    ctx.beginPath(); ctx.moveTo(-4, 0); ctx.quadraticCurveTo(-6.4, H, -2, H); ctx.lineTo(10, H); ctx.quadraticCurveTo(13, H - .6, 12, H - 3); ctx.quadraticCurveTo(8, H - 5, 4, 0); ctx.closePath(); fill(c);
    ctx.strokeStyle = shoeShade(c, -.2); ctx.lineWidth = .9; ctx.beginPath(); ctx.moveTo(-3, 0); ctx.lineTo(3, -5); ctx.moveTo(3, 0); ctx.lineTo(-3, -5); ctx.moveTo(-3, -5); ctx.lineTo(2, -10); ctx.moveTo(3, -5); ctx.lineTo(-2, -10); ctx.stroke();
    ctx.fillStyle = shoeShade(c, -.25); ctx.beginPath(); ctx.ellipse(8, H - 3, 1.6, .9, 0, 0, Math.PI * 2); ctx.fill(); opening(4);
  } else if (kind === 'clog') {   // a chunky rubber garden clog with holes and a strap
    ctx.beginPath(); ctx.moveTo(-5.6, 0); ctx.lineTo(-6, H); ctx.lineTo(10, H); ctx.bezierCurveTo(16, H, 16, H - 9, 9, H - 9); ctx.lineTo(5.6, H - 8); ctx.lineTo(5.6, 0); ctx.closePath(); fill(grad(c));
    ctx.fillStyle = shoeShade(c, -.35); for (const [hx, hy] of [[8, H - 6.4], [11, H - 5.6], [13, H - 3.8], [9.4, H - 3.6]]) { ctx.beginPath(); ctx.arc(hx, hy, .8, 0, Math.PI * 2); ctx.fill(); }
    ctx.strokeStyle = shoeShade(c, -.25); ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(-5.4, H - 4); ctx.quadraticCurveTo(-8, H - 2, -5.8, H - 1); ctx.stroke(); sole(-6.4, 14.6, 1.6, shoeShade(c, -.4)); opening(5.6);
  } else if (kind === 'flipper') {   // a swim fin: a little foot pocket and a long flappy blade
    const fl = Math.sin(t * 4) * 1.4;
    ctx.beginPath(); ctx.moveTo(4, H - 4); ctx.quadraticCurveTo(14, H - 6 + fl, 26, H - 3 + fl); ctx.lineTo(27, H + fl * .3); ctx.quadraticCurveTo(14, H + .6, 4, H); ctx.closePath(); fill(shoeShade(c, .2), .9);
    ctx.strokeStyle = shoeShade(c, -.2); ctx.lineWidth = .6; for (const y of [-2.4, -1]) { ctx.beginPath(); ctx.moveTo(6, H + y); ctx.quadraticCurveTo(15, H + y - 1 + fl * .5, 25, H + y * .5 + fl); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(-4.4, 0); ctx.lineTo(-5, H); ctx.lineTo(7, H); ctx.quadraticCurveTo(8, H - 4, 4.4, H - 5); ctx.lineTo(4.4, 0); ctx.closePath(); fill(grad(c)); opening(4.4);
  } else if (kind === 'sock') {   // a stripy sock: soft heel, rounded toe, and the stripes run up his tail
    ctx.beginPath(); ctx.moveTo(-4, -6); ctx.lineTo(-4, H - 3); ctx.quadraticCurveTo(-5.6, H, -2, H); ctx.lineTo(9, H); ctx.quadraticCurveTo(13, H, 12.6, H - 3.2); ctx.quadraticCurveTo(12, H - 6, 6, H - 6); ctx.quadraticCurveTo(4, H - 6, 4, H - 8); ctx.lineTo(4, -6); ctx.closePath();
    ctx.save(); ctx.clip(); ctx.fillStyle = '#f6f2ea'; ctx.fillRect(-8, -8, 24, H + 10); ctx.fillStyle = c; for (let y = -6; y < H - 2; y += 4) ctx.fillRect(-8, y, 24, 2); ctx.fillStyle = shoeShade(c, -.2); ctx.fillRect(-8, H - 3.4, 24, 4); ctx.restore();
    ctx.strokeStyle = L; ctx.lineWidth = 1; ctx.stroke(); ctx.beginPath(); ctx.ellipse(0, -6, 4, 1.2, 0, 0, Math.PI * 2); ctx.fillStyle = '#e6dfd2'; ctx.fill(); ctx.stroke();
  }
}
(function () {
  if (typeof drawTailwear !== 'function') return;
  const prevTail = drawTailwear;
  drawTailwear = function (ctx, kind, body, t, color) {
    if (!SHOE_H[kind] || body.length < 4) return prevTail(ctx, kind, body, t, color);
    // the shoe goes wherever the tip of his tail goes: the tail runs into its opening, so it lies on its side along
    // the tail's direction with the toe pointing up at the sky, and it drags, scuffs and wiggles as the tip does
    const n = body.length, tip = body[n - 1], prev = body[n - 3], back = body[Math.max(0, n - 7)];
    const ang = Math.atan2(tip.y - prev.y, tip.x - prev.x), flip = Math.cos(ang) >= 0 ? 1 : -1;
    // a little extra flop, more when the tip is bending (it's being dragged round)
    const bend = Math.atan2(prev.y - back.y, prev.x - back.x) - ang, wob = Math.sin(t * 7.3 + n) * .07 + Math.max(-.25, Math.min(.25, bend * .6));
    const c = color || '#7a3cc4';
    // a scuffed shadow on the ground under it
    ctx.save(); ctx.globalAlpha = .18; ctx.fillStyle = '#1a1020'; ctx.beginPath(); ctx.ellipse(tip.x + Math.cos(ang) * 10, tip.y + (tip.r || 3) + 1.5, 13, 2, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    ctx.save(); ctx.translate(tip.x, tip.y);
    ctx.rotate(ang - Math.PI / 2 + wob * flip);
    ctx.scale(1.25 * (flip > 0 ? 1 : -1), 1.25);
    ctx.translate(3.5, -1);   // lift it so its heel rests on the ground instead of sinking below it
    drawShoeLocal(ctx, kind, c, t);
    ctx.restore();
  };
})();
