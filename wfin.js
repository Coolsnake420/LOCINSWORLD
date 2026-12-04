// Wardrobe styles: the finish of Locin's wardrobe, on the desktop and in the house's bedroom alike.
// [name, body light, body mid, body dark, trim, crown light, crown dark, star]
const WARDROBE_STYLES = {
  oak: ['Oak', '#6d3f26', '#9a5d36', '#7b462a', '#8a5232', '#b07042', '#7b462a', '#e0b25a'],
  ebony: ['Ebony', '#17131a', '#3a3140', '#241d28', '#2e2633', '#4a3f52', '#1d1720', '#c9c9d6'],
  cherry: ['Cherry', '#6a1e1e', '#a8392e', '#7d2622', '#8c2e26', '#c4553f', '#7d2622', '#f2c36a'],
  cream: ['Cream', '#cfc6b4', '#f2ece0', '#ddd4c2', '#e6dece', '#fbf7ee', '#d6ccb8', '#d9a646'],
  mint: ['Mint', '#6fa894', '#a7d8c4', '#86bfa9', '#8fc7b2', '#c4ecdc', '#7db7a2', '#fff3c4'],
  chrome: ['Chrome', '#5f656f', '#e4e7ec', '#a3a9b3', '#8d939c', '#ffffff', '#7d838d', '#39ff14'],
};
const WARDROBE_STYLE_KEYS = Object.keys(WARDROBE_STYLES);
if (typeof module !== 'undefined') module.exports = { WARDROBE_STYLES, WARDROBE_STYLE_KEYS };
