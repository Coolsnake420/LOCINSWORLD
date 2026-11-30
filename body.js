// Shapes of Locin's long body. Used by locin.js (and the Settings preview).
//
// His body is a chain of points from the base of his neck back to his tail tip.
// It lies along the path he has travelled (the "trail"), so it flows behind him
// like a real snake: as he slithers, his head weaves an S-curve across the
// ground and every part of his body passes through the same curve.
//
// Trail points carry a "depth" d (how far back into the scene, seen at an
// angle, so S-curves on the ground show as gentle waves). When he inchworms,
// "slack" bunches his body up into an arch, then he stretches forward again.
// On top of that: coiling up to sleep, his tail curling up to hold the torch,
// wagging, a tail tip that's never quite still, and winding round window edges.

const BODY_LEN = 200;          // length of his body behind the neck
const BODY_N = 52;             // points along it
const DEPTH_Y = 0.45;          // how much depth shows as height on screen

function cubic(a, b, c, d, t) {
  const u = 1 - t;
  return [u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0],
          u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]];
}

// The raised neck from the anchor (where it meets the ground) up to the head.
// rise: head height; fwd: how far forward; hang: 0 upright … 1 hanging down over an edge.
function neckShape(A, face, rise, fwd, hang, tilt) {
  const s = Math.max(-1, Math.min(1, face));
  const up = { H: [A[0] + s * fwd, A[1] - rise] };
  up.c1 = [A[0] + s * 12, A[1] - 1];
  up.c2 = [up.H[0] - s * 7, up.H[1] + rise * 0.6];
  const dn = { H: [A[0] + s * (fwd * 0.5 + 8), A[1] + rise * 0.72] };
  dn.c1 = [A[0] + s * 12, A[1] + 2];
  dn.c2 = [dn.H[0] - s * 2, dn.H[1] + 15];
  const L = (a, b) => [a[0] + (b[0] - a[0]) * hang, a[1] + (b[1] - a[1]) * hang];
  const H = L(up.H, dn.H), c1 = L(up.c1, dn.c1), c2 = L(up.c2, dn.c2);
  const top = [H[0] - s * 1.5, H[1] + 9];
  const neck = [];
  const n = 12;
  for (let i = 0; i <= n; i++) {
    const p = cubic(A, c1, c2, top, i / n);
    neck.push({ x: p[0], y: p[1], r: 7.3 - 1.4 * (i / n) });
  }
  return { neck, head: H, headAng: (tilt || 0) * (Math.sign(face) || 1) };
}

// A point at distance g back along the trail (trail[0] is at the neck).
function trailWalker(trail) {
  const cum = [0];
  for (let i = 1; i < trail.length; i++) {
    const a = trail[i - 1], b = trail[i];
    cum.push(cum[i - 1] + Math.hypot(b.x - a.x, b.y - a.y, ((b.d || 0) - (a.d || 0)) * DEPTH_Y));
  }
  let j = 0;
  return (g) => {
    if (g <= 0) return { x: trail[0].x, y: trail[0].y, d: trail[0].d || 0, cz: trail[0].cz || 0, cl: trail[0].cl, wall: trail[0].wall };
    while (j > 0 && cum[j] > g) j--;
    while (j < trail.length - 2 && cum[j + 1] < g) j++;
    const total = cum[cum.length - 1];
    if (g >= total) {
      // ran out of trail: continue the way the last bit was going
      const n = trail.length;
      const last = trail[n - 1], before = trail[Math.max(0, n - 2)];
      let dx = last.x - before.x, dy = last.y - before.y;
      const dl = Math.hypot(dx, dy) || 1; dx /= dl; dy /= dl;
      if (n < 2) { dx = 1; dy = 0; }
      const e = g - total;
      return { x: last.x + dx * e, y: last.y + dy * e, d: last.d || 0, wall: null };
    }
    const a = trail[j], b = trail[j + 1];
    const seg = cum[j + 1] - cum[j] || 1, t = (g - cum[j]) / seg;
    return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, d: (a.d || 0) + ((b.d || 0) - (a.d || 0)) * t, cz: (a.cz || 0) + ((b.cz || 0) - (a.cz || 0)) * t, cl: t < 0.5 ? a.cl : b.cl, wall: t < 0.5 ? a.wall : b.wall };
  };
}

