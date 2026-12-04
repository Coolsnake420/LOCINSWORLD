// A properly drawn (not just outlined) cartoon-realist penis for the hydrant moment, in the spirit of a graphite study:
// soft and heavy, so it follows a bending centre line (sagging where nothing holds it, pinched where his tail grips it),
// shaded as a cylinder of skin, with a rolled-back foreskin rim over a rounded glans and veins laid out the way they run.
//
// drawDickPath(g, C, R, t, opt) — C: centre line in screen space from the base to where the glans starts ([[x,y],…]);
// R: half-thickness at the base; opt.grip: distance along it where it's being squeezed (or null).
// Returns { tip, dir }: the opening at the tip and the direction it points, for the stream.
function dkSpline(P, n = 8) {
  const out = []; for (let i = 0; i < P.length - 1; i++) { const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(P.length - 1, i + 2)];
    for (let k = 0; k < n; k++) { const u = k / n, u2 = u * u, u3 = u2 * u, c = (a, b, c2, d) => .5 * (2 * b + (-a + c2) * u + (2 * a - 5 * b + 4 * c2 - d) * u2 + (-a + 3 * b - 3 * c2 + d) * u3);
      out.push([c(p0[0], p1[0], p2[0], p3[0]), c(p0[1], p1[1], p2[1], p3[1])]); } }
  out.push(P[P.length - 1]); return out;
}
function drawDickPath(g, C, R, t = 0, opt = {}) {
  // ---- frame along the centre line: position, tangent, the "up" side (towards the light) and the radius at each station
  const M0 = g.getTransform(), KS = Math.max(.3, Math.hypot(M0.a, M0.b) / 2.2), bl = (v) => `blur(${(v * KS).toFixed(2)}px)`;   // blurs measured on the drawing, not the screen
  const P = dkSpline(C, 8), N = P.length, cum = [0];
  for (let i = 1; i < N; i++) cum.push(cum[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  const Ls = cum[N - 1] || 1, tg = P.map((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(N - 1, i + 1)], m = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / m, (b[1] - a[1]) / m]; });
  const sgn = tg.reduce((s, q) => s + q[0], 0) >= 0 ? 1 : -1;                     // which normal points up depends on which way it runs
  const up = tg.map(([tx, ty]) => [ty * sgn, -tx * sgn]);
  const grip = opt.grip, rad = cum.map((s) => { const u = s / Ls; let r = R * (1 - .1 * u) + Math.sin(s * .09) * .35;
    if (grip != null) { const d = (s - grip) / 7; r *= 1 - .16 * Math.exp(-d * d) + .05 * Math.exp(-Math.pow((Math.abs(s - grip) - 10) / 5, 2)); }   // soft: it pinches in where it's squeezed and bulges either side
    return r; });
  const at = (i, v) => [P[i][0] + up[i][0] * rad[i] * v, P[i][1] + up[i][1] * rad[i] * v];   // v: +1 the lit top edge, −1 the underside
  const ribbon = (v0, v1, i0 = 0, i1 = N - 1) => { g.beginPath(); for (let i = i0; i <= i1; i++) { const q = at(i, v1); i === i0 ? g.moveTo(...q) : g.lineTo(...q); } for (let i = i1; i >= i0; i--) g.lineTo(...at(i, v0)); g.closePath(); };
  const E = P[N - 1], Te = tg[N - 1], R1 = rad[N - 1], GL = R * 2.1;
  const shaft = () => { g.beginPath(); for (let i = 0; i < N; i++) { const q = at(i, 1); i ? g.lineTo(...q) : g.moveTo(...q); }
    const a = at(N - 1, 1), b = at(N - 1, -1); g.bezierCurveTo(a[0] + Te[0] * R1 * .5, a[1] + Te[1] * R1 * .5, b[0] + Te[0] * R1 * .55, b[1] + Te[1] * R1 * .55, b[0], b[1]);
    for (let i = N - 1; i >= 0; i--) g.lineTo(...at(i, -1)); g.closePath(); };

  // soft shadow on the ground under it
  if (!opt.noShadow) { let mx = 0, my = -1e9; P.forEach((p) => { mx += p[0] / N; my = Math.max(my, p[1]); }); g.save(); g.filter = bl(4); g.fillStyle = 'rgba(40,20,30,.13)'; g.beginPath(); g.ellipse(mx + Te[0] * GL * .4, (opt.ground ?? my + R) + 1, Ls * .55, R * .38, 0, 0, 7); g.fill(); g.restore(); }

  // ---- the glans, in its own little frame at the end (drawn first: the rolled skin overlaps its back edge)
  g.save(); g.translate(E[0], E[1]); g.rotate(Math.atan2(Te[1], Te[0])); if (sgn < 0) g.scale(1, -1);
  { const gx = -R * .35, gEnd = GL, cy = 0;
    const glans = () => { g.beginPath(); g.moveTo(gx, cy - R1 * 1.04); g.bezierCurveTo(gx + GL * .62, cy - R1 * 1.18, gEnd + .5, cy - R1 * .62, gEnd, cy + R1 * .05);
      g.bezierCurveTo(gEnd - .5, cy + R1 * .78, gx + GL * .6, cy + R1 * 1.14, gx, cy + R1 * 1.04); g.closePath(); };
    glans(); { const rg = g.createRadialGradient(gx + GL * .45, cy - R1 * .45, 1, gx + GL * .3, cy, GL * 1.05);
      rg.addColorStop(0, '#ffc2cf'); rg.addColorStop(.35, '#f592ad'); rg.addColorStop(.75, '#d0628a'); rg.addColorStop(1, '#8a3058'); g.fillStyle = rg; g.fill(); }
    g.save(); glans(); g.clip();
    { const vg = g.createLinearGradient(0, cy - R1, 0, cy + R1); vg.addColorStop(0, 'rgba(255,255,255,0)'); vg.addColorStop(.62, 'rgba(70,15,40,0)'); vg.addColorStop(.92, 'rgba(70,15,40,.38)'); vg.addColorStop(1, 'rgba(255,170,180,.25)'); g.fillStyle = vg; g.fillRect(gx - 2, cy - R1 * 1.3, GL + 4, R1 * 2.6); }
    g.filter = bl(2.2); g.fillStyle = 'rgba(255,240,240,.55)'; g.beginPath(); g.ellipse(gx + GL * .48, cy - R1 * .55, GL * .26, R1 * .2, -.12, 0, 7); g.fill(); g.filter = 'none';
    g.restore();
    g.strokeStyle = 'rgba(70,15,35,.85)'; g.lineWidth = 1.3; g.lineCap = 'round'; g.beginPath(); g.moveTo(gEnd - 2.6, cy - R1 * .2); g.quadraticCurveTo(gEnd - .6, cy - R1 * .02, gEnd - 2.2, cy + R1 * .22); g.stroke();
    g.strokeStyle = 'rgba(255,200,205,.6)'; g.lineWidth = .7; g.beginPath(); g.moveTo(gEnd - 3.6, cy + R1 * .26); g.quadraticCurveTo(gEnd - 2.8, cy + R1 * .35, gEnd - 1.4, cy + R1 * .3); g.stroke();
    glans(); g.strokeStyle = 'rgba(70,20,35,.6)'; g.lineWidth = 1.1; g.stroke();
    g.save(); glans(); g.clip(); g.filter = bl(2.5); g.fillStyle = 'rgba(60,10,30,.45)'; g.beginPath(); g.ellipse(1.5, cy, R1 * .42, R1 * 1.1, 0, 0, 7); g.fill(); g.restore(); }
  g.restore();

  // ---- the shaft: soft skin shaded as a bending cylinder, built from blurred bands that follow its centre line
  shaft(); g.fillStyle = '#eca3b5'; g.fill();
  g.save(); shaft(); g.clip();
  const band = (v0, v1, fill, blur) => { g.save(); g.filter = bl(blur); g.fillStyle = fill; ribbon(v0, v1); g.fill(); g.restore(); };
  band(-1.3, -.25, 'rgba(176,100,124,.75)', 3);     // the turned-away underside
  band(-1.3, -.82, 'rgba(130,64,92,.8)', 1.6);      // core shadow
  band(-.95, -.78, 'rgba(226,150,172,.55)', 1.2);   // bounce light from the ground
  band(.0, .82, 'rgba(255,214,222,.85)', 3);        // the lit top
  band(.2, .6, 'rgba(255,232,236,.6)', 2.2);
  band(.88, 1.4, 'rgba(176,104,126,.7)', 1.4);      // turning away again at the top edge
  // darker where it disappears under the hoodie
  { const b0 = P[0], bg = g.createRadialGradient(b0[0], b0[1], 0, b0[0], b0[1], R * 3); bg.addColorStop(0, 'rgba(80,25,48,.55)'); bg.addColorStop(1, 'rgba(80,25,48,0)'); g.fillStyle = bg; g.fillRect(b0[0] - R * 3, b0[1] - R * 3, R * 6, R * 6); }
  // soft skin folds across it: more of them, and deeper, where it bends and where it's being squeezed
  g.save(); g.filter = bl(.9);
  for (let k = 0; k < 10; k++) { const s = 6 + k * (Ls - 10) / 10 + Math.sin(k * 2.3) * 3.5; let i = 0; while (i < N - 1 && cum[i] < s) i++;
    const bendK = i > 0 && i < N - 1 ? Math.abs(tg[i - 1][0] * tg[i + 1][1] - tg[i - 1][1] * tg[i + 1][0]) * 6 : 0, gk = grip != null ? Math.exp(-Math.pow((s - grip) / 12, 2)) : 0;
    const ext = .25 + .35 * Math.abs(Math.sin(k * 3.1)) + .25 * gk, a = .08 + Math.min(.18, bendK) + .14 * gk, sw = Math.sin(k * 1.7) * 1.4, T0 = tg[i];
    const p0 = at(i, ext), p1 = at(i, -ext), cpt = [P[i][0] + T0[0] * (2.2 + sw), P[i][1] + T0[1] * (2.2 + sw)];
    g.strokeStyle = `rgba(110,50,64,${a})`; g.lineWidth = .8; g.beginPath(); g.moveTo(p0[0] + T0[0] * sw, p0[1] + T0[1] * sw); g.quadraticCurveTo(cpt[0], cpt[1], p1[0] + T0[0] * sw, p1[1] + T0[1] * sw); g.stroke();
    g.strokeStyle = `rgba(255,228,224,${a * 1.1})`; g.lineWidth = .55; g.beginPath(); g.moveTo(p0[0] + T0[0] * (sw - 1), p0[1] + T0[1] * (sw - 1)); g.quadraticCurveTo(cpt[0] - T0[0] * 1, cpt[1] - T0[1] * 1, p1[0] + T0[0] * (sw - 1), p1[1] + T0[1] * (sw - 1)); g.stroke(); }

  g.restore();

  // ---- veins, laid out the way they really run: the superficial dorsal vein meandering along the top (with a paired
  // branch that joins it), and circumflex veins that come up from underneath, wrapping obliquely back toward the base to
  // drain into it. Each sits on the cylinder by (fraction along, angle round it) so it foreshortens and turns away properly,
  // and is drawn as a soft raised tube: a shadow on the side away from the light, a mauve body, and a lit ridge on top.
  const station = (u) => { const s = u * Ls; let i = 1; while (i < N - 1 && cum[i] < s) i++; const k = cum[i] > cum[i - 1] ? Math.min(1, (s - cum[i - 1]) / (cum[i] - cum[i - 1])) : 0, j = i - 1;
    const L2 = (a, b) => a + (b - a) * k; return { x: L2(P[j][0], P[i][0]), y: L2(P[j][1], P[i][1]), ux: L2(up[j][0], up[i][0]), uy: L2(up[j][1], up[i][1]), r: L2(rad[j], rad[i]) }; };
  const V = [ // [control points (fraction along, angle: −π/2 = top, 0 = facing us, +π/2 = underneath)], start width, end width, taper in, taper out
    [[[0, -.98], [.14, -1.1], [.29, -.92], [.44, -1.12], [.6, -.97], [.74, -1.14], [.86, -1.04], [.9, -1.0]], 4.4, 1.9, 0, .14],       // superficial dorsal vein
    [[[0, -.55], [.11, -.44], [.22, -.62], [.33, -.84], [.4, -1.0]], 3, 2.3, 0, 0],                                                    // its partner, merging in
    [[[.34, .95], [.3, .55], [.26, .08], [.235, -.45], [.21, -.85], [.18, -1.04]], 1.1, 2.7, .3, 0],                                          // circumflex veins, from below up into it
    [[[.26, .08], [.31, .3], [.38, .5], [.45, .66]], 1.7, .5, 0, .35],
    [[[.64, 1], [.6, .6], [.565, .14], [.535, -.36], [.505, -.8], [.475, -1.08]], 1, 2.5, .3, 0],
    [[[.565, .14], [.51, .42], [.44, .72]], 1.3, .45, 0, .4],
    [[[.84, .62], [.815, .2], [.79, -.3], [.75, -.75], [.72, -1.05]], .8, 1.8, .35, 0],
    [[[0, .52], [.12, .46], [.23, .6], [.35, .52], [.45, .64], [.5, .6]], 2.3, .7, 0, .3],                                                 // a lateral vein low on the side
    [[[.12, .46], [.15, .2], [.17, -.1], [.15, -.4]], 1.2, .5, 0, .45],                                                                    // small connectors
    [[[.6, -.98], [.66, -1.3], [.7, -1.6]], 1.6, .6, 0, .3],
  ].map(([Q, w0, w1, a0, a1]) => { const S = dkSpline(Q, 10), n = S.length - 1;
    return S.map(([u, th], i) => { const q = i / n, st = station(Math.max(0, Math.min(1, u))), c = Math.cos(th), v = -Math.sin(th) * .97, vis = Math.max(0, Math.min(1, (c - .04) / .3)),
      tp = Math.min(a0 ? Math.min(1, q / a0) : 1, a1 ? Math.min(1, (1 - q) / a1) : 1);
      return { x: st.x + st.ux * st.r * v, y: st.y + st.uy * st.r * v, ux: st.ux, uy: st.uy, w: (w0 + (w1 - w0) * q) * Math.sqrt(tp) * vis * (.6 + .4 * c) * R / 13 * 1.7 }; }); });
  // one vein as a filled tapering ribbon (no overlapping caps, so no beads), pushed away from the light by dy·w and scaled by k
  const vrib = (S, k, dy) => { const A = [], B = []; S.forEach((p, i) => { const a = S[Math.max(0, i - 1)], b = S[Math.min(S.length - 1, i + 1)];
      let tx = b.x - a.x, ty = b.y - a.y; const m = Math.hypot(tx, ty) || 1; tx /= m; ty /= m; const h = p.w * k / 2, ox = p.x - p.ux * dy * p.w, oy = p.y - p.uy * dy * p.w;
      A.push([ox - ty * h, oy + tx * h]); B.push([ox + ty * h, oy - tx * h]); });
    g.moveTo(...A[0]); A.forEach((q) => g.lineTo(...q)); for (let i = B.length - 1; i >= 0; i--) g.lineTo(...B[i]); g.closePath(); };
  const layer = (k, dy, fill, blur) => { g.save(); g.filter = bl(blur); g.fillStyle = fill; g.beginPath(); V.forEach((S) => vrib(S, k, dy)); g.fill(); g.restore(); };
  layer(1.9, .45, 'rgba(110,36,66,.3)', 2.2);     // the soft shadow it casts on the skin below
  layer(1.15, .05, 'rgba(192,112,150,.6)', 1.3);  // the vein itself, a little bluer than the skin around it
  layer(.8, .02, 'rgba(176,112,168,.3)', 1.1);    // the darker blood showing through at its core
  layer(.55, -.2, 'rgba(250,200,214,.55)', 1.2);  // its rounded top turning to the light
  layer(.25, -.28, 'rgba(255,240,244,.55)', 1);   // and the brightest bit of the ridge
  g.restore();

  // ---- the rolled rim of skin at the end, lit along its top edge
  g.save(); g.translate(E[0], E[1]); g.rotate(Math.atan2(Te[1], Te[0])); if (sgn < 0) g.scale(1, -1);
  g.lineCap = 'round'; g.strokeStyle = 'rgba(110,50,60,.55)'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(-.5, -R1 * .95); g.bezierCurveTo(R1 * .55, -R1 * .5, R1 * .55, R1 * .5, -.5, R1 * .95); g.stroke();
  g.strokeStyle = 'rgba(250,215,210,.75)'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(-1.5, -R1 * .9); g.bezierCurveTo(R1 * .35, -R1 * .55, R1 * .42, -R1 * .1, R1 * .3, R1 * .2); g.stroke();
  g.restore();
  // a soft outline, warm and thin, so it reads without looking traced
  shaft(); g.strokeStyle = 'rgba(80,30,40,.55)'; g.lineWidth = 1.1; g.stroke();
  return { tip: [E[0] + Te[0] * (GL - 1), E[1] + Te[1] * (GL - 1)], dir: Te };
}
