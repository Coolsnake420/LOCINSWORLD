// Locin's wardrobe: a stand-alone closet for people who don't want a house on their desktop.
// He slips inside to change into the outfit you picked out for him. Same rules as the other
// pieces: (x, y) is the middle of where it stands, up is negative. f.open (0–1) swings the doors,
// f.shake wobbles it while he's rummaging about in there, f.hang lists coat colours on the rail.
const WS = 1.2;
function drawCloset(c, x, y, t = 0, lit = false, f = null) {
  const open = f && f.open ? Math.max(0, Math.min(1, f.open)) : 0, shake = f && f.shake ? f.shake : 0;
  const line = 'rgba(28,18,36,0.92)';
  const shape = (fill, lw = 2) => { c.fillStyle = fill; c.fill(); c.strokeStyle = line; c.lineWidth = lw; c.lineJoin = 'round'; c.stroke(); };
  const lg = (x0, y0, x1, y1, stops) => { const g = c.createLinearGradient(x0, y0, x1, y1); stops.forEach((s, i) => g.addColorStop(i / (stops.length - 1), s)); return g; };
  // shadow
  { const g = c.createRadialGradient(x, y + 2, 0, x, y + 2, 70 * WS); g.addColorStop(0, 'rgba(15,8,25,0.32)'); g.addColorStop(1, 'rgba(15,8,25,0)');
    c.save(); c.translate(x, y + 2); c.scale(1, .14); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 70 * WS, 0, 7); c.fill(); c.restore(); }
  c.save(); c.translate(x, y); c.scale(WS, WS);
  if (shake) c.rotate(Math.sin(t * 31) * 0.022 * shake);
  const FIN = (typeof WARDROBE_STYLES !== 'undefined' && WARDROBE_STYLES[window.LOCIN_WARDROBE || 'oak']) || [0, '#6d3f26', '#9a5d36', '#7b462a', '#8a5232', '#b07042', '#7b462a', '#e0b25a'];
  const W = 40, H = 150, top = -H, wood = [FIN[1], FIN[2], FIN[3]], dark = '#4a2716';
  // little turned feet
  for (const fx of [-W + 7, W - 7]) { c.beginPath(); c.moveTo(fx - 5, -12); c.quadraticCurveTo(fx - 7, -5, fx - 3, 0); c.lineTo(fx + 3, 0); c.quadraticCurveTo(fx + 7, -5, fx + 5, -12); c.closePath(); shape(lg(fx - 6, 0, fx + 6, 0, wood), 1.6); }
  // the body
  c.beginPath(); c.rect(-W, top + 14, W * 2, H - 26); shape(lg(-W, 0, W, 0, wood), 2.2);
  // the arched crown with a carved star
  c.beginPath(); c.moveTo(-W - 5, top + 16); c.lineTo(-W - 5, top + 8); c.quadraticCurveTo(-W + 4, top + 6, -16, top - 2); c.quadraticCurveTo(0, top - 14, 16, top - 2); c.quadraticCurveTo(W - 4, top + 6, W + 5, top + 8); c.lineTo(W + 5, top + 16); c.closePath();
  shape(lg(0, top - 14, 0, top + 16, [FIN[5], FIN[6]]), 2);
  c.save(); c.translate(0, top + 2); c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 2.4 : 5.6; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); shape(lit ? '#ffe08a' : FIN[7], 1.1); c.restore();
  // base plinth
  c.beginPath(); c.rect(-W - 4, -16, W * 2 + 8, 6); shape(FIN[4], 1.6);
  // the inside, seen through the open doors
  const iy0 = top + 20, iy1 = -20;
  if (open > 0.02) {
    c.beginPath(); c.rect(-W + 4, iy0, W * 2 - 8, iy1 - iy0); c.fillStyle = '#1b0f12'; c.fill();
    c.fillStyle = 'rgba(255,220,160,0.08)'; c.fillRect(-W + 4, iy0, W * 2 - 8, 10);
    // rail and hangers with little coats
    c.strokeStyle = '#c9b48a'; c.lineWidth = 2; c.beginPath(); c.moveTo(-W + 6, iy0 + 12); c.lineTo(W - 6, iy0 + 12); c.stroke();
    const cols = (f && f.hang && f.hang.length ? f.hang : ['#131218', '#a9c9e8', '#1f8f8c']).slice(0, 3);
    cols.forEach((col, i) => { const hx = -18 + i * 18 + Math.sin(t * 3 + i) * shake * 2;
      c.strokeStyle = '#c9b48a'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(hx, iy0 + 12); c.lineTo(hx - 7, iy0 + 19); c.lineTo(hx + 7, iy0 + 19); c.closePath(); c.stroke();
      c.beginPath(); c.moveTo(hx - 8, iy0 + 19); c.lineTo(hx - 10, iy0 + 58); c.lineTo(hx + 10, iy0 + 58); c.lineTo(hx + 8, iy0 + 19); c.closePath(); shape(col, 1.2); });
    // a shelf with a folded something and a pair of skates
    c.fillStyle = '#5a3320'; c.fillRect(-W + 4, iy1 - 26, W * 2 - 8, 4);
    c.beginPath(); c.roundRect(-24, iy1 - 34, 18, 8, 2); shape('#c4202f', 1); c.beginPath(); c.roundRect(4, iy1 - 34, 20, 8, 3); shape('#efe3cc', 1);
  }
  // the doors: hinged at the outside edges, they swing open toward you
  const door = (side) => {
    // the free edge swings from the middle, past square-on, to lie open outside the frame
    const hinge = side * W, x1 = hinge - side * W * Math.cos(open * Math.PI * 0.72), x0 = hinge, w = Math.abs(x1 - x0), back = open > 0.5;
    const flare = Math.sin(open * Math.PI * 0.72) * 7;    // the edge nearest you looks a bit taller
    c.beginPath(); c.moveTo(x0, iy0 - 2); c.lineTo(x1, iy0 - 2 - flare); c.lineTo(x1, iy1 + 2 + flare); c.lineTo(x0, iy1 + 2); c.closePath();
    shape(lg(Math.min(x0, x1), 0, Math.max(x0, x1), 0, back ? ['#5d3420', '#80492b'] : wood), 1.8);
    if (w > 6 && !back) {
      // an arched panel with a soft mirror in it
      const px0 = x0 - side * w * 0.18, px1 = x1 + side * w * 0.18, pl = Math.min(px0, px1), pr = Math.max(px0, px1), pt = iy0 + 14, pb = iy1 - 12;
      c.beginPath(); c.moveTo(pl, pb); c.lineTo(pl, pt + 10); c.quadraticCurveTo((pl + pr) / 2, pt - 6, pr, pt + 10); c.lineTo(pr, pb); c.closePath();
      shape(lg(pl, pt, pr, pb, ['#b8c9d6', '#8fa3b5', '#d9e4ec']), 1.3);
      c.strokeStyle = 'rgba(255,255,255,0.55)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(pl + (pr - pl) * 0.25, pt + 18); c.lineTo(pl + (pr - pl) * 0.55, pt + 34); c.stroke();
      const kx = x1 + side * Math.min(5, w * 0.12);
      c.beginPath(); c.arc(kx, (iy0 + iy1) / 2 + 6, 2.6, 0, 7); shape('#e8c46a', 1);
    } else if (w > 6) { c.strokeStyle = 'rgba(28,18,36,.35)'; c.lineWidth = 1; c.beginPath(); c.rect(Math.min(x0, x1) + w * .2, iy0 + 16, w * .6, iy1 - iy0 - 32); c.stroke(); }
  };
  door(-1); door(1);
  // a little paper tag on the right knob when the doors are shut
  if (open < 0.2) { c.strokeStyle = '#d8cbb0'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(4, (iy0 + iy1) / 2 + 6); c.lineTo(8, (iy0 + iy1) / 2 + 18); c.stroke();
    c.save(); c.translate(9, (iy0 + iy1) / 2 + 22); c.rotate(0.15); c.beginPath(); c.roundRect(-5, -4, 12, 9, 2); shape('#f4ecd8', 0.9);
    c.fillStyle = '#c4202f'; c.beginPath(); c.moveTo(1, 3); c.bezierCurveTo(-3, 0, -2, -3, 1, -1); c.bezierCurveTo(4, -3, 5, 0, 1, 3); c.fill(); c.restore(); }
  c.restore();
}
const CLOSET = { name: 'Wardrobe', w: 98 * WS, h: 168 * WS, cx: 0, perches: [] };
if (typeof FURNITURE !== 'undefined') FURNITURE.wardrobe = Object.assign({ draw: drawCloset }, CLOSET);