// The inchworm arch: given how much of him is bunched up (slack 0…0.4), returns
// for each body point how far back along the ground it is (g) and how high it
// lifts (h). His front and tail stay down; the middle humps up.
function archProfile(slack) {
  const out = [];
  const step = BODY_LEN / (BODY_N - 1);
  const a = BODY_LEN * 0.16, D = BODY_LEN * 0.36, extra = slack * BODY_LEN, H = D + extra;
  let arch = null;
  if (extra > 0.5) {
    const h = (2 * D / Math.PI) * Math.sqrt(extra / D) * 0.92;
    arch = [{ x: 0, y: 0, l: 0 }];
    for (let i = 1; i <= 60; i++) {
      const x = (i / 60) * D, y = h * Math.pow(Math.sin(Math.PI * i / 60), 1.15);
      const p = arch[i - 1];
      arch.push({ x, y, l: p.l + Math.hypot(x - p.x, y - p.y) });
    }
  }
  for (let k = 0; k < BODY_N; k++) {
    const s = k * step;
    if (!arch || s <= a) { out.push({ g: s, h: 0 }); continue; }
    if (s >= a + H) { out.push({ g: s - extra, h: 0 }); continue; }
    const want = ((s - a) / H) * arch[arch.length - 1].l;
    let i = 1; while (i < arch.length - 1 && arch[i].l < want) i++;
    const p = arch[i - 1], q = arch[i], t = (want - p.l) / ((q.l - p.l) || 1);
    out.push({ g: a + p.x + (q.x - p.x) * t, h: p.y + (q.y - p.y) * t });
  }
  return out;
}

// Body points along the trail (with any inchworm arch).
function sampleTrail(trail, slack = 0) {
  const at = trailWalker(trail);
  const prof = archProfile(slack || 0);
  return prof.map((q) => {
    const p = at(q.g);
    let x = p.x, y = p.y;
    if (q.h > 0) {
      // lift away from whatever he's lying on: up on the ground, outward on a wall
      const a = at(q.g - 2), b = at(q.g + 2);
      let tx = b.x - a.x, ty = b.y - a.y; const tl = Math.hypot(tx, ty) || 1; tx /= tl; ty /= tl;
      let nx = ty, ny = -tx;
      if (p.wall) { if (Math.sign(nx) !== p.wall.side) { nx = -nx; ny = -ny; } }
      else if (ny > 0) { nx = -nx; ny = -ny; }
      x += nx * q.h; y += ny * q.h;
    }
    return { x, y, d: p.d, cz: p.cz || 0, cl: p.cl, wall: p.wall, lift: q.h };
  });
}

// Where his body sits while he sleeps: he winds himself into a neat coil on
// the ground — the thin end of his tail on the outside, each loop resting a
// little higher and further in, and his neck rising out of the middle so his
// head can rest on top. Seen at an angle, so the loops are flattened ellipses.
const COIL_FLAT = 0.42;
function coilShape(A, face) {
  // walk the spiral from the middle outwards in small steps, measuring the
  // length as it looks on screen, until it's as long as he is
  const s = Math.sign(face) || 1;
  const cx = A[0] - s * 36, cy = A[1] - 6;
  const dense = [];
  let ang = Math.PI * 0.5, len = 0, prev = null;
  while (len < BODY_LEN + 2 && dense.length < 4000) {
    const u = Math.min(1, len / BODY_LEN);
    const rx = 13 + 23 * Math.pow(u, 0.9);
    const h = Math.pow(1 - u, 1.2) * 15 + bodyR(u) * 0.35;      // loops stack up towards the middle
    const p = { x: cx + Math.cos(ang) * rx, y: cy + Math.sin(ang) * rx * COIL_FLAT - h, z: Math.sin(ang), ang, rx, h, cx, cy };
    if (prev) len += Math.hypot(p.x - prev.x, p.y - prev.y);
    p.len = len; dense.push(p); prev = p;
    ang -= (0.6 / rx) * s;
  }
  const pts = [];
  let j = 0;
  for (let k = 0; k < BODY_N; k++) {
    const want = (k / (BODY_N - 1)) * BODY_LEN;
    while (j < dense.length - 2 && dense[j + 1].len < want) j++;
    pts.push(dense[Math.min(dense.length - 1, j + 1)]);
  }
  return pts;
}

