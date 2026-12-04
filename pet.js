// pet.js — the brain of a creature you hatched (a BEAST design).
//
// Locin's own brain is built around his long snake body. A hatched creature
// gets this one instead: it walks the floor and the tops of your windows,
// rests and potters about in its own way, and gets around with whatever its
// body is good at — cats and dogs jump up, spiders and centipedes walk up the
// sides of windows, snakes coil up the corners, human mixes climb, and
// anything with real wings flies. It sleeps in its house at night.
//
// The overlay (locin.js) owns the world (windows, furniture, mouse); it hands
// this brain a small host object and calls step/render each frame.
(() => {
'use strict';
const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a) * u, ease = (u) => u * u * (3 - 2 * u), frac = (v) => v - Math.floor(v);
const rand = (a, b) => a + Math.random() * (b - a), pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
function pickW(items) { const tot = items.reduce((a, it) => a + it[1], 0); if (tot <= 0) return null; let q = Math.random() * tot; for (const it of items) { q -= it[1]; if (q <= 0) return it; } return items[items.length - 1]; }
const rot = ([x, y], a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];

const BASE_K = { quad: .36, biped: .35, arach: .32, serpent: .34, centi: .26 };
const SPEED = { quad: 64, biped: 52, arach: 58, serpent: 42, centi: 46 };

function create(host, info) {
  const Bz = window.BEAST;
  const D = Bz.design(info.mix, info.seed, { outfit: info.outfit || null, tier: info.tier || undefined });
  if (info.skates) { D.skates = true; D.skateCol = (info.outfit && info.outfit.c1) || '#1f8f8c'; }
  const ab = Bz.abilities(D), plan = D.plan;
  const name = info.name || 'Your creature';
  // ---------------------------------------------------------------- body size (measured once from an idle drawing)
  const meas = (() => { const W = 900, H = 700, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); const d2 = Bz.design(info.mix, info.seed, { outfit: info.outfit || null, tier: info.tier || undefined }); d2.boost = 1;
    Bz.draw(g, d2, W / 2, H - 40, 1, { t: 1, mode: 'idle', ph: 0, noShadow: 1 }); const px = g.getImageData(0, 0, W, H).data; let x1 = W, y1 = H, x2 = 0, y2 = 0;
    for (let y = 0; y < H; y += 3) for (let x = 0; x < W; x += 3) if (px[(y * W + x) * 4 + 3] > 30) { x1 = Math.min(x1, x); x2 = Math.max(x2, x); y1 = Math.min(y1, y); y2 = Math.max(y2, y); }
    return { x1: x1 - W / 2, x2: x2 - W / 2, y1: y1 - (H - 40), y2: Math.max(0, y2 - (H - 40)) }; })();
  let sleepD = null; // its own copy, so the house view never disturbs the pose outside
  const P = {
    x: -60, y: host.world.floorY, t: [1, 0], n: [0, -1], tilt: 0, alpha: 1, plat: 'floor', winRef: null,
    act: null, queue: [], st: { t: 0, mode: 'idle' }, hidden: false, held: null, hearts: [], zs: [], box: null,
    lastThink: 0, bored: 0, energy: rand(.85, 1), born: Date.now(), seen: {}, recent: [], onWinSince: 0, homeAt: 0, away: null,
  };
  P.homeAt = host.T();
  const growth = () => 1;   // no growing up any more: its size is just the size slider
  const K = () => BASE_K[plan] * growth() * (host.petSize ? host.petSize() : 1);
  const H = () => -meas.y1 * K(), FRONT = () => meas.x2 * K(), BACK = () => -meas.x1 * K();
  const world = host.world, T = () => host.T();
  const face = () => ((P.t[1] * P.n[0] - P.t[0] * P.n[1]) >= 0 ? 1 : -1);   // which way it faces = handedness of its frame, so climbing a ladder or a wall never flips it
  const tt0 = (Q) => Q.t;
  const setFloorFrame = (f) => { P.t = [f, 0]; P.n = [0, -1]; };
  function segsOn(id) { return host.segs().filter((s) => s.id === id); }
  function segAt(id, x) { return host.segs().find((s) => s.id === id && x >= s.x1 - 4 && x <= s.x2 + 4) || null; }
  function rateFor(v) { const S = plan === 'quad' ? 190 * D.len * .15 : plan === 'biped' ? 26 : plan === 'arach' ? 150 * D.legL * .105 : 20; return v / (4 * S * K()); }
  function status(txt) { host.status && host.status(`${name} ${txt}`); }

  // ---------------------------------------------------------------- actions
  const A = (o) => Object.assign({ t: 0, start() {}, update() { return true; }, ground: true }, o);
  function walkTo(xFn, opts = {}) { let ph = 0; const v = (opts.speed || 1) * SPEED[plan] * (D.speedK || 1) * (.85 + growth() * .15);
    return A({ name: 'walk', update(dt) { const s = segAt(P.plat, P.x); if (!s && P.plat !== 'floor') { fall(0, 0); return true; }
      const lo = (s ? s.x1 : 0) + 10, hi = (s ? s.x2 : world.w) - 10, tx = opts.free ? xFn() : clamp(xFn(), lo, hi), d = tx - P.x;
      if (Math.abs(d) < 1.5) { P.st = { t: T(), mode: 'idle' }; return true; }
      const f = Math.sign(d); if (Math.abs(d) > 14 || f === face()) setFloorFrame(f); const mv = Math.min(Math.abs(d), v * dt); P.x += f * mv; ph += dt * rateFor(v);
      P.st = { t: T(), mode: 'walk', ph: frac(ph), squash: Math.sin(ph * Math.PI * 4) * .03 }; if (opts.check && !opts.check()) return true; return false; } }); }
  function idleA(beh, dur) { return A({ name: 'idle', update(dt) { this.t += dt; const u = clamp(this.t / dur, 0, 1), st = { t: T(), mode: beh, u, look: 0 };
      if (beh === 'look') { st.mode = 'idle'; const c = host.cursor(), near = Math.hypot(c.x - P.x, c.y - (P.y - H())) < 300; st.look = near ? clamp((c.x - P.x) * face() / 120, -1, 1) : (Math.sin(T() * 1.3) > .4 ? 1 : Math.sin(T() * 1.3) < -.4 ? -1 : 0); }
      if (beh === 'yawn') { st.mouth = 1.5 * Math.sin(Math.PI * u); st.squint = u > .25 && u < .8; st.mode = plan === 'quad' ? 'sit' : plan === 'biped' ? 'stretch' : 'idle'; st.u = u * .6; }
      if (beh === 'scratch') st.squint = true;
      if (beh === 'happy') { st.eyes = 'happy'; st.mouth = .7; if (!this.em) { this.em = 1; emote(Math.random() < .5 ? 'note' : 'spark', 1.4); } }
      if (beh === 'look' && !this.em && Math.random() < .004) { this.em = 1; emote(Math.random() < .5 ? 'note' : '?', 1.3); }
      if (beh === 'happy') st.mode = plan === 'quad' ? 'bow' : plan === 'biped' ? 'wave' : plan === 'arach' ? 'tap' : 'idle';
      if (beh === 'taste') { st.mode = 'idle'; st.tongue = Math.max(0, Math.sin(T() * 15)) * (u < .85 ? 1 : 0); }
      if (beh === 'tailchase') { st.mode = 'walk'; this.ph = (this.ph || 0) + dt * 2.6; st.ph = frac(this.ph); const N = Math.max(1, Math.round(dur * 1.1)), e = u < .5 ? 2 * u * u : 1 - 2 * (1 - u) * (1 - u); P.spinA = e * N * Math.PI * 2; st.eyes = 'happy'; }
      P.st = st; return this.t >= dur; } }); }
  function sleepA(dur) { return A({ name: 'sleep', sleeping: true, update(dt) { this.t += dt; P.st = { t: T(), mode: 'sleep' }; if (Math.floor(this.t / 1.3) !== Math.floor((this.t - dt) / 1.3)) P.zs.push({ x: P.x + face() * FRONT() * .6, y: P.y - H() * .7, t: 0 }); if (this.t > 2) P.energy = Math.min(1, P.energy + dt / 60); return this.t >= dur; } }); }
  // a jump from where it stands to (x1, y1) on plat1
  function jumpA(x1, y1, plat1, opts = {}) {
    return A({ name: 'jump', ground: false, start() { this.x0 = P.x; this.y0 = P.y; this.f = Math.sign(x1 - P.x) || face(); setFloorFrame(this.f); const dist = Math.hypot(x1 - P.x, y1 - P.y); this.dur = clamp(.35 + dist / 520, .45, 1.05); this.Hh = Math.max(24, (P.y - y1) + 30 + dist * .08); if (y1 > P.y) this.Hh = 26 + dist * .05; },
      update(dt) { this.t += dt; const tc = opts.noCrouch ? 0 : .42;
        if (this.t < tc) { const u = this.t / tc; P.st = { t: T(), mode: 'crouch', squash: .06 * Math.sin(Math.PI * u) + (u > .5 ? .02 * Math.sin(u * 34) : 0) }; return false; }
        const u = clamp((this.t - tc) / this.dur, 0, 1); P.plat = null;
        P.x = lerp(this.x0, x1, u); P.y = (1 - u) * this.y0 + u * y1 - 4 * this.Hh * u * (1 - u); P.tilt = lerp(-.38, .22, u);
        P.st = { t: T(), mode: 'air', airU: u, noShadow: 1, squash: u < .5 ? -.09 * (1 - u * 2) : .03, eyes: u > .2 && u < .8 && this.Hh > 120 ? 'sparkle' : undefined, mouth: this.Hh > 120 ? .7 * Math.sin(Math.PI * u) : 0 };
        if (u >= 1) { P.tilt = 0; P.plat = plat1; P.queue.unshift(landA(.12)); if (this.Hh > 120) { emote('spark', 1.2); mood('happy', 1.2, .6); } host.puff(P.x, P.y, 5, 14); return true; }
        return false; } }); }
  function landA(sq) { return A({ name: 'land', update(dt) { this.t += dt; const u = clamp(this.t / .3, 0, 1); P.st = { t: T(), mode: 'crouch', squash: sq * Math.sin(Math.PI * u) }; return u >= 1; } }); }
  function fall(vx, vy, toFloor) { P.queue = []; P.act = fallA(vx, vy, toFloor); P.act.start(); }
  function fallA(vx, vy, toFloor) { return A({ name: 'fall', ground: false, start() { P.plat = null; P.spine = null; P.swim = null; this.vx = vx; this.vy = vy; },
    update(dt) { this.vy = Math.min(this.vy + 1500 * dt, 1400); const y0 = P.y; P.x = clamp(P.x + this.vx * dt, 10, world.w - 10); this.vx *= .995; P.y += this.vy * dt; P.tilt = lerp(P.tilt, clamp(this.vx * .0008, -.4, .4), .1); setFloorFrame(this.vx < -20 ? -1 : this.vx > 20 ? 1 : face());
      P.st = { t: T(), mode: 'air', airU: this.vy < 0 ? .3 : .85, noShadow: 1 };
      if (this.vy > 0) { const land = host.segs().filter((s) => !(toFloor && s.id !== 'floor') && s.y >= y0 - 1 && s.y <= P.y + 1 && P.x >= s.x1 + 4 && P.x <= s.x2 - 4).sort((a, b) => a.y - b.y)[0] || (P.y >= world.floorY ? host.segs()[0] : null);
        if (land) { P.y = land.y; P.plat = land.id; P.tilt = 0; host.puff(P.x, P.y, this.vy > 600 ? 12 : 6, 18); P.queue.unshift(landA(this.vy > 700 ? .16 : .1)); if (this.vy > 900) P.queue.push(idleA('look', 1.2)); return true; } }
      return false; } }); }
  // walking up (or down) the side of a window: spiders, crabs, centipedes
  function wallA(w, side, up) { // side -1 = left edge, 1 = right edge
    const e = clamp(FRONT() * .55, 10, 30), v = SPEED[plan] * .85;
    return A({ name: 'wall', ground: false, start() { this.ph = 0; this.wx = side < 0 ? w.x : w.x + w.w; this.base = P.y; this.top = w.y; this.dir = -side; /* direction it faces when walking toward the wall */ this.stage = up ? 0 : 3; this.u = 0; },
      update(dt) { const W2 = host.winById(w.id); if (!W2) { fall(0, 0); return true; } this.wx = side < 0 ? W2.x : W2.x + W2.w; this.top = W2.y; this.ph += dt * rateFor(v); P.plat = null;
        const f = this.dir, sg = -f; // sg: which way the frame turns
        const setTF = (phi) => { P.t = rot([f, 0], sg * phi); P.n = rot([0, -1], sg * phi); };
        if (up) {
          if (this.stage === 0) { this.u += dt * v / (Math.PI / 2 * e) * .9; const p = Math.PI / 2 * ease(clamp(this.u, 0, 1)); P.x = this.wx - f * e * Math.cos(p); P.y = this.base - e * Math.sin(p); setTF(p); if (this.u >= 1) { this.stage = 1; } }
          else if (this.stage === 1) { P.x = this.wx; P.y -= v * dt; setTF(Math.PI / 2); if (P.y <= this.top + e) { P.y = this.top + e; this.stage = 2; this.u = 0; } }
          else { this.u += dt * v / (Math.PI / 2 * e) * .9; const q = Math.PI / 2 * ease(clamp(this.u, 0, 1)); P.x = this.wx + f * e * Math.sin(q); P.y = this.top + e * Math.cos(q); setTF(Math.PI / 2 - q); if (this.u >= 1) { P.plat = w.id; P.y = this.top; setFloorFrame(f); return true; } }
        } else { // down: from the top, head first over the edge, down the side, onto the floor or off the bottom
          const fd = -f; // walking toward the edge it faces outwards
          const setD = (phi) => { P.t = rot([fd, 0], fd * phi); P.n = rot([0, -1], fd * phi); };
          if (this.stage === 3) { this.u += dt * v / (Math.PI / 2 * e) * .9; const q = Math.PI / 2 * ease(clamp(this.u, 0, 1)); P.x = this.wx - fd * e * Math.cos(q); P.y = this.top + e * Math.sin(q); setD(q); if (this.u >= 1) this.stage = 4; }
          else if (this.stage === 4) { P.x = this.wx; P.y += v * dt; setD(Math.PI / 2); const bottom = W2.y + W2.h, fl = world.floorY; if (P.y >= Math.min(bottom, fl - e)) { if (bottom < fl - e * 1.5) { P.y = bottom; setFloorFrame(fd); P.x = this.wx + fd * 6; fall(fd * 30, 0); return true; } P.y = fl - e; this.stage = 5; this.u = 0; } }
          else { this.u += dt * v / (Math.PI / 2 * e) * .9; const q = Math.PI / 2 * ease(clamp(this.u, 0, 1)); P.x = this.wx + fd * e * (1 - Math.cos(q)); P.y = world.floorY - e * Math.cos(q); setD(Math.PI / 2 - q); if (this.u >= 1) { P.y = world.floorY; P.plat = 'floor'; setFloorFrame(fd); return true; } }
        }
        P.st = { t: T(), mode: 'walk', ph: frac(this.ph), noShadow: 1 }; return false; } }); }
  // hand-over-hand up the side of a window, then haul up onto the top
  function climbA(w, side) {
    return A({ name: 'climb', ground: false, start() { this.f = -side; setFloorFrame(this.f); this.c = 0; this.y0 = P.y; this.stage = 0; },
      update(dt) { const W2 = host.winById(w.id); if (!W2) { fall(0, 0); return true; } const wx = side < 0 ? W2.x : W2.x + W2.w, k = K(); P.plat = null;
        const reach = W2.y + H() * .8, step = 26 * k / .3;
        if (this.stage === 0) { this.c += dt / .7; P.x = wx - this.f * 8 * k / .3; P.y = this.y0 - step * (Math.floor(this.c) + ease(frac(this.c))); P.st = { t: T(), mode: 'climb', ph: this.c * .5, noShadow: 1 }; if (P.y <= reach) { this.stage = 1; this.t = 0; this.ym = P.y; } return false; }
        if (this.stage === 1) { this.t += dt; const u = ease(clamp(this.t / 1, 0, 1)); P.y = lerp(this.ym, W2.y + 20 * k / .3, u); P.st = { t: T(), mode: 'mantle', mantleU: u, handY: (W2.y - P.y) / k, noShadow: 1 }; if (this.t >= 1) { this.stage = 2; this.t = 0; this.xs = P.x; this.ys = P.y; } return false; }
        this.t += dt; const u = clamp(this.t / .4, 0, 1); P.x = lerp(this.xs, wx + this.f * 30, ease(u)); P.y = lerp(this.ys, W2.y, ease(u)) - Math.sin(Math.PI * u) * 14; P.st = { t: T(), mode: 'air', noShadow: 1 };
        if (u >= 1) { P.y = W2.y; P.plat = w.id; P.queue.unshift(landA(.08)); return true; } return false; } }); }
  // a snake coiling up (or down) the corner of a window, like Locin does
  function spiralA(w, side, up) {
    const k = K(), r = 13 * k / .3, pitch = 30 * k / .3, turn = Math.hypot(TAU * r, pitch), v = 46, bodyLen = (420 * D.len * .8 + 150 * D.neck) * k * 1.6;
    return A({ name: 'spiral', ground: false, start() { this.d = 0; this.f = -side; this.base = P.y - 10 * k / .3; this.x0 = P.x; },
      path(d, W2) { const X = side < 0 ? W2.x : W2.x + W2.w, f = this.f, topY = W2.y; const hTop = Math.max(10, (this.base - (topY + 6))) * turn / pitch;
        if (up) { const d0 = Math.abs((X - f * r) - this.x0); if (d < d0) return [this.x0 + f * d, this.base, 1]; const h = d - d0; if (h < hTop) { const th = Math.PI + h / turn * TAU; return [X + Math.cos(th) * r * f, this.base - h * pitch / turn, Math.sin(th)]; }
          const thE = Math.PI + hTop / turn * TAU, xe = X + Math.cos(thE) * r * f, ye = this.base - hTop * pitch / turn, q = h - hTop; return [xe + f * q, lerp(ye, topY - 9 * k / .3, clamp(q / 20, 0, 1)), 1]; }
        // down: along the top to the edge, then coil down, then away along the floor
        const fd = -f, d0 = Math.abs(X - this.x0); if (d < d0) return [this.x0 + fd * d, topY - 9 * k / .3, 1]; const h = d - d0, hBot = Math.max(10, (Math.min(W2.y + W2.h, world.floorY) - 10 - topY)) * turn / pitch;
        if (h < hBot) { const th = h / turn * TAU; return [X + Math.cos(th) * r * fd, topY + h * pitch / turn, Math.sin(th)]; }
        const q = h - hBot, thE = hBot / turn * TAU; return [X + Math.cos(thE) * r * fd + fd * q, Math.min(world.floorY - 10 * k / .3, topY + hBot * pitch / turn + q * .6), 1]; },
      update(dt) { const W2 = host.winById(w.id); if (!W2) { fall(0, 0); return true; } this.d += v * dt; P.plat = null;
        const pts = [], N = 80; for (let j = 0; j <= N; j++) pts.push(this.path(this.d - (1 - j / N) * bodyLen, W2));
        const hp = pts[N], a = pts[N - 8], ang = Math.atan2(hp[1] - a[1], hp[0] - a[0]);
        P.x = hp[0]; P.y = hp[1]; setFloorFrame(1); P.spine = { pts, ang, face: up ? this.f : -this.f, behind: pts.slice(0, Math.floor(N * .74)).filter((p) => p[2] < -.05), win: W2 };
        P.st = { t: T(), mode: 'walk', ph: 0, noShadow: 1 };
        const X = side < 0 ? W2.x : W2.x + W2.w, done = up ? (hp[1] <= W2.y - 8 * k / .3 && Math.abs(hp[0] - X) > 30) : (hp[1] >= world.floorY - 12 * k / .3 && Math.abs(hp[0] - X) > 50);
        if (done) { P.spine = null; P.y = up ? W2.y : world.floorY; P.plat = up ? w.id : 'floor'; setFloorFrame(up ? this.f : -this.f); P.x = hp[0]; return true; }
        return false; } }); }
  // flying from here to (x1, y1)
  function flyA(x1, y1, plat1) {
    return A({ name: 'fly', ground: false, start() { const x0 = P.x, y0 = P.y, mx = (x0 + x1) / 2, top = Math.max(world.topY + H() + 20, Math.min(y0, y1) - rand(60, 140)); this.pts = [[x0, y0], [lerp(x0, mx, .4), y0 - 70], [mx, top], [lerp(mx, x1, .6), top + 20], [x1 + (x0 < x1 ? 40 : -40), y1 - 30], [x1, y1]]; this.dur = clamp(Math.hypot(x1 - x0, y1 - y0) / 150 + 1.6, 2, 6.5); this.fp = 0; this.px = x0; this.py = y0; },
      update(dt) { this.t += dt; if (this.t < .3) { P.st = { t: T(), mode: 'crouch', squash: .06 * Math.sin(Math.PI * this.t / .3) }; return false; }
        const u = clamp((this.t - .3) / this.dur, 0, 1), Pp = this.pts, seg = u * (Pp.length - 1), j = Math.min(Pp.length - 2, Math.floor(seg)), f = seg - j;
        const cr = (q) => { const a = Pp[Math.max(0, j - 1)][q], b = Pp[j][q], c = Pp[j + 1][q], d = Pp[Math.min(Pp.length - 1, j + 2)][q]; return .5 * (2 * b + (-a + c) * f + (2 * a - 5 * b + 4 * c - d) * f * f + (-a + 3 * b - 3 * c + d) * f * f * f); };
        const x = cr(0), y = cr(1), vx = x - this.px, vy = y - this.py; this.px = x; this.py = y; P.x = x; P.y = y; P.plat = null; if (Math.abs(vx) > .2) setFloorFrame(Math.sign(vx));
        const climbing = vy < -.15, landing = u > .86; this.fp += dt * (climbing ? 4.4 : landing ? 3 : 2); const glide = !climbing && !landing && frac(u * 3.4) > .5;
        P.tilt = landing ? -.32 : clamp(vy * .1, -.35, .35);
        P.st = { t: T(), mode: 'fly', flap: landing ? Math.sin(this.fp * TAU) * .5 - .3 : glide ? -.24 : Math.sin(this.fp * TAU) * .7 - .1, legsDown: landing, noShadow: 1 };
        if (u >= 1) { P.tilt = 0; P.x = x1; P.y = y1; P.plat = plat1; P.queue.unshift(landA(.08)); return true; } return false; } }); }
  // into the house and out again
  function enterA(fid, sleep = false) { return A({ name: 'enter', update(dt) { this.t += dt; P.alpha = clamp(1 - this.t / .6, 0, 1); P.st = { t: T(), mode: 'walk', ph: frac(this.t * 1.5) }; if (this.t >= .6) { P.hidden = { fid, until: T() + (sleep ? rand(3600, 5400) : rand(15, 50)), sleep }; P.alpha = 0; return true; } return false; } }); }
  function exitA() { return A({ name: 'exit', start() { P.hidden = false; }, update(dt) { this.t += dt; P.alpha = clamp(this.t / .6, 0, 1); P.st = { t: T(), mode: 'walk', ph: frac(this.t * 1.5) }; P.x += face() * 20 * dt; return this.t >= .6; } }); }

  // ---------------------------------------------------------------- the playground
  // A path action: the creature's feet follow pt(d) (d = distance along the path, in screen px). Its frame turns with
  // the path so it walks up ladders, over the dome and down the chute; snakes drape their whole body along it.
  const SERP = () => plan === 'serpent';
  function pathA(name, pt, len, opts = {}) {
    return A({ name, ground: false, start() { this.d = 0; this.f = opts.face || face(); this.ph = 0; this.v = opts.v0 != null ? opts.v0 : opts.v; if (SERP() && !P.trail) P.trail = trailBehind(); },
      update(dt) { const acc = opts.acc || 0; this.v = Math.min(opts.vmax || 1e9, this.v + acc * dt); this.d = Math.min(len, this.d + this.v * dt); this.ph += dt * rateFor(Math.max(30, this.v));
        const p0 = pt(Math.max(0, this.d - 3)), p1 = pt(Math.min(len, this.d + 3)), [x, y] = pt(this.d); let tx = p1[0] - p0[0], ty = p1[1] - p0[1]; const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l;
        P.x = x; P.y = y; P.plat = null;
        if (opts.upright) { setFloorFrame(this.f); P.tilt = 0; } else { P.t = [tx, ty]; P.n = this.f > 0 ? [ty, -tx] : [-ty, tx]; if (opts.flip) P.n = [-P.n[0], -P.n[1]]; P.tilt = 0; }
        P.st = Object.assign({ t: T(), mode: 'walk', ph: frac(this.ph), noShadow: 1 }, opts.st ? opts.st(this.d / len, this) : {});
        if (SERP()) pushTrail(x, y);
        return this.d >= len; } }); }
  // snakes: their body is the last stretch of where their head has been
  function trailBehind() { const L = bodyLenS(), f = face(), out = []; for (let i = 20; i >= 0; i--) out.push([P.x - f * L * i / 20, P.y]); return out; }
  function bodyLenS() { return (420 * D.len * .8 + 150 * D.neck) * K() * 1.05; }
  function pushTrail(x, y) { const tr = P.trail || (P.trail = trailBehind()), q = tr[tr.length - 1]; if (Math.hypot(q[0] - x, q[1] - y) >= 2) tr.push([x, y]); else { q[0] = x; q[1] = y; }
    const L = bodyLenS(); let acc = 0; for (let i = tr.length - 1; i > 0; i--) { acc += Math.hypot(tr[i][0] - tr[i - 1][0], tr[i][1] - tr[i - 1][1]); if (acc > L) { tr.splice(0, i - 1); break; } }
    const N = 60, pts = []; let total = 0; const seg = []; for (let i = 1; i < tr.length; i++) { const d = Math.hypot(tr[i][0] - tr[i - 1][0], tr[i][1] - tr[i - 1][1]); seg.push(d); total += d; }
    for (let j = 0; j <= N; j++) { let want = total - L + L * j / N, i = 0; if (want < 0) { pts.push([tr[0][0] - (P.t[0] >= 0 ? 1 : -1) * -want * 0, tr[0][1]]); continue; } while (i < seg.length - 1 && want > seg[i]) { want -= seg[i]; i++; } const u = seg[i] ? want / seg[i] : 0; pts.push([lerp(tr[i][0], tr[i + 1] ? tr[i + 1][0] : tr[i][0], u), lerp(tr[i][1], tr[i + 1] ? tr[i + 1][1] : tr[i][1], u), 1]); }
    const a = pts[N - 6], b = pts[N]; P.spine = { pts, ang: Math.atan2(b[1] - a[1], b[0] - a[0]), face: face(), behind: [], win: null }; }
  function endSnake() { P.trail = null; P.spine = null; }
  // which playground pieces can it reach from where it is standing?
  function playable() {
    if (typeof FURNITURE === 'undefined') return [];
    return host.furn().filter((f) => FURNITURE[f.kind] && FURNITURE[f.kind].play && !f.drag && !f.drop).map((f) => ({ f, p: host.furnPos(f), G: pgGeo(f) })).filter(({ p }) => {
      if (!p) return false; const s = segAt(P.plat, P.x); return ab.fly || (s && Math.abs(s.y - p.y) < 8 && p.x >= s.x1 - 40 && p.x <= s.x2 + 40); });
  }
  const polyLen = (fn, n = 80) => { let L = 0, q = fn(0); for (let i = 1; i <= n; i++) { const r = fn(i / n); L += Math.hypot(r[0] - q[0], r[1] - q[1]); q = r; } return L; };
  const byLen = (fn, len) => (d) => fn(clamp(d / len, 0, 1));
  function planSlide({ f, p, G }) {
    const base = p.y, lx = p.x + G.ladder[0][0], top = [p.x + G.ladder[1][0], p.y + G.ladder[1][1]], deck = [p.x + G.deck[0], p.y + G.deck[1]], f0 = () => lx;
    const chute = (u) => { const [cx, cy] = G.chute(u); return [p.x + cx, p.y + cy]; }, cLen = polyLen((u) => chute(u * 1.15)), slideFn = byLen((u) => chute(u * 1.15), cLen);
    const hop = SERP() ? .2 : 1, sliding = (u) => ({ mode: plan === 'quad' ? 'sit' : plan === 'biped' ? 'crouch' : 'idle', squint: u > .2 && u < .9, mouth: u > .25 ? .9 : 0 });
    if (ab.fly && !SERP()) P.queue.push(flyA(deck[0], deck[1], null));
    else { const ladder = (d) => { const u = clamp(d / (base - top[1]), 0, 1); return [lerp(lx, top[0], u) - FRONT() * .15 * G.dir, lerp(base, top[1], u)]; };
      P.queue.push(walkTo(f0, { free: true }), idleA('look', .4), pathA('ladder', ladder, base - top[1], { v: SPEED[plan] * .55, face: G.dir, upright: plan === 'biped', st: plan === 'biped' ? (u, a) => ({ mode: 'climb', ph: a.d / 40 }) : null }),
        pathA('deck', (d) => [lerp(top[0], deck[0], d / 16), lerp(top[1], deck[1], d / 16)], 16, { v: 40, face: G.dir, upright: true })); }
    P.queue.push(idleA('look', .6), A({ name: 'ready', update() { setFloorFrame(G.dir); P.st = { t: T(), mode: plan === 'quad' ? 'bow' : plan === 'biped' ? 'wave' : 'idle', u: .5 }; this.t += 1 / 60; return this.t > .5; } }),
      pathA('slide', slideFn, cLen, { v0: 40, acc: 520, vmax: 560, face: G.dir, st: sliding }),
      A({ name: 'launch', start() { const v = 380; P.queue.unshift(fallA(v * .9 * G.dir, -140)); }, update() { return true; } }),
      idleA('happy', 1.4), A({ name: 'snake-done', update() { endSnake(); return true; } }));
    status('is going down the slide!');
  }
  function planDome({ f, p, G }) {
    const R = G.R, dir = P.x < p.x ? 1 : -1, arcW = (u) => { const [ax, ay] = G.arc(dir > 0 ? u : 1 - u), n = Math.hypot(ax, ay) || 1; return [p.x + ax, p.y + ay]; }, len = polyLen(arcW), over = byLen(arcW, len);
    const footX = p.x - dir * R;
    if (ab.fly && !SERP() && !ab.wallWalk && plan !== 'quad') { P.queue.push(flyA(p.x, p.y - R - 2, null), idleA('look', 2.2), idleA(plan === 'biped' ? 'wave' : 'look', 1.6), flyA(clamp(p.x + rand(140, 260) * pick([-1, 1]), 40, world.w - 40), p.y, P.plat)); status('perched on the dome'); return; }
    P.queue.push(walkTo(() => footX - dir * 10, { free: true }), idleA('look', .3));
    if (plan === 'arach' && D.mix.some((m) => m.a === 'spider')) { // spiders: over the top, then hang upside down inside
      P.queue.push(pathA('dome-up', over, len / 2, { v: SPEED[plan] * .6, face: dir }), pathA('drop-in', (d) => [p.x, p.y - R + d], 22, { v: 30, face: dir, flip: true, st: () => ({ mode: 'idle' }) }),
        A({ name: 'hang', update(dt) { this.t += dt; P.t = [-dir, 0]; P.n = [0, 1]; P.st = { t: T(), mode: this.t % 2.4 < 1.2 ? 'tap' : 'idle', noShadow: 1 }; return this.t > 4.5; } }),
        pathA('climb-out', (d) => [p.x, p.y - R + 22 - d], 22, { v: 30, face: dir }), pathA('dome-down', (d) => over(len / 2 + d), len / 2, { v: SPEED[plan] * .7, face: dir }));
    } else P.queue.push(pathA('dome', over, len, { v: SPEED[plan] * (SERP() ? .45 : .6), face: dir, st: (u) => (Math.abs(u - .5) < .04 && plan === 'biped' ? { mode: 'wave' } : {}) }));
    P.queue.push(walkTo(() => p.x + dir * (R + 30), { free: true }), A({ name: 'snake-done', update() { endSnake(); return true; } }), idleA('happy', 1.2));
    status(SERP() ? 'is slithering over the dome' : 'is climbing the dome');
  }
  function planSwing({ f, p, G }) {
    const i = f.swR && f.swR[0] ? 1 : f.swR && f.swR[1] ? 0 : Math.random() < .5 ? 0 : 1, sx = p.x + G.seats[i], seatY = p.y + G.bar + G.chain;
    P.queue.push(walkTo(() => sx - 40 * G.dir, { free: true }), idleA('look', .4), jumpA(sx, seatY - 4, null, { noCrouch: false }),
      A({ name: 'swing', start() { f.swR = f.swR || [0, 0]; f.swR[i] = 1; this.dur = rand(7, 12); },
        update(dt) { this.t += dt; f.swT = f.swT || [0, 0]; f.swT[i] = this.t < this.dur ? .75 : 0; const a = (f.sw && f.sw[i]) || 0, [x, y] = G.seat(i, a);
          P.x = p.x + x; P.y = p.y + y - 4; P.plat = null; setFloorFrame(G.dir); P.tilt = -a;
          const pump = Math.cos((f.swP ? f.swP[i] : 0)); P.st = { t: T(), mode: plan === 'quad' ? 'sit' : plan === 'biped' ? (pump > 0 ? 'crouch' : 'stretch') : 'idle', u: .5, squint: (f.swA ? f.swA[i] : 0) > .5, mouth: (f.swA ? f.swA[i] : 0) > .5 ? 1 : 0, noShadow: 1 };
          if (SERP()) { const L = bodyLenS(), sp = []; for (let j = 0; j <= 30; j++) { const u = j / 30; sp.push([P.x + G.dir * (-L * .25 + u * L * .4 * Math.cos(-a)), P.y + (1 - Math.sin(Math.PI * clamp(u * 1.2, 0, 1))) * L * .25 - u * 20, 1]); } P.spine = { pts: sp, ang: -1.2, face: G.dir, behind: [], win: null }; }
          if (this.t >= this.dur && (!f.swA || f.swA[i] < .12)) { f.swR[i] = 0; P.tilt = 0; P.spine = null; return true; } return false; } }),
      A({ name: 'hop-off', start() { P.queue.unshift(fallA(140 * G.dir, -220)); }, update() { return true; } }), idleA('happy', 1.4));
    status('is on the swings');
  }
  // ---------------------------------------------------------------- outdoors: trees, water, lamp posts and the rest
  const OP = (o, pt) => odPt(o.f, o.p, pt);   // local spot on a piece -> screen
  const climber = () => ab.climb || ab.wallWalk || ab.spiral;
  // straight up (or down) something tall, belly to it
  function poleA(name, x, y0, y1, side) { const L = Math.abs(y1 - y0); return pathA(name, (d) => [x, lerp(y0, y1, clamp(d / L, 0, 1))], L, { v: SPEED[plan] * (y1 < y0 ? .55 : .75), face: y1 < y0 ? -side : side, upright: plan === 'biped', st: plan === 'biped' ? (u, a) => ({ mode: 'climb', ph: a.d / 40 }) : null }); }
  function lineA(name, a, b, f, speed = .55) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return pathA(name, (d) => [lerp(a[0], b[0], d / L), lerp(a[1], b[1], d / L)], L, { v: SPEED[plan] * speed, face: f }); }
  // sitting up somewhere high, having a look around
  function perchA(x, y, dur, lookDir, opts = {}) { return A({ name: opts.name || 'perch', update(dt) { this.t += dt; P.x = x; P.y = y; P.plat = null; P.tilt = 0;
    setFloorFrame(this.t % 6 < 3 ? lookDir : -lookDir); P.st = Object.assign({ t: T(), mode: plan === 'quad' && this.t > 1 ? 'sit' : 'idle', look: Math.sin(this.t * .8) > .2 ? 1 : 0, noShadow: 1 }, opts.st ? opts.st(this.t) : {});
    if (!this.em && this.t > 1.2) { this.em = 1; emote(pick(['note', 'spark', '!']), 1.3); } return this.t > dur; } }); }
  // getting down from somewhere high: onto a nearby window, another tree, or back to the ground
  function offHigh(x, y, dir, down) {
    return A({ name: 'off-high', update() {
      const wins = (MAXJUMP || ab.fly) ? host.segs().filter((q) => q.id !== 'floor' && !q.furn && q.x2 - q.x1 > 80 && q.y < y + 80 && q.y > y - Math.min(MAXJUMP || 260, 220) && (q.x1 <= x && x <= q.x2 ? 0 : Math.min(Math.abs(q.x1 - x), Math.abs(q.x2 - x))) < 280) : [];
      const trees = (MAXJUMP > 200 || ab.fly) ? playable().filter((q) => (q.f.kind === 'tree' || q.f.kind === 'pine')).map((q) => ({ q, b: pick(FURNITURE[q.f.kind].geo.branches) })).map(({ q, b }) => ({ q, pt: OP(q, b) })).filter(({ pt }) => Math.abs(pt[0] - x) > 60 && Math.abs(pt[0] - x) < 340 && pt[1] > y - 160) : [];
      const r = Math.random();
      if (wins.length && r < .45) { const q = pick(wins), lx = clamp(x, q.x1 + 40, q.x2 - 40); P.queue.unshift(ab.fly && !MAXJUMP ? flyA(lx, q.y, q.id) : jumpA(lx, q.y, q.id), idleA('happy', 1)); P.seen[q.id] = T(); emote('!', .8); status('leapt onto a window!'); return true; }
      if (trees.length && r < .8) { const { q, pt } = pick(trees); P.queue.unshift(ab.fly && !MAXJUMP ? flyA(pt[0], pt[1], null) : jumpA(pt[0], pt[1], null), perchA(pt[0], pt[1], rand(3, 6), pt[0] < x ? -1 : 1), offHigh(pt[0], pt[1], pt[0] < x ? -1 : 1, null)); status('jumped across to another tree!'); return true; }
      if (ab.fly && !SERP()) { P.queue.unshift(flyA(clamp(x + dir * rand(80, 260), 40, world.w - 40), world.floorY, 'floor')); return true; }
      if (MAXJUMP && world.floorY - y <= MAXJUMP * 1.6 + 60) { P.queue.unshift(jumpA(clamp(x + dir * rand(70, 150), 30, world.w - 30), world.floorY, 'floor'), idleA('look', .6)); return true; }
      if (down) { P.queue.unshift(...down(), A({ name: 'ground', update() { P.plat = 'floor'; P.y = world.floorY; setFloorFrame(dir); endSnake(); return true; } })); return true; }
      P.queue.unshift(fallA(dir * 40, -60)); return true; } });
  }
  function planTree(o) {
    const G = FURNITURE[o.f.kind].geo, fl = o.f.flip === -1 ? -1 : 1, base = OP(o, [0, 0]), bi = Math.random() < .5 ? 0 : 1, tip = OP(o, G.branches[bi]), bdir = Math.sign(tip[0] - base[0]) || 1;
    const fork = OP(o, [G.branches[bi][0] * .12, G.branches[bi][1] + 26]), side = -bdir;
    if (ab.fly && !SERP()) P.queue.push(flyA(tip[0], tip[1], null));
    else if (MAXJUMP && base[1] - tip[1] <= MAXJUMP + 20) P.queue.push(walkTo(() => tip[0] + bdir * rand(70, 110), { free: true }), idleA('look', .5), jumpA(tip[0], tip[1], null));
    else if (climber()) P.queue.push(walkTo(() => base[0] + side * 22, { free: true }), idleA('look', .3), poleA('trunk', base[0] + side * 6, base[1], fork[1], side), lineA('branch', [base[0] + side * 6, fork[1]], tip, bdir));
    else { // can't get up: sniff round the roots and gaze up into the leaves
      P.queue.push(walkTo(() => base[0] + side * 34, { free: true }), idleA(plan === 'quad' ? 'sniff' : 'look', 1.6), A({ name: 'gaze', update(dt) { this.t += dt; setFloorFrame(bdir); P.st = { t: T(), mode: 'idle', look: 1, headYaw: 1.1, perk: 1 }; if (!this.em) { this.em = 1; emote('?', 1.2); } return this.t > 2; } }));
      status('is gazing up into the tree'); return; }
    P.queue.push(perchA(tip[0], tip[1], rand(5, 10), bdir), offHigh(tip[0], tip[1], bdir, climber() ? () => [lineA('branch-back', tip, [base[0] + side * 6, fork[1]], -bdir), poleA('trunk-down', base[0] + side * 6, fork[1], base[1], side)] : null));
    status('climbed the tree!');
  }
  function planLamp(o) {
    const G = FURNITURE[o.f.kind].geo, base = OP(o, [0, 0]), top = OP(o, G.top), side = P.x < base[0] ? -1 : 1;
    if (ab.fly && !SERP()) P.queue.push(flyA(top[0], top[1], null));
    else if (climber()) P.queue.push(walkTo(() => base[0] + side * 18, { free: true }), poleA('pole', base[0] + side * 4, base[1], top[1] + 14, side), lineA('over', [base[0] + side * 4, top[1] + 14], top, -side, .5));
    else { P.queue.push(walkTo(() => base[0] + side * 26, { free: true }), idleA(plan === 'quad' ? 'sniff' : 'look', 1.4), A({ name: 'gaze', update(dt) { this.t += dt; setFloorFrame(-side); P.st = { t: T(), mode: 'idle', look: 1, headYaw: 1, perk: 1 }; return this.t > 1.6; } })); status('is looking up at the street light'); return; }
    P.queue.push(perchA(top[0], top[1], rand(5, 9), -side), offHigh(top[0], top[1], side, climber() ? () => [poleA('pole-down', base[0] + side * 4, top[1] + 14, base[1], side)] : null)); status('is sitting on top of the street light');
  }
  // water: hop in, swim (only the top half shows), climb out and shake off
  function swimA(wy, x0, x1, laps) { const sink = () => H() * (SERP() ? .08 : plan === 'biped' ? .5 : .4);
    return A({ name: 'swim', ground: false, start() { this.d = 0; this.dir = Math.sign(x1 - x0) || 1; this.lap = 0; this.x = x0; P.swim = wy; host.puff(x0, wy, 10, 26); emote('!', .7); },
      update(dt) { this.t += dt; const v = SPEED[plan] * .55; this.x += this.dir * v * dt; if ((this.dir > 0 && this.x >= Math.max(x0, x1)) || (this.dir < 0 && this.x <= Math.min(x0, x1))) { this.lap++; if (this.lap >= laps) { P.swim = null; return true; } this.dir = -this.dir; }
        P.x = this.x; P.y = wy + sink() + Math.sin(this.t * 3.2) * 2; P.plat = null; setFloorFrame(this.dir); P.tilt = Math.sin(this.t * 3.2) * .03;
        P.st = { t: T(), mode: SERP() ? 'walk' : 'walk', ph: frac(this.t * .9), noShadow: 1, eyes: this.t > 1 ? 'happy' : undefined, mouth: .4 };
        if (Math.random() < dt * 4) host.puff(P.x - this.dir * FRONT() * .3, wy, 2, 10); return false; } }); }
  function shakeA() { return A({ name: 'shake', update(dt) { this.t += dt; const u = clamp(this.t / 1.1, 0, 1); P.st = { t: T(), mode: 'idle', squint: true, squash: Math.sin(this.t * 40) * .05 * (1 - u) }; P.tilt = Math.sin(this.t * 38) * .12 * (1 - u); if (Math.random() < dt * 20) host.puff(P.x + rand(-20, 20), P.y - H() * .6, 1, 30); if (u >= 1) { P.tilt = 0; return true; } return false; } }); }
  function planWater(o) {
    const G = FURNITURE[o.f.kind].geo, wy = OP(o, [0, G.water])[1], a = OP(o, [G.x1, 0])[0], b = OP(o, [G.x2, 0])[0], lo = Math.min(a, b), hi = Math.max(a, b), rimY = OP(o, [0, G.rim])[1];
    const from = Math.abs(P.x - lo) < Math.abs(P.x - hi) ? lo : hi, to = from === lo ? hi : lo, dir = Math.sign(to - from), out = to + dir * 50;
    if (o.f.kind === 'pool' && MAXJUMP && Math.random() < .7) { // the diving board!
      const [b0, b1] = G.board.map((q) => OP(o, q)), mid = (lo + hi) / 2, end = Math.abs(b0[0] - mid) < Math.abs(b1[0] - mid) ? b0 : b1, back = end === b1 ? b0 : b1, ddir = Math.sign(end[0] - back[0]) || 1;
      P.queue.push(walkTo(() => back[0] - ddir * 50, { free: true }), idleA('look', .4), jumpA(back[0], back[1], null), lineA('board', back, end, ddir, .6),
        A({ name: 'bounce', update(dt) { this.t += dt; const n = Math.floor(this.t / .42), u = frac(this.t / .42); P.x = end[0]; P.y = end[1] - (n < 2 ? Math.sin(Math.PI * u) * (10 + n * 10) : 0); P.st = { t: T(), mode: n < 2 ? 'air' : 'crouch', airU: .3, noShadow: 1, squash: n >= 2 ? .1 : 0 }; return this.t > .95; } }),
        A({ name: 'dive', ground: false, start() { this.x0 = P.x; this.y0 = P.y; this.x1 = lerp(lo, hi, ddir > 0 ? .35 : .65); },
          update(dt) { this.t += dt; const u = clamp(this.t / .9, 0, 1); P.x = lerp(this.x0, this.x1, u); P.y = lerp(this.y0, wy, u) - 4 * 90 * u * (1 - u); P.plat = null; P.tilt = lerp(-.5, 1.3, u); P.st = { t: T(), mode: 'air', airU: u, noShadow: 1, eyes: 'sparkle', mouth: .8 };
            if (u >= 1) { P.tilt = 0; host.puff(P.x, wy, 22, 40); emote('spark', 1.2); return true; } return false; } }),
        swimA(wy, lerp(lo, hi, ddir > 0 ? .35 : .65), ddir > 0 ? hi - 20 : lo + 20, 1));
      const ex = ddir > 0 ? hi + 30 : lo - 30; P.queue.push(jumpA(ex, world.floorY, 'floor'), shakeA(), idleA('happy', 1.2)); status('dived into the pool!'); return; }
    P.queue.push(walkTo(() => from - dir * 40, { free: true }), idleA(plan === 'quad' ? 'sniff' : 'look', .8), jumpA(from + dir * 24, wy + H() * (SERP() ? .08 : .4), null, { noCrouch: SERP() }), swimA(wy, from + dir * 24, to - dir * 24, Math.random() < .4 ? 3 : 1),
      A({ name: 'climb-out', update() { P.swim = null; return true; } }), jumpA(out, world.floorY, 'floor'), shakeA(), idleA('happy', 1.2));
    status(o.f.kind === 'pool' ? 'is swimming laps in the pool' : 'went for a swim in the lake');
  }
  function planBench(o) { const G = FURNITURE[o.f.kind].geo, s0 = OP(o, G.seat[0]), s1 = OP(o, G.seat[1]), sx = lerp(s0[0], s1[0], rand(.25, .75)), sy = s0[1], side = P.x < sx ? -1 : 1;
    if (MAXJUMP || ab.fly) P.queue.push(walkTo(() => sx + side * 60, { free: true }), jumpA(sx, sy, null));
    else if (climber()) P.queue.push(walkTo(() => sx + side * 30, { free: true }), lineA('onto', [sx + side * 30, world.floorY], [sx, sy], -side, .5));
    else { P.queue.push(walkTo(() => sx, { free: true }), idleA('sniff', 1.5)); return; }
    P.queue.push(A({ name: 'bench', update(dt) { this.t += dt; P.x = sx; P.y = sy; P.plat = null; setFloorFrame(-side); P.st = { t: T(), mode: plan === 'quad' ? 'sit' : plan === 'biped' ? 'crouch' : 'idle', squint: this.t > 3 && this.t < 7, noShadow: 1, look: this.t % 5 < 2 ? 1 : 0 }; return this.t > (this.d || (this.d = rand(6, 12))); } }),
      jumpA(clamp(sx - side * rand(70, 120), 30, world.w - 30), world.floorY, 'floor'));
    status('is relaxing on the bench'); }
  function planTramp(o) { const G = FURNITURE[o.f.kind].geo, c = OP(o, [0, G.bed[0][1]]), side = P.x < c[0] ? -1 : 1, f = o.f;
    if (!(MAXJUMP || ab.fly || climber())) { P.queue.push(walkTo(() => c[0] + side * 70, { free: true }), idleA('look', 1.2)); return; }
    P.queue.push(walkTo(() => c[0] + side * 90, { free: true }), idleA('look', .4), jumpA(c[0], c[1], null),
      A({ name: 'bounce', ground: false, start() { this.n = 3 + Math.floor(Math.random() * 3); this.i = 0; this.tt = 0; this.trick = null; },
        update(dt) { this.tt += dt; const hgt = 50 + this.i * 34, dur = .5 + this.i * .08, u = clamp(this.tt / dur, 0, 1); P.x = c[0]; P.y = c[1] - 4 * hgt * u * (1 - u); P.plat = null;
          f.dip = Math.max(0, 1 - u * 6) * 6 + Math.max(0, (u - .85) * 6) * 6;
          if (!this.trick) this.trick = this.i >= 2 ? pick(['spin', 'flip', 'spin', 'star']) : 'none';
          if (this.trick === 'spin') P.spinA = ease(u) * Math.PI * 2; if (this.trick === 'flip') P.tilt = -ease(u) * Math.PI * 2 * face(); else P.tilt = 0;
          P.st = { t: T(), mode: this.trick === 'star' && u > .2 && u < .8 ? 'wave' : 'air', airU: u, noShadow: 1, eyes: u > .2 && u < .8 ? 'sparkle' : 'happy', mouth: .7, squash: u < .08 || u > .92 ? .12 : -.06 };
          if (u >= 1) { this.i++; this.tt = 0; this.trick = null; P.tilt = 0; if (this.i >= this.n) { f.dip = 0; return true; } } return false; } }),
      jumpA(clamp(c[0] - side * rand(90, 150), 30, world.w - 30), world.floorY, 'floor'), idleA('happy', 1.4));
    status('is bouncing on the trampoline!'); }
  function planSmall(o) { // hydrant, bird bath, mailbox: have a sniff (and hop on top if it can)
    const k = o.f.kind, G = FURNITURE[k].geo, base = OP(o, [0, 0]), side = P.x < base[0] ? -1 : 1;
    P.queue.push(walkTo(() => base[0] + side * (FRONT() * .5 + 20), { free: true }), A({ name: 'sniff-' + k, update(dt) { this.t += dt; setFloorFrame(-side); P.st = { t: T(), mode: plan === 'quad' || plan === 'centi' ? 'sniff' : plan === 'serpent' ? 'idle' : 'idle', tongue: plan === 'serpent' ? Math.max(0, Math.sin(T() * 15)) : 0, look: k === 'birdbath' ? 0 : 1 };
      if (k === 'mailbox' && this.t > 1 && !this.f) { this.f = 1; o.f.flagUp = true; emote('!', 1); setTimeout(() => { o.f.flagUp = false; }, 6000); } return this.t > 1.8; } }));
    const top = k === 'birdbath' ? OP(o, G.bowl) : OP(o, G.top);
    if ((MAXJUMP || ab.fly) && Math.random() < .6) P.queue.push(ab.fly && !MAXJUMP ? flyA(top[0], top[1], null) : jumpA(top[0], top[1], null), perchA(top[0], top[1], rand(2.5, 5), -side, { st: k === 'birdbath' ? (t) => ({ mode: 'idle', squint: t % 1.4 < .5 }) : null }), jumpA(clamp(top[0] - side * rand(60, 110), 30, world.w - 30), world.floorY, 'floor'));
    P.queue.push(idleA('happy', 1)); status(k === 'hydrant' ? 'is checking out the fire hydrant' : k === 'birdbath' ? 'is having a drink at the bird bath' : 'is checking the mail');
  }
  function planPlay(only) {
    const opts = playable().filter((q) => !only || q.f.kind === only); if (!opts.length) return false;
    const pd = P.playDone || (P.playDone = {}), o = pickW(opts.map((q) => [q, 1 / (1 + Math.max(0, 3 - (T() - (pd[q.f.id] || -1e9)) / 120))]))[0], k = o.f.kind; pd[o.f.id] = T();
    if (k === 'slide') planSlide(o); else if (k === 'dome') planDome(o); else if (k === 'swings') planSwing(o);
    else if (k === 'tree' || k === 'pine') planTree(o); else if (k === 'lamppost') planLamp(o); else if (k === 'lake' || k === 'pool') planWater(o);
    else if (k === 'bench') planBench(o); else if (k === 'trampoline') planTramp(o); else if (k === 'hydrant' || k === 'birdbath' || k === 'mailbox') planSmall(o); else return false;
    return true;
  }

  // ---------------------------------------------------------------- skating (when it's wearing skates)
  function skateA() {
    const parab = (a, b, Hh, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u) - 4 * Hh * u * (1 - u)], kk = () => K() / .35;
    return A({ name: 'skate', ground: false,
      start() { this.dir = P.x < world.w / 2 ? 1 : -1; this.v = 0; this.pi = -1; this.ph = [['glide', rand(1.6, 2.4)], [pick(['spin', 'ollie', 'wheelie']), 0], ['glide', rand(1.4, 2.2)], ['grind?', 0], ['glide', rand(1.2, 2)], [pick(['spin', 'ollie', 'corkscrew', 'wheelie']), 0], ['glide', 1.2], ['stop', 1]]; P.sparks = P.sparks || []; setFloorFrame(this.dir); this.next(); status('is out skating!'); },
      next() { this.pi++; const ph = this.ph[this.pi]; if (!ph) { this.done = true; return; } let [k, d] = ph; this.t2 = 0; this.k = k;
        if (k === 'grind?') { const g = this.findGrind(); if (g) { this.g = g; this.k = 'up'; d = .65; } else { this.k = 'glide'; d = 1; } }
        this.d = d || { spin: 1.45, ollie: .75, corkscrew: 1.25, wheelie: 2 }[this.k] || 1; },
      findGrind() { const cands = host.segs().filter((g) => g.id !== 'floor' && !g.furn && g.y < P.y - 40 && g.y > P.y - 200 && g.x2 - g.x1 > 150), opts = [];
        cands.forEach((g) => [1, -1].forEach((dir) => { const ex = clamp(dir > 0 ? Math.max(g.x1 + 14, P.x + 80) : Math.min(g.x2 - 14, P.x - 80), g.x1 + 14, g.x2 - 14), d = (ex - P.x) * dir, left = dir > 0 ? g.x2 - ex : ex - g.x1; if (d > 40 && d < 520 && left > 120) opts.push({ g, ex, d: d + (dir === this.dir ? 0 : 120), dir }); }));
        const b = opts.sort((a, c) => a.d - c.d)[0]; if (!b) return null; if (b.dir !== this.dir) { this.dir = b.dir; setFloorFrame(this.dir); }
        return { id: b.g.id, x0: P.x, y0: P.y, ex: b.ex, ey: b.g.y, x2: b.dir > 0 ? b.g.x2 - 8 : b.g.x1 + 8 }; },
      spark(n) { for (let i = 0; i < n; i++) P.sparks.push({ x: P.x - this.dir * 10 * kk(), y: P.y, vx: -this.dir * rand(60, 220), vy: rand(-140, -30), t: 0, life: rand(.25, .5) }); },
      update(dt) {
        this.t2 += dt; const k = this.k, u = Math.min(1, this.t2 / this.d), st = { t: T(), mode: 'idle', noShadow: 0, squash: 0, lift: 0, eyes: undefined };
        const cruise = k === 'stop' ? 0 : k === 'wheelie' ? 70 : 150 * (.7 + .3 * kk()); this.v += (cruise - this.v) * (1 - Math.exp(-dt * (k === 'stop' ? 3 : 1.5)));
        P.spinA = null; P.tilt = 0;
        if (k !== 'up' && k !== 'grind' && k !== 'down') {
          P.x += this.v * this.dir * dt; if ((this.dir > 0 && P.x > world.w - 70) || (this.dir < 0 && P.x < 70)) { this.dir = -this.dir; setFloorFrame(this.dir); }
          const sg = segAt(P.plat, P.x); if (!sg) { fall(this.dir * 100, 0); return true; } P.y = sg.y;
          // pushing off now and then, leaning into it
          st.squash = Math.sin(this.t2 * 5) * .02; P.tilt = -.06 * (this.v / 150) + Math.sin(this.t2 * 2.2) * .04;
        }
        if (k === 'spin') { // wind up (a little crouch and counter-turn), whip round twice with a small hop, then settle with a wobble
          const w = .16, l = .86, sv = u < w ? 0 : u > l ? 1 : (u - w) / (l - w), e = sv < .5 ? 2 * sv * sv : 1 - 2 * (1 - sv) * (1 - sv);
          P.spinA = u < w ? -.22 * Math.sin(Math.PI / 2 * u / w) : -.22 * (1 - e) + e * Math.PI * 4;
          st.squash = u < w ? .12 * Math.sin(Math.PI / 2 * u / w) : u > l ? .1 * Math.sin(Math.PI * (u - l) / (1 - l)) : -.05 * Math.sin(Math.PI * sv);
          st.lift = u > w && u < l ? 22 * Math.sin(Math.PI * sv) : 0; P.tilt = u > w && u < l ? -.08 * Math.sin(Math.PI * sv) : 0;
          st.eyes = 'happy'; st.mouth = .7; if (u >= 1) { emote('spark', 1); this.spark(4); } }
        else if (k === 'ollie') { st.lift = 4 * 70 * u * (1 - u); P.tilt = -.25 * Math.sin(Math.PI * u); st.eyes = 'sparkle'; st.mouth = .6; if (u >= 1) host.puff(P.x, P.y, 8, 20); }
        else if (k === 'corkscrew') { const w = .14, sv = u < w ? 0 : (u - w) / (1 - w), e = sv * sv * (3 - 2 * sv); st.squash = u < w ? .14 * Math.sin(Math.PI / 2 * u / w) : sv > .9 ? .12 * Math.sin(Math.PI * (sv - .9) / .1) : -.06 * Math.sin(Math.PI * sv);
          st.lift = 4 * 100 * sv * (1 - sv); P.spinA = u < w ? -.22 * u / w : -.22 * (1 - e) + e * Math.PI * 2; P.tilt = Math.sin(Math.PI * sv) * .6; st.eyes = 'sparkle'; st.mouth = .8; if (u >= 1) { host.puff(P.x, P.y, 12, 26); emote('spark', 1.2); } }
        else if (k === 'wheelie') { P.tilt = -.38 * Math.min(1, u * 3) + Math.sin(this.t2 * 8) * (.05 + u * .08); st.eyes = u > .7 ? 'wide' : 'happy'; }
        else if (k === 'up') { const g = this.g, p = parab([g.x0, g.y0], [g.ex, g.ey], 70, u * u * (3 - 2 * u)); P.x = p[0]; P.y = p[1]; P.plat = null; P.tilt = -.25 * Math.sin(Math.PI * u); st.eyes = 'sparkle';
          if (u >= 1) { this.k = 'grind'; this.t2 = 0; this.d = Math.abs(g.x2 - g.ex) / 200; this.spark(10); emote('!', .8); } }
        else if (k === 'grind') { const g = this.g, sg = host.segs().find((q) => q.id === g.id); if (!sg) { fall(this.dir * 100, 0); return true; }
          P.y = sg.y; P.x = lerp(g.ex, g.x2, u); P.plat = null; P.tilt = .14 + Math.sin(this.t2 * 18) * .02; st.eyes = 'happy'; st.mouth = .8; if (Math.random() < dt * 30) this.spark(2);
          if (u >= 1) { this.k = 'down'; this.t2 = 0; this.d = .7; g.dx0 = P.x; g.dy0 = P.y; g.dx1 = clamp(P.x + this.dir * 90, 50, world.w - 50); } }
        else if (k === 'down') { const g = this.g, p = parab([g.dx0, g.dy0], [g.dx1, world.floorY], 40, u); P.x = p[0]; P.y = p[1]; P.tilt = .3 * Math.sin(Math.PI * u);
          if (u >= 1) { P.y = world.floorY; P.plat = 'floor'; host.puff(P.x, P.y, 14, 30); emote('spark', 1.2); this.k = 'glide'; this.t2 = 0; this.d = .01; } }
        P.st = st; if (plan === 'serpent') { st.mode = 'idle'; }
        if (this.t2 >= this.d && k !== 'up' && k !== 'grind' && k !== 'down') this.next();
        if (this.done) { P.tilt = 0; P.spinA = null; P.queue.unshift(idleA('happy', 1.6)); return true; }
        return false; } });
  }

  // ---------------------------------------------------------------- deciding what to do next
  const MAXJUMP = ab.bigJump ? 420 : ab.jump ? 150 : 0;
  function nearestIn(s, x, m = 30) { return clamp(x, s.x1 + m, s.x2 - m); }
  function upOptions() {
    const out = [], y0 = P.y, here = segAt(P.plat, P.x);
    for (const s of host.segs()) { if (s.id === 'floor' || s.furn || s.y >= y0 - 30 || s.x2 - s.x1 < 70) continue; const w = host.winById(s.id); if (!w) continue; const dh = y0 - s.y;
      if (ab.fly) out.push(['fly', 1.4, s]);
      if (MAXJUMP && dh <= MAXJUMP) out.push(['jump', 1.6, s]);
      if ((ab.wallWalk || ab.spiral || ab.climb) && P.plat === 'floor') { const bottom = w.y + w.h; if (bottom >= y0 - H() * .8) { if (s.leftCorner && w.x > 40) out.push([ab.spiral ? 'spiralL' : ab.wallWalk ? 'wallL' : 'climbL', 1.4, s, w]); if (s.rightCorner && w.x + w.w < world.w - 40) out.push([ab.spiral ? 'spiralR' : ab.wallWalk ? 'wallR' : 'climbR', 1.4, s, w]); } } }
    return out;
  }
  function planUp(o) {
    const [kind, , s, w] = o, f = (x) => () => x;
    if (kind === 'fly') { const x1 = nearestIn(s, P.x + rand(-80, 80)); P.queue.push(flyA(x1, s.y, s.id), idleA('look', 1.5)); status('flew up onto a window'); return; }
    if (kind === 'jump') { const here = segAt(P.plat, P.x) || host.segs()[0], leftEnd = P.x < (s.x1 + s.x2) / 2;
      let take = leftEnd ? s.x1 - rand(55, 90) : s.x2 + rand(55, 90); if (take < here.x1 + 20 || take > here.x2 - 20) take = leftEnd ? s.x2 + 70 : s.x1 - 70; take = clamp(take, here.x1 + 20, here.x2 - 20);
      const landX = take < s.x1 ? s.x1 + rand(30, 70) : take > s.x2 ? s.x2 - rand(30, 70) : nearestIn(s, take, 30);
      P.queue.push(walkTo(f(take)), idleA('look', .5), jumpA(landX, s.y, s.id), idleA('look', 1.4)); status('jumped up onto a window'); return; }
    const side = kind.endsWith('L') ? -1 : 1, wx = side < 0 ? w.x : w.x + w.w, approach = wx + side * (kind.startsWith('climb') ? 10 : FRONT() * .6 + 4);
    if (kind.startsWith('wall')) P.queue.push(walkTo(f(approach), { free: true }), idleA('look', .45), wallA(w, side, true), walkTo(f(nearestIn(s, wx - side * 70))), idleA('look', 1.2));
    if (kind.startsWith('climb')) P.queue.push(walkTo(f(approach), { free: true }), idleA('look', .3), climbA(w, side), idleA('look', 1.2));
    if (kind.startsWith('spiral')) P.queue.push(walkTo(f(wx + side * 60), { free: true }), spiralA(w, side, true), idleA('look', 1.6));
    status(kind.startsWith('spiral') ? 'is coiling up a window' : kind.startsWith('wall') ? 'is walking up a window' : 'is climbing a window');
  }
  function downOptions(s) {
    const out = [], w = host.winById(s.id); if (!w) return out;
    const lower = (x) => host.segs().filter((q) => q.y > s.y + 20 && x >= q.x1 + 20 && x <= q.x2 - 20).sort((a, b) => a.y - b.y)[0] || host.segs()[0];
    if (ab.fly) out.push(['fly', 1]);
    if (ab.jump) out.push(['jump', 2.6]);
    if (ab.wallWalk && (s.leftCorner || s.rightCorner)) out.push(['wall', 1.5]);
    if (ab.spiral && (s.leftCorner || s.rightCorner)) out.push(['spiral', 1.6]);
    if (!out.length) out.push(['drop', 1]);
    return out.map((o) => o.concat([w, lower]));
  }
  function planDown(o, s) {
    const [kind, , w, lower] = o, f = (x) => () => x, sides = [s.leftCorner && -1, s.rightCorner && 1].filter(Boolean), side = sides.length ? pick(sides) : (P.x - s.x1 < s.x2 - P.x ? -1 : 1);
    if (kind === 'fly') { const tx = clamp(P.x + rand(-300, 300), 40, world.w - 40), q = lower(tx); P.queue.push(flyA(tx, q.y, q.id), idleA('look', 1)); return; }
    if (kind === 'wall') { const wx = side < 0 ? w.x : w.x + w.w; P.queue.push(walkTo(f(wx - side * (FRONT() * .6 + 6))), wallA(w, side, false), idleA('look', .8)); return; }
    if (kind === 'spiral') { const wx = side < 0 ? w.x : w.x + w.w; P.queue.push(walkTo(f(wx - side * 50)), spiralA(w, side, false), idleA('look', 1)); return; }
    const edge = side < 0 ? s.x1 + 18 : s.x2 - 18, tx = clamp(edge + side * rand(60, 120), 30, world.w - 30), q = lower(tx);
    if (kind === 'jump') P.queue.push(walkTo(f(edge)), idleA('look', .4), jumpA(tx, q.y, q.id), idleA('look', 1));
    else P.queue.push(walkTo(f(edge)), { ...A({ name: 'stepoff', update() { fall(side * 60, -40); return true; } }) });
  }
  // ---------------------------------------------------------------- roofs: every house style has a roof line it can walk along
  // (points are relative to the house's foot, before its size/flip; the first point is the eave you get on at)
  const ROOFS = {
    cabin: { path: [[-102, -56], [-52, -112], [-6, -166], [6, -166], [58, -112], [118, -66]], sit: 2, need: 'jump' },
    ruin: { path: [[-66, -114], [0, -114], [60, -114], [114, -114]], sit: 1, need: 'jump' },
    burrow: { path: [[-150, -8], [-112, -58], [-72, -104], [-24, -134], [28, -146], [78, -130], [118, -92], [150, -42], [166, -6]], sit: 4, need: 'walk' },
    lookout: { path: [[-44, -272], [0, -272], [44, -272]], sit: 1, need: 'tower' },
  };
  function roofPlan() {
    const home = host.homeFurn(); if (!home || P.plat !== 'floor') return null; const hp = host.furnPos(home); if (!hp) return null;
    const R = ROOFS[(host.houseStyle && host.houseStyle()) || 'cabin'] || ROOFS.cabin, sc = home.scale || 1, fl = home.flip === -1 ? -1 : 1;
    const pts = R.path.map(([x, y]) => [hp.x + x * sc * fl, hp.y + y * sc]); if (fl < 0) pts.reverse();
    const eave = pts[0], climbs = ab.fly || ab.wallWalk || ab.spiral || ab.climb;
    if (R.need === 'tower' && !climbs) return null;
    if (R.need === 'jump' && !(ab.fly || climbs || (MAXJUMP && hp.y - eave[1] <= MAXJUMP + 10))) return null;
    return { home, hp, pts, sitI: fl < 0 ? R.path.length - 1 - R.sit : R.sit, R };
  }
  function planRoof(o) {
    const { pts, hp, sitI, R } = o, eave = pts[0], seat = pts[sitI], f = (x) => () => x;
    const along = (a, b) => { const seg = pts.slice(Math.min(a, b), Math.max(a, b) + 1); if (a > b) seg.reverse(); const L = []; let acc = 0; seg.forEach((q, i) => { if (i) acc += Math.hypot(q[0] - seg[i - 1][0], q[1] - seg[i - 1][1]); L.push(acc); });
      return [(d) => { let i = 1; while (i < seg.length - 1 && L[i] < d) i++; const u = clamp((d - L[i - 1]) / ((L[i] - L[i - 1]) || 1), 0, 1); return [lerp(seg[i - 1][0], seg[i][0], u), lerp(seg[i - 1][1], seg[i][1], u)]; }, acc]; };
    const side = eave[0] < hp.x ? -1 : 1;
    if (ab.fly && !SERP()) P.queue.push(flyA(seat[0], seat[1], null));
    else {
      if (R.need === 'walk') P.queue.push(walkTo(f(clamp(eave[0] + side * 24, 16, world.w - 16)), { free: true }));
      else if (MAXJUMP && hp.y - eave[1] <= MAXJUMP + 10 && R.need !== 'tower') P.queue.push(walkTo(f(clamp(eave[0] + side * rand(50, 80), 16, world.w - 16)), { free: true }), idleA('look', .4), jumpA(eave[0], eave[1], null));
      else { // up the wall of the house, belly to the wall
        const wx = eave[0], up = (d) => [wx, lerp(hp.y, eave[1], clamp(d / (hp.y - eave[1]), 0, 1))];
        P.queue.push(walkTo(f(wx + side * 26), { free: true }), idleA('look', .3), pathA('house-wall', up, hp.y - eave[1], { v: SPEED[plan] * .6, face: -side, upright: plan === 'biped', st: plan === 'biped' ? (u, a) => ({ mode: 'climb', ph: a.d / 40 }) : null }));
      }
      const [fn, len] = along(0, sitI); if (len > 2) P.queue.push(pathA('roof', fn, len, { v: SPEED[plan] * .55, face: -side }));
    }
    const lookDir = seat[0] < hp.x ? -1 : 1;
    P.queue.push(A({ name: 'perch', update(dt) { this.t += dt; P.x = seat[0]; P.y = seat[1]; P.plat = null; setFloorFrame(this.t < 2 ? -lookDir : lookDir); P.tilt = 0;
      P.st = { t: T(), mode: this.t > 1.5 && this.t < 5 && plan === 'quad' ? 'sit' : 'idle', look: Math.sin(this.t * .9) > .3 ? 1 : 0, noShadow: 1 }; if (!this.em && this.t > 1) { this.em = 1; emote(pick(['note', 'spark']), 1.4); } return this.t > (this.dur || (this.dur = rand(5, 10))); } }));
    // then off the roof: leap to a window if one is close enough, otherwise jump (or climb) down
    P.queue.push(A({ name: 'off-roof', update() { const wins = host.segs().filter((q) => q.id !== 'floor' && !q.furn && q.x2 - q.x1 > 80 && q.y < seat[1] + 60 && q.y > seat[1] - (MAXJUMP || 0) && Math.min(Math.abs(q.x1 - seat[0]), Math.abs(q.x2 - seat[0]), q.x1 <= seat[0] && seat[0] <= q.x2 ? 0 : 1e9) < 300);
      if ((MAXJUMP || ab.fly) && wins.length && Math.random() < .75) { const q = pick(wins), lx = clamp(seat[0], q.x1 + 40, q.x2 - 40); P.queue.unshift(ab.fly && !MAXJUMP ? flyA(lx, q.y, q.id) : jumpA(lx, q.y, q.id), idleA('happy', 1.2)); emote('!', .8); P.seen[q.id] = T(); status('leapt from the roof onto a window!'); }
      else if (ab.fly && !SERP()) P.queue.unshift(flyA(clamp(seat[0] + rand(-260, 260), 40, world.w - 40), world.floorY, 'floor'));
      else if (MAXJUMP) { const tx = clamp(seat[0] + lookDir * rand(90, 170), 30, world.w - 30); P.queue.unshift(jumpA(tx, world.floorY, 'floor'), idleA('look', .6)); }
      else { const [fn, len] = along(sitI, 0), wx = pts[0][0], down = (d) => [wx, lerp(pts[0][1], hp.y, clamp(d / (hp.y - pts[0][1]), 0, 1))]; P.queue.unshift(pathA('roof-back', fn, len, { v: SPEED[plan] * .55, face: side }), pathA('house-down', down, hp.y - pts[0][1], { v: SPEED[plan] * .7, face: side }), A({ name: 'ground', update() { P.plat = 'floor'; P.y = world.floorY; setFloorFrame(side); endSnake(); return true; } })); }
      return true; } }));
    status('climbed up onto the roof');
  }
  // window to window: a running leap across the gap
  function hopOptions(s) {
    if (!(MAXJUMP || ab.fly) || P.plat === 'floor') return [];
    return host.segs().filter((q) => q.id !== 'floor' && !q.furn && q.id !== s.id && q.x2 - q.x1 > 80 && q.y > s.y - (MAXJUMP ? Math.min(MAXJUMP, 200) : 260) && q.y < s.y + 320).map((q) => { const gap = q.x1 > s.x2 ? q.x1 - s.x2 : s.x1 > q.x2 ? s.x1 - q.x2 : 0; return [q, gap]; }).filter(([q, gap]) => gap < (ab.fly ? 500 : MAXJUMP > 200 ? 340 : 160));
  }
  function planHop(s, q) {
    const right = (q.x1 + q.x2) / 2 > (s.x1 + s.x2) / 2, edge = right ? s.x2 - 16 : s.x1 + 16, lx = right ? clamp(Math.max(q.x1 + 40, edge + 60), q.x1 + 30, q.x2 - 30) : clamp(Math.min(q.x2 - 40, edge - 60), q.x1 + 30, q.x2 - 30);
    P.queue.push(walkTo(() => edge, { speed: 1.4 }), idleA('look', .35), ab.fly && !MAXJUMP ? flyA(lx, q.y, q.id) : jumpA(lx, q.y, q.id), idleA('happy', .9));
    const isNew = !P.seen[q.id]; P.seen[q.id] = T(); if (isNew) P.queue.push(A({ name: 'yay', update() { emote('spark', 1.2); mood('happy', 1.4, .7); return true; } }));
    status('leapt across to another window!');
  }
  // peering over the edge of a window
  function planPeek(s) {
    const right = Math.random() < .5, ex = right ? s.x2 - FRONT() * .5 - 6 : s.x1 + FRONT() * .5 + 6;
    P.queue.push(walkTo(() => ex, { speed: .8 }), A({ name: 'peek', update(dt) { this.t += dt; setFloorFrame(right ? 1 : -1); const u = clamp(this.t / 2.4, 0, 1);
      P.st = { t: T(), mode: plan === 'quad' ? 'sniff' : 'idle', look: -1, squash: .04 * Math.sin(Math.PI * u), perk: 1, headYaw: 1 }; if (!this.em && this.t > .8) { this.em = 1; emote(Math.random() < .6 ? '?' : '!', 1); } return this.t > 2.4; } }), idleA('look', .6));
    status('is peeking over the edge');
  }
  // the zoomies: a burst of happy sprinting
  function planZoomies(s) {
    const lo = s.x1 + 30, hi = s.x2 - 30; if (hi - lo < 200) return false;
    let x = P.x; const legs = 2 + Math.floor(Math.random() * 3);
    for (let i = 0; i < legs; i++) { const tx = i % 2 === 0 ? (x < (lo + hi) / 2 ? rand(hi - 120, hi) : rand(lo, lo + 120)) : clamp(x + rand(-200, 200), lo, hi); x = tx; P.queue.push(walkTo(() => tx, { speed: rand(2.2, 2.8) })); }
    P.queue.push(idleA('happy', 1)); mood('happy', 3, .8); status('has the zoomies!'); return true;
  }
  // a nose-down potter: little walks with sniffing stops
  function planSniff(s) {
    let x = P.x; const n = 2 + Math.floor(Math.random() * 2);
    for (let i = 0; i < n; i++) { const tx = clamp(x + rand(-1, 1) * rand(50, 150), s.x1 + 20, s.x2 - 20); x = tx; P.queue.push(walkTo(() => tx, { speed: .6 }), idleA(plan === 'quad' || plan === 'centi' ? 'sniff' : plan === 'serpent' ? 'taste' : 'look', rand(.9, 1.6))); }
    status('is sniffing around');
  }
  // How it decides what to do: always exploring. It remembers what it did recently and goes for something it
  // hasn't done in a while; the swings, slide and house are occasional treats. Sleep comes last: only when it's
  // properly tired (a couple of hours of play) or it's late at night, and then it goes down for at least an hour.
  function think() {
    const s = segAt(P.plat, P.x) || (P.plat === 'floor' ? host.segs()[0] : null);
    if (!s) { fall(0, 0); return; }
    const home = host.homeFurn(), quiet = host.quiet(), hr = new Date().getHours(), bedtime = hr >= 23 || hr < 6, tired = P.energy < .15;
    if (quiet && home) { goHome(s, home, true); return; }
    if ((tired || bedtime) && P.plat !== 'floor') { const d = downOptions(s); if (d.length) { planDown(pickW(d), s); status('is heading down, getting sleepy'); return; } }
    if ((tired || bedtime) && home) { goHome(s, home, false); return; }
    if (tired || bedtime) { P.queue.push(idleA('yawn', 1.6), sleepA(rand(3600, 5400)), idleA('yawn', 1.4), A({ name: 'rested', update() { P.energy = 1; return true; } })); status('is having a long sleep'); return; }
    const now = T(), done = P.done || (P.done = {}), fresh = (k, cd) => clamp((now - (done[k] ?? -1e9)) / cd, 0, 1);
    const menu = Bz.idleMenu(D), onFloor = P.plat === 'floor';
    const ups = upOptions(), downs = !onFloor ? downOptions(s) : [], onWin = !onFloor ? now - P.onWinSince : 0, hops = hopOptions(s), roof = onFloor ? roofPlan() : null;
    const freshUps = ups.filter((o) => !(P.seen[o[2].id] && now - P.seen[o[2].id] < 150)), freshHops = hops.filter(([q]) => !(P.seen[q.id] && now - P.seen[q.id] < 120));
    const opts = [['trot', 1.5], ['sniff', 1], ['idle', .6]];
    if (s.x2 - s.x1 > 260) opts.push(['zoom', .7 * fresh('zoom', 50)]);
    if (!onFloor) opts.push(['peek', 1.3 * fresh('peek', 25)]);
    if (ups.length) opts.push(['up', (onFloor ? 3.6 : 2.2) * (freshUps.length ? 1.6 : .6)]);
    if (hops.length) opts.push(['hop', 2.6 * (freshHops.length ? 1.5 : .7)]);
    if (downs.length) opts.push(['down', .8 + Math.min(3, onWin / 10)]);
    if (roof) opts.push(['roof', 1.8 * fresh('roof', 70)]);
    if (playable().length) opts.push(['play', .9 * fresh('play', 100)]);
    const locinHere = !!(host.locin && host.locin());
    if (home && onFloor && !locinHere) opts.push(['visit', .25 * fresh('visit', 420)]);
    if (D.skates && onFloor && !host.torchLit()) opts.push(['skate', 1.3 * fresh('skate', 80)]);
    const c = host.cursor(); if (Math.hypot(c.x - P.x, c.y - P.y + H()) < 220) opts.push(['cursor', 2]);
    const lo = host.locin && host.locin(); if (lo && onFloor && lo.plat === 'floor') opts.push(['locin', 3.2]);
    const pals = host.others ? host.others().filter((q) => q.plat === 'floor') : []; if (pals.length && onFloor) opts.push(['friend', 2.6 * fresh('friend', 20)]);
    if (!info.visitor && onFloor && host.canTravel && host.canTravel() && !locinHere && now - P.homeAt > 240) opts.push(['travel', .5 * fresh('travel', 900)]);
    if (info.visitor && onFloor && now - P.homeAt > info.visitor.stay) { opts.length = 0; opts.push(['goHome', 1]); }
    // don't do the same thing over and over
    opts.forEach((o) => { const n = P.recent.filter((r) => r === o[0]).length; o[1] *= Math.pow(.35, n); });
    const choice = P.force && (P.force === 'travel' || P.force === 'goHome' || opts.some((o) => o[0] === P.force)) ? P.force : (pickW(opts) || ['trot'])[0]; P.force = null;
    P.recent.push(choice); if (P.recent.length > 4) P.recent.shift(); done[choice] = now;
    if (choice === 'trot') { const far = rand(1, 1.8), tx = clamp(P.x + (Math.random() < .5 ? -1 : 1) * rand(160, 480) * far, s.x1 + 20, s.x2 - 20); P.queue.push(walkTo(() => tx, { speed: rand(1, 1.5) })); if (Math.random() < .5) P.queue.push(idleA('look', rand(.5, 1.1))); status('is exploring…'); }
    else if (choice === 'sniff') planSniff(s);
    else if (choice === 'zoom') { if (!planZoomies(s)) planSniff(s); }
    else if (choice === 'peek') planPeek(s);
    else if (choice === 'idle') { const m = pickW(menu.filter((x) => x[0] !== 'yawn').map((x) => [x, x[1]]))[0]; P.queue.push(idleA(m[0], m[2] + rand(0, .6)), idleA('look', rand(.5, 1.2))); status(m[0] === 'look' ? 'is looking around' : 'is hanging out'); }
    else if (choice === 'up') { const o = pickW((freshUps.length ? freshUps : ups).map((q) => [q, q[1]]))[0]; const isNew = !P.seen[o[2].id]; P.seen[o[2].id] = now; planUp(o); if (isNew) P.queue.push(A({ name: 'yay', update() { emote('spark', 1.2); mood('happy', 1.4, .7); return true; } }), idleA('happy', 1)); }
    else if (choice === 'hop') { const q = pick(freshHops.length ? freshHops : hops)[0]; planHop(s, q); }
    else if (choice === 'down') { planDown(pickW(downs), s); status('is jumping down'); }
    else if (choice === 'roof') planRoof(roof);
    else if (choice === 'skate') { P.lastSkate = now; P.queue.push(skateA()); }
    else if (choice === 'play') { if (!planPlay()) planSniff(s); }
    else if (choice === 'visit') { const hp = host.furnPos(home); if (hp) { P.queue.push(walkTo(() => hp.x), enterA(home.id, false)); status('popped home for a bit'); } }
    else if (choice === 'locin') { const side = P.x < lo.x ? -1 : 1, near = clamp(lo.x + side * rand(80, 140), s.x1 + 20, s.x2 - 20);
      if (Math.random() < .4) { P.queue.push(walkTo(() => near, { speed: 2 }), A({ name: 'chase', update(dt) { this.t += dt; const L2 = host.locin(); if (!L2) return true; const tx = L2.x + (P.x < L2.x ? -90 : 90); if (Math.abs(tx - P.x) > 6) { setFloorFrame(Math.sign(tx - P.x)); P.x += Math.sign(tx - P.x) * Math.min(Math.abs(tx - P.x), SPEED[plan] * 2.2 * dt); } P.st = { t: T(), mode: 'walk', ph: frac(this.t * 3), eyes: 'happy', mouth: .6 }; return this.t > 4; } }), idleA('happy', 1.4)); status('is chasing Locin around!'); }
      else { P.queue.push(walkTo(() => near, { speed: 1.6 }), A({ name: 'greet', update(dt) { this.t += dt; const L2 = host.locin(); if (L2) setFloorFrame(L2.x > P.x ? 1 : -1); P.st = { t: T(), mode: this.t < 1.2 ? (plan === 'quad' ? 'sniff' : 'idle') : plan === 'quad' ? 'bow' : plan === 'biped' ? 'wave' : 'idle', eyes: this.t > 1.2 ? 'happy' : undefined, mouth: .5, perk: 1 }; if (!this.em && this.t > 1.2) { this.em = 1; emote('heart', 1.6); } return this.t > 3; } })); status('is saying hi to Locin'); } }
    else if (choice === 'friend') { const q = pick(pals), side = P.x < q.x ? -1 : 1, near = clamp(q.x + side * rand(70, 120), s.x1 + 20, s.x2 - 20);
      P.queue.push(walkTo(() => near, { speed: 1.6 }), A({ name: 'greet', update(dt) { this.t += dt; setFloorFrame(q.x > P.x ? 1 : -1); P.st = { t: T(), mode: this.t < 1.2 ? (plan === 'quad' ? 'sniff' : 'idle') : plan === 'quad' ? 'bow' : plan === 'biped' ? 'wave' : 'idle', eyes: this.t > 1.2 ? 'happy' : undefined, mouth: .5, perk: 1 }; if (!this.em && this.t > 1.2) { this.em = 1; emote('heart', 1.6); } return this.t > 3; } }));
      if (Math.random() < .5 && planZoomies(s)) {} status(info.visitor ? 'is playing with a new friend' : `is playing with ${q.name || 'a visitor'}`); }
    else if (choice === 'travel' || choice === 'goHome') { const side = P.x < world.w / 2 ? 'left' : 'right', edge = side === 'left' ? -FRONT() - 70 : world.w + FRONT() + 70;
      P.queue.push(walkTo(() => (side === 'left' ? 40 : world.w - 40), { free: true, speed: 1.2 }), idleA('look', 1.2), walkTo(() => edge, { free: true, speed: 1.3 }),
        A({ name: 'off-screen', start() { this.ans = null; if (info.visitor) { this.ans = 'gone'; host.visitorLeave(side); return; } host.travel(side, (ok, to) => { this.ans = ok ? 'ok' : 'no'; this.to = to; }); },
          update() { P.st = { t: T(), mode: 'idle' }; if (this.ans === 'ok') { P.away = { since: T(), side }; P.queue = []; status(`went off to explore another computer${this.to ? ' in ' + this.to : ''}…`); return true; }
            if (this.ans === 'no') { setFloorFrame(side === 'left' ? 1 : -1); P.queue.unshift(walkTo(() => (side === 'left' ? rand(140, 320) : world.w - rand(140, 320)), { free: true }), idleA('look', 1)); return true; } return this.ans === 'gone'; } }));
      status(info.visitor ? 'is heading home' : 'is off to see what’s out there'); }
    else if (choice === 'cursor') { setFloorFrame(c.x >= P.x ? 1 : -1); P.queue.push(idleA('look', 1.4), idleA(plan === 'biped' ? 'wave' : plan === 'quad' ? 'bow' : plan === 'arach' ? 'tap' : 'taste', 1.6)); }
  }
  function goHome(s, home, quiet) {
    const hp = host.furnPos(home); if (!hp) return;
    if (P.plat !== 'floor') { const d = downOptions(s); if (d.length) planDown(pickW(d), s); return; }
    P.queue.push(walkTo(() => hp.x), enterA(home.id, !quiet)); status(quiet ? 'went home for quiet hours' : 'went home for a long sleep');
  }

  // ---------------------------------------------------------------- per frame
  let lastWin = null;
  function step(dt) {
    if (P.away) { P.box = null; if (T() - P.away.since > 1800) comeHome(P.away.side, ''); return; }
    for (const h of P.hearts) { h.t += dt; h.y -= 28 * dt; h.x += h.vx * dt; } P.hearts = P.hearts.filter((h) => h.t < 1.6);
    for (const z of P.zs) { z.t += dt; z.y -= 14 * dt; z.x += Math.sin(z.t * 3) * 6 * dt; } P.zs = P.zs.filter((z) => z.t < 2.6);
    if (P.held) return;
    if (!P.hidden && !(P.act && P.act.sleeping)) P.energy = Math.max(0, P.energy - dt / 9000);
    if (P.plat && P.plat !== 'floor') { if (!P.onWin) { P.onWin = true; P.onWinSince = T(); } } else P.onWin = false;
    if (P.hidden) { const hf = host.furn().find((f) => f.id === P.hidden.fid), hp = hf && host.furnPos(hf);
      if (!hp) { P.hidden = false; P.alpha = 1; fall(0, -100); }
      else { P.x = hp.x; P.y = hp.y; P.plat = 'floor'; if (Math.floor(T() / 1.6) !== Math.floor((T() - dt) / 1.6)) P.zs.push({ x: hp.x + 10, y: hp.y - 70, t: 0 });
        if (T() > P.hidden.until && !host.quiet()) { if (P.hidden.sleep) P.energy = 1; setFloorFrame(Math.random() < .5 ? 1 : -1); P.act = exitA(); P.act.start(); status('woke up and came outside'); } }
      if (!P.act) return;
    }
    // ride along with the window it's standing on
    if (P.plat && P.plat !== 'floor' && !String(P.plat).startsWith('f:')) { const w = host.winById(P.plat);
      if (!w) { fall(0, 0); }
      else { if (lastWin && lastWin.id === w.id) { P.x += w.x - lastWin.x; P.y += w.y - lastWin.y; } lastWin = { id: w.id, x: w.x, y: w.y }; if (!segAt(P.plat, P.x)) fall(0, 0); else P.y = w.y; } }
    else lastWin = null;
    if (P.plat === 'floor') P.y = world.floorY;
    if (!P.act) { if (!P.queue.length) think(); P.act = P.queue.shift(); if (P.act) P.act.start(); }
    P.spinA = null;
    if (P.act) { const a = P.act, done = a.update(dt); a.t = a.t || 0; if (done && P.act === a) P.act = null; }
    if (P.y > world.h + 100 || P.x < -300 || P.x > world.w + 300) { P.x = clamp(P.x, 40, world.w - 40); P.y = -20; fall(0, 0); }
  }
  // world-space corners of its box
  function box() {
    const k = K(), pts = [[meas.x1, meas.y1], [meas.x2, meas.y1], [meas.x1, meas.y2], [meas.x2, meas.y2]].map(([x, y]) => [x * k, y * k]);
    const tx = P.t, nx = P.n; let x1 = 1e9, y1 = 1e9, x2 = -1e9, y2 = -1e9;
    pts.forEach(([lx, ly]) => { const wx = P.x + lx * tx[0] - ly * nx[0], wy = P.y + lx * tx[1] - ly * nx[1]; x1 = Math.min(x1, wx); x2 = Math.max(x2, wx); y1 = Math.min(y1, wy); y2 = Math.max(y2, wy); });
    return { x1, y1, x2, y2 };
  }
  let off = null;
  function render(ctx, dt) {
    for (const z of P.zs) drawZ(ctx, z.x, z.y, .8 + z.t * .3, Math.min(1, 2.6 - z.t));
    if (P.away || (P.hidden && !P.act)) { P.box = null; return; }
    const k = K(), st = Object.assign({}, P.st, { t: T(), dt });
    // ---- the things that make it feel alive (like Locin): how hard it's being shoved, a proper turn-around,
    // eyes and ears that follow you, and a face that shows how it feels
    const M = P.motion || (P.motion = { px: P.x, py: P.y, vx: 0, vy: 0, ax: 0, ay: 0, fs: face(), turnT: 0, lastFace: face(), emotes: [], perk: 0 });
    if (dt > 0) { const vx = (P.x - M.px) / dt, vy = (P.y - M.py) / dt, jump = Math.hypot(P.x - M.px, P.y - M.py) > 200;
      if (!jump) { const ax = (vx - M.vx) / dt, ay = (vy - M.vy) / dt, f = 1 - Math.exp(-dt * 30); M.ax += (ax - M.ax) * f; M.ay += (ay - M.ay) * f; M.vx = vx; M.vy = vy; } else { M.vx = M.vy = M.ax = M.ay = 0; }
      M.px = P.x; M.py = P.y; }
    const fw = face(), inv = 1 / Math.max(.15, k);
    st.ax = (M.ax * tt0(P)[0] + M.ay * tt0(P)[1]) * inv; st.ay = (M.ax * P.n[0] + M.ay * P.n[1]) * -inv;
    // turning round: it really rotates (through facing you) on a smooth spring. If it changes its mind halfway,
    // the turn just carries on from where it is, so a quick left-right never pops or flickers.
    if (fw !== M.lastFace) { M.ty = Math.PI - (M.ty || 0); M.tv = -(M.tv || 0); M.lastFace = fw; }
    if (dt > 0) { const w = 12, n = Math.max(1, Math.ceil(dt / .01)), h = dt / n; for (let i = 0; i < n; i++) { M.tv = (M.tv || 0) + (-w * w * (M.ty || 0) - 2 * w * (M.tv || 0)) * h; M.ty = (M.ty || 0) + M.tv * h; } if (Math.abs(M.ty) < .004 && Math.abs(M.tv) < .05) { M.ty = 0; M.tv = 0; } }
    let turnLift = 0; st.yaw = M.ty || 0; if (st.yaw) { const m = Math.sin(clamp(Math.abs(st.yaw), 0, Math.PI)); st.squash = (st.squash || 0) + m * .05; turnLift = m * 9 * k / .3; }
    if (P.spinA != null) st.yaw = P.spinA;
    { const dy = st.yaw - (M.pyaw ?? st.yaw), v = dt > 0 && Math.abs(dy) < 2.5 ? dy / dt : 0; M.yawV = (M.yawV || 0) + (v - (M.yawV || 0)) * (1 - Math.exp(-dt * 18)); M.pyaw = st.yaw; st.yawV = M.yawV; }
    // looking at you, and ears perking up when the cursor comes close
    const c = host.cursor(), dx = c.x - P.x, dy = c.y - (P.y - H()), near = Math.hypot(dx, dy) < 260 && !P.held;
    if (st.look == null || st.look === 0) st.look = near ? clamp(dx * fw / 90, -1, 1) : st.look || 0;
    M.perk += ((near ? 1 : 0) - M.perk) * (1 - Math.exp(-dt * (near ? 6 : 1.5))); st.perk = Math.max(st.perk || 0, M.perk); if (st.headYaw == null) st.headYaw = .75 + .4 * M.perk;   // turns its face towards you when you come close
    if (near && !M.wasNear && !P.act?.sleeping) emote('!', .9);
    M.wasNear = near;
    if (P.held) { st.eyes = 'wide'; st.mouth = .8; } else if (P.act && P.act.name === 'fall' && P.act.vy > 500) st.eyes = 'wide';
    if (P.mood && T() < P.mood.until) { st.eyes = st.eyes || P.mood.eyes; if (P.mood.mouth != null) st.mouth = Math.max(st.mouth || 0, P.mood.mouth); }
    // a little dangle while carried
    if (P.held) { st.mode = 'air'; st.airU = .5; st.noShadow = 1; }
    let tt = P.t, nn = P.n; if (P.tilt) { const a = P.tilt * face(); tt = rot(tt, a); nn = rot(nn, a); }
    // ease the body's angle (stepping onto a ladder, off a chute, over an edge) instead of snapping
    { const h = fw, th = Math.atan2(h * tt[1], h * tt[0]); if (M.th == null || P.held || !(dt > 0)) M.th = th; else { let d = th - M.th; d = Math.atan2(Math.sin(d), Math.cos(d)); M.th += d * (1 - Math.exp(-dt * 16)); }
      tt = [h * Math.cos(M.th), h * Math.sin(M.th)]; nn = [Math.sin(M.th), -Math.cos(M.th)]; }
    const draw = (g) => { g.save(); g.globalAlpha = P.alpha; g.transform(tt[0], tt[1], -nn[0], -nn[1], P.x, P.y); if (turnLift) g.translate(0, -turnLift); D.boost = null; Bz.draw(g, D, 0, 0, k, st); g.restore(); };
    if (P.spine && plan === 'serpent') {
      // the coiling snake: its body follows the path; the parts behind the window are left out
      // it keeps facing the way it came (like Locin): mirror the drawing rather than spin the head round
      const sp = P.spine, fl = sp.face || 1, local = sp.pts.map(([x, y]) => [fl * (x - P.x) / k, (y - P.y) / k]), hl = local[local.length - 1];
      let a = fl < 0 ? Math.PI - sp.ang : sp.ang; a = Math.atan2(Math.sin(a), Math.cos(a)); a = clamp(a, -.55, .3);
      st.spine = local; st.head = [hl[0] + Math.cos(a) * 20, hl[1] + Math.sin(a) * 20, a * .7]; st.noShadow = 1;
      const cw = ctx.canvas.width, ch = ctx.canvas.height; if (!off || off.width !== cw || off.height !== ch) { off = document.createElement('canvas'); off.width = cw; off.height = ch; }
      const o = off.getContext('2d'); o.setTransform(1, 0, 0, 1, 0, 0); o.clearRect(0, 0, cw, ch); o.setTransform(ctx.getTransform());
      tt = [fl, 0]; nn = [0, -1]; draw(o);
      if (sp.behind.length > 1) { const w = sp.win; o.save(); o.beginPath(); o.rect(w.x, w.y, w.w, w.h); o.clip(); o.globalCompositeOperation = 'destination-out'; o.lineWidth = 64 * D.fat * k; o.lineCap = 'round'; o.lineJoin = 'round'; o.beginPath();
        sp.behind.forEach(([bx, by], j) => { const p = sp.behind[j - 1]; if (!p || Math.hypot(p[0] - bx, p[1] - by) > 10) o.moveTo(bx, by); else o.lineTo(bx, by); }); o.stroke(); o.restore(); }
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(off, 0, 0); ctx.restore();
      const xs = sp.pts.map((p) => p[0]), ys = sp.pts.map((p) => p[1]); P.box = { x1: Math.min(...xs) - 30, y1: Math.min(...ys) - 60, x2: Math.max(...xs) + 30, y2: Math.max(...ys) + 20 };
    } else if (P.swim != null) { // in the water: only the top shows, with ripples round it
      ctx.save(); ctx.beginPath(); ctx.rect(-1e4, -1e4, 2e4, 1e4 + P.swim + 1); ctx.clip(); draw(ctx); ctx.restore(); P.box = box();
      ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 1.6; const w = (FRONT() + BACK()) * .55; for (let i = 0; i < 2; i++) { const r = frac(T() * .8 + i * .5); ctx.globalAlpha = 1 - r; ctx.beginPath(); ctx.ellipse(P.x + (FRONT() - BACK()) * .25 * face(), P.swim + 1, w * (.8 + r * .6), 4 + r * 4, 0, 0, TAU); ctx.stroke(); } ctx.restore();
    } else { draw(ctx); P.box = box(); }
    for (const h of P.hearts) if (h.t > 0) drawHeart(ctx, h.x, h.y, 1.1, Math.min(1, 1.6 - h.t));
    if (P.sparks) { P.sparks = P.sparks.filter((p) => (p.t += dt) < p.life); P.sparks.forEach((p) => { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 600 * dt; const a = 1 - p.t / p.life; ctx.strokeStyle = `rgba(255,${180 + Math.round(70 * a)},80,${a})`; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * .03, p.y - p.vy * .03); ctx.stroke(); }); }
    // little pop-up feelings above its head
    M.emotes = M.emotes.filter((e) => (e.t += dt) < e.dur); const b = P.box;
    if (b && typeof drawEmote === 'function') M.emotes.forEach((e) => { const x = (b.x1 + b.x2) / 2 + fw * (b.x2 - b.x1) * .22, y = b.y1 - 8 - e.t * 6;
      if (e.kind === '!' || e.kind === '?') { ctx.save(); ctx.globalAlpha = Math.min(1, (e.dur - e.t) * 4); ctx.font = '900 20px -apple-system, Helvetica, sans-serif'; ctx.textAlign = 'center'; ctx.lineWidth = 4; ctx.strokeStyle = '#1a1020'; const sc = .6 + .4 * Math.min(1, e.t * 8); ctx.translate(x, y); ctx.scale(sc, sc); ctx.strokeText(e.kind, 0, 0); ctx.fillStyle = e.kind === '!' ? '#ffe600' : '#7fe3d4'; ctx.fillText(e.kind, 0, 0); ctx.restore(); }
      else { ctx.save(); ctx.globalAlpha = Math.min(1, (e.dur - e.t) * 3); ctx.translate(x, y); ctx.scale(1.7, 1.7); if (e.kind === 'heart' && typeof drawHeart === 'function') drawHeart(ctx, 0, -2, 1, 1); else drawEmote(ctx, 0, 0, e.kind, e.t); ctx.restore(); } });
  }
  function emote(kind, dur = 1.4) { const M = P.motion; if (!M) return; if (M.emotes.some((e) => e.kind === kind && e.t < .5)) return; M.emotes.push({ kind, t: 0, dur }); }
  function mood(eyes, dur, mouth) { P.mood = { eyes, until: T() + dur, mouth }; }
  // ---------------------------------------------------------------- the mouse
  function over(p) { const b = P.box; return !!b && !P.hidden && p.x >= b.x1 - 4 && p.x <= b.x2 + 4 && p.y >= b.y1 - 4 && p.y <= b.y2 + 4; }
  function grab() { P.swim = null; P.held = true; P.queue = []; P.act = null; P.spine = null; P.plat = null; setFloorFrame(face()); P.tilt = 0; status('is being carried'); }
  function drag(p) { if (!P.held) return; const vx = p.x - P.x; P.x = p.x; P.y = p.y + H() * .55; P.tilt = clamp(vx * .02, -.5, .5) * face() + Math.sin(T() * 6) * .05; }
  function release(vx, vy) { if (!P.held) return; P.held = false; P.tilt = 0; fall(clamp(vx, -500, 500), clamp(vy, -500, 400)); }
  function petIt() { mood('happy', 1.8, .6); const top = box(); for (let i = 0; i < 3; i++) P.hearts.push({ x: (top.x1 + top.x2) / 2 + rand(-10, 10), y: top.y1 - 6, t: -i * .18, vx: rand(-12, 12) });
    if (P.act && P.act.sleeping) { P.queue = [idleA('yawn', 1.6), idleA('happy', 1.6)]; P.act = null; return; }
    if (P.plat && P.act && P.act.ground !== false) { P.queue = [idleA('happy', 2)]; P.act = null; } }
  function summon(c, toFloor) { P.hidden = false; P.alpha = 1; P.spine = null; P.held = false; P.x = clamp(c.x > -1000 ? c.x : world.w / 2, 30, world.w - 30); P.y = -20; fall(0, 0, toFloor); if (toFloor) { P.queue.push(idleA('look', 1), idleA('happy', 1.4)); status('moved in!'); } }
  // arrive: walk in from a side of the screen
  P.x = info.visitor ? (info.visitor.side === 'left' ? -60 : world.w + 60) : Math.random() < .5 ? -40 : world.w + 40; setFloorFrame(P.x < 0 ? 1 : -1); P.queue.push(walkTo(() => (P.x < world.w / 2 ? rand(120, 380) : world.w - rand(120, 380)), { free: true }), idleA('look', 2)); if (info.visitor) P.queue.push(A({ name: 'hello', update(dt) { this.t += dt; P.st = { t: T(), mode: plan === 'biped' ? 'wave' : 'idle', eyes: 'happy', perk: 1 }; if (!this.em) { this.em = 1; emote('!', 1.2); } return this.t > 1.6; } })); status('is exploring your desktop');
  const playNow = (kind) => { if (!playable().some((q) => q.f.kind === kind)) return false; P.queue = []; P.act = null; P.swim = null; return planPlay(kind); };
  const roofNow = () => { const o = roofPlan(); if (!o) return false; P.queue = []; P.act = null; planRoof(o); return true; };
  // Locin dropped in: stop, stare, then hurry over to say hello
  // back from exploring another computer: it walks in from the edge it left by, very pleased with itself
  function comeHome(side, from) { P.away = null; P.hidden = false; P.alpha = 1; P.spine = null; P.held = false; P.act = null; P.queue = []; P.swim = null; P.homeAt = T();
    P.x = side === 'left' ? -60 : world.w + 60; P.y = world.floorY; P.plat = 'floor'; setFloorFrame(side === 'left' ? 1 : -1);
    P.queue.push(walkTo(() => (side === 'left' ? rand(140, 340) : world.w - rand(140, 340)), { free: true, speed: 1.3 }), A({ name: 'home', update(dt) { this.t += dt; P.st = { t: T(), mode: 'idle', eyes: 'happy', mouth: .7 }; if (!this.em) { this.em = 1; emote('spark', 1.4); mood('happy', 3, .7); } return this.t > 1.6; } }), idleA('happy', 1.2));
    status(`came home from exploring${from ? ' ' + from : ''}!`); }
  const friendArrived = (side) => { if (P.held || P.hidden || P.away || (P.act && P.act.ground === false)) return; P.queue = []; P.act = null; setFloorFrame(side === 'left' ? -1 : 1);
    P.queue.push(A({ name: 'whoa', update(dt) { this.t += dt; P.st = { t: T(), mode: 'idle', eyes: 'wide', perk: 1, look: 1 }; if (!this.em) { this.em = 1; emote('!', 1.2); } return this.t > 1.2; } }), idleA('happy', 1)); };
  const pos = () => (P.hidden || P.away ? null : { x: P.x, y: P.y, plat: P.plat, name });
  const locinArrived = (x) => { if (P.held || P.hidden || (P.act && P.act.ground === false)) return; P.queue = []; P.act = null; setFloorFrame(x > P.x ? 1 : -1);
    P.queue.push(A({ name: 'whoa', update(dt) { this.t += dt; P.st = { t: T(), mode: 'idle', eyes: 'wide', perk: 1, look: 1 }; if (!this.em) { this.em = 1; emote('!', 1.2); } return this.t > 1.4; } }), idleA('happy', 1.2)); status('saw Locin drop in!'); };
  const locinNear = (x) => { if (P.act && (P.act.name === 'idle' || P.act.name === 'walk') && P.plat === 'floor' && Math.abs(x - P.x) < 300) { P.act = null; P.queue = []; setFloorFrame(x > P.x ? 1 : -1); P.queue.push(idleA('happy', 1.6)); } };
  // new clothes: swap the drawing over without starting again
  const restyle = (inf) => { const nd = Bz.design(inf.mix, inf.seed, { outfit: inf.outfit || null, tier: inf.tier || undefined }); if (inf.skates) { nd.skates = true; nd.skateCol = (inf.outfit && inf.outfit.c1) || '#1f8f8c'; }
    Object.keys(D).forEach((k2) => { delete D[k2]; }); Object.assign(D, nd); emote('spark', 1.2); mood('happy', 1.6, .6); info.outfit = inf.outfit; info.skates = inf.skates; };
  const skateNow = () => { P.queue = []; P.act = null; P.lastSkate = T(); P.queue.push(skateA()); return true; };
  return { step, render, over, grab, drag, release, pet: petIt, summon, playNow, skateNow, roofNow, locinArrived, locinNear, restyle, comeHome, friendArrived, pos, isAway: () => !!P.away, doNext: (c) => { P.force = c; P.queue = []; P.act = null; }, design: D, abilities: ab, name, isHidden: () => !!P.hidden && !P.act, box: () => P.box, sleeper(g, x, y, kk) { const d2 = sleepD || (sleepD = Bz.design(info.mix, info.seed, { outfit: info.outfit || null, tier: info.tier || undefined })); d2.boost = 1; Bz.draw(g, d2, x, y, kk, { t: T(), dt: 1 / 60, mode: 'sleep', noShadow: 1 }); }, P };
}
window.PetBrain = { create };
})();
