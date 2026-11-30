// Inside Locin's tiny house: a cutaway dollhouse with his bedroom (and the
// shelf of trinkets he's brought you from his travels) upstairs, and a little
// kitchen and living room downstairs. Plus the trinkets themselves.
//
// The cutaway is drawn in its own little coordinate space, 300 wide and 260
// tall, and scaled onto the screen by locin.js.

const HOUSE_W = 300, HOUSE_H = 260;

// ---------------------------------------------------------------- trinkets
// Each kind: a name for its card, how rare it is, and how to draw it (about 14 across, centred on 0,0).
const TRINKETS = {
  pebble: { name: 'Smooth pebble', rare: 0, draw(g) {
    g.beginPath(); g.ellipse(0, 1, 6.5, 4.6, -0.2, 0, Math.PI * 2); fShape(g, fGrad(g, -6, -4, 6, 5, [[0, '#c9c4cf'], [1, '#8a8594']]), 1);
    g.fillStyle = 'rgba(255,255,255,0.6)'; g.beginPath(); g.ellipse(-2, -1, 2, 1, -0.3, 0, Math.PI * 2); g.fill(); } },
  shell: { name: 'Little seashell', rare: 0, draw(g) {
    g.beginPath(); g.moveTo(0, 5); g.lineTo(-7, -2); g.quadraticCurveTo(0, -9, 7, -2); g.closePath(); fShape(g, fGrad(g, 0, -7, 0, 5, [[0, '#ffe1dc'], [1, '#e9a49b']]), 1);
    g.strokeStyle = 'rgba(160,80,70,0.6)'; g.lineWidth = 0.6; for (const a of [-0.9, -0.45, 0, 0.45, 0.9]) { g.beginPath(); g.moveTo(0, 5); g.lineTo(Math.sin(a) * 7, 5 - Math.cos(a) * 10); g.stroke(); } } },
  postcard: { name: 'Tiny postcard', rare: 0, draw(g) {
    g.save(); g.rotate(-0.12); fRound(g, -8, -5, 16, 11, 1.2); fShape(g, '#f6ecd8', 1);
    g.fillStyle = '#86c5ef'; g.fillRect(-6.5, -3.5, 7, 5.5); g.fillStyle = '#7fa35a'; g.fillRect(-6.5, 0.5, 7, 1.5);
    g.fillStyle = '#d9573d'; g.fillRect(3, -3.5, 3, 3.5); g.strokeStyle = 'rgba(80,60,40,0.5)'; g.lineWidth = 0.5;
    g.beginPath(); g.moveTo(2, 2); g.lineTo(6.5, 2); g.moveTo(2, 3.6); g.lineTo(6.5, 3.6); g.stroke(); g.restore(); } },
  cap: { name: 'Bottle cap', rare: 0, draw(g) {
    g.beginPath(); for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2, r = i % 2 ? 6.2 : 7; g.lineTo(Math.cos(a) * r, Math.sin(a) * r * 0.9); } g.closePath(); fShape(g, '#c9474c', 1);
    g.beginPath(); g.ellipse(0, 0, 4.4, 3.9, 0, 0, Math.PI * 2); g.fillStyle = '#e6d7a8'; g.fill(); g.fillStyle = '#a32d33'; g.beginPath(); g.arc(0, 0, 1.6, 0, Math.PI * 2); g.fill(); } },
  feather: { name: 'Blue feather', rare: 1, draw(g) {
    g.save(); g.rotate(-0.6); g.beginPath(); g.moveTo(0, 8); g.quadraticCurveTo(-5, 0, 0, -9); g.quadraticCurveTo(5, 0, 0, 8); g.closePath(); fShape(g, fGrad(g, -4, 0, 4, 0, [[0, '#3f7fbd'], [1, '#86c5ef']]), 1);
    g.strokeStyle = '#e8f4ff'; g.lineWidth = 0.6; g.beginPath(); g.moveTo(0, 9); g.lineTo(0, -8); g.stroke(); g.restore(); } },
  flower: { name: 'Pressed flower', rare: 1, draw(g) {
    for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; g.beginPath(); g.ellipse(Math.cos(a) * 3.6, Math.sin(a) * 3.6, 3, 2, a, 0, Math.PI * 2); fShape(g, '#f0a6c0', 0.7); }
    g.fillStyle = '#f2c14e'; g.beginPath(); g.arc(0, 0, 1.8, 0, Math.PI * 2); g.fill(); } },
  key: { name: 'Old brass key', rare: 1, draw(g) {
    g.save(); g.rotate(-0.5); g.strokeStyle = F.line; g.lineWidth = 3; g.beginPath(); g.moveTo(-1, 0); g.lineTo(8, 0); g.stroke();
    g.strokeStyle = '#c9a14f'; g.lineWidth = 1.8; g.stroke();
    g.beginPath(); g.arc(-4, 0, 3.4, 0, Math.PI * 2); g.lineWidth = 3.2; g.strokeStyle = F.line; g.stroke(); g.lineWidth = 1.8; g.strokeStyle = '#ecd08b'; g.stroke();
    g.fillStyle = '#c9a14f'; g.fillRect(5, 0, 1.6, 3); g.fillRect(7.4, 0, 1.4, 2.2); g.restore(); } },
  marble: { name: 'Glass marble', rare: 1, draw(g) {
    g.beginPath(); g.arc(0, 0, 5.4, 0, Math.PI * 2); fShape(g, fGrad(g, -5, -5, 5, 5, [[0, '#cfeeff'], [1, '#3f7fbd']]), 1);
    g.strokeStyle = '#d9573d'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-3, 2); g.quadraticCurveTo(0, -2, 3, 1); g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.85)'; g.beginPath(); g.arc(-2, -2.2, 1.2, 0, Math.PI * 2); g.fill(); } },
  acorn: { name: 'Acorn', rare: 0, draw(g) {
    g.beginPath(); g.ellipse(0, 2, 4.4, 5, 0, 0, Math.PI * 2); fShape(g, '#b98a5c', 1);
    g.beginPath(); g.ellipse(0, -2.4, 5.4, 3, 0, Math.PI, Math.PI * 2); g.lineTo(5.4, -2.4); g.closePath(); fShape(g, '#6e4a2c', 1);
    g.strokeStyle = '#6e4a2c'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(0, -5); g.lineTo(1, -7.5); g.stroke(); } },
  ticket: { name: 'Ticket stub', rare: 0, draw(g) {
    g.save(); g.rotate(0.15); g.beginPath(); g.moveTo(-8, -4); g.lineTo(8, -4); g.lineTo(8, -1); g.arc(8, 0, 1, -Math.PI / 2, Math.PI / 2, true); g.lineTo(8, 4); g.lineTo(-8, 4); g.lineTo(-8, 1); g.arc(-8, 0, 1, Math.PI / 2, -Math.PI / 2, true); g.closePath();
    fShape(g, '#f2c14e', 1); g.setLineDash([1, 1]); g.strokeStyle = 'rgba(80,50,20,0.6)'; g.lineWidth = 0.6; g.beginPath(); g.moveTo(3, -4); g.lineTo(3, 4); g.stroke(); g.setLineDash([]);
    g.fillStyle = 'rgba(80,50,20,0.55)'; g.fillRect(-6, -1.5, 7, 1); g.fillRect(-6, 0.6, 5, 1); g.restore(); } },
  crystal: { name: 'Glowing crystal', rare: 2, draw(g, t) {
    const gl = g.createRadialGradient(0, 0, 1, 0, 0, 12); gl.addColorStop(0, `rgba(127,227,212,${0.45 + 0.15 * Math.sin((t || 0) * 2)})`); gl.addColorStop(1, 'rgba(127,227,212,0)');
    g.fillStyle = gl; g.beginPath(); g.arc(0, 0, 12, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.moveTo(0, -8); g.lineTo(4, -2); g.lineTo(2.5, 6); g.lineTo(-2.5, 6); g.lineTo(-4, -2); g.closePath(); fShape(g, fGrad(g, -4, 0, 4, 0, [[0, '#5fc9b8'], [1, '#c9fff4']]), 1);
    g.strokeStyle = 'rgba(255,255,255,0.7)'; g.lineWidth = 0.6; g.beginPath(); g.moveTo(0, -8); g.lineTo(0.5, 6); g.stroke(); } },
  lantern: { name: 'Star lantern', rare: 2, draw(g, t) {
    const gl = g.createRadialGradient(0, 1, 1, 0, 1, 12); gl.addColorStop(0, `rgba(255,214,140,${0.5 + 0.15 * Math.sin((t || 0) * 3)})`); gl.addColorStop(1, 'rgba(255,214,140,0)');
    g.fillStyle = gl; g.beginPath(); g.arc(0, 1, 12, 0, Math.PI * 2); g.fill();
    g.strokeStyle = F.line; g.lineWidth = 1; g.beginPath(); g.arc(0, -6, 2, Math.PI, 0); g.stroke();
    fRound(g, -4, -5, 8, 10, 2); fShape(g, '#ffe7b0', 1);
    g.fillStyle = '#d9573d'; g.beginPath(); for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2 - Math.PI / 2, r = i % 2 ? 1.1 : 2.6; g.lineTo(Math.cos(a) * r, 0.5 + Math.sin(a) * r); } g.closePath(); g.fill(); } },
};
const TRINKET_POOL = [['pebble', 5], ['shell', 4], ['postcard', 4], ['cap', 4], ['acorn', 4], ['ticket', 3], ['feather', 2], ['flower', 2], ['key', 1.5], ['marble', 1.5], ['crystal', 0.5]];


