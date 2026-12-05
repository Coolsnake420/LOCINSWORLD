// On the phone the page plays the part of the app: it hands the engine its screen, settings and the world server,
// and shows whatever status the engine reports. Nothing about you is sent anywhere — only a random id for this phone.
window.__S = {};
window.__status = null;
window.locinBridge = {
  on: (c, f) => { window.__S[c] = f; },
  setStatus: (s) => { window.__status = s; if (window.onLocinStatus) window.onLocinStatus(s); },
  snackEaten: () => { if (window.onSnackEaten) window.onSnackEaten(); },
  setClickable() {}, saveFurniture() {}, saveTrinkets() {}, arrange() {}, journal() {}, deletePiece() {}, openSettings() {}, openWindow() {}, magicShown() {},
};
window.LOCIN_PACE = 1;
window.LOCIN_ZOOM = 1.15;
