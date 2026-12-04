// The pretend desktop: windows pop open and close on their own, and Locin explores whatever's there.
(() => {
  // Where the download button points. Fill these in once the app is hosted (e.g. a GitHub release).
  const REL = 'https://github.com/Coolsnake420/LOCINSWORLD/releases/latest/download/';
  const DOWNLOAD = { arm: REL + 'Locin-AppleSilicon.zip', intel: REL + 'Locin-Intel.zip' };
  const STATUS_URL = 'https://locin-world.onrender.com/status';

  const S = window.__S, $ = (id) => document.getElementById(id);
  const rand = (a, b) => a + Math.random() * (b - a), pick = (a) => a[Math.floor(Math.random() * a.length)];
  let W = innerWidth, H = innerHeight;
  const TOP = 26;

  // ---- the download button
  const toast = (t) => { const el = $('toast'); el.textContent = t; el.style.display = 'block'; clearTimeout(toast.t); toast.t = setTimeout(() => { el.style.display = 'none'; }, 3200); };
  const isIntel = () => { try { const gl = document.createElement('canvas').getContext('webgl'); const r = gl && gl.getExtension('WEBGL_debug_renderer_info'); const s = r ? gl.getParameter(r.UNMASKED_RENDERER_WEBGL) : ''; return /intel/i.test(s); } catch { return false; } };
  const go = (which) => (e) => { const url = DOWNLOAD[which || (isIntel() ? 'intel' : 'arm')]; if (url) return; e.preventDefault(); toast('The download is almost ready — check back very soon.'); };
  $('dl').addEventListener('click', go(null)); $('dlArm').addEventListener('click', go('arm')); $('dlIntel').addEventListener('click', go('intel'));
  if (DOWNLOAD.arm) { $('dl').href = isIntel() && DOWNLOAD.intel ? DOWNLOAD.intel : DOWNLOAD.arm; $('dlArm').href = DOWNLOAD.arm; $('dlIntel').href = DOWNLOAD.intel || DOWNLOAD.arm; }

  // ---- his world, live
  fetch(STATUS_URL).then((r) => r.json()).then((s) => {
    if (!s || !s.worldSize) return;
    const where = s.phase === 'present' ? (s.place ? `right now he’s visiting someone in ${s.place}` : 'right now he’s on someone’s desktop') : s.phase === 'travelling' ? 'right now he’s on his way somewhere' : 'right now he’s resting in the dark between screens';
    $('world').innerHTML = `<span class="dot"></span>${s.worldSize} computer${s.worldSize === 1 ? '' : 's'} in his world · ${where}`;
  }).catch(() => {});

  // ---- clock in the menu bar
  const tick = () => { $('clock').textContent = new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }); };
  tick(); setInterval(tick, 15000);

  // ---- windows
  const KINDS = [
    { t: 'notes.txt', w: [240, 320], h: [170, 240], body: () => `<div class="bd"><span class="hl">things to do</span>\n· water the plant\n· call grandma\n· leave a snack out\n· drink some water\n· be nice to yourself</div>` },
    { t: 'tunes', w: [250, 320], h: [150, 190], body: () => `<div class="bd"><span class="hl">now playing</span>  slow afternoon\n<div class="eq">${Array.from({ length: 12 }, (_, i) => `<u style="animation-delay:${-i * 0.17}s;animation-duration:${0.6 + (i % 4) * 0.18}s"></u>`).join('')}</div></div>` },
    { t: 'photos — beach.png', w: [260, 380], h: [180, 260], body: () => `<div class="pic"></div>` },
    { t: 'terminal', w: [300, 420], h: [150, 220], body: () => `<div class="bd">$ ping locin\n<span class="hl">locin is exploring…</span>\n$ ls ~/desktop\nhouse   tree   pool   snack\n$ _</div>` },
    { t: 'weather', w: [200, 250], h: [140, 170], body: () => `<div class="bd"><span class="hl">${pick(['sunny', 'a bit cloudy', 'warm and breezy', 'starry tonight'])}</span>\n${Math.round(rand(14, 27))}°  good day for a wander</div>` },
    { t: 'calendar', w: [230, 300], h: [170, 220], body: () => `<div class="bd"><span class="hl">${new Date().toLocaleDateString([], { weekday: 'long', month: 'short', day: 'numeric' })}</span>\n10:00  coffee\n13:00  lunch outside\n16:30  nap (important)</div>` },
  ];
  // ---- level 0: a little window into the backrooms; click it to play a short preview
  function openLevel() {
    if (W < 560 || document.getElementById('lvl')) return;
    const w = 300, h = 200, x = W - w - 24, y = TOP + 34;
    const el = document.createElement('div'); el.className = 'w'; el.id = 'lvl';
    el.innerHTML = '<div class="tb"><i></i><i></i><i></i><span>level0.exe</span></div><div class="bd" role="button" tabindex="0" aria-label="Play the Level 0 preview"><b>▶ ENTER LEVEL 0</b></div>';
    Object.assign(el.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px', zIndex: 26 });
    $('wins').appendChild(el); wins.push({ id: 'lvl', el, x, y, w, h, until: Infinity }); send();
    const bd = el.querySelector('.bd'); bd.addEventListener('click', playLevel); bd.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); playLevel(); } });
  }
  function playLevel() { const g = $('game'), f = $('gameF'); f.src = 'backrooms.html?preview=1&hood=%231f8f8c'; g.hidden = false; setTimeout(() => { try { f.focus(); f.contentWindow.focus(); } catch (e) {} }, 200); }
  function stopLevel() { const g = $('game'); if (g.hidden) return; g.hidden = true; $('gameF').src = 'about:blank'; }
  $('gameX').addEventListener('click', stopLevel);
  addEventListener('keydown', (e) => { if (e.key === 'Escape') stopLevel(); });
  addEventListener('message', (e) => { if (e.data === 'locin-close-game') stopLevel(); });
  const wins = [];   // { id, el, x, y, w, h }
  let seq = 0;
  const hero = $('hero');
  function layoutHero() {
    const w = Math.min(560, W - 32), x = Math.round((W - w) / 2), y = Math.round(Math.max(TOP + 40, H * 0.16));
    Object.assign(hero.style, { left: x + 'px', top: y + 'px', width: w + 'px' });
  }
  function heroRect() { const r = hero.getBoundingClientRect(); return { id: 'hero', x: r.left, y: r.top, w: r.width, h: r.height }; }
  function send() { if (S.windows) S.windows([heroRect()].concat(wins.slice().reverse().map(({ id, x, y, w, h }) => ({ id, x, y, w, h })))); }
  function openOne() {
    if (wins.filter((w) => w.id !== 'lvl').length >= (W < 700 ? 2 : 4)) return;
    const k = pick(KINDS), w = Math.round(Math.min(rand(...k.w), W * 0.7)), h = Math.round(rand(...k.h));
    // somewhere on screen, mostly not right on top of the hello window
    const hr = heroRect(); let x, y, tries = 0;
    do { x = Math.round(rand(10, W - w - 10)); y = Math.round(rand(TOP + 20, H - h - 90)); tries++; }
    while (tries < 30 && x < hr.x + hr.w - 40 && x + w > hr.x + 40 && y < hr.y + hr.h - 30 && y + h > hr.y + 30);
    const el = document.createElement('div'); el.className = 'w'; const id = 'w' + (++seq);
    el.innerHTML = `<div class="tb"><i></i><i></i><i></i><span>${k.t}</span></div>${k.body()}`;
    Object.assign(el.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px', zIndex: 10 + seq % 15 });
    $('wins').appendChild(el);
    const win = { id, el, x, y, w, h, until: performance.now() + rand(14000, 32000) };
    wins.push(win); send();
  }
  function closeOne(win) {
    const i = wins.indexOf(win); if (i < 0) return;
    wins.splice(i, 1); send();                    // he (and anything on it) drops first
    win.el.classList.add('closing'); setTimeout(() => win.el.remove(), 300);
  }
  setInterval(() => {
    const now = performance.now();
    for (const w of wins.slice()) if (now > w.until) closeOne(w);
    if (Math.random() < 0.55) openOne();
  }, 2600);

  // ---- start the engine on this pretend desktop
  function geometry() { W = innerWidth; H = innerHeight; layoutHero(); if (S.geometry) S.geometry({ w: W, h: H, floorY: H - 4, topY: TOP + 4 }); send(); }
  addEventListener('resize', geometry); setInterval(send, 1000);
  geometry();
  if (S.config) S.config({});   // on his own (the real app joins his world)
  if (S.settings) S.settings({ torch: 'auto', interior: {}, houseStyle: pick(['cabin', 'burrow', 'lookout', 'ruin', 'condo']), myOutfit: pick([{ top: 'jersey', head: 'coif' }, { top: 'patent', head: 'dreadhelm' }, { top: 'puffer', head: 'devilknit', neck: 'ballchain' }, { top: 'cyber', head: 'sherpa', eyes: 'goggles' }, { top: 'patent' }, { top: 'puffer', eyes: 'shield', ears: 'butterflies', neck: 'rhinestones' }, { top: 'jersey', eyes: 'wrap', head: 'visor', headColor: '#7a3cc4', neck: 'ballchain', tail: 'skate', tailColor: '#1f8f8c' }, { top: 'cyber', eyes: 'goggles', ears: 'neon', tail: 'skate', tailColor: '#16161c' }]) });
  const furn = W < 700 ? [{ id: 'h', kind: 'house', base: 'floor', x: W * 0.68, scale: 0.6 }] : [
    { id: 'h', kind: 'house', base: 'floor', x: W * 0.16 }, { id: 't', kind: 'tree', base: 'free', x: W * 0.84, y: H - 4 },
    { id: 'p', kind: 'pool', base: 'free', x: W * 0.55, y: H - 4 }, { id: 'l', kind: 'lamppost', base: 'free', x: W * 0.34, y: H - 4 }];
  if (S.furniture) S.furniture(furn);
  openLevel(); openOne(); setTimeout(openOne, 900); setTimeout(openOne, 2100);
})();
