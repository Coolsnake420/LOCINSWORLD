// Locin on your phone. The real Locin engine runs here as one more "computer" in his world: it joins the same world
// server as the Mac app, so there's still only one Locin — when he's on your phone he's here and nowhere else, and
// when he walks off the edge of your screen he goes on to someone else's. Your phone keeps a random id and the
// choices you make here (his house, the outfit you hang out for him). Nothing else is sent anywhere.
(() => {
  const SERVER = 'wss://locin-world.onrender.com/ws';
  const H = window.__S, $ = (id) => document.getElementById(id);
  const store = { get(k, d) { try { const v = localStorage.getItem('locin.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem('locin.' + k, JSON.stringify(v)); } catch (e) {} } };
  let id = store.get('id', null);
  if (!id || !/^[a-f0-9-]{16,64}$/i.test(id)) { id = (crypto.randomUUID ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => { const r = Math.random() * 16 | 0; return (c === 'x' ? r : (r & 3 | 8)).toString(16); })); store.set('id', id); }
  const S = { style: store.get('style', 'cabin'), outfit: store.get('outfit', { top: 'jersey', head: 'coif' }), snack: false };

  // ---- icons
  const ICON = {
    home: '<path d="M4 11.5 12 5l8 6.5"/><path d="M6.5 10v9h11v-9"/><path d="M10.5 19v-5h3v5"/>',
    closet: '<path d="M12 6.5a1.6 1.6 0 1 1 1.6 1.6c-.9 0-1.6.6-1.6 1.4v.6"/><path d="M12 10.1 3.8 15.6c-.9.6-.5 2 .6 2h15.2c1.1 0 1.5-1.4.6-2Z"/>',
    snack: '<path d="M4 12h16a8 8 0 0 1-16 0Z"/><path d="M8.5 9.5c0-1.4 1-1.4 1-2.8M12 9.5c0-1.4 1-1.4 1-2.8M15.5 9.5c0-1.4 1-1.4 1-2.8"/>',
    cam: '<path d="M4 8.5h3.2L9 6h6l1.8 2.5H20v10H4Z"/><circle cx="12" cy="13.3" r="3.4"/>',
  };
  document.querySelectorAll('#bar .ic').forEach((i) => { const k = i.className.replace(/.*ic-/, ''); i.outerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[k]}</svg>`; });

  // ---- the screen he lives on
  function floorY() { const bar = $('bar').getBoundingClientRect(); return Math.round(bar.top - 14); }
  function layout() {
    const fy = floorY();
    $('rule').style.top = (fy + 1) + 'px';
    if (H.geometry) H.geometry({ w: innerWidth, h: innerHeight, floorY: fy, topY: 0 });
    if (H.windows) H.windows([]);
    if (H.furniture) H.furniture([{ id: 'h', kind: 'house', base: 'floor', x: Math.round(innerWidth * .68), scale: Math.min(.7, innerWidth / 600) }]);
  }
  function settings() { if (H.settings) H.settings({ torch: 'never', interior: {}, houseStyle: S.style, myOutfit: S.outfit, snackOut: S.snack, snackWhere: 'desktop', petSize: 1 }); }
  addEventListener('resize', layout);
  layout(); settings();
  // ?solo: no world server (for trying the page out on its own)
  if (H.config) H.config(/[?&]solo\b/.test(location.search) ? {} : { id, server: SERVER, stayMin: 90, stayMax: 240 });
  try { FRAMES.frame($('name'), 'barbed', { margin: 22, inset: 22, radius: 8 }); } catch (e) {}

  // ---- the engine's touch handling: a tap is a click (he already takes clicks); a long press and drag picks him up
  const fire = (type, t) => window.dispatchEvent(new MouseEvent(type, { clientX: t.clientX, clientY: t.clientY, bubbles: true }));
  let tp = null;
  addEventListener('touchstart', (e) => { if (e.target.closest('#bar, .sheet, #cam, #top')) return; const t = e.touches[0]; tp = { x: t.clientX, y: t.clientY }; fire('mousemove', t); fire('mousedown', t); }, { passive: true });
  addEventListener('touchmove', (e) => { if (!tp) return; fire('mousemove', e.touches[0]); }, { passive: true });
  addEventListener('touchend', (e) => { if (!tp) return; const t = e.changedTouches[0]; fire('mouseup', t); tp = null; }, { passive: true });

  // ---- status
  const dot = document.querySelector('#status .dot');
  function here() { return !!(window.__locin && window.__locin.L && window.__locin.L.present); }
  window.onLocinStatus = (s) => {
    $('stText').textContent = (s && s.text) || '';
    dot.className = 'dot ' + (s && s.present ? 'on' : s && s.mode === 'world' && /reach/.test(s.text || '') ? '' : 'off');
    hint();
  };
  function hint() {
    const h = $('hint'), st = window.__status || {};
    if (here()) { h.style.opacity = '0'; return; }
    h.innerHTML = /reach/.test(st.text || '') ? 'Can’t reach Locin’s world right now.<br>Check your connection.'
      : `<b>Locin</b> is somewhere else right now.<br>Leave him a snack and he might stop by.`;
    h.style.opacity = '1';
  }
  if (window.__status) window.onLocinStatus(window.__status);
  setInterval(hint, 2000);

  // ---- sheets
  let openSheet = null;
  function show(name) { hide(); const s = $('sh-' + name); s.hidden = false; openSheet = s; document.querySelector(`[data-open="${name}"]`).classList.add('on'); if (name === 'closet') closet(); if (name === 'home') homes(); }
  function hide() { if (!openSheet) return; openSheet.hidden = true; openSheet = null; document.querySelectorAll('#bar [data-open]').forEach((b) => b.classList.remove('on')); }
  document.querySelectorAll('[data-open]').forEach((b) => b.addEventListener('click', () => { const n = b.dataset.open; if (openSheet && openSheet.id === 'sh-' + n) hide(); else show(n); }));
  document.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', hide));

  // his house: little drawings of each style
  let homesMade = false;
  function homes() {
    const box = $('homes');
    if (!homesMade) { homesMade = true;
      for (const [k, st] of Object.entries(HOUSE_STYLES)) {
        const b = document.createElement('button'); b.type = 'button'; b.dataset.k = k;
        const cv = document.createElement('canvas'), name = document.createElement('span'); name.textContent = (st.name || k).replace(/^The /, '').toLowerCase();
        b.append(cv, name); box.appendChild(b);
        b.addEventListener('click', () => { S.style = k; store.set('style', k); settings(); mark(); });
        requestAnimationFrame(() => drawHouse(cv, k));
      } }
    mark();
  }
  function mark() { document.querySelectorAll('#homes button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.k === S.style))); }
  function drawHouse(cv, k) {
    const dpr = Math.min(3, devicePixelRatio || 1), w = cv.clientWidth || 130, h = cv.clientHeight || 86; cv.width = w * dpr; cv.height = h * dpr;
    const g = cv.getContext('2d'), st = HOUSE_STYLES[k], sc = Math.min((w - 10) / (st.w || 120), (h - 8) / (st.h || 100));
    g.setTransform(dpr * sc, 0, 0, dpr * sc, (w / 2) * dpr, (h - 4) * dpr);
    try { st.draw(g, 0, 0, 0, false, {}); } catch (e) {}
  }

  // his closet
  let cl = null;
  function closet() {
    if (cl) return;
    cl = ClosetView($('closetCv'), { getOutfit: () => S.outfit, onPick: (slot, key) => {
      const o = Object.assign({}, S.outfit);
      if (slot === 'top') o.top = key; else if (o[slot] === key) delete o[slot]; else o[slot] = key;
      S.outfit = o; store.set('outfit', o); settings();
      $('closetNote').textContent = here() ? 'Hung up for him — watch, he’ll go inside and change.' : 'Hung up for him. Next time he’s on your phone he’ll go inside and change.';
    } });
    document.querySelectorAll('.tabs [data-cat]').forEach((b) => b.addEventListener('click', () => { cl.setCat(b.dataset.cat); document.querySelectorAll('.tabs [data-cat]').forEach((x) => x.setAttribute('aria-selected', String(x === b))); }));
    // swipe sideways along the rail
    const cv = $('closetCv'); let sx = null;
    cv.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; }, { passive: true });
    cv.addEventListener('touchmove', (e) => { if (sx == null) return; const x = e.touches[0].clientX, d = sx - x; sx = x; cv.dispatchEvent(new WheelEvent('wheel', { deltaX: d * 1.4, deltaY: 0, cancelable: true })); }, { passive: true });
    cv.addEventListener('touchend', () => { sx = null; });
  }

  // a snack: the world server sends him your way once he's had a proper visit where he is
  const bSnack = $('bSnack');
  bSnack.addEventListener('click', () => { S.snack = !S.snack; bSnack.classList.toggle('wait', S.snack); settings(); });
  window.onSnackEaten = () => { S.snack = false; bSnack.classList.remove('wait'); settings(); };

  // ---- camera
  $('bCam').addEventListener('click', () => {
    if (!window.LocinCam) return;
    hide();
    const top = (window.TOPS && TOPS[S.outfit.top]) || null;
    LocinCam.open({ root: $('cam'), isHere: here, hood: top && /^#[0-9a-f]{6}$/i.test(top.coat) ? top.coat : '#16161a',
      awayText: () => 'Locin is off exploring someone else’s computer. Keep the camera open — he’ll show up when he comes to your phone.' });
  });

  // ---- installable
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
})();