// ---- more things Locin finds on his travels (each about 14 across)
const P2 = Math.PI * 2;
Object.assign(TRINKETS, {
  fancyegg: { name: 'Ornate jewelled egg', rare: 2, from: 'From an old palace attic', draw(g, t) {
    g.beginPath(); g.ellipse(0, 0.5, 5.6, 7.4, 0, 0, P2); fShape(g, fGrad(g, -5, -7, 5, 7, [[0, '#ffd6e8'], [.5, '#c94f8a'], [1, '#6a1f4a']]), 1);
    g.strokeStyle = '#f2c14e'; g.lineWidth = 1.2; g.beginPath(); g.ellipse(0, 0.5, 5.6, 1.6, 0, 0, P2); g.stroke(); g.beginPath(); g.moveTo(0, -6.9); g.lineTo(0, 7.9); g.stroke();
    [[-2.8, -3.4], [2.8, -3.4], [-3, 4], [3, 4]].forEach(([x, y]) => { g.fillStyle = '#7fe3d4'; g.beginPath(); g.arc(x, y, 1, 0, P2); g.fill(); });
    g.fillStyle = '#f2c14e'; g.beginPath(); g.arc(0, -8, 1.4, 0, P2); g.fill(); g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.ellipse(-2, -3, 1, 2, .4, 0, P2); g.fill(); } },
  silvereye: { name: 'Small silver eye', rare: 2, from: 'Watching from a riverbed', draw(g, t) {
    g.beginPath(); g.moveTo(-7.5, 0); g.quadraticCurveTo(0, -7, 7.5, 0); g.quadraticCurveTo(0, 7, -7.5, 0); g.closePath(); fShape(g, fGrad(g, 0, -5, 0, 5, [[0, '#f4f6fa'], [1, '#9aa3b3']]), 1);
    g.beginPath(); g.arc(0, 0, 3.2, 0, P2); fShape(g, fGrad(g, -3, -3, 3, 3, [[0, '#dfe6f0'], [1, '#6f7b8f']]), .8);
    const lk = Math.sin((t || 0) * .7) * 1; g.fillStyle = '#2a3140'; g.beginPath(); g.arc(lk, 0, 1.5, 0, P2); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(-1 + lk, -1.1, .6, 0, P2); g.fill(); } },
  dreamcatcher: { name: 'Dreamcatcher', rare: 1, from: 'Hung above a sleepy porch', draw(g, t) {
    g.strokeStyle = F.line; g.lineWidth = 2.2; g.beginPath(); g.arc(0, -2, 5.6, 0, P2); g.stroke(); g.strokeStyle = '#c9a14f'; g.lineWidth = 1.2; g.stroke();
    g.strokeStyle = 'rgba(240,230,210,.85)'; g.lineWidth = .5; for (let i = 0; i < 7; i++) { const a = i / 7 * P2, b = (i + 3) / 7 * P2; g.beginPath(); g.moveTo(Math.cos(a) * 5.4, -2 + Math.sin(a) * 5.4); g.lineTo(Math.cos(b) * 5.4, -2 + Math.sin(b) * 5.4); g.stroke(); }
    g.fillStyle = '#d9573d'; g.beginPath(); g.arc(0, -2, .9, 0, P2); g.fill();
    [-3.5, 0, 3.5].forEach((x, i) => { const sw = Math.sin((t || 0) * 2 + i) * .6; g.strokeStyle = '#8a5a3b'; g.lineWidth = .6; g.beginPath(); g.moveTo(x, 3); g.lineTo(x + sw, 6); g.stroke(); g.beginPath(); g.ellipse(x + sw, 8, 1.1, 2.4, 0, 0, P2); fShape(g, i === 1 ? '#86c5ef' : '#f2efe6', .5); }); } },
  guitarstring: { name: 'Jimi Hendrix guitar string', rare: 2, from: 'Snapped at a famous ’69 show', draw(g, t) {
    g.save(); g.rotate(-.3); g.strokeStyle = '#4a4a55'; g.lineWidth = 2.2; g.beginPath(); for (let i = 0; i <= 30; i++) { const a = i / 30 * P2 * 1.6; g.lineTo(Math.cos(a) * (6 - i * .08), Math.sin(a) * (3.2 - i * .04) + (i - 15) * .12); } g.stroke(); g.strokeStyle = '#e3e7ee'; g.lineWidth = 1.2; g.beginPath(); for (let i = 0; i <= 30; i++) { const a = i / 30 * P2 * 1.6; g.lineTo(Math.cos(a) * (6 - i * .08), Math.sin(a) * (3.2 - i * .04) + (i - 15) * .12); } g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = .4; g.stroke(); g.beginPath(); g.arc(6, 0, 1.3, 0, P2); fShape(g, '#c9a14f', .6);
    g.beginPath(); g.moveTo(-6, -7.5); g.quadraticCurveTo(-2.5, -9, 0, -7.5); g.quadraticCurveTo(-1.5, -3.5, -3, -2.5); g.quadraticCurveTo(-4.5, -3.5, -6, -7.5); g.closePath(); fShape(g, '#7a3cc4', .7); g.restore(); } },
  snowglobe: { name: 'Snow globe', rare: 1, from: 'From a winter market', draw(g, t) {
    g.beginPath(); g.arc(0, -1.5, 5.8, 0, P2); fShape(g, 'rgba(190,230,255,.55)', 1); g.fillStyle = '#2f6b3a'; g.beginPath(); g.moveTo(0, -5); g.lineTo(2.6, 0); g.lineTo(-2.6, 0); g.closePath(); g.fill();
    for (let i = 0; i < 6; i++) { const y = -6 + ((i * 1.7 + (t || 0) * 1.5) % 7); g.fillStyle = '#fff'; g.beginPath(); g.arc(-3.5 + i * 1.4, y, .45, 0, P2); g.fill(); }
    fRound(g, -5, 3.4, 10, 3.6, 1); fShape(g, '#8a5a3b', .8); g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.ellipse(-2.4, -4, 1, 1.8, .5, 0, P2); g.fill(); } },
  clover: { name: 'Four-leaf clover', rare: 1, from: 'Found in a lucky meadow', draw(g) {
    for (let i = 0; i < 4; i++) { const a = i / 4 * P2 + .78; g.beginPath(); g.ellipse(Math.cos(a) * 3.2, -1 + Math.sin(a) * 3.2, 3, 2.2, a, 0, P2); fShape(g, '#5aa64c', .7); }
    g.strokeStyle = '#3f7a3c'; g.lineWidth = 1; g.beginPath(); g.moveTo(0, -1); g.quadraticCurveTo(1, 4, 3, 7); g.stroke(); } },
  pocketwatch: { name: 'Pocket watch', rare: 2, from: 'Still ticking, somehow', draw(g, t) {
    g.beginPath(); g.arc(0, 1, 6, 0, P2); fShape(g, fGrad(g, -6, -5, 6, 7, [[0, '#ffe7a3'], [1, '#b8862f']]), 1); g.beginPath(); g.arc(0, 1, 4.6, 0, P2); fShape(g, '#fbf6ea', .6);
    g.beginPath(); g.arc(0, -5.6, 1.4, 0, P2); g.strokeStyle = '#b8862f'; g.lineWidth = 1; g.stroke();
    const a = (t || 0) * .5; g.strokeStyle = '#2a2a30'; g.lineWidth = .7; g.beginPath(); g.moveTo(0, 1); g.lineTo(Math.cos(a) * 3.4, 1 + Math.sin(a) * 3.4); g.moveTo(0, 1); g.lineTo(0, -1.4); g.stroke(); } },
  bottlemsg: { name: 'Message in a bottle', rare: 1, from: 'Washed up on a far shore', draw(g) {
    g.save(); g.rotate(-.5); fRound(g, -7, -3, 11, 6, 2.5); fShape(g, 'rgba(150,210,190,.7)', 1); g.beginPath(); g.rect(4, -1.6, 3, 3.2); fShape(g, '#8a5a3b', .8);
    g.beginPath(); g.rect(-5, -1.6, 7, 3.2); g.fillStyle = '#f6ecd8'; g.fill(); g.strokeStyle = '#d9573d'; g.lineWidth = .5; g.beginPath(); g.moveTo(-1.5, -1.6); g.lineTo(-1.5, 1.6); g.stroke(); g.restore(); } },
  meteorite: { name: 'Meteorite chip', rare: 2, from: 'Fell from the sky one night', draw(g, t) {
    const gl = g.createRadialGradient(0, 0, 1, 0, 0, 10); gl.addColorStop(0, `rgba(255,140,90,${.25 + .1 * Math.sin((t || 0) * 2)})`); gl.addColorStop(1, 'rgba(255,140,90,0)'); g.fillStyle = gl; g.beginPath(); g.arc(0, 0, 10, 0, P2); g.fill();
    g.beginPath(); [[-6, -1], [-3, -5], [2, -5.5], [6, -2], [5, 3], [0, 5.5], [-5, 3.5]].forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); fShape(g, fGrad(g, -5, -5, 5, 5, [[0, '#6a6358'], [1, '#2a2622']]), 1);
    g.fillStyle = '#ffb37a'; [[-2, -2], [2, 1], [-1, 3]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, .7, 0, P2); g.fill(); }); } },
  compass: { name: 'Tiny compass', rare: 1, from: 'Always points somewhere new', draw(g, t) {
    g.beginPath(); g.arc(0, 0, 6, 0, P2); fShape(g, '#b8862f', 1); g.beginPath(); g.arc(0, 0, 4.6, 0, P2); fShape(g, '#f6ecd8', .6);
    const a = Math.sin((t || 0) * 1.3) * .5; g.save(); g.rotate(a); g.fillStyle = '#d9573d'; g.beginPath(); g.moveTo(0, -4); g.lineTo(1.2, 0); g.lineTo(-1.2, 0); g.closePath(); g.fill(); g.fillStyle = '#3d5a8a'; g.beginPath(); g.moveTo(0, 4); g.lineTo(1.2, 0); g.lineTo(-1.2, 0); g.closePath(); g.fill(); g.restore(); } },
  luckycoin: { name: 'Lucky coin', rare: 0, from: 'Heads every time', draw(g) {
    g.beginPath(); g.ellipse(0, 0, 6, 6, 0, 0, P2); fShape(g, fGrad(g, -5, -5, 5, 5, [[0, '#fff1b0'], [1, '#c99a2e']]), 1); g.strokeStyle = 'rgba(140,100,30,.6)'; g.lineWidth = .6; g.beginPath(); g.arc(0, 0, 4.4, 0, P2); g.stroke();
    g.fillStyle = 'rgba(140,100,30,.75)'; g.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * P2 - Math.PI / 2, r = i % 2 ? 1.2 : 2.8; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); } },
  crane: { name: 'Paper crane', rare: 1, from: 'Folded by someone kind', draw(g) {
    g.beginPath(); g.moveTo(-7, 1); g.lineTo(-1, -1); g.lineTo(0, -7); g.lineTo(2, -1); g.lineTo(7, -3); g.lineTo(3, 2); g.lineTo(-1, 3); g.closePath(); fShape(g, '#ff9ad5', .8);
    g.strokeStyle = 'rgba(150,40,100,.5)'; g.lineWidth = .5; g.beginPath(); g.moveTo(-1, -1); g.lineTo(3, 2); g.moveTo(0, -7); g.lineTo(-1, 3); g.stroke(); } },
  teacup: { name: 'Tiny teacup', rare: 0, from: 'From a garden tea party', draw(g) {
    g.beginPath(); g.ellipse(0, 5, 7, 1.8, 0, 0, P2); fShape(g, '#f6f2ea', .8); g.beginPath(); g.moveTo(-5, -2); g.quadraticCurveTo(-5, 4.5, 0, 4.5); g.quadraticCurveTo(5, 4.5, 5, -2); g.closePath(); fShape(g, '#f6f2ea', .9);
    g.beginPath(); g.arc(5.6, 0.8, 1.8, -1.4, 1.4); g.strokeStyle = F.line; g.lineWidth = 1; g.stroke(); g.fillStyle = '#7a3cc4'; g.beginPath(); g.arc(-1.5, 1, .8, 0, P2); g.arc(1.6, 1.4, .8, 0, P2); g.fill(); g.fillStyle = '#c98a4f'; g.beginPath(); g.ellipse(0, -2, 5, 1.2, 0, 0, P2); g.fill(); } },
  button: { name: 'Big red button', rare: 0, from: 'Off a snowman’s coat', draw(g) {
    g.beginPath(); g.arc(0, 0, 6, 0, P2); fShape(g, '#d6455d', 1); g.strokeStyle = 'rgba(80,10,20,.45)'; g.lineWidth = .7; g.beginPath(); g.arc(0, 0, 4.4, 0, P2); g.stroke();
    g.fillStyle = '#7a1f2d'; [[-1.3, -1.3], [1.3, -1.3], [-1.3, 1.3], [1.3, 1.3]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, .75, 0, P2); g.fill(); }); } },
  duck: { name: 'Rubber duck', rare: 0, from: 'Floated down a stream', draw(g) {
    g.beginPath(); g.ellipse(0, 2, 6.5, 4, 0, 0, P2); fShape(g, '#ffd23a', 1); g.beginPath(); g.arc(2.6, -3, 3.2, 0, P2); fShape(g, '#ffd23a', 1);
    g.beginPath(); g.moveTo(5.4, -3); g.lineTo(8, -2.4); g.lineTo(5.4, -1.6); g.closePath(); fShape(g, '#ff8a3a', .6); g.fillStyle = '#1f1f26'; g.beginPath(); g.arc(3.4, -3.8, .7, 0, P2); g.fill(); } },
  fortune: { name: 'Fortune slip', rare: 0, from: '“Adventure is near”', draw(g) {
    g.save(); g.rotate(-.15); g.beginPath(); g.rect(-8, -2.6, 16, 5.2); fShape(g, '#fbf6ea', .8); g.fillStyle = 'rgba(200,60,60,.8)'; g.fillRect(-6, -.8, 9, .9); g.fillRect(-6, .8, 6, .9); g.restore(); } },
  fossil: { name: 'Ammonite fossil', rare: 2, from: 'Older than the dinosaurs', draw(g) {
    g.beginPath(); g.arc(0, 0, 6.4, 0, P2); fShape(g, fGrad(g, -6, -6, 6, 6, [[0, '#e6d6b8'], [1, '#a88f68']]), 1);
    g.strokeStyle = 'rgba(90,70,40,.6)'; g.lineWidth = .7; g.beginPath(); for (let i = 0; i < 60; i++) { const a = i / 60 * P2 * 2.4, r = 6 - i * .09; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.stroke();
    for (let i = 0; i < 10; i++) { const a = i / 10 * P2; g.beginPath(); g.moveTo(Math.cos(a) * 3.2, Math.sin(a) * 3.2); g.lineTo(Math.cos(a) * 6, Math.sin(a) * 6); g.stroke(); } } },
  pearl: { name: 'Pearl', rare: 1, from: 'From an oyster that liked him', draw(g) {
    g.beginPath(); g.arc(0, 0, 4.6, 0, P2); fShape(g, g.createRadialGradient(-1.5, -1.5, .5, 0, 0, 5) && (() => { const r = g.createRadialGradient(-1.5, -1.5, .5, 0, 0, 5); r.addColorStop(0, '#ffffff'); r.addColorStop(1, '#d9cfe6'); return r; })(), .8);
    g.fillStyle = 'rgba(255,200,230,.35)'; g.beginPath(); g.arc(1.4, 1.2, 1.8, 0, P2); g.fill(); } },
  stamp: { name: 'Vintage stamp', rare: 0, from: 'Peeled off an old letter', draw(g) {
    g.beginPath(); for (let i = 0; i < 28; i++) { const side = Math.floor(i / 7), k = (i % 7) / 7, r = i % 2 ? 0 : .6, pts = [[-6 + 12 * k, -7.5 + r], [6 - r, -7 + 14 * k], [6 - 12 * k, 7.5 - r], [-6 + r, 7 - 14 * k]]; g.lineTo(...pts[side]); } g.closePath(); fShape(g, '#f6ecd8', .7);
    g.fillStyle = '#3d5a8a'; g.fillRect(-4.4, -5.6, 8.8, 9); g.fillStyle = '#f2c14e'; g.beginPath(); g.arc(0, -1.2, 2.2, 0, P2); g.fill(); g.fillStyle = '#7fb069'; g.fillRect(-4.4, 1.2, 8.8, 2.2); } },
  paperboat: { name: 'Paper boat', rare: 0, from: 'Sailed across a puddle', draw(g) {
    g.beginPath(); g.moveTo(-7.5, 0); g.lineTo(7.5, 0); g.lineTo(5, 4); g.lineTo(-5, 4); g.closePath(); fShape(g, '#e9f0f7', .8); g.beginPath(); g.moveTo(-3, 0); g.lineTo(0, -6.5); g.lineTo(3, 0); g.closePath(); fShape(g, '#f6f9fc', .8); } },
  dice: { name: 'Lucky die', rare: 0, from: 'Always rolls a six', draw(g) {
    fRound(g, -5.5, -5.5, 11, 11, 2.4); fShape(g, '#fbfbfb', 1); g.fillStyle = '#1f1f26'; [[-2.6, -2.6], [2.6, -2.6], [-2.6, 0], [2.6, 0], [-2.6, 2.6], [2.6, 2.6]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, .95, 0, P2); g.fill(); }); } },
  dragonscale: { name: 'Dragon scale', rare: 2, from: 'Shed somewhere very warm', draw(g, t) {
    const gl = g.createRadialGradient(0, 0, 1, 0, 0, 11); gl.addColorStop(0, `rgba(57,255,20,${.2 + .1 * Math.sin((t || 0) * 2.4)})`); gl.addColorStop(1, 'rgba(57,255,20,0)'); g.fillStyle = gl; g.beginPath(); g.arc(0, 0, 11, 0, P2); g.fill();
    g.beginPath(); g.moveTo(0, -7); g.quadraticCurveTo(7, -3, 5, 4); g.quadraticCurveTo(0, 8, -5, 4); g.quadraticCurveTo(-7, -3, 0, -7); g.closePath(); fShape(g, fGrad(g, -5, -6, 5, 6, [[0, '#9fffb0'], [.5, '#2f9a5a'], [1, '#123d2a']]), 1);
    g.strokeStyle = 'rgba(200,255,220,.6)'; g.lineWidth = .6; g.beginPath(); g.moveTo(0, -6); g.lineTo(0, 6); g.moveTo(-3, -2); g.lineTo(0, 1); g.lineTo(3, -2); g.stroke(); } },
});
TRINKET_POOL.push(['fancyegg', .6], ['silvereye', .6], ['dreamcatcher', 1.4], ['guitarstring', .5], ['snowglobe', 1.4], ['clover', 1.6], ['pocketwatch', .7], ['bottlemsg', 1.4], ['meteorite', .6], ['compass', 1.4], ['luckycoin', 3], ['crane', 1.6], ['teacup', 2.6], ['button', 2.6], ['duck', 2.8], ['fortune', 2.6], ['fossil', .6], ['pearl', 1.4], ['stamp', 2.6], ['paperboat', 2.6], ['dice', 2.4], ['dragonscale', .3]);

