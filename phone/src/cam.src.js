// Camera mode: Locin, in 3-D, slithering around on your real floor.
//  - Everywhere: the back camera fills the screen and he's drawn over it. The phone's motion sensors turn the 3-D
//    camera with your phone, so he stays put on the floor while you look around him. Tap the floor to call him over.
//  - Android phones that support it (WebXR "immersive-ar"): true AR. The phone finds your floor, he's pinned to it,
//    and you can walk around him.
// He only shows up when he's on this phone: if he's off on someone else's computer the camera waits for him.
import * as THREE from 'three';
import { makeLocin } from './locin3d.js';

const SCALE = .36;                // model units → metres (about 30 cm tall, 75 cm long)
const SPACE = .035, SPEED = 1.05; // trail spacing, slither speed (model units per second)

let S = null;   // the open session

function el(tag, css, parent, html) { const e = document.createElement(tag); if (css) e.style.cssText = css; if (html) e.innerHTML = html; if (parent) parent.appendChild(e); return e; }

export async function open(opts) {
  if (S) return;
  const root = opts.root;
  root.hidden = false; root.innerHTML = '';
  S = { opts, root, live: true };
  // ask for motion first, while we're still inside the tap (iPhone only lets you ask from a tap)
  const motionAsk = (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') ? DeviceOrientationEvent.requestPermission().catch(() => 'denied') : Promise.resolve('granted');

  const video = el('video', 'position:absolute;inset:0;width:100%;height:100%;object-fit:cover;background:#000', root); video.playsInline = true; video.muted = true; video.autoplay = true; video.setAttribute('playsinline', '');
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(Math.min(2, devicePixelRatio)); renderer.setSize(innerWidth, innerHeight); renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  Object.assign(renderer.domElement.style, { position: 'absolute', inset: '0', width: '100%', height: '100%', touchAction: 'none' }); root.appendChild(renderer.domElement);
  const ui = el('div', 'position:absolute;inset:0;pointer-events:none;font:400 13px/1.5 JB,ui-monospace,Menlo,monospace;color:#c8ffb4;text-shadow:0 1px 3px #000,0 0 8px rgba(57,255,20,.4)', root);
  const msg = el('div', 'position:absolute;left:16px;right:16px;top:calc(env(safe-area-inset-top,0px) + 64px);text-align:center;transition:opacity .4s', ui);
  const bar = el('div', 'position:absolute;left:0;right:0;bottom:calc(env(safe-area-inset-bottom,0px) + 22px);display:flex;justify-content:center;gap:28px;pointer-events:auto', ui);
  const btn = (label, title) => { const b = el('button', 'font:700 14px JB,ui-monospace,monospace;color:#39ff14;background:rgba(0,0,0,.55);border:1px solid rgba(57,255,20,.5);border-radius:999px;padding:12px 20px;box-shadow:0 0 14px rgba(57,255,20,.25);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px)', bar, label); b.type = 'button'; b.setAttribute('aria-label', title); return b; };
  const bClose = btn('✕ close', 'Close the camera'), bSnap = btn('◉ photo', 'Take a photo'), bAR = btn('AR', 'Real AR on this phone'); bAR.hidden = true;
  bClose.onclick = () => close();
  S.renderer = renderer; S.video = video; S.msg = msg;

  // ---- the 3-D world
  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight(0xfff4e0, 0x5a4a3a, 1.35));
  const sun = new THREE.DirectionalLight(0xffffff, 1.1); sun.position.set(1.5, 3, 1); scene.add(sun);
  const camera = new THREE.PerspectiveCamera(62, innerWidth / innerHeight, .02, 60); camera.position.set(0, 1.25, 0);
  const floor = new THREE.Group(); scene.add(floor);                 // the floor frame (y = 0 is the floor)
  const pet = new THREE.Group(); pet.scale.setScalar(SCALE); floor.add(pet);
  const locin = makeLocin(pet, opts.hood || '#16161a');
  locin.root.visible = locin.shadow.visible = false;
  S.scene = scene; S.camera = camera;

  // ---- his movement (in model units on the floor frame's x/z)
  const me = { x: 0, z: 0, yaw: 0, spd: 0, phase: 0, tx: 0, tz: 0, state: 'away', idleUntil: 0, alpha: 0 };
  let trail = [];
  const resetTrail = () => { trail = []; for (let i = 0; i < Math.ceil(locin.BODY_L / SPACE) + 40; i++) trail.push({ x: me.x - Math.sin(me.yaw) * i * SPACE, z: me.z - Math.cos(me.yaw) * i * SPACE }); };
  function bodyPts(amp) {
    const out = [], n = locin.NB, step = locin.BODY_L / (n - 1); let acc = 0, k = 0;
    for (let i = 0; i < n; i++) { const want = i * step;
      while (k < trail.length - 2 && acc + Math.hypot(trail[k + 1].x - trail[k].x, trail[k + 1].z - trail[k].z) < want) { acc += Math.hypot(trail[k + 1].x - trail[k].x, trail[k + 1].z - trail[k].z); k++; }
      const a = trail[k], b = trail[Math.min(trail.length - 1, k + 1)], d = Math.hypot(b.x - a.x, b.z - a.z) || 1, u = Math.min(1, (want - acc) / d);
      const x = a.x + (b.x - a.x) * u, z = a.z + (b.z - a.z) * u, nx = -(b.z - a.z) / d, nz = (b.x - a.x) / d, w = Math.sin(me.phase - want * 4.2) * amp * Math.min(1, want / .5);
      out.push(new THREE.Vector3(x + nx * w, 0, z + nz * w)); }
    return out; }
  const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
  // where the camera is, in the floor frame's model units
  const camLocal = () => { const p = floor.worldToLocal(camera.getWorldPosition(new THREE.Vector3())); return { x: p.x / SCALE, z: p.z / SCALE }; };
  // a floor point in front of you, d metres out along where you're looking (side: metres to the right)
  function ahead(d, side = 0) { const f = new THREE.Vector3(); camera.getWorldDirection(f); f.y = 0; if (f.lengthSq() < 1e-4) f.set(0, 0, -1); f.normalize(); const r = new THREE.Vector3(-f.z, 0, f.x);
    const p = camera.getWorldPosition(new THREE.Vector3()).addScaledVector(f, d).addScaledVector(r, side); const l = floor.worldToLocal(p); return { x: l.x / SCALE, z: l.z / SCALE }; }
  function arrive() {   // he slithers in from just out of view on one side
    const side = Math.random() < .5 ? -1 : 1, from = ahead(1.7, side * 1.25), to = ahead(.95, side * .05);
    me.x = from.x; me.z = from.z; me.yaw = Math.atan2(to.x - from.x, to.z - from.z); resetTrail(); me.tx = to.x; me.tz = to.z; me.state = 'here'; me.idleUntil = 0;
    locin.root.visible = locin.shadow.visible = true; say('');
  }
  function leave() { const side = Math.random() < .5 ? -1 : 1, to = ahead(1.6, side * 2.2); me.tx = to.x; me.tz = to.z; me.state = 'leaving'; }
  let wn = 0;
  function wander(t) { const p = (wn++ % 2) ? ahead(.75, (Math.random() - .5) * .2) : ahead(.9 + Math.random() * .8, (Math.random() - .5) * .9); me.tx = p.x; me.tz = p.z; me.idleUntil = t + 4 + Math.random() * 6; }
  function step(t, dt) {
    const dx = me.tx - me.x, dz = me.tz - me.z, dist = Math.hypot(dx, dz);
    const want = dist > .08 ? SPEED * Math.min(1, dist / .6 + .25) : 0;
    me.spd += (want - me.spd) * Math.min(1, dt * 2.2);
    let turn = 0;
    if (me.spd > .02) {
      const tgtYaw = Math.atan2(dx, dz), dy = wrap(tgtYaw - me.yaw); turn = Math.max(-1, Math.min(1, dy * 2));
      me.yaw += Math.max(-2.2 * dt, Math.min(2.2 * dt, dy * dt * 3));
      const ds = me.spd * dt; me.x += Math.sin(me.yaw) * ds; me.z += Math.cos(me.yaw) * ds; me.phase += ds * 5;
      const h = trail[0]; if (Math.hypot(me.x - h.x, me.z - h.z) >= SPACE) trail.unshift({ x: me.x, z: me.z }); else { h.x = me.x; h.z = me.z; }
      const need = Math.ceil(locin.BODY_L / SPACE) + 60; if (trail.length > need) trail.length = need;
    }
    // resting: his front turns to look up at you
    let yaw = me.yaw;
    if (me.spd < .15 && me.state === 'here') { const c = camLocal(); const look = Math.atan2(c.x - me.x, c.z - me.z), d = wrap(look - me.yaw); yaw = me.yaw + Math.max(-1.1, Math.min(1.1, d)) * Math.min(1, (.15 - me.spd) / .15); }
    S.lookYaw = S.lookYaw == null ? yaw : S.lookYaw + wrap(yaw - S.lookYaw) * Math.min(1, dt * 3);
    locin.pose(bodyPts(.09 * Math.min(1, me.spd / .8)), S.lookYaw, t, dt, me.spd, 0, turn);
    if (me.state === 'here' && me.spd < .05 && t > me.idleUntil) wander(t);
    if (me.state === 'leaving' && dist < .2) { me.state = 'away'; locin.root.visible = locin.shadow.visible = false; }
  }
  // tap the floor: he comes over
  const ray = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  function tapAt(nx, ny) {
    if (me.state !== 'here') return;
    plane.constant = -floor.position.y;
    ray.setFromCamera(new THREE.Vector2(nx, ny), camera); const hit = new THREE.Vector3();
    if (!ray.ray.intersectPlane(plane, hit)) return;
    const l = floor.worldToLocal(hit); me.tx = l.x / SCALE; me.tz = l.z / SCALE; me.idleUntil = performance.now() / 1000 + 6;
  }
  renderer.domElement.addEventListener('pointerdown', (e) => { const r = renderer.domElement.getBoundingClientRect(); tapAt((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); });

  function say(t) { msg.textContent = t; msg.style.opacity = t ? '1' : '0'; }
  S.say = say;

  // ---- is he on this phone?
  let wasHere = null;
  function presence() {
    const here = !!opts.isHere();
    if (here !== wasHere) {
      wasHere = here;
      if (here && me.state !== 'here') { if (S.ready) arrive(); }
      else if (!here) { if (me.state === 'here') leave(); say(opts.awayText ? opts.awayText() : 'Locin is off exploring someone else’s computer. Keep the camera open — he’ll find you when he comes to your phone.'); }
    }
  }

  // ---- phone camera + motion sensors
  const q = new THREE.Quaternion(), qx = new THREE.Quaternion(-Math.sqrt(.5), 0, 0, Math.sqrt(.5)), e3 = new THREE.Euler(), zee = new THREE.Vector3(0, 0, 1), q0 = new THREE.Quaternion();
  let ori = null, haveOri = false;
  const onOri = (ev) => { if (ev.alpha == null && ev.beta == null) return; ori = ev; haveOri = true; };
  S.onOri = onOri;
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 } }, audio: false });
    if (!S || !S.live) { stream.getTracks().forEach((tr) => tr.stop()); return; }
    S.stream = stream; video.srcObject = stream; await video.play().catch(() => {});
  } catch (err) {
    say('Couldn’t open the camera. Check that this site is allowed to use it (Settings → Safari → Camera on iPhone), then try again.');
  }
  const perm = await motionAsk;
  if (perm === 'granted') addEventListener('deviceorientation', onOri);
  // without motion sensors, look down at the floor a little way ahead
  camera.rotation.set(-.55, 0, 0, 'YXZ');

  // ---- true AR (Android Chrome and friends)
  if (navigator.xr && navigator.xr.isSessionSupported) navigator.xr.isSessionSupported('immersive-ar').then((ok) => { if (ok && S) bAR.hidden = false; }).catch(() => {});
  bAR.onclick = () => startXR();
  async function startXR() {
    let session;
    try { session = await navigator.xr.requestSession('immersive-ar', { requiredFeatures: ['hit-test'], optionalFeatures: ['dom-overlay'], domOverlay: { root: ui } }); }
    catch (e) { say('This phone can’t do full AR — camera mode still works.'); return; }
    S.xr = session; video.hidden = true; bAR.hidden = true; bSnap.hidden = true;
    renderer.xr.enabled = true; renderer.xr.setReferenceSpaceType('local'); await renderer.xr.setSession(session);
    const ref = await session.requestReferenceSpace('viewer'), hitSrc = await session.requestHitTestSource({ space: ref });
    const reticle = new THREE.Mesh(new THREE.RingGeometry(.07, .09, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x39ff14 })); reticle.matrixAutoUpdate = false; reticle.visible = false; scene.add(reticle);
    let placed = false; locin.root.visible = locin.shadow.visible = false; me.state = 'away';
    say(opts.isHere() ? 'Point at the floor, then tap the green ring.' : 'Locin is off exploring someone else’s computer. He’ll show up here when he comes to your phone.');
    const ctrl = renderer.xr.getController(0); scene.add(ctrl);
    ctrl.addEventListener('select', () => {
      if (!reticle.visible) return;
      const p = new THREE.Vector3().setFromMatrixPosition(reticle.matrix);
      if (!placed) { placed = true; floor.position.copy(p); floor.updateMatrixWorld(); S.ready = true; say(''); if (opts.isHere()) arrive(); wasHere = opts.isHere(); return; }
      const l = floor.worldToLocal(p.clone()); me.tx = l.x / SCALE; me.tz = l.z / SCALE; me.idleUntil = performance.now() / 1000 + 6;
    });
    session.addEventListener('end', () => close());
    let last = 0;
    renderer.setAnimationLoop((now, frame) => {
      const t = now / 1000, dt = Math.min(.05, last ? t - last : .016); last = t;
      if (frame) { const hits = frame.getHitTestResults(hitSrc); if (hits.length) { const pose = hits[0].getPose(renderer.xr.getReferenceSpace()); reticle.visible = !placed || me.state === 'here'; reticle.matrix.fromArray(pose.transform.matrix); } else reticle.visible = false; }
      if (placed) { presence(); step(t, dt); }
      renderer.render(scene, camera);
    });
  }

  // ---- photo (camera picture + Locin, saved through the share sheet)
  bSnap.onclick = async () => {
    const w = renderer.domElement.width, h = renderer.domElement.height, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
    const vw = video.videoWidth, vh = video.videoHeight;
    if (vw && vh) { const s = Math.max(w / vw, h / vh), dw = vw * s, dh = vh * s; g.drawImage(video, (w - dw) / 2, (h - dh) / 2, dw, dh); } else { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); }
    g.drawImage(renderer.domElement, 0, 0);
    g.font = `700 ${Math.round(w * .035)}px JB, ui-monospace, monospace`; g.fillStyle = '#39ff14'; g.shadowColor = 'rgba(0,0,0,.8)'; g.shadowBlur = 6; g.textAlign = 'right'; g.fillText('locinsworld.com', w - w * .04, h - w * .05);
    const blob = await new Promise((r) => c.toBlob(r, 'image/jpeg', .92)); if (!blob) return;
    const file = new File([blob], 'locin.jpg', { type: 'image/jpeg' });
    try { if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: 'Locin' }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'locin.jpg'; document.body.appendChild(a); a.click(); a.remove();
  };

  // ---- the loop (non-XR)
  S.ready = true;
  if (!haveOri) camera.quaternion.setFromEuler(new THREE.Euler(-.55, 0, 0, 'YXZ'));
  let last = 0, sm = null;
  renderer.setAnimationLoop((now) => {
    if (S.xr) return;
    const t = now / 1000, dt = Math.min(.05, last ? t - last : .016); last = t;
    if (haveOri && ori) {
      const so = (screen.orientation && screen.orientation.angle) || window.orientation || 0;
      e3.set(THREE.MathUtils.degToRad(ori.beta || 0), THREE.MathUtils.degToRad(ori.alpha || 0), -THREE.MathUtils.degToRad(ori.gamma || 0), 'YXZ');
      q.setFromEuler(e3).multiply(qx).multiply(q0.setFromAxisAngle(zee, -THREE.MathUtils.degToRad(so)));
      if (!sm) sm = q.clone(); else sm.slerp(q, Math.min(1, dt * 14));
      camera.quaternion.copy(sm);
    }
    // the field of view of a typical phone's main camera, matched to the screen
    camera.aspect = innerWidth / innerHeight; camera.fov = camera.aspect < 1 ? 64 : 42; camera.updateProjectionMatrix();
    presence(); if (me.state !== 'away') step(t, dt);
    renderer.render(scene, camera);
  });
  S.onResize = () => renderer.setSize(innerWidth, innerHeight); addEventListener('resize', S.onResize);
  // the first frame with motion data decides where "ahead" is; then he can come in
  if (opts.isHere()) setTimeout(() => { if (S && !S.xr && me.state === 'away') { wasHere = true; arrive(); } }, haveOri ? 50 : 400);
  window.__cam = { me, camera, scene, floor, tapAt };
}

export function close() {
  if (!S) return; const s = S; S = null; s.live = false;
  try { s.renderer.setAnimationLoop(null); } catch (e) {}
  if (s.xr) { try { s.xr.end(); } catch (e) {} }
  if (s.stream) s.stream.getTracks().forEach((tr) => tr.stop());
  removeEventListener('deviceorientation', s.onOri); removeEventListener('resize', s.onResize);
  try { s.renderer.dispose(); } catch (e) {}
  s.root.innerHTML = ''; s.root.hidden = true;
  if (s.opts.onClose) s.opts.onClose();
}
window.LocinCam = { open, close };
