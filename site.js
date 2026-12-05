// The website: his opening window, a big silver ball floating in it, and Locin going round and round the ball.
// Now and then he hops off, cruises along the bottom of the window, spirals up one side, hangs off the top for a
// bit, then drops back onto the ball and carries on. The barbed-wire "locin" opens a little about window; the
// chained "download" opens the download window. Nothing is saved or sent anywhere.
(() => {
  const REL = 'https://github.com/Coolsnake420/LOCINSWORLD/releases/latest/download/';
  const DOWNLOAD = { arm: REL + 'Locin-darwin-arm64.zip', intel: REL + 'Locin-darwin-x64.zip' };
  const STATUS_URL = 'https://locin-world.onrender.com/status';
  const H = window.__S, $ = (id) => document.getElementById(id), rand = (a, b) => a + Math.random() * (b - a), pick = (a) => a[Math.floor(Math.random() * a.length)];
  const win = $('win'), stage = $('stage'), orbw = $('orbw'), orbsh = $('orbsh'), rule = $('rule'), btns = $('btns');
  let G = null, orbEl = null, framed = false;

  // ---- layout: the ball up top and centred, its shadow on the rule, the two framed buttons under it
  function layout() {
    const sr = stage.getBoundingClientRect(), W = sr.width, Ht = sr.height, phone = W < 640;
    const d = Math.round(Math.max(120, Math.min(phone ? W * .4 : 300, Ht * .36)));
    if (!orbEl || +orbEl.dataset.d !== d) { orbw.innerHTML = ''; orbEl = FRAMES.orb(d); orbEl.dataset.d = d; orbw.appendChild(orbEl); }
    const cx = phone ? W * .5 : W * .62, top = phone ? Ht * .42 : Math.max(70, Ht * .2);
    Object.assign(orbw.style, { left: (cx - d / 2) + 'px', top: top + 'px' });
    const ry = Ht - (phone ? 46 : 64);
    Object.assign(rule.style, { top: ry + 'px' });
    Object.assign(orbsh.style, { left: (cx - d * .32) + 'px', width: (d * .64) + 'px', top: (ry - 11) + 'px' });
    G = { W, Ht, d, cx, top, ry, phone };
  }
  function frameButtons() {
    if (framed) return; framed = true;
    try { FRAMES.frame($('bLocin'), 'barbed', { margin: 30, inset: 30, radius: 10 }); } catch (e) { console.warn(e); }
    try { FRAMES.frame($('bDown'), 'chain', { margin: 26, inset: 26, radius: 14 }); } catch (e) { console.warn(e); }
  }

  // ---- quick-view windows
  let open = null;
  function show(id) { const q = $(id); q.hidden = false; open = q; const box = q.querySelector('.box');
    // the tribal frame is drawn once the window has finished popping open (it needs its real size)
    if (!box.dataset.framed) { box.dataset.framed = 1; box.addEventListener('animationend', () => { try { FRAMES.frame(box, 'tribal', { margin: 34, inset: 22, radius: 10, seed: id === 'qAbout' ? 3 : 7 }); } catch (e) { console.warn(e); } }, { once: true }); }
    q.querySelector('[data-close]').focus(); }
  function hide() { if (!open) return; open.hidden = true; open = null; }
  $('bLocin').addEventListener('click', () => show('qAbout'));
  $('bDown').addEventListener('click', () => show('qDown'));
  document.querySelectorAll('.qv').forEach((q) => q.addEventListener('click', (e) => { if (e.target === q || e.target.closest('[data-close]')) hide(); }));
  addEventListener('keydown', (e) => { if (e.key === 'Escape') hide(); });
  // the download links go live once the signed, notarized build is released
  const DOWNLOAD_READY = true;
  $('dArm').href = DOWNLOAD.arm; $('dIntel').href = DOWNLOAD.intel; $('dlReady').hidden = !DOWNLOAD_READY; $('dlSoon').hidden = DOWNLOAD_READY;

  // ---- his world, live
  fetch(STATUS_URL).then((r) => r.json()).then((s) => {
    if (!s || !s.worldSize) return;
    $('foot').innerHTML = `<span class="dot"></span>${s.worldSize} computer${s.worldSize === 1 ? '' : 's'} in his world`;
  }).catch(() => {});

  // ---- the engine, on a page with no windows or furniture; his head is led along the paths below
  const cv = $('c');
  function geometry() { layout(); if (H.geometry) H.geometry({ w: innerWidth, h: innerHeight, floorY: innerHeight - 4, topY: 0 }); if (H.windows) H.windows([]); }
  addEventListener('resize', () => { geometry(); });
  geometry();
  if (H.config) H.config({});
  if (H.settings) H.settings({ torch: 'never', interior: {}, houseStyle: 'cabin', myOutfit: pick([{ top: 'jersey', head: 'coif' }, { top: 'patent', head: 'dreadhelm' }, { top: 'puffer', head: 'devilknit', neck: 'ballchain' },
    { top: 'cyber', eyes: 'goggles', ears: 'neon', tail: 'retroblade', tailColor: '#7a3cff' }, { top: 'jersey', eyes: 'wrap', head: 'visor', headColor: '#7a3cc4', neck: 'ballchain', legs: 'jnco' }]) });
  if (H.furniture) H.furniture([]);

  // where things are right now, in page pixels
  function orbNow() { const r = orbEl.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, r: r.width / 2 }; }
  function box() { const r = win.getBoundingClientRect(); return { l: r.left, r: r.right, t: r.top + 37, b: r.bottom }; }
  const ring = (o) => ({ cx: o.x, cy: o.y + o.r * .2, rx: o.r * 1.45, ry: o.r * .42 });

  // ---- the choreography (all in page pixels; the engine wants its own units, so divide by its scale)
  const st = { ph: 'ring', th: Math.PI * .5, laps: 0, lapsGoal: rand(1.1, 1.6), side: 1, x: 0, y: 0, t: 0 };
  const SPD = 62;   // px a second: an easy, unhurried slither   // px a second along his path
  function lead(T, dt) {
    const o = orbNow(), R = ring(o), B = box(), out = { pose: 'slither' };
    st.t += dt;
    if (st.ph === 'ring') {
      const per = Math.hypot(R.rx * Math.sin(st.th), R.ry * Math.cos(st.th)) || 1;
      const dth = SPD * dt / per; st.th += dth; st.laps += dth / (Math.PI * 2);
      st.x = R.cx + R.rx * Math.cos(st.th); st.y = R.cy + R.ry * Math.sin(st.th);
      const sn = Math.sin(st.th); if (sn > .3) st.rf = -1; else if (sn < -.3) st.rf = 1; out.face = st.rf || -1;
      // off he goes, from whichever side of the ball he's passing, when the window's wide enough to cruise round
      if (st.laps > st.lapsGoal && Math.abs(Math.cos(st.th)) > .985 && !G.phone) {
        st.side = Math.sign(Math.cos(st.th)); st.ph = 'jump'; st.t = 0;
        st.j = { x0: st.x, y0: st.y, x1: st.x + st.side * Math.min(180, (B.r - B.l) * .12), y1: B.b - 6, d: .95 };
      }
    } else if (st.ph === 'jump') {
      const j = st.j, u = Math.min(1, st.t / j.d);
      st.x = j.x0 + (j.x1 - j.x0) * u; st.y = j.y0 + (j.y1 - j.y0) * u * u - 120 * Math.sin(Math.PI * u) * (1 - u * .4);
      out.pose = u < .5 ? 'excited' : 'fall'; out.face = st.side;
      if (u >= 1) { st.ph = 'floor'; st.t = 0; }
    } else if (st.ph === 'floor') {   // cruise along the bottom to the side of the window
      const wx = st.side > 0 ? B.r - 10 : B.l + 10;
      st.x += st.side * SPD * dt; st.y = B.b - 6; out.face = st.side; out.pose = 'slither';
      if ((wx - st.x) * st.side <= 0) { st.ph = 'up'; st.t = 0; st.wx = wx; st.climbed = 0; }
    } else if (st.ph === 'up') {      // spiral up the side: round the frame and back, the far side hidden behind it
      st.climbed += SPD * .55 * dt; const ph = st.climbed / 150 * Math.PI * 2;
      st.x = st.wx + st.side * 22 * Math.sin(ph) - st.side * 10; st.y = B.b - 6 - st.climbed;
      out.pose = 'climb'; out.face = -st.side;
      if (st.y <= B.t + 26) { st.ph = 'top'; st.t = 0; st.hx = R.cx + st.side * R.rx; }
    } else if (st.ph === 'top') {     // along under the title bar toward the middle
      st.x -= st.side * SPD * .8 * dt; st.y = B.t + 8; out.pose = 'hang'; out.face = -st.side;
      if ((st.x - st.hx) * st.side <= 0) { st.ph = 'hang'; st.t = 0; st.hangFor = rand(2.5, 4.5); }
    } else if (st.ph === 'hang') {    // hooked by the tip of his tail over the top edge, the rest of him lowers down and swings
      const S = window.__locin.scale(), L = BODY_LEN * S, N = BODY_N, ax = st.hx, ay = B.t + 4;
      const hl = .88 * Math.min(1, .12 + st.t / 1.1);                       // how much of him has lowered off the edge
      const sw = st.t < 1.1 ? 0 : (.3 * Math.sin((st.t - 1.1) * 1.5) + .07 * Math.sin((st.t - 1.1) * 3.1)) * Math.min(1, (st.t - 1.1) / 1.2);
      // walk from his tail tip (lying along the top, curled over the edge) down to his neck
      const pts = [], step = L / (N - 1); let x = ax + st.side * L * (1 - hl), y = ay;
      for (let i = 0; i < N; i++) {
        const along = i * step;                                              // from the tip
        if (along < L * (1 - hl)) { x = ax + st.side * (L * (1 - hl) - along); y = ay - 2 * Math.sin(along / 9); }
        else { const dn = along - L * (1 - hl), f = dn / (L * hl || 1), a = sw * (.35 + .65 * f) + Math.sin(st.t * 2.2 - f * 5.5) * .32 * Math.sin(Math.PI * Math.min(1, f * 1.15));   // a lazy S that ripples down him
          x += Math.sin(a) * (i ? step : 0); y += Math.cos(a) * (i ? step : 0); if (dn < step) { x = ax; y = ay; } }
        pts.push({ x: x / S, y: y / S });
      }
      pts.reverse(); out.body = pts; st.x = pts[0].x * S; st.y = pts[0].y * S;
      out.pose = 'hang'; out.face = Math.sin(st.t * .8 + 1) > 0 ? 1 : -1;
      if (st.t > st.hangFor + 1.1) { st.ph = 'drop'; st.t = 0; st.vy = 0; }
    } else if (st.ph === 'drop') {    // let go, and land back on the ball's ring
      st.vy += 1500 * dt; st.y += st.vy * dt; st.x += (R.cx + st.side * R.rx - st.x) * Math.min(1, dt * 4); out.pose = 'fall';
      if (st.y >= R.cy) { st.y = R.cy; st.th = st.side > 0 ? 0 : Math.PI; st.ph = 'land'; st.t = 0; }
    } else if (st.ph === 'land') {    // a happy wiggle, then round again
      st.x = R.cx + R.rx * Math.cos(st.th); st.y = R.cy + R.ry * Math.sin(st.th); out.pose = 'celebrate'; out.face = -st.side;
      if (st.t > 1.2) { st.ph = 'ring'; st.laps = 0; st.lapsGoal = rand(2, 4); }
    }
    const S = window.__locin.scale();
    if (out.body) { out.x = out.body[0].x; out.y = out.body[0].y; return out; }
    out.x = st.x / S; out.y = st.y / S; return out;
  }

  // ---- depth: the ball hides the half of the ring behind it, and the window's own edge hides the far side of the spiral
  window.LOCIN_DEPTH = (m, S) => {
    const o = orbNow(), R = ring(o), B = box(), k = 1 / S;
    const onBall = st.ph === 'ring' || st.ph === 'land' || (st.ph === 'drop' && st.y > o.y - o.r * 1.3);
    return {
      hide(g) {
        // outside the window (the far side of his spiral round the frame)
        g.rect(-1e5 * k, -1e5 * k, 2e5 * k, 1e5 * k + B.t * k - 37 * k); g.rect(-1e5 * k, B.b * k, 2e5 * k, 1e5 * k);
        g.rect(-1e5 * k, (B.t - 37) * k, 1e5 * k + B.l * k, (B.b - B.t + 37) * k); g.rect(B.r * k, (B.t - 37) * k, 1e5 * k, (B.b - B.t + 37) * k);
        if (onBall) { g.moveTo((o.x + o.r - .5) * k, o.y * k); g.arc(o.x * k, o.y * k, (o.r - .5) * k, 0, Math.PI * 2); }
      },
      show: onBall ? (g) => {
        // in front of the ball: the near half of the ring, and his head and neck while he's on it
        g.rect((o.x - o.r - 4) * k, R.cy * k, (o.r * 2 + 8) * k, (o.r + 8) * k);
        if (Math.sin(st.th) > 0 || st.ph === 'land') { const h = m.head; g.moveTo(h[0] + 46, h[1]); g.arc(h[0], h[1], 46, 0, Math.PI * 2); for (const p of m.neck) { g.moveTo(p.x + p.r + 10, p.y); g.arc(p.x, p.y, p.r + 10, 0, Math.PI * 2); } }
      } : null,
    };
  };

  function boot() { if (!window.__locin || !window.__locin.puppet) return setTimeout(boot, 50); frameButtons(); window.__locin.puppet(lead); }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => setTimeout(boot, 60)); else setTimeout(boot, 200);
})();