// Which trinket he brings: the very first meeting always brings a star lantern.
function pickTrinket(firstTime) {
  if (firstTime) return 'lantern';
  let r = Math.random() * TRINKET_POOL.reduce((a, p) => a + p[1], 0);
  for (const [k, w] of TRINKET_POOL) { r -= w; if (r <= 0) return k; }
  return 'pebble';
}
function drawTrinket(g, kind, x, y, s = 1, t = 0) {
  const T = TRINKETS[kind]; if (!T) return;
  g.save(); g.translate(x, y); g.scale(s, s); T.draw(g, t); g.restore();
}

// ---------------------------------------------------------------- the cutaway
const SHELF = { x0: 168, x1: 284, rows: [96, 124, 152], perRow: 5 };   // where trinkets sit (bottom of each shelf)
function shelfSlot(i) {
  const row = Math.floor(i / SHELF.perRow), col = i % SHELF.perRow;
  if (row >= SHELF.rows.length) return null;
  const step = (SHELF.x1 - SHELF.x0) / SHELF.perRow;
  return { x: SHELF.x0 + step * (col + 0.5), y: SHELF.rows[row] - 7 };
}

// Draw the inside of the house. opts: { t, night, inside (is Locin home), trinkets: [...], hover (index), sel (index) }
function drawHouseInside(g, opts) {
  const t = opts.t || 0, night = !!opts.night;
  // outline of the cut-open A-frame
  const shell = () => { g.beginPath(); g.moveTo(0, 74); g.lineTo(150, 0); g.lineTo(300, 74); g.lineTo(300, 260); g.lineTo(0, 260); g.closePath(); };
  g.save();
  g.shadowColor = 'rgba(10,6,20,0.45)'; g.shadowBlur = 18; g.shadowOffsetY = 6;
  shell(); g.fillStyle = '#2a1d16'; g.fill();
  g.restore();
  g.save(); shell(); g.clip();
  // back walls: warm wallpaper upstairs, plaster downstairs
  g.fillStyle = night ? '#4b3a36' : '#e9d3b4'; g.fillRect(0, 0, 300, 166);
  g.fillStyle = night ? 'rgba(255,255,255,0.03)' : 'rgba(150,100,60,0.12)';
  for (let x = 6; x < 300; x += 14) for (let y = 30; y < 166; y += 14) { g.beginPath(); g.arc(x + ((y / 14) % 2) * 7, y, 1.4, 0, Math.PI * 2); g.fill(); }
  g.fillStyle = night ? '#3f3534' : '#f1e6d4'; g.fillRect(0, 166, 300, 94);
  // warm lamp light at night
  if (night) {
    for (const [lx, ly, r] of [[70, 100, 120], [250, 220, 110], [60, 215, 100]]) {
      const gl = g.createRadialGradient(lx, ly, 4, lx, ly, r); gl.addColorStop(0, 'rgba(255,190,120,0.35)'); gl.addColorStop(1, 'rgba(255,190,120,0)');
      g.fillStyle = gl; g.fillRect(lx - r, ly - r, r * 2, r * 2);
    }
  }
  // floors
  g.fillStyle = '#9a6a45'; g.fillRect(0, 160, 300, 8); g.fillStyle = '#7a5134'; g.fillRect(0, 166, 300, 3);
  g.fillStyle = '#8a5a3b'; g.fillRect(0, 252, 300, 8);
  g.strokeStyle = 'rgba(60,35,20,0.35)'; g.lineWidth = 0.8; for (let x = 20; x < 300; x += 26) { g.beginPath(); g.moveTo(x, 160); g.lineTo(x, 166); g.stroke(); g.beginPath(); g.moveTo(x + 13, 252); g.lineTo(x + 13, 260); g.stroke(); }
  // ladder between floors
  g.strokeStyle = '#6e4a2c'; g.lineWidth = 2.4;
  g.beginPath(); g.moveTo(143, 168); g.lineTo(140, 252); g.moveTo(157, 168); g.lineTo(160, 252); g.stroke();
  g.lineWidth = 1.8; for (let y = 180; y < 252; y += 13) { g.beginPath(); g.moveTo(142, y); g.lineTo(158, y); g.stroke(); }

  // ---- bedroom (upstairs)
  // round window with the sky outside
  g.beginPath(); g.arc(150, 56, 15, 0, Math.PI * 2);
  g.fillStyle = night ? '#1d2238' : '#9fd0f0'; g.fill();
  if (night) { g.fillStyle = '#fff'; for (const [sx, sy] of [[144, 50], [156, 60], [150, 46]]) { g.beginPath(); g.arc(sx, sy, 0.8, 0, Math.PI * 2); g.fill(); } g.fillStyle = '#f6efd0'; g.beginPath(); g.arc(156, 50, 3.2, 0, Math.PI * 2); g.fill(); }
  else { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(146, 60, 6, 2.6, 0, 0, Math.PI * 2); g.fill(); }
  g.lineWidth = 3; g.strokeStyle = '#8a5a3b'; g.beginPath(); g.arc(150, 56, 15, 0, Math.PI * 2); g.stroke();
  g.lineWidth = 1.2; g.beginPath(); g.moveTo(135, 56); g.lineTo(165, 56); g.moveTo(150, 41); g.lineTo(150, 71); g.stroke();
  // pennant string under the roof
  g.strokeStyle = 'rgba(80,50,30,0.6)'; g.lineWidth = 0.7; g.beginPath(); g.moveTo(40, 58); g.quadraticCurveTo(80, 76, 118, 64); g.stroke();
  ['#a32d33', '#2d6669', '#f2c14e', '#a32d33', '#2d6669'].forEach((c, i) => { const px = 48 + i * 15, py = 63 + Math.sin((i + 0.5) / 5 * Math.PI) * 6; g.fillStyle = c; g.beginPath(); g.moveTo(px - 4, py); g.lineTo(px + 4, py); g.lineTo(px, py + 8); g.closePath(); g.fill(); });
  // bed: wooden frame, cream sheet, teal quilt, red pillow
  fRound(g, 18, 132, 100, 20, 4); fShape(g, '#8a5a3b', 1.3);
  fRound(g, 14, 110, 10, 44, 3); fShape(g, '#6e4a2c', 1.3);
  fRound(g, 112, 124, 9, 30, 3); fShape(g, '#6e4a2c', 1.3);
  fRound(g, 22, 124, 92, 12, 5); fShape(g, '#f6ecd8', 1.1);
  g.beginPath(); g.moveTo(52, 124); g.quadraticCurveTo(82, 118, 114, 124); g.lineTo(114, 140); g.quadraticCurveTo(84, 146, 52, 140); g.closePath(); fShape(g, fGrad(g, 0, 118, 0, 146, [[0, '#4b8f90'], [1, '#2d6669']]), 1.1);
  g.strokeStyle = 'rgba(255,255,255,0.25)'; g.lineWidth = 0.7; for (const qx of [66, 82, 98]) { g.beginPath(); g.moveTo(qx, 122); g.lineTo(qx, 143); g.stroke(); }
  fRound(g, 26, 114, 22, 12, 5); fShape(g, '#c9474c', 1.1);
  // bedside lamp
  fRound(g, 124, 140, 14, 12, 2); fShape(g, '#6e4a2c', 1);
  g.beginPath(); g.moveTo(126, 128); g.lineTo(136, 128); g.lineTo(139, 138); g.lineTo(123, 138); g.closePath(); fShape(g, night ? '#ffe2a8' : '#f2e2c2', 1);
  g.strokeStyle = '#c9a14f'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(131, 138); g.lineTo(131, 140); g.stroke();
  // trinket shelves on the right wall
  g.fillStyle = 'rgba(60,35,20,0.12)'; g.fillRect(SHELF.x0 - 6, 70, SHELF.x1 - SHELF.x0 + 12, 88);
  for (const y of SHELF.rows) { fRound(g, SHELF.x0 - 6, y, SHELF.x1 - SHELF.x0 + 12, 4.5, 1.5); fShape(g, '#8a5a3b', 1); g.fillStyle = 'rgba(40,20,10,0.25)'; g.fillRect(SHELF.x0 - 4, y + 4.5, SHELF.x1 - SHELF.x0 + 8, 2); }
  g.fillStyle = night ? '#e9d3b4' : '#5e3b25'; g.font = '600 7.5px -apple-system, Helvetica, sans-serif'; g.textAlign = 'center';
  g.fillText((opts.trinkets || []).length ? 'Things he brought you' : 'His shelf is waiting', (SHELF.x0 + SHELF.x1) / 2, 80);
  (opts.trinkets || []).forEach((tr, i) => {
    const sl = shelfSlot(i); if (!sl) return;
    const hov = i === opts.hover || i === opts.sel;
    if (hov) { g.fillStyle = 'rgba(127,227,212,0.25)'; g.beginPath(); g.arc(sl.x, sl.y, 10, 0, Math.PI * 2); g.fill(); }
    drawTrinket(g, tr.kind, sl.x, sl.y + (hov ? -1.5 : 0), hov ? 1.12 : 1, t);
    if (tr.fresh) { g.fillStyle = `rgba(127,227,212,${0.5 + 0.5 * Math.sin(t * 5)})`; g.beginPath(); g.arc(sl.x + 7, sl.y - 7, 1.6, 0, Math.PI * 2); g.fill(); }
  });
  const extra = (opts.trinkets || []).length - SHELF.rows.length * SHELF.perRow;
  if (extra > 0) { g.fillStyle = '#5e3b25'; g.fillText(`+${extra} more`, (SHELF.x0 + SHELF.x1) / 2, 164 - 9 + 18); }

  // ---- kitchen (downstairs left)
  // stove with a pot
  fRound(g, 14, 214, 46, 38, 3); fShape(g, '#3a3448', 1.3);
  g.fillStyle = '#20202a'; fRound(g, 20, 224, 34, 20, 2); g.fill();
  g.fillStyle = night ? 'rgba(255,140,60,0.8)' : 'rgba(255,140,60,0.5)'; g.beginPath(); g.ellipse(37, 240, 9, 2.4, 0, 0, Math.PI * 2); g.fill();
  fRound(g, 24, 200, 26, 14, 4); fShape(g, '#a32d33', 1.2);
  g.strokeStyle = F.line; g.lineWidth = 1.4; g.beginPath(); g.moveTo(22, 203); g.lineTo(18, 201); g.moveTo(52, 203); g.lineTo(56, 201); g.stroke();
  for (let i = 0; i < 3; i++) { const k = ((t * 0.5) + i / 3) % 1; g.globalAlpha = 0.5 * (1 - k); g.fillStyle = '#fff'; g.beginPath(); g.arc(37 + Math.sin(k * 6 + i) * 3, 196 - k * 20, 2.5 + k * 3, 0, Math.PI * 2); g.fill(); }
  g.globalAlpha = 1;
  // counter with a cutting board and a jar
  fRound(g, 64, 226, 62, 26, 2); fShape(g, '#b98a5c', 1.3);
  g.fillStyle = 'rgba(60,35,20,0.35)'; g.fillRect(64, 236, 62, 1);
  fRound(g, 72, 220, 22, 6, 2); fShape(g, '#d9ab78', 1);
  fRound(g, 104, 208, 12, 18, 3); fShape(g, 'rgba(220,240,255,0.6)', 1); g.fillStyle = '#f2c14e'; g.fillRect(106, 214, 8, 10);
  // hanging pans + a little shelf of jars
  g.strokeStyle = 'rgba(60,35,20,0.6)'; g.lineWidth = 1; g.beginPath(); g.moveTo(66, 182); g.lineTo(124, 182); g.stroke();
  for (const [px, r] of [[76, 6], [94, 7.5], [112, 5]]) { g.beginPath(); g.moveTo(px, 182); g.lineTo(px, 186); g.stroke(); g.beginPath(); g.arc(px, 186 + r, r, 0, Math.PI * 2); fShape(g, '#5a5866', 1); }
  fRound(g, 14, 186, 46, 3, 1); fShape(g, '#8a5a3b', 0.8);
  [['#d9573d', 20], ['#7fa35a', 31], ['#f2c14e', 42], ['#86c5ef', 52]].forEach(([c, jx]) => { fRound(g, jx - 3, 177, 7, 9, 1.5); fShape(g, c, 0.8); });

  // ---- living room (downstairs right)
  // rug
  g.save(); g.translate(228, 250); g.scale(1, 0.22); g.beginPath(); g.arc(0, 0, 44, 0, Math.PI * 2); g.fillStyle = '#a32d33'; g.fill();
  g.beginPath(); g.arc(0, 0, 34, 0, Math.PI * 2); g.fillStyle = '#efe3cc'; g.fill(); g.beginPath(); g.arc(0, 0, 22, 0, Math.PI * 2); g.fillStyle = '#2d6669'; g.fill(); g.restore();
  // armchair
  fRound(g, 186, 210, 44, 30, 9); fShape(g, fGrad(g, 0, 210, 0, 240, [[0, '#4b8f90'], [1, '#2d6669']]), 1.3);
  fRound(g, 182, 224, 12, 22, 5); fShape(g, '#2d6669', 1.2); fRound(g, 222, 224, 12, 22, 5); fShape(g, '#2d6669', 1.2);
  fRound(g, 192, 228, 32, 12, 4); fShape(g, '#4b8f90', 1.1);
  g.fillStyle = '#5e3b25'; g.fillRect(188, 246, 3, 6); g.fillRect(226, 246, 3, 6);
  // a framed picture of the world map and a plant
  fRound(g, 240, 182, 40, 26, 2); fShape(g, '#8a5a3b', 1.2);
  g.fillStyle = night ? '#2b3550' : '#bfe0f2'; g.fillRect(244, 186, 32, 18);
  g.fillStyle = '#7fa35a'; for (const [mx, my, mw, mh] of [[247, 190, 8, 5], [258, 189, 7, 8], [268, 192, 5, 6]]) { g.beginPath(); g.ellipse(mx + mw / 2, my + mh / 2, mw / 2, mh / 2, 0, 0, Math.PI * 2); g.fill(); }
  g.fillStyle = '#d9573d'; g.beginPath(); g.arc(262, 194, 1.6, 0, Math.PI * 2); g.fill();
  fRound(g, 262, 236, 18, 16, 3); fShape(g, '#c26a43', 1.1);
  for (const a of [-0.7, -0.2, 0.3, 0.8]) { g.save(); g.translate(271, 236); g.rotate(a); g.beginPath(); g.ellipse(0, -9, 4, 8, 0, 0, Math.PI * 2); fShape(g, '#3f8a57', 0.9); g.restore(); }

  // room names
  g.font = '600 7px -apple-system, Helvetica, sans-serif'; g.textAlign = 'left';
  g.fillStyle = night ? 'rgba(255,240,220,0.55)' : 'rgba(94,59,37,0.6)';
  g.fillText('BEDROOM', 22, 100); g.fillText('KITCHEN', 16, 176); g.fillText('LIVING ROOM', 186, 176);
  g.restore();

  // roof edge (patent black like his hoodie) + outline
  g.beginPath(); g.moveTo(-10, 80); g.lineTo(150, -6); g.lineTo(310, 80); g.lineTo(300, 84); g.lineTo(150, 4); g.lineTo(0, 84); g.closePath();
  fShape(g, fGrad(g, 0, -6, 0, 84, [[0, '#4a4c63'], [0.4, '#131218'], [1, '#08080b']]), 1.4);
  g.strokeStyle = '#a32d33'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(0, 83); g.lineTo(150, 3); g.lineTo(300, 83); g.stroke();
  shell(); g.strokeStyle = F.line; g.lineWidth = 2; g.stroke();
  // close button
  g.beginPath(); g.arc(292, 104, 9, 0, Math.PI * 2); g.fillStyle = 'rgba(20,19,28,0.9)'; g.fill();
  g.strokeStyle = '#ecebf2'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(288.5, 100.5); g.lineTo(295.5, 107.5); g.moveTo(295.5, 100.5); g.lineTo(288.5, 107.5); g.stroke();
}
const HOUSE_CLOSE = { x: 292, y: 104, r: 10 };
const HOUSE_BED = { x: 66, y: 130 };      // where he sleeps
const HOUSE_SHELF_SPOT = { x: 196, y: 160 };

