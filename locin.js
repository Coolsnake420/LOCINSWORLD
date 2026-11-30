// Locin's brain: where he can be, what he decides to do, and drawing him each
// frame. Runs inside the transparent full-screen window.
//
// Locin is a long, furry snake-bodied creature with a fennec fox face and the
// heart of a friendly dog. He slithers with his front half raised, spirals up
// window edges, hangs off ledges, stretches across gaps, coils up to sleep —
// and he's still a quiet, lone traveller who loves exploring.

(() => {
  const canvas = document.getElementById('c');
  const ctx = canvas.getContext('2d');
  const bridge = window.locinBridge || null;

  // ---------------------------------------------------------------- settings
  const SLITHER_SPEED = 30;  // px per second — unhurried
  const FAST_SPEED = 52;     // when something new catches his eye
  const CLIMB_SPEED = 32;
  const WAVE = 15;           // how wide his S-curves are
  const WAVELEN = 92;        // and how long
  const GRAVITY = 1300;
  const HEIGHT = 70;         // roughly how tall he stands
  const EDGE = 2;            // how far outside a window's side his spine runs when climbing
  const REACH = 60;          // how far up he can reach to start climbing
  const BRIDGE_MAX = 95;     // the widest gap he'll stretch across

  // ---------------------------------------------------------------- world
  const world = { w: window.innerWidth, h: window.innerHeight, floorY: window.innerHeight - 4, topY: 25, wins: [] };
  let segs = [];
  let cursor = { x: -9999, y: -9999 };
  let torchMode = 'auto';
  let T = 0;
  let knownWins = null;

  function winById(id) { return world.wins.find((w) => w.id === id) || null; }

  function subtract(list, a, b) {
    const out = [];
    for (const [x1, x2] of list) {
      if (b <= x1 || a >= x2) { out.push([x1, x2]); continue; }
      if (a > x1) out.push([x1, a]);
      if (b < x2) out.push([b, x2]);
    }
    return out;
  }

  // ---------------------------------------------------------------- furniture
  // Pieces you've put out for him: { id, kind, base: 'floor' or a window id, x (on the floor) or off (along the window) }
  let furn = [];
  function furnPos(f) {
    if (f.drag) return { x: f.drag.x, y: f.drag.y };
    if (f.drop) return { x: f.drop.x, y: f.drop.y };
    if (f.base === 'pending' || f.base === 'air') return null;
    if (f.fall) return f.fall.delay > 0 ? null : { x: f.x, y: Math.min(f.y, f.fall.y) };
    if (f.base === 'free') return { x: f.x, y: f.y };   // playground pieces stay right where you put them
    if (f.base === 'floor') return { x: f.x, y: world.floorY };
    const w = winById(f.base);
    return w ? { x: w.x + f.off, y: w.y } : null;
  }
  function furnOf(plat) { return typeof plat === 'string' && plat.startsWith('f:') ? furn.find((f) => f.id === plat.split(':')[1]) || null : null; }
  function surfaceOf(plat) { const f = furnOf(plat); return f ? f.base : plat; }
  // From the app: the pieces you own, as saved last time (screen pixels).
  // Pieces that were on a window wait for the windows to show up, then drop
  // from where they were onto whatever is below them now.
  function setFurniture(list) {
    const props = (f) => ({ flip: f.flip === -1 ? -1 : 1, scale: Number.isFinite(f.scale) ? clamp(f.scale, 0.5, 2) : 1 });
    furn = (Array.isArray(list) ? list : []).filter((f) => f && FURNITURE[f.kind]).map((f) => Object.assign(pieceFrom(f), props(f)));
    segs = computeSegments();
  }
  function pieceFrom(f) {
    {
      if (f.base === 'free' && Number.isFinite(f.x) && Number.isFinite(f.y)) return { id: f.id, kind: f.kind, base: 'free', x: f.x / S, y: f.y / S };
      if (f.base === 'floor' && Number.isFinite(f.x)) return { id: f.id, kind: f.kind, base: 'floor', x: f.x / S };
      if (f.base === 'new') return newPiece(f);
      return { id: f.id, kind: f.kind, base: 'pending', ax: Number.isFinite(f.ax) ? f.ax / S : null, ay: Number.isFinite(f.ay) ? f.ay / S : null, since: T };
    }
  }
  // flip a piece round or resize it (from Settings)
  function setPieceProps(p) { if (!p) return; for (const f of furn) if (f.id === p.id || (!p.id && f.kind === p.kind)) { if (p.flip === 1 || p.flip === -1) f.flip = p.flip; if (Number.isFinite(p.scale)) f.scale = clamp(p.scale, 0.5, 2); } segs = computeSegments(); }
  function newPiece(f) {
    // playground pieces just appear on the floor in a free spot; you can move them anywhere after
    if (FURNITURE[f.kind].play) { const taken = furn.filter((q) => q.id !== f.id).map((q) => furnPos(q)).filter(Boolean), w = FURNITURE[f.kind].w;
      let x = world.w * .5, best = -1; for (let i = 0; i < 24; i++) { const cx = 120 + Math.random() * (world.w - 240), d = Math.min(1e9, ...taken.map((p) => Math.abs(p.x - cx))); if (d > best) { best = d; x = cx; } }
      puff(x, world.floorY, 12, w * .5); return { id: f.id, kind: f.kind, base: 'free', x, y: world.floorY, fresh: true }; }
    // a new piece drops in from the top of the screen, like he does
    return { id: f.id, kind: f.kind, base: 'air', drop: { x: clamp(world.w / 2 + rand(-260, 260), 80, world.w - 80), y: world.topY + 10, vy: 0, fresh: true } };
  }
  function addPiece(f) {
    if (!f || !FURNITURE[f.kind] || furn.some((q) => q.id === f.id)) return;
    furn.push(Object.assign(newPiece(f), { flip: f.flip === -1 ? -1 : 1, scale: Number.isFinite(f.scale) ? f.scale : 1 }));
  }
  function removePiece(id) {
    const f = furn.find((q) => q.id === id);
    if (!f) return;
    letGoOf(f);
    const p = furnPos(f);
    if (p) puff(p.x, p.y, 10, 30);
    furn = furn.filter((q) => q !== f);
    segs = computeSegments();
    saveFurniture();
  }
  // If Locin is on (or in) a piece that's about to move, he tumbles off.
  function letGoOf(f) {
    if (L.inside === f.id) {
      const p = furnPos(f);
      L.inside = null; L.hide = null; L.queue = []; L.action = null;
      if (p) { L.x = p.x; L.y = p.y - 20; }
      resetTrail(-L.face); startFall(0); L.vy = -120;
      return;
    }
    if (L.hide && L.hide.fid === f.id) L.hide = null;
    if (furnOf(L.plat) && furnOf(L.plat).id === f.id) { L.plat = null; startFall(0); }
  }
  // moving in: the house drops from the top of the screen and the creature tumbles down right beside it
  function moveIn(data) {
    if (data && Array.isArray(data.furniture)) { setFurniture(data.furniture.map((f) => Object.assign({}, f, { base: 'new' }))); L.dust = L.dust.filter((d) => d.t > 0); }   // (no puffs where things will land: they puff when they do)
    if (!CREATURES) {
      // everything you picked falls onto the desktop, one after another, the house (or wardrobe) first
      const homes = furn.filter((f) => !FURNITURE[f.kind].play), plays = furn.filter((f) => FURNITURE[f.kind].play).sort(() => Math.random() - 0.5);
      // spread them out along the bottom of the screen, the house (or wardrobe) about a third of the way in
      const row = plays.slice(); row.splice(Math.min(row.length, Math.round(row.length / 3)), 0, ...homes);
      const wid = (f) => FURNITURE[f.kind].w * (f.scale || 1);
      let sumW = row.reduce((a, f) => a + wid(f), 0);
      if (sumW > world.w - 80) for (const f of plays) f.scale = clamp((f.scale || 1) * (world.w - 80) / sumW, 0.5, 1);
      sumW = row.reduce((a, f) => a + wid(f), 0);
      const gap = Math.max(0, (world.w - 80 - sumW) / (row.length + 1));
      let x = 40 + gap, n = 0;
      for (const f of row) {
        const cx = x + wid(f) / 2; x += wid(f) + gap;
        if (FURNITURE[f.kind].play) { f.x = cx; f.y = world.floorY; f.base = 'free'; f.fall = { y: world.topY - 120, vy: 0, delay: 0.5 + n * 0.32 }; f.fresh = false; }
        else { startDrop(f, clamp(cx, 60, world.w - 60), world.topY - 80); f.drop.fresh = true; }
        n++;
      }
      segs = computeSegments(); return;
    }
    const h = homeFurn(); let hx = world.w * .5;
    if (h) { const p = furnPos(h); hx = p ? p.x : h.drop ? h.drop.x : hx; hx = clamp(hx, 160, world.w - 160); startDrop(h, hx, world.topY - 60); h.drop.fresh = true; }
    if (brain) setTimeout(() => { try { brain.summon({ x: clamp(hx + (hx < world.w / 2 ? 150 : -150), 40, world.w - 40), y: 0 }, true); } catch (e) {} }, 380);
  }
  function startDrop(f, x, y) {
    letGoOf(f);
    f.base = 'air'; f.drop = { x, y, vy: 0 };
    segs = computeSegments();
  }
  function updateFurniture(dt) {
    let landed = false;
    for (const f of furn) {
      if (f.kind === 'swings' && typeof pgSwingStep === 'function') pgSwingStep(f, dt, T);
      if (f.kind === 'wardrobe') { const want = (L.hide && L.hide.fid === f.id && L.inside !== f.id) || (f.openHold || 0) > T ? 1 : 0; f.open = (f.open || 0) + (want - (f.open || 0)) * Math.min(1, dt * 5);
        f.hang = [wearing, myOutfit].filter(Boolean).map((o) => (typeof TOPS !== 'undefined' && TOPS[o.top] ? TOPS[o.top].coat : '#131218')).concat(['#7a3cc4']); }
      if (f.fall) { const fl = f.fall; if (fl.delay > 0) { fl.delay -= dt; continue; } fl.vy = Math.min(fl.vy + 1700 * dt, 1400); fl.y += fl.vy * dt;
        if (fl.y >= f.y) { f.fall = null; puff(f.x, f.y, 10, FURNITURE[f.kind].w * 0.4 * (f.scale || 1)); landed = true; } continue; }
      if (f.base === 'free') continue;
      // pieces from last time: once the windows are known, drop them from where they were
      if (f.base === 'pending' && knownWins !== null && T - f.since > 0.6) {
        startDrop(f, f.ax != null ? clamp(f.ax, 40, world.w - 40) : world.w / 2, f.ay != null ? f.ay - 2 : world.topY + 10);
      }
      // the window it was on has gone (closed or minimised): it drops
      if (f.base !== 'floor' && f.base !== 'air' && f.base !== 'pending' && f.base !== 'free' && !winById(f.base)) {
        startDrop(f, f.ax != null ? f.ax : world.w / 2, f.ay != null ? f.ay - 2 : world.topY + 10);
      }
      if (!f.drop) { const p = furnPos(f); if (p) { f.ax = p.x; f.ay = p.y; } continue; }
      const d = f.drop, py = d.y;
      d.vy = Math.min(d.vy + 1700 * dt, 1400);
      d.y += d.vy * dt;
      let best = null;
      for (const sg of segs) {
        if (sg.furn || d.fresh || sg.y < world.topY + 70) continue; // new pieces go to the desktop floor; never park on a window edge up by the menu bar
        if (d.x >= sg.x1 + 4 && d.x <= sg.x2 - 4 && sg.y >= py - 0.5 && sg.y <= d.y && (!best || sg.y < best.y)) best = sg;
      }
      if (!best && d.y >= world.floorY) best = floorSeg();
      if (best) {
        // slide fully onto the surface if it was hanging over the edge
        const half = FURNITURE[f.kind].w / 2;
        if (best.x2 - best.x1 > half * 2 + 8) d.x = clamp(d.x, best.x1 + half + 4, best.x2 - half - 4);
        if (best.id === 'floor') { f.base = 'floor'; f.x = d.x; }
        else { const w = winById(best.id); f.base = best.id; f.off = d.x - w.x; }
        f.ax = d.x; f.ay = best.y;
        if (d.vy > 300) puff(d.x, best.y, 7, FURNITURE[f.kind].w * 0.5);
        f.drop = null; landed = true;
        if (L.present && !L.inside) L.perkBoost = Math.max(L.perkBoost, 0.8);
      }
    }
    if (landed) { segs = computeSegments(); saveFurniture(); }
    if (T - lastFurnSave > 15 && furn.length) saveFurniture();
  }
  let lastFurnSave = 0;
  function saveFurniture() {
    lastFurnSave = T;
    if (!bridge || !bridge.saveFurniture) return;
    bridge.saveFurniture(furn.map((f) => {
      const p = furnPos(f) || { x: f.ax, y: f.ay };
      const pr = { flip: f.flip === -1 ? -1 : 1, scale: f.scale || 1 };
      if (f.base === 'free') return Object.assign({ id: f.id, kind: f.kind, base: 'free', x: f.x * S, y: f.y * S }, pr);
      return Object.assign({ id: f.id, kind: f.kind, base: f.base === 'floor' ? 'floor' : 'window', x: f.base === 'floor' ? f.x * S : undefined, ax: p && p.x != null ? p.x * S : undefined, ay: p && p.y != null ? p.y * S : undefined }, pr);
    }));
  }
  // ---- trinkets he brings you from his travels
  let trinkets = [];
  function setTrinkets(list) { trinkets = (Array.isArray(list) ? list : []).filter((t) => t && TRINKETS[t.kind]).map((t) => ({ ...t, fresh: false })); }
  function saveTrinkets() { if (bridge && bridge.saveTrinkets) bridge.saveTrinkets(trinkets.map(({ kind, place, at, firstTime }) => ({ kind, place, at, firstTime }))); }
  function keepTrinket(tr) {
    if (!tr) return;
    trinkets.push({ ...tr, fresh: true });
    if (trinkets.length > 200) trinkets.shift();
    saveTrinkets();
    emote('spark', 1.4);
  }
  function homeFurn() { return furn.find((f) => f.kind === 'house' && !f.drop && !f.drag && furnPos(f)); }

  // ---- arranging: drag pieces wherever you like
  let decorate = false, fdrag = null;
  function furnAt(pt) {
    for (let i = furn.length - 1; i >= 0; i--) {
      const f = furn[i], p = furnPos(f), d = FURNITURE[f.kind], sc = f.scale || 1, cx = p && p.x + (d.cx || 0) * sc * (f.flip === -1 ? -1 : 1);
      if (!p) continue;
      const h = Math.max(d.h, 24) * sc, w = d.w * sc;
      if (pt.x >= cx - w / 2 - 6 && pt.x <= cx + w / 2 + 6 && pt.y >= p.y - h - 8 && pt.y <= p.y + 8) return f;
    }
    return null;
  }
  // Looking inside the house: click it to open the cutaway, click a trinket for its story.
  // Clicking the house opens it up full screen. Whoever lives there only shows
  // up inside if they're actually home; opening it never changes what they do.
  let houseView = null;            // { fid, hover, sel, openedAt, lastHover }
  const hvCache = { canvas: null, at: -9, key: '', out: null, style: null };
  let interiorData = {}, interiorKey = '{}';
  function insideFn() { if (typeof drawInterior !== 'undefined') return (g, o) => drawInterior(g, houseStyle, interiorData, o); return (typeof HOUSE_INSIDES !== 'undefined' && HOUSE_INSIDES[houseStyle]) || null; }
  function insideOpts() { return { t: T, night: torchLit(), trinkets, hover: houseView ? houseView.hover : -1, sel: houseView ? houseView.sel : null, pit: pitColor || undefined }; }
  function insideLayout() {
    const fn = insideFn();
    if (!fn) return { w: HOUSE_W, h: HOUSE_H, cabin: true, bed: { x: HOUSE_BED.x + 18, y: HOUSE_BED.y - 2 } };
    if (!hvCache.out || hvCache.style !== houseStyle || hvCache.ikey !== interiorKey) { const g = document.createElement('canvas').getContext('2d'); hvCache.out = fn(g, insideOpts()); hvCache.style = houseStyle; hvCache.ikey = interiorKey; }
    return hvCache.out;
  }
  function spotOf(lay, i) { if (lay.cabin) { const sl = shelfSlot(i); return sl && { x: sl.x, y: sl.y - 4, s: 1 }; } const sp = lay.spots && lay.spots[i]; return sp && { x: sp.x, y: sp.y - 4 * (sp.s || 1), s: sp.s || 1 }; }
  function houseViewRect() {
    if (!houseView) return null;
    const f = furn.find((q) => q.id === houseView.fid);
    if (!f) { houseView = null; return null; }
    const lay = insideLayout();
    const k = Math.min((world.w - 80) / lay.w, (world.h - world.topY - 130) / lay.h, 3.4);
    const w = lay.w * k, h = lay.h * k;
    return { x: (world.w - w) / 2, y: world.topY + 70 + Math.max(0, (world.h - world.topY - 110 - h) / 2), w, h, k, lay };
  }
  function closeRect() { const r = houseViewRect(); return r && { x: r.x + r.w - 38, y: r.y - 50, w: 38, h: 38 }; }
  function houseLocal(pt) { const r = houseViewRect(); return r && { x: (pt.x - r.x) / r.k, y: (pt.y - r.y) / r.k }; }
  function trinketAt(pt) {
    const r = houseViewRect(), q = houseLocal(pt); if (!r || !q) return -1;
    for (let i = 0; i < trinkets.length; i++) { const sp = spotOf(r.lay, i); if (sp && Math.hypot(q.x - sp.x, q.y - sp.y) < 11 * sp.s) return i; }
    return -1;
  }
  function cardRect() {
    const r = houseViewRect(); if (!r || houseView.sel == null) return null;
    const sp = spotOf(r.lay, houseView.sel); if (!sp) return null;
    const x = r.x + sp.x * r.k, y = r.y + sp.y * r.k;
    return { x: clamp(x - 118, 10, world.w - 246), y: y + 26 * sp.s * r.k / 2 + 74 > world.h - 10 ? y - 100 : y + 20, w: 236, h: 74 };
  }
  function overHouseView() { return !!houseView; }
  function openHouse(f) { houseView = { fid: f.id, hover: -1, sel: null, openedAt: T, lastHover: T }; hvCache.at = -9; }
  function drawHouseView() {
    const r = houseViewRect(); if (!r) return;
    const night = torchLit();
    lastFurnRects.push({ x: -10, y: -10, w: world.w + 20, h: world.h + 20 });
    ctx.save();
    ctx.fillStyle = 'rgba(12,9,20,0.84)'; ctx.fillRect(0, 0, world.w, world.h);
    // the room itself, redrawn a few times a second
    const dpr = (window.devicePixelRatio || 1) * S, cw = Math.max(1, Math.round(r.w * dpr)), ch = Math.max(1, Math.round(r.h * dpr));
    const key = cw + 'x' + ch + houseStyle + (pitColor || '') + night + (houseView.hover) + (houseView.sel) + trinkets.length;
    if (!hvCache.canvas || T - hvCache.at > 0.16 || hvCache.key !== key) {
      if (!hvCache.canvas) hvCache.canvas = document.createElement('canvas');
      const cv = hvCache.canvas; if (cv.width !== cw || cv.height !== ch) { cv.width = cw; cv.height = ch; }
      const g = cv.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cw, ch); g.setTransform(dpr * r.k, 0, 0, dpr * r.k, 0, 0);
      const fn = insideFn();
      if (fn) hvCache.out = fn(g, insideOpts()); else drawHouseInside(g, insideOpts());
      hvCache.at = T; hvCache.key = key;
    }
    ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 12;
    ctx.drawImage(hvCache.canvas, r.x, r.y, r.w, r.h);
    ctx.shadowColor = 'transparent';
    // whoever lives here, if they're home
    const home = isBeast() ? (brain.isHidden() && brain.P.hidden && brain.P.hidden.fid === houseView.fid) : L.inside === houseView.fid;
    if (home) { ctx.save(); ctx.translate(r.x, r.y); ctx.scale(r.k, r.k); drawSleeper(ctx, r.lay.bed || { x: r.lay.w * 0.25, y: r.lay.h * 0.8 }); ctx.restore(); }
    // title and who's home
    const H = (typeof HOUSE_STYLES !== 'undefined' && HOUSE_STYLES[houseStyle]) || { name: 'Tiny house' };
    ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
    ctx.fillStyle = '#f2ecf7'; ctx.font = '700 24px -apple-system, BlinkMacSystemFont, "Helvetica Neue", sans-serif';
    ctx.fillText(H.name, r.x, r.y - 22);
    const tw = ctx.measureText(H.name).width;
    ctx.fillStyle = 'rgba(236,235,242,0.72)'; ctx.font = '500 14px -apple-system, BlinkMacSystemFont, "Helvetica Neue", sans-serif';
    const who = whoName();
    const line = home ? `${who} is home, curled up asleep` : L.present ? `${who} is out on your desktop` : `${who} is away exploring`;
    ctx.fillText(line + (trinkets.length ? `  \u00b7  ${trinkets.length} trinket${trinkets.length === 1 ? '' : 's'} brought home` : ''), r.x + tw + 16, r.y - 23);
    ctx.fillStyle = 'rgba(236,235,242,0.5)'; ctx.font = '500 12px -apple-system, BlinkMacSystemFont, "Helvetica Neue", sans-serif';
    ctx.fillText('Click a trinket to see where it came from \u00b7 click outside to close', r.x, r.y + r.h + 26);
    // close button
    const cr = closeRect(), hov = inRect(cursor, cr);
    ctx.fillStyle = hov ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.12)'; ctx.beginPath(); ctx.arc(cr.x + cr.w / 2, cr.y + cr.h / 2, 17, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#f2ecf7'; ctx.lineWidth = 2; ctx.lineCap = 'round'; const cx = cr.x + cr.w / 2, cy = cr.y + cr.h / 2;
    ctx.beginPath(); ctx.moveTo(cx - 6, cy - 6); ctx.lineTo(cx + 6, cy + 6); ctx.moveTo(cx + 6, cy - 6); ctx.lineTo(cx - 6, cy + 6); ctx.stroke();
    const c = cardRect();
    if (c && trinkets[houseView.sel]) drawTrinketCard(ctx, trinkets[houseView.sel], c.x, c.y, T);
    ctx.restore();
  }
  function drawSleeper(g, bed) {
    if (Array.isArray(bed)) bed = { x: bed[0], y: bed[1] };
    if (isBeast()) {
      brain.sleeper(g, bed.x, bed.y, 0.13);
      const zt = (T * 0.6) % 1;
      g.save(); g.globalAlpha = 1 - zt; g.fillStyle = '#ecebf2'; g.font = '600 10px -apple-system, Helvetica, sans-serif'; g.fillText('z', bed.x + 14 + zt * 10, bed.y - 40 - zt * 16); g.restore();
      return;
    }
    if (isPet()) {
      const c = petNow(); if (!c) return; c.closed = true;
      g.save(); g.translate(bed.x, bed.y); g.scale(0.2, 0.19); g.translate(-150, -266); PPC.drawCreature(g, c, T * 0.4, -1); g.restore(); c.closed = false;
      const zt = (T * 0.6) % 1;
      g.save(); g.globalAlpha = 1 - zt; g.fillStyle = '#ecebf2'; g.font = '600 10px -apple-system, Helvetica, sans-serif'; g.fillText('z', bed.x + 14 + zt * 10, bed.y - 50 - zt * 16); g.restore();
      return;
    }
    g.save(); g.translate(bed.x - (HOUSE_BED.x + 18), bed.y - (HOUSE_BED.y - 2)); drawLocinInBed(g); g.restore();
  }
  // Locin curled up in his bed, as seen in the cutaway.
  function drawLocinInBed(g) {
    g.save(); g.translate(HOUSE_BED.x + 18, HOUSE_BED.y - 2); g.scale(0.62, 0.62);
    const A = [0, 0];
    const trail = [{ x: 0, y: 0 }, { x: -BODY_LEN * 1.3, y: 0 }];
    const body = finishBody(sampleTrail(trail), { coil: 1, coilPts: coilShape(A, 1), t: T, face: 1 });
    const nk = neckShape([body[0].x, body[0].y], -0.7, 3 + Math.sin(T * 1.25) * 0.4, 14, 0, -0.5);
    const ears = HAIR_LOCKS.map((l) => {
      const rr = rotV(earRoot(l.side, -0.7, L.hood), nk.headAng); const pts = [[nk.head[0] + rr[0], nk.head[1] + rr[1]]];
      const rest = earRestAngle(l.side, 0, nk.headAng);
      for (let i = 1; i < l.n; i++) { const q = pts[i - 1], a = rest - l.side * 0.02 * i; pts.push([q[0] + Math.sin(a) * l.seg, Math.min(10, q[1] + Math.cos(a) * l.seg)]); }
      return { pts, w: l.w, layer: earLayer(l.side, -0.7) };
    });
    drawLocin(g, { face: -0.7, head: nk.head, headAng: nk.headAng, neck: nk.neck, body, ears, tongue: null, tailAng: 0,
      pose: { eyes: 'closed', mouth: 'flat', hood: L.hood, curled: 1, tight: 0.5, glow: 0.3 } }, T, false);
    g.restore();
    const zt = (T * 0.6) % 1;
    g.save(); g.globalAlpha = 1 - zt; g.fillStyle = '#ecebf2'; g.font = '600 9px -apple-system, Helvetica, sans-serif'; g.fillText('z', HOUSE_BED.x + 30 + zt * 10, HOUSE_BED.y - 26 - zt * 16); g.restore();
  }

  function bannerRect() { return { x: world.w / 2 - 290, y: world.topY + 10, w: 580, h: 36 }; }
  function doneRect() { const b = bannerRect(); return { x: b.x + b.w - 74, y: b.y + 6, w: 64, h: 24 }; }
  function addRect() { const b = bannerRect(); return { x: b.x + b.w - 160, y: b.y + 6, w: 78, h: 24 }; }
  // arranging: the piece you last touched gets handles: ✕ remove, ⇄ turn it around, and a corner to resize
  let fsel = null, fresize = null;
  function furnBox(f) { const p = furnPos(f); if (!p) return null; const d = FURNITURE[f.kind], sc = f.scale || 1, fl = f.flip === -1 ? -1 : 1, h = Math.max(d.h, 24) * sc, w = d.w * sc, cx = p.x + (d.cx || 0) * sc * fl;
    return { x1: cx - w / 2 - 6, x2: cx + w / 2 + 6, y1: p.y - h - 8, y2: p.y + 8, cx, base: p }; }
  function handlesOf(f) { const b = f && furnBox(f); if (!b) return null; const y1 = Math.max(world.topY + 14, b.y1);
    return { del: { x: b.x2, y: y1 }, flip: { x: b.x1, y: y1 }, size: { x: b.x2, y: b.y2 - 18 } }; }
  function handleAt(pt) { if (!decorate || !fsel) return null; const f = furn.find((q) => q.id === fsel); const H = handlesOf(f); if (!H) return null;
    for (const k of ['del', 'flip', 'size']) if (Math.hypot(pt.x - H[k].x, pt.y - H[k].y) < 14) return { k, f }; return null; }
  function drawHandle(x, y, kind, hot) {
    ctx.save(); ctx.beginPath(); ctx.arc(x, y, 11, 0, 7);
    ctx.fillStyle = kind === 'del' ? (hot ? '#ff6b5e' : '#e0483c') : hot ? '#9cefe2' : 'rgb(127,227,212)'; ctx.fill();
    ctx.strokeStyle = 'rgba(16,10,22,.85)'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.strokeStyle = kind === 'del' ? '#fff' : '#10221f'; ctx.lineWidth = 2; ctx.lineCap = 'round'; ctx.beginPath();
    if (kind === 'del') { ctx.moveTo(x - 4, y - 4); ctx.lineTo(x + 4, y + 4); ctx.moveTo(x + 4, y - 4); ctx.lineTo(x - 4, y + 4); }
    else if (kind === 'flip') { ctx.moveTo(x - 5, y - 2); ctx.lineTo(x + 5, y - 2); ctx.lineTo(x + 2, y - 5); ctx.moveTo(x + 5, y + 2); ctx.lineTo(x - 5, y + 2); ctx.lineTo(x - 2, y + 5); }
    else { ctx.moveTo(x - 5, y + 5); ctx.lineTo(x + 5, y - 5); ctx.moveTo(x + 5, y - 5); ctx.lineTo(x + 0.5, y - 5); ctx.moveTo(x + 5, y - 5); ctx.lineTo(x + 5, y - 0.5); ctx.moveTo(x - 5, y + 5); ctx.lineTo(x - 0.5, y + 5); ctx.moveTo(x - 5, y + 5); ctx.lineTo(x - 5, y + 0.5); }
    ctx.stroke(); ctx.restore();
  }
  function deletePiece(f) { if (fsel === f.id) fsel = null; removePiece(f.id); if (bridge && bridge.deletePiece) bridge.deletePiece(f.id); }
  function inRect(pt, r) { return pt.x >= r.x && pt.x <= r.x + r.w && pt.y >= r.y && pt.y <= r.y + r.h; }
  function setDecorate(on) { decorate = !!on; if (!decorate) { fsel = null; fresize = null; } if (!decorate && fdrag) { if (FURNITURE[fdrag.f.kind].play) placeFree(fdrag.f); else fdrag.f.drop = { x: fdrag.f.drag.x, y: fdrag.f.drag.y, vy: 0 }; fdrag.f.drag = null; fdrag = null; } }
  function placeFree(f) { const { x, y } = f.drag; let sy = y; for (const sg of segs) { if (sg.furn) continue; if (x >= sg.x1 && x <= sg.x2 && sg.y >= y - 4 && sg.y - y < 34) { sy = sg.y; break; } }
    f.base = 'free'; f.x = x; f.y = sy; segs = computeSegments(); saveFurniture(); }

  // Every place he can rest: the floor, plus the visible parts of window tops.
  function computeSegments() {
    const out = [{ id: 'floor', y: world.floorY, x1: 0, x2: world.w, leftCorner: false, rightCorner: false }];
    world.wins.forEach((w, i) => {
      const y = w.y;
      if (y < world.topY + 12 || y > world.floorY - 40) return;
      if (w.x + w.w < 0 || w.x > world.w) return;
      let iv = [[Math.max(0, w.x), Math.min(world.w, w.x + w.w)]];
      for (let j = 0; j < i; j++) {
        const o = world.wins[j];
        if (o.y <= y + 1 && o.y + o.h >= y - 30) iv = subtract(iv, o.x - 6, o.x + o.w + 6);
      }
      for (const [a, b] of iv) {
        if (b - a < 40) continue;
        out.push({
          id: w.id, y, x1: a, x2: b,
          leftCorner: Math.abs(a - w.x) < 1 && w.x > 12,
          rightCorner: Math.abs(b - (w.x + w.w)) < 1 && w.x + w.w < world.w - 12,
        });
      }
    });
    // seats and slings on his furniture
    for (const f of furn) {
      if (f.drop || f.drag) continue;
      const p = furnPos(f);
      if (!p) continue;
      FURNITURE[f.kind].perches.forEach((pc, j) => {
        if (pc.kind === 'door' || pc.kind === 'back') return;
        const sc = f.scale || 1, fl = f.flip === -1 ? -1 : 1, a = p.x + pc.x1 * sc * fl, b = p.x + pc.x2 * sc * fl;
        out.push({ id: `f:${f.id}:${j}`, furn: f.id, kind: pc.kind, y: p.y + pc.y * sc, x1: Math.min(a, b), x2: Math.max(a, b), leftCorner: false, rightCorner: false });
      });
    }
    return out;
  }
  function floorSeg() { return segs[0]; }

  // ---------------------------------------------------------------- Locin
  const L = {
    sparks: [], skate: null,
    x: -30, y: world.floorY, face: 1, faceDisp: 1,
    plat: 'floor',        // what his neck-base is resting on: 'floor', a window id, or null
    attach: null,         // window he's wrapped around while climbing
    wall: null,           // { id, side } while his front is on a window's side
    trail: null,          // the path his body lies along, newest first
    rope: null,           // free-swinging body (falling / being carried)
    bodyFrom: null, bodyBlend: 0,
    action: null, queue: [],
    vx: 0, vy: 0,
    emote: null, hearts: [], zs: [], dust: [],
    lastGreet: -100, lastPet: -100,
    notice: false,
    visited: new Set(),
    curious: null,
    hood: true, hoodAt: 0,          // he likes his hood up; it only comes off when he's hot
    licking: false, licks: [],
    disp: null, prevName: '',
    perk: 0, perkBoost: 0,
    box: null,
    d: 0, odo: 0, waveAmp: 1, turnD: 0, turnDT: 0, slack: 0, slackDriven: false,
    present: !bridge,
    arrivedAt: 0, stayFor: 0,
  };

  let quiet = false;
  // ---------------------------------------------------------------- who's on the desktop: Locin, or a creature you hatched
  let petSize = 1;
  let desktop = 'pet', petInfo = null, petBase = null, petView = null, petDayShown = -1, skipGrow = false;
  let houseStyle = 'cabin', pitColor = null;
  // The hatchery and its creatures are retired for now (the code stays; set window.POKETPETZ_CREATURES to bring them back).
  const CREATURES = !!window.POKETPETZ_CREATURES;
  // Locin's outfit: `wearing` is what he has on right now (it travels with him, via the world server);
  // `myOutfit` is the one you picked out for his closet here.
  let wearing = null, myOutfit = null, outfitMine = false, dressedHere = false;
  const cleanOutfitL = (o) => (typeof cleanOutfit === 'function' ? cleanOutfit(o) : o && typeof o === 'object' ? o : null);
  const PET_K = 0.42;
  function petDay() { if (!petInfo || skipGrow) return 7; return Math.max(0, Math.min(7, Math.floor((Date.now() - (petInfo.hatchedAt || Date.now())) / 86400000))); }
  // Locin drops in on you and your creature every so often (bringing a gift for the trinket shelf); while his
  // part of the frame runs, the overlay treats him as himself rather than your pet.
  let curHover = false;
  // ---------------------------------------------------------------- creatures from other computers, visiting
  let travelOn = true, travelReply = null;
  const visitors = [];
  const others = (me) => [brain && brain !== me && !brain.isHidden() && !brain.isAway() ? brain : null].concat(visitors.map((v) => v.brain)).filter((b) => b && b !== me).map((b) => b.pos()).filter(Boolean);
  function addVisitor(m) {
    if (!brain || quiet || visitors.length >= 2 || visitors.some((v) => v.owner === m.owner) || !window.PetBrain) { sendNet({ type: 'creature-return', owner: m.owner, side: m.side }); return; }
    const v = { owner: m.owner, from: m.from || '' }, vh = Object.assign({}, host, { homeFurn: () => null, quiet: () => false, status: () => {}, locin: host.locin, others: () => others(v.brain),
      visitorLeave: (side) => { sendNet({ type: 'creature-return', owner: v.owner, side }); removeVisitor(v.owner, false); } });
    try { v.brain = PetBrain.create(vh, Object.assign({}, m.creature, { visitor: { side: m.side === 'left' ? 'left' : 'right', stay: rand(180, 420) } })); } catch (e) { console.error(e); sendNet({ type: 'creature-return', owner: m.owner, side: m.side }); return; }
    visitors.push(v); const nm = (m.creature && m.creature.name) || 'A creature';
    beastStatus = `${nm} came over to visit${v.from ? ' from ' + v.from : ''}!`; updateStatus();
    if (brain.friendArrived) brain.friendArrived(m.side);
  }
  function removeVisitor(owner, poof) { const i = visitors.findIndex((v) => v.owner === owner); if (i < 0) return; const v = visitors[i]; if (poof) { const p = v.brain.pos(); if (p) puff(p.x, p.y - 20, 16, 40); } visitors.splice(i, 1); }
  function creatureTravel(side, cb) { if (!(net.mode === 'world' && net.connected && travelOn)) return cb(false); travelReply = cb; sendNet({ type: 'creature-leave', side, creature: petInfo });
    setTimeout(() => { if (travelReply === cb) { travelReply = null; cb(false); } }, 9000); }
  let visit = null, nextVisit = 240 + Math.random() * 240, locinPass = false;
  function isPet() { return !locinPass && desktop === 'pet' && (!!petBase || !!brain); }
  function isBeast() { return !locinPass && desktop === 'pet' && !!brain; }
  // a creature from the new hatchery gets its own brain (pet.js)
  let brain = null, beastStatus = '';
  const host = { locin: () => (visit && L.present && !L.inside ? { x: L.x, y: L.y, plat: L.plat } : null), houseStyle: () => houseStyle, petSize: () => petSize, world, segs: () => segs, winById, furn: () => furn, furnPos, homeFurn: () => homeFurn(), T: () => T, cursor: () => cursor, puff: (x, y, n, sp) => puff(x, y, n, sp), torchLit: () => torchLit(), quiet: () => quiet,
    status: (txt) => { beastStatus = txt; updateStatus(); } };
  host.others = () => others(brain);
  host.canTravel = () => net.mode === 'world' && net.connected && travelOn && !quiet;
  host.travel = creatureTravel;
  function petNow() { const d = petDay(); if (!petView || d !== petDayShown) { petView = PPC.grow(petBase, d); petDayShown = d; } return petView; }
  function petBaby() { return isPet() && petDay() < 7; }
  function whoName() { return isPet() ? ((petInfo && petInfo.name) || 'Your creature') : 'Locin'; }
  function setCreature(info) {
    if (info && info.kind === 'beast') {
      const key = JSON.stringify([info.mix, info.seed, info.name, info.outfit, info.skates, info.hatchedAt, skipGrow]);
      if (brain && brain.key === key) return;
      if (brain && brain.restyle && brain.key && JSON.stringify(JSON.parse(brain.key).filter((_, i) => i !== 3 && i !== 4)) === JSON.stringify(JSON.parse(key).filter((_, i) => i !== 3 && i !== 4))) { brain.restyle(info); brain.key = key; petInfo = info; return; }
      petInfo = info; petBase = null; petView = null;
      try { brain = window.PetBrain && window.BEAST ? PetBrain.create(host, Object.assign({}, info, { skipGrow })) : null; if (brain) { brain.key = key; window.__dbgBrain = brain; } } catch (e) { console.error(e); brain = null; }
      return;
    }
    brain = null;
    const code = info && info.code ? info.code : null;
    if (code === (petInfo && petInfo.code) && info && petInfo && info.name === petInfo.name && info.hatchedAt === petInfo.hatchedAt) return;
    petInfo = code ? info : null; petBase = code && window.PPC ? PPC.fromCode(code) : null; petView = null;
  }
  function setHouseStyle(st) { const H = (typeof HOUSE_STYLES !== 'undefined' && HOUSE_STYLES[st]) || null; if (!H) return; houseStyle = st; FURNITURE.house.draw = H.draw; FURNITURE.house.w = H.w; FURNITURE.house.h = H.h; hvCache.out = null; segs = computeSegments(); }
  let place = null;
  const net = { mode: 'solo', ws: null, connected: false, lostAt: Date.now(), backoff: 1000, cfg: null, status: null, waitingReply: null };

  function torchLit() {
    if (torchMode === 'always') return true;
    if (torchMode === 'never') return false;
    const h = new Date().getHours() + new Date().getMinutes() / 60;
    return h >= 18.75 || h < 6.75;
  }
  function supportSeg() {
    if (L.plat === 'floor') return floorSeg();
    if (!L.plat) return null;
    return segs.find((s) => s.id === L.plat && L.x >= s.x1 - 3 && L.x <= s.x2 + 3) || null;
  }
  function emote(kind, dur = 1.6) { L.emote = { kind, t0: T, dur }; }
  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  function rand(a, b) { return a + Math.random() * (b - a); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function anchor(plat, x) {
    if (plat === 'floor' || !plat) return () => x;
    const fo = furnOf(plat);
    if (fo) { const p0 = furnPos(fo); const off = x - (p0 ? p0.x : x); return () => { const p = furnPos(fo); return p ? p.x + off : null; }; }
    const w0 = winById(plat);
    if (!w0) return () => x;
    const off = x - w0.x;
    return () => { const w = winById(plat); return w ? w.x + off : null; };
  }
  function puff(x, y, n, spread = 14) {
    for (let i = 0; i < n; i++) L.dust.push({ x: x + rand(-spread, spread) * 0.5, y: y - rand(0, 3), vx: rand(-spread, spread) * 3, vy: rand(-30, -8), r: rand(1.5, 3.2), t: 0, life: rand(0.35, 0.7) });
  }

  // ---------------------------------------------------------------- the trail his body follows
  function resetTrail(dirX = -L.face) {
    L.trail = [];
    L.waveAmp = 1;
    const k = (Math.PI * 2) / WAVELEN;
    for (let i = 0; i <= 70; i++) L.trail.push({ x: L.x + dirX * i * 4, y: L.y, d: WAVE * L.waveAmp * Math.sin((L.odo - i * 4) * k), wall: null });
    L.d = L.trail[0].d; L.turnD = L.turnDT = 0; L.slack = 0;
    L.rope = null;
  }
  // how a slither or a climb moves him forward: in inchworm pulses he first
  // bunches his body up behind him (head still), then stretches forward.
  function inchPulse(st, dt, period, amt) {
    st.ph = (st.ph || 0) + dt / period;
    const c = st.ph % 1, e = (x) => x * x * (3 - 2 * x);
    const sl = c < 0.45 ? amt * e(c / 0.45) : amt * (1 - e((c - 0.45) / 0.55));
    const prev = L.slack;
    L.slack = sl; L.slackDriven = true;
    return c >= 0.45 ? Math.max(0, prev - sl) * BODY_LEN : 0;
  }
  function pushTrail() {
    if (!L.trail) resetTrail();
    // the newest point always sits under his neck; once it's moved far enough
    // from the one before, it's left behind and a fresh one starts
    const h = L.trail[0], q = L.trail[1];
    const wall = L.wall ? { id: L.wall.id, side: L.wall.side, y0rel: L.wall.y0rel } : null;
    const hy = L.y - (L.lift || 0);
    if (q && Math.hypot(h.x - q.x, h.y - q.y, ((h.d || 0) - (q.d || 0)) * DEPTH_Y) >= 2) L.trail.unshift({ x: L.x, y: hy, d: L.d, cz: L.cz || 0, cl: !!L.coiling, wall });
    else { h.x = L.x; h.y = hy; h.d = L.d; h.cz = L.cz || 0; h.cl = !!L.coiling; h.wall = wall; }
    // keep only as much as his body needs
    let len = 0;
    for (let i = 1; i < L.trail.length; i++) {
      len += Math.hypot(L.trail[i].x - L.trail[i - 1].x, L.trail[i].y - L.trail[i - 1].y);
      if (len > BODY_LEN + 60) { L.trail.length = i + 1; break; }
    }
  }
  function travelled(move) {
    L.odo += move;
    L.waveAmp += ((L.inching ? 0.55 : 1) - L.waveAmp) * (1 - Math.exp(-move / 60));
    L.turnDT *= Math.exp(-move / 70);
    L.lift = (L.lift || 0) * Math.exp(-move / 25);      // sliding down off his coil
    L.cz = (L.cz || 0) * Math.exp(-move / 25);
  }
  function shiftBody(dx, dy) {
    if (L.trail) for (const p of L.trail) { p.x += dx; p.y += dy; }
    if (L.rope) for (const p of L.rope) { p.x += dx; p.y += dy; p.px += dx; p.py += dy; }
  }

  // ---------------------------------------------------------------- poses
  // A pose says how his front is held and what his face is doing:
  // rise (head height), fwd, hang (0 upright … 1 hanging over an edge), tilt,
  // coil (0 … 1 asleep in a coil), curl (tail up), wag, slither, tongue (0 … 1),
  // eyes, mouth, brows, blush, lookX/lookY.
  function blink() { return (T % 5.3) < 0.17 ? 'closed' : null; }
  function eyes(base) { return blink() || base; }
  const breathe = () => Math.sin(T * 1.25);

  const P = {
    stand() { return { rise: 40 + breathe() * 1.2, fwd: 8, tilt: 0.06, eyes: eyes('soft') }; },
    gaze() { return { rise: 44 + breathe(), fwd: 6, tilt: -0.08, lookX: 0.9, lookY: -0.2, brows: 'sad', eyes: eyes('soft') }; },
    scout(t) { return { rise: 50, fwd: 10, tilt: -0.04, lookX: Math.sin(t * 0.6), eyes: eyes('open') }; },
    lookUp() { return { rise: 46, fwd: 4, tilt: -0.42, lookY: -1.3, brows: 'sad', eyes: eyes('soft') }; },
    sigh(t) {
      const k = Math.min(1, t / 1.6), inhale = Math.sin(Math.min(1, t / 1.2) * Math.PI);
      return { rise: 42 + inhale * 3 - k * 10, fwd: 10, tilt: 0.1 + 0.25 * k, eyes: k > 0.5 ? 'half' : 'soft', brows: 'sad', mouth: inhale > 0.6 ? 'o' : 'sad' };
    },
    rest() { return { rise: 13 + breathe() * 0.6, fwd: 22, tilt: 0.32, eyes: eyes('half'), brows: 'sad' }; },
    restThink() { return { rise: 18, fwd: 18, tilt: 0.2, lookX: 1, eyes: eyes('half') }; },
    peek(t) { return { rise: 32, fwd: 22, tilt: -0.06, lookX: 1, lookY: Math.sin(t * 0.7) * 0.4, eyes: eyes('soft'), brows: 'sad' }; },
    curious(t) { return { rise: 46, fwd: 10, tilt: -0.22 + Math.sin(t * 1.1) * 0.08, eyes: eyes('open'), brows: 'up' }; },
    startle() { return { rise: 54, fwd: 4, tilt: -0.1, eyes: 'wide', brows: 'up', mouth: 'o' }; },
    excited() { return { rise: 50, fwd: 10, tilt: -0.1, wag: 1, tongue: 0.6, eyes: 'sparkle', brows: 'up', mouth: 'smile' }; },
    celebrate(t) { return { rise: 54, fwd: 8, tilt: -0.18, wag: 0.8, tongue: t > 0.8 ? 0.8 : 0, eyes: t > 0.8 ? 'happy' : 'open', blush: true }; },
    wave(t) { return { rise: 46 + Math.sin(t * 5) * 2, fwd: 10, tilt: -0.15 + Math.sin(t * 2.5) * 0.12, wag: 1, tongue: 0.7, eyes: 'open', mouth: 'smile', brows: 'up' }; },
    happy(t) { return { rise: 40, fwd: 10, tilt: 0.22 + Math.sin(t * 3) * 0.05, wag: 1.3, tongue: 1, eyes: 'happy', blush: true }; },
    shy(t) { return { tight: 1, rise: 28, fwd: 12, tilt: 0.35, lookX: 0.8 * Math.sign(Math.sin(t * 0.8) + 0.4), lookY: 0.3, wag: 0.35, blush: true, eyes: eyes('soft'), mouth: 'smile' }; },
    sniff(t) { return { rise: 20 + Math.sin(t * 13) * 0.9, fwd: 22, tilt: 0.16 + Math.sin(t * 6.5) * 0.06, lookX: 1, eyes: eyes('open'), brows: 'up', wag: 0.3 }; },
    lick(t) { return { rise: 20 + Math.sin(t * 8) * 1.2, fwd: 22, tilt: 0.08, lookX: 1, tongue: 1, lick: true, wag: 0.8, eyes: Math.sin(t * 2) > 0 ? 'happy' : 'open', blush: true }; },
    pant(t) { return { rise: 38 + Math.sin(t * 9) * 0.8, fwd: 10, tilt: 0.05, tongue: 1, eyes: eyes('soft'), wag: 0.2 }; },
    stretch(t) {
      const k = Math.min(1, t / 1.3) * (t > 2.6 ? Math.max(0, 1 - (t - 2.6)) : 1);
      return { rise: 40 + 16 * k, fwd: 6, tilt: -0.35 * k, eyes: 'closed', mouth: k > 0.6 ? 'o' : 'flat', tongue: k > 0.6 ? 0.3 : 0 };
    },
    hood(t) { const k = Math.sin(Math.min(1, t / 1.5) * Math.PI); return { rise: 40 - 8 * k, fwd: 8, tilt: 0.45 * k, eyes: k > 0.4 ? 'closed' : 'soft' }; },
    dizzy(t) { return { rise: 22, fwd: 12, tilt: 0.2 + Math.sin(t * 3) * 0.2, eyes: 'closed', mouth: 'o' }; },
    sleep() { return { tight: 0.6, curled: 1, rise: 3, fwd: 15, tilt: 0.55 + breathe() * 0.02, eyes: 'closed', noTorch: true }; },
    coilUp() { return { tight: 0.3, curled: 0.6, rise: 16, fwd: 12, tilt: 0.2, eyes: eyes('half'), noTorch: true }; },
    slither() { return { rise: 30 + Math.sin(T * 3.4) * 1.5, fwd: 12, tilt: 0.08 + Math.sin(T * 3.4 + 1) * 0.04, slither: 1, eyes: eyes('soft') }; },
    inch(ph) { const c = ph % 1; return { rise: c < 0.45 ? 26 : 30, fwd: c < 0.45 ? 8 : 16, tilt: c < 0.45 ? 0.02 : 0.14, eyes: eyes('soft') }; },
    run() { return { rise: 40, fwd: 14, tilt: -0.04, slither: 1.2, eyes: eyes('open'), brows: 'up' }; },
    climb() { return { rise: 24, fwd: 3, tilt: -0.12, lookY: -0.6, eyes: eyes('open') }; },
    climbdown() { return { hang: 1, rise: 26, fwd: 2, tilt: 0.1, lookY: 1, eyes: eyes('open') }; },
    hang(t) { return { hang: 1, rise: 40, fwd: 6, tilt: Math.sin(t * 0.7) * 0.15, lookX: Math.sin(t * 0.5) * 0.8, eyes: eyes('open') }; },
    bridge() { return { rise: 8, fwd: 18, tilt: 0.05, lookX: 1, eyes: eyes('open'), brows: 'down' }; },
    fall() { return { rise: 24, fwd: 4, tilt: -0.2, eyes: 'wide', mouth: 'o', brows: 'up' }; },
    held(t) { return { rise: 6, fwd: 2, tilt: 0.1, wag: 0.6, tongue: 0.4, eyes: 'open', mouth: 'smile', blush: true }; },
  };

  // How slowly each kind of moment eases into the next (seconds).
  const BLEND = { skate: 0.3, coiling: 0.5, sniff: 0.3, lick: 0.3, inch: 0.35, slither: 0.25, run: 0.2, climb: 0.25, climbdown: 0.3, fall: 0.12, held: 0.12, bridge: 0.25,
    stand: 0.5, gaze: 0.7, sigh: 0.5, rest: 0.8, restThink: 0.8, sleep: 1.1, stretch: 0.5, hood: 0.3, shy: 0.5, wave: 0.35,
    peek: 0.6, lookUp: 0.6, scout: 0.5, hang: 0.6 };
  const NUMERIC = ['rise', 'fwd', 'hang', 'tilt', 'curled', 'coil', 'curl', 'wag', 'slither', 'tongue', 'lookX', 'lookY'];
  const DEFAULT_POSE = { rise: 40, fwd: 8, hang: 0, tilt: 0, curled: 0, coil: 0, curl: 0, wag: 0, slither: 0, tongue: 0, lookX: 0, lookY: 0 };
  function tauFor(name) { return BLEND[name] ?? 0.4; }
  // How far his ears perk up in each kind of moment.
  const PERK = { sniff: 0.8, lick: 0.5, startle: 1, excited: 1, curious: 0.85, celebrate: 0.8, scout: 0.55, peek: 0.6, wave: 0.65, happy: 0.55,
    lookUp: 0.3, gaze: 0.12, run: 0.35, shy: 0.08, held: 0.4, fall: 0.6 };

  // ---------------------------------------------------------------- actions
  function A(o) { return Object.assign({ t: 0, ground: true, calm: false, start() {}, update() { return true; }, pose() { return P.stand(); } }, o); }

  function slitherTo(targetFn, opts = {}) {
    const speed = opts.run ? FAST_SPEED : SLITHER_SPEED;
    const inch = !!opts.inch;
    return A({
      name: opts.run ? 'run' : inch ? 'inch' : 'slither', calm: !opts.run,
      start() { L.inching = inch; },
      update(dt) {
        let tx = targetFn();
        if (tx == null) return true;
        if (!opts.offscreen) tx = clamp(tx, 12, world.w - 12);
        const seg = supportSeg();
        if (seg && L.plat !== 'floor') tx = clamp(tx, seg.x1 + 6, seg.x2 - 6);
        const dx = tx - L.x;
        if (Math.abs(dx) < 1.2) { L.x = tx; L.inching = false; return true; }
        const f = dx > 0 ? 1 : -1;
        // U-turn: his head swings round in a loop (away from you and back) and his body follows it
        if (f !== L.face && !this.turn && !opts.offscreen) {
          // tighter loop when there's not much room behind him (a window's corner, the screen edge)
          const sg = supportSeg();
          const room = sg ? (L.face > 0 ? sg.x2 - L.x : L.x - sg.x1) : 17;
          const R = clamp(room - 3, 3, 17);
          this.turn = { th: 0, x0: L.x, d0: L.turnD, dir: L.face, R };
        }
        else if (f !== L.face && opts.offscreen) L.face = f;
        if (this.turn) {
          const u = this.turn, step = (speed * 0.8 * dt) / u.R;
          u.th = Math.min(Math.PI, u.th + step);
          L.x = u.x0 + u.dir * u.R * Math.sin(u.th);
          L.turnD = L.turnDT = u.d0 + u.R * (1 - Math.cos(u.th));
          if (u.th > Math.PI * 0.45) L.face = f;
          if (u.th >= Math.PI) this.turn = null;
          return false;
        }
        const move = Math.min(Math.abs(dx), inch ? inchPulse(this, dt, 2.3, 0.34) : speed * dt);
        L.x += move * L.face;
        travelled(move);
        return false;
      },
      pose() { return opts.run ? P.run() : inch ? P.inch(this.ph || 0) : P.slither(); },
    });
  }
  function faceTo(f) { return A({ name: 'face', start() { L.face = typeof f === 'function' ? f() : f; }, update: () => true }); }

  function wait(dur, poseName, opts = {}) {
    return A({
      name: poseName, calm: !opts.busy,
      start() { if (opts.emote) emote(opts.emote, opts.emoteDur || 1.6); if (opts.onStart) opts.onStart(); },
      update() {
        if (opts.turnEvery && this.t > (this.nextTurn ?? opts.turnEvery)) { L.face *= -1; this.nextTurn = this.t + opts.turnEvery; }
        return this.t >= dur;
      },
      pose() { return P[poseName](this.t); },
    });
  }

  // He tucks his head and nuzzles the hood up (or tosses it back).
  function hoodA(up) {
    return A({
      name: 'hood', calm: false,
      start() { this.skip = L.hood === up; },          // already that way: nothing to do
      update() { if (this.skip) return true; if (this.t > 0.8 && L.hood !== up) { L.hood = up; L.hoodAt = T; } return this.t >= 1.6; },
      pose() { return P.hood(this.t); },
    });
  }

  // Time for a nap: he slithers round and round, spiralling inwards, so his
  // body follows his head into a neat coil; then he rests his head and sleeps.
  function sleepA(dur) {
    return A({
      name: 'coiling', calm: false, sleeping: true, nextZ: 1.2,
      start() {
        const seg = supportSeg();
        if (!seg) return false;
        // wind towards whichever side has more room
        const roomR = seg.x2 - L.x, roomL = L.x - seg.x1;
        let f = roomR > roomL ? 1 : -1;
        let c = coilShape([0, 0], f);
        const o = c[c.length - 1];
        let path = c.map((p) => ({ x: p.x - o.x + L.x, y: p.y - o.y, z: p.z }));      // y relative to the ground
        const xs = path.map((p) => p.x), lo = Math.min(...xs), hi = Math.max(...xs);
        if (lo < seg.x1 + 4 || hi > seg.x2 - 4) {
          // not enough room to wind from here: coil up right where he is instead
          const shift = clamp(0, seg.x1 + 4 - lo, seg.x2 - 4 - hi);
          path.forEach((p) => { p.x += shift; });
        }
        this.path = path; this.idx = path.length - 1; this.phase = 'wind'; L.coiling = true;
        this.plat = L.plat; this.px = L.plat !== 'floor' ? winById(L.plat) : null;
      },
      update(dt) {
        if (this.phase === 'wind') {
          const step = BODY_LEN / (BODY_N - 1);
          this.idx = Math.max(0, this.idx - (30 * dt) / step);
          const i = Math.floor(this.idx), t = this.idx - i, a = this.path[i], b = this.path[Math.min(this.path.length - 1, i + 1)];
          const x = a.x + (b.x - a.x) * t, rel = a.y + (b.y - a.y) * t;
          const w = this.px ? winById(this.plat) : null;
          const ox = w && this.px ? w.x - this.px.x : 0;
          if (Math.abs(x + ox - L.x) > 0.05) L.face = x + ox > L.x ? 1 : -1;
          L.x = x + ox; L.lift = -rel; L.cz = a.z + (b.z - a.z) * t;
          if (this.idx <= 0) { this.phase = 'sleep'; this.t0 = this.t; this.name = 'sleep'; }
          return false;
        }
        const t = this.t - this.t0;
        if (t > this.nextZ) { this.nextZ = t + 1.4; const h = lastHead || [L.x, L.y - 20]; L.zs.push({ x: h[0] + 10 * L.face, y: h[1] - 14, t: 0 }); }
        return t >= dur;
      },
      pose() { return this.phase === 'wind' ? P.coilUp() : P.sleep(); },
    });
  }

  // Hop up onto a seat or into the hammock: his head goes up and over, his body follows.
  function hopOn(segId) {
    return A({
      name: 'hop', ground: false,
      start() {
        const sg = segs.find((g) => g.id === segId);
        if (!sg) return false;
        this.x0 = L.x; this.y0 = L.y;
        this.tx = L.x < (sg.x1 + sg.x2) / 2 ? sg.x1 + 18 : sg.x2 - 18;
        if ((this.tx - L.x) * (L.x < (sg.x1 + sg.x2) / 2 ? 1 : -1) < 0) this.tx = (sg.x1 + sg.x2) / 2;
        L.face = this.tx > L.x ? 1 : -1; L.plat = null;
      },
      update() {
        const sg = segs.find((g) => g.id === segId);
        if (!sg) { startFall(0); return false; }
        const k = Math.min(1, this.t / 1.0), e = k * k * (3 - 2 * k);
        L.x = this.x0 + (this.tx - this.x0) * e;
        L.y = this.y0 + (sg.y - this.y0) * e - Math.sin(k * Math.PI) * 14;
        if (k >= 1) { L.y = sg.y; L.plat = segId; return true; }
        return false;
      },
      pose: () => P.slither(),
    });
  }
  // ...and slide back down off it, the way he's facing.
  function hopOff() {
    return A({
      name: 'hop', ground: false,
      start() {
        const sg = supportSeg(), f = furnOf(L.plat);
        if (!sg || !f) return false;
        const p = furnPos(f); if (!p) return false;
        const surf = f.base === 'floor' ? 'floor' : f.base;
        const ok = (x) => segs.some((g) => g.id === surf && x >= g.x1 + 8 && x <= g.x2 - 8);
        let tx = L.face > 0 ? sg.x2 + 34 : sg.x1 - 34;
        if (!ok(tx)) { tx = L.face > 0 ? sg.x1 - 34 : sg.x2 + 34; L.face *= -1; }
        if (!ok(tx)) return false;
        this.surf = surf; this.tx = tx; this.ty = p.y; this.x0 = L.x; this.y0 = L.y; L.plat = null;
      },
      update() {
        const k = Math.min(1, this.t / 0.9), e = k * k * (3 - 2 * k);
        L.x = this.x0 + (this.tx - this.x0) * e;
        L.y = this.y0 + (this.ty - this.y0) * e - Math.sin(k * Math.PI) * 8;
        if (k >= 1) { L.y = this.ty; L.plat = this.surf; if (!supportSeg()) { startFall(0); return false; } return true; }
        return false;
      },
      pose: () => P.slither(),
    });
  }
  // In through the little round door: everything of him past the doorway is hidden.
  function enterHouse(f) {
    return A({
      name: 'slither', ground: false,
      start() { const p = furnPos(f); if (!p) return false; this.door = p.x; this.dir = L.face; this.moved = 0; L.hide = { fid: f.id, dir: this.dir }; },
      update(dt) {
        const mv = SLITHER_SPEED * dt;
        L.x += this.dir * mv; this.moved += mv; travelled(mv);
        if (this.moved > Math.abs(this.door - (L.x - this.dir * this.moved)) + BODY_LEN + 20) { L.inside = f.id; if (L.carrying) { keepTrinket(L.carrying); L.carrying = null; } return true; }
        return false;
      },
      pose: () => P.slither(),
    });
  }
  function insideHouse(f, dur) {
    return A({
      name: 'inside', ground: false, sleeping: true, nextZ: 2,
      start() { L.inside = f.id; },
      update() {
        if (torchLit() && this.t > this.nextZ) {          // z's drift out of the chimney
          this.nextZ = this.t + 1.6;
          const p = furnPos(f); if (p) L.zs.push({ x: p.x + 24, y: p.y - 100, t: 0 });
        }
        return this.t >= dur;
      },
      pose: () => P.sleep(),
    });
  }
  function exitHouse(f) {
    return A({
      name: 'slither', ground: false,
      start() {
        const p = furnPos(f); if (!p) return false;
        const surf = f.base === 'floor' ? 'floor' : f.base;
        const sg = segs.find((g) => g.id === surf && p.x >= g.x1 && p.x <= g.x2);
        const dir = sg && p.x + 120 > sg.x2 ? -1 : sg && p.x - 120 < sg.x1 ? 1 : (Math.random() < 0.5 ? -1 : 1);
        L.inside = null; L.plat = surf; L.x = p.x; L.y = p.y; L.face = dir; L.faceDisp = dir;
        resetTrail(-dir);
        L.hide = { fid: f.id, dir: -dir };
        this.tx = p.x + dir * 70;
        hair = null; tongueC = null;
      },
      update(dt) {
        const mv = Math.min(Math.abs(this.tx - L.x), SLITHER_SPEED * dt);
        L.x += L.face * mv; travelled(mv);
        return Math.abs(this.tx - L.x) < 1;
      },
      pose: () => P.slither(),
    });
  }

  // ---------------------------------------------------------------- his closet: changing into the outfit you picked for him
  // When he visits a home whose outfit he isn't wearing (always the first time, sometimes after), he heads to the
  // house or the wardrobe, rummages about, and comes out in your outfit. The one he had on goes back to whoever
  // picked it out (the world server lets them know).
  function dressFurn() { return furn.find((f) => (f.kind === 'wardrobe' || f.kind === 'house') && !f.drop && !f.drag && !f.fall && furnPos(f)); }
  function wantsChange() { return !!myOutfit && !outfitMine && !(wearing && typeof sameOutfit === 'function' && sameOutfit(wearing, myOutfit)); }
  function doA(fn) { return A({ name: 'face', ground: false, start() { fn(); }, update: () => true }); }
  function putOn(o, mine) {
    wearing = o ? Object.assign({}, o) : null; outfitMine = !!mine;
    if (mine) { dressedHere = true; if (net.mode === 'world') sendNet({ type: 'outfit', outfit: wearing }); }
    hvCache.out = null;
  }
  function changeInside(f) {
    return A({
      name: 'inside', ground: false,
      start() { L.inside = f.id; f.shake = 1; f.openHold = 0; this.dur = rand(5.5, 8); this.next = 0.6; },
      update() {
        const p = furnPos(f);
        if (this.t > this.next && p) {   // bits of fluff and the odd sparkle puff out while he rummages
          this.next = this.t + rand(0.35, 0.9);
          const h = (FURNITURE[f.kind].h || 120) * (f.scale || 1);
          for (let i = 0; i < 3; i++) L.dust.push({ x: p.x + rand(-30, 30), y: p.y - h * rand(0.35, 0.8), vx: rand(-40, 40), vy: rand(-60, -10), r: rand(1.4, 2.6), t: 0, life: rand(0.5, 0.9), color: pick(['255,255,255', '127,227,212', '255,214,120']) });
        }
        if (this.t >= this.dur) { f.shake = 0; f.openHold = T + 2.2; putOn(myOutfit, true); return true; }
        return false;
      },
      pose: () => P.sleep(),
    });
  }
  function planChange() {
    const f = dressFurn(); if (!f) return false;
    const p = furnPos(f), surf = f.base === 'floor' || f.base === 'free' ? 'floor' : f.base;
    if (surfaceOf(L.plat) !== surf || furnOf(L.plat)) return false;
    const sg = supportSeg(); if (!sg) return false;
    const gap = f.kind === 'house' ? 90 : 72, reach = (x) => x >= sg.x1 + 10 && x <= sg.x2 - 10;
    let x = L.x < p.x ? p.x - gap : p.x + gap; if (!reach(x)) x = L.x < p.x ? p.x + gap : p.x - gap; if (!reach(x)) return false;
    L.wantChange = false;
    L.queue.push(slitherTo(anchor(surf, x)), faceTo(p.x > x ? 1 : -1),
      wait(2.2, 'curious', { busy: true, emote: 'spark', onStart: () => say(pick(LINES.closet)) }),
      doA(() => { f.openHold = T + 3; }), wait(0.6, 'stand', { busy: true }),
      enterHouse(f), changeInside(f), exitHouse(f),
      wait(3.4, 'celebrate', { busy: true, emote: 'spark', emoteDur: 2.2, onStart: () => { const q = furnPos(f); if (q) puff(q.x, q.y - 10, 16, 50); say(pick(LINES.dressed)); } }),
      wait(rand(2, 4), 'gaze'));
    return true;
  }

  // ---------------------------------------------------------------- he talks: little kind things, in a speech bubble
  const LINES = {
    hello: ['Hey pal! How’s it going?', 'Hi friend. You doing okay today?', 'Oh hey, it’s you! I missed this place.', 'I came a long way to see you.', 'Knock knock. It’s me, Locin!', 'Mind if I hang around a while?', 'Hiya! Saved you a little sunshine.'],
    first: ['So this is your place! It’s lovely.', 'Hi! I’m Locin. Thanks for having me.', 'A new screen! Hello, new friend.'],
    idle: ['You’re doing better than you think.', 'Remember to drink some water, okay?', 'I can stay a while if you like.', 'Let’s make a fire.', 'Do you have a pair of rollerblades I could borrow?',
      'Proud of you, you know.', 'One thing at a time. You’ve got this.', 'Take a deep breath with me. In… and out.', 'It’s okay to rest. Even explorers nap.', 'Whatever you’re working on, it matters.',
      'Your screen is one of my favourite places to wander.', 'Hey. You’re a good one.', 'Stretch your arms! I’ll stretch… all of me.', 'Little steps still count as steps.', 'You make this place feel cozy.',
      'I believe in you. Like, a lot.', 'Be gentle with yourself today.', 'Have you looked out a window today?', 'Wanna hear a secret? You’re doing great.', 'I like it here. It feels like home.',
      'If it’s hard, that just means you’re trying.', 'You don’t have to have it all figured out.', 'Let’s take a little break together.', 'I met someone nice on my travels. They said hi!'],
    morning: ['Good morning, sunshine!', 'Morning! Got any big plans today?', 'Fresh day, fresh start.', 'Did you have breakfast? Me neither. Let’s fix that.'],
    afternoon: ['Afternoon slump? I think it’s snack o’clock.', 'Halfway through the day. Nice work so far.', 'The afternoon light is so warm here.'],
    evening: ['The evening is so cozy here.', 'You worked hard today. Time to slow down?', 'Let’s make a fire and do nothing for a bit.'],
    late: ['It’s late, friend. Don’t forget to sleep.', 'The stars are out. I love the quiet.', 'Night owl, huh? Me too. Sometimes.'],
    pet: ['Hehe, that tickles!', 'Aww. Thank you.', 'You’re sweet.', 'More pats please.', '♥'],
    closet: ['Ooh, did you pick something out for me?', 'Hold on, I’m gonna try something on…', 'Is that… for me? One sec!'],
    dressed: ['How do I look?', 'It fits perfectly. Thank you!', 'I feel brand new!', 'I’m gonna wear this everywhere I go.', 'Okay this is SO me.'],
    snack: ['Is this for me? You’re the best!', 'A snack! You remembered!', 'Ooh, crunchies!'],
    ate: ['That hit the spot.', 'Best snack in the whole world.', 'Thank you. I needed that.'],
    leave: ['I’m going to go explore a bit. See you soon!', 'Off to see the world. Take care of yourself!', 'Bye for now, friend. Be kind to yourself.', 'I’ll bring you something back!'],
    view: ['What a view from up here!', 'I can see everything from here.'],
  };
  let speech = null, lastBubble = null;
  function say(text, dur) { if (!text || !L.present) return; speech = { text, t0: T, dur: dur || clamp(2.6 + text.length * 0.065, 3.2, 7.5) }; L.lastSay = T; }
  function timeLine() { const h = new Date().getHours(); const k = h >= 5 && h < 12 ? 'morning' : h < 17 ? 'afternoon' : h < 22 ? 'evening' : 'late'; return pick(LINES[k]); }
  function idleLine() { return Math.random() < 0.25 ? timeLine() : pick(LINES.idle); }
  let note = null;   // a little paper note on the desktop (no Locin needed): { text, t0, dur, at() }
  function showNote(text, at, dur = 14) { note = { text, t0: T, dur, at }; }
  function outfitBack(m) {
    const o = cleanOutfitL(m.outfit), nm = o && o.name ? `“${o.name}”` : 'outfit';
    const where = m.place ? ` in ${m.place}` : '';
    showNote(`Your ${nm} is back in the closet. Locin changed into a new one on someone’s desktop${where}. He says thanks for lending it!`, () => { const f = dressFurn(), p = f && furnPos(f); return p ? [p.x, p.y - (FURNITURE[f.kind].h || 120) * (f.scale || 1)] : [world.w / 2, world.floorY - 30]; }, 16);
  }
  function drawSpeech() {
    if (speech) {
      const age = T - speech.t0;
      if (age > speech.dur || !L.present) speech = null;
      else if (!L.inside && lastHead) lastBubble = drawBubble(speech.text, age, speech.dur, lastHead[0], lastHead[1], L.face, false);
    }
    if (note) {
      const age = T - note.t0;
      if (age > note.dur) note = null;
      else { const [x, y] = note.at(); const r = drawBubble(note.text, age, note.dur, x, y, 0, true); lastBubble = lastBubble ? unionRect(lastBubble, r) : r; }
    }
  }
  function unionRect(a, b) { const x = Math.min(a.x, b.x), y = Math.min(a.y, b.y); return { x, y, w: Math.max(a.x + a.w, b.x + b.w) - x, h: Math.max(a.y + a.h, b.y + b.h) - y }; }
  function drawBubble(text, age, dur, hx, hy, face, paper) {
    const shown = paper ? text : text.slice(0, Math.ceil(age * 32));
    const a = Math.max(0, Math.min(1, age / 0.18, (dur - age) / 0.4));
    ctx.save(); ctx.globalAlpha = a;
    ctx.font = (paper ? '500 12px ' : '600 13px ') + 'ui-rounded, "SF Pro Rounded", -apple-system, BlinkMacSystemFont, "Helvetica Neue", sans-serif';
    const maxW = paper ? 230 : 200, words = text.split(' '), lines = []; let cur = '';
    for (const w of words) { const t = cur ? cur + ' ' + w : w; if (ctx.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; }
    if (cur) lines.push(cur);
    const lh = paper ? 16 : 17, pad = 10, bw = Math.max(...lines.map((l) => ctx.measureText(l).width)) + pad * 2, bh = lines.length * lh + pad * 2 - 4;
    let bx = clamp(hx - bw / 2 + face * 30, 8, world.w - bw - 8), by = hy - (paper ? 18 : 46) - bh;
    if (by < world.topY + 6) by = hy + 40;
    const tailX = clamp(hx, bx + 14, bx + bw - 14), up = by > hy;
    const fill = paper ? 'rgba(246,239,222,0.98)' : 'rgba(255,253,248,0.97)';
    if (paper) { ctx.translate(bx + bw / 2, by + bh / 2); ctx.rotate(-0.015); ctx.translate(-(bx + bw / 2), -(by + bh / 2)); }
    ctx.fillStyle = fill; ctx.strokeStyle = 'rgba(28,18,36,0.9)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, paper ? 4 : 12); ctx.fill(); ctx.stroke();
    if (paper) { ctx.fillStyle = '#c4202f'; ctx.beginPath(); ctx.arc(bx + bw / 2, by + 3, 3.4, 0, 7); ctx.fill(); }
    else {
      ctx.beginPath(); if (!up) { ctx.moveTo(tailX - 7, by + bh - 1); ctx.lineTo(tailX + (hx - tailX) * 0.3, by + bh + 12); ctx.lineTo(tailX + 7, by + bh - 1); }
      else { ctx.moveTo(tailX - 7, by + 1); ctx.lineTo(tailX + (hx - tailX) * 0.3, by - 12); ctx.lineTo(tailX + 7, by + 1); }
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = fill; ctx.fillRect(tailX - 6, up ? by + 0.5 : by + bh - 2.5, 12, 2.5);
    }
    ctx.fillStyle = '#2a1d33'; ctx.textBaseline = 'top';
    let left = shown.length;
    lines.forEach((l, i) => { const s2 = l.slice(0, Math.max(0, left)); left -= l.length + 1; ctx.fillText(s2, bx + pad, by + pad + i * lh - 1); });
    ctx.restore();
    return { x: bx - 8, y: by - 16, w: bw + 16, h: bh + 34 };
  }

  // ---------------------------------------------------------------- a snack left out for him (calls him over)
  let snack = null;   // { x, eaten }
  function setSnack(on) {
    if (on && !snack) {
      const taken = furn.map((q) => furnPos(q)).filter(Boolean).map((p) => p.x);
      let x = world.w * 0.6, best = -1; for (let i = 0; i < 30; i++) { const cx = 80 + Math.random() * (world.w - 160), d = Math.min(1e9, ...taken.map((t) => Math.abs(t - cx))); if (d > best) { best = d; x = cx; } }
      snack = { x, eaten: 0, at: T, note: null }; puff(x, world.floorY, 8, 20);
      if (net.mode === 'world' && net.connected) sendNet({ type: 'snack' });
    } else if (!on && snack) snack = null;
  }
  function snackRect() { return snack ? { x: snack.x - 30, y: world.floorY - 34, w: 60, h: 40 } : null; }
  function drawSnack() {
    if (!snack) return;
    const x = snack.x, y = world.floorY, left = 1 - snack.eaten;
    ctx.save();
    { const g = ctx.createRadialGradient(x, y + 1, 0, x, y + 1, 26); g.addColorStop(0, 'rgba(15,8,25,0.3)'); g.addColorStop(1, 'rgba(15,8,25,0)'); ctx.save(); ctx.translate(x, y + 1); ctx.scale(1, 0.2); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 26, 0, 7); ctx.fill(); ctx.restore(); }
    // the snacks heaped in the bowl
    if (left > 0.02) { const n = Math.ceil(9 * left); for (let i = 0; i < n; i++) { const a = i * 2.4, rr = 3 + (i % 3) * 3.2; ctx.beginPath(); ctx.arc(x + Math.cos(a) * rr * 1.4, y - 13 - left * 4 - Math.abs(Math.sin(a)) * 3 + (i % 2), 3.4, 0, 7);
      ctx.fillStyle = ['#d9573d', '#e8b04a', '#7fe3d4', '#f2e6cf'][i % 4]; ctx.fill(); ctx.strokeStyle = 'rgba(28,18,36,0.7)'; ctx.lineWidth = 1; ctx.stroke(); } }
    ctx.beginPath(); ctx.moveTo(x - 20, y - 14); ctx.quadraticCurveTo(x - 18, y, x - 9, y); ctx.lineTo(x + 9, y); ctx.quadraticCurveTo(x + 18, y, x + 20, y - 14); ctx.closePath();
    const g = ctx.createLinearGradient(x - 20, 0, x + 20, 0); g.addColorStop(0, '#5aa3e0'); g.addColorStop(0.5, '#8cc6f2'); g.addColorStop(1, '#2f6fb3');
    ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = 'rgba(28,18,36,0.92)'; ctx.lineWidth = 1.8; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(x, y - 14, 20, 3.2, 0, 0, 7); ctx.strokeStyle = 'rgba(28,18,36,0.92)'; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.font = '700 9px -apple-system, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('L', x, y - 4);
    ctx.restore();
  }
  function planSnack() {
    if (!snack || L.plat !== 'floor' || snack.eating) return false;
    const sx = snack.x, side = L.x < sx ? -1 : 1, x = clamp(sx + side * 40, 20, world.w - 20);
    snack.eating = true;
    L.queue.push(slitherTo(() => x, { run: true }), faceTo(-side), wait(2.4, 'excited', { busy: true, emote: 'spark', onStart: () => say(pick(LINES.snack)) }),
      A({ name: 'lick', calm: false, update(dt) { if (snack) snack.eaten = Math.min(1, snack.eaten + dt / 5); if (this.t > 0.5 && Math.random() < dt * 3) puff(sx, world.floorY - 12, 2, 10); return !snack || snack.eaten >= 1; }, pose() { return P.lick(this.t); } }),
      doA(() => { snack = null; if (bridge && bridge.snackEaten) bridge.snackEaten(); L.stayFor = Math.max(L.stayFor, T - L.arrivedAt + rand(240, 480)); }),
      wait(3, 'happy', { busy: true, emote: 'spark', onStart: () => say(pick(LINES.ate)) }));
    return true;
  }

  // Spiral up a window's side, then pour himself over the corner onto the top.
  function climbUp(winId, side) {
    return A({
      name: 'climb', ground: false, phase: 'up',
      edgeX() { const w = winById(winId); return w ? (side === 'left' ? w.x - EDGE : w.x + w.w + EDGE) : null; },
      start() {
        const w = winById(winId);
        if (!w) return false;
        // he keeps facing the way he came (no spinning his head round), lifts it, and goes up
        L.attach = winId; L.plat = null;
        this.phase = 'ready';
      },
      update(dt) {
        const w = winById(winId), ex = this.edgeX();
        if (!w || ex == null) { L.wall = null; startFall(0); return false; }
        if (this.phase === 'ready') {
          // a moment to lift his head and settle against the edge
          L.x += (ex - L.x) * Math.min(1, dt * 8);
          if (this.t > 0.45) { this.phase = 'up'; L.wall = { id: winId, side: side === 'left' ? -1 : 1, y0rel: L.y - w.y }; }
          return false;
        }
        if (this.phase === 'up') {
          L.x = ex;
          L.y -= CLIMB_SPEED * dt;
          if (L.y <= w.y + 3) { this.phase = 'over'; this.ot = this.t; this.oy = L.y; }
          return false;
        }
        const s = Math.min(1, (this.t - this.ot) / 0.9), e = s * s * (3 - 2 * s);
        const inX = side === 'left' ? w.x + 18 : w.x + w.w - 18;
        L.wall = s < 0.4 ? L.wall : null;
        L.x = ex + (inX - ex) * e;
        L.y = this.oy + (w.y - this.oy) * e;
        if (s >= 1) {
          L.y = w.y; L.plat = winId; L.attach = null; L.wall = null; L.d = 0;
          if (!supportSeg()) { startFall(0); return false; }
          arrived(winId, true);
          return true;
        }
        return false;
      },
      pose() { return this.phase === 'over' ? P.slither() : P.climb(); },
    });
  }

  // Pour over a corner and spiral down the window's side.
  function climbDown(winId, side) {
    return A({
      name: 'climbdown', ground: false, phase: 'over',
      start() {
        const w = winById(winId);
        if (!w) return false;
        L.face = side === 'left' ? -1 : 1;
        L.attach = winId; L.plat = null;
        this.x0 = L.x; this.y0 = L.y;
      },
      update(dt) {
        const w = winById(winId);
        if (!w) { L.wall = null; startFall(0); return false; }
        const ex = side === 'left' ? w.x - EDGE : w.x + w.w + EDGE;
        if (this.phase === 'over') {
          const s = Math.min(1, this.t / 0.8), e = s * s * (3 - 2 * s);
          L.x = this.x0 + (ex - this.x0) * e;
          L.y = this.y0 + 4 * e;
          if (s >= 1) { this.phase = 'down'; L.wall = { id: winId, side: side === 'left' ? -1 : 1, y0rel: L.y - w.y }; }
          return false;
        }
        L.x = ex;
        const py = L.y;
        L.y += CLIMB_SPEED * 1.1 * dt;
        for (const s of segs) {
          if (s.id !== winId && L.x >= s.x1 - 2 && L.x <= s.x2 + 2 && s.y >= py && s.y <= L.y) {
            L.y = s.y; L.plat = s.id; L.attach = null; L.wall = null; return true;
          }
        }
        if (L.y > w.y + w.h + 30) { L.attach = null; L.wall = null; startFall(L.face * 20); return false; }
        return false;
      },
      pose() { return this.phase === 'over' ? P.slither() : P.climbdown(); },
    });
  }

  // Stretch his body across a gap to the next window, then pull the rest across.
  function bridgeTo(platId, takeX, landFn) {
    return A({
      name: 'bridge', ground: false,
      start() {
        const tx = landFn();
        const s2 = segs.find((g) => g.id === platId);
        if (tx == null || !s2) return false;
        this.x0 = L.x; this.y0 = L.y; this.tx = tx;
        this.dur = Math.hypot(tx - L.x, s2.y - L.y) / 24;
        L.face = tx > L.x ? 1 : -1;
        L.attach = L.plat; L.plat = null;
      },
      update() {
        const s2 = segs.find((g) => g.id === platId);
        const tx = landFn();
        if (!s2 || tx == null) { startFall(0); return false; }
        const s = Math.min(1, this.t / this.dur);
        L.x = this.x0 + (tx - this.x0) * s;
        L.y = this.y0 + (s2.y - this.y0) * s - Math.sin(s * Math.PI) * 6;
        if (s >= 1) {
          L.y = s2.y; L.plat = platId; L.attach = null;
          if (!supportSeg()) { startFall(0); return false; }
          L.queue.unshift(slitherTo(anchor(platId, tx + L.face * 70)));
          arrived(platId, false);
          return true;
        }
        return false;
      },
      pose: () => P.bridge(),
    });
  }

  // Reaching a window top. A new one is a big deal; a climb leaves him a bit warm.
  function arrived(winId, climbed) {
    const fresh = !L.visited.has(winId);
    L.visited.add(winId);
    const w = winById(winId);
    const big = climbed && w && world.floorY - w.y > 220;
    const q = [];
    // a big climb makes him hot: hood off, tongue out, panting
    if (big) q.push(hoodA(false), wait(rand(3.5, 5), 'pant', { busy: true, emote: 'sweat', emoteDur: 2.6 }));
    if (fresh) {
      L.perkBoost = 1;
      q.push(wait(2.6, 'celebrate', { busy: true, emote: 'spark', emoteDur: 1.6 }), wait(rand(4, 6), 'scout', { busy: true, turnEvery: 3 }), wait(rand(3, 5), 'gaze'));
    } else if (climbed && !big && Math.random() < 0.5) q.push(wait(rand(3, 4.5), 'pant', { busy: true, emote: 'sweat', emoteDur: 2.4 }));
    else if (Math.random() < 0.4) q.push(wait(rand(4, 6), 'gaze'));
    L.queue.unshift(...q);
  }

  // Falling or being carried: his body swings free like a rope.
  function makeRope() {
    const pts = lastBody || finishBody(sampleTrail(L.trail || [{ x: L.x, y: L.y }]), {});
    L.rope = pts.map((p) => ({ x: p.x, y: p.y, px: p.x, py: p.y }));
  }
  function fallA(vx) {
    return A({
      name: 'fall', ground: false,
      start() { L.vx = vx; L.vy = Math.min(L.vy, 0); L.plat = null; L.attach = null; L.wall = null; this.y0 = L.y; if (!L.rope) makeRope(); },
      update(dt) {
        const py = L.y;
        L.vy = Math.min(L.vy + GRAVITY * dt, 1200);
        L.x += L.vx * dt; L.vx *= Math.pow(0.6, dt);
        L.y += L.vy * dt;
        if (L.x < 10) { L.x = 10; L.vx = Math.abs(L.vx) * 0.3; }
        if (L.x > world.w - 10) { L.x = world.w - 10; L.vx = -Math.abs(L.vx) * 0.3; }
        if (L.vy > 0 && this.t > 0.03) {
          let best = null;
          for (const s of segs) if (L.x >= s.x1 && L.x <= s.x2 && s.y >= py && s.y <= L.y && (!best || s.y < best.y)) best = s;
          if (!best && L.y >= world.floorY) best = floorSeg();
          if (best) {
            L.y = best.y; L.plat = best.id; L.vy = 0; L.vx = 0;
            land();
            const height = best.y - this.y0;
            puff(L.x, L.y, height > 120 ? 9 : 4, height > 120 ? 22 : 12);
            L.queue = height > 280
              ? [wait(3, 'dizzy', { busy: true, emote: 'dizzy', emoteDur: 3 }), wait(2, 'rest', { busy: true }), wait(1.5, 'sigh', { busy: true })]
              : [wait(0.8, 'rest', { busy: true })];
            if (best.id !== 'floor') arrived(best.id, false);
            return true;
          }
        }
        return false;
      },
      pose: () => P.fall(),
    });
  }
  // On landing his body settles from wherever it was swinging onto the ground behind him.
  function land() {
    L.bodyFrom = lastBody ? lastBody.map((p) => ({ x: p.x, y: p.y })) : null;
    L.bodyBlend = 1;
    resetTrail(-L.face);
    L.rope = null;
  }
  function startFall(vx) { L.queue = []; L.action = fallA(vx); L.action.start(); }
  function heldA() { return A({ name: 'held', ground: false, start() { if (!L.rope) makeRope(); L.plat = null; L.attach = null; L.wall = null; }, update: () => false, pose: () => P.held(T) }); }
  function slideOff(dirn) { return A({ name: 'stepoff', ground: false, start() { L.face = dirn; }, update() { startFall(dirn * 60); L.vy = -60; return false; } }); }

  // ---------------------------------------------------------------- planning
  function climbOptions(seg) {
    const out = [];
    for (const w of world.wins) {
      if (w.id === seg.id) continue;
      if (w.y > seg.y - 70) continue;                      // must be worth the climb
      if (w.y + w.h < seg.y - REACH) continue;             // he has to reach its side
      if (w.y < world.topY + 12) continue;
      const tops = segs.filter((s) => s.id === w.id);
      const lx = w.x - EDGE, rx = w.x + w.w + EDGE;
      if (tops.some((s) => s.leftCorner) && lx > 14 && lx >= seg.x1 + 4 && lx <= seg.x2 - 4) out.push({ id: w.id, side: 'left', x: lx });
      if (tops.some((s) => s.rightCorner) && rx < world.w - 14 && rx >= seg.x1 + 4 && rx <= seg.x2 - 4) out.push({ id: w.id, side: 'right', x: rx });
    }
    return out;
  }
  function cornerOptions(seg) {
    const out = [];
    if (seg.leftCorner) out.push({ x: seg.x1 + 6, face: -1, side: 'left' });
    if (seg.rightCorner) out.push({ x: seg.x2 - 6, face: 1, side: 'right' });
    return out;
  }
  function bridgeOptions(seg) {
    const out = [];
    if (seg.id === 'floor') return out;
    for (const s2 of segs) {
      if (s2 === seg || s2.id === 'floor' || s2.furn) continue;
      const dy = s2.y - seg.y;
      if (Math.abs(dy) > 70) continue;
      let take, land;
      if (s2.x1 > seg.x2) { take = seg.x2 - 4; land = s2.x1 + 10; }
      else if (s2.x2 < seg.x1) { take = seg.x1 + 4; land = s2.x2 - 10; }
      else continue;
      if (Math.abs(land - take) > BRIDGE_MAX) continue;
      out.push({ id: s2.id, take, land });
    }
    return out;
  }

  function sniffA(dur) {
    return A({ name: 'sniff', calm: false, start() { emote('sniff', dur); L.perkBoost = 1; }, update() { return this.t >= dur; }, pose() { return P.sniff(this.t); } });
  }
  function lickA(dur) {
    return A({ name: 'lick', calm: false, update() { return this.t >= dur; }, pose() { return P.lick(this.t); } });
  }
  // Something new! He goes over, sniffs it, gives it a lick, and (if he can) climbs it.
  function planInvestigate(id) {
    const seg = supportSeg();
    const w = winById(id);
    if (!seg || !w) return false;
    const cx = w.x + w.w / 2;
    L.queue = [faceTo(cx >= L.x ? 1 : -1), wait(1.4, 'startle', { busy: true }), wait(1.6, 'excited', { busy: true })];
    // nose up to its nearest side
    const edges = [w.x, w.x + w.w].filter((e) => e > seg.x1 + 30 && e < seg.x2 - 30);
    let face = cx >= L.x ? 1 : -1, stand;
    if (edges.length) {
      const e = edges.reduce((a, b) => (Math.abs(a - L.x) < Math.abs(b - L.x) ? a : b));
      face = e === w.x ? 1 : -1;                          // look into the window
      stand = e - face * 30;
    } else stand = clamp(cx, seg.x1 + 30, seg.x2 - 30);
    L.queue.push(slitherTo(anchor(L.plat, stand), { run: true }), faceTo(face), sniffA(2.8), lickA(2.6), wait(2, 'happy', { busy: true }));
    const climbs = climbOptions(seg).filter((c) => c.id === id);
    if (climbs.length) {
      const c = climbs.reduce((a, b) => (Math.abs(a.x - L.x) < Math.abs(b.x - L.x) ? a : b));
      L.queue.push(slitherTo(anchor(L.plat, c.x)), climbUp(c.id, c.side));
    } else L.queue.push(wait(rand(2, 3), 'curious', { busy: true }));
    return true;
  }

  // How tempting his furniture is right now (more pieces, more often; nights especially).
  function furnitureUrge() {
    const here = furn.filter((f) => f.base === surfaceOf(L.plat));
    if (!here.length) return 0;
    if (L.carrying && here.some((f) => f.kind === 'house')) return 1;
    return Math.min(0.75, 0.3 + here.length * 0.08 + (torchLit() ? 0.15 : 0));
  }
  // ---- the playground: he climbs the ladder and swooshes down the slide, slithers over the dome, coils up on a swing
  function pathL(name, pt, len, opts = {}) {
    return A({ name, ground: false, calm: false,
      start() { this.d = 0; this.v = opts.v0 != null ? opts.v0 : opts.v; L.plat = null; L.attach = null; L.wall = null; L.coiling = false; if (opts.face) L.face = opts.face; },
      update(dt) { this.v = Math.min(opts.vmax || 1e9, this.v + (opts.acc || 0) * dt); const mv = this.v * dt; this.d = Math.min(len, this.d + mv); const [x, y] = pt(this.d);
        L.x = x; L.y = y; L.plat = null; travelled(mv); if (opts.each) opts.each(this.d / len, this); return this.d >= len; },
      pose() { return opts.pose ? opts.pose(this) : P.slither(); } });
  }
  const pLen = (fn, n = 80) => { let L2 = 0, q = fn(0); for (let i = 1; i <= n; i++) { const r = fn(i / n); L2 += Math.hypot(r[0] - q[0], r[1] - q[1]); q = r; } return L2; };
  function landOn(surf) { return A({ name: 'land', ground: false, update() { const sg = segs.find((g) => g.id === surf && L.x >= g.x1 - 4 && L.x <= g.x2 + 4); if (sg) { L.y = sg.y; L.plat = surf; L.attach = null; return true; } startFall(L.face * 40); return false; } }); }
  const hold = (...a) => Object.assign(wait(...a), { ground: false });   // a pause while up on something
  function locinPlay(f, p, surf) {
    const G = pgGeo(f), base = p.y, fl = G.dir;
    if (f.kind === 'slide') {
      const lx = p.x + G.ladder[0][0], top = [p.x + G.ladder[1][0], p.y + G.ladder[1][1]], deck = [p.x + G.deck[0], p.y + G.deck[1]];
      const ch = (u) => { const [cx, cy] = G.chute(u * 1.12); return [p.x + cx, p.y + cy]; }, cl = pLen(ch);
      L.queue.push(slitherTo(anchor(surf, lx - 26 * fl)), faceTo(fl), wait(.6, 'curious', { busy: true }),
        pathL('ladder', (d) => [lerp(lx, top[0], d / (base - top[1])), base - d], base - top[1], { v: 46, face: fl, pose: () => P.climb() }),
        pathL('deck', (d) => [lerp(top[0], deck[0] + 10 * fl, d / 30), lerp(top[1], deck[1], d / 30)], 30, { v: 40, face: fl }),
        hold(1.1, 'excited', { busy: true, emote: 'spark' }),
        pathL('slide', (d) => ch(d / cl), cl, { v0: 50, acc: 480, vmax: 520, face: fl, pose: (a) => (a.d / cl > .2 ? P.celebrate(2) : P.excited()) }),
        landOn(surf), wait(1.6, 'happy', { busy: true }));
    } else if (f.kind === 'dome') {
      const dir = L.x < p.x ? 1 : -1, arc = (u) => { const [ax, ay] = G.arc(dir > 0 ? u : 1 - u); return [p.x + ax, p.y + ay]; }, al = pLen(arc);
      L.queue.push(slitherTo(anchor(surf, p.x - dir * (G.R + 24))), faceTo(dir), slitherTo(anchor(surf, p.x - dir * G.R)),
        pathL('dome-up', (d) => arc(d / al), al / 2, { v: 38, face: dir, each: (u) => { L.d = Math.sin(u * 40) * 3; } }),
        hold(1.4, 'wave', { busy: true }),
        pathL('dome-down', (d) => arc(.5 + d / al), al / 2, { v: 44, face: dir, each: (u) => { L.d = Math.sin(u * 40) * 3; } }),
        landOn(surf), slitherTo(anchor(surf, p.x + dir * (G.R + 60))), wait(1.2, 'happy', { busy: true }));
    } else if (f.kind === 'swings') {
      const i = f.swR && f.swR[0] ? 1 : 0, sx = p.x + G.seats[i], seatY = p.y + G.bar + G.chain, hopFrom = sx - 46 * fl;
      L.queue.push(slitherTo(anchor(surf, hopFrom)), faceTo(fl), wait(.5, 'curious', { busy: true }),
        pathL('hop', (d) => { const u = d / 60; return [lerp(hopFrom, sx, u), lerp(base, seatY - 2, u) - Math.sin(Math.PI * u) * 40]; }, 60, { v: 150, face: fl, pose: () => P.excited() }),
        A({ name: 'swing', ground: false, calm: false,
          start() { f.swR = f.swR || [0, 0]; f.swR[i] = 1; this.dur = rand(8, 14); L.coiling = true; },
          update(dt) { this.t += dt; f.swT = f.swT || [0, 0]; f.swT[i] = this.t < this.dur ? .7 : 0; const a = (f.sw && f.sw[i]) || 0, [x, y] = G.seat(i, a);
            L.x = p.x + x; L.y = p.y + y - 2; L.plat = null; L.d = 0;
            if (this.t >= this.dur && (!f.swA || f.swA[i] < .1)) { f.swR[i] = 0; L.coiling = false; return true; } return false; },
          pose() { const A2 = f.swA ? f.swA[i] : 0; return Object.assign(P.coilUp(), { rise: 26 + A2 * 10, tilt: -.1 - A2 * .3, eyes: A2 > .45 ? 'happy' : 'open', mouth: A2 > .45 ? 'smile' : undefined, wag: A2 }); } }),
        pathL('hop-off', (d) => { const u = d / 80; return [lerp(sx, sx + 80 * fl, u), lerp(seatY, base, u) - Math.sin(Math.PI * u) * 30]; }, 80, { v: 160, face: fl, pose: () => P.excited() }),
        landOn(surf), A({ name: 'retrail', update() { resetTrail(-L.face); return true; } }), wait(1.4, 'happy', { busy: true }));
    }
  }
  // ---- skating: wearing his inline skate, he pops up into a coil on top of it and shows off
  const ease = (u) => u * u * (3 - 2 * u);
  function wearingSkate() { return !!(wearing && wearing.tail === 'skate'); }
  function sparkAt(x, y, n, dir) { for (let i = 0; i < n; i++) L.sparks.push({ x, y, vx: -dir * rand(60, 220) + rand(-30, 30), vy: rand(-140, -30), t: 0, life: rand(0.25, 0.5) }); }
  function skateA() {
    const parabola = (a, b, H, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u) - 4 * H * u * (1 - u)];
    return A({ name: 'skate', ground: false, calm: false,
      start() {
        const sg = supportSeg(); this.dir = L.x < world.w / 2 ? 1 : -1; this.v = 0; this.phases = []; this.pi = -1; this.pt = 0; this.base = L.y;
        L.skate = { lift: 0, rot: 0, sx: 1, tilt: 0, roll: 0, cf: L.face, on: true }; L.plat = sg ? sg.id : 'floor';
        const tricks = ['spin', 'ollie', 'corkscrew', 'tailstand', 'spin', 'ollie'].sort(() => Math.random() - 0.5);
        this.phases.push(['pop', 0.7], ['glide', rand(2, 3)], [tricks[0], 0], ['glide', rand(1.6, 2.6)], ['grind?', 0], ['glide', rand(1.5, 2.5)], [tricks[1], 0], ['glide', rand(1.2, 2)], [Math.random() < 0.5 ? tricks[2] : 'glide', 0], ['stop', 1.1]);
        this.next();
      },
      next() {
        this.pi++; const ph = this.phases[this.pi]; if (!ph) { this.done = true; return; }
        let [k, d] = ph; this.pt = 0; this.k = k;
        if (k === 'grind?') { const g = this.findGrind(); if (g) { this.g = g; this.k = 'grindUp'; d = 0.6; } else { this.k = 'glide'; d = 1.2; } }
        this.d = d || { spin: 1.3, ollie: 0.8, corkscrew: 1.1, tailstand: 2.4 }[k] || 1;
        if (this.k === 'tailstand') this.wipe = Math.random() < 0.35;
      },
      findGrind() { // a window top a little above, ahead of him, long enough to grind along
        const cands = segs.filter((g) => g.id !== 'floor' && !g.furn && g.y < L.y - 50 && g.y > L.y - 190 && g.x2 - g.x1 > 140);
        // either way along the floor: he'll turn round for a good rail
        const opts = []; cands.forEach((g) => [1, -1].forEach((dir) => { const ex = clamp(dir > 0 ? Math.max(g.x1 + 14, L.x + 90) : Math.min(g.x2 - 14, L.x - 90), g.x1 + 14, g.x2 - 14), d = (ex - L.x) * dir, left = dir > 0 ? g.x2 - ex : ex - g.x1; if (d > 50 && d < 520 && left > 120) opts.push({ g, ex, d: d + (dir === this.dir ? 0 : 120), dir }); }));
        const best = opts.sort((a, b) => a.d - b.d)[0]; if (!best) return null;
        if (best.dir !== this.dir) { this.dir = best.dir; L.skate.flipT = 0.5; }
        return { id: best.g.id, x0: L.x, y0: L.y, ex: best.ex, ey: best.g.y, x2: best.dir > 0 ? best.g.x2 - 6 : best.g.x1 + 6 };
      },
      update(dt) {
        const S = L.skate; this.pt += dt; const u = Math.min(1, this.pt / this.d), k = this.k;
        S.roll += this.v * dt * 0.15 * this.dir; S.cf = this.dir;
        // rolling along the floor (or the window he's on)
        const cruise = k === 'stop' ? 0 : k === 'tailstand' ? 45 : 140;
        this.v += (cruise - this.v) * (1 - Math.exp(-dt * (k === 'stop' ? 3 : 1.4)));
        if (!k.startsWith('grind')) {
          L.x += this.v * this.dir * dt; travelled(this.v * dt);
          if ((this.dir > 0 && L.x > world.w - 90) || (this.dir < 0 && L.x < 90)) { this.dir = -this.dir; S.flipT = 0.5; }
          const sg = segs.find((g) => g.id === L.plat && L.x >= g.x1 - 4 && L.x <= g.x2 + 4);
          if (L.plat !== 'floor' && !sg) { L.skate = null; L.plat = null; startFall(this.dir * 120); return false; }
          if (sg) L.y = sg.y;
          S.tilt = Math.sin(this.pt * 2.2) * 0.07 * (this.v / 140);
          if (Math.random() < dt * 4 && this.v > 60) L.dust.push({ x: L.x - this.dir * 30, y: L.y - 1, vx: -this.dir * rand(10, 40), vy: rand(-20, -5), r: rand(1, 2), t: 0, life: 0.4 });
        }
        if (S.flipT > 0) { S.flipT -= dt; S.sx = Math.cos((1 - S.flipT / 0.5) * Math.PI); }
        else if (k !== 'spin' && k !== 'corkscrew') S.sx = 1;
        if (k === 'pop') { S.lift = Math.sin(Math.PI * Math.min(1, u * 1.4)) * 14; }
        else if (k === 'spin') { const a = ease(u) * Math.PI * 6; S.sx = Math.cos(a); L.face = Math.cos(a) * this.dir >= 0 ? 1 : -1; if (Math.floor(u * 6) !== this.lastSp) { this.lastSp = Math.floor(u * 6); sparkAt(L.x, L.y, 2, this.dir); } }
        else if (k === 'ollie') { S.lift = 4 * 60 * u * (1 - u); S.rot = -Math.sin(Math.PI * u) * 0.25 * this.dir; if (u >= 1) puff(L.x, L.y, 8, 24); }
        else if (k === 'corkscrew') { S.lift = 4 * 90 * u * (1 - u); const a = ease(u) * Math.PI * 4; S.sx = Math.cos(a); S.rot = Math.sin(Math.PI * u) * 0.5 * this.dir; if (u >= 1) { puff(L.x, L.y, 12, 30); S.rot = 0; } }
        else if (k === 'tailstand') { const wob = Math.sin(this.pt * 7) * (0.05 + u * 0.18); S.rot = this.dir * (0.45 * Math.min(1, u * 3) + wob); S.lift = 6 * Math.min(1, u * 3);
          if (this.wipe && u > 0.8) { S.rot += this.dir * (u - 0.8) * 6; } if (u >= 1) { S.rot = 0; S.lift = 0; if (this.wipe) { puff(L.x, L.y, 14, 30); this.wiped = true; } } }
        else if (k === 'grindUp') { const g = this.g, p = parabola([g.x0, g.y0], [g.ex, g.ey], 60, ease(u)); L.x = p[0]; L.y = p[1]; L.plat = null; S.lift = 0; S.rot = -0.2 * this.dir * Math.sin(Math.PI * u);
          if (u >= 1) { this.k = 'grind'; this.pt = 0; this.d = Math.abs(g.x2 - g.ex) / 190; sparkAt(L.x, L.y, 10, this.dir); return false; } }
        else if (k === 'grind') { const g = this.g, sg = segs.find((q) => q.id === g.id); if (!sg) { L.skate = null; startFall(this.dir * 100); return false; }
          L.y = sg.y; L.x = lerp(g.ex, g.x2, u); L.plat = null; S.rot = this.dir * (0.12 + Math.sin(this.pt * 18) * 0.02); S.lift = 0; travelled(190 * dt);
          if (Math.random() < dt * 30) sparkAt(L.x - this.dir * 18, L.y, 2, this.dir);
          if (u >= 1) { this.k = 'grindDown'; this.pt = 0; this.d = 0.7; this.g.dx0 = L.x; this.g.dy0 = L.y; this.g.dx1 = clamp(L.x + this.dir * 90, 60, world.w - 60); return false; } }
        else if (k === 'grindDown') { const g = this.g, p = parabola([g.dx0, g.dy0], [g.dx1, world.floorY], 40, u); L.x = p[0]; L.y = p[1]; S.rot = 0.3 * this.dir * Math.sin(Math.PI * u);
          if (u >= 1) { L.y = world.floorY; L.plat = 'floor'; S.rot = 0; puff(L.x, L.y, 14, 34); emote('spark', 1.2); this.v = 140; this.k = 'glide'; this.pt = 0; this.d = 0.01; } }
        if (k === 'stop' && u > 0.55) S.lift = Math.sin(Math.PI * (u - 0.55) / 0.45) * 12;
        if (this.pt >= this.d && !k.startsWith('grind')) { S.lift = Math.max(0, S.lift); this.next(); }
        if (this.done) { L.skate = null; L.face = this.dir; resetTrail(-L.face); L.queue.unshift(wait(this.wiped ? 2.2 : 1.6, this.wiped ? 'dizzy' : 'celebrate', { busy: true })); return true; }
        return false;
      },
      pose() { const k = this.k, up = k === 'ollie' || k === 'corkscrew' || k === 'grind' || k === 'grindUp';
        return { coil: 1, tight: 0.35, curled: 0.6, rise: up ? 34 : 28, fwd: 12, tilt: up ? -0.15 : 0.05, eyes: k === 'tailstand' && this.wipe && this.pt / this.d > 0.8 ? 'wide' : up || k === 'spin' ? 'happy' : 'open', mouth: up ? 'smile' : undefined, brows: up ? 'up' : undefined, wag: 0.6, noTorch: true }; } });
  }
  function planFurniture() {
    const surf = surfaceOf(L.plat), sg = supportSeg();
    if (!sg) return false;
    const night = torchLit();
    const here = furn.filter((f) => f.base === surf || (f.base === 'free' && !f.drag && Math.abs(f.y - sg.y) < 8)).map((f) => ({ f, p: furnPos(f) })).filter((o) => o.p);
    const reach = (x) => x >= sg.x1 + 10 && x <= sg.x2 - 10;
    const side = (p, gap) => { const a = p.x - gap, b = p.x + gap; const pref = L.x < p.x ? a : b; return reach(pref) ? pref : reach(L.x < p.x ? b : a) ? (L.x < p.x ? b : a) : null; };
    const opts = [];
    const add = (w, fn) => { if (w > 0) opts.push([w, fn]); };
    for (const { f, p } of here) {
      if (FURNITURE[f.kind].play) { if (p.x < sg.x1 - 40 || p.x > sg.x2 + 40) continue; add(night ? .3 : 1.6, () => locinPlay(f, p, surf)); continue; }
      if (f.kind === 'couch' || f.kind === 'hammock') {
        const x = side(p, f.kind === 'couch' ? 78 : 92); if (x == null) continue;
        const sid = `f:${f.id}:0`;
        add(night ? 2 : 1.4, () => L.queue.push(slitherTo(anchor(surf, x)), hopOn(sid)));
      } else if (f.kind === 'rug') {
        if (!reach(p.x)) continue;
        add(night ? 1.6 : 0.9, () => {
          L.queue.push(slitherTo(anchor(surf, p.x + (L.x < p.x ? -20 : 20))));
          if (night || Math.random() < 0.4) L.queue.push(wait(3, 'sigh', { busy: true }), hoodA(true), sleepA(rand(30, 70)), wait(3, 'rest', { busy: true }), wait(4, 'stretch', { busy: true }));
          else L.queue.push(wait(rand(10, 20), 'rest'));
        });
      } else if (f.kind === 'plant') {
        const x = side(p, 34); if (x == null) continue;
        add(0.8, () => L.queue.push(slitherTo(anchor(surf, x)), faceTo(p.x > x ? 1 : -1), sniffA(2.4), lickA(2), wait(2, 'happy', { busy: true })));
      } else if (f.kind === 'lamp') {
        const x = side(p, 36); if (x == null) continue;
        add(night ? 1.4 : 0.3, () => L.queue.push(slitherTo(anchor(surf, x)), wait(rand(8, 16), night ? 'gaze' : 'rest')));
      } else if (f.kind === 'house') {
        const x = side(p, 90); if (x == null) continue;
        add(L.carrying ? 50 : night ? 2.2 : 0.6, () => L.queue.push(slitherTo(anchor(surf, x)), faceTo(p.x > x ? 1 : -1), wait(1.2, 'stand', { busy: true }),
          enterHouse(f), insideHouse(f, night ? rand(40, 90) : L.carrying ? rand(6, 10) : rand(12, 25)), exitHouse(f), wait(rand(3, 5), 'gaze')));
      }
    }
    if (!opts.length) return false;
    let r = Math.random() * opts.reduce((a, o) => a + o[0], 0);
    for (const [w, fn] of opts) { r -= w; if (r <= 0) { fn(); return true; } }
    return false;
  }
  // Settled on a couch or in the hammock: lounge, nap, then slide off again.
  function planOnFurniture() {
    const night = torchLit();
    const r = Math.random();
    if (r < (night ? 0.55 : 0.3)) L.queue.push(wait(3, 'sigh', { busy: true }), hoodA(true), sleepA(rand(30, 80)), wait(3, 'rest', { busy: true }), wait(3.5, 'stretch', { busy: true }));
    else if (r < 0.8) L.queue.push(wait(rand(12, 25), pick(['rest', 'restThink', 'gaze'])));
    L.queue.push(hopOff());
  }

  function think() {
    const seg = supportSeg();
    if (!seg) { L.queue.push(fallA(0)); return; }
    if (quiet) { planQuietExit(seg); return; }
    if (L.curious) { const id = L.curious; L.curious = null; if (planInvestigate(id)) return; }
    if (snack && !CREATURES && planSnack()) return;
    if (L.wantChange && T - L.arrivedAt > 8 && planChange()) return;
    if (L.plat && !furnOf(L.plat) && T - (L.lastSay ?? -60) > (L.sayGap || 90) && Math.random() < 0.5) {
      L.sayGap = rand(80, 190); L.queue.push(wait(rand(3.5, 5), pick(['happy', 'gaze', 'stand']), { busy: true, onStart: () => say(idleLine()) })); return; }
    if (net.mode === 'world' && net.connected && !petBaby() && T - L.arrivedAt > L.stayFor) {
      if (L.plat === 'floor') { planJourney(); return; }
      const corners = cornerOptions(seg);
      if (corners.length && Math.random() < 0.6) { const c = pick(corners); L.queue.push(slitherTo(anchor(L.plat, c.x)), climbDown(L.plat, c.side)); return; }
    }

    if (L.carrying && !furn.some((f) => f.kind === 'house') && T - L.arrivedAt > 20) { keepTrinket(L.carrying); L.carrying = null; }
    if (visit && !L.carrying && T - L.arrivedAt > L.stayFor && !(net.mode === 'world' && net.connected)) {
      if (L.plat === 'floor') { const right = L.x > world.w / 2; L.queue.push(wait(1.5, 'gaze'), slitherTo(() => (right ? world.w + 80 : -80), { offscreen: true }), A({ name: 'gone', update() { vanish(); return true; } })); return; }
      const corners = cornerOptions(seg); if (corners.length) { const c = pick(corners); L.queue.push(slitherTo(anchor(L.plat, c.x)), climbDown(L.plat, c.side)); return; }
    }
    // say hello to the creature you hatched: go over, have a look, maybe play
    if (visit && brain && brain.P && !brain.isHidden() && L.plat === 'floor' && brain.P.plat === 'floor' && Math.random() < .45) { const bx = brain.P.x, side = L.x < bx ? -1 : 1;
      L.queue.push(slitherTo(() => clamp(bx + side * rand(70, 120), 30, world.w - 30)), faceTo(-side), wait(rand(2, 3.5), pick(['celebrate', 'gaze', 'scout']), { busy: true, emote: pick(['note', 'spark']), emoteDur: 1.6 })); if (brain.locinNear) brain.locinNear(L.x); return; }
    if (furnOf(L.plat)) { planOnFurniture(); return; }
    if (wearingSkate() && L.plat === 'floor' && !torchLit() && T - (L.lastSkate || -99) > 40 && Math.random() < 0.3) { L.lastSkate = T; L.queue.push(skateA()); return; }
    if (Math.random() < furnitureUrge() && planFurniture()) return;

    const onFloor = L.plat === 'floor';
    const night = torchLit();
    const opts = [];
    const add = (w, fn) => { if (w > 0) opts.push([w, fn]); };

    if (!L.hood && T - L.hoodAt > 25) { L.queue.push(hoodA(true), wait(rand(2, 4), 'gaze')); return; }   // cooled down: hood back up

    // wander along, stopping to take things in
    add(onFloor ? 2.4 : 1.3, () => {
      const lo = seg.x1 + 16, hi = seg.x2 - 16;
      if (hi - lo < 50) return false;
      let tx = rand(lo, hi);
      if (Math.abs(tx - L.x) < 40) tx = clamp(L.x + (Math.random() < 0.5 ? -110 : 110), lo, hi);
      L.queue.push(slitherTo(anchor(L.plat, tx)), wait(rand(3, 7), pick(['stand', 'gaze', 'gaze', 'scout'])));
    });
    add(1.5, () => L.queue.push(wait(rand(5, 10), pick(['gaze', 'stand', 'lookUp']))));
    add(0.9, () => L.queue.push(wait(rand(3.5, 5), 'sigh'), wait(rand(3, 6), 'stand')));
    add(0.35, () => L.queue.push(wait(4, 'stretch', { busy: true }), wait(2, 'stand')));
    add(1.2, () => {
      if (Math.random() < 0.4) L.queue.push(hoodA(true));
      L.queue.push(wait(rand(14, 28), Math.random() < 0.6 ? 'rest' : 'restThink'));
    });
    if (onFloor) add(0.7, () => {
      const right = Math.random() < 0.5;
      L.queue.push(slitherTo(() => (right ? world.w - 18 : 18)), faceTo(right ? 1 : -1), wait(rand(5, 8), 'peek'), wait(4, 'sigh'));
    });

    // climb a window — new ones pull at him most
    const climbs = climbOptions(seg);
    for (const c of climbs) {
      const fresh = !L.visited.has(c.id);
      add((onFloor ? 2.2 : 1.1) * (fresh ? 2.4 : 1) / Math.sqrt(climbs.length), () => {
        L.queue.push(slitherTo(anchor(L.plat, c.x), { run: fresh && Math.random() < 0.4 }), climbUp(c.id, c.side));
      });
    }

    if (!onFloor) {
      const corners = cornerOptions(seg);
      // hang off a corner and watch the world upside down-ish
      if (corners.length) add(1.8, () => {
        const c = pick(corners);
        L.queue.push(slitherTo(anchor(L.plat, c.x)), faceTo(c.face), wait(rand(10, 22), 'hang'));
      });
      if (corners.length) add(1, () => { const c = pick(corners); L.queue.push(slitherTo(anchor(L.plat, c.x)), climbDown(L.plat, c.side)); });
      add(0.25, () => {
        const right = Math.random() < 0.5;
        const x = right ? seg.x2 - 3 : seg.x1 + 3;
        if (x < 20 || x > world.w - 20) return false;
        L.queue.push(slitherTo(anchor(L.plat, x)), wait(2.5, 'peek', { busy: true }), slideOff(right ? 1 : -1));
      });
      add(0.9, () => L.queue.push(wait(rand(5, 8), 'scout', { turnEvery: 3.2 })));
      if (night) add(1, () => L.queue.push(wait(rand(8, 14), 'lookUp')));
      for (const b of bridgeOptions(seg)) {
        add(L.visited.has(b.id) ? 0.8 : 2, () => {
          L.queue.push(slitherTo(anchor(L.plat, b.take)), faceTo(b.land > b.take ? 1 : -1), wait(1.6, 'gaze', { busy: true }), bridgeTo(b.id, b.take, anchor(b.id, b.land)));
        });
      }
    }

    // nap, curled up tight
    add(night ? 0.9 : 0.15, () => {
      L.queue.push(wait(4, 'sigh', { busy: true }), hoodA(true), sleepA(rand(30, 60)), wait(3, 'rest', { busy: true }), wait(4, 'stretch', { busy: true }));
    });

    const total = opts.reduce((s, o) => s + o[0], 0);
    let r = Math.random() * total;
    for (const [w, fn] of opts) { r -= w; if (r <= 0) { if (fn() !== false) return; break; } }
    L.queue.push(wait(rand(1.5, 3.5), 'stand'));
  }

  function nextAction() {
    for (let i = 0; i < 6; i++) {
      if (!L.queue.length) think();
      const a = L.queue.shift();
      if (!a) continue;
      a.t = 0;
      if (a.start() !== false) { L.action = a; return; }
      L.queue = [];
    }
    L.action = wait(1, 'stand');
  }

  // ---------------------------------------------------------------- ears & tongue
  let hair = null;        // ear chains (named for history's sake)
  let tongueC = null;
  let floppyAcc = 0;
  function flickHair(power = 1) {
    if (!hair) return;
    for (const chain of hair) for (let i = 1; i < chain.length; i++) { const k = (i / chain.length) * power; chain[i].py += 4 * k; chain[i].px += L.face * 3 * k; }
  }
  function chainStep(chain, root, seg, opts, h) {
    chain[0].x = root[0]; chain[0].y = root[1]; chain[0].px = root[0]; chain[0].py = root[1];
    for (let i = 1; i < chain.length; i++) {
      const p = chain[i];
      const vx = (p.x - p.px) * opts.damp, vy = (p.y - p.py) * opts.damp;
      p.px = p.x; p.py = p.y;
      p.x += vx + (opts.fx || 0) * (i / chain.length) * h * h;
      p.y += vy + opts.g * h * h;
      if (opts.stiff) {
        const q = chain[i - 1];
        const a = opts.rest(i);
        const k = opts.stiff * (1.15 - i / chain.length);
        p.x += (q.x + Math.sin(a) * seg - p.x) * k; p.y += (q.y + Math.cos(a) * seg - p.y) * k;
      }
    }
    for (let it = 0; it < 4; it++) {
      for (let i = 1; i < chain.length; i++) {
        const a = chain[i - 1], b = chain[i];
        const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 0.001, diff = (d - seg) / d;
        if (i === 1) { b.x -= dx * diff; b.y -= dy * diff; }
        else { a.x += dx * diff * 0.5; a.y += dy * diff * 0.5; b.x -= dx * diff * 0.5; b.y -= dy * diff * 0.5; }
      }
      chain[0].x = root[0]; chain[0].y = root[1];
      if (opts.collide) for (let i = 1; i < chain.length; i++) opts.collide(chain[i]);
    }
  }
  function updateFloppy(dt, head, headAng, v, hood, perk, tongueAmt, ground) {
    const roots = HAIR_LOCKS.map((l) => { const r = rotV(earRoot(l.side, v, hood), headAng); return [head[0] + r[0], head[1] + r[1]]; });
    if (!hair) hair = HAIR_LOCKS.map((l, j) => Array.from({ length: l.n }, (_, i) => ({ x: roots[j][0], y: roots[j][1] + i * l.seg, px: roots[j][0], py: roots[j][1] + i * l.seg })));
    const m = rotV(mouthPoint(v), headAng), mouth = [head[0] + m[0], head[1] + m[1]];
    const tseg = 3.4 * Math.max(0.15, tongueAmt);
    if (!tongueC) tongueC = Array.from({ length: 5 }, (_, i) => ({ x: mouth[0], y: mouth[1] + i * tseg, px: mouth[0], py: mouth[1] + i * tseg }));
    floppyAcc += dt;
    const h = 1 / 90;
    let steps = 0;
    while (floppyAcc >= h && steps < 8) {
      floppyAcc -= h; steps++;
      HAIR_LOCKS.forEach((l, j) => {
        const chain = hair[j], r = roots[j];
        const tail = chain[chain.length - 1];
        if (Math.hypot(tail.x - r[0], tail.y - r[1]) > l.n * l.seg * 1.6) chain.forEach((p, i) => { p.x = p.px = r[0]; p.y = p.py = r[1] + i * l.seg; });
        chainStep(chain, r, l.seg, {
          damp: 0.95, g: 900 * (1 - 0.85 * perk), fx: Math.sin(T * 0.7 + j * 1.3) * 25,
          stiff: 0.05 + 0.34 * perk, rest: (i) => earRestAngle(l.side, perk, headAng) - l.side * 0.02 * i * (1 - perk),
          collide: (p) => {
            if (ground != null && p.y > ground - 1) { p.y = ground - 1; p.py = p.y; }
            const dx = p.x - head[0], dy = p.y - head[1], d = Math.hypot(dx, dy) || 0.001, HR = HEAD_R + 1.5;
            if (d < HR) { p.x = head[0] + dx / d * HR; p.y = head[1] + dy / d * HR; p.px = p.x; p.py = p.y; }
          },
        }, h);
      });
      // tongue: lolls out and sways, a little pant in and out
      const pantK = 1 + Math.sin(T * 9) * 0.12;
      if (L.licking) chainStep(tongueC, mouth, tseg * 1.15, { damp: 0.85, g: 150, stiff: 0.5, rest: () => L.face * (1.45 + Math.sin(T * 8) * 0.5) + headAng * 0.5 }, h);
      else chainStep(tongueC, mouth, tseg * pantK, { damp: 0.9, g: 700, stiff: 0.12, rest: () => (L.face * 0.25) + headAng * 0.5 }, h);
    }
  }

  // ---------------------------------------------------------------- inputs
  let S = 1;
  let rawGeom = null, rawWins = [];
  const sc = (w) => ({ id: w.id, x: w.x / S, y: w.y / S, w: w.w / S, h: w.h / S });

  function onWindows(list) {
    rawWins = Array.isArray(list) ? list : [];
    const old = new Map(world.wins.map((w) => [w.id, w]));
    world.wins = rawWins.map(sc);
    const holding = L.plat && L.plat !== 'floor' ? surfaceOf(L.plat) : L.attach;
    if (holding && holding !== 'floor') {
      const o = old.get(holding), n = winById(holding);
      if (o && n && (n.x !== o.x || n.y !== o.y)) { L.x += n.x - o.x; L.y += n.y - o.y; shiftBody(n.x - o.x, n.y - o.y); }
    }
    segs = computeSegments();
    for (const [id, o] of old) {
      const n = winById(id);
      if (!n || Math.abs(n.x - o.x) + Math.abs(n.y - o.y) > 30) { L.perkBoost = Math.max(L.perkBoost, 0.75); break; }
    }
    if (knownWins === null) { knownWins = new Set(world.wins.map((w) => w.id)); return; }
    for (const w of world.wins) {
      if (knownWins.has(w.id)) continue;
      knownWins.add(w.id);
      L.perkBoost = 1;
      if (w.w > 200 && w.h > 150 && !L.visited.has(w.id)) {
        L.curious = w.id;
        if (L.action && L.action.calm && L.plat) { L.queue = []; L.action = null; }
      }
    }
  }
  function onGeometry(g) {
    rawGeom = g;
    world.w = g.w / S; world.h = g.h / S; world.floorY = g.floorY / S; world.topY = g.topY / S;
    resize();
    world.wins = rawWins.map(sc);
    segs = computeSegments();
    if (L.plat === 'floor') { const dy = world.floorY - L.y; L.y = world.floorY; shiftBody(0, dy); }
  }
  function setScale(newS) {
    newS = clamp(Number(newS) || 1, 0.7, 1.5);
    if (Math.abs(newS - S) < 0.001) return;
    const k = S / newS;
    S = newS;
    L.x *= k; L.y *= k; hair = null; tongueC = null; L.trail = null; L.rope = null;
    for (const f of furn) { if (f.x != null) f.x *= k; if (f.off != null) f.off *= k; if (f.ax != null) f.ax *= k; if (f.ay != null) f.ay *= k; if (f.drop) { f.drop.x *= k; f.drop.y *= k; } }
    if (rawGeom) onGeometry(rawGeom);
  }
  function resize() {
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(world.w * S * dpr);
    canvas.height = Math.round(world.h * S * dpr);
    canvas.style.width = world.w * S + 'px';
    canvas.style.height = world.h * S + 'px';
    ctx.setTransform(dpr * S, 0, 0, dpr * S, 0, 0);
    lastRect = null;
    ctx.clearRect(0, 0, world.w, world.h);
  }
  function summon() {
    if (isBeast()) { brain.summon(cursor); return; }
    if (!L.present) return;
    L.queue = [];
    L.x = clamp(cursor.x > -1000 ? cursor.x : world.w / 2, 30, world.w - 30);
    L.y = -10; L.vy = 0; hair = null; tongueC = null; L.trail = null; L.rope = null; lastBody = null;
    resetTrail(); L.trail.forEach((p) => { p.x = L.x; p.y = L.y - 0; });
    startFall(0);
  }

  // Clicking and dragging him ------------------------------------------
  let clickable = false, press = null, lastMouse = null;
  function overLocin(p) { if (isBeast()) return brain.over(p); const b = L.box; return !!b && p.x >= b.x1 && p.x <= b.x2 && p.y >= b.y1 && p.y <= b.y2 && nearBody(p); }
  function nearBody(p) {
    if (isPet()) return true;
    if (lastHead && Math.hypot(p.x - lastHead[0], p.y - lastHead[1]) < 18) return true;
    if (lastBody) for (const q of lastBody) if (Math.hypot(p.x - q.x, p.y - q.y) < q.r + 4) return true;
    if (lastNeck) for (const q of lastNeck) if (Math.hypot(p.x - q.x, p.y - q.y) < q.r + 6) return true;
    return false;
  }
  function setClickable(v) { if (v === clickable) return; clickable = v; if (bridge) bridge.setClickable(v); }

  window.addEventListener('mousedown', (e) => {
    const p = { x: e.clientX / S, y: e.clientY / S };
    if (decorate) {
      if (inRect(p, doneRect())) { if (bridge && bridge.arrange) bridge.arrange(false); setDecorate(false); return; }
      if (inRect(p, addRect())) { if (bridge && bridge.openSettings) bridge.openSettings('outdoors'); return; }
      const hd = handleAt(p);
      if (hd) {
        if (hd.k === 'del') { deletePiece(hd.f); return; }
        if (hd.k === 'flip') { hd.f.flip = hd.f.flip === -1 ? 1 : -1; segs = computeSegments(); saveFurniture(); return; }
        const b = furnBox(hd.f); fresize = { f: hd.f, s0: hd.f.scale || 1, d0: Math.max(30, Math.hypot(p.x - b.base.x, p.y - b.base.y)), bx: b.base.x, by: b.base.y }; letGoOf(hd.f); return;
      }
      const f = furnAt(p);
      if (f) fsel = f.id; else if (!inRect(p, bannerRect())) fsel = null;
      if (f) {
        const q = furnPos(f);
        letGoOf(f);
        f.drop = null; f.base = 'air'; f.drag = { x: q.x, y: q.y };
        fdrag = { f, dx: p.x - q.x, dy: p.y - q.y };
        segs = computeSegments();
        return;
      }
    }
    if (houseView) {
      const r = houseViewRect();
      if (!r || inRect(p, closeRect()) || !inRect(p, r)) { houseView = null; return; }
      const i = trinketAt(p);
      if (i >= 0) { houseView.sel = houseView.sel === i ? null : i; trinkets[i].fresh = false; }
      houseView.lastHover = T;
      return;
    }
    if (!decorate) {
      const f = furnAt(p);
      if (f && f.kind === 'house' && !overLocin(p)) { if (houseView && houseView.fid === f.id) houseView = null; else openHouse(f); return; }
    }
    if (isBeast() && !brain.over(p)) { const vv = visitors.find((v) => v.brain.over(p)); if (vv) { vv.brain.pet(); return; } }
    if (!overLocin(p)) return;
    press = { x: p.x, y: p.y, moved: false };
    lastMouse = { x: p.x, y: p.y, t: performance.now(), vx: 0, vy: 0 };
  });
  window.addEventListener('mousemove', (e) => {
    const p = { x: e.clientX / S, y: e.clientY / S };
    cursor = p;
    if (houseView) { houseView.hover = trinketAt(p); houseView.lastHover = T; }
    if (fresize) { const r = fresize; r.f.scale = clamp(r.s0 * Math.hypot(p.x - r.bx, p.y - r.by) / r.d0, 0.5, 2); segs = computeSegments(); return; }
    if (fdrag) { fdrag.f.drag = { x: clamp(p.x - fdrag.dx, 20, world.w - 20), y: clamp(p.y - fdrag.dy, world.topY + 30, world.floorY) }; return; }
    if (!press) return;
    if (!press.moved && Math.hypot(p.x - press.x, p.y - press.y) > 5) {
      press.moved = true;
      if (isBeast()) brain.grab(); else { L.queue = []; L.action = heldA(); L.action.start(); emote('spark', 1); }
    }
    if (press.moved) {
      const now = performance.now();
      const dt = Math.max(1, now - lastMouse.t) / 1000;
      lastMouse = { x: p.x, y: p.y, t: now, vx: (p.x - lastMouse.x) / dt, vy: (p.y - lastMouse.y) / dt };
      if (isBeast()) brain.drag(p); else { L.x = p.x; L.y = p.y + 12; }
    }
  });
  window.addEventListener('mouseup', () => {
    if (fresize) { fresize = null; segs = computeSegments(); saveFurniture(); return; }
    if (fdrag) { const f = fdrag.f; if (FURNITURE[f.kind].play) placeFree(f); else f.drop = { x: f.drag.x, y: f.drag.y - 1, vy: 0 }; f.drag = null; fdrag = null; return; }
    if (!press) return;
    if (isBeast()) { if (press.moved) brain.release(lastMouse.vx * 0.4, lastMouse.vy * 0.4); else brain.pet(); press = null; return; }
    if (press.moved) { startFall(clamp(lastMouse.vx * 0.4, -500, 500)); L.vy = clamp(lastMouse.vy * 0.4, -500, 400); }
    else pet();
    press = null;
  });

  function pet() {
    const h = lastHead || [L.x, L.y - 40];
    for (let i = 0; i < 3; i++) L.hearts.push({ x: h[0] + rand(-10, 10), y: h[1] - 20, t: -i * 0.18, vx: rand(-12, 12) });
    const quick = T - L.lastPet < 2.5;
    L.lastPet = T;
    if (!quick && Math.random() < 0.55) say(pick(LINES.pet), 2.6);
    if (L.action && L.action.sleeping) {
      L.queue = [wait(2.5, 'rest', { busy: true }), wait(3.5, 'stretch', { busy: true }), wait(2.5, 'happy', { busy: true })];
      L.action = null; return;
    }
    if (L.plat) {
      L.queue = quick && !L.hood && Math.random() < 0.5 ? [hoodA(true), wait(3, 'shy', { busy: true })] : [wait(3, 'happy', { busy: true })];
      L.action = null;
    }
  }

  let lastCursor = null;
  function reactToCursor(dt) {
    const h = lastHead || [L.x, L.y - 40];
    const d = Math.hypot(cursor.x - h[0], cursor.y - h[1]);
    if (lastCursor && dt > 0) {
      const sp = Math.hypot(cursor.x - lastCursor.x, cursor.y - lastCursor.y) / dt;
      if (sp > 1600 && d < 320) L.perkBoost = Math.max(L.perkBoost, 0.85);
    }
    lastCursor = { x: cursor.x, y: cursor.y };
    L.notice = d < 260;
    if (d < 120 && L.action && L.action.calm && L.plat && T - L.lastGreet > 40) {
      L.lastGreet = T;
      L.face = cursor.x >= L.x ? 1 : -1;
      const resting = ['rest', 'restThink', 'hang'].includes(L.action.name);
      L.queue = Math.random() < 0.35
        ? [wait(1.2, 'curious', { busy: true }), hoodA(true), wait(3.5, 'shy', { busy: true }), wait(2.4, 'wave', { busy: true })]
        : [wait(1.2, 'curious', { busy: true }), wait(3, 'wave', { busy: true })];
      if (resting) L.queue.push(wait(rand(4, 10), L.action.name));
      L.action = null;
    }
  }

  // ---------------------------------------------------------------- travelling (Locin's world)
  function stayTime() { const c = net.cfg || {}; const comfy = 1 + Math.min(1, furn.length * 0.15); return rand(c.stayMin ?? 900, c.stayMax ?? 1800) * comfy; }

  function arriveHere(side, firstTime, fromPlace) {
    L.present = true; L.arrivedAt = T; L.stayFor = stayTime();
    L.plat = 'floor'; L.attach = null; L.wall = null; L.vx = L.vy = 0;
    L.y = world.floorY;
    L.x = side === 'right' ? world.w + 20 : -20;
    L.face = side === 'right' ? -1 : 1; L.faceDisp = L.face;
    hair = null; tongueC = null; lastBody = null;
    resetTrail(-L.face);
    L.action = null;
    const inX = side === 'right' ? world.w - rand(170, 340) : rand(170, 340);
    L.queue = [slitherTo(() => inX, { offscreen: true })];
    L.hood = true;
    if (firstTime) L.queue.push(wait(2.6, 'celebrate', { busy: true, emote: 'spark', emoteDur: 2 }));
    L.queue.push(wait(3.2, 'wave', { busy: true, onStart: () => say(firstTime ? pick(LINES.first) : Math.random() < 0.35 ? timeLine() : pick(LINES.hello)) }));
    L.lastSay = T; L.wantChange = wantsChange() && (firstTime || !dressedHere || Math.random() < 0.3);
    L.queue.push(wait(rand(4, 6), 'scout', { busy: true, turnEvery: 3 }), wait(rand(3, 5), 'gaze'));
    if (bridge && bridge.journal) bridge.journal('arrive', !!firstTime);
    // he brings a little something from wherever he's just been
    L.carrying = { kind: pickTrinket(firstTime), place: fromPlace || null, at: Date.now(), firstTime: !!firstTime };
    updateStatus();
  }
  function vanish() {
    if (!L.present) return;
    const pts = (lastBody || []).concat(lastNeck || []);
    for (let i = 0; i < 34; i++) {
      const q = pts.length ? pick(pts) : { x: L.x, y: L.y - 20 };
      L.dust.push({ x: q.x + rand(-4, 4), y: q.y + rand(-4, 4), vx: rand(-25, 25), vy: rand(-70, -15), r: rand(1.2, 2.8), t: 0, life: rand(0.6, 1.3), color: Math.random() < 0.6 ? '217,87,61' : '216,169,108' });
    }
    L.present = false; L.queue = []; L.action = null; hair = null; tongueC = null; lastBody = null;
    if (bridge && bridge.journal) bridge.journal('leave');
    updateStatus();
  }
  function planJourney() {
    const right = L.x > world.w / 2 ? Math.random() < 0.8 : Math.random() < 0.2;
    L.queue.push(slitherTo(() => (right ? world.w - 18 : 18)), faceTo(right ? 1 : -1), wait(rand(4, 6), 'peek', { busy: true }), askToLeave(right ? 'right' : 'left'));
  }
  function askToLeave(side, force) {
    return A({
      name: 'peek', calm: false,
      start() {
        if (!net.connected) { if (force) { this.answer = true; return; } return false; }
        this.answer = null;
        net.waitingReply = (ok) => { this.answer = ok; };
        sendNet({ type: 'want-to-leave', side, force: !!force });
      },
      update() {
        if (this.answer === null && this.t < 8) return false;
        if (force) this.answer = true;
        net.waitingReply = null;
        if (this.answer) L.queue = [wait(2.8, 'wave', { busy: true, onStart: () => { if (!force) say(pick(LINES.leave)); } }), slitherTo(() => (side === 'right' ? world.w + BODY_LEN + 60 : -BODY_LEN - 60), { offscreen: true }), departed()];
        else { L.stayFor = T - L.arrivedAt + rand(90, 240); L.queue = [wait(4, 'sigh', { busy: true }), wait(3, 'gaze', { busy: true })]; }
        return true;
      },
      pose() { return P.peek(this.t); },
    });
  }
  function departed() {
    return A({ name: 'departed', ground: false, start() {
      if (net.mode === 'world') sendNet({ type: 'departed' });
      L.present = false; L.queue = []; hair = null; tongueC = null; lastBody = null;
      if (bridge && bridge.journal) bridge.journal('leave');
      updateStatus();
    }, update: () => true });
  }
  function sendNet(msg) { if (net.ws && net.ws.readyState === 1) net.ws.send(JSON.stringify(msg)); }
  function connectWorld() {
    let ws;
    try { ws = new WebSocket(net.cfg.server); } catch { return retry(); }
    net.ws = ws;
    ws.onopen = () => { net.connected = true; net.backoff = 1000; net.lostAt = 0; sendNet({ type: 'hello', id: net.cfg.id, hasLocin: L.present, version: 3, available: !quiet, place, travel: travelOn }); updateStatus(); };
    ws.onmessage = (e) => {
      let m; try { m = JSON.parse(e.data); } catch { return; }
      if (m.type === 'welcome') { if (L.present && !m.youHaveHim) vanish(); if (m.outfit !== undefined) { wearing = cleanOutfitL(m.outfit); outfitMine = !!m.outfitMine; } if (snack) sendNet({ type: 'snack' }); }
      else if (m.type === 'outfit-returned') outfitBack(m);
      else if (m.type === 'snack-ok') { if (snack && m.ok === false) { const sx = snack.x; showNote('Locin had a snack not long ago. He’ll find this one next time he passes through.', () => [sx, world.floorY - 34], 9); } }
      else if (m.type === 'snack-call') { if (L.present) L.stayFor = Math.min(L.stayFor, T - L.arrivedAt + (Number(m.inMs) || 0) / 1000 + 25); }
      else if (m.type === 'arrive') { if ('outfit' in m) { wearing = cleanOutfitL(m.outfit); outfitMine = !!m.outfitMine; dressedHere = !!m.dressedHere; } if (!L.present) { if (brain) { visit = { since: T, world: true }; locinPass = true; try { arriveHere(m.side, m.firstTime, m.fromPlace); } finally { locinPass = false; } if (brain.locinArrived) brain.locinArrived(m.side === 'left' ? 0 : world.w); } else arriveHere(m.side, m.firstTime, m.fromPlace); } if (quiet) { locinPass = true; try { leaveForQuiet(); } finally { locinPass = false; } } }
      else if (m.type === 'creature-arrive') addVisitor(m);
      else if (m.type === 'creature-left') { const cb = travelReply; travelReply = null; if (cb) cb(!!m.ok, m.to || ''); }
      else if (m.type === 'creature-home') { if (brain && brain.comeHome) brain.comeHome(m.side === 'left' ? 'left' : 'right', m.from || ''); }
      else if (m.type === 'creature-recall') removeVisitor(m.owner, true);
      else if (m.type === 'vanish') { locinPass = true; try { vanish(); } finally { locinPass = false; } }
      else if (m.type === 'leave-ok') { if (net.waitingReply) net.waitingReply(true); }
      else if (m.type === 'leave-denied') { if (net.waitingReply) net.waitingReply(false); }
      else if (m.type === 'status') { net.status = m; updateStatus(); }
    };
    ws.onclose = () => { if (net.ws !== ws) return; net.connected = false; if (!net.lostAt) net.lostAt = Date.now(); if (net.waitingReply) net.waitingReply(false); updateStatus(); retry(); };
    ws.onerror = () => {};
  }
  function retry() { setTimeout(connectWorld, net.backoff); net.backoff = Math.min(net.backoff * 1.7, 30000); }
  setInterval(() => sendNet({ type: 'ping' }), 20000);

  let lastStatusText = '';
  function updateStatus() {
    let text;
    if (CREATURES && !brain) text = 'No creature yet — hatch one!';
    else if (isBeast()) text = quiet ? `Quiet hours — ${whoName()} is tucked up at home` : (beastStatus || `${whoName()} is exploring`);
    else if (quiet) text = `Quiet hours — ${whoName()} is elsewhere`;
    else if (net.mode === 'solo') text = L.present ? `${whoName()} is wandering…` : `${whoName()} is away`;
    else if (!net.connected) text = 'Can’t reach the world right now';
    else {
      const s = net.status || {};
      const people = s.online ? ` · ${s.online} computer${s.online === 1 ? '' : 's'} online` : '';
      if (L.present) text = `${whoName()} is here with you` + people;
      else if (s.phase === 'void') text = `${whoName()} is resting somewhere in the dark` + people;
      else text = `${whoName()} is exploring elsewhere` + people;
    }
    const key = text + JSON.stringify(net.status || {});
    if (key !== lastStatusText) {
      lastStatusText = key;
      const s = net.status || {};
      if (bridge && bridge.setStatus) bridge.setStatus({ text, present: L.present, mode: net.mode, online: s.online || 0, worldSize: s.worldSize || 0, visits: s.visits || 0 });
    }
  }
  function onConfig(cfg) {
    net.cfg = cfg || {};
    if (cfg && cfg.server) { net.mode = 'world'; L.present = false; connectWorld(); }
    else { net.mode = 'solo'; if (!L.present && !quiet) { L.present = true; L.arrivedAt = T; } }
    updateStatus();
  }

  // ---------------------------------------------------------------- settings
  function onSettings(st) {
    if (!st) return;
    setScale(1);   // the world stays at its real size; only the creature changes size (petSize)
    petSize = Number(st.petSize) || 1;
    { const t = st.travel !== false; if (t !== travelOn) { travelOn = t; sendNet({ type: 'travel', value: t }); } }
    if (st.torch) torchMode = st.torch;
    const wasPet = isPet();
    skipGrow = !!st.skipGrow;
    if ('creature' in st) setCreature(CREATURES ? st.creature : null);
    desktop = CREATURES ? 'pet' : 'locin';
    if ('myOutfit' in st) { myOutfit = cleanOutfitL(st.myOutfit); if (net.mode !== 'world') { wearing = myOutfit; outfitMine = true; } }
    if ('snackOut' in st) setSnack(!!st.snackOut);
    pitColor = st.pit || null; hvCache.at = -9;
    if (st.interior && JSON.stringify(st.interior) !== interiorKey) { interiorData = st.interior; interiorKey = JSON.stringify(st.interior); hvCache.out = null; }
    if (st.houseStyle && st.houseStyle !== houseStyle) setHouseStyle(st.houseStyle);
    if (wasPet !== isPet()) { hair = null; tongueC = null; if (L.present && !L.inside) for (let i = 0; i < 24; i++) L.dust.push({ x: L.x + rand(-20, 20), y: L.y - rand(0, 40), vx: rand(-30, 30), vy: rand(-60, -10), r: rand(1.2, 2.6), t: 0, life: rand(0.5, 1.1), color: '236,235,242' }); updateStatus(); }
    const placeChanged = JSON.stringify(st.place || null) !== JSON.stringify(place);
    place = st.place || null;
    if (placeChanged) sendNet({ type: 'place', place });
    const q = !!st.quiet;
    if (q !== quiet) {
      quiet = q;
      sendNet({ type: 'available', value: !quiet });
      if (quiet && L.present) leaveForQuiet();
      if (!quiet && net.mode === 'solo' && !L.present) arriveHere(Math.random() < 0.5 ? 'left' : 'right', false);
      updateStatus();
    }
  }
  function leaveForQuiet() { L.queue = []; if (!L.action || L.action.ground) L.action = null; }
  function planQuietExit(seg) {
    if (L.plat !== 'floor') {
      const corners = cornerOptions(seg);
      if (corners.length) {
        const c = corners.reduce((a, b) => (Math.abs(a.x - L.x) < Math.abs(b.x - L.x) ? a : b));
        L.queue.push(slitherTo(anchor(L.plat, c.x)), climbDown(L.plat, c.side));
      } else {
        const right = seg.x2 - L.x < L.x - seg.x1;
        L.queue.push(slitherTo(anchor(L.plat, right ? seg.x2 - 3 : seg.x1 + 3)), slideOff(right ? 1 : -1));
      }
      return;
    }
    const right = L.x > world.w / 2;
    L.queue.push(wait(2, 'gaze', { busy: true }), slitherTo(() => (right ? world.w - 18 : 18)), faceTo(right ? 1 : -1));
    if (net.mode === 'world') L.queue.push(askToLeave(right ? 'right' : 'left', true));
    else L.queue.push(slitherTo(() => (right ? world.w + BODY_LEN + 60 : -BODY_LEN - 60), { offscreen: true }), departed());
  }

  // ---------------------------------------------------------------- loop
  let lastBody = null, lastNeck = null, lastHead = null;
  function step(dt) {
    T += dt;
    for (const d of L.dust) { d.t += dt; d.x += d.vx * dt; d.y += d.vy * dt; d.vx *= 0.9; d.vy *= 0.9; }
    L.dust = L.dust.filter((d) => d.t < d.life);
    for (const p of L.sparks) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 600 * dt; } L.sparks = L.sparks.filter((p) => p.t < p.life);
    updateFurniture(dt);
    if (houseView && T - houseView.lastHover > 180) houseView = null;
    const fh = !decorate && furnAt(cursor);
    const arrangeHover = curHover = (decorate && (!!fdrag || !!fresize || !!furnAt(cursor) || !!handleAt(cursor) || inRect(cursor, bannerRect())))
      || (houseView && overHouseView(cursor)) || (fh && fh.kind === 'house');
    if (isBeast()) { brain.step(dt); setClickable(brain.over(cursor) || !!press || !!arrangeHover || (visit && L.present && overLocinBody(cursor)) || visitors.some((v) => v.brain.over(cursor)));
      if (!visit && !quiet && T > nextVisit && !brain.isHidden() && !(net.mode === 'world' && net.connected)) startVisit();
      for (const v of visitors) v.brain.step(dt);
      if (!visit) { L.present = false; L.emote = null; return; }
      if (!L.present && T - visit.since > 3) { visit = null; nextVisit = T + rand(1200, 2700); return; }   // he's gone again
      locinPass = true; try { stepLocin(dt); } finally { locinPass = false; } return; }
    if (CREATURES && !brain) { L.present = false; L.emote = null; setClickable(!!arrangeHover); return; }   // no creature yet: an empty desktop (just your furniture)
    stepLocin(dt);
  }
  function overLocinBody(p) { const b = L.box; return !!b && p.x >= b.x1 && p.x <= b.x2 && p.y >= b.y1 && p.y <= b.y2; }
  function startVisit() {
    visit = { since: T }; locinPass = true;
    try { arriveHere(Math.random() < .5 ? 'left' : 'right', false); L.stayFor = rand(150, 300);
      // he drops in from the top of the screen, near your creature
      const bx = brain.P ? brain.P.x : world.w / 2; L.queue = []; const clear = (x) => !segs.some((q) => q.id !== 'floor' && x >= q.x1 - 30 && x <= q.x2 + 30); let best = null; for (let i = 0; i < 40; i++) { const x = clamp(bx + (i % 2 ? 1 : -1) * (120 + i * 18), 40, world.w - 40); if (clear(x)) { best = x; break; } } L.x = best != null ? best : clamp(bx + (bx < world.w / 2 ? 1 : -1) * rand(160, 260), 40, world.w - 40); L.y = -10; L.vy = 0; hair = null; tongueC = null; L.trail = null; L.rope = null; lastBody = null;
      resetTrail(); L.trail.forEach((p) => { p.x = L.x; p.y = L.y; }); startFall(0);
      L.queue.push(wait(2, 'celebrate', { busy: true, emote: 'spark', emoteDur: 2 }));
      if (brain.locinArrived) brain.locinArrived(L.x);
    } finally { locinPass = false; }
  }
  function stepLocin(dt) {
    if (!L.present) { L.emote = null; if (!visit) setClickable(curHover); return; }
    if (net.mode === 'world' && !net.connected && Date.now() - net.lostAt > ((net.cfg && net.cfg.offlineLimit) || 18000)) { vanish(); return; }
    if (!L.trail) resetTrail();
    if (!L.action) nextAction();
    // once all of him is out of the doorway, nothing needs hiding any more
    if (L.hide && !L.inside && lastBody && (!L.action || L.action.name !== 'slither' || !L.action.door)) {
      const f = furn.find((q) => q.id === L.hide.fid), p = f && furnPos(f);
      if (!p || lastBody.every((q) => (q.x - p.x) * L.hide.dir < -2)) L.hide = null;
    }

    if (L.action.ground && L.action.name !== 'stepoff') {
      const s = supportSeg();
      if (!s) startFall(0);
      else if (L.y !== s.y) { const dy = s.y - L.y; L.y = s.y; if (Math.abs(dy) < 30) shiftBody(0, dy); }
    }
    const a = L.action;
    const done = a.update(dt);
    a.t += dt;
    if (done && L.action === a) L.action = null;

    // his S-curves, inchworm slack and U-turn loops
    if (!L.slackDriven) L.slack *= Math.exp(-dt / 0.45);
    L.slackDriven = false;
    if (!L.action || L.action.name !== 'inch') L.inching = false;
    L.turnD += (L.turnDT - L.turnD) * (1 - Math.exp(-dt / 0.35));
    if (L.coiling) { L.d = 0; if (!L.action || !L.action.sleeping) L.coiling = false; }
    else if (L.plat) L.d = L.waveAmp * WAVE * Math.sin(L.odo * (Math.PI * 2) / WAVELEN) + L.turnD;
    else if (L.wall || L.attach) L.d += (0 - L.d) * (1 - Math.exp(-dt / 0.3));

    if (!L.rope) pushTrail();
    else ropeStep(dt);

    reactToCursor(dt);
    if (L.y > world.h + 80 || L.y < -400 || L.x < -400 || L.x > world.w + 400) {
      L.x = clamp(L.x, 30, world.w - 30); L.y = world.floorY; L.plat = 'floor'; L.queue = []; L.action = null; resetTrail();
    }
    for (const h of L.hearts) { h.t += dt; h.y -= 28 * dt; h.x += h.vx * dt; }
    L.hearts = L.hearts.filter((h) => h.t < 1.6);
    for (const z of L.zs) { z.t += dt; z.y -= 14 * dt; z.x += Math.sin(z.t * 3) * 6 * dt; }
    L.zs = L.zs.filter((z) => z.t < 2.6);
    if (L.emote && T - L.emote.t0 > L.emote.dur) L.emote = null;
    setClickable(overLocin(cursor) || !!press || curHover);
  }

  // The free-swinging body: a chain hanging from his neck.
  function ropeStep(dt) {
    const rope = L.rope, n = rope.length, spacing = BODY_LEN / (n - 1);
    const h = Math.min(dt, 1 / 30);
    rope[0].x = L.x; rope[0].y = L.y; rope[0].px = L.x; rope[0].py = L.y;
    for (let i = 1; i < n; i++) {
      const p = rope[i];
      const vx = (p.x - p.px) * 0.985, vy = (p.y - p.py) * 0.985;
      p.px = p.x; p.py = p.y;
      p.x += vx; p.y += vy + GRAVITY * 0.6 * h * h;
    }
    for (let it = 0; it < 8; it++) {
      for (let i = 1; i < n; i++) {
        const a = rope[i - 1], b = rope[i];
        const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 0.001, diff = (d - spacing) / d;
        if (i === 1) { b.x -= dx * diff; b.y -= dy * diff; }
        else { a.x += dx * diff * 0.5; a.y += dy * diff * 0.5; b.x -= dx * diff * 0.5; b.y -= dy * diff * 0.5; }
      }
      rope[0].x = L.x; rope[0].y = L.y;
      for (let i = 1; i < n; i++) {
        const p = rope[i];
        for (const s of segs) if (p.x >= s.x1 && p.x <= s.x2 && p.py <= s.y + 0.5 && p.y > s.y) { p.y = s.y; p.py = p.y; }
      }
    }
  }

  function wallInfo(wall) {
    const w = winById(wall.id);
    if (!w) return null;
    return { rect: { id: w.id, x: w.x, y: w.y, w: w.w, h: w.h }, ex: wall.side < 0 ? w.x - EDGE : w.x + w.w + EDGE, side: wall.side, y0: w.y + (wall.y0rel || 0) };
  }

  let lastRect = null;
  let lastFurnRects = [];
  function drawFurniture() {
    for (const r of lastFurnRects) ctx.clearRect(r.x, r.y, r.w, r.h);
    lastFurnRects = [];
    const night = torchLit();
    for (const f of furn) {
      const p = furnPos(f), d = FURNITURE[f.kind];
      if (!p) continue;
      const glow = (f.kind === 'lamp' || d.lamp) && night ? 200 : f.kind === 'house' ? 45 : 0;
      const sc = f.scale || 1, cx = p.x + (d.cx || 0) * sc * (f.flip === -1 ? -1 : 1), r = { x: cx - d.w * sc / 2 - 30 - glow, y: p.y - d.h * sc - 60 - glow, w: d.w * sc + 60 + glow * 2, h: d.h * sc + 80 + glow * 2 };
      ctx.clearRect(r.x, r.y, r.w, r.h);
      lastFurnRects.push(r);
    }
    // the rug lies flat, so it goes down first
    const order = furn.slice().sort((a, b) => (a.kind === 'rug' ? -1 : 0) - (b.kind === 'rug' ? -1 : 0));
    for (const f of order) {
      const p = furnPos(f);
      if (!p) continue;
      const lit = f.kind === 'lamp' || FURNITURE[f.kind].lamp ? night : f.kind === 'house' ? night || L.inside === f.id : false;
      const sc = f.scale || 1, fl = f.flip === -1 ? -1 : 1;
      const jig = f.shake && f.kind === 'house' ? Math.sin(T * 33) * 1.3 : 0;
      if (sc !== 1 || fl !== 1 || jig) { ctx.save(); ctx.translate(p.x + jig, p.y); ctx.scale(fl * sc, sc); FURNITURE[f.kind].draw(ctx, 0, 0, T, lit, f); ctx.restore(); }
      else FURNITURE[f.kind].draw(ctx, p.x, p.y, T, lit, f);
      if (decorate) {
        const d = FURNITURE[f.kind], h = Math.max(d.h, 24) * sc, w = d.w * sc, cx = p.x + (d.cx || 0) * sc * fl, hov = fdrag ? fdrag.f === f : furnAt(cursor) === f;
        ctx.save(); ctx.setLineDash([4, 4]); ctx.lineWidth = hov ? 2 : 1.3;
        ctx.strokeStyle = hov ? 'rgba(127,227,212,0.95)' : 'rgba(255,255,255,0.6)';
        ctx.beginPath(); ctx.roundRect(cx - w / 2 - 6, p.y - h - 8, w + 12, h + 16, 8); ctx.stroke(); ctx.restore();
        if (fsel === f.id) { const H = handlesOf(f), hot = handleAt(cursor); if (H) { for (const k of ['flip', 'del', 'size']) drawHandle(H[k].x, H[k].y, k, hot && hot.k === k); } }
      }
    }
    if (snack) { const r = snackRect(); ctx.clearRect(r.x, r.y, r.w, r.h); lastFurnRects.push(r); drawSnack(); }
    if (decorate) {
      const b = bannerRect(), dn = doneRect();
      lastFurnRects.push({ x: b.x - 4, y: b.y - 4, w: b.w + 8, h: b.h + 8 });
      ctx.clearRect(b.x - 4, b.y - 4, b.w + 8, b.h + 8);
      ctx.save();
      ctx.fillStyle = 'rgba(20,19,28,0.92)'; ctx.beginPath(); ctx.roundRect(b.x, b.y, b.w, b.h, 12); ctx.fill();
      ctx.strokeStyle = 'rgba(127,227,212,0.5)'; ctx.lineWidth = 1; ctx.stroke();
      ctx.fillStyle = '#ecebf2'; ctx.font = '600 13px -apple-system, BlinkMacSystemFont, "Helvetica Neue", sans-serif'; ctx.textBaseline = 'middle';
      ctx.fillText(fsel ? 'Drag to move \u00b7 corner to resize \u00b7 \u21c4 turn around \u00b7 \u2715 put away' : 'Arranging \u00b7 click a piece to move, resize, turn or put it away', b.x + 16, b.y + b.h / 2);
      { const ad = addRect(); ctx.strokeStyle = 'rgba(127,227,212,0.7)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.roundRect(ad.x, ad.y, ad.w, ad.h, 8); ctx.stroke(); ctx.fillStyle = inRect(cursor, ad) ? '#9cefe2' : 'rgb(127,227,212)'; ctx.textAlign = 'center'; ctx.fillText('+ Add', ad.x + ad.w / 2, ad.y + ad.h / 2 + 0.5); ctx.textAlign = 'left'; }
      ctx.fillStyle = inRect(cursor, dn) ? '#9cefe2' : 'rgb(127,227,212)'; ctx.beginPath(); ctx.roundRect(dn.x, dn.y, dn.w, dn.h, 8); ctx.fill();
      ctx.fillStyle = '#10221f'; ctx.textAlign = 'center'; ctx.fillText('Done', dn.x + dn.w / 2, dn.y + dn.h / 2 + 0.5);
      ctx.restore();
    }
  }
  let lastBlendAction = null, lastBlendName = 'stand';
  function render(dt = 1 / 60) {
    if (lastBubble) { ctx.clearRect(lastBubble.x, lastBubble.y, lastBubble.w, lastBubble.h); lastBubble = null; }
    renderScene(dt);
    drawSpeech();
  }
  function renderScene(dt) {
    if (CREATURES && !brain) { if (lastRect) ctx.clearRect(lastRect.x, lastRect.y, lastRect.w, lastRect.h); drawFurniture(); for (const d of L.dust) drawDust(ctx, d); drawHouseView(); return; }
    if (isBeast()) {
      const b = brain.box(), rect = b ? { x: b.x1 - 160, y: b.y1 - 160, w: b.x2 - b.x1 + 320, h: b.y2 - b.y1 + 320 } : { x: 0, y: 0, w: 0, h: 0 };
      if (lastRect) ctx.clearRect(lastRect.x, lastRect.y, lastRect.w, lastRect.h);
      ctx.clearRect(rect.x, rect.y, rect.w, rect.h); lastRect = rect;
      if (visitors.length) { ctx.clearRect(0, 0, world.w, world.h); lastRect = { x: 0, y: 0, w: world.w, h: world.h }; }
      if (visit) { const r2 = L.box ? { x: L.box.x1 - 150, y: L.box.y1 - 150, w: L.box.x2 - L.box.x1 + 300, h: L.box.y2 - L.box.y1 + 300 } : { x: L.x - 300, y: L.y - 300, w: 600, h: 500 }; if (lastRectL) ctx.clearRect(lastRectL.x, lastRectL.y, lastRectL.w, lastRectL.h); ctx.clearRect(r2.x, r2.y, r2.w, r2.h); lastRectL = r2; } else if (lastRectL) { ctx.clearRect(lastRectL.x, lastRectL.y, lastRectL.w, lastRectL.h); lastRectL = null; }
      drawFurniture(); for (const d of L.dust) drawDust(ctx, d); if (visit) { locinPass = true; try { renderLocin(dt); } finally { locinPass = false; } } for (const v of visitors) v.brain.render(ctx, dt); brain.render(ctx, dt); drawHouseView(); return;
    }
    const rect = L.box ? { x: L.box.x1 - 150, y: L.box.y1 - 150, w: L.box.x2 - L.box.x1 + 300, h: L.box.y2 - L.box.y1 + 300 }
      : { x: L.x - 300, y: L.y - 300, w: 600, h: 500 };
    if (lastRect) ctx.clearRect(lastRect.x, lastRect.y, lastRect.w, lastRect.h);
    ctx.clearRect(rect.x, rect.y, rect.w, rect.h);
    lastRect = rect;
    drawFurniture();
    renderLocin(dt); drawHouseView();
  }
  let lastRectL = null;
  function renderLocin(dt) {
    if (L.inside) {                         // tucked up inside his house
      for (const z of L.zs) drawZ(ctx, z.x, z.y, 0.8 + z.t * 0.3, Math.min(1, 2.6 - z.t));
      L.box = null; return;
    }
    if (!L.present) { for (const d of L.dust) drawDust(ctx, d); L.box = null; return; }

    const lit = torchLit();
    const raw = L.action ? L.action.pose() : P.stand();
    const name = L.action ? L.action.name : 'stand';
    if (L.notice && raw.eyes !== 'closed' && raw.eyes !== 'happy' && raw.lookX === undefined && lastHead) {
      raw.lookX = clamp(((cursor.x - lastHead[0]) * L.face) / 110, -1, 1);
      raw.lookY = clamp((cursor.y - lastHead[1]) / 110, -1, 1);
    }
    const surf = surfaceOf(L.plat || L.attach);
    if (lit && furn.some((f) => f.kind === 'lamp' && f.base === surf && furnPos(f) && Math.abs(furnPos(f).x - L.x) < 130)) raw.noTorch = true;   // the lamp lights the way
    if (lit && !raw.noTorch && !raw.coil) raw.curl = Math.max(raw.curl || 0, 0.9);

    // ease every number toward the new pose
    if (L.action && L.action !== lastBlendAction) { L.prevName = lastBlendName; lastBlendAction = L.action; lastBlendName = name; }
    const settling = L.action && L.action.t < 1.2;
    const tau = settling ? Math.max(tauFor(name), tauFor(L.prevName) * 0.8) : tauFor(name);
    const k = 1 - Math.exp(-dt / tau);
    if (!L.disp) L.disp = Object.assign({}, DEFAULT_POSE);
    const pose = Object.assign({}, raw);
    for (const key of NUMERIC) {
      const target = raw[key] ?? DEFAULT_POSE[key];
      L.disp[key] += (target - L.disp[key]) * k;
      pose[key] = L.disp[key];
    }
    pose.hood = L.hood;
    const look = wearing;
    if (look && look.head) pose.hood = false;   // a hat replaces the hood

    // ears perk for the moment, or for anything that just happened nearby
    L.perkBoost = Math.max(0, L.perkBoost - dt / 2.6);
    const perkTarget = Math.max(raw.perk ?? PERK[name] ?? 0, L.perkBoost);
    L.perk += (perkTarget - L.perk) * (1 - Math.exp(-dt / (perkTarget > L.perk ? 0.12 : 1.1)));

    // turning: his head swings round
    const turnRate = dt / 0.55;
    if (L.faceDisp < L.face) L.faceDisp = Math.min(L.face, L.faceDisp + turnRate);
    else if (L.faceDisp > L.face) L.faceDisp = Math.max(L.face, L.faceDisp - turnRate);
    const fs = Math.abs(L.faceDisp) < 0.001 ? 0.001 * L.face : L.faceDisp;
    const s = Math.sign(fs);

    // body
    let body;
    if (L.rope) body = L.rope.map((p, i) => ({ x: p.x, y: p.y, r: bodyR(i / (L.rope.length - 1)), z: 0, clip: null }));
    else {
      const coilPts = pose.coil > 0.01 ? coilShape([L.x, L.y], L.skate ? L.skate.cf : L.face) : null;
      body = finishBody(sampleTrail(L.trail, L.slack), { coil: pose.coil, coilPts, curl: pose.curl, wag: pose.wag, t: T, face: s, wallInfo });
    }
    if (L.bodyBlend > 0 && L.bodyFrom) {
      L.bodyBlend = Math.max(0, L.bodyBlend - dt / 0.7);
      const b = L.bodyBlend * L.bodyBlend;
      body.forEach((p, i) => { const f = L.bodyFrom[i]; if (f) { p.x += (f.x - p.x) * b; p.y += (f.y - p.y) * b; } });
    }
    // neck rises from the base (or from the top of his coil)
    const NA = L.rope ? [L.x, L.y] : [body[0].x, body[0].y];
    const nk = neckShape(NA, fs, pose.rise, pose.fwd, pose.hang, pose.tilt);
    const tailAng = 0;   // the torch is always held upright

    // ears + tongue physics
    const v = clamp(fs, -1, 1);
    const ground = L.plat ? L.y : null;
    L.licking = !!raw.lick;
    updateFloppy(dt, nk.head, nk.headAng, v, pose.hood, L.perk, pose.tongue, ground);
    const ears = HAIR_LOCKS.map((l, j) => ({ pts: hair[j].map((p) => [p.x, p.y]), w: l.w, layer: earLayer(l.side, fs) }));
    const tongue = pose.tongue > 0.05 ? tongueC.map((p) => [p.x, p.y]) : null;

    lastBody = body; lastNeck = nk.neck; lastHead = nk.head;
    if (isPet()) { renderPet(dt, raw, pose); return; }
    // wet little gleams where he licked
    if (L.licking && tongue && Math.floor(T / 0.5) !== Math.floor((T - dt) / 0.5)) { const tp = tongue[tongue.length - 1]; L.licks.push({ x: tp[0], y: tp[1], t: 0 }); }
    for (const l of L.licks) l.t += dt;
    L.licks = L.licks.filter((l) => l.t < 3);

    // bounding box (for clicking and clearing)
    let x1 = Infinity, y1 = Infinity, x2 = -Infinity, y2 = -Infinity;
    const grow = (x, y, r = 0) => { x1 = Math.min(x1, x - r); y1 = Math.min(y1, y - r); x2 = Math.max(x2, x + r); y2 = Math.max(y2, y + r); };
    for (const p of body) grow(p.x, p.y, p.r + 2);
    for (const p of nk.neck) grow(p.x, p.y, p.r + 12);
    grow(nk.head[0], nk.head[1], 30);
    for (const e of ears) for (const p of e.pts) grow(p[0], p[1], 9);
    L.box = { x1, y1, x2, y2 };
    const rr = { x: x1 - (lit ? 140 : 40), y: y1 - (lit ? 140 : 40), w: x2 - x1 + (lit ? 280 : 80), h: y2 - y1 + (lit ? 280 : 80) };
    const ux1 = Math.min(lastRect.x, rr.x), uy1 = Math.min(lastRect.y, rr.y);
    lastRect = { x: ux1, y: uy1, w: Math.max(lastRect.x + lastRect.w, rr.x + rr.w) - ux1, h: Math.max(lastRect.y + lastRect.h, rr.y + rr.h) - uy1 };

    // soft shadow under the part of him on the ground
    if (L.plat) {
      let gx1 = Infinity, gx2 = -Infinity;
      for (const p of body) if (Math.abs(p.y - L.y) < 14) { gx1 = Math.min(gx1, p.x); gx2 = Math.max(gx2, p.x); }
      gx1 = Math.min(gx1, L.x - 6); gx2 = Math.max(gx2, L.x + 6);
      if (gx2 > gx1) drawShadow(ctx, (gx1 + gx2) / 2, L.y, (gx2 - gx1) / 2 + 10, 0);
    }
    for (const d of L.dust) drawDust(ctx, d);
    for (const l of L.licks) drawLick(ctx, l.x, l.y, Math.min(1, (3 - l.t) / 1.5));

    const m = { face: fs, head: nk.head, headAng: nk.headAng, neck: nk.neck, body, pose, ears, tongue, tailAng, outfit: look };
    // the torch's glow is light, so it's never hidden by the doorway
    if (lit && !raw.noTorch) {
      const f = drawLocin(scratch, m, T, true);
      if (f) drawGlow(ctx, f[0], f[1], T);
    }
    let hid = false;
    if (L.hide) {
      const hf = furn.find((q) => q.id === L.hide.fid), hp = hf && furnPos(hf);
      if (hp) {
        const x0 = L.hide.dir > 0 ? hp.x : hp.x - 600;
        ctx.save(); ctx.beginPath(); ctx.rect(-1e4, -1e4, 2e4, 2e4); ctx.rect(x0, hp.y - 120, 600, 145); ctx.clip('evenodd'); hid = true;
      }
    }
    if (L.skate) { // up on his skate: the coil sits on the boot, and tricks lift, spin and tip the whole lot
      const S = L.skate, cx = L.x - (Math.sign(S.cf) || 1) * 36, lift = S.lift || 0, H = 26 * Math.min(1, (L.disp.coil || 0) * 1.3);
      ctx.save(); ctx.translate(cx, L.y - lift); ctx.rotate(S.rot || 0); ctx.scale(S.sx == null ? 1 : (Math.abs(S.sx) < 0.08 ? 0.08 * Math.sign(S.sx || 1) : S.sx), 1); ctx.translate(-cx, -L.y);
      drawBigSkate(ctx, cx, L.y, S.cf, look && look.tailColor, T, S.roll);
      ctx.translate(0, -H); drawLocin(ctx, m, T, false); ctx.restore();
    } else drawLocin(ctx, m, T, lit && !raw.noTorch);
    for (const p of L.sparks) { const a = 1 - p.t / p.life; ctx.strokeStyle = `rgba(255,${180 + Math.round(70 * a)},80,${a})`; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * 0.03, p.y - p.vy * 0.03); ctx.stroke(); }
    if (hid) ctx.restore();

    for (const h of L.hearts) if (h.t > 0) drawHeart(ctx, h.x, h.y, 1.1, Math.min(1, 1.6 - h.t));
    for (const z of L.zs) drawZ(ctx, z.x, z.y, 0.8 + z.t * 0.3, Math.min(1, 2.6 - z.t));
    if (L.emote) {
      if (L.emote.kind === 'sniff') drawEmote(ctx, nk.head[0] + 16 * s, nk.head[1] + 4, 'sniff', T - L.emote.t0);
      else drawEmote(ctx, nk.head[0] + 14 * s, nk.head[1] - 24, L.emote.kind, T - L.emote.t0);
    }
    // the trinket he's bringing you, held in his mouth
    if (L.carrying && !hid && pose.tongue < 0.3) {
      const mp = rotV(mouthPoint(v), nk.headAng);
      drawTrinket(ctx, L.carrying.kind, nk.head[0] + mp[0] + 2 * s, nk.head[1] + mp[1] + 3, 0.75, T);
    }
    
  }
  const scratch = document.createElement('canvas').getContext('2d');

  // A hatched creature, drawn by the creature engine but driven by the same
  // brain: it walks where Locin would slither, hops up window frames where he'd
  // spiral, and curls up with its eyes shut where he'd coil.
  let petWalk = 0, petLast = null;
  function renderPet(dt, raw, pose) {
    const c = petNow(); if (!c) return;
    const moved = petLast ? Math.hypot(L.x - petLast[0], L.y - petLast[1]) : 0;
    petLast = [L.x, L.y];
    const moving = moved > 0.12 && moved < 40;
    if (moving) petWalk += moved * 0.17;
    const asleep = !!(L.action && L.action.sleeping) || raw.eyes === 'closed' || pose.coil > 0.5;
    c.closed = asleep || raw.eyes === 'happy';
    const wall = L.wall && winById(L.wall.id);
    let gx = L.x - L.face * 12, gy = L.y, rot = 0, flip = L.face > 0 ? -1 : 1;
    const F0 = PPC.fitOf(c, T), kk = PET_K * F0.k;
    if (L.rope) { gx = L.x; gy = L.y + (266 - c.hy) * kk + 6; rot = clamp(-(L.vx || 0) * 0.0012, -0.5, 0.5) + Math.sin(T * 5) * 0.08; }
    else if (wall) { const sd = L.wall.side; gx = sd < 0 ? wall.x - 10 : wall.x + wall.w + 10; gy = L.y + 30; rot = sd * 0.12; flip = sd < 0 ? -1 : 1; }
    const hop = moving && !L.rope ? -Math.abs(Math.sin(petWalk)) * (wall ? 3 : 4.5) : 0;
    const squash = asleep && !L.rope ? 0.9 : 1;
    const hw = (F0.right - F0.left) / 2 * kk + 8, top = (266 - F0.top) * kk;
    // the box, for clicking and clearing
    L.box = { x1: gx - hw, y1: gy - top - 14, x2: gx + hw, y2: gy + 8 };
    const pad = 60, rr = { x: L.box.x1 - pad, y: L.box.y1 - pad, w: L.box.x2 - L.box.x1 + pad * 2, h: L.box.y2 - L.box.y1 + pad * 2 };
    const ux1 = Math.min(lastRect.x, rr.x), uy1 = Math.min(lastRect.y, rr.y);
    lastRect = { x: ux1, y: uy1, w: Math.max(lastRect.x + lastRect.w, rr.x + rr.w) - ux1, h: Math.max(lastRect.y + lastRect.h, rr.y + rr.h) - uy1 };
    if (L.plat && !L.rope) drawShadow(ctx, gx, gy, hw * 0.75, 0);
    for (const d of L.dust) drawDust(ctx, d);
    let hid = false;
    if (L.hide) {
      const hf = furn.find((q) => q.id === L.hide.fid), hp = hf && furnPos(hf);
      if (hp) { const x0 = L.hide.dir > 0 ? hp.x : hp.x - 600; ctx.save(); ctx.beginPath(); ctx.rect(-1e4, -1e4, 2e4, 2e4); ctx.rect(x0, hp.y - 140, 600, 165); ctx.clip('evenodd'); hid = true; }
    }
    ctx.save(); ctx.translate(gx, gy + hop); ctx.rotate(rot); ctx.scale(flip * PET_K, PET_K * squash); ctx.translate(-150, -266);
    const bt = T % 4.7; PPC.drawCreature(ctx, c, T + petWalk * 0.5, bt < 0.8 ? bt : -1);
    ctx.restore();
    if (hid) ctx.restore();
    c.closed = false;
    const head = [gx + flip * PET_K * (150 - F0.mid) * F0.k, gy + hop + PET_K * squash * (c.hy - 266) * F0.k];
    lastHead = head; const hr = 46 * c.hh * kk;
    lastBody = [{ x: gx, y: gy - top / 2, r: hw }]; lastNeck = [];
    const s = flip < 0 ? 1 : -1;
    for (const h of L.hearts) if (h.t > 0) drawHeart(ctx, h.x, h.y, 1.1, Math.min(1, 1.6 - h.t));
    for (const z of L.zs) drawZ(ctx, z.x, z.y, 0.8 + z.t * 0.3, Math.min(1, 2.6 - z.t));
    if (L.emote) {
      if (L.emote.kind === 'sniff') drawEmote(ctx, head[0] + (hr + 6) * s, head[1] + 4, 'sniff', T - L.emote.t0);
      else drawEmote(ctx, head[0] + 14 * s, head[1] - hr - 12, L.emote.kind, T - L.emote.t0);
    }
    if (L.carrying && !hid) drawTrinket(ctx, L.carrying.kind, head[0], head[1] + hr * 0.75, 0.75, T);
  }

  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const pace = window.LOCIN_PACE || 1;   // the website runs him a little faster
    step(dt * pace);
    render(dt * pace);
    requestAnimationFrame(frame);
  }

  // ---------------------------------------------------------------- start
  resize();
  segs = computeSegments();
  resetTrail(-1);
  L.queue.push(slitherTo(() => 170 + Math.random() * 200, { offscreen: true }), wait(4, 'scout', { turnEvery: 2.5 }), wait(4, 'gaze'));

  if (bridge) {
    bridge.on('windows', onWindows);
    bridge.on('geometry', onGeometry);
    bridge.on('cursor', (p) => { if (!press) cursor = { x: p.x / S, y: p.y / S }; });
    bridge.on('settings', onSettings);
    bridge.on('summon', summon);
    bridge.on('config', onConfig);
    bridge.on('furniture', setFurniture);
    bridge.on('furniture-add', addPiece);
    bridge.on('furniture-remove', removePiece);
    bridge.on('furniture-props', setPieceProps);
    bridge.on('decorate', setDecorate);
    bridge.on('trinkets', setTrinkets);
    bridge.on('move-in', moveIn);
    setTimeout(() => { if (!net.cfg) onConfig({}); }, 4000);
  } else if (window.LOCIN_TEST_CONFIG) onConfig(window.LOCIN_TEST_CONFIG);
  requestAnimationFrame(frame);

  // For testing.
  window.__locin = {
    skate: () => { L.queue = []; L.action = null; L.lastSkate = T; L.queue.push(skateA()); return true; },
    play: (kind) => { const f = furn.find((q) => q.kind === kind); if (!f) return false; L.queue = []; L.action = null; locinPlay(f, furnPos(f), 'floor'); return true; },
    L, world, P, wait, startFall, emote, flickHair, hoodA, sleepA, climbUp, climbDown, bridgeTo, anchor,
    slither: (fn, o) => slitherTo(fn, o), walk: (fn) => slitherTo(fn), resetTrail,
    setFurniture, setTrinkets, trinkets: () => trinkets, openHouse: (id) => openHouse(furn.find((f) => f.id === id)), closeHouse: () => { houseView = null; }, houseView: () => houseView, houseViewRect, shelfPoint: (i) => { const r = houseViewRect(), sl = shelfSlot(i); return r && sl && { x: r.x + sl.x * r.k, y: r.y + sl.y * r.k }; }, carry: (k) => { L.carrying = { kind: k, place: null, at: Date.now(), firstTime: false }; },
    wear: () => wearing, mine: () => outfitMine, speech: () => speech, note: () => note, snack: () => snack, say, planChange, dressFurn,
    visitNow: () => { nextVisit = 0; }, visit: () => visit, visitors: () => visitors, moveIn, setFurniture, addPiece, removePiece, setDecorate, furniture: () => furn, sniffA, lickA, enterHouse, insideHouse, exitHouse, hopOn, hopOff, planFurniture, planOnFurniture,
    setWindows: onWindows, setGeometry: onGeometry, setTorch: (m) => { torchMode = m; },
    setCursor: (p) => { cursor = p; }, segs: () => segs, step, render, setTime: (t) => { T = t; },
    net, arriveHere, vanish, onSettings, isPet: () => isPet(), setCreature, houseStyle: () => houseStyle, scale: () => S, investigate: (id) => planInvestigate(id), pet: () => pet(), head: () => lastHead,
  };
})();
