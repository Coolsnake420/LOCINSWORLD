// Your own art on the walls: pictures you add in the room studio hang as framed paintings or taped-up posters.
// The pictures themselves only ever live on this computer (the app keeps them next to its settings).
// Loaded after interior.js. Each piece: { k: 'myart', art: '<id>', variant: frame style }.

const MY_ART = {};   // id -> { img, w, h }
function setMyArt(list) {
  const keep = new Set();
  (Array.isArray(list) ? list : []).forEach((a) => {
    if (!a || !a.id || !a.url) return; keep.add(a.id);
    if (MY_ART[a.id]) return;
    const img = new Image(); img.src = a.url; MY_ART[a.id] = { img, w: a.w || 1, h: a.h || 1 };
  });
  Object.keys(MY_ART).forEach((id) => { if (!keep.has(id)) delete MY_ART[id]; });
}
if (window.locinBridge && window.locinBridge.on) window.locinBridge.on('art', setMyArt);

const ART_FRAMES = ['Gold frame', 'Black frame', 'Wood frame', 'White mat', 'Taped up', 'No frame'];
// a picture's size on the wall: about 66 across its long side, keeping its shape
function artSize(it) { const a = it && MY_ART[it.art], r = a ? Math.max(0.4, Math.min(2.5, a.w / a.h)) : 0.8; return r >= 1 ? [66, 66 / r] : [66 * r, 66]; }
function drawArtPicture(g, x, y, w, h, id) {
  const a = MY_ART[id];
  if (a && a.img.complete && a.img.naturalWidth) { g.drawImage(a.img, x, y, w, h); return; }
  // still loading (or gone): a soft placeholder
  const gr = g.createLinearGradient(x, y, x + w, y + h); gr.addColorStop(0, '#e8e2f2'); gr.addColorStop(1, '#cfdcef'); g.fillStyle = gr; g.fillRect(x, y, w, h);
  g.strokeStyle = 'rgba(80,70,110,.35)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x + w * .2, y + h * .75); g.lineTo(x + w * .45, y + h * .45); g.lineTo(x + w * .6, y + h * .62); g.lineTo(x + w * .8, y + h * .4); g.stroke();
}
if (typeof ITEMS !== 'undefined') {
  ITEMS.myart = { name: 'Your art', type: 'wall', w: 40, h: 40, cat: 'Wall', variants: ART_FRAMES.length, size: artSize, draw(g, R, b, o) {
    const q = quad(R, b.u0, b.u1, b.v0, b.v1, 1), [a, bb, , d] = q, x = a[0], y = a[1], w = bb[0] - a[0], h = d[1] - a[1], v = (o.it.variant || 0) % ART_FRAMES.length, id = o.it.art;
    const shadow = () => { g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowBlur = 5; g.shadowOffsetY = 2; };
    if (v === 4) {   // a poster, slightly crooked, with tape on the corners
      g.save(); g.translate(x + w / 2, y + h / 2); g.rotate(-0.025); g.translate(-w / 2, -h / 2); g.save(); shadow(); g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.restore();
      drawArtPicture(g, 0, 0, w, h, id); g.fillStyle = 'rgba(255,255,255,.08)'; g.fillRect(0, 0, w, h * .5);
      g.fillStyle = 'rgba(246,236,200,.85)'; [[-3, -2, .6], [w - 5, -2, -.6], [-3, h - 3, -.6], [w - 5, h - 3, .6]].forEach(([tx, ty, r]) => { g.save(); g.translate(tx + 4, ty + 2); g.rotate(r); g.fillRect(-4, -1.5, 8, 3); g.restore(); });
      g.restore(); return;
    }
    if (v === 5) { g.save(); shadow(); g.fillStyle = '#fff'; g.fillRect(x, y, w, h); g.restore(); drawArtPicture(g, x, y, w, h, id); return; }
    const fw = Math.max(2.2, Math.min(w, h) * (v === 3 ? .07 : .08)), mat = v === 3 ? Math.min(w, h) * .14 : 0;
    const col = v === 0 ? ['#e6c36a', '#a77d2a'] : v === 1 ? ['#3a3a42', '#121216'] : v === 2 ? ['#a8774f', '#6b4a32'] : ['#f6f4ef', '#d9d4cb'];
    g.save(); shadow(); g.fillStyle = col[1]; g.fillRect(x - fw, y - fw, w + fw * 2, h + fw * 2); g.restore();
    const fg = g.createLinearGradient(x - fw, y - fw, x + w + fw, y + h + fw); fg.addColorStop(0, col[0]); fg.addColorStop(.5, col[1]); fg.addColorStop(1, col[0]); g.fillStyle = fg; g.fillRect(x - fw, y - fw, w + fw * 2, h + fw * 2);
    g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = .6; g.strokeRect(x - fw + .5, y - fw + .5, w + fw * 2 - 1, h + fw * 2 - 1);
    if (mat) { g.fillStyle = '#fbfaf6'; g.fillRect(x, y, w, h); }
    drawArtPicture(g, x + mat, y + mat, w - mat * 2, h - mat * 2, id);
    g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = .6; g.strokeRect(x + mat, y + mat, w - mat * 2, h - mat * 2);
    // a little glare across the glass
    g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.fillStyle = 'rgba(255,255,255,.1)'; g.beginPath(); g.moveTo(x, y + h * .6); g.lineTo(x + w * .5, y); g.lineTo(x + w * .7, y); g.lineTo(x, y + h * .9); g.fill(); g.restore();
  } };
}
