// The inked look: furniture and room items are finished like a hand-inked, cel-painted anime still.
//  • colours settle into flat cel tones instead of airbrushed gradients
//  • an ink contour round every shape, heavier on the shadow side, like a brush line
//  • ink along the edges inside each piece too (wherever one tone meets another)
//  • hand-ruled hatching laid into the shadows, cross-hatched where they're deepest
// The slow parts (finding the edges and shadows) are worked out now and then and kept; only the cel pass and the
// laying-down happen every frame. Loaded after realism.js and before the pieces are drawn.
(function () {
  if (typeof RS === 'undefined' || !RS.overlay) return;
  const AK = window.AK = { on: true, levels: 7, ink: 'rgb(14,8,20)' };
  // the SVG filters canvas can borrow
  const svgNS = 'http://www.w3.org/2000/svg';
  function addFilters() {
    if (document.getElementById('akFilters') || !document.body) return;
    const tv = Array.from({ length: AK.levels }, (_, i) => (i / (AK.levels - 1)).toFixed(3)).join(' ');
    const s = document.createElementNS(svgNS, 'svg'); s.id = 'akFilters'; s.setAttribute('width', 0); s.setAttribute('height', 0); s.style.position = 'absolute';
    s.innerHTML = `
      <filter id="akCel" color-interpolation-filters="sRGB"><feComponentTransfer>
        <feFuncR type="discrete" tableValues="${tv}"/><feFuncG type="discrete" tableValues="${tv}"/><feFuncB type="discrete" tableValues="${tv}"/></feComponentTransfer></filter>
      <filter id="akShade1" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -2.6 -5.1 -1 1.32 0"/></filter>
      <filter id="akShade2" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -3.6 -7 -1.4 1.12 0"/></filter>
      <filter id="akSolid" color-interpolation-filters="sRGB"><feComponentTransfer><feFuncA type="linear" slope="5" intercept="-3.2"/></feComponentTransfer></filter>
      <filter id="akEdge" color-interpolation-filters="sRGB">
        <feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  .3 .59 .11 0 0" result="lum"/>
        <feConvolveMatrix in="lum" order="3" kernelMatrix="-1 -1 -1 -1 8 -1 -1 -1 -1" preserveAlpha="false" result="e1"/>
        <feConvolveMatrix in="lum" order="3" kernelMatrix="1 1 1 1 -8 1 1 1 1" preserveAlpha="false" result="e2"/>
        <feMerge result="e"><feMergeNode in="e1"/><feMergeNode in="e2"/></feMerge>
        <feComponentTransfer in="e"><feFuncA type="linear" slope="5" intercept="-.32"/></feComponentTransfer>
        <feComposite operator="in" in2="SourceAlpha"/>
      </filter>`;
    document.body.appendChild(s);
  }
  if (document.body) addFilters(); else document.addEventListener('DOMContentLoaded', addFilters);
  const mk = (o, k, w, h) => { const c = o[k] = o[k] || document.createElement('canvas'); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } const g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.filter = 'none'; g.clearRect(0, 0, w, h); return g; };
  // hatching: fine ruled lines at a slant, a little uneven like a hand-held pen
  const hatchCache = {};
  function hatch(g, ks, ang) {
    const k = ks.toFixed(1) + ':' + ang; if (hatchCache[k]) return hatchCache[k];
    const n = Math.max(8, Math.round(5 * ks)), c = document.createElement('canvas'); c.width = c.height = n * 8; const x = c.getContext('2d');
    x.strokeStyle = AK.ink; x.lineCap = 'round';
    for (let i = -8; i < 16; i++) { x.lineWidth = Math.max(.6, .42 * ks) * (.8 + ((i * 37) % 7) / 14); x.globalAlpha = .75 + ((i * 13) % 5) / 20; x.beginPath();
      if (ang > 0) { x.moveTo(i * n, 0); x.lineTo(i * n + n * 8, n * 8); } else { x.moveTo(i * n + n * 8, 0); x.lineTo(i * n, n * 8); } x.stroke(); }
    return (hatchCache[k] = g.createPattern(c, 'repeat'));
  }

  const _ov = RS.overlay;
  RS.overlay = function (cv, ks, into) {
    const o = _ov(cv, ks, into); if (!AK.on) return o;
    addFilters(); const w = cv.width, h = cv.height;
    // the outer contour: the silhouette, pushed out a little all round and more to the lower right (the shadow side)
    { const g = mk(o, 'sil', w, h), r = Math.max(.5, .3 * ks), tint = mk(o, 'tint', w, h);
      tint.filter = 'url(#akSolid)'; tint.drawImage(cv, 0, 0); tint.filter = 'none'; tint.globalCompositeOperation = 'source-in'; tint.fillStyle = AK.ink; tint.fillRect(0, 0, w, h);
      for (let a = 0; a < 8; a++) { const dx = Math.cos(a * Math.PI / 4), dy = Math.sin(a * Math.PI / 4), heavy = (dx + dy) > .5 ? 1.7 : 1; g.drawImage(o.tint, dx * r * heavy, dy * r * heavy); }
      g.globalCompositeOperation = 'destination-out'; g.drawImage(o.tint, 0, 0); }   // a ring outside the solid parts only, so glass and glows stay clear
    return o;
  };
  const _ap = RS.applyOverlay;
  RS.applyOverlay = function (cv, o, opt = {}) {
    if (!AK.on || !o.sil || opt.noInk) return _ap(cv, o, opt);
    // (only the outer contour is added here; the inking inside each piece is drawn by hand, see ink.js)
    const g = cv.getContext('2d'), w = cv.width, h = cv.height;
    _ap(cv, o, Object.assign({}, opt, { shade: (opt.shade ?? .42) * .55, light: (opt.light ?? .26) * .8 }));
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.filter = 'none';
    g.globalCompositeOperation = 'destination-over'; g.globalAlpha = 1; g.drawImage(o.sil, 0, 0);
    g.restore();
  };
  // the room's layer: keep its shading worked out (it was redone every frame) and refresh it now and then
  const LO = {};
  RS.layer = function (g, opt) {
    const cv = g.canvas; if (!cv || !cv.width) return null;
    const M = g.getTransform();
    // the layer covers just the caller's area (opt.rect, in its own units) where it gives one, else the whole canvas
    let bx = 0, by = 0, bw = cv.width, bh = cv.height;
    if (opt && opt.rect) { const [rx, ry, rw, rh] = opt.rect, m = 6, xs = [], ys = [];
      for (const [px, py] of [[rx - m, ry - m], [rx + rw + m, ry - m], [rx - m, ry + rh + m], [rx + rw + m, ry + rh + m]]) { xs.push(M.a * px + M.c * py + M.e); ys.push(M.b * px + M.d * py + M.f); }
      bx = Math.max(0, Math.floor(Math.min(...xs))); by = Math.max(0, Math.floor(Math.min(...ys))); bw = Math.min(cv.width, Math.ceil(Math.max(...xs))) - bx; bh = Math.min(cv.height, Math.ceil(Math.max(...ys))) - by;
      if (bw <= 0 || bh <= 0) return null; }
    // one layer per caller (each room keeps its own), so one room's outlines never turn up as ghosts in another
    const key = ((opt && opt.key) || (cv.width + 'x' + cv.height)), L = (LO[key] = LO[key] || { c: document.createElement('canvas'), o: {} });
    { const ks = Object.keys(LO); if (ks.length > 24) delete LO[ks[0]]; }
    if (L.c.width !== bw || L.c.height !== bh) { L.c.width = bw; L.c.height = bh; L.o.at = 0; }
    if (L.bx !== bx || L.by !== by) { L.bx = bx; L.by = by; L.o.at = 0; }
    if (opt && opt.sig != null && L.o.sig !== opt.sig) { L.o.at = 0; L.o.sig = opt.sig; }   // something moved, was added or taken away: redo the outline now
    const lg = L.c.getContext('2d');
    lg.setTransform(1, 0, 0, 1, 0, 0); lg.globalAlpha = 1; lg.globalCompositeOperation = 'source-over'; lg.filter = 'none'; lg.clearRect(0, 0, L.c.width, L.c.height); lg.setTransform(M.a, M.b, M.c, M.d, M.e - bx, M.f - by);
    RS.post = [];
    return { g: lg, done() { const now = Date.now(), ks = Math.hypot(M.a, M.b);
      if (!L.o.at || now - L.o.at > 900) { RS.overlay(L.c, ks, L.o); L.o.at = now; }
      RS.applyOverlay(L.c, L.o, opt || {});
      g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.filter = 'none'; g.drawImage(L.c, bx, by); g.restore();
      // things that glow (lightning, sparks) go on top, untouched by the inking
      const post = RS.post; RS.post = null; if (post) for (const fn of post) { g.save(); g.setTransform(M); fn(g); g.restore(); } } };
  };
})();

