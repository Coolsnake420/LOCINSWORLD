// The inline skate, redrawn in detail: a hard shell with a hinged cuff, a padded liner tongue, laces, two buckles and
// a ratchet power strap, an aluminium frame with cut-outs, four fat urethane wheels with spoked hubs that really
// spin, and a rubber brake at the heel. Drawn side-on, front-on and lying on its side on the tip of his tail.
// The spin trick turns him and the skate round together like a real 360: the skate goes side, three-quarter, front,
// three-quarter, side, with speed lines whipping round. Loaded after outfit.js.
(function () {
  if (typeof drawBigSkate !== 'function') return;
  const K = '#120c14';
  const sh = (c, k) => { const m = /^#?([0-9a-f]{6})$/i.exec(c || ''); if (!m) return c; const n = parseInt(m[1], 16), f = (v) => Math.max(0, Math.min(255, Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k)))); return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`; };
  const ink = (g, w = 1.4) => { g.strokeStyle = K; g.lineWidth = w; g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke(); };
  const lg = (g, x0, y0, x1, y1, s) => { const gr = g.createLinearGradient(x0, y0, x1, y1); s.forEach(([o, c]) => gr.addColorStop(o, c)); return gr; };
  const pal = (c) => { const n = parseInt((c || '#c42326').replace('#', ''), 16), lum = ((n >> 16) * .3 + ((n >> 8) & 255) * .59 + (n & 255) * .11) / 255;
    return { shell: c, cuff: sh(c, -.12), soul: lum > .55 ? '#1c1b22' : lum < .2 ? '#f2f0ea' : '#1c1b22', liner: '#1c1b22', lace: lum < .2 ? '#f2f0ea' : lum > .55 ? '#1c1b22' : '#f2f0ea', wheel: '#efe3b0', anti: '#9aa0a8', strap: '#1c1b22', frame: ['#ffffff', '#c9ced6', '#7d838d', '#3a3e46'] }; };
  function wheel(g, x, r, roll, col, y = -r) {
    g.save(); g.translate(x, y);
    g.beginPath(); g.arc(0, 0, r, 0, 7); g.fillStyle = lg(g, 0, -r, 0, r, [[0, sh(col, .35)], [.55, col], [1, sh(col, -.35)]]); g.fill(); ink(g, 1.1);
    g.rotate(roll); g.beginPath(); g.arc(0, 0, r * .5, 0, 7); g.fillStyle = '#d9dde2'; g.fill(); g.strokeStyle = K; g.lineWidth = .7; g.stroke();
    for (let k = 0; k < 6; k++) { g.save(); g.rotate(k * Math.PI / 3); g.fillStyle = '#7d838d'; g.fillRect(-.5, -r * .46, 1, r * .2); g.restore(); }
    g.restore();
  }
  // side view of an aggressive skate, toe toward +x, wheels on y = 0
  function side(g, P, roll = 0) {
    const R = 7, RA = 5.4;
    // liner collar and pull loop sticking out the top, behind the cuff
    g.beginPath(); g.moveTo(-31, -66); g.quadraticCurveTo(-32, -80, -20, -81); g.lineTo(-6, -79); g.quadraticCurveTo(0, -72, -4, -64); g.closePath(); g.fillStyle = lg(g, 0, -81, 0, -64, [[0, '#3a3a44'], [1, P.liner]]); g.fill(); ink(g, 1.2);
    g.strokeStyle = '#f2f0ea'; g.lineWidth = .8; g.beginPath(); g.moveTo(-29, -76); g.quadraticCurveTo(-18, -79, -6, -77); g.stroke();
    g.beginPath(); g.moveTo(-30, -78); g.quadraticCurveTo(-36, -90, -28, -90); g.quadraticCurveTo(-24, -88, -26, -79); g.strokeStyle = sh(P.shell, -.2); g.lineWidth = 2.6; g.stroke(); g.strokeStyle = K; g.lineWidth = .6; g.stroke();
    // wheels: big outer urethane, small grey antirockers in the middle sitting up off the ground
    wheel(g, -26, R, roll, P.wheel); wheel(g, 26, R, roll, P.wheel); wheel(g, -9, RA, roll, P.anti, -R - .5); wheel(g, 9, RA, roll, P.anti, -R - .5);
    // the frame: flat, with an H-block gap in the middle for grinds, big axle bolts
    g.beginPath(); g.moveTo(-34, -15); g.lineTo(34, -15); g.lineTo(33, -6); g.lineTo(8, -6); g.quadraticCurveTo(0, -12, -8, -6); g.lineTo(-33, -6); g.closePath();
    g.fillStyle = lg(g, 0, -15, 0, -6, [[0, sh(P.soul, .25)], [1, P.soul]]); g.fill(); ink(g, 1.3);
    for (const x of [-26, -9, 9, 26]) { g.beginPath(); g.arc(x, -R, 2.4, 0, 7); g.fillStyle = '#c9ced6'; g.fill(); ink(g, .7); g.beginPath(); for (let k = 0; k < 6; k++) { const a = k / 6 * 6.283; g.lineTo(x + Math.cos(a) * 1.1, -R + Math.sin(a) * 1.1); } g.fillStyle = '#3a3e46'; g.fill(); }
    // the soul plate: a thick sole wrapping the boot, a grind groove scooped out under the arch, a wave up the side
    const soul = () => { g.beginPath(); g.moveTo(-36, -15); g.lineTo(-36, -24); g.quadraticCurveTo(-30, -26, -22, -24); g.quadraticCurveTo(-12, -20, -4, -28); g.quadraticCurveTo(8, -26, 20, -23); g.lineTo(38, -22); g.quadraticCurveTo(40, -16, 36, -15); g.closePath(); };
    // the shell: chunky, round toe, a ridge running from the toe cap back
    const shell = () => { g.beginPath(); g.moveTo(-34, -22); g.lineTo(-35, -50); g.quadraticCurveTo(-30, -58, -20, -58); g.lineTo(-4, -60); g.quadraticCurveTo(8, -46, 22, -40); g.quadraticCurveTo(39, -36, 38, -24); g.lineTo(38, -20); g.closePath(); };
    shell(); g.fillStyle = lg(g, 0, -60, 0, -20, [[0, sh(P.shell, .25)], [.6, P.shell], [1, sh(P.shell, -.3)]]); g.fill(); ink(g, 1.6);
    g.save(); shell(); g.clip(); g.fillStyle = 'rgba(255,255,255,.22)'; g.beginPath(); g.ellipse(26, -36, 10, 3.5, -.25, 0, 7); g.fill();
      g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 1; g.beginPath(); g.moveTo(38, -30); g.quadraticCurveTo(20, -30, 8, -36); g.stroke(); g.restore();
    soul(); g.fillStyle = lg(g, 0, -28, 0, -15, [[0, sh(P.soul, .3)], [1, P.soul]]); g.fill(); ink(g, 1.4);
    g.save(); soul(); g.clip(); g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = .7; for (let x = -34; x < 36; x += 3) { g.beginPath(); g.moveTo(x, -16); g.lineTo(x + 2, -20); g.stroke(); } g.restore();
    // lace tabs, eyelets and laces up the instep
    for (let i = 0; i < 5; i++) { const x = -3 + i * 5.6, y = -57 + i * 4.6;
      g.beginPath(); g.roundRect(x - 2.6, y - 3.6, 5.6, 5.4, 1.4); g.fillStyle = sh(P.shell, -.18); g.fill(); ink(g, .7);
      g.beginPath(); g.arc(x, y - 1, 1.2, 0, 7); g.fillStyle = '#d9dde2'; g.fill(); }
    g.strokeStyle = P.lace; g.lineWidth = 1.5; g.lineCap = 'round'; for (let i = 0; i < 4; i++) { const x = -3 + i * 5.6, y = -58 + i * 4.6; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 5.6, y + 4.6 - 1.6); g.moveTo(x + 1, y + 3); g.lineTo(x + 4.6, y + .4); g.stroke(); }
    g.beginPath(); g.moveTo(-3, -58); g.quadraticCurveTo(-8, -50, -4, -44); g.moveTo(-3, -58); g.quadraticCurveTo(2, -48, 0, -42); g.stroke();
    // the cuff: hinged at a big round pivot bolt, wrapping the ankle, sloping forward
    const cuff = () => { g.beginPath(); g.moveTo(-36, -36); g.quadraticCurveTo(-38, -66, -28, -70); g.lineTo(-6, -68); g.quadraticCurveTo(-2, -58, -8, -46); g.quadraticCurveTo(-14, -36, -22, -34); g.closePath(); };
    cuff(); g.fillStyle = lg(g, -36, -70, -6, -34, [[0, sh(P.cuff, .3)], [1, sh(P.cuff, -.18)]]); g.fill(); ink(g, 1.5);
    g.save(); cuff(); g.clip(); g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 1; g.beginPath(); g.moveTo(-34, -40); g.quadraticCurveTo(-24, -38, -12, -44); g.stroke(); g.restore();
    g.beginPath(); g.arc(-19, -44, 3.6, 0, 7); g.fillStyle = lg(g, -22, -47, -16, -41, [[0, '#ffffff'], [1, '#8a909a']]); g.fill(); ink(g, .9); g.beginPath(); g.arc(-19, -44, 1, 0, 7); g.fillStyle = '#3a3e46'; g.fill();
    // the power strap with a ratchet buckle and its lever
    g.beginPath(); g.moveTo(-37, -60); g.lineTo(-4, -64); g.lineTo(-3, -57); g.lineTo(-36, -53); g.closePath(); g.fillStyle = P.strap; g.fill(); ink(g, .9);
    g.strokeStyle = 'rgba(255,255,255,.25)'; g.lineWidth = .4; for (let x = -10; x > -34; x -= 2.2) { g.beginPath(); g.moveTo(x, -62.6 + (x + 10) * -.03); g.lineTo(x, -56 + (x + 10) * -.03); g.stroke(); }
    g.beginPath(); g.moveTo(-18, -65); g.lineTo(-6, -66); g.lineTo(-5, -58.5); g.lineTo(-17, -57.5); g.closePath(); g.fillStyle = lg(g, 0, -66, 0, -58, P.frame.map((c, i) => [i / 3, c])); g.fill(); ink(g, .9);
    g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(-15, -62.6, 7, 1);
  }
  // front view: narrow; the shell and cuff face you, the wheels line up one behind the other
  function front(g, P, roll = 0) {
    const R = 7;
    g.beginPath(); g.roundRect(-2.6, -R - 14, 5.2, 12, 1.4); g.fillStyle = lg(g, -3, 0, 3, 0, P.frame.map((c, i) => [i / 3, c])); g.fill(); ink(g, 1);
    g.beginPath(); g.ellipse(0, -R, 3.4, R, 0, 0, 7); g.fillStyle = lg(g, -3, 0, 3, 0, [[0, sh(P.wheel, .4)], [1, sh(P.wheel, -.35)]]); g.fill(); ink(g, 1.1);
    g.beginPath(); g.ellipse(0, -R + Math.sin(roll) * 2, 1.2, 2.4, 0, 0, 7); g.fillStyle = '#8a909a'; g.fill();
    const shell = () => { g.beginPath(); g.moveTo(-12, -R - 14); g.lineTo(-13, -46); g.quadraticCurveTo(-12, -54, 0, -54); g.quadraticCurveTo(12, -54, 13, -46); g.lineTo(12, -R - 14); g.quadraticCurveTo(0, -R - 11, -12, -R - 14); g.closePath(); };
    shell(); g.fillStyle = lg(g, -13, 0, 13, 0, [[0, sh(P.shell, .3)], [.45, P.shell], [1, sh(P.shell, -.35)]]); g.fill(); ink(g, 1.5);
    g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.ellipse(-6, -36, 2.4, 9, 0, 0, 7); g.fill();
    g.beginPath(); g.moveTo(-7, -52); g.quadraticCurveTo(-8, -74, 0, -76); g.quadraticCurveTo(8, -74, 7, -52); g.closePath(); g.fillStyle = '#f2f0ea'; g.fill(); ink(g, 1.1);
    for (let i = 0; i < 3; i++) { const y = -50 + i * 5; g.strokeStyle = '#f2f0ea'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-4, y); g.lineTo(4, y + 2.4); g.moveTo(4, y); g.lineTo(-4, y + 2.4); g.stroke(); }
    const cuff = () => { g.beginPath(); g.moveTo(-14, -42); g.quadraticCurveTo(-17, -70, -9, -72); g.lineTo(-7, -56); g.lineTo(-9, -44); g.closePath(); g.moveTo(14, -42); g.quadraticCurveTo(17, -70, 9, -72); g.lineTo(7, -56); g.lineTo(9, -44); g.closePath(); };
    cuff(); g.fillStyle = P.cuff; g.fill(); ink(g, 1.3);
    g.beginPath(); g.moveTo(-16, -63); g.quadraticCurveTo(0, -60, 16, -63); g.lineTo(16, -57); g.quadraticCurveTo(0, -54, -16, -57); g.closePath(); g.fillStyle = P.strap; g.fill(); ink(g, .9);
    g.beginPath(); g.roundRect(-4, -63, 8, 6, 1.4); g.fillStyle = '#c9ced6'; g.fill(); ink(g, .7);
  }
  // three-quarter: the side view squeezed, with the front of the boot swinging into view
  function turned(g, P, c, roll) { // c = cos of the turn, sign = which way the toe points
    const a = Math.abs(c);
    if (a < .32) { front(g, P, roll); return; }
    g.save(); g.scale(Math.sign(c) * (.25 + .75 * a), 1); side(g, P, roll); g.restore();
  }
  const S = 18 / 78;   // the old drawings were 18 units tall
  drawBigSkate = window.drawBigSkate = function (ctx, x, y, dir, color, t, roll) {
    ctx.save(); ctx.translate(x, y); ctx.scale(1.7 * S, 1.7 * S); ctx.globalAlpha *= 1;
    const c = typeof dir === 'number' && Math.abs(dir) <= 1 ? dir : (dir || 1);
    turned(ctx, pal(color || '#1f8f8c'), c, roll || 0); ctx.restore();
  };
  drawBigSkateFront = window.drawBigSkateFront = function (ctx, x, y, color, t) { ctx.save(); ctx.translate(x, y); ctx.scale(1.7 * S, 1.7 * S); front(ctx, pal(color || '#1f8f8c'), t * 6); ctx.restore(); };
  // worn on the tip of his tail, lying on its side: the cuff swallows his tail, the wheels trail out behind
  window.drawSkateWorn = function (ctx, tip, prev, color, t) {
    const ang = Math.atan2(tip.y - prev.y, tip.x - prev.x), flip = Math.cos(ang) < 0 ? -1 : 1, wob = Math.sin(t * 9) * .04;
    ctx.save(); ctx.translate(tip.x, tip.y); ctx.rotate(ang + wob * flip); ctx.scale(1, flip);
    ctx.translate(-2, 0); ctx.rotate(-Math.PI / 2); ctx.scale(.36, .36); ctx.translate(18, 74);   // the cuff's opening at his tail tip
    side(ctx, pal(color || '#1f8f8c'), t * .5); ctx.restore();
  };
  const _tw = drawTailwear;
  drawTailwear = window.drawTailwear = function (ctx, kind, body, t, color) {
    if (kind !== 'skate' || !body || body.length < 4) return _tw.apply(this, arguments);
    const tip = body[body.length - 1], prev = body[body.length - 4], ang = Math.atan2(tip.y - prev.y, tip.x - prev.x);
    ctx.save(); ctx.globalAlpha *= .18; ctx.fillStyle = '#1a1020'; ctx.beginPath(); ctx.ellipse(tip.x + Math.cos(ang) * 12, tip.y + 5, 14, 2.2, 0, 0, 7); ctx.fill(); ctx.restore();
    drawSkateWorn(ctx, tip, prev, color, t);
  };
  window.SKATE2 = { side, front, turned, pal };
})();
