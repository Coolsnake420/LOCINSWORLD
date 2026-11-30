// The website plays the part of the app: a pretend desktop with windows opening and closing,
// and the real Locin engine wandering about on it. Nothing is saved or sent anywhere.
window.__S = {};
window.locinBridge = {
  on: (c, f) => { window.__S[c] = f; },
  setClickable() {}, setStatus() {}, saveFurniture() {}, saveTrinkets() {}, arrange() {}, journal() {}, snackEaten() {}, deletePiece() {}, openSettings() {},
};
window.LOCIN_PACE = 1.35;
