// Locin's closet, drawn as a little walk-in closet you look into: coats and hoodies hang on a rail,
// hats sit on stands on the shelves, shoes in pairs on a rack. Coats and hats turn slowly so you can see them all round;
// point at one and it swings round to face you, click it to try it on (click again to take it off).
// Needs draw.js, outfit.js and closetwear.js.
function ClosetView(cv, opts) {
  const g = cv.getContext('2d');
  const W = cv.clientWidth || 700, H = cv.clientHeight || 330, dpr = Math.max(1, window.devicePixelRatio || 1);
  cv.width = W * dpr; cv.height = H * dpr;
  let cat = 'coats', scroll = 0, scrollTo = 0, hover = null, t = 0, items = [], last = performance.now(), spinOf = {};
  const ROOM = { x0: 46, x1: W - 46, top: 18, floor: H - 44 };
  // short hoodies get a short body on the hanger too
  for (const [k, T] of Object.entries(TOPS)) if (!LONGWEAR[k]) LONGWEAR['_' + k] = { name: T.name, coat: T.coat, long: { len: 0.26, base: T.coat, alt: T.lining, pattern: 'plain', details: ['rib'] } };
  const CATS = {
    coats: () => Object.keys(TOPS).map((k) => ({ slot: 'top', key: k, name: TOPS[k].name })),
    bottoms: () => Object.keys(window.LEGWEAR || {}).map((k) => ({ slot: 'legs', key: k, name: LEGWEAR[k] })),
    hats: () => Object.keys(HEADWEAR).map((k) => ({ slot: 'head', key: k, name: HEADWEAR[k] })),
    shoes: () => Object.keys(TAILWEAR).map((k) => ({ slot: 'tail', key: k, name: TAILWEAR[k] })),
  };
  function setCat(c) { cat = c; scroll = scrollTo = 0; hover = null; }

  // ---- the room
  function room() {
    const { x0, x1, top, floor } = ROOM;
    // back wall: dark walnut panels with a warm wash of light from above
    let gr = g.createLinearGradient(0, top, 0, floor); gr.addColorStop(0, '#3a2418'); gr.addColorStop(1, '#22140d');
    g.fillStyle = gr; g.fillRect(x0, top, x1 - x0, floor - top);
    g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 1; for (let x = x0 + 70; x < x1; x += 70) { g.beginPath(); g.moveTo(x, top); g.lineTo(x, floor); g.stroke(); }
    g.strokeStyle = 'rgba(255,220,170,.05)'; for (let x = x0 + 71; x < x1; x += 70) { g.beginPath(); g.moveTo(x, top); g.lineTo(x, floor); g.stroke(); }
    // side walls in perspective
    const side = (sx, ex) => { g.beginPath(); g.moveTo(sx, 0); g.lineTo(ex, top); g.lineTo(ex, floor); g.lineTo(sx, H); g.closePath(); };
    gr = g.createLinearGradient(0, 0, x0, 0); gr.addColorStop(0, '#120a06'); gr.addColorStop(1, '#2c1a11'); g.fillStyle = gr; side(0, x0); g.fill();
    gr = g.createLinearGradient(W, 0, x1, 0); gr.addColorStop(0, '#120a06'); gr.addColorStop(1, '#2c1a11'); g.fillStyle = gr; side(W, x1); g.fill();
    // ceiling and floor
    g.fillStyle = '#160d08'; g.beginPath(); g.moveTo(0, 0); g.lineTo(W, 0); g.lineTo(x1, top); g.lineTo(x0, top); g.closePath(); g.fill();
    gr = g.createLinearGradient(0, floor, 0, H); gr.addColorStop(0, '#5a3a24'); gr.addColorStop(1, '#3a2416'); g.fillStyle = gr;
    g.beginPath(); g.moveTo(x0, floor); g.lineTo(x1, floor); g.lineTo(W, H); g.lineTo(0, H); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(0,0,0,.3)'; for (let k = 1; k < 9; k++) { const u = k / 9; g.beginPath(); g.moveTo(x0 + (x1 - x0) * u, floor); g.lineTo(W * u, H); g.stroke(); }
    // little spotlights along the top
    for (let k = 0; k < 5; k++) { const lx = x0 + (x1 - x0) * (k + 0.5) / 5; const rg = g.createRadialGradient(lx, top, 0, lx, top + 60, 170); rg.addColorStop(0, 'rgba(255,214,150,.22)'); rg.addColorStop(1, 'rgba(255,214,150,0)'); g.fillStyle = rg; g.fillRect(x0, top, x1 - x0, floor - top);
      g.fillStyle = '#ffe9c2'; g.beginPath(); g.ellipse(lx, top + 2, 6, 2, 0, 0, 7); g.fill(); }
  }
  function shelf(y) {
    const { x0, x1 } = ROOM;
    g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x0, y + 8, x1 - x0, 10);
    const gr = g.createLinearGradient(0, y - 4, 0, y + 8); gr.addColorStop(0, '#9a6a44'); gr.addColorStop(1, '#5d3b24');
    g.fillStyle = gr; g.fillRect(x0 - 6, y - 2, x1 - x0 + 12, 9); g.fillStyle = 'rgba(255,230,190,.35)'; g.fillRect(x0 - 6, y - 2, x1 - x0 + 12, 1.4);
  }

  // ---- one coat on its hanger: the same drawing he wears, hanging down
  function hangingCoat(it, x, y, sc, spin, t, way) {
    const key = LONGWEAR[it.key] ? it.key : '_' + it.key, G = LONGWEAR[key];
    let T = TOPS[it.key]; if (way && typeof wayShade === 'function') { T = Object.assign({}, T, { coat: way, coatLight: wayShade(way, .35), coatShade: wayShade(way, -.45) }); window.TOP_WAY = way; }
    try { hangingCoat0(it, x, y, sc, spin, t, key, T, G); } finally { window.TOP_WAY = null; }
  }
  function hangingCoat0(it, x, y, sc, spin, t, key, T, G) {
    g.save(); g.translate(x, y); g.scale(sc * (0.35 + 0.65 * Math.abs(Math.cos(spin))), sc);
    // the hanger
    g.strokeStyle = '#c9b48a'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(0, -12); g.quadraticCurveTo(5, -16, 2, -20); g.moveTo(0, -12); g.lineTo(0, -7); g.stroke();
    g.beginPath(); g.moveTo(-15, 2); g.lineTo(0, -7); g.lineTo(15, 2); g.stroke();
    // the long part, swaying a little
    const pts = []; const N = 36, Lb = 168;
    for (let i = 0; i <= N; i++) { const s = i / N; pts.push({ x: Math.sin(s * 2.2 + t * 0.9 + x * 0.01) * 4 * s + Math.sin(s * 5) * 2 * s, y: 14 + s * Lb, r: bodyR(s) * 1.55 + 1.2 }); }
    drawLongwear(g, pts, key, t, 1);
    if (window.coatDetails) coatDetails(g, pts.map((p) => ({ x: p.x, y: p.y, r: p.r * 1.12 })), it.key, t);
    // a top with no hood (the V-neck tee): a neckline with a deep V instead
    if (T.noHood) { g.fillStyle = T.coat; g.beginPath(); g.moveTo(-15, 24); g.quadraticCurveTo(-15, 8, -4, 6); g.lineTo(4, 6); g.quadraticCurveTo(15, 8, 15, 24); g.closePath(); g.fill(); g.strokeStyle = C.line; g.lineWidth = 1.1; g.stroke();
      g.beginPath(); g.moveTo(-5, 7); g.lineTo(0, 22); g.lineTo(5, 7); g.closePath(); g.fillStyle = '#4a3a30'; g.fill(); g.strokeStyle = T.coatShade || '#d9d8d2'; g.lineWidth = 1.6; g.stroke(); g.restore(); return; }
    // the hood and shoulders on top
    const coat = T.coat, light = T.coatLight || coat, shade = T.coatShade || coat;
    let gr = g.createLinearGradient(-14, 0, 14, 0); gr.addColorStop(0, light); gr.addColorStop(0.55, coat); gr.addColorStop(1, shade);
    g.beginPath(); g.moveTo(-13, 22); g.bezierCurveTo(-17, 6, -10, -6, 0, -6); g.bezierCurveTo(10, -6, 17, 6, 13, 22); g.quadraticCurveTo(0, 28, -13, 22); g.closePath();
    g.fillStyle = gr; g.fill(); g.strokeStyle = C.line; g.lineWidth = 1.1; g.stroke();
    g.beginPath(); g.ellipse(0, 9, 7.5, 9, 0, 0, 7); g.fillStyle = T.lining || '#a32d33'; g.fill(); g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 0.7; g.stroke();
    g.beginPath(); g.ellipse(0, 10, 5, 6.5, 0, 0, 7); g.fillStyle = 'rgba(0,0,0,.45)'; g.fill();
    g.strokeStyle = T.string || '#eee'; g.lineWidth = 1; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 4, 20); g.quadraticCurveTo(s * 5, 28, s * 4 + Math.sin(t * 2 + s) * 0.8, 34); g.stroke(); }
    g.fillStyle = 'rgba(255,255,255,.18)'; g.beginPath(); g.ellipse(-7, 4, 2.4, 6, -0.3, 0, 7); g.fill();
    g.restore();
  }
  function hatOnStand(it, x, y, sc, spin, t, o) {
    g.save(); g.translate(x, y); g.scale(sc, sc);
    // a felt head form on a little post
    g.fillStyle = '#4a3326'; g.fillRect(-1.6, 6, 3.2, 14); g.beginPath(); g.ellipse(0, 20, 8, 2.4, 0, 0, 7); g.fill();
    const hg = g.createRadialGradient(-4, -5, 2, 0, 0, 14); hg.addColorStop(0, '#6c6f7d'); hg.addColorStop(1, '#3a3c47');
    g.beginPath(); g.ellipse(0, -2, 12.5, 11.5, 0, 0, 7); g.fillStyle = hg; g.fill();
    const mine = o.head === it.key;
    drawHeadwear(g, it.key, Math.sin(spin), t, mine ? o.headColor : undefined, mine ? o.headColor2 : undefined);
    g.restore();
  }
  // shoes don't turn: each one stands on the rack as a pair, the near one in front and its partner just behind it,
  // with a soft shadow under them; the one you point at lifts its toe a little, like it's ready to go.
  // Every shoe is measured once so they all sit flat on the shelf at a size that fits its spot.
  const shoeBox = {};
  // the shoe on its own, in its own little space: most are drawn as they're worn on the tail tip; the inline skate
  // (worn its own way) is stood up on its wheels
  const skateBody = []; for (let i = 0; i <= 10; i++) skateBody.push({ x: -26 + i * 2.6, y: -5 + Math.sin(i * 0.5) * 0.5, r: 2.4 - i * 0.12 });
  function paintShoe(q, key, col) {
    if (typeof SHOE_H !== 'undefined' && SHOE_H[key]) return drawShoeLocal(q, key, col, 0);
    q.save(); q.rotate(Math.PI / 2); drawTailwear(q, key, skateBody, 0, col); q.restore();
  }
  function measureShoe(key) {
    if (shoeBox[key]) return shoeBox[key];
    const k = 4, c = document.createElement('canvas'); c.width = c.height = 400; const q = c.getContext('2d'); q.setTransform(k, 0, 0, k, 200, 200);
    try { paintShoe(q, key, '#7a3cc4'); } catch (e) {}
    const d = q.getImageData(0, 0, 400, 400).data; let x0 = 400, y0 = 400, x1 = -1, y1 = -1;
    for (let y = 0; y < 400; y++) for (let x = 0; x < 400; x++) if (d[(y * 400 + x) * 4 + 3] > 40) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    return (shoeBox[key] = x1 < 0 ? { x0: -10, y0: -10, x1: 10, y1: 0 } : { x0: (x0 - 200) / k, y0: (y0 - 200) / k, x1: (x1 - 200) / k, y1: (y1 - 200) / k });
  }
  function shoeOnRack(it, x, y, sc, hot, t, o, shelfY) {
    // each shoe shows off in its own best colourway until you pick a colour for the one he's wearing
    const SHOE_COL = { skate: '#1f8f8c', sneaker: '#1b1a20', shearling: '#c9a47a', trail: '#f2a93b', hightop: '#c42326', boot: '#8a5a32', slipper: '#f7c6d6', rainboot: '#f2c41c', quad: '#ff8ad6', flipper: '#3fc6e8', sock: '#e0302a', ballet: '#ffc6d6', clog: '#5aa64c', moon: '#e8e8f0', platform: '#7fbfff', skateshoe: '#3a5a8c' };
    Object.assign(SHOE_COL, window.SKATE_COLS || {});
    const col = o.tail === it.key && o.tailColor ? o.tailColor : SHOE_COL[it.key] || '#7a3cc4';
    g.save();
    {
      const B = measureShoe(it.key), bw = B.x1 - B.x0 + 4.5, bh = B.y1 - B.y0 + 2.2, f = Math.min(sc, 62 / bw, 50 / bh), floor = shelfY - 1 + (hot ? -3 : 0);
      g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(x, shelfY + 1, bw * f * .5, 3, 0, 0, 7); g.fill();
      g.translate(x - (B.x0 + bw / 2) * f, floor - B.y1 * f); g.scale(f, f);
      const one = (dx, dy, dark, tip) => { g.save(); g.translate(dx, dy); if (tip) { const px = B.x1 - 2, py = B.y1; g.translate(px, py); g.rotate(-tip); g.translate(-px, -py); } if (dark) g.filter = 'brightness(.6) saturate(.9)'; paintShoe(g, it.key, col); g.restore(); };
      one(4.5, -2.2, true, 0);                                     // its partner, just behind
      one(0, 0, false, hot ? .1 + Math.sin(t * 6) * .03 : 0);      // the near one
    }
    g.restore();
  }

  // ---- laying items out for the current category
  function layout() {
    const list = CATS[cat](), { x0, x1, top, floor } = ROOM; items = [];
    if (cat === 'coats' || cat === 'bottoms') {
      const gap = cat === 'bottoms' ? 150 : 74, rail = top + 28, vis = x1 - x0 - 50, total = list.length * gap;
      const maxS = Math.max(0, total - vis); scrollTo = Math.max(0, Math.min(maxS, scrollTo)); scroll += (scrollTo - scroll) * 0.2;
      list.forEach((it, i) => { const x = x0 + 25 + gap / 2 + i * gap - scroll; items.push(Object.assign({ x, y: rail + 12, r: { x: x - (cat === 'bottoms' ? 55 : 32), y: rail - 10, w: cat === 'bottoms' ? 110 : 64, h: floor - rail + 6 } }, it)); });
      items.maxS = maxS;
    } else if (cat === 'hats') {
      const rows = 3, per = Math.ceil(list.length / rows), rowH = (floor - top - 20) / rows;
      list.forEach((it, i) => { const r = Math.floor(i / per), c = i % per, sy = top + 22 + rowH * (r + 1) - 12; const x = x0 + (x1 - x0) * (c + 0.5) / per;
        items.push(Object.assign({ x, y: sy - 30, shelfY: sy, r: { x: x - 34, y: sy - 74, w: 68, h: 74 } }, it)); });
    } else {
      const rows = 2, per = Math.ceil(list.length / rows), rowH = (floor - top - 20) / rows;
      list.forEach((it, i) => { const r = Math.floor(i / per), c = i % per, sy = top + 22 + rowH * (r + 1) - 18; const x = x0 + (x1 - x0) * (c + 0.5) / per;
        items.push(Object.assign({ x, y: sy - 6, shelfY: sy, r: { x: x - 40, y: sy - 66, w: 80, h: 66 } }, it)); });
    }
  }
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now; t += dt;
    const o = opts.getOutfit();
    layout();
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
    room();
    if (cat === 'coats' || cat === 'bottoms') { const y = items.length ? items[0].r.y + 10 : 40;
      g.strokeStyle = '#7a6a4a'; g.lineWidth = 5; g.beginPath(); g.moveTo(ROOM.x0 - 4, y); g.lineTo(ROOM.x1 + 4, y); g.stroke(); g.strokeStyle = '#e8d4a0'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(ROOM.x0 - 4, y - 1.5); g.lineTo(ROOM.x1 + 4, y - 1.5); g.stroke(); }
    else { const ys = [...new Set(items.map((it) => it.shelfY))]; ys.forEach(shelf); }
    g.save(); g.beginPath(); g.rect(ROOM.x0 - 10, 0, ROOM.x1 - ROOM.x0 + 20, H); g.clip();
    for (const it of items) {
      const id = it.slot + ':' + it.key, on = o[it.slot] === it.key, hot = hover === id;
      // things turn slowly on their own; the one you point at swings round to face you
      const sp = spinOf[id] ?? (spinOf[id] = Math.random() * 6);
      spinOf[id] = hot || on ? sp + (Math.round(sp / Math.PI) * Math.PI - sp) * Math.min(1, dt * 6) : sp + dt * (cat === 'coats' || cat === 'bottoms' ? 0.5 : 0.8);
      if (on || hot) { const r = it.r; g.save(); g.strokeStyle = on ? 'rgba(57,255,20,.9)' : 'rgba(200,255,180,.45)'; g.lineWidth = on ? 1.6 : 1; g.setLineDash(on ? [] : [4, 3]); g.shadowColor = on ? 'rgba(57,255,20,.7)' : 'transparent'; g.shadowBlur = on ? 10 : 0;
        g.beginPath(); g.roundRect(r.x, r.y, r.w, r.h, 8); g.stroke(); g.restore(); }
      const lift = hot ? -3 : 0;
      if (cat === 'bottoms') { g.save(); g.translate(it.x, it.y + lift + 196); g.scale(1.04, 1.04); g.strokeStyle = '#c9b48a'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(0, -188); g.lineTo(0, -168); g.moveTo(-28, -160); g.lineTo(0, -176); g.lineTo(28, -160); g.stroke(); drawLegwearFlat(g, it.key, on ? o.legsColor : undefined); g.restore(); }
      else if (cat === 'coats') hangingCoat(it, it.x, it.y + lift, 1.22, spinOf[id], t + it.x * 0.003, on && o.top === it.key ? o.topColor : null);
      else if (cat === 'hats') hatOnStand(it, it.x, it.y + lift, 1.55, cat === 'hats' ? spinOf[id] : 0, t, o);
      else shoeOnRack(it, it.x, it.y, 3, hot, t, o, it.shelfY);
    }
    g.restore();
    // scroll arrows for the rail
    if (cat === 'coats' && items.maxS > 0) for (const [dirn, x] of [[-1, 16], [1, W - 16]]) { const can = dirn < 0 ? scrollTo > 0 : scrollTo < items.maxS; g.globalAlpha = can ? 1 : 0.25; g.fillStyle = 'rgba(0,0,0,.65)'; g.beginPath(); g.arc(x, H / 2 - 10, 13, 0, 7); g.fill(); g.strokeStyle = '#39ff14'; g.lineWidth = 2; g.beginPath(); g.moveTo(x - dirn * 3, H / 2 - 16); g.lineTo(x + dirn * 3, H / 2 - 10); g.lineTo(x - dirn * 3, H / 2 - 4); g.stroke(); g.globalAlpha = 1; }
    // the name of what you're pointing at
    const hi = items.find((it) => it.slot + ':' + it.key === hover);
    if (hi) { g.font = '600 12px JB, ui-monospace, Menlo, monospace'; const label = hi.name.toLowerCase() + (o[hi.slot] === hi.key ? (hi.slot === 'top' ? '  · wearing' : '  · wearing — click to take off') : '  · click to try on'); const w = g.measureText(label).width + 18;
      const lx = Math.max(6, Math.min(W - w - 6, hi.x - w / 2)), ly = H - 30; g.fillStyle = 'rgba(0,0,0,.8)'; g.beginPath(); g.roundRect(lx, ly, w, 22, 6); g.fill(); g.strokeStyle = 'rgba(57,255,20,.5)'; g.stroke(); g.fillStyle = '#c8ffb4'; g.textBaseline = 'middle'; g.fillText(label, lx + 9, ly + 11.5); }
    requestAnimationFrame(frame);
  }
  const pos = (e) => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * (W / r.width), y: (e.clientY - r.top) * (H / r.height) }; };
  const hit = (p) => items.slice().reverse().find((it) => p.x >= it.r.x && p.x <= it.r.x + it.r.w && p.y >= it.r.y && p.y <= it.r.y + it.r.h && p.x > ROOM.x0 - 10 && p.x < ROOM.x1 + 10);
  cv.addEventListener('mousemove', (e) => { const p = pos(e), it = hit(p); hover = it ? it.slot + ':' + it.key : null; cv.style.cursor = it || (cat === 'coats' && (p.x < 32 || p.x > W - 32)) ? 'pointer' : 'default'; });
  cv.addEventListener('mouseleave', () => { hover = null; });
  cv.addEventListener('click', (e) => { const p = pos(e);
    if (cat === 'coats' && p.x < 32) { scrollTo -= 74 * 4; return; } if (cat === 'coats' && p.x > W - 32) { scrollTo += 74 * 4; return; }
    const it = hit(p); if (it) opts.onPick(it.slot, it.key); });
  cv.addEventListener('wheel', (e) => { if (cat !== 'coats') return; e.preventDefault(); scrollTo += (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY); }, { passive: false });
  requestAnimationFrame(frame);
  return { setCat, cat: () => cat, showItem(slot, key) { if (slot !== 'top') return; const i = Object.keys(TOPS).indexOf(key); if (i >= 0) scrollTo = i * 74 - (ROOM.x1 - ROOM.x0) / 2 + 60; } };
}