// Final body points with thickness, depth (front/behind a window) and the
// little things that make it alive: tail curl, wag, a tail tip that never
// quite stops moving.
// opts: { coil 0..1, coilPts, curl 0..1, wag, t, face, wallInfo(wall) → {rect, ex, side} }
function finishBody(pts, opts) {
  const n = pts.length;
  const t = opts.t || 0;
  const out = [];
  for (let i = 0; i < n; i++) {
    const s = i / (n - 1);
    let x = pts[i].x, y = pts[i].y, z = 0, clip = null, r = bodyR(s), shade = false;
    const d = pts[i].d || 0;
    // wound around a window edge while climbing: a spiral that goes behind the window and back out
    const w = pts[i].wall && opts.wallInfo ? opts.wallInfo(pts[i].wall) : null;
    if (w) {
      // a smooth spiral round the window's edge, like a coiled spring:
      // one full turn every 40px, easing in where the climb began and behind his neck
      const ph = (y - w.y0) * (Math.PI * 2 / 40);
      const ease = Math.min(1, Math.abs(y - w.y0) / 30) * Math.min(1, (s * BODY_LEN) / 34);
      x = w.ex - w.side * Math.sin(ph) * 9.5 * ease;
      z = Math.cos(ph) * Math.max(0.02, ease);
      clip = z < 0 ? w.rect : null;
      r *= 1 + z * 0.15;
      shade = true;
    } else if (pts[i].cl) {
      // lying in a coil he wound himself into: front of a loop or behind it
      z = pts[i].cz; shade = true;
    } else {
      // S-curves on the ground, seen at an angle
      y -= d * DEPTH_Y;
      r *= 1 - d * 0.01;
    }
    // the last part of his tail is never quite still
    if (!w && s > 0.62) {
      const k = (s - 0.62) / 0.38;
      y -= (0.5 + 0.5 * Math.sin(t * 1.1 + s * 5)) * 5 * k * k;
      x += Math.sin(t * 0.8 + s * 4) * 3 * k * k;
    }
    // coil: he winds in from his neck outwards, each part swirling round
    // the centre of the coil to its place (not sliding straight there)
    if (opts.coil > 0 && opts.coilPts) {
      const c = opts.coilPts[i];
      let k = Math.min(1, Math.max(0, opts.coil * 1.8 - s * 0.8));
      k = k * k * (3 - 2 * k);
      if (k > 0) {
        const dx = x - c.cx, dy = (y - c.cy) / COIL_FLAT;
        const r0 = Math.hypot(dx, dy), a0 = Math.atan2(dy, dx);
        // always swirl the way the coil winds, so his whole body turns together
        const wind = -(Math.sign(opts.face || 1) || 1);
        let da = c.ang - a0;
        while (da * wind < 0) da += wind * Math.PI * 2;
        while (da * wind > Math.PI * 2) da -= wind * Math.PI * 2;
        if (Math.abs(da) > Math.PI * 1.6) da -= wind * Math.PI * 2;
        const a = a0 + da * k, rr = r0 + (c.rx - r0) * k;
        x = c.cx + Math.cos(a) * rr;
        y = c.cy + Math.sin(a) * rr * COIL_FLAT - c.h * k;
        if (k > 0.35) { z = Math.sin(a); clip = null; shade = true; }
      }
    }
    out.push({ x, y, r, z, clip, shade, ws: w ? w.side : 0, wr: w ? w.rect : null });
  }
  // the end of his tail lifts and curls (to carry the torch) and wags when he's happy
  const curl = opts.curl || 0, wag = opts.wag || 0;
  if (curl > 0 || wag > 0) {
    const start = Math.floor(n * 0.7);
    for (let i = start; i < n; i++) {
      const k = (i - start) / (n - 1 - start);
      out[i].y -= curl * k * k * 34;
      out[i].x += curl * k * k * 8 * (opts.face || 1);
      out[i].y -= wag * Math.sin(t * 13) * k * k * 8;
      out[i].x += wag * Math.cos(t * 13) * k * k * 6;
    }
  }
  return out;
}
