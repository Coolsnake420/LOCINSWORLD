// His pantry: the sweet things you can mix into a bowl for him. Each one can be drawn on its own (on a pantry shelf)
// or as a few pieces heaped in the bowl. Loaded by the overlay and by settings.
const PANTRY = [
  ['gummy', 'Gummy bears'], ['cotton', 'Cotton candy'], ['worms', 'Sour worms'], ['rope', 'Candy rope'], ['cereal', 'Fruity cereal'],
  ['mallow', 'Marshmallows'], ['hearts', 'Candy hearts'], ['rock', 'Rock candy'], ['lolly', 'Lollipops'], ['sprinkles', 'Sprinkles'], ['choco', 'Choco drops'], ['popcorn', 'Caramel popcorn'],
];
const PANTRY_KEYS = PANTRY.map((p) => p[0]);
function snkHash(i) { const s = Math.sin(i * 91.7 + 13.1) * 43758.5; return s - Math.floor(s); }
const SNK_INK = 'rgba(28,18,36,.75)';
// one piece of a sweet, about 8 * s across, centred on (x, y)
function drawSweet(g, k, x, y, s = 1, i = 0) {
  const r = snkHash(i), r2 = snkHash(i + 7);
  g.save(); g.translate(x, y); g.scale(s, s); g.rotate((r - .5) * 1.2); g.lineWidth = .9 / s * s; g.strokeStyle = SNK_INK;
  if (k === 'gummy') { const c = ['#ff3d5a', '#ffb000', '#39d353', '#ff8ac0', '#ffffff', '#8a5cff'][i % 6]; g.fillStyle = c; g.globalAlpha = .92;
    g.beginPath(); g.arc(0, -3.4, 2.4, 0, 7); g.arc(-2, -5.4, 1, 0, 7); g.arc(2, -5.4, 1, 0, 7); g.fill(); g.beginPath(); g.ellipse(0, .4, 2.9, 3.4, 0, 0, 7); g.fill(); [[-2.6, -1.2], [2.6, -1.2], [-1.8, 3.4], [1.8, 3.4]].forEach(([a, b]) => { g.beginPath(); g.arc(a, b, 1.1, 0, 7); g.fill(); });
    g.globalAlpha = 1; g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.arc(-1, -4, .7, 0, 7); g.fill(); }
  else if (k === 'cotton') { const c = i % 2 ? '#8fd8ff' : '#ffa8d6'; for (let q = 0; q < 6; q++) { g.fillStyle = q % 2 ? c : '#fff0f8'; g.globalAlpha = .9; g.beginPath(); g.arc(Math.cos(q * 1.1) * 3, Math.sin(q * 1.7) * 2.4 - 1, 3 + snkHash(i + q) * 1.4, 0, 7); g.fill(); } g.globalAlpha = 1; }
  else if (k === 'worms') { const a = ['#ff3d5a', '#ffe600', '#39d353', '#00c8ff'], w = (u) => a[(Math.floor(u * 3) + i) % 4]; for (let q = 0; q < 6; q++) { const u = q / 5; g.strokeStyle = w(u); g.lineWidth = 2.4; g.lineCap = 'round'; g.beginPath(); g.moveTo(-6 + u * 12, Math.sin(u * 5 + i) * 2); g.lineTo(-4 + u * 12, Math.sin((u + .2) * 5 + i) * 2); g.stroke(); }
    g.fillStyle = 'rgba(255,255,255,.9)'; for (let q = 0; q < 8; q++) { g.fillRect(-6 + q * 1.6, Math.sin(q + i) * 2 - 1.3, .5, .5); } }
  else if (k === 'rope') { g.strokeStyle = '#ff3d8b'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(-7, 1); g.quadraticCurveTo(0, -3, 7, 1); g.stroke(); const cs = ['#ffe600', '#39d353', '#00c8ff', '#8a5cff', '#ff8a00']; for (let q = 0; q < 14; q++) { const u = q / 13, px = -7 + u * 14, py = 1 - Math.sin(u * Math.PI) * 2.6 + (snkHash(i + q) - .5) * 2.4; g.fillStyle = cs[q % 5]; g.fillRect(px - .6, py - .6, 1.2, 1.2); } }
  else if (k === 'cereal') { const c = ['#ff3d5a', '#ffb000', '#ffe600', '#39d353', '#8a5cff', '#00c8ff'][i % 6]; g.fillStyle = c; g.beginPath(); g.arc(0, 0, 3.2, 0, 7); g.arc(0, 0, 1.3, 0, 7, true); g.fill('evenodd'); g.stroke(); }
  else if (k === 'mallow') { const c = ['#ffffff', '#ffd6ea', '#d6f0ff', '#fff3b0'][i % 4]; g.fillStyle = c; g.beginPath(); g.roundRect(-3, -2.4, 6, 4.8, 1.8); g.fill(); g.stroke(); g.fillStyle = 'rgba(0,0,0,.06)'; g.fillRect(-3, .8, 6, 1.6); }
  else if (k === 'hearts') { const c = ['#ffb3d1', '#c8f2c2', '#fff3b0', '#d6c8ff', '#ffd2b0'][i % 5]; g.fillStyle = c; g.beginPath(); g.moveTo(0, 3.4); g.bezierCurveTo(-5, 0, -3.4, -4, 0, -1.6); g.bezierCurveTo(3.4, -4, 5, 0, 0, 3.4); g.fill(); g.stroke(); g.fillStyle = '#ff3d5a'; g.font = '700 2.2px sans-serif'; g.textAlign = 'center'; g.fillText(['XO', 'HI', 'LUV', 'YAY', '4U'][i % 5], 0, .6); }
  else if (k === 'rock') { const c = ['#bde8ff', '#ffc2e6', '#d8c8ff'][i % 3]; g.fillStyle = c; g.globalAlpha = .9; g.beginPath(); g.moveTo(-3, 2); g.lineTo(-3.4, -1.6); g.lineTo(-.6, -3.6); g.lineTo(2.8, -2.2); g.lineTo(3.4, 1.4); g.lineTo(.4, 3.4); g.closePath(); g.fill(); g.globalAlpha = 1; g.stroke(); g.strokeStyle = 'rgba(255,255,255,.8)'; g.beginPath(); g.moveTo(-1.6, -1.6); g.lineTo(.4, -2.6); g.stroke(); }
  else if (k === 'lolly') { g.strokeStyle = '#f6f2ea'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(0, 1); g.lineTo(0, 7); g.stroke(); g.strokeStyle = SNK_INK; g.lineWidth = .9; g.fillStyle = '#fff'; g.beginPath(); g.arc(0, -1.5, 3.6, 0, 7); g.fill(); g.stroke();
    const c = ['#ff3d8b', '#00c8ff', '#ff8a00'][i % 3]; g.strokeStyle = c; g.lineWidth = 1.1; g.beginPath(); for (let a = 0; a < 12; a += .3) { const rr = a * .28; g.lineTo(Math.cos(a) * rr, -1.5 + Math.sin(a) * rr); } g.stroke(); }
  else if (k === 'sprinkles') { const cs = ['#ff3d5a', '#ffe600', '#39d353', '#00c8ff', '#8a5cff', '#ffffff', '#ff8a00']; for (let q = 0; q < 9; q++) { g.save(); g.translate((snkHash(i * 9 + q) - .5) * 9, (snkHash(i * 9 + q + 3) - .5) * 6); g.rotate(snkHash(q + i) * 6); g.fillStyle = cs[q % 7]; g.beginPath(); g.roundRect(-1.6, -.45, 3.2, .9, .45); g.fill(); g.restore(); } }
  else if (k === 'choco') { g.fillStyle = '#6b3a1e'; g.beginPath(); g.moveTo(-3, 2); g.quadraticCurveTo(-3.4, -1, 0, -3.6); g.quadraticCurveTo(3.4, -1, 3, 2); g.quadraticCurveTo(0, 3, -3, 2); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,.3)'; g.beginPath(); g.ellipse(-1, -1, .7, 1.4, .4, 0, 7); g.fill(); }
  else if (k === 'popcorn') { const c = i % 3 ? '#e8a73a' : '#fff4d6'; g.fillStyle = c; [[0, 0, 2.4], [-2, -1.4, 1.8], [2, -1.2, 1.9], [-.6, -2.8, 1.6], [1.6, 1.4, 1.5]].forEach(([a, b, rr]) => { g.beginPath(); g.arc(a, b, rr, 0, 7); g.fill(); }); g.strokeStyle = 'rgba(120,60,10,.5)'; g.lineWidth = .5; g.beginPath(); g.arc(0, 0, 2.4, 0, 7); g.stroke(); }
  g.restore();
}
// the big bowl, heaped with whatever's in it; left = how much is still there (1 = full)
function drawBowl(g, x, y, s, items, left = 1, t = 0) {
  const list = items && items.length ? items : ['gummy', 'cereal', 'mallow'];
  g.save(); g.translate(x, y); g.scale(s, s);
  { const gr = g.createRadialGradient(0, 1, 0, 0, 1, 30); gr.addColorStop(0, 'rgba(15,8,25,0.3)'); gr.addColorStop(1, 'rgba(15,8,25,0)'); g.save(); g.scale(1, .2); g.fillStyle = gr; g.beginPath(); g.arc(0, 5, 30, 0, 7); g.fill(); g.restore(); }
  // the back rim
  g.beginPath(); g.ellipse(0, -16, 24, 4, 0, Math.PI, 0); g.strokeStyle = SNK_INK; g.lineWidth = 1.6; g.stroke();
  // the heap, built back to front, shrinking as he eats
  if (left > .02) { const n = Math.ceil(30 * left); for (let i = 0; i < n; i++) { const k = list[i % list.length], a = snkHash(i) * Math.PI, rr = snkHash(i + 3) * 18 * (.6 + .4 * left);
      drawSweet(g, k, Math.cos(a) * rr * (i % 2 ? 1 : -1), -16 - Math.sin(a) * 6 * left - (1 - Math.abs(Math.cos(a))) * 8 * left - (i / n) * 3, 1, i); } }
  // the bowl: a glossy dish with a rainbow band
  g.beginPath(); g.moveTo(-24, -16); g.quadraticCurveTo(-22, 0, -10, 0); g.lineTo(10, 0); g.quadraticCurveTo(22, 0, 24, -16); g.closePath();
  const gr = g.createLinearGradient(-24, 0, 24, 0); gr.addColorStop(0, '#ff8ac0'); gr.addColorStop(.5, '#ffd6ea'); gr.addColorStop(1, '#e05a9a'); g.fillStyle = gr; g.fill(); g.strokeStyle = SNK_INK; g.lineWidth = 1.8; g.stroke();
  const band = ['#ff3d5a', '#ffb000', '#ffe600', '#39d353', '#00c8ff', '#8a5cff']; band.forEach((c, i) => { g.strokeStyle = c; g.lineWidth = 1.1; g.beginPath(); g.moveTo(-21 + i * .4, -10 + i * 1.1); g.quadraticCurveTo(0, -6 + i * 1.1, 21 - i * .4, -10 + i * 1.1); g.stroke(); });
  g.beginPath(); g.ellipse(0, -16, 24, 4, 0, 0, Math.PI); g.strokeStyle = SNK_INK; g.lineWidth = 1.6; g.stroke();
  g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(-14, -9, 2, 4, .5, 0, 7); g.fill();
  g.restore();
}
