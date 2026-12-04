// Outfits and accessories. Drawn on top of Locin by drawLocin when the model
// carries an `outfit`: { top, eyes, head, ears, neck, belt, chain, tail }.
// Every piece is an original design in the spirit of Y2K, cyber goth, emo
// and late-90s rollerblading styles.

// ---------------------------------------------------------------- tops (hoodie fabrics)
// Each top recolours the hoodie and hood, and can add a pattern on the body of it.
const TOPS = {
  patent: { name: 'Patent hoodie', coat: '#131218', coatLight: '#4a4c63', coatShade: '#08080b', coatShine: 'rgba(225,230,255,0.85)', lining: '#a32d33', string: '#e4ddd2', clasp: '#d8d4e0', pattern: 'none' },
  puffer: { name: 'Chrome puffer', coat: '#a9c9e8', coatLight: '#eef7ff', coatShade: '#6f8fb3', coatShine: 'rgba(255,255,255,0.95)', lining: '#f4a6d7', string: '#ffffff', clasp: '#e9e4f5', pattern: 'quilt', sheen: true },
  cyber: { name: 'Cyber vinyl', coat: '#0d0d12', coatLight: '#3a3d4a', coatShade: '#050507', coatShine: 'rgba(190,255,120,0.75)', lining: '#7dff3a', string: '#7dff3a', clasp: '#c8ccd8', pattern: 'neon', accent: '#7dff3a' },
  emo: { name: 'Striped hoodie', coat: '#16141a', coatLight: '#3c3842', coatShade: '#0a090c', coatShine: 'rgba(230,220,235,0.6)', lining: '#c4202f', string: '#e8e3ea', clasp: '#d0ccd6', pattern: 'stripes', accent: '#b81d2b' },
  jersey: { name: '99 jersey', coat: '#1f8f8c', coatLight: '#5cc9c2', coatShade: '#13615f', coatShine: 'rgba(255,255,255,0.7)', lining: '#7a3cc4', string: '#ffffff', clasp: '#f2f2f2', pattern: 'jersey', accent: '#7a3cc4', trim: '#ffffff' },
};
const TOP_KEYS = ['coat', 'coatLight', 'coatShade', 'coatShine', 'lining', 'string', 'clasp'];
// colourways: any top can be worn in another colour (its base, light and shade follow; trims stay)
const wayShade = (c, k) => { const n = parseInt(c.slice(1), 16), f = (v) => Math.max(0, Math.min(255, Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k)))); return '#' + [f(n >> 16), f((n >> 8) & 255), f(n & 255)].map((v) => v.toString(16).padStart(2, '0')).join(''); };
function withTop(top, fn, way) {
  const T = TOPS[top]; const W = typeof way === 'string' && /^#[0-9a-f]{6}$/i.test(way) ? way : null;
  if (!T || (top === 'patent' && !W)) return fn();
  const saved = {}; for (const k of TOP_KEYS) { saved[k] = C[k]; C[k] = T[k]; }
  if (W) { C.coat = W; C.coatLight = wayShade(W, .35); C.coatShade = wayShade(W, -.45); window.TOP_WAY = W; }
  try { return fn(); } finally { for (const k of TOP_KEYS) C[k] = saved[k]; window.TOP_WAY = null; }
}