// ---------------------------------------------------------------- cel gradients
// While AK.cel is on, every gradient drawn turns into flat cel bands: each colour stop holds until the next one,
// then switches with a hard edge, the way anime cels are painted. Fades to transparent (glows, soft shadows) are
// left smooth. Turned on around the outdoor pieces, houses and Locin's clothes, shoes and sweets.
(function () {
  if (typeof CanvasGradient === 'undefined' || !window.AK) return;
  const _add = CanvasGradient.prototype.addColorStop;
  const alphaOf = (c) => { const m = /rgba?\(([^)]+)\)/.exec(c); if (m) { const p = m[1].split(','); return p.length > 3 ? parseFloat(p[3]) : 1; } const h = /hsla\(([^)]+)\)/.exec(c); if (h) { const p = h[1].split(','); return p.length > 3 ? parseFloat(p[3]) : 1; } if (/^#[0-9a-f]{8}$/i.test(c)) return parseInt(c.slice(7), 16) / 255; return c === 'transparent' ? 0 : 1; };
  CanvasGradient.prototype.addColorStop = function (o, c) {
    if (AK.cel && this._celPrev && o > this._celPrev[0] + .002 && alphaOf(c) > .9 && alphaOf(this._celPrev[1]) > .9) {
      // hold the previous colour right up to a point just before this stop, so the change is a hard edge
      const edge = this._celPrev[0] + (o - this._celPrev[0]) * .5;
      try { _add.call(this, edge, this._celPrev[1]); _add.call(this, Math.min(o, edge + .0005), c); } catch (e) {}
    }
    this._celPrev = [o, c];
    return _add.call(this, o, c);
  };
  AK.celWrap = (fn) => function (...a) { const was = AK.cel; AK.cel = true; try { return fn.apply(this, a); } finally { AK.cel = was; } };
})();