// The little card that tells a trinket's story.
function drawTrinketCard(g, tr, x, y, t) {
  const T = TRINKETS[tr.kind]; if (!T) return;
  const w = 270, h = 74;
  g.save();
  g.shadowColor = 'rgba(10,6,20,0.5)'; g.shadowBlur = 14; g.shadowOffsetY = 4;
  g.fillStyle = 'rgba(20,19,28,0.96)'; g.beginPath(); g.roundRect(x, y, w, h, 10); g.fill();
  g.restore();
  g.strokeStyle = T.rare >= 2 ? 'rgba(127,227,212,0.8)' : 'rgba(255,255,255,0.15)'; g.lineWidth = 1; g.beginPath(); g.roundRect(x, y, w, h, 10); g.stroke();
  g.fillStyle = '#24242d'; g.beginPath(); g.roundRect(x + 10, y + 10, 54, 54, 8); g.fill();
  drawTrinket(g, tr.kind, x + 37, y + 37, 2.4, t);
  g.textAlign = 'left'; g.textBaseline = 'alphabetic';
  g.fillStyle = '#ecebf2'; g.font = '600 13px -apple-system, BlinkMacSystemFont, "Helvetica Neue", sans-serif';
  g.fillText(T.name, x + 74, y + 27);
  g.fillStyle = '#a9a8b8'; g.font = '11.5px -apple-system, BlinkMacSystemFont, "Helvetica Neue", sans-serif';
  const from = tr.firstTime ? 'From your very first meeting' : tr.place ? `From ${tr.place}` : T.from || 'From somewhere far away';
  g.fillText(from.length > 32 ? from.slice(0, 31) + '…' : from, x + 74, y + 45);
  const d = new Date(tr.at || Date.now());
  g.fillStyle = '#6f6e7e'; g.fillText(d.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' }) + (T.rare >= 2 ? '  \u00b7  rare' : T.rare ? '  \u00b7  uncommon' : ''), x + 74, y + 61);
}

// ---------------------------------------------------------------- the modern interior
// Shared by the Ruin, the Burrow and the Lookout; the walls and the view
// change with the style. Upstairs: a bedroom with a low bed beside a wall of
// water, and a bubbly bone-white shelf where every trinket has its own niche.
// Downstairs: a concrete kitchen, and a sunken conversation pit under a
// hanging teardrop fireplace.
const PIT_COLORS = { purple: ['#6a4bb0', '#8e72d1', '#4a3283'], olive: ['#6f7d3a', '#93a355', '#4f5a28'], orange: ['#c65a2e', '#e07a45', '#93401f'], sand: ['#cdb791', '#e2d2b0', '#a8936d'] };
const NICHES = [
  [176, 64, 9, 8], [198, 60, 8, 7], [222, 66, 10, 8], [248, 61, 9, 7], [272, 67, 8, 8],
  [182, 88, 8, 9], [206, 86, 10, 8], [232, 90, 8, 8], [256, 86, 9, 9],
  [174, 113, 9, 8], [198, 111, 8, 8], [221, 116, 10, 8], [247, 112, 9, 8], [271, 114, 8, 8],
];
function nicheSlot(i) { const n = NICHES[i]; return n ? { x: n[0], y: n[1] + 2 } : null; }

function drawHouseInsideModern(g, opts) {
  const t = opts.t || 0, night = !!opts.night, style = opts.style || 'ruin';
  const pit = PIT_COLORS[opts.pit || 'purple'] || PIT_COLORS.purple;
  // outline of the cut-open building: each style has its own top
  const shell = () => {
    g.beginPath();
    if (style === 'burrow') { g.moveTo(0, 260); g.lineTo(0, 46); g.bezierCurveTo(30, 6, 270, 6, 300, 46); g.lineTo(300, 260); }
    else if (style === 'ruin') { g.moveTo(0, 260); g.lineTo(0, 34); g.lineTo(24, 26); g.lineTo(40, 34); g.lineTo(66, 18); g.lineTo(96, 30); g.lineTo(130, 14); g.lineTo(170, 28); g.lineTo(206, 16); g.lineTo(240, 30); g.lineTo(270, 20); g.lineTo(300, 32); g.lineTo(300, 260); }
    else { g.moveTo(0, 260); g.lineTo(0, 30); g.lineTo(300, 30); g.lineTo(300, 260); }
    g.closePath();
  };
  g.save(); g.shadowColor = 'rgba(10,6,20,0.45)'; g.shadowBlur = 18; g.shadowOffsetY = 6; shell(); g.fillStyle = '#2a2420'; g.fill(); g.restore();
  g.save(); shell(); g.clip();
  // walls
  const wall = style === 'ruin' ? (night ? '#5a5048' : '#cbbfa9') : style === 'burrow' ? (night ? '#4a3d33' : '#d9c7a8') : (night ? '#4a4a4c' : '#cfccc6');
  g.fillStyle = wall; g.fillRect(0, 0, 300, 260);
  if (style === 'ruin') {   // old stone courses
    g.strokeStyle = night ? 'rgba(0,0,0,0.2)' : 'rgba(90,75,60,0.25)'; g.lineWidth = 0.8;
    for (let y = 30; y < 260; y += 12) { g.beginPath(); g.moveTo(0, y); g.lineTo(300, y); g.stroke(); for (let x = (y / 12) % 2 ? 8 : 20; x < 300; x += 24) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 12); g.stroke(); } }
  } else if (style === 'lookout') {   // board-formed concrete
    g.strokeStyle = night ? 'rgba(0,0,0,0.18)' : 'rgba(80,75,70,0.18)'; g.lineWidth = 0.6;
    for (let y = 34; y < 260; y += 7) { g.beginPath(); g.moveTo(0, y); g.lineTo(300, y); g.stroke(); }
    g.fillStyle = 'rgba(60,55,50,0.25)'; for (let i = 0; i < 30; i++) { g.beginPath(); g.arc((i * 53) % 300, 40 + (i * 37) % 210, 1, 0, Math.PI * 2); g.fill(); }
  } else {   // earthy plaster with a curved timber rib
    g.strokeStyle = '#8a5a3b'; g.lineWidth = 4; g.beginPath(); g.moveTo(8, 150); g.bezierCurveTo(30, 30, 270, 30, 292, 150); g.stroke();
  }
  if (night) for (const [lx, ly, r] of [[150, 200, 150], [60, 100, 110]]) { const gl = g.createRadialGradient(lx, ly, 4, lx, ly, r); gl.addColorStop(0, 'rgba(255,170,90,0.32)'); gl.addColorStop(1, 'rgba(255,170,90,0)'); g.fillStyle = gl; g.fillRect(lx - r, ly - r, r * 2, r * 2); }

  // floor-to-ceiling window on the right, both floors, with the view outside
  const view = (x0, y0, w, h) => {
    const sky = g.createLinearGradient(0, y0, 0, y0 + h);
    if (night) { sky.addColorStop(0, '#141a30'); sky.addColorStop(1, '#2c2a48'); } else { sky.addColorStop(0, '#9fd0f0'); sky.addColorStop(1, '#d9eef7'); }
    g.fillStyle = sky; g.fillRect(x0, y0, w, h);
    if (night) { g.fillStyle = '#fff'; for (const [sx, sy] of [[0.3, 0.2], [0.7, 0.35], [0.5, 0.12]]) { g.beginPath(); g.arc(x0 + w * sx, y0 + h * sy, 0.8, 0, Math.PI * 2); g.fill(); } }
    g.fillStyle = night ? '#1d3326' : '#4f7f53';
    for (let k = 0; k < 3; k++) { const px = x0 + w * (0.2 + k * 0.33), ph = h * (0.45 + 0.15 * (k % 2)); g.beginPath(); g.moveTo(px - 7, y0 + h); g.lineTo(px, y0 + h - ph); g.lineTo(px + 7, y0 + h); g.closePath(); g.fill(); }
    g.strokeStyle = '#2b2b30'; g.lineWidth = 1.5; g.strokeRect(x0, y0, w, h);
  };
  view(286, 40, 14, 96); view(286, 152, 14, 100);

  // ---- upstairs: bedroom
  // wall of water behind the bed, with bubbles and a fish
  const wg = g.createLinearGradient(0, 44, 0, 128); wg.addColorStop(0, night ? '#1f5f7a' : '#5fb7d6'); wg.addColorStop(1, night ? '#123a52' : '#2e7fa6');
  g.fillStyle = wg; g.fillRect(14, 44, 104, 84); g.strokeStyle = '#2b2b30'; g.lineWidth = 2; g.strokeRect(14, 44, 104, 84);
  g.fillStyle = 'rgba(255,255,255,0.5)';
  for (let i = 0; i < 9; i++) { const k = ((t * 0.18 + i / 9) % 1); g.beginPath(); g.arc(24 + (i * 23) % 90, 126 - k * 80, 1 + (i % 3) * 0.6, 0, Math.PI * 2); g.fill(); }
  const fx = 40 + ((t * 9) % 70);
  g.fillStyle = '#f2994a'; g.beginPath(); g.ellipse(fx, 78, 5, 3, 0, 0, Math.PI * 2); g.fill(); g.beginPath(); g.moveTo(fx - 4, 78); g.lineTo(fx - 9, 74); g.lineTo(fx - 9, 82); g.closePath(); g.fill();
  g.fillStyle = '#3f8a57'; for (const px of [22, 30, 104]) { g.beginPath(); g.ellipse(px, 118, 3, 12, 0.1, 0, Math.PI * 2); g.fill(); }
  g.fillStyle = 'rgba(255,255,255,0.15)'; g.fillRect(16, 46, 30, 80);
  // low platform bed in warm wood, sand linen, a rust throw
  fRound(g, 10, 124, 120, 12, 2); fShape(g, '#8a5a3b', 1.3);
  fRound(g, 14, 114, 112, 12, 5); fShape(g, '#efe3cc', 1.1);
  g.beginPath(); g.moveTo(60, 114); g.quadraticCurveTo(92, 108, 126, 114); g.lineTo(126, 126); g.quadraticCurveTo(94, 130, 60, 126); g.closePath(); fShape(g, fGrad(g, 0, 108, 0, 130, [[0, '#c65a2e'], [1, '#93401f']]), 1.1);
  fRound(g, 18, 104, 26, 12, 5); fShape(g, pit[1], 1.1);
  // the bubbly bone-white shelf, a niche for every trinket
  g.beginPath(); g.moveTo(166, 50); g.bezierCurveTo(200, 42, 250, 46, 284, 52); g.bezierCurveTo(290, 80, 288, 110, 284, 130); g.bezierCurveTo(240, 136, 200, 134, 164, 130); g.bezierCurveTo(160, 100, 160, 76, 166, 50); g.closePath();
  fShape(g, fGrad(g, 160, 0, 290, 0, [[0, '#e9e1d2'], [0.5, '#fbf6ec'], [1, '#ddd3c1']]), 1.4);
  NICHES.forEach(([nx, ny, rx, ry]) => { g.beginPath(); g.ellipse(nx, ny, rx, ry, 0, 0, Math.PI * 2); g.fillStyle = '#c65a2e'; g.fill(); g.strokeStyle = 'rgba(90,40,20,0.5)'; g.lineWidth = 0.8; g.stroke(); g.fillStyle = 'rgba(0,0,0,0.18)'; g.beginPath(); g.ellipse(nx, ny - ry * 0.35, rx * 0.9, ry * 0.5, 0, Math.PI, Math.PI * 2); g.fill(); });
  (opts.trinkets || []).forEach((tr, i) => {
    const sl = nicheSlot(i); if (!sl) return;
    const hov = i === opts.hover || i === opts.sel;
    if (hov) { g.fillStyle = 'rgba(127,227,212,0.35)'; g.beginPath(); g.arc(sl.x, sl.y - 2, 10, 0, Math.PI * 2); g.fill(); }
    drawTrinket(g, tr.kind, sl.x, sl.y - 2 + (hov ? -1 : 0), hov ? 0.85 : 0.75, t);
    if (tr.fresh) { g.fillStyle = `rgba(127,227,212,${0.5 + 0.5 * Math.sin(t * 5)})`; g.beginPath(); g.arc(sl.x + 7, sl.y - 9, 1.6, 0, Math.PI * 2); g.fill(); }
  });
  g.fillStyle = night ? 'rgba(255,240,220,0.7)' : 'rgba(80,60,45,0.75)'; g.font = '600 7px -apple-system, Helvetica, sans-serif'; g.textAlign = 'center';
  g.fillText((opts.trinkets || []).length ? 'THINGS HE BROUGHT YOU' : 'HIS SHELF IS WAITING', 225, 143);
  const extra = (opts.trinkets || []).length - NICHES.length;
  if (extra > 0) { g.textAlign = 'right'; g.fillText(`+${extra} more`, 282, 125); }

  // ---- the floor between
  g.fillStyle = '#9b968e'; g.fillRect(0, 146, 300, 8); g.fillStyle = '#7d7871'; g.fillRect(0, 152, 300, 2);
  // floating concrete stairs
  for (let k = 0; k < 6; k++) { fRound(g, 112 + k * 2, 158 + k * 15, 22, 4, 1); fShape(g, '#b7b2aa', 0.8); }

  // ---- downstairs: kitchen
  fRound(g, 10, 214, 94, 38, 2); fShape(g, fGrad(g, 0, 214, 0, 252, [[0, '#cfcac2'], [1, '#a7a299']]), 1.3);
  g.fillStyle = '#2b2b30'; g.fillRect(10, 214, 94, 3);
  g.fillStyle = '#5a5866'; fRound(g, 22, 206, 22, 9, 3); g.fill();
  for (let i = 0; i < 3; i++) { const k = ((t * 0.5) + i / 3) % 1; g.globalAlpha = 0.45 * (1 - k); g.fillStyle = '#fff'; g.beginPath(); g.arc(33 + Math.sin(k * 6 + i) * 3, 200 - k * 18, 2.4 + k * 3, 0, Math.PI * 2); g.fill(); }
  g.globalAlpha = 1;
  fRound(g, 60, 207, 20, 7, 2); fShape(g, '#d9ab78', 0.9);
  for (const sy of [172, 190]) { fRound(g, 14, sy, 70, 3, 1); fShape(g, '#8a5a3b', 0.8); }
  [['#d9573d', 20, 172], ['#7fa35a', 32, 172], ['#f2c14e', 46, 172], ['#86c5ef', 24, 190], ['#efe3cc', 40, 190], ['#c65a2e', 58, 190]].forEach(([c, jx, jy]) => { fRound(g, jx - 3, jy - 9, 7, 9, 1.5); fShape(g, c, 0.7); });

  // ---- downstairs: the conversation pit, sunk into a raised concrete floor
  g.fillStyle = '#b7b2aa'; g.fillRect(108, 232, 178, 20);
  g.strokeStyle = 'rgba(80,75,70,0.35)'; g.lineWidth = 0.7;
  for (let x = 110; x < 286; x += 6) { g.beginPath(); g.moveTo(x, 252); g.lineTo(x + 6, 234); g.stroke(); }     // section hatching
  g.fillStyle = '#d6d1c8'; g.fillRect(108, 230, 178, 3);                                                          // the floor you walk on
  g.fillStyle = '#4a4640'; g.fillRect(150, 230, 126, 22);                                                          // the hole
  g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(150, 230, 126, 5);
  const cushion = (x, y, w, h, c) => { fRound(g, x, y, w, h, 5); fShape(g, fGrad(g, 0, y, 0, y + h, [[0, c[1]], [1, c[0]]]), 1.1); };
  cushion(150, 232, 14, 20, pit); cushion(262, 232, 14, 20, pit);                                                  // ends
  for (let k = 0; k < 4; k++) cushion(162 + k * 25, 234, 27, 11, pit);                                            // backs against the far wall
  for (let k = 0; k < 4; k++) cushion(164 + k * 25, 242, 25, 9, [pit[2], pit[0]]);                                // seats
  g.fillStyle = '#d6d1c8'; g.fillRect(150, 229, 126, 1.6);
  // hanging black teardrop fireplace
  g.strokeStyle = '#1b1b20'; g.lineWidth = 2; g.beginPath(); g.moveTo(222, 154); g.lineTo(222, 176); g.stroke();
  g.beginPath(); g.moveTo(222, 176); g.bezierCurveTo(238, 184, 240, 204, 222, 208); g.bezierCurveTo(204, 204, 206, 184, 222, 176); g.closePath();
  fShape(g, fGrad(g, 204, 0, 240, 0, [[0, '#0f0f12'], [0.6, '#2c2c34'], [1, '#0f0f12']]), 1.2);
  g.beginPath(); g.ellipse(222, 197, 8, 6, 0, 0, Math.PI * 2); g.fillStyle = '#0a0a0c'; g.fill();
  const fl = Math.sin(t * 13) * 0.6;
  for (const [c, k] of [['rgba(220,60,30,0.95)', 1], ['rgba(255,150,50,0.95)', 0.7], ['rgba(255,235,170,0.95)', 0.38]]) { g.fillStyle = c; g.beginPath(); g.moveTo(222, 191 - 6 * k - fl); g.quadraticCurveTo(222 + 5 * k, 197, 222, 202); g.quadraticCurveTo(222 - 5 * k, 197, 222, 191 - 6 * k - fl); g.fill(); }
  const fg = g.createRadialGradient(222, 202, 2, 222, 202, 50); fg.addColorStop(0, 'rgba(255,150,70,0.35)'); fg.addColorStop(1, 'rgba(255,150,70,0)'); g.fillStyle = fg; g.fillRect(172, 152, 100, 100);
  // ground floor slab
  g.fillStyle = '#8a857c'; g.fillRect(0, 252, 300, 8);
  g.font = '600 6.5px -apple-system, Helvetica, sans-serif'; g.textAlign = 'center'; g.fillStyle = night ? 'rgba(255,240,220,0.55)' : 'rgba(70,55,45,0.55)'; g.fillText('CONVERSATION PIT', 213, 226);

  // room names
  g.font = '600 7px -apple-system, Helvetica, sans-serif'; g.textAlign = 'left'; g.fillStyle = night ? 'rgba(255,240,220,0.6)' : 'rgba(70,55,45,0.6)';
  g.fillText('BEDROOM', 16, 40 + (style === 'burrow' ? 14 : 0)); g.fillText('KITCHEN', 14, 166); g.fillText('LIVING ROOM', 150, 166);
  g.restore();
  // outline and top
  shell(); g.strokeStyle = F.line; g.lineWidth = 2; g.stroke();
  if (style === 'burrow') { g.beginPath(); g.moveTo(-4, 50); g.bezierCurveTo(28, 0, 272, 0, 304, 50); g.lineWidth = 8; g.strokeStyle = '#5f9a43'; g.stroke(); g.lineWidth = 1.4; g.strokeStyle = F.line; g.stroke(); }
  if (style === 'lookout') { fRound(g, -6, 24, 312, 8, 2); fShape(g, '#3a3a40', 1.4); }
  if (style === 'ruin') { g.fillStyle = '#5f7f45'; for (const [ix, iy] of [[20, 30], [26, 36], [64, 22], [70, 28], [204, 20], [210, 26], [268, 24]]) { g.beginPath(); g.ellipse(ix, iy, 3.5, 2.2, 0.6, 0, Math.PI * 2); g.fill(); } }
  // close button
  g.beginPath(); g.arc(HOUSE_CLOSE.x, HOUSE_CLOSE.y, 9, 0, Math.PI * 2); g.fillStyle = 'rgba(20,19,28,0.9)'; g.fill();
  g.strokeStyle = '#ecebf2'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(HOUSE_CLOSE.x - 3.5, HOUSE_CLOSE.y - 3.5); g.lineTo(HOUSE_CLOSE.x + 3.5, HOUSE_CLOSE.y + 3.5); g.moveTo(HOUSE_CLOSE.x + 3.5, HOUSE_CLOSE.y - 3.5); g.lineTo(HOUSE_CLOSE.x - 3.5, HOUSE_CLOSE.y + 3.5); g.stroke();
}
const MODERN_BED = { x: 76, y: 116 };
