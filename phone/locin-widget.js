// Locin — home screen widget (for the free Scriptable app: https://scriptable.app)
// Shows where Locin is right now: on your phone, out exploring someone else's computer, or resting in the dark.
// Tap it to open Locin. Set "Parameter" to the code shown on locinsworld.com/phone/widget.html so it knows which
// phone is yours. It only reads Locin's public world status — nothing about you is sent anywhere.
const CODE = ((args.widgetParameter || '') + '').trim().toLowerCase().slice(0, 6);
const STATUS = 'https://locin-world.onrender.com/status';
const PAGE = 'https://locinsworld.com/phone/';
const GREEN = new Color('#39ff14'), INK = new Color('#c8ffb4'), DIM = new Color('#76ff54', 0.66);

async function json(url) { try { const r = new Request(url); r.timeoutInterval = 12; return await r.loadJSON(); } catch (e) { return null; } }
async function picture(name) {   // cached on the phone so the widget still has him when the network doesn't
  const fm = FileManager.local(), path = fm.joinPath(fm.cacheDirectory(), 'locin-' + name + '.png');
  try { const r = new Request(PAGE + 'widget-' + name + '.png'); r.timeoutInterval = 12; const img = await r.loadImage(); fm.writeImage(path, img); return img; }
  catch (e) { return fm.fileExists(path) ? fm.readImage(path) : null; }
}

const s = await json(STATUS);
const here = !!(s && CODE && s.phase === 'present' && s.host === CODE);
let line, sub = '';
if (!s) line = 'can’t reach his world';
else if (here) line = 'Locin is on your phone';
else if (s.phase === 'present') line = 'exploring someone’s computer' + (s.place ? ' in ' + s.place : '');
else if (s.phase === 'travelling' || s.phase === 'leaving') line = 'on his way somewhere new';
else line = 'resting somewhere in the dark';
if (s) sub = `${s.online} online · ${s.worldSize} in his world`;

const img = await picture(here ? 'here' : 'away');
const fam = config.widgetFamily || 'medium';
const w = new ListWidget();
const g = new LinearGradient(); g.colors = [new Color('#000000'), new Color(here ? '#0b2a06' : '#05100a')]; g.locations = [0.35, 1]; w.backgroundGradient = g;
w.url = PAGE; w.setPadding(12, 14, 12, 14);
w.refreshAfterDate = new Date(Date.now() + (here ? 5 : 10) * 60 * 1000);

function title(stack) { const t = stack.addText('locin'); t.font = Font.boldMonospacedSystemFont(fam === 'small' ? 15 : 17); t.textColor = GREEN; t.shadowColor = GREEN; t.shadowRadius = 4; }
function dot(stack) { const d = stack.addText(here ? '●' : '○'); d.font = Font.systemFont(10); d.textColor = here ? GREEN : new Color('#ffb020'); }
function words(stack, big) {
  const a = stack.addText(line); a.font = Font.semiboldMonospacedSystemFont(big ? 13 : 11); a.textColor = INK; a.minimumScaleFactor = 0.7; a.lineLimit = 2;
  if (sub && fam !== 'small') { stack.addSpacer(3); const b = stack.addText(sub); b.font = Font.monospacedSystemFont(10); b.textColor = DIM; b.lineLimit = 1; }
}

if (fam === 'small') {
  const top = w.addStack(); top.centerAlignContent(); title(top); top.addSpacer(); dot(top);
  w.addSpacer();
  if (img) { const i = w.addImage(img); i.centerAlignImage(); i.imageSize = new Size(120, 120 * img.size.height / img.size.width); }
  w.addSpacer(4); words(w, false);
} else {
  const top = w.addStack(); top.centerAlignContent(); title(top); top.addSpacer(); dot(top);
  w.addSpacer(6);
  const row = w.addStack(); row.centerAlignContent();
  if (img) { const i = row.addImage(img); i.imageSize = new Size(150, 150 * img.size.height / img.size.width); }
  row.addSpacer(10);
  const col = row.addStack(); col.layoutVertically(); words(col, true);
  if (fam === 'large') { w.addSpacer(); const f = w.addText('tap to open Locin'); f.font = Font.monospacedSystemFont(10); f.textColor = DIM; }
}
w.addSpacer(0);

if (config.runsInWidget) Script.setWidget(w); else await w.presentMedium();
Script.complete();