// the outline of the hoodie's body (matches drawHoodie)
function hoodieShape(neck, curled) {
  const slim = 1 - 0.45 * (curled || 0);
  const part = neck.slice(1).map((p, i, arr) => ({ x: p.x, y: p.y, r: p.r + (9.8 + 2.2 * (1 - i / arr.length)) * slim }));
  const nn = part.map((p, i) => perp([part[Math.max(0, i - 1)].x, part[Math.max(0, i - 1)].y], [part[Math.min(part.length - 1, i + 1)].x, part[Math.min(part.length - 1, i + 1)].y]));
  return { part, nn };
}
// Patterns on the body of the top.
function drawTopPattern(ctx, neck, face, t, top, curled) {
  const T = TOPS[top]; if (!T || T.pattern === 'none' || neck.length < 4) return;
  const { part, nn } = hoodieShape(neck, curled);
  const n = part.length;
  const outline = part.map((p, i) => off([p.x, p.y], nn[i], p.r)).concat(part.slice().reverse().map((p, i) => off([p.x, p.y], nn[n - 1 - i], -p.r)));
  ctx.save(); smoothPath(ctx, outline); ctx.clip();
  ctx.lineCap = 'round';
  const across = (i, k0 = -1.1, k1 = 1.1) => { const p = part[i]; return [off([p.x, p.y], nn[i], p.r * k0), off([p.x, p.y], nn[i], p.r * k1)]; };
  if (T.pattern === 'quilt') {
    // puffy channels with a soft highlight on each
    for (let i = 1; i < n - 1; i += 2) {
      const [a, b] = across(i);
      ctx.strokeStyle = 'rgba(80,110,150,0.55)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
      if (i + 1 < n) { const [c, d] = across(i + 1, -0.8, 0.8); ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(c[0], c[1]); ctx.lineTo(d[0], d[1]); ctx.stroke(); }
    }
    // chrome shimmer
    const g = ctx.createLinearGradient(part[0].x - 20, part[0].y, part[n - 1].x + 20, part[n - 1].y);
    g.addColorStop(0, 'rgba(255,190,240,0.25)'); g.addColorStop(0.5, 'rgba(255,255,255,0.0)'); g.addColorStop(1, 'rgba(150,230,255,0.3)');
    ctx.fillStyle = g; smoothPath(ctx, outline); ctx.fill();
  } else if (T.pattern === 'stripes') {
    for (let i = 0; i < n - 1; i += 2) {
      const [a, b] = across(i, -1.3, 1.3), [c, d] = across(Math.min(n - 1, i + 1), -1.3, 1.3);
      ctx.fillStyle = T.accent; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(d[0], d[1]); ctx.lineTo(c[0], c[1]); ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = 'rgba(0,0,0,0.18)'; smoothPath(ctx, outline); ctx.fill();
  } else if (T.pattern === 'neon') {
    // two reflective strips running down the front, and a strap with a buckle
    for (const k of [-0.45, 0.25]) {
      const line = part.map((p, i) => off([p.x, p.y], nn[i], p.r * k * face));
      ctx.strokeStyle = T.accent; ctx.lineWidth = 2.2; ctx.shadowColor = T.accent; ctx.shadowBlur = 5;
      smoothPath(ctx, line, false); ctx.stroke(); ctx.shadowBlur = 0;
      ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 0.6; smoothPath(ctx, line, false); ctx.stroke();
    }
    const si = Math.floor(n * 0.45), [a, b] = across(si);
    ctx.strokeStyle = '#2a2c35'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
    const m = mid(a, b); ctx.fillStyle = '#c8ccd8'; ctx.fillRect(m[0] - 2.2, m[1] - 2.2, 4.4, 4.4); ctx.fillStyle = '#2a2c35'; ctx.fillRect(m[0] - 1, m[1] - 1, 2, 2);
  } else if (T.pattern === 'jersey') {
    // a bold side panel, a contrast stripe and a little star badge
    const side = part.map((p, i) => off([p.x, p.y], nn[i], p.r * 0.75 * -face));
    ctx.strokeStyle = T.accent; ctx.lineWidth = 6; smoothPath(ctx, side, false); ctx.stroke();
    const line = part.map((p, i) => off([p.x, p.y], nn[i], p.r * 0.45 * -face));
    ctx.strokeStyle = T.trim; ctx.lineWidth = 1.6; smoothPath(ctx, line, false); ctx.stroke();
    for (const i of [Math.floor(n * 0.3), Math.floor(n * 0.3) + 1]) { const [a, b] = across(i); ctx.strokeStyle = T.trim; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
    const si = Math.floor(n * 0.6), bp = off([part[si].x, part[si].y], nn[si], part[si].r * 0.3 * face);
    ctx.fillStyle = T.trim; ctx.beginPath();
    for (let k = 0; k < 10; k++) { const a = (k / 10) * Math.PI * 2 - Math.PI / 2, r = k % 2 ? 1.5 : 3.6; ctx.lineTo(bp[0] + Math.cos(a) * r, bp[1] + Math.sin(a) * r); }
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

// ---------------------------------------------------------------- eyewear (head frame)
const EYEWEAR = { shield: 'Shield shades', ovals: 'Tiny oval shades', goggles: 'Cyber goggles', wrap: 'Sport wraps' };
function drawEyewear(ctx, kind, v, t) {
  if (!kind) return;
  const av = Math.abs(v), s = Math.sign(v) || 1;
  const spread = 6.6 - 1.3 * av, center = 4.6 * v, y = -0.2;
  const eye = (side) => ({ x: center + side * spread, k: side === s && av > 0.05 ? 1 - 0.42 * av : 1 + 0.05 * av });
  const L = eye(-1), R = eye(1);
  if (kind === 'shield' || kind === 'wrap') {
    // one curved lens across both eyes, wrapping round the side of his face
    const x0 = L.x - 7 * L.k, x1 = R.x + 7 * R.k;
    const top = kind === 'wrap' ? y - 4.5 : y - 6.2, bot = kind === 'wrap' ? y + 4 : y + 5;
    ctx.beginPath();
    ctx.moveTo(x0, top + 1.5); ctx.quadraticCurveTo((x0 + x1) / 2, top - 2.2, x1, top + 1.5);
    ctx.quadraticCurveTo(x1 + 1, bot - 1, x1 - 2, bot); ctx.quadraticCurveTo((x0 + x1) / 2 + 2, bot - 2.8, (x0 + x1) / 2, bot - 2.4);
    ctx.quadraticCurveTo((x0 + x1) / 2 - 2, bot - 2.8, x0 + 2, bot); ctx.quadraticCurveTo(x0 - 1, bot - 1, x0, top + 1.5); ctx.closePath();
    const g = ctx.createLinearGradient(x0, top, x1, bot);
    if (kind === 'shield') { g.addColorStop(0, 'rgba(120,190,255,0.62)'); g.addColorStop(0.5, 'rgba(190,140,255,0.6)'); g.addColorStop(1, 'rgba(255,150,210,0.62)'); }
    else { g.addColorStop(0, 'rgba(255,150,40,0.7)'); g.addColorStop(0.55, 'rgba(255,90,60,0.65)'); g.addColorStop(1, 'rgba(60,90,220,0.7)'); }
    ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = kind === 'shield' ? '#d8dbe6' : '#1a1a22'; ctx.lineWidth = 1.1; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 1; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x0 + 3, top + 2.4); ctx.quadraticCurveTo((x0 + x1) / 2 - 3, top, (x0 + x1) / 2 + 1, top + 0.8); ctx.stroke();
    // arm going back toward his ear
    ctx.strokeStyle = kind === 'shield' ? '#d8dbe6' : '#1a1a22'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(s > 0 ? x0 : x1, top + 2); ctx.lineTo((s > 0 ? x0 : x1) - s * 5, top + 1); ctx.stroke();
  } else if (kind === 'ovals') {
    for (const e of [L, R]) {
      ctx.save(); ctx.translate(e.x, y + 0.6); ctx.scale(e.k, 1);
      ctx.beginPath(); ctx.ellipse(0, 0, 4.6, 3.3, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,120,190,0.5)'; ctx.fill(); ctx.strokeStyle = '#e7e7ee'; ctx.lineWidth = 0.9; ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.beginPath(); ctx.ellipse(-1.6, -1.2, 1.4, 0.7, -0.4, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    ctx.strokeStyle = '#e7e7ee'; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(L.x + 4.4 * L.k, y); ctx.quadraticCurveTo((L.x + R.x) / 2, y - 1.6, R.x - 4.4 * R.k, y); ctx.stroke();
  } else if (kind === 'goggles') {
    // strap first, then two chunky round lenses with neon rims
    ctx.strokeStyle = '#121218'; ctx.lineWidth = 3.2; ctx.beginPath(); ctx.moveTo(L.x - 9, y - 1); ctx.lineTo(R.x + 9, y - 1); ctx.stroke();
    for (const e of [L, R]) {
      ctx.save(); ctx.translate(e.x, y); ctx.scale(e.k, 1);
      ctx.beginPath(); ctx.arc(0, 0, 5.6, 0, Math.PI * 2); ctx.fillStyle = '#1b1c22'; ctx.fill();
      ctx.beginPath(); ctx.arc(0, 0, 4.2, 0, Math.PI * 2); ctx.fillStyle = 'rgba(125,255,58,0.35)'; ctx.fill();
      ctx.strokeStyle = '#7dff3a'; ctx.lineWidth = 1.1; ctx.shadowColor = '#7dff3a'; ctx.shadowBlur = 4; ctx.stroke(); ctx.shadowBlur = 0;
      for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2; ctx.fillStyle = '#9aa0b0'; ctx.beginPath(); ctx.arc(Math.cos(a) * 4.9, Math.sin(a) * 4.9, 0.45, 0, Math.PI * 2); ctx.fill(); }
      ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.beginPath(); ctx.ellipse(-1.6, -1.6, 1.3, 0.7, -0.6, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
  }
}

// ---------------------------------------------------------------- headwear (head frame, hood down only)
const HEADWEAR = { visor: 'Sport visor', beanie: 'Knit beanie', pombeanie: 'Pom-pom ears beanie', trucker: 'Trucker hat', bucket: 'Bucket hat' };
function drawHeadwear(ctx, kind, v, t, color, color2) {
  if (kind === 'beanie' || kind === 'pombeanie') return drawBeanieOn(ctx, kind, v, t, color || '#c65a2e', color2);
  if (kind === 'trucker') return drawTruckerOn(ctx, v, t, color || '#1f8f8c', color2 || '#f2f2f2');
  if (kind === 'bucket') return drawBucketOn(ctx, v, t, color || '#d9c9a8', color2 || '#5a6a3a');
  if (kind !== 'visor') return;
  const s = Math.sign(v) || 1, av = Math.abs(v);
  const c = color || '#7a3cc4';
  // headband round his head
  ctx.lineCap = 'round';
  ctx.strokeStyle = C.line; ctx.lineWidth = 4.8; ctx.beginPath(); ctx.ellipse(1.2 * v, -6.5, 13.4, 6.5, 0, Math.PI * 1.02, Math.PI * 1.98); ctx.stroke();
  ctx.strokeStyle = c; ctx.lineWidth = 3.4; ctx.stroke();
  // bill sticking out the front (toward where he faces)
  const bx = 8 * v, bw = 12 - 4 * av, reach = 6 + 9 * av;
  ctx.beginPath(); ctx.moveTo(bx - bw, -10); ctx.quadraticCurveTo(bx + s * reach * 0.6, -14, bx + s * reach + bw * (1 - av), -9.5);
  ctx.quadraticCurveTo(bx + s * reach * 0.4, -6.5, bx - bw, -8.4); ctx.closePath();
  const g = ctx.createLinearGradient(0, -14, 0, -6); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#d9d6e6');
  ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = C.line; ctx.lineWidth = 1.1; ctx.stroke();
  ctx.strokeStyle = c; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(bx - bw + 1, -9.4); ctx.quadraticCurveTo(bx + s * reach * 0.5, -11.6, bx + s * reach + bw * (1 - av) - 1, -9.4); ctx.stroke();
}

function hatShade(ctx, x0, y0, x1, y1, col) { const g = ctx.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, rShadeO(col, 0.18)); g.addColorStop(0.6, col); g.addColorStop(1, rShadeO(col, -0.22)); return g; }
function rShadeO(hex, k) { const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255; const f = (c) => Math.round(k >= 0 ? c + (255 - c) * k : c * (1 + k)); return `rgb(${f(r)},${f(g)},${f(b)})`; }
function drawBeanieOn(ctx, kind, v, t, col, pom) {
  const cx = 1.0 * v;
  // knit dome over the top of his head
  ctx.beginPath(); ctx.moveTo(cx - 14.6, -4); ctx.bezierCurveTo(cx - 15.5, -18, cx - 8, -24.5, cx, -24.5); ctx.bezierCurveTo(cx + 8, -24.5, cx + 15.5, -18, cx + 14.6, -4); ctx.closePath();
  ctx.fillStyle = hatShade(ctx, cx - 10, -24, cx + 10, -4, col); ctx.fill(); ctx.strokeStyle = C.line; ctx.lineWidth = 1.2; ctx.stroke();
  ctx.save(); ctx.clip(); ctx.strokeStyle = rShadeO(col, -0.25); ctx.lineWidth = 0.55;
  for (let x = -14; x <= 14; x += 2.2) { ctx.beginPath(); ctx.moveTo(cx + x, -4); ctx.quadraticCurveTo(cx + x * 0.7, -16, cx + x * 0.35, -25); ctx.stroke(); }
  ctx.restore();
  // folded cuff
  ctx.beginPath(); ctx.moveTo(cx - 15.4, -9.5); ctx.quadraticCurveTo(cx, -13, cx + 15.4, -9.5); ctx.lineTo(cx + 15.2, -3.2); ctx.quadraticCurveTo(cx, -6.4, cx - 15.2, -3.2); ctx.closePath();
  ctx.fillStyle = rShadeO(col, -0.08); ctx.fill(); ctx.strokeStyle = C.line; ctx.lineWidth = 1.1; ctx.stroke();
  ctx.save(); ctx.clip(); ctx.strokeStyle = rShadeO(col, -0.32); ctx.lineWidth = 0.5; for (let x = -15; x <= 15; x += 1.6) { ctx.beginPath(); ctx.moveTo(cx + x, -13); ctx.lineTo(cx + x, -2); ctx.stroke(); } ctx.restore();
  // little woven tag on the cuff, toward where he faces
  ctx.fillStyle = '#efe3cc'; ctx.fillRect(cx + 6 * v - 2, -9.2, 4, 3); ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 0.4; ctx.strokeRect(cx + 6 * v - 2, -9.2, 4, 3);
  const pc = pom || (kind === 'pombeanie' ? '#f4a6d7' : '#efe3cc');
  const ball = (x, y, r, sway) => { ctx.save(); ctx.translate(x, y); ctx.rotate(sway);
    for (let k = 0; k < 16; k++) { const a = (k / 16) * Math.PI * 2; ctx.fillStyle = k % 2 ? pc : rShadeO(pc, -0.14); ctx.beginPath(); ctx.arc(Math.cos(a) * r * 0.8, Math.sin(a) * r * 0.8, r * 0.5, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = pc; ctx.beginPath(); ctx.arc(0, 0, r * 0.9, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = rShadeO(pc, -0.25); ctx.lineWidth = 0.4; for (let k = 0; k < 10; k++) { const a = k * 0.63; ctx.beginPath(); ctx.moveTo(Math.cos(a) * r * 0.3, Math.sin(a) * r * 0.3); ctx.lineTo(Math.cos(a) * r * 1.1, Math.sin(a) * r * 1.1); ctx.stroke(); }
    ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.beginPath(); ctx.arc(-r * 0.35, -r * 0.35, r * 0.35, 0, Math.PI * 2); ctx.fill(); ctx.restore(); };
  if (kind === 'pombeanie') { const sw = Math.sin(t * 2.1) * 0.08; ball(cx - 9.5, -23, 6.2, sw); ball(cx + 9.5, -23, 6.2, -sw); }
  else ball(cx, -26.5, 4.8, Math.sin(t * 2) * 0.1);
}
function drawTruckerOn(ctx, v, t, col, front) {
  const cx = 1.0 * v, s = Math.sign(v) || 1, av = Math.abs(v);
  // crown: mesh back + foam front
  ctx.beginPath(); ctx.moveTo(cx - 14.8, -6); ctx.bezierCurveTo(cx - 15, -19, cx - 7, -23, cx, -23); ctx.bezierCurveTo(cx + 7, -23, cx + 15, -19, cx + 14.8, -6); ctx.closePath();
  ctx.fillStyle = hatShade(ctx, cx - 10, -23, cx + 10, -6, col); ctx.fill(); ctx.strokeStyle = C.line; ctx.lineWidth = 1.2; ctx.stroke();
  ctx.save(); ctx.clip(); ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 0.4; for (let x = -16; x < 16; x += 1.4) { ctx.beginPath(); ctx.moveTo(cx + x, -24); ctx.lineTo(cx + x, -5); ctx.stroke(); } for (let y = -24; y < -5; y += 1.4) { ctx.beginPath(); ctx.moveTo(cx - 16, y); ctx.lineTo(cx + 16, y); ctx.stroke(); }
  // foam front panel slides toward the side he faces
  const fx = cx + 4.5 * v; ctx.beginPath(); ctx.moveTo(fx - 10, -6.5); ctx.bezierCurveTo(fx - 10.5, -18, fx - 4, -22.6, fx, -22.6); ctx.bezierCurveTo(fx + 4, -22.6, fx + 10.5, -18, fx + 10, -6.5); ctx.closePath();
  ctx.fillStyle = hatShade(ctx, fx - 8, -22, fx + 8, -6, front); ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 0.6; ctx.stroke();
  // original patch: little star
  ctx.fillStyle = '#7a3cc4'; ctx.beginPath(); for (let k = 0; k < 10; k++) { const a = (k / 10) * Math.PI * 2 - Math.PI / 2, rr = k % 2 ? 1.6 : 3.6; ctx.lineTo(fx + Math.cos(a) * rr, -14 + Math.sin(a) * rr); } ctx.closePath(); ctx.fill();
  ctx.restore();
  ctx.fillStyle = C.line; ctx.beginPath(); ctx.arc(cx, -22.6, 1, 0, Math.PI * 2); ctx.fill();
  // curved bill
  const bx = 7 * v, bw = 13 - 4 * av, reach = 5 + 10 * av;
  ctx.beginPath(); ctx.moveTo(bx - bw, -7.5); ctx.quadraticCurveTo(bx + s * reach * 0.6, -10.5, bx + s * reach + bw * (1 - av), -7); ctx.quadraticCurveTo(bx + s * reach * 0.5, -2.6, bx - bw, -5.2); ctx.closePath();
  ctx.fillStyle = hatShade(ctx, 0, -10, 0, -3, col); ctx.fill(); ctx.strokeStyle = C.line; ctx.lineWidth = 1.1; ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.setLineDash([1, 1]); ctx.lineWidth = 0.5; ctx.beginPath(); ctx.moveTo(bx - bw + 1.5, -6.6); ctx.quadraticCurveTo(bx + s * reach * 0.55, -8.6, bx + s * reach + bw * (1 - av) - 1.5, -6.6); ctx.stroke(); ctx.setLineDash([]);
}
function drawBucketOn(ctx, v, t, col, band) {
  const cx = 1.0 * v; ctx.save(); ctx.translate(0, -4.5);
  // floppy brim all the way round (back half first)
  ctx.beginPath(); ctx.ellipse(cx, -6, 21, 6.2, 0, Math.PI, Math.PI * 2); ctx.lineTo(cx + 21, -6); ctx.closePath();
  ctx.fillStyle = rShadeO(col, -0.18); ctx.fill(); ctx.strokeStyle = C.line; ctx.lineWidth = 1.1; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx - 13.5, -6); ctx.bezierCurveTo(cx - 14, -20, cx - 8, -22, cx, -22); ctx.bezierCurveTo(cx + 8, -22, cx + 14, -20, cx + 13.5, -6); ctx.closePath();
  ctx.fillStyle = hatShade(ctx, cx - 10, -22, cx + 10, -6, col); ctx.fill(); ctx.strokeStyle = C.line; ctx.lineWidth = 1.2; ctx.stroke();
  ctx.fillStyle = band; ctx.beginPath(); ctx.moveTo(cx - 13.7, -11); ctx.quadraticCurveTo(cx, -13, cx + 13.7, -11); ctx.lineTo(cx + 13.6, -7.5); ctx.quadraticCurveTo(cx, -9.5, cx - 13.6, -7.5); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.setLineDash([1, 1]); ctx.lineWidth = 0.5; ctx.beginPath(); ctx.moveTo(cx - 12, -18); ctx.quadraticCurveTo(cx, -20.6, cx + 12, -18); ctx.stroke(); ctx.setLineDash([]);
  // front half of the brim, droopy
  ctx.beginPath(); ctx.moveTo(cx - 21, -6); ctx.quadraticCurveTo(cx - 20, 2, cx, 1.6); ctx.quadraticCurveTo(cx + 20, 2, cx + 21, -6); ctx.quadraticCurveTo(cx, -2.4, cx - 21, -6); ctx.closePath();
  ctx.fillStyle = hatShade(ctx, 0, -6, 0, 2, col); ctx.fill(); ctx.strokeStyle = C.line; ctx.lineWidth = 1.1; ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.setLineDash([1, 1]); ctx.lineWidth = 0.5; ctx.beginPath(); ctx.moveTo(cx - 18, -3); ctx.quadraticCurveTo(cx, 0, cx + 18, -3); ctx.stroke(); ctx.setLineDash([]);
  ctx.restore();
}

// ---------------------------------------------------------------- neckwear (world coords, just under his head)
const NECKWEAR = { ballchain: 'Steel ball chain', choker: 'Studded choker', rhinestones: 'Rhinestone choker', spikes: 'Spike collar' };
function drawNeckwear(ctx, kind, head, headAng, v, t) {
  if (!kind) return;
  ctx.save(); ctx.translate(head[0], head[1]); ctx.rotate(headAng || 0);
  const cx = 2.5 * v, cy = 14.2, w = 12.5 - 2 * Math.abs(v);
  if (kind === 'ballchain') {
    // stainless steel ball chain with a little dog tag
    const n = 15;
    for (let i = 0; i <= n; i++) {
      const a = Math.PI * (i / n), x = cx - Math.cos(a) * w, y = cy + Math.sin(a) * 6.5;
      const g = ctx.createRadialGradient(x - 0.3, y - 0.3, 0.1, x, y, 1.1); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#8e94a3');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 0.95, 0, Math.PI * 2); ctx.fill();
    }
    const sw = Math.sin(t * 1.7) * 0.15;
    ctx.save(); ctx.translate(cx, cy + 6.5); ctx.rotate(sw);
    ctx.fillStyle = '#c7ccd8'; ctx.strokeStyle = '#6c7280'; ctx.lineWidth = 0.6;
    ctx.beginPath(); ctx.roundRect(-2.4, 0.6, 4.8, 6.4, 1.6); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.fillRect(-1.6, 1.4, 0.8, 4.6);
    ctx.restore();
  } else if (kind === 'choker' || kind === 'spikes' || kind === 'rhinestones') {
    ctx.beginPath(); ctx.ellipse(cx, cy - 1, w, 3.2, 0, 0.1 * Math.PI, 0.9 * Math.PI);
    ctx.strokeStyle = kind === 'rhinestones' ? '#d9d4e8' : '#141418'; ctx.lineWidth = 3.4; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 0.6; ctx.stroke();
    for (let i = 1; i < 8; i++) {
      const a = Math.PI * (0.1 + 0.8 * i / 8), x = cx + Math.cos(a) * w, y = cy - 1 + Math.sin(a) * 3.2;
      if (kind === 'spikes') { ctx.fillStyle = '#d6dae4'; ctx.beginPath(); ctx.moveTo(x - 1.1, y); ctx.lineTo(x + 1.1, y); ctx.lineTo(x, y + 3.2); ctx.closePath(); ctx.fill(); }
      else if (kind === 'rhinestones') { ctx.fillStyle = i % 2 ? '#bfe8ff' : '#ffc2ee'; ctx.beginPath(); ctx.arc(x, y, 1.2, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x - 0.3, y - 0.4, 0.4, 0, Math.PI * 2); ctx.fill(); }
      else { ctx.fillStyle = '#d6dae4'; ctx.beginPath(); ctx.moveTo(x, y - 1.2); ctx.lineTo(x + 1.1, y); ctx.lineTo(x, y + 1.2); ctx.lineTo(x - 1.1, y); ctx.closePath(); ctx.fill(); }
    }
    if (kind === 'choker') { ctx.fillStyle = '#d6dae4'; ctx.beginPath(); ctx.arc(cx, cy + 2.6, 1.5, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = '#d6dae4'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.arc(cx, cy + 4.6, 1.6, 0, Math.PI * 2); ctx.stroke(); }
  }
  ctx.restore();
}

// ---------------------------------------------------------------- ears (on the ear chains)
const EARWEAR = { cuffs: 'Steel ear cuffs', neon: 'Neon ear rings', butterflies: 'Butterfly clips' };
function drawEarwear(ctx, kind, ear, t) {
  if (!kind || !ear || !ear.pts || ear.pts.length < 6) return;
  const pts = ear.pts;
  const at = (i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)]; return { p: pts[i], ang: Math.atan2(b[1] - a[1], b[0] - a[0]) }; };
  if (kind === 'cuffs' || kind === 'neon') {
    for (const i of kind === 'cuffs' ? [1, 2] : [2, 3, 4]) {
      const { p, ang } = at(i), w = (ear.w || 7) * (0.9 + 0.12 * i);
      ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(ang + Math.PI / 2);
      if (kind === 'neon') { ctx.shadowColor = ['#7dff3a', '#ff3ad1', '#3ae8ff'][i % 3]; ctx.shadowBlur = 5; }
      ctx.strokeStyle = kind === 'cuffs' ? '#c8cdd8' : ['#7dff3a', '#ff3ad1', '#3ae8ff'][i % 3];
      ctx.lineWidth = kind === 'cuffs' ? 1.6 : 1.8; ctx.beginPath(); ctx.moveTo(-w * 0.55, 0); ctx.lineTo(w * 0.55, 0); ctx.stroke();
      ctx.shadowBlur = 0;
      if (kind === 'cuffs') { ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 0.5; ctx.beginPath(); ctx.moveTo(-w * 0.4, -0.4); ctx.lineTo(w * 0.3, -0.4); ctx.stroke(); }
      ctx.restore();
    }
  } else if (kind === 'butterflies') {
    const { p, ang } = at(1);
    ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(ang);
    for (const sx of [-1, 1]) {
      ctx.fillStyle = sx < 0 ? '#ff9ad5' : '#9ad8ff';
      ctx.beginPath(); ctx.ellipse(sx * 2.4, -1.6, 2.4, 1.8, sx * 0.5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(sx * 1.8, 1.4, 1.6, 1.2, -sx * 0.4, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#ffffff'; ctx.fillRect(-0.4, -2.6, 0.8, 5);
    ctx.restore();
  }
}

// ---------------------------------------------------------------- belts & chains (around his body)
const BELTS = { studded: 'Pyramid stud belt', grommet: 'Double-grommet belt', chain: 'Chain belt', checker: 'Checkerboard belt' };
function bodyFrame(body, i) {
  const a = body[Math.max(0, i - 1)], b = body[Math.min(body.length - 1, i + 1)], p = body[i];
  return { x: p.x, y: p.y, r: p.r, ang: Math.atan2(b.y - a.y, b.x - a.x), z: p.z };
}
function drawBelt(ctx, kind, body, t) {
  if (!kind || body.length < 12) return null;
  const f = bodyFrame(body, 12);
  if (f.z < 0) return null;
  const h = 4.6, w = f.r * 2 + 1.6;
  ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.ang + Math.PI / 2);
  ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 1.2);
  const fill = { studded: '#17151a', grommet: '#f2f2f4', chain: 'rgba(0,0,0,0)', checker: '#ffffff' }[kind];
  ctx.fillStyle = fill; ctx.fill();
  if (kind === 'checker') {
    ctx.save(); ctx.clip(); ctx.fillStyle = '#141418';
    for (let x = -w / 2, i = 0; x < w / 2; x += 2.3, i++) { ctx.fillRect(x, i % 2 ? -h / 2 : 0, 2.3, h / 2); }
    ctx.restore();
  }
  if (kind !== 'chain') { ctx.strokeStyle = C.line; ctx.lineWidth = 0.9; ctx.stroke(); }
  if (kind === 'studded') for (let x = -w / 2 + 2.2; x < w / 2 - 1; x += 2.6) { ctx.fillStyle = '#dfe3ec'; ctx.beginPath(); ctx.moveTo(x, -1.3); ctx.lineTo(x + 1.2, 0); ctx.lineTo(x, 1.3); ctx.lineTo(x - 1.2, 0); ctx.closePath(); ctx.fill(); }
  if (kind === 'grommet') for (let x = -w / 2 + 2; x < w / 2 - 1; x += 3) for (const y of [-1, 1]) { ctx.strokeStyle = '#2a2a30'; ctx.lineWidth = 0.7; ctx.beginPath(); ctx.arc(x, y, 0.7, 0, Math.PI * 2); ctx.stroke(); }
  if (kind === 'chain') for (let x = -w / 2; x < w / 2; x += 2.2) { ctx.strokeStyle = '#c8cdd8'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.ellipse(x + 1.1, 0, 1.3, 0.9, 0, 0, Math.PI * 2); ctx.stroke(); }
  // buckle
  if (kind !== 'chain') { ctx.strokeStyle = '#cfd3dd'; ctx.lineWidth = 1.1; ctx.strokeRect(-2.2, -h / 2 - 0.6, 4.4, h + 1.2); }
  ctx.restore();
  return f;
}
// a wallet chain looping from the belt along his body
function drawWalletChain(ctx, body, t, from) {
  if (!from || body.length < 20) return;
  const b = bodyFrame(body, 22);
  const sag = 7 + Math.sin(t * 1.4) * 0.6;
  const n = 22;
  for (let i = 0; i <= n; i++) {
    const k = i / n, x = lerp(from.x, b.x, k), y = lerp(from.y + 2, b.y + 2, k) + Math.sin(k * Math.PI) * sag;
    ctx.strokeStyle = '#c8cdd8'; ctx.lineWidth = 0.7; ctx.beginPath(); ctx.ellipse(x, y, 1.1, 0.75, i % 2 ? 0.6 : -0.6, 0, Math.PI * 2); ctx.stroke();
  }
}

// ---------------------------------------------------------------- tail tip: an inline skate
const TAILWEAR = { skate: 'Inline skate', sneaker: 'Chunky skate shoe' };
function drawTailwear(ctx, kind, body, t, color) {
  if (!kind || body.length < 3) return;
  const tip = body[body.length - 1], prev = body[body.length - 4];
  const dir = Math.sign(tip.x - prev.x) || 1;
  const c = color || '#7a3cc4';
  ctx.save(); ctx.translate(tip.x, tip.y); ctx.scale(dir, 1);
  if (kind === 'skate') {
    // worn: the end of his tail goes into the boot at the ankle, and the skate lies on its side, trailing behind
    ctx.restore(); ctx.save();
    const ang = Math.atan2(tip.y - prev.y, tip.x - prev.x), flip = Math.cos(ang) < 0 ? -1 : 1, wob = Math.sin(t * 9) * 0.04;
    ctx.translate(tip.x, tip.y); ctx.rotate(ang + wob * flip); ctx.scale(1, flip);
    // here +x runs on along his tail and −y is up off the ground
    const line = C.line;
    // the boot: the leg of it runs along his tail, the foot turns up at the end, the sole (and wheels) face backwards
    ctx.beginPath(); ctx.moveTo(-1, -5.6); ctx.lineTo(9, -6.2); ctx.quadraticCurveTo(13, -7, 14.5, -11); ctx.lineTo(16.5, -20); ctx.quadraticCurveTo(17.5, -22.5, 20, -21.5);
    ctx.lineTo(21.2, -2); ctx.quadraticCurveTo(21, 4.6, 15, 5.2); ctx.lineTo(-1, 5.4); ctx.closePath();
    const gr = ctx.createLinearGradient(0, -8, 0, 6); gr.addColorStop(0, rShadeO(c, 0.25)); gr.addColorStop(1, rShadeO(c, -0.2));
    ctx.fillStyle = gr; ctx.fill(); ctx.strokeStyle = line; ctx.lineWidth = 1.1; ctx.lineJoin = 'round'; ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.28)'; ctx.fillRect(1, -4.4, 10, 1.6);
    // straps and buckles round the leg of it
    for (const sx of [4, 10.5]) { ctx.fillStyle = '#20202a'; ctx.fillRect(sx, -6.4, 2.2, 11.8); ctx.fillStyle = '#f2c14e'; ctx.fillRect(sx - 0.3, -2.4, 2.8, 2.4); }
    // the frame along the sole, wheels sticking out the back
    ctx.fillStyle = '#20202a'; ctx.beginPath(); ctx.roundRect(21, -21, 2.6, 25, 1); ctx.fill();
    for (const wy of [-17.5, -11.5, -5.5, 0.5]) { ctx.save(); ctx.translate(25.5, wy); ctx.rotate(t * 0.5); ctx.beginPath(); ctx.arc(0, 0, 2.6, 0, Math.PI * 2); ctx.fillStyle = '#f2c14e'; ctx.fill(); ctx.strokeStyle = line; ctx.lineWidth = 0.7; ctx.stroke();
      ctx.fillStyle = '#9a7a20'; ctx.beginPath(); ctx.arc(0, 0, 0.9, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
    // the padded cuff his tail disappears into
    ctx.beginPath(); ctx.ellipse(-0.6, 0, 2.4, 6.2, 0, 0, Math.PI * 2); ctx.fillStyle = '#f4f2ee'; ctx.fill(); ctx.strokeStyle = line; ctx.lineWidth = 0.9; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(-1.2, 0, 1.2, 4.2, 0, Math.PI / 2, Math.PI * 1.5); ctx.fillStyle = '#20202a'; ctx.fill();
    // a soft shadow under it
    ctx.restore(); ctx.save(); ctx.globalAlpha = 0.18; ctx.fillStyle = '#1a1020'; ctx.beginPath(); ctx.ellipse(tip.x + Math.cos(ang) * 12, Math.max(tip.y, tip.y) + 5, 14, 2.2, 0, 0, Math.PI * 2); ctx.fill();
  } else if (kind === 'sneaker') {
    ctx.beginPath(); ctx.moveTo(-6, -7); ctx.lineTo(1, -7.5); ctx.quadraticCurveTo(4, -3.5, 9, -2.5); ctx.quadraticCurveTo(12, -1, 11, 2); ctx.lineTo(-7.5, 2); ctx.quadraticCurveTo(-8, -3, -6, -7); ctx.closePath();
    ctx.fillStyle = '#f4f2ee'; ctx.fill(); ctx.strokeStyle = C.line; ctx.lineWidth = 1.1; ctx.stroke();
    ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(-4, -2); ctx.quadraticCurveTo(2, -4.5, 7, -1.5); ctx.lineTo(4, 0); ctx.quadraticCurveTo(0, -2, -4, 0); ctx.fill();
    ctx.fillStyle = '#2a2a33'; ctx.beginPath(); ctx.roundRect(-8, 1.6, 20, 3.4, 1.4); ctx.fill();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 0.6; for (const lx of [-1, 1, 3]) { ctx.beginPath(); ctx.moveTo(lx, -6); ctx.lineTo(lx + 1.6, -5); ctx.stroke(); }
  }
  ctx.restore();
}

// The skate on its own, big, for skating: he sits coiled on top of it. (x, y) is where the wheels touch down.
function drawBigSkate(ctx, x, y, dir, color, t, roll) {
  const c = color || '#1f8f8c'; ctx.save(); ctx.translate(x, y); ctx.scale(dir * 1.7, 1.7);
  ctx.beginPath(); ctx.moveTo(-12, -6); ctx.lineTo(-12, -15); ctx.quadraticCurveTo(-11, -18, -6, -18); ctx.lineTo(4, -18); ctx.quadraticCurveTo(8, -12, 13, -10); ctx.quadraticCurveTo(16, -8, 15, -6); ctx.closePath();
  ctx.fillStyle = c; ctx.fill(); ctx.strokeStyle = C.line; ctx.lineWidth = 0.9; ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.fillRect(-11, -16, 13, 1.6);
  ctx.fillStyle = '#20202a'; ctx.fillRect(-9, -15, 9, 1.8); ctx.fillStyle = '#f2c14e'; ctx.fillRect(-2, -15.3, 2, 2.4);
  ctx.fillStyle = '#20202a'; ctx.beginPath(); ctx.roundRect(-13, -6, 29, 2.4, 1); ctx.fill();
  for (const wx of [-9.5, -3, 3.5, 10]) { ctx.save(); ctx.translate(wx, -2); ctx.rotate(roll || 0); ctx.beginPath(); ctx.arc(0, 0, 2.6, 0, Math.PI * 2); ctx.fillStyle = '#f2c14e'; ctx.fill(); ctx.strokeStyle = C.line; ctx.lineWidth = 0.6; ctx.stroke(); ctx.strokeStyle = '#9a7a20'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(-1.6, 0); ctx.lineTo(1.6, 0); ctx.stroke(); ctx.restore(); }
  ctx.restore();
}

// the big skate seen from the front (half way through a spin): narrow, with its wheels lined up behind each other
function drawBigSkateFront(ctx, x, y, color, t) {
  const c = color || '#1f8f8c'; ctx.save(); ctx.translate(x, y); ctx.scale(1.7, 1.7);
  ctx.beginPath(); ctx.moveTo(-5, -6); ctx.lineTo(-5.6, -16); ctx.quadraticCurveTo(-5, -19, 0, -19); ctx.quadraticCurveTo(5, -19, 5.6, -16); ctx.lineTo(5, -6); ctx.closePath();
  const gr = ctx.createLinearGradient(-6, 0, 6, 0); gr.addColorStop(0, rShadeO(c, 0.2)); gr.addColorStop(1, rShadeO(c, -0.25)); ctx.fillStyle = gr; ctx.fill(); ctx.strokeStyle = C.line; ctx.lineWidth = 0.9; ctx.stroke();
  ctx.fillStyle = '#20202a'; ctx.fillRect(-5.4, -15, 10.8, 1.8); ctx.fillStyle = '#f2c14e'; ctx.fillRect(-1, -15.3, 2, 2.4);
  ctx.fillStyle = '#20202a'; ctx.fillRect(-2.2, -6, 4.4, 2.6);
  ctx.beginPath(); ctx.ellipse(0, -2, 1.6, 2.6, 0, 0, Math.PI * 2); ctx.fillStyle = '#f2c14e'; ctx.fill(); ctx.strokeStyle = C.line; ctx.lineWidth = 0.7; ctx.stroke();
  ctx.restore();
}

// ---------------------------------------------------------------- complete looks
const LOOKS = {
  classic: { name: 'Classic', top: 'patent' },
  y2k: { name: 'Y2K', top: 'puffer', eyes: 'shield', ears: 'butterflies', neck: 'rhinestones' },
  cyber: { name: 'Cyber goth', top: 'cyber', eyes: 'goggles', ears: 'neon', neck: 'spikes', belt: 'chain', tail: 'skate', tailColor: '#16161c' },
  emo: { name: 'Emo', top: 'emo', ears: 'cuffs', neck: 'choker', belt: 'studded', chain: true, tail: 'sneaker', tailColor: '#b81d2b' },
  blade99: { name: '99 Blader', top: 'jersey', eyes: 'wrap', head: 'visor', headColor: '#7a3cc4', neck: 'ballchain', belt: 'checker', chain: true, tail: 'skate', tailColor: '#1f8f8c' },
  cozy: { name: 'Cozy knit', top: 'emo', head: 'beanie', headColor: '#c65a2e', headColor2: '#efe3cc', eyes: 'ovals', neck: 'ballchain' },
  pompom: { name: 'Pom-pom ears', top: 'puffer', head: 'pombeanie', headColor: '#e9e1d2', headColor2: '#f4a6d7' },
  animalears: { name: 'Little bear ears', top: 'cyber', head: 'pombeanie', headColor: '#2a2a30', headColor2: '#2a2a30', eyes: 'goggles', neck: 'spikes' },
  trucker: { name: 'Trucker', top: 'jersey', head: 'trucker', headColor: '#1f8f8c', headColor2: '#f2f2f2', eyes: 'wrap', neck: 'ballchain' },
  bucket: { name: 'Bucket hat', top: 'patent', head: 'bucket', headColor: '#d9c9a8', headColor2: '#5a6a3a', eyes: 'shield' },
};

// An outfit someone picked out for him, checked piece by piece (it travels between computers).
// (closetwear.js swaps these for whole styles that hang together)
const OUTFIT_SLOTS = { top: TOPS, eyes: EYEWEAR, head: HEADWEAR, ears: EARWEAR, neck: NECKWEAR, belt: BELTS, tail: TAILWEAR };
function cleanOutfit(o) {
  if (!o || typeof o !== 'object') return null;
  const out = {}, col = (c) => (typeof c === 'string' && /^#[0-9a-f]{6}$/i.test(c) ? c : null);
  for (const [k, set] of Object.entries(OUTFIT_SLOTS)) if (typeof o[k] === 'string' && Object.prototype.hasOwnProperty.call(set, o[k])) out[k] = o[k];
  for (const k of ['headColor', 'headColor2', 'tailColor', 'legsColor', 'topColor']) if (col(o[k])) out[k] = o[k];
  if (o.chain === true) out.chain = true;
  if (o.len === 'crop' || o.len === 'half' || o.len === 'full') out.len = o.len;
  if (typeof o.name === 'string' && o.name.trim()) out.name = o.name.replace(/[\u0000-\u001f<>"&]/g, '').trim().slice(0, 24);
  if (!out.top) out.top = 'patent';
  return out;
}
function sameOutfit(a, b) { const k = (o) => JSON.stringify(Object.keys(o || {}).filter((x) => x !== 'name').sort().map((x) => [x, o[x]])); return k(a) === k(b); }
