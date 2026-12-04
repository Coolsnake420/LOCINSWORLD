// A tiny 3D turntable for room items: each piece is built once from solid parts (boxes, rounded slabs, cylinders,
// cones, tubes) and then drawn from any side. Orthographic view tipped down a little, lit from the upper left,
// every part inked on its silhouette, details (seams, stripes, stitching) drawn as lines on the surfaces.
(function () {
  const INK = '#1b1218';
  const rgb = (h) => { if (h[0] !== '#') { const m = h.match(/[\d.]+/g) || [0, 0, 0]; return m.slice(0, 3).map(Number); } const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const shade = (h, k) => { const c = rgb(h); return '#' + c.map((v) => Math.max(0, Math.min(255, Math.round(k >= 1 ? v + (255 - v) * (k - 1) : v * k))).toString(16).padStart(2, '0')).join(''); };
  const L = (() => { const v = [-0.55, 0.75, 0.45], n = Math.hypot(...v); return v.map((x) => x / n); })();   // light: up, left, toward you
  function Scene(yaw, pitch = 0.42, k = 1, custom = null) {
    const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
    // custom: { rot(p) → view-space [x, y, z toward you] for lighting and depth, proj(p) → screen [x, y] } (the room's perspective)
    const rot = custom ? custom.rot : ([x, y, z]) => { const X = x * cy - z * sy, Z = x * sy + z * cy; return [X, y * cp - Z * sp, y * sp + Z * cp]; };   // y up, z toward you
    const proj = custom ? custom.proj : (p) => { const r = rot(p); return [r[0] * k, -r[1] * k, r[2]]; };
    const parts = [];
    const S = {
      yaw, proj, rot,
      // a face: points in 3D, its colour; normal worked out from the points
      add(group, polys, opt = {}) { parts.push({ polys, opt, depth: 0, group }); },
      line(group, path, r, col, opt = {}) { parts.push({ line: path, r, col, opt, depth: 0, group, polys: [{ pts: path }] }); },
      k,
      draw(g, ox, oy) {
        // depth: each part's centre, nearest drawn last
        for (const p of parts) { let z = 0, n = 0; for (const f of p.polys) for (const q of f.pts) { z += rot(q)[2]; n++; } p.depth = z / n + (p.opt.bias || 0); }
        parts.sort((a, b) => a.depth - b.depth);
        for (const p of parts) drawPart(g, p, ox, oy);
      },
    };
    function drawPart(g, p, ox, oy) {
      if (p.line) { const P = p.line.map(proj); g.save(); g.translate(ox, oy); g.lineCap = 'round'; g.lineJoin = 'round';
        const path = () => { g.beginPath(); P.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); };
        const w = p.r * 2 * (S.k || 1);
        path(); g.strokeStyle = INK; g.lineWidth = w + 2.2; g.stroke(); path(); g.strokeStyle = shade(p.col, .8); g.lineWidth = w; g.stroke();
        path(); g.strokeStyle = shade(p.col, 1.45); g.lineWidth = Math.max(.6, w * .35); g.globalAlpha = .9; g.translate(-w * .18, -w * .18); g.stroke(); g.restore(); return; }
      const faces = [];
      for (const f of p.polys) {
        const P = f.pts.map(proj), R = f.pts.map(rot);
        const a = R[0], b = R[1], c = R[2], u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
        let nx = u[1] * v[2] - u[2] * v[1], ny = u[2] * v[0] - u[0] * v[2], nz = u[0] * v[1] - u[1] * v[0]; const nl = Math.hypot(nx, ny, nz) || 1; nx /= nl; ny /= nl; nz /= nl;
        if (nz < 0) { nx = -nx; ny = -ny; nz = -nz; }   // the side we can see faces us
        if (f.two === false && !p.opt.glass) { /* bottoms are drawn too; they sort to the back */ }
        const wn = [f.pts[1], f.pts[0], f.pts[2]];   // light in world space so shading turns with the piece
        const A = f.pts[0], B = f.pts[1], Cc = f.pts[2], U = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], V = [Cc[0] - A[0], Cc[1] - A[1], Cc[2] - A[2]];
        let wx = U[1] * V[2] - U[2] * V[1], wy = U[2] * V[0] - U[0] * V[2], wz = U[0] * V[1] - U[1] * V[0]; const wl = Math.hypot(wx, wy, wz) || 1; wx /= wl; wy /= wl; wz /= wl;
        // light fixed to the viewer: upper left, toward you
        const lam = Math.max(0, nx * L[0] + ny * L[1] + nz * L[2]), spec = Math.pow(Math.max(0, nz * .6 + ny * .5 - nx * .3), 18);
        faces.push({ P, f, lam, spec, nz, depth: R.reduce((s, q) => s + q[2], 0) / R.length });
      }
      faces.sort((a, b) => a.depth - b.depth);
      g.save(); g.translate(ox, oy);
      if (p.opt.glass) g.globalAlpha = p.opt.glass;
      for (const F of faces) {
        g.beginPath(); F.P.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath();
        const col = F.f.col || p.opt.col || '#888', k = (p.opt.amb ?? .48) + (p.opt.dif ?? .78) * F.lam + (p.opt.gloss || 0) * F.spec;
        g.fillStyle = shade(col, k); g.fill();
        if (F.f.edge || p.opt.edges) { g.strokeStyle = p.opt.edgeCol || 'rgba(27,18,24,.35)'; g.lineWidth = .6; g.stroke(); }
        else { g.strokeStyle = shade(col, k); g.lineWidth = .6; g.stroke(); }   // seal hairline gaps between facets
        if (F.f.paint) { g.save(); g.clip(); F.f.paint(g, F, S); g.restore(); }
      }
      g.globalAlpha = 1;
      // silhouette ink: the outline of everything this part covers
      if (p.opt.ink !== false) { const pts = []; for (const F of faces) for (const q of F.P) pts.push(q); const h = hull(pts);
        if (h.length > 2) { g.beginPath(); h.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.strokeStyle = INK; g.lineWidth = p.opt.lw || 1.5; g.lineJoin = 'round'; g.stroke(); } }
      if (p.opt.after) p.opt.after(g, S);
      if (p.opt.glass && p.opt.shine) { /* a streak of light down glass */ }
      g.restore();
    }
    return S;
  }
  function hull(P) { P = P.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]); if (P.length < 3) return P; const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const lo = [], up = []; for (const p of P) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
    for (let i = P.length - 1; i >= 0; i--) { const p = P[i]; while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); }
    return lo.slice(0, -1).concat(up.slice(0, -1)); }
  // ---- solids (y up). x across, z toward the front of the piece.
  const box = (x0, y0, z0, x1, y1, z1, col, more = {}) => [
    { pts: [[x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]], col: more.top || col, paint: more.paintTop, edge: more.edge },   // top
    { pts: [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], col: more.front || col, paint: more.paintFront, edge: more.edge },   // front
    { pts: [[x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]], col: more.back || col, paint: more.paintBack, edge: more.edge },   // back
    { pts: [[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], col: more.left || col, paint: more.paintLeft, edge: more.edge },   // left
    { pts: [[x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]], col: more.right || col, paint: more.paintRight, edge: more.edge },   // right
    { pts: [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], col, two: false },   // bottom
  ];
  // a slab with its top edges rounded over (cushions, mattresses): a box plus bevel strips
  const pillow = (x0, y0, z0, x1, y1, z1, col, r = 2, more = {}) => { const out = [], n = 4;
    for (let i = 0; i < n; i++) { const a0 = i / n * Math.PI / 2, a1 = (i + 1) / n * Math.PI / 2, s0 = Math.sin(a0) * r, c0 = (1 - Math.cos(a0)) * r, s1 = Math.sin(a1) * r, c1 = (1 - Math.cos(a1)) * r;
      // front edge
      out.push({ pts: [[x0 + c0, y1 - r + s0, z1 - r + Math.cos(a0) * r], [x1 - c0, y1 - r + s0, z1 - r + Math.cos(a0) * r], [x1 - c1, y1 - r + s1, z1 - r + Math.cos(a1) * r], [x0 + c1, y1 - r + s1, z1 - r + Math.cos(a1) * r]], col });
      out.push({ pts: [[x1 - c0, y1 - r + s0, z0 + r - Math.cos(a0) * r], [x0 + c0, y1 - r + s0, z0 + r - Math.cos(a0) * r], [x0 + c1, y1 - r + s1, z0 + r - Math.cos(a1) * r], [x1 - c1, y1 - r + s1, z0 + r - Math.cos(a1) * r]], col });
      out.push({ pts: [[x0 + r - Math.cos(a0) * r, y1 - r + s0, z0 + c0], [x0 + r - Math.cos(a0) * r, y1 - r + s0, z1 - c0], [x0 + r - Math.cos(a1) * r, y1 - r + s1, z1 - c1], [x0 + r - Math.cos(a1) * r, y1 - r + s1, z0 + c1]], col });
      out.push({ pts: [[x1 - r + Math.cos(a0) * r, y1 - r + s0, z1 - c0], [x1 - r + Math.cos(a0) * r, y1 - r + s0, z0 + c0], [x1 - r + Math.cos(a1) * r, y1 - r + s1, z0 + c1], [x1 - r + Math.cos(a1) * r, y1 - r + s1, z1 - c1]], col }); }
    return out.concat(box(x0, y0, z0, x1, y1 - r, z1, col, more).filter((f, i) => i !== 0), [{ pts: [[x0 + r, y1, z1 - r], [x1 - r, y1, z1 - r], [x1 - r, y1, z0 + r], [x0 + r, y1, z0 + r]], col: more.top || col, paint: more.paintTop }]); };
  // a cylinder standing up (or a cone if r0 != r1)
  const cyl = (cx, y0, cz, r0, y1, r1, col, n = 22, more = {}) => { const out = []; for (let i = 0; i < n; i++) { const a = i / n * 6.2832, b = (i + 1) / n * 6.2832;
      out.push({ pts: [[cx + Math.cos(a) * r0, y0, cz + Math.sin(a) * r0], [cx + Math.cos(b) * r0, y0, cz + Math.sin(b) * r0], [cx + Math.cos(b) * r1, y1, cz + Math.sin(b) * r1], [cx + Math.cos(a) * r1, y1, cz + Math.sin(a) * r1]].reverse(), col: more.side || col, paint: more.paintSide }); }
    if (more.cap !== false) out.push({ pts: Array.from({ length: n }, (_, i) => [cx + Math.cos(i / n * 6.2832) * r1, y1, cz + Math.sin(i / n * 6.2832) * r1]).reverse(), col: more.top || col, paint: more.paintTop });
    out.push({ pts: Array.from({ length: n }, (_, i) => [cx + Math.cos(i / n * 6.2832) * r0, y0, cz + Math.sin(i / n * 6.2832) * r0]), col });
    return out; };
  // a tube along a path of points (lamp arms, stems)
  const tube = (path, r, col, n = 10) => { const parts = []; for (let s = 0; s < path.length - 1; s++) { const A = path[s], B = path[s + 1], d = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], l = Math.hypot(...d);
      const t = d.map((x) => x / l), up = Math.abs(t[1]) < .9 ? [0, 1, 0] : [1, 0, 0], u = [t[1] * up[2] - t[2] * up[1], t[2] * up[0] - t[0] * up[2], t[0] * up[1] - t[1] * up[0]], ul = Math.hypot(...u); u.forEach((x, i) => (u[i] = x / ul));
      const v = [t[1] * u[2] - t[2] * u[1], t[2] * u[0] - t[0] * u[2], t[0] * u[1] - t[1] * u[0]], seg = [];
      for (let i = 0; i < n; i++) { const a = i / n * 6.2832, b = (i + 1) / n * 6.2832, o = (P, w) => P.map((x, j) => x + (Math.cos(w) * u[j] + Math.sin(w) * v[j]) * r);
        seg.push({ pts: [o(A, a), o(B, a), o(B, b), o(A, b)], col }); }
      parts.push(seg); } return parts; };
  window.T3 = { Scene, box, pillow, cyl, tube, shade, INK };
})();
