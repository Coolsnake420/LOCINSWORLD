// Locin in 3-D: the same model as the Backrooms game (toon-shaded body tube, hoodie, hood, face, floppy ears).
import * as THREE from 'three';
const INK = 0x2a1a10;
const grad = (() => { const d = new Uint8Array([70, 150, 220, 255]); const t = new THREE.DataTexture(d, 4, 1, THREE.RedFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
const toon = (o) => new THREE.MeshToonMaterial(Object.assign({ gradientMap: grad }, o));
const inkMat = new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide });
function canvasTex(w, h, paint) { const c = document.createElement('canvas'); c.width = w; c.height = h; paint(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
const skinTex = canvasTex(256, 64, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#c99a5e'); gr.addColorStop(.5, '#e9c48e'); gr.addColorStop(1, '#c99a5e'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  let s = 3; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647); for (let i = 0; i < 260; i++) { g.fillStyle = r() < .6 ? 'rgba(255,240,210,.55)' : 'rgba(150,104,52,.45)'; g.beginPath(); g.ellipse(r() * w, r() * h, 1 + r() * 2.2, .8 + r() * 1.4, r() * 3, 0, 7); g.fill(); } });
skinTex.wrapS = skinTex.wrapT = THREE.RepeatWrapping; skinTex.repeat.set(6, 1);
function faceTex(closed) { return canvasTex(512, 512, (g) => {
  const gr = g.createRadialGradient(256, 220, 60, 256, 256, 330); gr.addColorStop(0, '#f4d6a6'); gr.addColorStop(1, '#d6a668'); g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
  g.fillStyle = '#fcefdc'; g.beginPath(); g.ellipse(256, 372, 104, 80, 0, 0, 7); g.fill();               // cream muzzle
  g.fillStyle = 'rgba(255,140,140,.32)'; for (const x of [96, 416]) { g.beginPath(); g.ellipse(x, 352, 40, 22, 0, 0, 7); g.fill(); }
  for (const [x, s] of [[158, -1], [354, 1]]) {
    // brows: soft brown, lifted a touch at the inside (he always looks a little hopeful)
    g.strokeStyle = '#5a3418'; g.lineWidth = 16; g.lineCap = 'round'; g.beginPath(); g.moveTo(x + s * 62, 120); g.quadraticCurveTo(x + s * 6, 96, x - s * 52, 112); g.stroke();
    if (closed) { g.strokeStyle = '#2a1608'; g.lineWidth = 13; g.beginPath(); g.arc(x, 214, 70, .16 * Math.PI, .84 * Math.PI); g.stroke(); continue; }
    g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x, 226, 86, 90, 0, 0, 7); g.fill();
    const ix = x - s * 6, iy = 234, ir = g.createRadialGradient(ix - 10, iy - 14, 8, ix, iy, 70); ir.addColorStop(0, '#cfeeff'); ir.addColorStop(.42, '#5aa2ea'); ir.addColorStop(1, '#1b4a94');
    g.fillStyle = ir; g.beginPath(); g.arc(ix, iy, 68, 0, 7); g.fill();
    g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 2.5; for (let k = 0; k < 20; k++) { const a = k / 20 * 6.28; g.beginPath(); g.moveTo(ix + Math.cos(a) * 38, iy + Math.sin(a) * 38); g.lineTo(ix + Math.cos(a) * 62, iy + Math.sin(a) * 62); g.stroke(); }
    g.strokeStyle = '#12336a'; g.lineWidth = 6; g.beginPath(); g.arc(ix, iy, 68, 0, 7); g.stroke();
    g.fillStyle = '#0b0a12'; g.beginPath(); g.arc(ix, iy + 2, 32, 0, 7); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(ix - 22, iy - 26, 18, 0, 7); g.fill(); g.beginPath(); g.arc(ix + 24, iy + 26, 9, 0, 7); g.fill();
    // a thick dark upper lid with lashes flicking out at the outer corner
    g.strokeStyle = '#1c0e06'; g.lineWidth = 15; g.beginPath(); g.ellipse(x, 226, 86, 90, 0, 1.1 * Math.PI, 1.92 * Math.PI); g.stroke();
    const ox = x + s * 80; g.lineWidth = 9; g.beginPath(); g.moveTo(ox, 190); g.lineTo(ox + s * 30, 168); g.moveTo(ox - s * 8, 176); g.lineTo(ox + s * 14, 146); g.stroke();
    g.strokeStyle = 'rgba(28,14,6,.55)'; g.lineWidth = 5; g.beginPath(); g.ellipse(x, 226, 86, 90, 0, .12 * Math.PI, .88 * Math.PI); g.stroke();
  }
  g.fillStyle = '#2a1608'; g.beginPath(); g.moveTo(228, 338); g.quadraticCurveTo(256, 326, 284, 338); g.quadraticCurveTo(270, 366, 256, 370); g.quadraticCurveTo(242, 366, 228, 338); g.fill();
  g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.ellipse(246, 339, 8, 3.5, 0, 0, 7); g.fill();
  g.strokeStyle = '#2a1608'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(256, 370); g.lineTo(256, 388); g.moveTo(226, 398); g.quadraticCurveTo(256, 384, 286, 398); g.stroke();
}); }
const FACE_OPEN = faceTex(false), FACE_SHUT = faceTex(true);
const earTex = canvasTex(256, 64, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, '#b98446'); gr.addColorStop(.6, '#e2b678'); gr.addColorStop(1, '#d3a465'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(110,190,170,.65)'; for (const [x, y, r] of [[150, 30, 6], [182, 40, 5], [205, 24, 4]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } });
const badgeTex = canvasTex(128, 128, (g) => { g.fillStyle = '#17171c'; g.beginPath(); g.arc(64, 64, 62, 0, 7); g.fill(); g.strokeStyle = '#3a3a44'; g.lineWidth = 6; g.stroke();
  g.fillStyle = '#5fe0c8'; g.beginPath(); g.arc(60, 66, 34, 0, 7); g.fill(); g.fillStyle = '#17171c'; g.beginPath(); g.arc(76, 54, 32, 0, 7); g.fill(); });

// a tube whose radius can change along it, rebuilt in place every frame (for his body), with an ink hull
function makeTube(n, nr, mat) {
  const geo = new THREE.BufferGeometry(), pos = new Float32Array(n * nr * 3), nrm = new Float32Array(n * nr * 3), uv = new Float32Array(n * nr * 2), idx = [];
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < nr; j++) { const a = i * nr + j, b = i * nr + (j + 1) % nr, c = (i + 1) * nr + j, d = (i + 1) * nr + (j + 1) % nr; idx.push(a, b, c, b, d, c); }
  for (let i = 0; i < n; i++) for (let j = 0; j < nr; j++) { uv[(i * nr + j) * 2] = i / (n - 1); uv[(i * nr + j) * 2 + 1] = j / nr; }
  geo.setIndex(idx); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(nrm, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  const geoI = geo.clone(); const posI = geoI.attributes.position.array;
  const mesh = new THREE.Mesh(geo, mat), hull = new THREE.Mesh(geoI, inkMat); mesh.frustumCulled = hull.frustumCulled = false;
  const t = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), N = new THREE.Vector3(), B = new THREE.Vector3();
  function update(P, R, ink) {
    for (let i = 0; i < n; i++) {
      const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)]; t.set(b.x - a.x, b.y - a.y, b.z - a.z).normalize();
      N.copy(up).addScaledVector(t, -up.dot(t)); if (N.lengthSq() < 1e-6) N.set(1, 0, 0); N.normalize(); B.crossVectors(t, N);
      for (let j = 0; j < nr; j++) { const ang = j / nr * Math.PI * 2, cx = Math.cos(ang), sy = Math.sin(ang), k = (i * nr + j) * 3;
        const nx = N.x * cx + B.x * sy, ny = N.y * cx + B.y * sy, nz = N.z * cx + B.z * sy;
        pos[k] = P[i].x + nx * R[i]; pos[k + 1] = P[i].y + ny * R[i]; pos[k + 2] = P[i].z + nz * R[i]; nrm[k] = nx; nrm[k + 1] = ny; nrm[k + 2] = nz;
        posI[k] = P[i].x + nx * (R[i] + ink); posI[k + 1] = P[i].y + ny * (R[i] + ink); posI[k + 2] = P[i].z + nz * (R[i] + ink); } }
    geo.attributes.position.needsUpdate = geo.attributes.normal.needsUpdate = true; geoI.attributes.position.needsUpdate = true;
  }
  return { mesh, hull, update };
}
const withInk = (mesh, k = 1.06) => { const h = new THREE.Mesh(mesh.geometry, inkMat); h.scale.setScalar(k); mesh.add(h); return mesh; };

export function makeLocin(scene, hoodHex) {
  const root = new THREE.Group(); scene.add(root);
  const NB = 64, BODY_L = 2.5;
  const body = makeTube(NB, 14, toon({ map: skinTex, color: 0xffffff })); root.add(body.mesh, body.hull);
  const R = Array.from({ length: NB }, (_, i) => { const u = i / (NB - 1); return .17 * (1 - .82 * Math.pow(u, 1.25)) * (u < .02 ? .96 : 1); });
  const hood = new THREE.Color(hoodHex), dark = hood.getHSL({}).l < .2;
  const mHood = new THREE.MeshStandardMaterial({ color: hood, roughness: .32, metalness: .05 });
  // the standing front of him, in the hoodie
  const torso = new THREE.Group(); root.add(torso);
  const prof = [[.205, 0], [.215, .03], [.2, .1], [.182, .26], [.172, .44], [.168, .56], [.14, .62]].map(([r, y]) => new THREE.Vector2(r, y));
  const col = withInk(new THREE.Mesh(new THREE.LatheGeometry(prof, 28), mHood), 1.04); torso.add(col);
  const stripe = (y, r, tb, c) => { const m = new THREE.Mesh(new THREE.TorusGeometry(r, tb, 8, 32), toon({ color: c })); m.rotation.x = Math.PI / 2; m.position.y = y; torso.add(m); };
  stripe(.022, .212, .02, 0xc42326); stripe(.055, .208, .011, 0xf2f0ea); stripe(.08, .204, .011, 0xc42326);
  const mString = toon({ color: 0xf4ead8 }), mTip = new THREE.MeshStandardMaterial({ color: 0xd9dde2, metalness: .8, roughness: .25 });
  for (const s of [-1, 1]) { const st = new THREE.Mesh(new THREE.CylinderGeometry(.008, .008, .17, 6), mString); st.position.set(s * .05, .5, .168); st.rotation.z = s * .06; torso.add(st);
    const tp = new THREE.Mesh(new THREE.CylinderGeometry(.013, .013, .035, 8), mTip); tp.position.set(s * .055, .405, .17); torso.add(tp); }
  const badge = new THREE.Mesh(new THREE.CircleGeometry(.034, 24), new THREE.MeshBasicMaterial({ map: badgeTex })); badge.position.set(.07, .36, .176); badge.rotation.y = .38; torso.add(badge);
  const pocket = new THREE.Mesh(new THREE.TorusGeometry(.1, .006, 6, 24, Math.PI), toon({ color: dark ? 0x303038 : hood.clone().multiplyScalar(.7) })); pocket.position.set(0, .2, .19); pocket.rotation.z = Math.PI; torso.add(pocket);
  // the head, inside the hood
  const head = new THREE.Group(); torso.add(head); head.position.y = .77;
  const HR = .25, HOLE = .93, hz = HR * Math.cos(HOLE), hr = HR * Math.sin(HOLE);
  const shellG = new THREE.SphereGeometry(HR, 40, 28, 0, Math.PI * 2, HOLE, Math.PI - HOLE); shellG.rotateX(Math.PI / 2);
  const hoodM = new THREE.Mesh(shellG, mHood); hoodM.scale.set(1, 1.04, 1); head.add(hoodM);
  const hoodInk = new THREE.Mesh(shellG, inkMat); hoodInk.scale.set(1.04, 1.08, 1.03); head.add(hoodInk);
  const lining = new THREE.Mesh(new THREE.SphereGeometry(HR * .97, 32, 24, 0, Math.PI * 2, HOLE, Math.PI - HOLE).rotateX(Math.PI / 2), toon({ color: 0x5a0d12, side: THREE.BackSide })); head.add(lining);
  const faceM = new THREE.Mesh(new THREE.SphereGeometry(.205, 40, 30), new THREE.MeshLambertMaterial({ color: 0xe2b47a, emissive: 0x3a2a18 })); faceM.scale.set(1, 1.02, .7); faceM.position.z = .05; head.add(faceM);
  const capMat = new THREE.MeshLambertMaterial({ map: FACE_OPEN, emissive: 0x3a2a18 });
  const cap = new THREE.Mesh(new THREE.SphereGeometry(.2065, 48, 36, Math.PI / 2 - .9, 1.8, Math.PI / 2 - .9, 1.8), capMat); cap.scale.copy(faceM.scale); cap.position.copy(faceM.position); head.add(cap);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(hr + .002, .019, 12, 48), toon({ color: 0xc42326 })); rim.position.z = hz; head.add(rim);
  const rimInk = new THREE.Mesh(new THREE.TorusGeometry(hr + .002, .025, 12, 48), inkMat); rimInk.position.z = hz - .002; head.add(rimInk);
  const NS = 30, stitch = new THREE.InstancedMesh(new THREE.BoxGeometry(.02, .006, .006), new THREE.MeshBasicMaterial({ color: 0xece6da }), NS); { const o = new THREE.Object3D(); for (let k = 0; k < NS; k++) { const a = k / NS * Math.PI * 2; o.position.set(Math.cos(a) * (hr + .034), Math.sin(a) * (hr + .034), hz - .016); o.rotation.set(0, 0, a + Math.PI / 2); o.updateMatrix(); stitch.setMatrixAt(k, o.matrix); } } head.add(stitch);
  // ears: long, flat and floppy, out of both sides of the hood
  const es = new THREE.Shape(); es.moveTo(0, .05); es.bezierCurveTo(.14, .085, .3, .075, .42, .03); es.bezierCurveTo(.47, .01, .47, -.05, .42, -.06); es.bezierCurveTo(.3, -.07, .14, -.06, 0, -.045); es.lineTo(0, .05);
  const eg = new THREE.ExtrudeGeometry(es, { depth: .03, bevelEnabled: true, bevelThickness: .012, bevelSize: .012, bevelSegments: 3, curveSegments: 18 }); eg.translate(0, 0, -.015);
  { const p = eg.attributes.position, uvA = eg.attributes.uv; for (let i = 0; i < p.count; i++) uvA.setXY(i, p.getX(i) / .47, .5 + p.getY(i) * 4); }
  const mEar = toon({ map: earTex, color: 0xffffff });
  const ears = [-1, 1].map((s) => { const piv = new THREE.Group(); piv.position.set(s * .2, .0, -.02); head.add(piv); const e = withInk(new THREE.Mesh(eg, mEar), 1.05); if (s < 0) e.rotation.y = Math.PI; piv.add(e); piv.userData = { s, a: 0, v: 0 }; return piv; });
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(.4, 24), new THREE.MeshBasicMaterial({ color: 0x1a1408, transparent: true, opacity: .28, depthWrite: false })); shadow.rotation.x = -Math.PI / 2; shadow.position.y = .005; scene.add(shadow);
  let blinkAt = 2, lastYaw = 0;
  const P = Array.from({ length: NB }, () => new THREE.Vector3());
  return {
    root, torso, head, NB, BODY_L, shadow,
    // pts: body centre-line from his neck base back to the tail tip; yaw: which way he faces; t, dt, speed for the wiggles
    pose(pts, yaw, t, dt, speed, lift = 0, turn = 0) {
      for (let i = 0; i < NB; i++) { P[i].copy(pts[i]); P[i].y = (pts[i].y || 0) + R[i] * .92 + lift; }
      P[0].y += .05; P[1].y += .02;
      body.update(P, R, .016);
      torso.position.set(pts[0].x, (pts[0].y || 0) + lift, pts[0].z); torso.rotation.set(0, yaw, 0);
      torso.rotation.x = Math.min(.18, speed * .05); torso.rotation.z = Math.sin(t * 6) * .02 * Math.min(1, Math.abs(speed));
      head.rotation.set(-.05 + Math.sin(t * 1.3) * .03, Math.sin(t * .7) * .08 - turn * .25, Math.sin(t * .9) * .04 - turn * .08);
      head.position.y = .77 + Math.sin(t * 2.2) * .008;
      const dyaw = Math.atan2(Math.sin(yaw - lastYaw), Math.cos(yaw - lastYaw)) / Math.max(dt, 1e-3); lastYaw = yaw;
      for (const e of ears) { const d = e.userData, target = -.32 + Math.min(.5, Math.abs(speed) * .08) * .6 - d.s * dyaw * .05; d.v += ((target - d.a) * 60 - d.v * 7) * dt; d.a += d.v * dt;
        e.rotation.set(0, d.s * (.35 + Math.min(.4, Math.abs(speed) * .07)), d.s * d.a); }
      if (t > blinkAt) capMat.map = FACE_SHUT; if (t > blinkAt + .12) { capMat.map = FACE_OPEN; blinkAt = t + 2.2 + Math.random() * 3.5; }
      shadow.position.set(pts[0].x, .005 + (pts[0].y || 0), pts[0].z); shadow.scale.setScalar(1 / (1 + lift * .8));
    },
  };
}
