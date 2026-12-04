// PoketPetz creature engine: the animals, the generator and the drawing.
// Shared by the desktop overlay, Settings and the Creature Maker window.
// Everything lives inside window.PPC so nothing clashes with the app's other drawing code.
(function () {
'use strict';

const TAU = Math.PI * 2, OUT = '#2b1d22';
// ------------------------------------------------------------------ colour + randomness
const h2r = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
const r2h = (r, g, b) => '#' + [r, g, b].map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
const mixC = (a, b, t) => { const A = h2r(a), B = h2r(b); return r2h(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t); };
const shade = (a, k) => k >= 0 ? mixC(a, '#ffffff', k) : mixC(a, '#16101a', -k);
function hashStr(s) { let h = 1779033703 ^ s.length; for (let i = 0; i < s.length; i++) { h = Math.imul(h ^ s.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); } h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return (h ^= h >>> 16) >>> 0; }
function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const store = { get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };

// ------------------------------------------------------------------ animals
const ANIMALS = {
  snake: { name: 'Snake', code: 'SNK', col: '#7fb24a', perk: 'Slithers, long body, flicky tongue', p: { hw: 1.0, hh: .86, snout: .22, eye: 1.08, ear: 0, fluff: 0, fat: .9 },
    ear: 'none', eye: 'slit', nose: 'dots', mouth: ['blep', 'smile'], tail: 'point', plan: { serpent: 1 }, legs: 'none', tex: ['scaly'],
    coats: [['#d9a86c', '#f6e2bd'], ['#7fb069', '#e4f0c4'], ['#e0876a', '#fbd9c2'], ['#6a8fd0', '#dbe6f7']], pats: ['scales', 'saddles'],
    eyes: ['#7ec8f2', '#f2c14e', '#9ad66b'], traits: { curious: .8, sleepy: .7, shy: .5, wise: .6 }, likes: ['warm windows', 'big climbs'], syl: ['Sil', 'Ssa', 'Ven', 'Zee', 'Lo', 'Ka'] },
  dog: { name: 'Dog', code: 'DOG', col: '#c48a4a', perk: 'Floppy ears, waggy tail, friendly', p: { hw: 1.0, hh: .95, snout: .85, eye: .95, ear: 1.0, fluff: .3, fat: 1.05 },
    ear: 'floppy', eye: 'round', nose: 'button', mouth: ['tongue', 'smile'], tail: 'curl', plan: { sit: .9, stand: .1 }, legs: 'paw', tex: ['sleek', 'fluffy'],
    coats: [['#c98b4f', '#f3dfc3'], ['#8a5a3c', '#e9d2b8'], ['#3a3236', '#e8e0d8'], ['#e8c27a', '#fbf0d8']], pats: ['patch', 'eyepatch', 'tips'],
    eyes: ['#5a3a28', '#7ec8f2', '#9a6a3a'], whisk: .25, traits: { friendly: 1, playful: .9, brave: .6 }, likes: ['belly rubs', 'new smells'], syl: ['Bo', 'Ruf', 'Bis', 'Pip', 'Dax'] },
  cat: { name: 'Cat', code: 'CAT', col: '#9b84d8', perk: 'Pointy ears, whiskers, naps', p: { hw: 1.06, hh: .9, snout: .15, eye: 1.12, ear: .85, fluff: .5, fat: .95 },
    ear: 'pointy', eye: 'slit', nose: 'pinktri', mouth: ['w'], tail: 'thin', plan: { sit: 1 }, legs: 'paw', tex: ['sleek', 'fluffy'],
    coats: [['#e39a4c', '#fae3c4'], ['#8d8f99', '#e6e6ea'], ['#2e2a30', '#d9d4dc'], ['#f2ebe0', '#ffffff']], pats: ['tabby', 'socks', 'stripes'],
    eyes: ['#9ad66b', '#f2c14e', '#7ec8f2'], whisk: 1, traits: { aloof: .9, sleepy: .8, curious: .6, playful: .4 }, likes: ['sunbeams', 'knocking things off desks'], syl: ['Mi', 'Tuff', 'Nim', 'Sha', 'Lu'] },
  fox: { name: 'Fox', code: 'FOX', col: '#ea7a3a', perk: 'Big ears, bushy tail, sly', p: { hw: 1.0, hh: .9, snout: .7, eye: 1.0, ear: 1.15, fluff: .75, fat: .9 },
    ear: 'fox', eye: 'slit', nose: 'button', mouth: ['smile', 'w'], tail: 'bushy', plan: { sit: 1 }, legs: 'paw', tex: ['fluffy'],
    coats: [['#e0763a', '#fbeee0'], ['#f2f0ec', '#ffffff'], ['#8f8fa0', '#ecebef']], pats: ['mask', 'tips'],
    eyes: ['#f2a23a', '#f2c14e'], whisk: .6, traits: { curious: .8, playful: .6, shy: .5, crafty: .6 }, likes: ['secret stashes', 'shiny trinkets'], syl: ['Fen', 'Rus', 'Vix', 'Tod', 'Ko'] },
  human: { name: 'Human', code: 'HUM', col: '#e8b48f', perk: 'Hair, eyebrows, hoodies', p: { hw: .95, hh: 1.0, snout: .08, eye: .95, ear: .5, fluff: .1, fat: 1.0 },
    ear: 'side', eye: 'round', nose: 'tiny', mouth: ['smile'], tail: 'none', plan: { stand: 1 }, legs: 'paw', tex: ['sleek'],
    coats: [['#f1c7a3', '#fbe3cf'], ['#c98f66', '#f1d4bb'], ['#8d5a3b', '#d9ad8d']], pats: ['freckles', 'birthmark'],
    eyes: ['#7ec8f2', '#6b4a32', '#5f9e6e'], hair: 1.4, brows: 1.6, hoodie: 1.5, traits: { friendly: .6, curious: .7, brave: .5, wise: .4 }, likes: ['hoodies', 'snacks'], syl: ['Al', 'Jo', 'Ren', 'Sam', 'Nic'] },
  bunny: { name: 'Bunny', code: 'BUN', col: '#f0a3c8', perk: 'Tall ears, puff tail, shy', p: { hw: .95, hh: .95, snout: .2, eye: 1.1, ear: 1.2, fluff: .45, fat: 1.0 },
    ear: 'tall', eye: 'round', nose: 'pinktri', mouth: ['teeth'], tail: 'puff', plan: { stand: .5, sit: .5 }, legs: 'paw', tex: ['fluffy'],
    coats: [['#f4f1ec', '#ffffff'], ['#b8a48f', '#efe6da'], ['#9a9aa6', '#e8e8ee'], ['#e7d2b4', '#fbf3e6']], pats: ['patch', 'socks'],
    eyes: ['#b33a5a', '#5a3a28', '#7ec8f2'], whisk: .8, traits: { shy: 1, playful: .7, friendly: .4 }, likes: ['soft blankets', 'zoomies'], syl: ['Bun', 'Clo', 'Pom', 'Hop', 'Nib'] },
  bear: { name: 'Bear', code: 'BER', col: '#7a5440', perk: 'Round ears, chonky, sleepy', p: { hw: 1.1, hh: .95, snout: .6, eye: .85, ear: .75, fluff: .4, fat: 1.25 },
    ear: 'round', eye: 'round', nose: 'big', mouth: ['smile'], tail: 'stub', plan: { stand: .5, sit: .5 }, legs: 'paw', tex: ['shaggy', 'fluffy'],
    coats: [['#8a5a3c', '#d8b58e'], ['#3a3236', '#bfb3a8'], ['#d9a560', '#f6e0b8']], pats: ['belly', 'eyepatch'],
    eyes: ['#3a2418'], traits: { sleepy: 1, brave: .8, friendly: .6 }, likes: ['naps', 'honey toast'], syl: ['Bru', 'Ted', 'Ur', 'Mo', 'Gus'] },
  owl: { name: 'Owl', code: 'OWL', col: '#4f86c9', perk: 'Giant eyes, feather tufts, wise', p: { hw: 1.1, hh: 1.0, snout: 0, eye: 1.35, ear: .7, fluff: .6, fat: 1.1 },
    ear: 'tufts', eye: 'owl', nose: 'beak', mouth: ['none'], tail: 'feathers', plan: { stand: 1 }, legs: 'bird', tex: ['fluffy'],
    coats: [['#9c7b5c', '#efe0c8'], ['#b9b3a8', '#f4efe6'], ['#6d5a4d', '#e0cdb4']], pats: ['facedisc', 'feathers'],
    eyes: ['#f2c14e', '#f28a2e'], wings: 1.6, traits: { wise: 1, aloof: .5, curious: .5, sleepy: .3 }, likes: ['night skies', 'quiet corners'], syl: ['Hoo', 'Ot', 'Wen', 'Ula', 'Bo'] },
  bird: { name: 'Bird', code: 'BRD', col: '#e0b43a', perk: 'Wings, crest, pointy beak, chatty', p: { hw: .95, hh: .95, snout: 0, eye: 1.0, ear: .9, fluff: .3, fat: .95 },
    ear: 'crest', eye: 'round', nose: 'beakbird', mouth: ['none'], tail: 'tailfeathers', plan: { stand: 1 }, legs: 'bird', tex: ['sleek'],
    coats: [['#4f86c9', '#f2e6d0'], ['#c4202f', '#f2c9b8'], ['#f2c14e', '#fff3c4'], ['#4caf6a', '#e8f5c8']], pats: ['wingbars', 'cap'],
    eyes: ['#1b1b20', '#3a2418'], wings: 1.8, traits: { playful: .8, curious: .8, friendly: .5 }, likes: ['singing at sunrise', 'shiny things'], syl: ['Pip', 'Twee', 'Chi', 'Wren', 'Kiki'] },
  axolotl: { name: 'Axolotl', code: 'AXO', col: '#3fb7b0', perk: 'Frilly gills, fin tail, big smile', p: { hw: 1.16, hh: .82, snout: 0, eye: .8, ear: .9, fluff: 0, fat: 1.0 },
    ear: 'gills', eye: 'dot', nose: 'none', mouth: ['wide'], tail: 'fin', plan: { serpent: .4, sit: .6 }, legs: 'paw', tex: ['sleek'],
    coats: [['#f4a6c0', '#ffe0ea'], ['#5a5468', '#b9b1c9'], ['#f2c14e', '#fff0c2'], ['#86c5ef', '#e3f3ff']], pats: ['spots', 'freckles'],
    eyes: ['#1b1b20'], traits: { playful: .8, friendly: .8, sleepy: .5 }, likes: ['puddles', 'smiling at you'], syl: ['Ax', 'Lo', 'Tl', 'Zo', 'Mex'] },
  crab: { name: 'Crab', code: 'CRB', col: '#e25b4a', perk: 'Claws, shell, eye stalks, sideways', p: { hw: 1.45, hh: .74, snout: 0, eye: .95, ear: 0, fluff: 0, fat: 1.1 },
    ear: 'none', eye: 'round', nose: 'none', mouth: ['smile', 'w'], tail: 'none', plan: { crab: 1 }, legs: 'jointed', tex: ['shell'],
    coats: [['#e25b4a', '#f6d2b8'], ['#3f7fbf', '#d6e6f2'], ['#e8a33a', '#fbe6c0'], ['#7c5ab8', '#e2d6f2']], pats: ['spots', 'plain'],
    eyes: ['#1b1b20'], claws: 1.6, bugLegs: .6, antenna: .3, stalks: 1.5, traits: { grumpy: 1, brave: .8, friendly: .5 }, likes: ['sideways walks', 'warm sand'], syl: ['Kr', 'Pinch', 'Cla', 'Sna', 'Bub'] },
  spider: { name: 'Spider', code: 'SPD', col: '#8a6fb0', perk: '8 legs, lots of eyes, spins hammocks', creepy: true, p: { hw: 1.12, hh: .95, snout: 0, eye: 1.15, ear: 0, fluff: .2, fat: 1.05 },
    ear: 'none', eye: 'anime', nose: 'none', mouth: ['fangs', 'smile'], tail: 'none', plan: { spider: 1 }, legs: 'jointed', tex: ['fuzzy'],
    coats: [['#4a3b3a', '#c9a98a'], ['#2b2b33', '#a8a0b8'], ['#8a6a4a', '#e6d2b0'], ['#3a5a8a', '#c0d4ee']], pats: ['chevrons', 'spots', 'bands'],
    eyes: ['#1b1b20', '#3a2a50'], manyEyes: 1, bugLegs: 1, shoes: .5, antenna: .15, traits: { crafty: 1, curious: .8, shy: .6, wise: .5 }, likes: ['spinning hammocks', 'cozy corners'], syl: ['Ari', 'Wix', 'Itsy', 'Lace', 'Nyx'] },
  centipede: { name: 'Centipede', code: 'CEN', col: '#d07a3a', perk: 'Lots of legs, antennae, speedy', creepy: true, p: { hw: .95, hh: .85, snout: 0, eye: .95, ear: 0, fluff: 0, fat: .9 },
    ear: 'none', eye: 'round', nose: 'none', mouth: ['smile', 'fangs'], tail: 'prongs', plan: { segment: 1 }, legs: 'jointed', tex: ['shell'],
    coats: [['#c46a2a', '#f2c79a'], ['#3b3b46', '#f2a33a'], ['#7a2f8a', '#e8b8f0'], ['#2f7a5a', '#c8f0d8']], pats: ['bands', 'plain'],
    eyes: ['#1b1b20'], bugLegs: 1, centLegs: 1, shoes: .5, antenna: 1.5, traits: { playful: .7, brave: .6, curious: .7 }, likes: ['speed runs', 'new shoes'], syl: ['Cent', 'Zip', 'Lon', 'Wig', 'Pede'] },
};
const ORDER = Object.keys(ANIMALS);
const TRAITS = { friendly: 'Friendly', playful: 'Playful', curious: 'Curious', sleepy: 'Sleepy', aloof: 'Aloof', brave: 'Brave', shy: 'Shy', wise: 'Wise', grumpy: 'Grumpy', crafty: 'Crafty' };
const RARES = ['Odd eyes', 'Heart pupils', 'Star pupils', 'Glow spots', 'Extra fluffy', 'Two tails', 'Tiny horn', 'Little wings', 'Lion mane', 'Glowing antennae'];
const QUIRKS = ['Floppy ear', 'Kinked tail', 'Odd-sized eyes', 'One sock', 'Snaggletooth', 'Cowlick'];
const FACES = { happy: 'Happy face', sleepy: 'Sleepy eyes', grumpy: 'Grumpy brows', smug: 'Smug look', curious: 'Curious look' };
const HOODIES = ['#131218', '#5a6a3a', '#b9a3e8', '#c65a2e', '#1f8f8c', '#c4202f'];
const SHOECOLS = ['#c4202f', '#7a3cc4', '#1f8f8c', '#f2c14e', '#131218', '#f4a6d7'];
const HAIR = ['#3a2418', '#c98b4f', '#2b2b33', '#e8c27a', '#b8402a'];
const THEMES = {
  classic: { name: 'Classic', egg: ['#fffaf0', '#e8dcc8'] }, winter: { name: 'Winter', egg: ['#f4fbff', '#c9e2f2'] }, desert: { name: 'Desert', egg: ['#fbecc8', '#e2b86e'] },
  ocean: { name: 'Ocean', egg: ['#e3f3ff', '#6aa9d8'] }, night: { name: 'Night', egg: ['#5a4c80', '#241c3c'] }, meadow: { name: 'Meadow', egg: ['#f0f8e0', '#a8d07a'] } };
const THEME_KEYS = Object.keys(THEMES);
const GROUPS = [['shape', 'Proportions'], ['body', 'Body'], ['limbs', 'Legs & claws'], ['head', 'Face'], ['ears', 'Ears'], ['eyes', 'Eyes'], ['tail', 'Tail'], ['coat', 'Colours'], ['quirks', 'Quirks']];
const MOVES = { serpent: 'Slithers along, spirals up windows and coils up to nap', sit: 'Trots, pounces and curls into a ball to nap', stand: 'Waddles, hops and sits with legs dangling off windows',
  spider: 'Scuttles up walls, spins hammocks between windows and naps in corners', segment: 'Ripples along on lots of tiny feet and curls into a spiral to nap', crab: 'Walks sideways, snaps its claws and tucks into window corners' };

// ------------------------------------------------------------------ generator
function gen(mix, seeds, wild = .4, theme = 'classic') {
  const tot = mix.reduce((s, m) => s + m.p, 0) || 1;
  const W = mix.filter(m => m.p > 0).map(m => ({ A: ANIMALS[m.a], w: m.p / tot, key: m.a }));
  const R = g => mulberry(hashStr(g + ':' + seeds[g]));
  const blend = k => W.reduce((s, x) => s + x.w * x.A.p[k], 0);
  const sumW = f => W.reduce((s, x) => s + x.w * (f(x.A) || 0), 0);
  const wOf = k => (W.find(x => x.key === k) || { w: 0 }).w;
  const pickA = (rng, pow = 1) => { const ws = W.map(x => Math.pow(x.w, pow)); let r = rng() * ws.reduce((a, b) => a + b, 0); for (let i = 0; i < W.length; i++) { r -= ws[i]; if (r <= 0) return W[i]; } return W[W.length - 1]; };
  const one = (rng, arr) => arr[Math.floor(rng() * arr.length) % arr.length];
  const jit = (rng, k) => (rng() - .5) * k;
  const c = { theme, mixKeys: W.map(x => x.key) };
  // body
  let r = R('body');
  const plans = {}; W.forEach(x => { for (const k in x.A.plan) plans[k] = (plans[k] || 0) + x.w * x.w * x.A.plan[k]; });
  { let s = 0; for (const k in plans) s += plans[k]; let q = r() * s; c.plan = 'sit'; for (const k in plans) { q -= plans[k]; if (q <= 0) { c.plan = k; break; } } }
  c.fat = blend('fat') + jit(r, .14);
  c.wings = c.plan === 'stand' && r() < sumW(A => A.wings);
  c.hoodie = ['sit', 'stand', 'serpent'].includes(c.plan) && r() < sumW(A => A.hoodie) + .07 ? one(r, HOODIES) : null;
  // legs, claws, antennae, shoes
  r = R('limbs');
  c.legStyle = pickA(r).A.legs; if (c.legStyle === 'none') c.legStyle = 'paw'; if (c.wings && r() < .7) c.legStyle = 'bird';
  c.extraLegs = 0; if (c.plan === 'sit' || c.plan === 'stand') { if (r() < sumW(A => A.bugLegs) * 1.2) c.extraLegs = r() < .5 ? 1 : 2; } else r();
  c.centLegs = c.plan === 'serpent' && r() < sumW(A => A.centLegs) * 1.8 + wOf('spider') * .5;
  c.claws = c.plan === 'crab' || r() < sumW(A => A.claws);
  c.antennae = r() < sumW(A => A.antenna);
  c.shoes = r() < .08 + sumW(A => A.shoes); c.shoeCol = one(r, SHOECOLS);
  c.legCount = { serpent: c.centLegs ? 'lots of' : 0, sit: 4 + c.extraLegs * 2, stand: 2 + c.extraLegs * 2, spider: 8, segment: 'lots of', crab: 8 }[c.plan];
  // face
  r = R('head');
  c.hw = blend('hw') + jit(r, .08); c.hh = blend('hh') + jit(r, .08);
  c.snout = Math.max(0, blend('snout') + jit(r, .14)); c.fluff = Math.max(0, blend('fluff') + jit(r, .2));
  c.nose = pickA(r).A.nose; c.mouth = one(r, pickA(r).A.mouth);
  c.whisk = r() < sumW(A => A.whisk); c.hair = r() < sumW(A => A.hair); c.hairCol = one(r, HAIR); c.brows = r() < sumW(A => A.brows);
  c.face = one(r, ['happy', 'happy', 'happy', 'sleepy', 'grumpy', 'smug', 'curious']); if (wOf('crab') > .3 && r() < .5) c.face = 'grumpy';
  // ears
  r = R('ears');
  const ea = pickA(r); c.ear = ea.A.ear;
  const earW = W.filter(x => x.A.p.ear > 0), ew = earW.reduce((s, x) => s + x.w, 0);
  c.earSize = Math.max(.55, (ew ? earW.reduce((s, x) => s + x.w * x.A.p.ear, 0) / ew : 1) * .5 + (ea.A.p.ear || .8) * .5 + jit(r, .2));
  c.flop = c.ear === 'tall' && r() < .3;
  // eyes
  r = R('eyes');
  const sp = wOf('spider'); const P8 = sp * .75 + wild * .03, P4 = .02 + wild * .06 + sp * .2, P3 = .03 + wild * .08 + wOf('centipede') * .1, P1 = .03 + wild * .08;
  { const u = r(); c.eyeCount = u < P8 ? 8 : u < P8 + P4 ? 4 : u < P8 + P4 + P3 ? 3 : u < P8 + P4 + P3 + P1 ? 1 : 2; }
  c.eyeType = pickA(r).A.eye; c.eyeCol = one(r, pickA(r).A.eyes); c.eyeCol2 = one(r, ['#7ec8f2', '#f2c14e', '#9ad66b', '#b33a5a', '#f28a2e'].filter(x => x !== c.eyeCol));
  c.eye = blend('eye') + jit(r, .12);
  c.stalks = c.eyeCount === 2 && r() < sumW(A => A.stalks);
  c.pupil = c.eyeType === 'slit' ? 'slit' : 'round';
  // tail
  r = R('tail');
  c.tail = pickA(r).A.tail; if (c.tail === 'none' && c.plan === 'serpent') c.tail = 'point'; if (c.plan === 'segment') c.tail = 'prongs'; if (c.plan === 'spider' || c.plan === 'crab') c.tail = 'none';
  // coat
  r = R('coat');
  const ca = one(r, pickA(r).A.coats), cb = one(r, pickA(r).A.coats), t = r() * .35;
  c.c1 = mixC(ca[0], cb[0], t); c.c2 = mixC(ca[1], cb[1], t * .6);
  c.pat = one(r, pickA(r).A.pats); c.patSide = r() < .5 ? -1 : 1;
  c.tex = one(r, pickA(r).A.tex);
  c.spots = Array.from({ length: 9 }, () => [r() * 2 - 1, r() * 2 - 1, .5 + r() * .7]);
  // quirks and rares
  r = R('quirks');
  c.quirks = []; const nq = r() < .12 + wild * .5 ? (r() < .25 + wild * .3 ? 2 : 1) : 0;
  for (let i = 0; i < nq; i++) { const q = one(r, QUIRKS); if (!c.quirks.includes(q)) c.quirks.push(q); }
  c.rare = r() < .08 + wild * .14 ? one(r, RARES) : null;
  if (c.rare === 'Glowing antennae') c.antennae = true;
  if (c.rare === 'Heart pupils') c.pupil = 'heart'; if (c.rare === 'Star pupils') c.pupil = 'star';
  if (c.rare === 'Extra fluffy') { c.fluff += .7; if (c.tex !== 'shell') c.tex = 'fluffy'; }
  c.glow = c.rare === 'Glow spots';
  // themed eggs
  c.flower = false;
  if (theme === 'winter') { c.c1 = mixC(c.c1, '#ffffff', .45); c.c2 = mixC(c.c2, '#ffffff', .5); c.fluff += .5; if (c.tex !== 'shell') c.tex = 'fluffy'; }
  if (theme === 'desert') { c.c1 = mixC(c.c1, '#e2b86e', .4); c.earSize *= 1.3; }
  if (theme === 'ocean') { c.c1 = mixC(c.c1, '#4f9fd0', .35); if (r() < .3) c.claws = true; }
  if (theme === 'night') { c.c1 = mixC(c.c1, '#2c2444', .45); c.c2 = mixC(c.c2, '#5a4c80', .3); c.glow = c.glow || r() < .6; c.eye *= 1.12; }
  if (theme === 'meadow') { c.flower = true; c.c2 = mixC(c.c2, '#f2f8e0', .2); }
  c.c3 = shade(c.c1, -.38); c.inner = '#f2a7b5';
  // personality, name
  r = mulberry(hashStr(GROUPS.map(g => seeds[g[0]]).join('-') + W.map(x => x.key + Math.round(x.w * 100)).join()));
  const sc = {}; for (const k in TRAITS) sc[k] = sumW(A => A.traits[k]) + r() * .22;
  if (c.face === 'grumpy') sc.grumpy = (sc.grumpy || 0) + .3;
  const mx = Math.max(...Object.values(sc));
  c.traits = Object.entries(sc).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([k, v]) => [TRAITS[k], v / mx]);
  const s1 = one(r, pickA(r).A.syl), s2 = one(r, pickA(r).A.syl).toLowerCase(), suf = one(r, ['', '', 'o', 'y', 'ie', 'in', 'a']);
  c.name = (s1 + (s2 === s1.toLowerCase() ? '' : s2) + suf).slice(0, 10);
  const l1 = one(r, pickA(r).A.likes); let l2 = one(r, pickA(r).A.likes); if (l2 === l1) l2 = one(r, pickA(r).A.likes);
  c.likes = l1 === l2 ? [l1] : [l1, l2];
  c.moves = MOVES[c.plan] + (c.wings || c.rare === 'Little wings' ? ', and flaps up to the tops of windows' : '');
  // proportions
  r = R('shape');
  const P = .04 + wild * .5, AMP = .35 + wild * .65;
  const gene = (lo, hi) => { const u = r(), x = r(), y = r(); if (x < P) return u < .45 ? 1 - (1 - lo) * AMP * (.6 + .4 * y) : 1 + (hi - 1) * AMP * (.6 + .4 * y); return 1 + (u - .5) * .2 * (.4 + wild); };
  const G = c.g = { ears: gene(.55, 2.3), tail: gene(.55, 2.4), legs: gene(.6, 2.0), neck: gene(.92, 2.4), eyes: gene(.8, 1.7), narrow: gene(.74, 1.26), fat: gene(.76, 1.45), head: gene(.85, 1.26), size: gene(.72, 1.25) };
  c.earSize *= G.ears; c.eye = Math.min(1.9, c.eye * G.eyes); c.hw *= G.narrow * G.head; c.hh *= G.head / Math.sqrt(G.narrow); c.fat *= G.fat;
  const notes = [];
  if (G.ears > 1.4 && c.ear !== 'none') notes.push('Giant ears'); else if (G.ears < .75 && c.ear !== 'none') notes.push('Tiny ears');
  if (G.eyes > 1.3) notes.push('Giant eyes');
  if (G.narrow < .86) notes.push('Narrow head'); else if (G.narrow > 1.15) notes.push('Wide face');
  if (G.head > 1.16) notes.push('Big head');
  if (G.neck > 1.35 && c.plan !== 'crab') notes.push('Long neck');
  if (c.plan !== 'serpent') { if (G.legs > 1.35) notes.push('Long legs'); else if (G.legs < .78) notes.push('Short legs'); }
  if (!['none', 'puff', 'stub'].includes(c.tail)) { if (G.tail > 1.45) notes.push('Extra-long ' + (c.plan === 'segment' ? 'body' : 'tail')); else if (G.tail < .75) notes.push('Stubby tail'); }
  if (G.fat > 1.24) notes.push('Chonky'); else if (G.fat < .84) notes.push('Slim');
  c.notes = notes;
  c.sizeName = G.size < .86 ? 'Pocket-sized' : G.size > 1.14 ? 'Big' : 'Medium';
  c.extras = [c.claws && 'claws', c.antennae && 'antennae', c.stalks && 'eye stalks', c.shoes && 'hightops', c.hoodie && 'a hoodie', c.whisk && 'whiskers', c.hair && 'a hair swoop', c.flower && 'a flower'].filter(Boolean);
  return c;
}
// growing up: day 0 is a hatchling, day 7 is fully grown
function grow(c, day) {
  const b = 1 - Math.min(7, day) / 7; if (b <= 0) return c;
  const k = { ...c, g: { ...c.g } };
  k.hw *= 1 + .16 * b; k.hh *= 1 + .14 * b; k.eye = Math.min(2.1, k.eye * (1 + .35 * b)); k.snout *= 1 - .6 * b; k.earSize *= 1 - .12 * b;
  k.g.legs *= 1 - .35 * b; k.g.neck = 1 + (k.g.neck - 1) * (1 - b) - .05 * b; k.g.tail *= 1 - .35 * b; k.fat *= 1 + .06 * b; k.g.size *= 1 - .38 * b;
  k.hoodie = b > .6 ? null : k.hoodie; k.shoes = b > .6 ? false : k.shoes; k.hair = k.hair && b < .8;
  return k;
}

// ------------------------------------------------------------------ drawing helpers
const E = (g, x, y, rx, ry, rot = 0) => { g.beginPath(); g.ellipse(x, y, Math.max(.1, rx), Math.max(.1, ry), rot, 0, TAU); };
const fs = (g, fill, lw = 2.4) => { g.fillStyle = fill; g.fill(); g.strokeStyle = OUT; g.lineWidth = lw; g.lineJoin = 'round'; g.stroke(); };
function bez(p0, p1, p2, p3, n) { const a = []; for (let i = 0; i <= n; i++) { const u = i / n, v = 1 - u; a.push([v * v * v * p0[0] + 3 * v * v * u * p1[0] + 3 * v * u * u * p2[0] + u * u * u * p3[0], v * v * v * p0[1] + 3 * v * v * u * p1[1] + 3 * v * u * u * p2[1] + u * u * u * p3[1]]); } return a; }
function ellPts(cx, cy, rx, ry, n, a0 = 0, a1 = TAU) { const a = []; for (let i = 0; i <= n; i++) { const t = a0 + (a1 - a0) * i / n; a.push([cx + Math.cos(t) * rx, cy + Math.sin(t) * ry]); } return a; }
const line = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => [a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n]);
// Rings of dots (used for closed loops like a coil seen from the front).
function tubeDots(g, pts, rf, fill, sheen) {
  const n = pts.length - 1;
  g.fillStyle = OUT; pts.forEach((p, i) => { g.beginPath(); g.arc(p[0], p[1], rf(i / n) + 2.4, 0, TAU); g.fill(); });
  g.fillStyle = fill; pts.forEach((p, i) => { g.beginPath(); g.arc(p[0], p[1], rf(i / n), 0, TAU); g.fill(); });
  if (sheen) { g.fillStyle = sheen; pts.forEach((p, i) => { const r = rf(i / n); g.beginPath(); g.arc(p[0] - r * .15, p[1] - r * .35, r * .38, 0, TAU); g.fill(); }); }
}
// A smooth, shaded tube along a path, the way Locin's body is drawn: one soft
// outline round the whole thing, rounded ends, light on the upper side and
// shadow underneath. opts.from: leave the outline off the first part (where it
// joins a body), so there's no seam.
function tube(g, pts, rf, fill, sheen, opts = {}) {
  const P = [pts[0]]; for (let i = 1; i < pts.length; i++) { const q = P[P.length - 1]; if (Math.hypot(pts[i][0] - q[0], pts[i][1] - q[1]) > .5) P.push(pts[i]); }
  const n = P.length;
  if (n < 2) { const r = Math.max(.4, rf(0)); E(g, pts[0][0], pts[0][1], r, r); fs(g, fill, 2); return; }
  const R = P.map((p, i) => Math.max(.4, rf(i / (n - 1))));
  const N = P.map((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)]; const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1; return [-dy / d, dx / d]; });
  const Lp = P.map((p, i) => [p[0] + N[i][0] * R[i], p[1] + N[i][1] * R[i]]), Rp = P.map((p, i) => [p[0] - N[i][0] * R[i], p[1] - N[i][1] * R[i]]);
  const run = (arr, i0, i1) => { const st = i1 >= i0 ? 1 : -1; for (let i = i0 + st; st > 0 ? i <= i1 : i >= i1; i += st) { const a = arr[i - st], b = arr[i]; g.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); } g.lineTo(arr[i1][0], arr[i1][1]); };
  const aE = Math.atan2(N[n - 1][1], N[n - 1][0]), aS = Math.atan2(N[0][1], N[0][0]);
  const path = (from) => {
    const k0 = Math.min(n - 2, Math.floor(from * (n - 1)));
    g.beginPath(); g.moveTo(Lp[k0][0], Lp[k0][1]); run(Lp, k0, n - 1);
    g.arc(P[n - 1][0], P[n - 1][1], R[n - 1], aE, aE - Math.PI, true);
    g.lineTo(Rp[n - 1][0], Rp[n - 1][1]); run(Rp, n - 1, k0);
    if (!from) { g.arc(P[0][0], P[0][1], R[0], aS + Math.PI, aS, true); g.closePath(); }
  };
  path(0); g.fillStyle = fill; g.fill();
  g.save(); path(0); g.clip(); g.lineCap = 'round';
  const L = [-.35, -.94];
  const side = (i) => (N[i][0] * L[0] + N[i][1] * L[1] >= 0 ? 1 : -1);
  g.strokeStyle = shade(fill, -.5); g.globalAlpha = .3;
  for (let i = 1; i < n; i++) { const a = P[i - 1], b = P[i], s1 = side(i); g.lineWidth = R[i] * 1.05; g.beginPath(); g.moveTo(a[0] - s1 * N[i - 1][0] * R[i - 1] * .62, a[1] - s1 * N[i - 1][1] * R[i - 1] * .62); g.lineTo(b[0] - s1 * N[i][0] * R[i] * .62, b[1] - s1 * N[i][1] * R[i] * .62); g.stroke(); }
  g.strokeStyle = '#ffffff'; g.globalAlpha = .24;
  for (let i = 1; i < n; i++) { const a = P[i - 1], b = P[i], s1 = side(i); g.lineWidth = R[i] * .42; g.beginPath(); g.moveTo(a[0] + s1 * N[i - 1][0] * R[i - 1] * .42, a[1] + s1 * N[i - 1][1] * R[i - 1] * .42); g.lineTo(b[0] + s1 * N[i][0] * R[i] * .42, b[1] + s1 * N[i][1] * R[i] * .42); g.stroke(); }
  g.restore();
  path(opts.from || 0); g.strokeStyle = OUT; g.lineWidth = opts.lw || 2.1; g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke();
}
function resamplePoly(pts, step) { const out = [pts[0]]; let carry = 0; for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], d = Math.hypot(b[0] - a[0], b[1] - a[1]); if (d < 1e-6) continue; let pos = step - carry; while (pos <= d) { const u = pos / d; out.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]); pos += step; } carry = d - (pos - step); } out.push(pts[pts.length - 1]); return out; }
// Ease a remembered number (or point) toward a new value, so poses glide instead of snapping.
function sm(st, key, v, tau) {
  const m = st && st.mem; if (!m || !st.dt) return v;
  const k = 1 - Math.exp(-st.dt / tau);
  if (Array.isArray(v)) { const o = m[key]; if (!o) { m[key] = v.slice(); return v; } o[0] += (v[0] - o[0]) * k; o[1] += (v[1] - o[1]) * k; return [o[0], o[1]]; }
  if (m[key] == null) { m[key] = v; return v; } m[key] += (v - m[key]) * k; return m[key];
}
function star(g, x, y, r, col) { g.beginPath(); for (let k = 0; k < 10; k++) { const a = k / 10 * TAU - Math.PI / 2, q = k % 2 ? r * .45 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); g.fillStyle = col; g.fill(); }
function heart(g, x, y, r, col) { g.beginPath(); g.moveTo(x, y + r * .9); g.bezierCurveTo(x - r * 1.4, y - r * .1, x - r * .7, y - r * 1.2, x, y - r * .45); g.bezierCurveTo(x + r * .7, y - r * 1.2, x + r * 1.4, y - r * .1, x, y + r * .9); g.fillStyle = col; g.fill(); }
// a body or head shape with fur texture
function furBlob(g, x, y, rx, ry, fill, tex, sheen = true) {
  if (tex === 'fluffy' || tex === 'shaggy') {
    const n = tex === 'fluffy' ? 30 : 18, br = tex === 'fluffy' ? 5 : 7.5, out = tex === 'fluffy' ? 1.5 : 3;
    const pts = ellPts(x, y, rx + out - br * .4, ry + out - br * .4, n).slice(0, n);
    g.fillStyle = OUT; pts.forEach(p => { g.beginPath(); g.arc(p[0], p[1], br + 2.4, 0, TAU); g.fill(); });
    E(g, x, y, rx, ry); g.fill(); g.fillStyle = fill; E(g, x, y, rx, ry); g.fill();
    pts.forEach(p => { g.beginPath(); g.arc(p[0], p[1], br, 0, TAU); g.fill(); });
  } else { E(g, x, y, rx, ry); fs(g, fill); }
  if (tex === 'fuzzy') { g.strokeStyle = OUT; g.lineWidth = 1.2; for (let i = 0; i < 48; i++) { const a = i / 48 * TAU, l = 3 + (i % 3) * 1.5; g.beginPath(); g.moveTo(x + Math.cos(a) * rx, y + Math.sin(a) * ry); g.lineTo(x + Math.cos(a) * (rx + l), y + Math.sin(a) * (ry + l)); g.stroke(); } }
  if (sheen) { g.save(); E(g, x, y, rx, ry); g.clip(); g.strokeStyle = tex === 'shell' ? 'rgba(255,255,255,.45)' : 'rgba(255,255,255,.18)'; g.lineWidth = tex === 'shell' ? 3 : 5; g.beginPath(); g.ellipse(x - rx * .1, y - ry * .05, rx * .78, ry * .78, 0, Math.PI * 1.1, Math.PI * 1.45); g.stroke(); g.restore(); }
}
// tiny hightop sneaker, front view
function hightop(g, x, y, s, col) {
  g.save(); g.translate(x, y); g.scale(s, s);
  g.beginPath(); g.moveTo(-7.5, -3); g.lineTo(-6.5, -16); g.quadraticCurveTo(0, -19, 6.5, -16); g.lineTo(7.5, -3); g.closePath(); fs(g, col, 1.4);
  g.fillStyle = 'rgba(255,255,255,.9)'; g.fillRect(-6.8, -17.2, 13.6, 2.6);
  g.beginPath(); g.roundRect(-9, -4, 18, 5.5, 2.5); fs(g, '#f6f3ea', 1.4);
  E(g, 0, -4.5, 6.4, 3.2); g.fillStyle = '#f6f3ea'; g.fill(); g.strokeStyle = OUT; g.lineWidth = 1; g.stroke();
  g.strokeStyle = '#ffffff'; g.lineWidth = 1.1; for (const yy of [-8, -10.5, -13]) { g.beginPath(); g.moveTo(-2.6, yy); g.lineTo(2.6, yy); g.stroke(); }
  g.fillStyle = '#ffffff'; g.beginPath(); g.arc(-5, -10, 1.4, 0, TAU); g.fill();
  g.restore();
}
// jointed bug leg: base → knee → foot
function bugLeg(g, c, b, k, f, w1, w2, t, ph) {
  const legCol = mixC(c.c1, c.c3, .25);
  const bob = Math.max(0, Math.sin(t * 3 + ph)) * 3;
  const ff = [f[0], f[1] - bob], kk = [k[0], k[1] - bob * .6];
  const d1 = Math.hypot(kk[0] - b[0], kk[1] - b[1]), d2 = Math.hypot(ff[0] - kk[0], ff[1] - kk[1]);
  tube(g, line(b, kk, Math.max(4, Math.ceil(d1 / (w1 * .55)))), u => w1 * (1 - u * .2), legCol);
  tube(g, line(kk, ff, Math.max(4, Math.ceil(d2 / (w2 * .3)))), u => w2 * (1 - u * .5), legCol);
  if (c.pat === 'bands') { g.fillStyle = c.c2; for (const u of [.35, .7]) { const p = [kk[0] + (ff[0] - kk[0]) * u, kk[1] + (ff[1] - kk[1]) * u]; E(g, p[0], p[1], w2 * .9, w2 * .5, Math.atan2(ff[1] - kk[1], ff[0] - kk[0]) + Math.PI / 2); g.fill(); } }
  if (c.tex === 'fuzzy') { g.strokeStyle = OUT; g.lineWidth = 1; for (const [a, z, w] of [[b, kk, w1], [kk, ff, w2]]) { const ang = Math.atan2(z[1] - a[1], z[0] - a[0]); for (let i = 1; i < 6; i++) { const u = i / 6, x = a[0] + (z[0] - a[0]) * u, y = a[1] + (z[1] - a[1]) * u; g.beginPath(); g.moveTo(x + Math.cos(ang - 1.2) * w, y + Math.sin(ang - 1.2) * w); g.lineTo(x + Math.cos(ang - 1.0) * (w + 3.5), y + Math.sin(ang - 1.0) * (w + 3.5)); g.stroke(); } } }
  E(g, kk[0], kk[1], w1 * .75, w1 * .75); fs(g, legCol, 1.6);
  if (c.shoes) hightop(g, ff[0], ff[1] + 4, .8, c.shoeCol);
}
// pincer claw on an arm
function claw(g, c, base, tip, s, t, side) {
  const open = .25 + Math.max(0, Math.sin(t * 2.4 + side)) * .35;
  tube(g, bez(base, [base[0] + side * 10, base[1] - 10], [tip[0] - side * 4, tip[1] + 18], tip, 16), u => 7 * s * (1 - u * .2), c.c1);
  g.save(); g.translate(tip[0], tip[1]); g.rotate(-side * .25); g.scale(s, s);
  g.beginPath(); g.moveTo(-10, 6); g.bezierCurveTo(-14, -12, -4, -26, 4, -30); g.quadraticCurveTo(2, -16, 4, -8); g.quadraticCurveTo(10, -4, 12, 4); g.quadraticCurveTo(2, 14, -10, 6); fs(g, c.c1);
  g.save(); g.translate(6, -4); g.rotate(open * side * -1 + .1); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(10, -4, 14, -18, 10, -26); g.quadraticCurveTo(4, -14, -2, -6); g.closePath(); fs(g, shade(c.c1, -.08), 2); g.restore();
  g.fillStyle = 'rgba(255,255,255,.35)'; E(g, -6, -8, 2.5, 6, -.3); g.fill();
  g.fillStyle = c.c3; E(g, 3, -27, 2.5, 3); g.fill();
  g.restore();
}

// ------------------------------------------------------------------ tails
function drawTail(g, c, P, t, phase = 0) {
  const sway = Math.sin(t * 2.2 + phase) * 6, [p0, p1, p2, p3] = P;
  const end = [p3[0] + sway, p3[1] - Math.abs(sway) * .3];
  let pts = bez(p0, p1, [p2[0] + sway * .5, p2[1]], end, 40);
  if (c.quirks.includes('Kinked tail')) pts = pts.map((p, i) => { const u = i / 40; return u > .45 && u < .75 ? [p[0] + Math.sin((u - .45) / .3 * Math.PI) * 9, p[1] - Math.sin((u - .45) / .3 * Math.PI) * 5] : p; });
  const sh = 'rgba(255,255,255,.18)', tipCol = c.pat === 'tips' ? c.c2 : null;
  switch (c.tail) {
    case 'point': tube(g, pts, u => 11 * (1 - u * .85), c.c1, sh); break;
    case 'curl': { const cp = bez(p0, p1, [p2[0] + sway, p2[1] - 10], [end[0] - 14, end[1] - 6], 40); tube(g, cp, u => 9 - u * 2, c.c1, sh); if (tipCol) { g.fillStyle = tipCol; cp.slice(32).forEach(p => { g.beginPath(); g.arc(p[0], p[1], 7, 0, TAU); g.fill(); }); } break; }
    case 'thin': tube(g, pts, u => 6.5 - u * 1.5, c.c1, sh); if (c.pat === 'tabby' || c.pat === 'stripes') { g.fillStyle = c.c3; pts.forEach((p, i) => { if (i % 8 === 4) { g.beginPath(); g.arc(p[0], p[1], 5, 0, TAU); g.fill(); } }); } break;
    case 'bushy': {
      const rf = u => 6 + Math.sin(Math.min(1, u * 1.05) * Math.PI) * 15 + u * 4;
      tube(g, pts, rf, c.c1);
      g.beginPath(); pts.forEach((p, i) => { const u = i / 40; if (u > .72) { g.moveTo(p[0] + rf(u), p[1]); g.arc(p[0], p[1], rf(u), 0, TAU); } }); g.fillStyle = tipCol || c.c2; g.fill();
      g.strokeStyle = shade(c.c1, -.25); g.lineWidth = 1; for (let i = 6; i < 36; i += 6) { const p = pts[i]; g.beginPath(); g.moveTo(p[0] - 4, p[1] + 3); g.lineTo(p[0] + 3, p[1] - 2); g.stroke(); }
      break; }
    case 'puff': for (let k = 0; k < 12; k++) { const a = k / 12 * TAU; E(g, p0[0] + Math.cos(a) * 9, p0[1] + Math.sin(a) * 9, 7, 7); fs(g, c.c2, 1.6); } E(g, p0[0], p0[1], 11, 11); g.fillStyle = c.c2; g.fill(); break;
    case 'stub': E(g, p0[0] + 4, p0[1], 11, 9); fs(g, c.c1); break;
    case 'feathers': for (const a of [-.5, 0, .5]) { g.save(); g.translate(p0[0], p0[1]); g.rotate(a + .9); E(g, 0, -20 * Math.min(1.8, c.g.tail), 7, 20 * Math.min(1.8, c.g.tail)); fs(g, shade(c.c1, -.15), 2); g.restore(); } break;
    case 'tailfeathers': for (const [a, l] of [[-.35, 1], [0, 1.2], [.35, 1]]) { g.save(); g.translate(p0[0], p0[1]); g.rotate(a + 1.0 + Math.sin(t * 2 + phase) * .05); const L = 30 * l * Math.min(2, c.g.tail);
      g.beginPath(); g.moveTo(-4, 0); g.quadraticCurveTo(-9, -L * .6, 0, -L); g.quadraticCurveTo(9, -L * .6, 4, 0); g.closePath(); fs(g, a === 0 ? shade(c.c1, -.2) : c.c1, 2);
      g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = 1; g.beginPath(); g.moveTo(0, -2); g.lineTo(0, -L + 4); g.stroke(); g.restore(); } break;
    case 'fin': {
      tube(g, pts, u => 12 * (1 - u * .7), c.c1, sh);
      g.beginPath(); pts.forEach((p, i) => { const u = i / 40; g.lineTo(p[0], p[1] - 10 * (1 - u * .7) - 9 * Math.sin(u * Math.PI)); }); for (let i = 40; i >= 0; i--) g.lineTo(pts[i][0], pts[i][1] - 4);
      g.closePath(); g.fillStyle = 'rgba(255,255,255,.45)'; g.fill(); g.strokeStyle = OUT; g.lineWidth = 1.4; g.stroke(); break; }
  }
}

// ------------------------------------------------------------------ layout of each body
function layout(c) {
  const L = c.g.legs, N = c.g.neck, hry = 46 * c.hh, hrx = 52 * c.hw, o = { L, N };
  switch (c.plan) {
    case 'serpent': o.hy = 112 - (N - 1) * 70; o.side = Math.max(80 * c.fat + 16, hrx + 30); break;
    case 'sit': o.ry = 64 + (L - 1) * 12; o.ty = Math.min(196 - (L - 1) * 46, 264 - o.ry); o.hy = o.ty - o.ry - 20 + (hry - 46) * .5 - (N - 1) * 62; o.side = Math.max(hrx + 30, 76 * c.fat + 20 + c.extraLegs * 12); break;
    case 'stand': o.legTop = 260 - 38 * L; o.ry = 54; o.ty = Math.min(o.legTop - 22, 262 - o.ry); o.hy = o.ty - o.ry - 28 + (hry - 46) * .5 - (N - 1) * 62; o.side = Math.max(hrx + 30, 60 * c.fat + 30); break;
    case 'spider': o.hy = 156 - (L - 1) * 46 - (N - 1) * 24; o.reach = 1 + (L - 1) * .5; o.side = hrx + 82 * o.reach; break;
    case 'segment': o.hy = 122 - (N - 1) * 60; o.side = 128; break;
    case 'crab': o.hy = 214 - (L - 1) * 34; o.side = hrx + 60 * (1 + (L - 1) * .5); break;
  }
  return o;
}
function neckTube(g, c, x0, y0, y1, w) { if (y0 - y1 < 4) return; const pts = bez([x0, y0], [x0 - 6, (y0 * 2 + y1) / 3], [x0 + 8, (y0 + y1 * 2) / 3], [150, y1], 30); tube(g, pts, () => w, c.c1, 'rgba(255,255,255,.14)'); g.fillStyle = c.c2; pts.forEach((p, i) => { if (i > 3) { g.beginPath(); g.arc(p[0], p[1] + 3, w * .45, 0, TAU); g.fill(); } }); }
function scaleTail(P, k) { const o = P[0]; return P.map(p => [o[0] + (p[0] - o[0]) * k, o[1] + (p[1] - o[1]) * Math.min(k, 1.6)]); }
function tails(g, c, P, t) { drawTail(g, c, P, t); if (c.rare === 'Two tails' && c.tail !== 'none') { const Q = P.map(([x, y], i) => [x - i * 4, y - i * 7]); drawTail(g, c, Q, t, 1.4); } }
function littleWings(g, c, x, y, t) { for (const s of [-1, 1]) { g.save(); g.translate(x + s * 26, y); g.rotate(s * (-.5 + Math.sin(t * 6) * .12)); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(s * 30, -26, s * 40, -8); g.quadraticCurveTo(s * 30, -4, s * 30, 2); g.quadraticCurveTo(s * 20, 2, s * 18, 8); g.quadraticCurveTo(s * 8, 6, 0, 0); fs(g, '#f4f1ff', 2); g.restore(); } }
function paw(g, c, x, y, s, side) {
  if (c.shoes) { hightop(g, x, y + 3, 1.45, c.shoeCol); return; }
  const sock = c.pat === 'socks' || (c.quirks.includes('One sock') && side < 0);
  if (c.legStyle === 'bird') { g.strokeStyle = '#e8932e'; g.lineWidth = 3.4; g.lineCap = 'round'; for (const a of [-.6, 0, .6]) { g.beginPath(); g.moveTo(x, y - 2); g.lineTo(x + Math.sin(a) * 11, y + 4); g.stroke(); } return; }
  if (c.legStyle === 'jointed') { E(g, x, y + 1, 7, 4); fs(g, c.c3, 1.6); return; }
  E(g, x + side * 1, y, 14 * s, 8 * s); fs(g, sock ? c.c2 : c.c1); g.strokeStyle = OUT; g.lineWidth = 1.2; for (const d of [-4, 4]) { g.beginPath(); g.moveTo(x + d * s, y - 4 * s); g.lineTo(x + d * s, y + 2 * s); g.stroke(); }
}
function leg(g, c, x, y0, y1, w, side) {
  if (c.legStyle === 'bird') { tube(g, line([x, y0], [x, y1], 10), () => 2.6, '#e8932e'); paw(g, c, x, y1, 1, side); return; }
  if (c.legStyle === 'jointed') { bugLeg(g, { ...c, shoes: false }, [x, y0], [x + side * 10, (y0 + y1) / 2], [x + side * 4, y1], 5, 4, 0, side); paw(g, c, x + side * 4, y1, 1, side); return; }
  g.beginPath(); g.roundRect(x - w / 2, y0, w, y1 - y0, w / 2); fs(g, c.c1); paw(g, c, x, y1, 1, side);
}
function drawHoodieTorso(g, c, x, y, rx, ry) {
  g.save(); E(g, x, y, rx, ry); g.clip();
  g.fillStyle = c.hoodie; g.fillRect(x - rx - 4, y - ry - 4, rx * 2 + 8, ry * 1.62);
  g.fillStyle = 'rgba(255,255,255,.1)'; g.fillRect(x - rx, y - ry, rx * .6, ry * 1.6);
  g.fillStyle = shade(c.hoodie, -.2); g.fillRect(x - rx - 4, y + ry * .55, rx * 2 + 8, 6);
  g.beginPath(); g.moveTo(x - 18, y + 12); g.lineTo(x + 18, y + 12); g.lineTo(x + 24, y + 30); g.lineTo(x - 24, y + 30); g.closePath(); g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = 1.4; g.stroke();
  g.restore(); E(g, x, y, rx, ry); g.strokeStyle = OUT; g.lineWidth = 2.4; g.stroke();
  for (const s of [-6, 6]) { g.strokeStyle = '#efeae2'; g.lineWidth = 1.8; g.beginPath(); g.moveTo(x + s, y - ry + 8); g.quadraticCurveTo(x + s * 1.3, y - ry + 20, x + s, y - ry + 30); g.stroke(); g.fillStyle = '#c8cdd8'; g.fillRect(x + s - 1.2, y - ry + 29, 2.4, 4); }
}
function torsoMarks(g, c, x, y, rx, ry) {
  g.save(); E(g, x, y, rx, ry); g.clip();
  if (c.pat === 'tabby' || c.pat === 'stripes') { g.strokeStyle = c.c3; g.lineWidth = 4; for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(x + s * rx, y - 16 + k * 16); g.quadraticCurveTo(x + s * rx * .74, y - 10 + k * 16, x + s * rx * .62, y - 2 + k * 16); g.stroke(); } }
  if (c.pat === 'patch') { E(g, x + c.patSide * rx * .7, y + 4, 22, 26); g.fillStyle = c.c3; g.fill(); }
  if (c.pat === 'spots' || c.pat === 'chevrons') { g.fillStyle = c.c3; g.globalAlpha = .55; c.spots.forEach(([a, b, k]) => { E(g, x + a * rx * .8, y + b * ry * .8, 4 * k, 4 * k); g.fill(); }); g.globalAlpha = 1; }
  if (c.pat === 'belly') { const gr = g.createLinearGradient(0, y, 0, y + ry); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(1, c.c2); g.fillStyle = gr; g.fillRect(x - rx, y, rx * 2, ry); }
  if (c.pat === 'wingbars' || c.pat === 'feathers') { g.strokeStyle = shade(c.c2, -.25); g.lineWidth = 1.2; for (let yy = y - 14; yy < y + 38; yy += 9) for (let xx = -20; xx <= 20; xx += 10) { g.beginPath(); g.arc(x + xx + ((yy / 9 | 0) % 2) * 5, yy, 4.5, .2, Math.PI - .2); g.stroke(); } }
  if (c.glow) glowDots(g, c, x, y, rx, ry);
  g.restore();
}
function glowDots(g, c, x, y, rx, ry) { g.save(); g.fillStyle = '#9ff7e8'; g.shadowColor = '#7ff3e0'; g.shadowBlur = 8; c.spots.slice(0, 6).forEach(([a, b]) => { g.beginPath(); g.arc(x + a * rx * .7, y + b * ry * .7, 2.2, 0, TAU); g.fill(); }); g.restore(); }

// ------------------------------------------------------------------ bodies
function drawBody(g, c, t) {
  const fat = c.fat, sh = 'rgba(255,255,255,.16)', b = Math.sin(t * 2.2), lay = c.lay, TK = c.g.tail;
  switch (c.plan) {
  case 'serpent': {
    tails(g, c, scaleTail([[200, 258], [236, 266], [262, 252], [258, 222]], TK), t);
    const ring = (cy, rx, ry, w) => { const pts = ellPts(150, cy, rx * fat, ry, 90); const tube = tubeDots;
      if (c.centLegs) pts.forEach((p, i) => { if (i % 6 === 0 && Math.sin(i / 90 * TAU) > -.2) { const s = p[0] < 150 ? -1 : 1; bugLeg(g, c, p, [p[0] + s * 12, p[1] - 4], [p[0] + s * 16, Math.min(266, p[1] + w + 6)], 3, 2.6, t, i); } });
      tube(g, pts, () => w, c.c1, sh);
      g.save(); if (c.pat === 'scales' || c.pat === 'saddles' || c.pat === 'bands') { g.globalAlpha = c.pat === 'scales' ? .35 : .55; g.strokeStyle = c.c3; g.fillStyle = c.c3; g.lineWidth = 1.2;
        pts.forEach((p, i) => { if (Math.sin(i / 90 * TAU) < 0) return; if (c.pat === 'scales' && i % 3 === 0) { g.beginPath(); g.arc(p[0], p[1] + 2, 4, Math.PI * .15, Math.PI * .85); g.stroke(); } if (c.pat !== 'scales' && i % 11 === 0) { E(g, p[0], p[1] - 2, 8, w * .55); g.fill(); } }); }
        g.globalAlpha = .9; g.strokeStyle = c.c2; g.lineWidth = w * .5; g.beginPath(); g.ellipse(150, cy + w * .45, rx * fat - 2, ry, 0, Math.PI * .12, Math.PI * .88); g.stroke(); g.restore();
        if (c.glow) glowDots(g, c, 150, cy, rx * fat, ry); };
    ring(246, 76, 20, 15); ring(224, 56, 15, 14);
    const top = c.hy + 34;
    const neck = bez([150, 222], [116, 196 - (lay.N - 1) * 20], [178, top + 34 + (lay.N - 1) * 30], [150, top], 50 + Math.round((lay.N - 1) * 30));
    if (c.rare === 'Little wings') littleWings(g, c, 150, top + 40, t);
    tube(g, neck, u => 15 - u * 2, c.c1, sh);
    g.fillStyle = c.c2; neck.forEach((p, i) => { if (i > 4) { g.beginPath(); g.arc(p[0], p[1] + 2, 7, 0, TAU); g.fill(); } });
    g.strokeStyle = shade(c.c2, -.18); g.lineWidth = 1; neck.forEach((p, i) => { if (i > 6 && i % 5 === 0) { g.beginPath(); g.moveTo(p[0] - 6, p[1] + 2); g.lineTo(p[0] + 6, p[1] + 2); g.stroke(); } });
    if (c.claws) for (const s of [-1, 1]) { const p = neck[Math.floor(neck.length * .55)]; claw(g, c, [p[0] + s * 10, p[1]], [p[0] + s * 34, p[1] - 26], .75, t, s); }
    if (c.hoodie) { const hp = neck.slice(neck.length - 23); tube(g, hp, () => 21, c.hoodie); for (const sx of [-5, 5]) { g.strokeStyle = '#efeae2'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(150 + sx, top + 14); g.lineTo(150 + sx * 1.2, top + 30); g.stroke(); } }
    return; }
  case 'sit': {
    tails(g, c, scaleTail([[188, 246], [238, 270], [262, 248], [256, 206]], TK), t);
    const ty = lay.ty - b * .8, QR = lay.ry;
    for (let e = c.extraLegs; e >= 1; e--) for (const s of [-1, 1]) leg(g, c, 150 + s * (30 + e * 16), ty + 20, 262 - e * 3, 16, s);
    for (const s of [-1, 1]) { furBlob(g, 150 + s * 40 * fat, 240, 32 * fat, 26, c.c1, c.tex, false); paw(g, c, 150 + s * 54 * fat, 262, 1.1, s); }
    if (c.rare === 'Little wings') littleWings(g, c, 150, ty - QR * .5, t);
    neckTube(g, c, 150, ty - QR + 14, c.hy + 30, 17 * Math.min(1.2, fat));
    furBlob(g, 150, ty, 46 * fat, QR + b, c.c1, c.tex);
    E(g, 150, ty + 6, 25 * fat, QR * .69); g.fillStyle = c.c2; g.fill();
    torsoMarks(g, c, 150, ty, 46 * fat, QR);
    if (c.hoodie) drawHoodieTorso(g, c, 150, ty, 46 * fat, QR);
    const lw = 20 / Math.pow(lay.L, .35);
    for (const s of [-1, 1]) { if (c.claws) { claw(g, c, [150 + s * 24 * fat, ty - 6], [150 + s * 58 * fat, ty - 40], .85, t, s); leg(g, c, 150 + s * 17, ty + 8, 262, lw, s); } else leg(g, c, 150 + s * 17, ty + 8, 262, lw, s); }
    return; }
  case 'stand': {
    const ty = lay.ty - b * .8, bt = lay.ty + 38;
    if (c.tail !== 'none') tails(g, c, scaleTail([[180, bt], [214, bt + 8], [232, bt - 2], [234, bt - 32]], TK), t);
    for (let e = c.extraLegs; e >= 1; e--) for (const s of [-1, 1]) leg(g, c, 150 + s * (34 + e * 12), lay.legTop, 262 - e * 2, 16, s);
    for (const s of [-1, 1]) leg(g, c, 150 + s * 20, lay.legTop - 4, 262, 22 / Math.pow(lay.L, .35), s);
    neckTube(g, c, 150, ty - 40, c.hy + 30, 16);
    if (c.wings || c.rare === 'Little wings') for (const s of [-1, 1]) { g.save(); g.translate(150 + s * 42 * fat, ty - 22); g.rotate(s * (.32 + Math.sin(t * 3) * .06)); const big = c.wings ? 1 : .7; g.scale(big, big); g.beginPath(); g.moveTo(-s * 6, 0); g.quadraticCurveTo(s * 34, 14, s * 22, 66); g.lineTo(s * 14, 56); g.lineTo(s * 8, 68); g.lineTo(s * 2, 58); g.lineTo(-s * 6, 64); g.quadraticCurveTo(-s * 14, 26, -s * 6, 0); fs(g, c.wings ? shade(c.c1, -.12) : '#f4f1ff');
      g.strokeStyle = shade(c.c1, -.4); g.lineWidth = 1.2; for (let k = 1; k < 4; k++) { g.beginPath(); g.moveTo(s * 2, 13 * k); g.quadraticCurveTo(s * 16, 13 * k + 4, s * 20, 13 * k + 12); g.stroke(); } if (c.pat === 'wingbars') { g.strokeStyle = '#ffffff'; g.lineWidth = 3; g.beginPath(); g.moveTo(s * 4, 30); g.lineTo(s * 22, 36); g.stroke(); } g.restore(); }
    furBlob(g, 150, ty, 48 * fat, 54 + b, c.c1, c.tex);
    E(g, 150, ty + 8, 29 * fat, 38); g.fillStyle = c.c2; g.fill();
    torsoMarks(g, c, 150, ty, 48 * fat, 54);
    if (c.hoodie) drawHoodieTorso(g, c, 150, ty, 48 * fat, 54);
    if (c.claws) for (const s of [-1, 1]) claw(g, c, [150 + s * 40 * fat, ty - 6], [150 + s * 66 * fat, ty - 44], .9, t, s);
    else if (!c.wings) for (const s of [-1, 1]) { g.save(); g.translate(150 + s * 42 * fat, ty - 8); g.rotate(-s * (.35 + Math.sin(t * 2.2) * .04)); g.beginPath(); g.roundRect(-9, 0, 18, 40, 9); fs(g, c.hoodie || c.c1); E(g, 0, 40, 9, 8); fs(g, c.c1); g.restore(); }
    return; }
  case 'spider': {
    const hy = c.hy, hrx = 52 * c.hw, hry = 46 * c.hh, R = lay.reach;
    // abdomen peeking out behind the head
    const ay = hy - 30, arx = 66 * fat, ary = 54 * fat;
    furBlob(g, 150, ay, arx, ary, c.c1, c.tex);
    g.save(); E(g, 150, ay, arx, ary); g.clip();
    if (c.pat === 'chevrons') { g.strokeStyle = c.c2; g.lineWidth = 5; for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(150 - 30 + k * 6, ay - 34 + k * 16); g.lineTo(150, ay - 22 + k * 16); g.lineTo(150 + 30 - k * 6, ay - 34 + k * 16); g.stroke(); } }
    if (c.pat === 'spots') { g.fillStyle = c.c2; c.spots.slice(0, 5).forEach(([a, bb, k]) => { E(g, 150 + a * arx * .6, ay - 20 + bb * 16, 5 * k, 5 * k); g.fill(); }); }
    if (c.pat === 'bands') { g.strokeStyle = c.c2; g.lineWidth = 4; for (let k = 0; k < 3; k++) { g.beginPath(); g.ellipse(150, ay - 30 + k * 18, arx * .8, 10, 0, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); } }
    if (c.glow) glowDots(g, c, 150, ay, arx, ary);
    g.restore();
    if (c.rare === 'Little wings') littleWings(g, c, 150, ay - 10, t);
    for (let i = 3; i >= 0; i--) for (const s of [-1, 1]) {
      const bx = 150 + s * hrx * .45, by = hy + hry * .3 + i * 3;
      const kx = 150 + s * (hrx + (12 + i * 13) * R), ky = hy - 36 * R + i * 15;
      const fx = 150 + s * (hrx + (26 + i * 17) * R), fy = 264 - (3 - i) * 2;
      bugLeg(g, c, [bx, by], [kx, ky], [fx, fy], 8, 6, t, i * 1.3 + (s > 0 ? 0 : 2));
    }
    // palps (or claws) under the face
    if (c.claws) for (const s of [-1, 1]) claw(g, c, [150 + s * 14, hy + hry * .6], [150 + s * 40, hy + hry * .3], .7, t, s);
    else for (const s of [-1, 1]) { E(g, 150 + s * 13, hy + hry * .95, 8, 12); fs(g, mixC(c.c1, c.c3, .2)); }
    return; }
  case 'segment': {
    const hy = c.hy, n = Math.round(13 * Math.min(2.2, TK) + 5);
    const ground = bez([258, 246], [210, 254], [128, 254], [104, 238], 60), up = bez([104, 238], [112, 206], [170, 208], [150, hy + 34], 40);
    const path = ground.concat(up.slice(1)), L = path.length - 1, segs = [];
    for (let i = 0; i < n; i++) { const u = i / (n - 1); const idx = Math.round((.02 + u * .96) * L); segs.push({ p: path[idx], q: path[Math.min(L, idx + 2)], u, ground: idx < 60 }); }
    // legs first, all tucked behind the body plates
    segs.forEach((sg, i) => { const rr = 13 * (1 - sg.u * .15) * Math.min(1.2, fat), p = sg.p;
      for (const sd of [-1, 1]) {
        if (sg.ground) bugLeg(g, c, [p[0] + sd * 4, p[1]], [p[0] + sd * 8, p[1] + rr * .6], [p[0] + sd * 10, 266], 3.6, 3, t, i * .8 + sd);
        else bugLeg(g, c, [p[0] + sd * rr * .5, p[1]], [p[0] + sd * (rr + 10), p[1] - 6], [p[0] + sd * (rr + 18), p[1] + 6], 3.4, 2.8, t, i * .8 + sd);
      } });
    // tail prongs
    { const sg = segs[0]; for (const sd of [-1, 1]) { g.strokeStyle = OUT; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(sg.p[0], sg.p[1]); g.quadraticCurveTo(sg.p[0] + 16, sg.p[1] + sd * 4 - 8, sg.p[0] + 24 + Math.sin(t * 3) * 2, sg.p[1] + sd * 9 - 16); g.stroke(); g.strokeStyle = c.c3; g.lineWidth = 2.8; g.stroke(); } }
    segs.forEach((sg, i) => { const ang = Math.atan2(sg.q[1] - sg.p[1], sg.q[0] - sg.p[0]); const rr = 14 * (1 - sg.u * .15) * Math.min(1.2, fat);
      const rot = sg.ground ? ang : 0, ax = sg.ground ? rr * .95 : rr * 1.08, ay = sg.ground ? rr * .9 : rr * .78;
      E(g, sg.p[0], sg.p[1], ax, ay, rot); fs(g, c.c1, 2.2);
      E(g, sg.p[0], sg.p[1] + 2, ax * .68, ay * .5, rot); g.fillStyle = c.pat === 'bands' && i % 2 ? c.c2 : shade(c.c1, .12); g.fill();
      g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = 2; g.beginPath(); g.ellipse(sg.p[0], sg.p[1], ax * .78, ay * .7, rot, Math.PI * 1.15, Math.PI * 1.5); g.stroke();
      if (c.glow && i % 3 === 0) glowDots(g, c, sg.p[0], sg.p[1], rr, rr); });
    if (c.claws) for (const sd of [-1, 1]) claw(g, c, [150 + sd * 12, hy + 46], [150 + sd * 40, hy + 22], .7, t, sd);
    if (c.rare === 'Little wings') littleWings(g, c, 150, hy + 60, t);
    return; }
  case 'crab': {
    const hy = c.hy, hrx = 52 * c.hw, hry = 46 * c.hh, R = 1 + (lay.L - 1) * .5;
    for (let i = 3; i >= 0; i--) for (const s of [-1, 1]) {
      const bx = 150 + s * hrx * .7, by = hy + 8 + i * 2;
      bugLeg(g, c, [bx, by], [150 + s * (hrx + (14 + i * 9) * R), hy - 18 * R + i * 7], [150 + s * (hrx + (26 + i * 14) * R), 264], 6.5, 5, t, i + (s > 0 ? 0 : 1.5));
    }
    E(g, 150, hy + hry * .5, hrx * .8, hry * .55); fs(g, c.c2);
    if (c.rare === 'Little wings') littleWings(g, c, 150, hy - 10, t);
    return; }
  }
}
function drawFrontLimbs(g, c, t) {
  if (c.plan === 'crab' && c.claws) { const hrx = 52 * c.hw; for (const s of [-1, 1]) claw(g, c, [150 + s * hrx * .7, c.hy + 4], [150 + s * (hrx + 14), c.hy - 46], 1.15, t, s); }
}

// ------------------------------------------------------------------ heads
function drawEars(g, c, hx, hy, rx, ry, t, front) {
  if (c.plan === 'crab' && c.ear === 'none') return;
  const e = c.earSize, sw = Math.sin(t * 1.7) * .04;
  for (const s of [-1, 1]) {
    const earCol = c.pat === 'tips' ? c.c1 : c.c1;
    const droop = c.quirks.includes('Floppy ear') && s > 0;
    g.save(); g.translate(hx, hy);
    if (droop && !['floppy', 'side', 'gills', 'none'].includes(c.ear)) { g.translate(s * rx * .6, -ry * .7); g.rotate(1.0); g.translate(-s * rx * .6, ry * .7); }
    switch (c.ear) {
      case 'pointy': case 'fox': if (front) break; {
        const tall = c.ear === 'fox' ? 1.3 : 1;
        g.rotate(s * sw);
        const tip = [s * rx * .74, -ry * (1.12 + .32 * e * tall) - 6], b1 = [s * rx * .18, -ry * .86], b2 = [s * rx * .96, -ry * .3];
        g.beginPath(); g.moveTo(b1[0], b1[1]); g.quadraticCurveTo(tip[0] - s * 6, tip[1] + 10, tip[0], tip[1]); g.quadraticCurveTo(b2[0] + s * 4, (tip[1] + b2[1]) / 2, b2[0], b2[1]); g.closePath(); fs(g, earCol);
        if (c.ear === 'fox' || c.pat === 'tips') { g.save(); g.clip(); g.fillStyle = c.ear === 'fox' ? '#2b2226' : c.c3; g.fillRect(tip[0] - 30, tip[1] - 4, 60, (b1[1] - tip[1]) * .38 + 4); g.restore(); g.stroke(); }
        const cx = (b1[0] + b2[0] + tip[0]) / 3, cy = (b1[1] + b2[1] + tip[1]) / 3, k = .52;
        g.beginPath(); g.moveTo(cx + (b1[0] - cx) * k, cy + (b1[1] - cy) * k + 4); g.lineTo(cx + (tip[0] - cx) * k, cy + (tip[1] - cy) * k); g.lineTo(cx + (b2[0] - cx) * k, cy + (b2[1] - cy) * k + 4); g.closePath();
        g.fillStyle = c.ear === 'fox' ? c.c2 : c.inner; g.fill(); break; }
      case 'tall': if (front) break; {
        g.translate(s * rx * .36, -ry * .78); g.rotate(s * (.16 + sw) + (c.flop && s > 0 ? 1.25 : 0));
        const L = 30 + 26 * e; E(g, 0, -L * .55, 13, L * .62); fs(g, earCol); E(g, 0, -L * .5, 6.5, L * .48); g.fillStyle = c.inner; g.fill(); break; }
      case 'round': if (front) break; E(g, s * rx * .7, -ry * .72, 17 * e + 2, 17 * e + 2); fs(g, earCol); E(g, s * rx * .7, -ry * .7, 9 * e, 9 * e); g.fillStyle = shade(c.c1, -.2); g.fill(); break;
      case 'tufts': if (front) break; g.rotate(s * sw); g.beginPath(); g.moveTo(s * rx * .3, -ry * .8); g.quadraticCurveTo(s * rx * .7, -ry * 1.05, s * rx * (.95 + .2 * e), -ry * (1.2 + .3 * e)); g.quadraticCurveTo(s * rx * .9, -ry * .6, s * rx * .75, -ry * .42); g.closePath(); fs(g, shade(c.c1, -.15));
        g.strokeStyle = shade(c.c1, -.42); g.lineWidth = 1.2; for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(s * rx * (.5 + k * .1), -ry * (.72 - k * .02)); g.lineTo(s * rx * (.78 + k * .07), -ry * (1.0 + k * .07)); g.stroke(); } break;
      case 'crest': if (front || s < 0) break; for (const [a, l] of [[-.35, .8], [0, 1], [.35, .75]]) { g.save(); g.translate(0, -ry * .9); g.rotate(a + .15 + sw * 2); const L = 26 * e * l + 8; g.beginPath(); g.moveTo(-4, 4); g.quadraticCurveTo(-8, -L * .6, 0, -L); g.quadraticCurveTo(8, -L * .6, 4, 4); g.closePath(); fs(g, a === 0 ? shade(c.c1, -.12) : c.c1, 2); g.restore(); } break;
      case 'gills': if (front) break; { const gc = mixC(c.inner, '#e0507a', .5);
        for (let k = 0; k < 3; k++) { const a = -.9 + k * .55 + Math.sin(t * 2 + k) * .06; const bx = s * rx * .82, by = -ry * .32 + k * 12; const L = 22 + 10 * e;
          const ex = bx + s * Math.cos(a) * L, ey = by + Math.sin(a) * L;
          g.strokeStyle = OUT; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(bx, by); g.lineTo(ex, ey); g.stroke();
          g.strokeStyle = gc; g.lineWidth = 4.4; g.stroke();
          for (let j = 1; j < 5; j++) { const u = j / 5, px = bx + (ex - bx) * u, py = by + (ey - by) * u; E(g, px + s * 1, py - 4, 3, 5, s * a); fs(g, gc, 1.2); } } break; }
      case 'floppy': if (!front) break; {
        g.translate(s * rx * .62, -ry * .62); g.rotate(-s * (.05 + Math.sin(t * 1.8) * .05) + (droop ? s * .5 : 0));
        const L = 40 + 28 * e; g.beginPath(); g.moveTo(-s * 6, 0); g.bezierCurveTo(s * 22, -6, s * 26, L * .6, s * 16, L); g.quadraticCurveTo(s * 4, L + 8, -s * 4, L - 6); g.bezierCurveTo(-s * 2, L * .5, -s * 12, L * .2, -s * 6, 0); g.closePath();
        fs(g, c.rare === 'Odd eyes' && false ? c.c2 : (c.pat === 'patch' && s === c.patSide ? c.c3 : mixC(c.c1, c.c3, .45)));
        if (c.pat === 'tips') { g.save(); g.clip(); g.fillStyle = c.c2; g.fillRect(-40, L * .72, 80, 60); g.restore(); g.stroke(); }
        g.strokeStyle = 'rgba(255,255,255,.2)'; g.lineWidth = 2; g.beginPath(); g.moveTo(s * 6, 8); g.quadraticCurveTo(s * 14, L * .4, s * 10, L * .8); g.stroke(); break; }
      case 'side': if (!front) break; E(g, s * rx * .97, 4, 8, 11); fs(g, c.c1, 2); g.strokeStyle = shade(c.c1, -.3); g.lineWidth = 1.4; g.beginPath(); g.arc(s * rx * .97, 4, 4.5, s > 0 ? -1.2 : Math.PI - 1.9, s > 0 ? 1.9 : Math.PI + 1.2); g.stroke(); break;
    }
    g.restore();
  }
}
function eyeLayout(c, hx, ey, rx, er) {
  const ex = rx * .42;
  switch (c.eyeCount) {
    case 1: return [{ x: hx, y: ey, r: er * 1.6 }];
    case 3: return [{ x: hx - ex, y: ey, r: er }, { x: hx + ex, y: ey, r: er }, { x: hx, y: ey - er * 1.9, r: er * .72 }];
    case 4: return [{ x: hx - ex, y: ey, r: er }, { x: hx + ex, y: ey, r: er }, { x: hx - ex * .62, y: ey - er * 1.75, r: er * .55 }, { x: hx + ex * .62, y: ey - er * 1.75, r: er * .55 }];
    case 8: { const m = er * 1.05; return [{ x: hx - ex * .78, y: ey, r: m }, { x: hx + ex * .78, y: ey, r: m }, { x: hx - ex * 1.72, y: ey - er * .15, r: er * .55 }, { x: hx + ex * 1.72, y: ey - er * .15, r: er * .55 },
      { x: hx - ex * .5, y: ey - er * 1.7, r: er * .36 }, { x: hx + ex * .5, y: ey - er * 1.7, r: er * .36 }, { x: hx - ex * 1.3, y: ey - er * 1.45, r: er * .32 }, { x: hx + ex * 1.3, y: ey - er * 1.45, r: er * .32 }]; }
    default: return [{ x: hx - ex, y: ey, r: er }, { x: hx + ex, y: ey, r: er * (c.quirks.includes('Odd-sized eyes') ? 1.3 : 1) }];
  }
}
function drawEye(g, c, x, y, rx, blink, col, main) {
  if (blink) { g.strokeStyle = OUT; g.lineWidth = Math.max(1.6, rx * .22); g.lineCap = 'round'; g.beginPath(); g.arc(x, y + rx * .1, rx * .8, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); return; }
  const ry = rx * 1.14;
  if (c.eyeType === 'dot') { E(g, x, y, rx * .6, rx * .64); g.fillStyle = '#16121a'; g.fill(); E(g, x - rx * .2, y - rx * .25, rx * .2, rx * .2); g.fillStyle = '#fff'; g.fill(); return; }
  if (c.eyeType === 'owl' && main) { E(g, x, y, rx * 1.38, rx * 1.38); fs(g, c.pat === 'facedisc' ? '#fbf3e4' : shade(c.c2, .3), 2); }
  E(g, x, y, rx, ry); const gr = g.createLinearGradient(x, y - ry, x, y + ry);
  if (c.eyeType === 'anime') { gr.addColorStop(0, '#120d14'); gr.addColorStop(.6, shade(col, .1)); gr.addColorStop(1, shade(col, .55)); }
  else { gr.addColorStop(0, shade(col, -.45)); gr.addColorStop(.55, col); gr.addColorStop(1, shade(col, .35)); }
  g.fillStyle = gr; g.fill(); g.strokeStyle = OUT; g.lineWidth = Math.max(1.4, Math.min(2.4, rx * .2)); g.stroke();
  const pc = '#120d14';
  if (c.pupil === 'slit') { E(g, x, y + 1, rx * .2, ry * .78); g.fillStyle = pc; g.fill(); }
  else if (c.pupil === 'heart') heart(g, x, y + 1, rx * .5, '#ff5c8a');
  else if (c.pupil === 'star') star(g, x, y + 1, rx * .55, '#f6d36b');
  else if (c.eyeType !== 'anime') { E(g, x, y + 1, rx * (c.eyeType === 'owl' ? .62 : .55), ry * (c.eyeType === 'owl' ? .62 : .58)); g.fillStyle = pc; g.fill(); }
  g.fillStyle = '#ffffff';
  if (c.eyeType === 'anime') { E(g, x - rx * .3, y - ry * .3, rx * .38, rx * .42); g.fill(); E(g, x + rx * .34, y + ry * .1, rx * .17, rx * .17); g.fill(); E(g, x - rx * .05, y + ry * .45, rx * .12, rx * .12); g.fill(); }
  else { E(g, x - rx * .32, y - ry * .36, rx * .3, rx * .32); g.fill(); E(g, x + rx * .32, y + ry * .32, rx * .13, rx * .13); g.fill(); }
  // expression lids
  if (c.face === 'sleepy' || c.face === 'grumpy' || c.face === 'smug') {
    g.save(); E(g, x, y, rx + 1, ry + 1); g.clip(); g.fillStyle = c.plan === 'crab' || c.plan === 'spider' ? c.c1 : c.c1;
    g.beginPath();
    if (c.face === 'sleepy') g.rect(x - rx - 2, y - ry - 2, rx * 2 + 4, ry * .95);
    if (c.face === 'smug') { g.rect(x - rx - 2, y - ry - 2, rx * 2 + 4, ry * .6); g.rect(x - rx - 2, y + ry * .55, rx * 2 + 4, ry); }
    if (c.face === 'grumpy') { const s = x < 150 ? 1 : -1; g.moveTo(x - rx - 2, y - ry - 2); g.lineTo(x + rx + 2, y - ry - 2); g.lineTo(x + s * (rx + 2), y - ry * .1); g.closePath(); }
    g.fill(); g.restore();
    g.strokeStyle = OUT; g.lineWidth = Math.max(1.4, rx * .2); g.lineCap = 'round'; g.beginPath();
    if (c.face === 'sleepy') { g.moveTo(x - rx * .95, y - ry * .05); g.lineTo(x + rx * .95, y - ry * .05); }
    if (c.face === 'smug') { g.moveTo(x - rx * .9, y - ry * .4); g.lineTo(x + rx * .9, y - ry * .4); }
    if (c.face === 'grumpy') { const s = x < 150 ? 1 : -1; g.moveTo(x - s * rx * .9, y - ry * .92); g.lineTo(x + s * rx * 1.05, y - ry * .05); }
    g.stroke();
  }
}
function drawHead(g, c, t, blinkT) {
  const hx = 150, hy = c.hy, rx = 52 * c.hw, ry = 46 * c.hh;
  if (c.rare === 'Lion mane') { for (let k = 0; k < 16; k++) { const a = k / 16 * TAU; E(g, hx + Math.cos(a) * rx * 1.02, hy + Math.sin(a) * ry * 1.04, 14, 14); fs(g, c.hair ? c.hairCol : shade(c.c1, -.3), 2); } }
  drawEars(g, c, hx, hy, rx, ry, t, false);
  if (c.antennae) for (const s of [-1, 1]) { const tip = [hx + s * (rx * .55 + 14), hy - ry - 30 + Math.sin(t * 2 + s) * 3]; g.strokeStyle = OUT; g.lineWidth = 4.4; g.lineCap = 'round'; g.beginPath(); g.moveTo(hx + s * rx * .25, hy - ry * .8); g.quadraticCurveTo(hx + s * rx * .2, hy - ry - 22, tip[0], tip[1]); g.stroke(); g.strokeStyle = c.c3; g.lineWidth = 2.4; g.stroke();
    g.save(); if (c.rare === 'Glowing antennae') { g.shadowColor = '#7ff3e0'; g.shadowBlur = 12; } E(g, tip[0], tip[1], 5, 5); fs(g, c.rare === 'Glowing antennae' ? '#9ff7e8' : c.c2, 2); g.restore(); }
  if (c.fluff > .35 && c.tex !== 'shell') { const f = Math.min(1.3, c.fluff); for (const s of [-1, 1]) { g.beginPath(); g.moveTo(hx + s * rx * .6, hy - ry * .1); for (let k = 0; k <= 4; k++) { const a = -.2 + k * .32; g.lineTo(hx + s * (rx + 8 * f + (k % 2 ? 0 : 7 * f)) * Math.cos(a * .7), hy + ry * .62 * Math.sin(a) + 6); } g.lineTo(hx + s * rx * .4, hy + ry * .7); g.closePath(); fs(g, c.c1); } }
  // eye stalks (crab style) go behind the head
  const er = rx * .2 * c.eye * (c.plan === 'crab' ? .9 : 1);
  if (c.stalks) for (const s of [-1, 1]) { const top = [hx + s * rx * .32, hy - ry - 24 * Math.min(1.4, c.g.neck)]; g.strokeStyle = OUT; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(hx + s * rx * .25, hy - ry * .5); g.lineTo(top[0], top[1]); g.stroke(); g.strokeStyle = c.c1; g.lineWidth = 5.5; g.stroke(); }
  if (c.plan === 'crab') {
    // shell: scalloped front edge and a ridge
    g.beginPath(); g.moveTo(hx - rx, hy + 4); g.bezierCurveTo(hx - rx, hy - ry * 1.3, hx + rx, hy - ry * 1.3, hx + rx, hy + 4);
    for (let k = 0; k <= 6; k++) { const x = hx + rx - k * rx / 3; g.quadraticCurveTo(x - rx / 6, hy + ry * .55 + (k % 2 ? 4 : 0), x - rx / 3, hy + ry * .35); }
    g.closePath(); fs(g, c.c1);
    g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = 3; g.beginPath(); g.ellipse(hx, hy - 4, rx * .8, ry * .8, 0, Math.PI * 1.15, Math.PI * 1.45); g.stroke();
    for (const s of [-1, 1]) { g.strokeStyle = shade(c.c1, -.25); g.lineWidth = 1.4; g.beginPath(); g.moveTo(hx + s * rx * .9, hy - ry * .1); g.lineTo(hx + s * (rx + 6), hy - ry * .3); g.stroke(); }
  } else furBlob(g, hx, hy, rx, ry, c.c1, c.tex);
  // head markings
  g.save(); E(g, hx, hy, rx - 1.2, ry - 1.2); g.clip();
  const ey = c.stalks ? hy - ry - 24 * Math.min(1.4, c.g.neck) : hy - ry * .04 - c.snout * 4, ex = rx * .42;
  switch (c.pat) {
    case 'mask': g.beginPath(); g.moveTo(hx - rx - 4, hy - 2); g.quadraticCurveTo(hx - rx * .45, hy - 8, hx, hy + ry * .2); g.quadraticCurveTo(hx + rx * .45, hy - 8, hx + rx + 4, hy - 2); g.lineTo(hx + rx + 4, hy + ry + 4); g.lineTo(hx - rx - 4, hy + ry + 4); g.closePath(); g.fillStyle = c.c2; g.fill(); break;
    case 'eyepatch': E(g, hx + c.patSide * ex, ey, er * 2, er * 1.9, c.patSide * .3); g.fillStyle = c.c3; g.fill(); break;
    case 'tabby': case 'stripes': g.fillStyle = c.c3; for (const d of [-12, 0, 12]) { g.beginPath(); g.moveTo(hx + d - 3, hy - ry); g.lineTo(hx + d * .7, hy - ry * .5); g.lineTo(hx + d + 3, hy - ry); g.fill(); } for (const s of [-1, 1]) for (const k of [0, 1]) { g.beginPath(); g.moveTo(hx + s * rx, hy + k * 10); g.lineTo(hx + s * rx * .72, hy + 3 + k * 10); g.lineTo(hx + s * rx, hy + 6 + k * 10); g.fill(); } break;
    case 'scales': g.strokeStyle = c.c3; g.globalAlpha = .4; g.lineWidth = 1.2; for (let y = hy - ry; y < hy - ry * .35; y += 6) for (let x = -24; x <= 24; x += 8) { g.beginPath(); g.arc(hx + x + ((y / 6 | 0) % 2) * 4, y, 4, .2, Math.PI - .2); g.stroke(); } g.globalAlpha = 1; break;
    case 'saddles': case 'cap': E(g, hx, hy - ry * .85, rx * .6, ry * .4); g.fillStyle = c.pat === 'cap' ? shade(c.c1, -.35) : c.c3; g.globalAlpha = c.pat === 'cap' ? 1 : .6; g.fill(); g.globalAlpha = 1; break;
    case 'facedisc': for (const s of [-1, 1]) { E(g, hx + s * ex, ey, er * 1.9, er * 1.9); g.fillStyle = c.c2; g.fill(); } break;
    case 'feathers': g.strokeStyle = shade(c.c1, -.3); g.lineWidth = 1.2; for (let y = hy - ry; y < hy - ry * .4; y += 7) for (let x = -28; x <= 28; x += 9) { g.beginPath(); g.arc(hx + x + ((y / 7 | 0) % 2) * 4.5, y, 4.5, .2, Math.PI - .2); g.stroke(); } break;
    case 'spots': g.fillStyle = c.plan === 'crab' ? shade(c.c1, .25) : c.c3; g.globalAlpha = .55; c.spots.forEach(([a, b, k]) => { E(g, hx + a * rx * .85, hy + b * ry * .8 - (c.plan === 'crab' ? 8 : 0), 3.6 * k, 3.6 * k); g.fill(); }); g.globalAlpha = 1; break;
    case 'patch': E(g, hx + c.patSide * rx * .55, hy - ry * .45, rx * .5, ry * .45); g.fillStyle = c.c3; g.fill(); break;
    case 'chevrons': case 'bands': g.strokeStyle = c.c2; g.lineWidth = 3; g.beginPath(); g.moveTo(hx - 14, hy - ry * .95); g.lineTo(hx, hy - ry * .7); g.lineTo(hx + 14, hy - ry * .95); g.stroke(); break;
  }
  if (c.pat === 'freckles' || c.pat === 'birthmark' || c.glow) {
    if (c.pat === 'freckles') { g.fillStyle = shade(c.c1, -.3); for (const s of [-1, 1]) for (const [a, b] of [[0, 0], [6, 2], [3, 6], [9, 7]]) { g.beginPath(); g.arc(hx + s * (ex + a - 3), hy + ry * .25 + b, 1.3, 0, TAU); g.fill(); } }
    if (c.pat === 'birthmark') heart(g, hx + c.patSide * rx * .55, hy + ry * .3, 4.5, shade(c.c1, -.25));
    if (c.glow) glowDots(g, c, hx, hy - ry * .3, rx * .8, ry * .5);
  }
  g.restore();
  // muzzle
  let ny = hy + ry * .22;
  if (c.snout > .12) { const mx = rx * (.3 + .2 * c.snout), my = ry * (.22 + .2 * c.snout), mcy = hy + ry * .42; E(g, hx, mcy, mx, my); g.fillStyle = c.c2; g.fill(); g.strokeStyle = 'rgba(43,29,34,.25)'; g.lineWidth = 1.2; g.stroke(); ny = mcy - my * .38; }
  if (c.plan === 'crab') ny = hy + ry * .05;
  // eyes
  const eyes = eyeLayout(c, hx, ey, rx, er);
  eyes.forEach((e, i) => { const bl = c.closed || (blinkT >= 0 && blinkT > i * .05 && blinkT < i * .05 + .14); const odd = c.rare === 'Odd eyes' && i === 1; drawEye(g, c, e.x, e.y, e.r, bl, odd ? c.eyeCol2 : c.eyeCol, i < 2); });
  if (c.brows || c.face === 'grumpy' || c.face === 'curious') { g.strokeStyle = c.hair ? c.hairCol : shade(c.c1, -.5); g.lineWidth = 2.6; g.lineCap = 'round';
    eyes.slice(0, 2).forEach((e, i) => { const s = e.x < hx ? -1 : 1, lift = c.face === 'curious' && s > 0 ? -5 : 0; g.beginPath();
      if (c.face === 'grumpy') { g.moveTo(e.x + s * e.r, e.y - e.r * 1.5); g.lineTo(e.x - s * e.r * .4, e.y - e.r * 1.15); }
      else { g.moveTo(e.x - e.r, e.y - e.r * 1.5 + lift); g.quadraticCurveTo(e.x, e.y - e.r * 1.95 + lift, e.x + e.r * .9, e.y - e.r * 1.6 + lift); }
      if (c.eyeCount === 1 && i === 0) { g.moveTo(e.x - e.r, e.y - e.r * 1.4); g.quadraticCurveTo(e.x, e.y - e.r * 1.8, e.x + e.r, e.y - e.r * 1.4); }
      g.stroke(); }); }
  const blushY = c.stalks ? hy - ry * .1 : ey + er * 1.5;
  g.fillStyle = 'rgba(255,120,150,.32)'; for (const s of [-1, 1]) { E(g, hx + s * (ex + er * .5), blushY, er * .8, er * .45); g.fill(); }
  // nose
  g.lineCap = 'round';
  switch (c.nose) {
    case 'button': case 'big': { const w = c.nose === 'big' ? 10 : 7; g.beginPath(); g.moveTo(hx - w, ny - 2); g.quadraticCurveTo(hx, ny - 6, hx + w, ny - 2); g.quadraticCurveTo(hx + 2, ny + w * .9, hx, ny + w * .9); g.quadraticCurveTo(hx - 2, ny + w * .9, hx - w, ny - 2); g.fillStyle = '#231a20'; g.fill(); E(g, hx - w * .3, ny - 1.5, w * .3, 1.4); g.fillStyle = 'rgba(255,255,255,.5)'; g.fill(); break; }
    case 'pinktri': g.beginPath(); g.moveTo(hx - 5, ny - 1); g.lineTo(hx + 5, ny - 1); g.lineTo(hx, ny + 4.5); g.closePath(); g.fillStyle = '#e8829a'; g.fill(); g.strokeStyle = OUT; g.lineWidth = 1.2; g.stroke(); break;
    case 'dots': g.fillStyle = OUT; for (const s of [-1, 1]) { E(g, hx + s * 4, ny, 1.4, 2); g.fill(); } break;
    case 'tiny': g.strokeStyle = shade(c.c1, -.4); g.lineWidth = 1.8; g.beginPath(); g.arc(hx, ny - 1, 3, .3, Math.PI - .3); g.stroke(); break;
    case 'beak': g.beginPath(); g.moveTo(hx - 7, ny - 4); g.lineTo(hx + 7, ny - 4); g.quadraticCurveTo(hx + 2, ny + 6, hx, ny + 12); g.quadraticCurveTo(hx - 2, ny + 6, hx - 7, ny - 4); fs(g, '#f2a33a', 1.8); break;
    case 'beakbird': g.beginPath(); g.moveTo(hx - 8, ny - 3); g.quadraticCurveTo(hx, ny - 8, hx + 8, ny - 3); g.lineTo(hx, ny + 15); g.closePath(); fs(g, '#f2a33a', 1.8); g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 1; g.beginPath(); g.moveTo(hx - 6, ny + 1); g.lineTo(hx + 6, ny + 1); g.stroke(); break;
  }
  // mouth
  const my = ny + (c.nose === 'beak' || c.nose === 'beakbird' ? 17 : c.nose === 'none' ? 2 : 8);
  g.strokeStyle = OUT; g.lineWidth = 2; g.lineCap = 'round';
  const wmouth = (w) => { g.beginPath(); g.arc(hx - w / 2, my - 2, w / 2, .15 * Math.PI, .9 * Math.PI); g.stroke(); g.beginPath(); g.arc(hx + w / 2, my - 2, w / 2, .1 * Math.PI, .85 * Math.PI); g.stroke(); };
  switch (c.mouth) {
    case 'smile': wmouth(9); break;
    case 'w': wmouth(6); break;
    case 'tongue': wmouth(9); g.beginPath(); g.moveTo(hx - 4.5, my + 2); g.lineTo(hx + 4.5, my + 2); g.quadraticCurveTo(hx + 5, my + 12, hx, my + 12); g.quadraticCurveTo(hx - 5, my + 12, hx - 4.5, my + 2); fs(g, '#ef7f94', 1.6); break;
    case 'blep': { wmouth(8); const flick = c.plan === 'serpent' ? Math.max(0, Math.sin(t * 1.3) * 3 - 2.2) : 0;
      if (flick > 0) { g.strokeStyle = '#d6475f'; g.lineWidth = 2; g.beginPath(); g.moveTo(hx, my + 1); g.lineTo(hx, my + 6 + flick * 8); g.lineTo(hx - 3, my + 10 + flick * 9); g.moveTo(hx, my + 6 + flick * 8); g.lineTo(hx + 3, my + 10 + flick * 9); g.stroke(); }
      else { E(g, hx, my + 3, 3, 3.2); fs(g, '#ef7f94', 1.2); } break; }
    case 'teeth': wmouth(7); g.beginPath(); g.rect(hx - 3.6, my, 7.2, 5.5); fs(g, '#ffffff', 1.2); g.beginPath(); g.moveTo(hx, my); g.lineTo(hx, my + 5.5); g.stroke(); break;
    case 'wide': g.beginPath(); g.moveTo(hx - rx * .45, my - 6); g.quadraticCurveTo(hx, my + 6, hx + rx * .45, my - 6); g.stroke(); break;
    case 'fangs': wmouth(10); for (const s of [-1, 1]) { g.beginPath(); g.moveTo(hx + s * 7, my); g.lineTo(hx + s * 4, my); g.lineTo(hx + s * 5.5, my + 5); g.closePath(); fs(g, '#ffffff', 1); } break;
  }
  if (c.quirks.includes('Snaggletooth') && !['none', 'wide'].includes(c.mouth)) { g.beginPath(); g.moveTo(hx + 3, my); g.lineTo(hx + 7, my); g.lineTo(hx + 5, my + 5); g.closePath(); fs(g, '#ffffff', 1); }
  if (c.whisk) { g.strokeStyle = 'rgba(43,29,34,.55)'; g.lineWidth = 1.1; for (const s of [-1, 1]) for (const k of [-1, 0, 1]) { g.beginPath(); g.moveTo(hx + s * rx * .32, ny + 4 + k * 3); g.quadraticCurveTo(hx + s * rx * .7, ny + 2 + k * 6, hx + s * rx * 1.05, ny + k * 9); g.stroke(); } }
  drawEars(g, c, hx, hy, rx, ry, t, true);
  if (c.hat) drawHat(g, c, hx, hy, rx, ry, t);
  if (c.hair && !c.hat) { g.save(); g.translate(hx, hy - ry * .92); g.beginPath(); g.moveTo(-rx * .5, 8); g.quadraticCurveTo(-rx * .4, -14, -2, -12); g.quadraticCurveTo(10, -26, 18, -16); g.quadraticCurveTo(28, -18, rx * .55, 8); g.quadraticCurveTo(14, -2, 4, 6); g.quadraticCurveTo(-8, -2, -rx * .5, 8); fs(g, c.hairCol, 2); g.restore(); }
  if (c.quirks.includes('Cowlick') && !c.hair) { g.strokeStyle = OUT; g.lineWidth = 4; g.beginPath(); g.moveTo(hx - 2, hy - ry + 2); g.quadraticCurveTo(hx - 6, hy - ry - 16, hx + 8, hy - ry - 14); g.quadraticCurveTo(hx + 12, hy - ry - 6, hx + 4, hy - ry - 6); g.stroke(); g.strokeStyle = c.c1; g.lineWidth = 2; g.stroke(); }
  if (c.rare === 'Tiny horn') { g.beginPath(); g.moveTo(hx - 6, hy - ry * .82); g.quadraticCurveTo(hx - 2, hy - ry - 18, hx + 1, hy - ry - 24); g.quadraticCurveTo(hx + 4, hy - ry - 14, hx + 6, hy - ry * .82); g.closePath(); fs(g, '#f6e7c1', 2); g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 1; for (const k of [0, 1, 2]) { g.beginPath(); g.moveTo(hx - 4 + k, hy - ry - 2 - k * 6); g.lineTo(hx + 4 - k, hy - ry - 5 - k * 6); g.stroke(); } }
  if (c.flower) { const fx = hx + rx * .55, fy = hy - ry * .75; for (let k = 0; k < 5; k++) { const a = k / 5 * TAU; E(g, fx + Math.cos(a) * 5, fy + Math.sin(a) * 5, 4.2, 4.2); fs(g, '#ffffff', 1.2); } E(g, fx, fy, 3.5, 3.5); fs(g, '#f2c14e', 1.2); }
  if (c.hoodie && c.plan !== 'serpent' && false) {}
}

function fitOf(c, t, opts = {}) {
  c.lay = layout(c); c.hy = c.lay.hy + Math.sin(t * 2.2) * 1.2;
  const earUp = { tall: 30 + 26 * c.earSize + 30, pointy: 30 * c.earSize + 10, fox: 40 * c.earSize + 10, tufts: 24 * c.earSize, round: 10 * c.earSize, crest: 30 * c.earSize + 10 }[c.ear] || 4;
  const extraUp = Math.max(c.antennae ? 40 : 0, c.stalks ? 24 * Math.min(1.4, c.g.neck) + 14 : 0, c.rare === 'Tiny horn' ? 26 : 0, c.rare === 'Lion mane' ? 16 : 0, c.eyeCount >= 3 ? 8 : 0);
  const topHead = c.hy - 46 * c.hh - Math.max(earUp, extraUp) - (c.hair ? 14 : 0), topBody = c.plan === 'spider' ? c.hy - 30 - 54 * c.fat - 6 : c.plan === 'crab' && c.claws ? c.hy - 80 : 999;
  const top = Math.min(topHead, topBody);
  const tailR = ['none', 'puff', 'stub'].includes(c.tail) || ['spider', 'crab', 'segment'].includes(c.plan) ? 150 : 150 + 112 * Math.min(2.4, c.g.tail);
  const side = c.lay.side, left = 150 - side, right = Math.max(150 + side, tailR - 6);
  const size = opts.ignoreSize ? 1 : c.g.size;
  const k = Math.min(size, 254 / (266 - top), 290 / (right - left)), mid = (left + right) / 2;
  return { k, mid, top, side, left, right };
}
// Hats, worn on the front-facing head. Ears that stand up poke out through the sides.
function drawHat(g, c, hx, hy, rx, ry, t) {
  const col = c.hatCol || '#c65a2e', kind = c.hat, s = rx / 52;
  g.save(); g.translate(hx, hy - ry * .62); g.scale(s, s);
  if (kind === 'beanie' || kind === 'pom') {
    g.beginPath(); g.moveTo(-50, 8); g.bezierCurveTo(-52, -36, -22, -50, 0, -50); g.bezierCurveTo(22, -50, 52, -36, 50, 8); g.closePath();
    const gr = g.createLinearGradient(0, -50, 0, 8); gr.addColorStop(0, shade(col, .15)); gr.addColorStop(1, shade(col, -.15)); g.fillStyle = gr; g.fill(); g.strokeStyle = OUT; g.lineWidth = 2.4; g.stroke();
    g.save(); g.clip(); g.strokeStyle = shade(col, -.28); g.lineWidth = 1.2; for (let x = -48; x <= 48; x += 6) { g.beginPath(); g.moveTo(x, 8); g.quadraticCurveTo(x * .7, -24, x * .35, -52); g.stroke(); } g.restore();
    g.beginPath(); g.roundRect(-54, -6, 108, 20, 9); g.fillStyle = shade(col, -.08); g.fill(); g.strokeStyle = OUT; g.lineWidth = 2.2; g.stroke();
    g.save(); g.clip(); g.strokeStyle = shade(col, -.32); g.lineWidth = 1.2; for (let x = -52; x < 54; x += 4.5) { g.beginPath(); g.moveTo(x, -6); g.lineTo(x, 14); g.stroke(); } g.restore();
    const ball = (x, y, r, pc) => { for (let k = 0; k < 14; k++) { const a = k / 14 * TAU; g.fillStyle = k % 2 ? pc : shade(pc, -.12); g.beginPath(); g.arc(x + Math.cos(a) * r * .75, y + Math.sin(a) * r * .75, r * .45, 0, TAU); g.fill(); } g.fillStyle = pc; g.beginPath(); g.arc(x, y, r * .85, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.arc(x - r * .3, y - r * .3, r * .3, 0, TAU); g.fill(); };
    const pc = c.hatPom || '#f6efe3';
    if (kind === 'pom') { const sw = Math.sin(t * 2) * 2; ball(-28 + sw, -50, 15, pc); ball(28 - sw, -50, 15, pc); }
    else ball(Math.sin(t * 2) * 2, -56, 11, pc);
  } else if (kind === 'cap') {
    g.beginPath(); g.moveTo(-50, 6); g.bezierCurveTo(-52, -34, -24, -46, 0, -46); g.bezierCurveTo(24, -46, 52, -34, 50, 6); g.closePath(); fs(g, col, 2.4);
    g.beginPath(); g.moveTo(-26, 4); g.bezierCurveTo(-26, -30, -12, -40, 0, -40); g.bezierCurveTo(12, -40, 26, -30, 26, 4); g.closePath(); g.fillStyle = '#f6f3ea'; g.fill();
    star(g, 0, -18, 10, shade(col, -.1));
    g.beginPath(); g.ellipse(0, 8, 52, 11, 0, 0, Math.PI); g.lineTo(-52, 8); g.closePath(); fs(g, shade(col, -.12), 2.2);
    g.fillStyle = OUT; g.beginPath(); g.arc(0, -46, 3, 0, TAU); g.fill();
  } else if (kind === 'bucket') {
    g.beginPath(); g.ellipse(0, 4, 70, 15, 0, Math.PI, TAU); g.lineTo(70, 4); fs(g, shade(col, -.18), 2.2);
    g.beginPath(); g.moveTo(-44, 4); g.bezierCurveTo(-46, -34, -24, -40, 0, -40); g.bezierCurveTo(24, -40, 46, -34, 44, 4); g.closePath(); fs(g, col, 2.4);
    g.fillStyle = c.hatPom || '#5a6a3a'; g.fillRect(-45, -10, 90, 9);
    g.beginPath(); g.moveTo(-70, 4); g.quadraticCurveTo(-66, 20, 0, 20); g.quadraticCurveTo(66, 20, 70, 4); g.quadraticCurveTo(0, 14, -70, 4); fs(g, col, 2.2);
  }
  g.restore();
}
function drawCreature(g, c, t, blinkT, opts = {}) {
  const F = fitOf(c, t, opts), k = F.k, mid = F.mid, side = F.side;
  g.save(); g.translate(150, 266); g.scale(k, k); g.translate(-mid, -266);
  g.fillStyle = 'rgba(20,10,30,.28)'; E(g, mid, 266, Math.min(140, side * .9), 12); g.fill();
  drawBody(g, c, t);
  if (c.hoodie && c.plan !== 'serpent') { E(g, 150, c.hy + 46 * c.hh * .82, 40, 13); fs(g, shade(c.hoodie, -.12), 2); }
  drawHead(g, c, t, blinkT);
  drawFrontLimbs(g, c, t);
  g.restore();
  return F;
}

// ------------------------------------------------------------------ scene bits
function sky(g, w, h, t, theme) {
  if (theme === 'night') { g.fillStyle = 'rgba(10,6,24,.45)'; g.fillRect(0, 0, w, h); }
  g.fillStyle = 'rgba(255,255,255,.7)';
  for (let i = 0; i < 26; i++) { const x = (i * 97.3) % w, y = (i * 53.7) % (h * .55), tw = .5 + .5 * Math.sin(t * 1.5 + i); g.globalAlpha = .25 + .5 * tw; g.beginPath(); g.arc(x, y, i % 5 ? 1 : 1.6, 0, TAU); g.fill(); }
  g.globalAlpha = 1;
  if (theme === 'winter') { g.fillStyle = 'rgba(255,255,255,.8)'; for (let i = 0; i < 30; i++) { const x = (i * 71.3 + t * 14 * (1 + i % 3)) % w, y = (i * 43.1 + t * 22 * (1 + i % 2)) % h; g.beginPath(); g.arc(x, y, 1.6, 0, TAU); g.fill(); } }
  const gr = g.createLinearGradient(0, h * .86, 0, h); gr.addColorStop(0, 'rgba(36,24,48,.0)'); gr.addColorStop(1, 'rgba(36,24,48,.35)'); g.fillStyle = gr; g.fillRect(0, h * .8, w, h * .2);
}
function egg(g, cx, cy, s, wob, crack, spots, theme) {
  const [c0, c1] = THEMES[theme].egg;
  g.save(); g.translate(cx, cy + 66 * s); g.rotate(wob); g.translate(0, -66 * s);
  const path = () => { g.beginPath(); g.moveTo(0, -70 * s); g.bezierCurveTo(44 * s, -70 * s, 56 * s, 10 * s, 50 * s, 30 * s); g.bezierCurveTo(44 * s, 62 * s, -44 * s, 62 * s, -50 * s, 30 * s); g.bezierCurveTo(-56 * s, 10 * s, -44 * s, -70 * s, 0, -70 * s); g.closePath(); };
  path(); const gr = g.createRadialGradient(-16 * s, -30 * s, 4, 0, 0, 80 * s); gr.addColorStop(0, c0); gr.addColorStop(1, c1); g.fillStyle = gr; g.fill();
  g.save(); g.clip(); spots.forEach(([x, y, r, col]) => { g.fillStyle = col; g.globalAlpha = .8; g.beginPath(); g.arc(x * s, y * s, r * s, 0, TAU); g.fill(); });
  if (theme === 'night') { g.globalAlpha = 1; for (let i = 0; i < 6; i++) star(g, (i * 17 % 60 - 30) * s, (i * 23 % 90 - 50) * s, 3 * s, '#f6d36b'); }
  if (theme === 'meadow') { g.globalAlpha = 1; for (let i = 0; i < 5; i++) { const x = (i * 21 % 70 - 35) * s, y = (i * 29 % 80 - 40) * s; for (let k = 0; k < 5; k++) { const a = k / 5 * TAU; g.fillStyle = '#fff'; g.beginPath(); g.arc(x + Math.cos(a) * 3 * s, y + Math.sin(a) * 3 * s, 2.2 * s, 0, TAU); g.fill(); } } }
  g.restore();
  path(); g.strokeStyle = OUT; g.lineWidth = 2.6; g.stroke();
  if (crack > 0) { g.strokeStyle = OUT; g.lineWidth = 2; g.beginPath(); const n = Math.floor(8 * Math.min(1, crack)); g.moveTo(-52 * s, -4 * s); for (let i = 1; i <= n; i++) g.lineTo((-52 + i * 13) * s, (i % 2 ? -14 : -2) * s); g.stroke(); }
  g.restore();
}


const toB36 = n => n.toString(36).toUpperCase().padStart(2, '0');
function codeOf(mix, seeds, wild, theme) { return mix.slice().sort((x, y) => ORDER.indexOf(x.a) - ORDER.indexOf(y.a)).map(m => ANIMALS[m.a].code + m.p).join('-') + ' #' + GROUPS.map(([k]) => toB36(seeds[k])).join('') + ' W' + Math.round(wild * 100) + ' ' + THEMES[theme].name.toUpperCase(); }
function parseCode(s) {
  const m = s.trim().toUpperCase().match(/^([A-Z]{3}\d{1,3}(?:-[A-Z]{3}\d{1,3}){0,12})\s*#([0-9A-Z]{18})(?:\s*W(\d{1,3}))?(?:\s*([A-Z]+))?$/);
  if (!m) return null;
  const byCode = {}; for (const k in ANIMALS) byCode[ANIMALS[k].code] = k;
  const mix = m[1].split('-').map(x => ({ a: byCode[x.slice(0, 3)], p: +x.slice(3) }));
  if (mix.some(x => !x.a || x.p < 1) || new Set(mix.map(x => x.a)).size !== mix.length || mix.reduce((s, x) => s + x.p, 0) !== 100) return null;
  const seeds = {}; GROUPS.forEach(([k], i) => seeds[k] = parseInt(m[2].slice(i * 2, i * 2 + 2), 36));
  const theme = THEME_KEYS.find(k => THEMES[k].name.toUpperCase() === m[4]) || 'classic';
  return { mix, seeds, wild: m[3] ? Math.min(100, +m[3]) / 100 : .4, theme };
}


// ===================================================================== RIG
// Side-view bodies and four move sets. Every creature, whatever it looks like,
// moves as one of four families:
//   trot    (four legs and more): trots, claws up window edges, curls into a ball
//   hop     (two legs, birds, bunnies): waddles or bounces, hops up ledges, tucks in to sleep
//   slither (snake and centipede bodies): S-curves, spirals up, coils
//   scuttle (spiders, crabs): legs ripple, walks straight up glass, folds its legs to sleep
// Rigs draw in creature units with the origin at the ground contact point,
// forward = +x, up = -y. The caller sets position, surface rotation and facing.
const clampR = (v, a, b) => Math.max(a, Math.min(b, v));
const fract = (v) => v - Math.floor(v);
function familyOf(c) {
  if (c.plan === 'segment' || (c.plan === 'serpent' && c.centLegs)) return 'crawl';
  if (c.plan === 'serpent') return 'slither';
  if (c.plan === 'spider' || c.plan === 'crab') return 'scuttle';
  if (c.plan === 'stand') return (c.ear === 'tall' || c.tail === 'puff' || c.nose === 'beakbird' || c.nose === 'beak' || c.legStyle === 'bird') ? 'hop' : 'stride';
  return 'trot';
}
function ik2(hip, foot, l1, l2, bend) {
  const dx = foot[0] - hip[0], dy = foot[1] - hip[1], d = Math.max(.01, Math.min(Math.hypot(dx, dy), l1 + l2 - .01));
  const a = Math.atan2(dy, dx), A = Math.acos(clampR((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)), ang = a - bend * A;
  return [hip[0] + Math.cos(ang) * l1, hip[1] + Math.sin(ang) * l1];
}
function gaitFoot(p, stride, lift, duty = .6) { p = fract(p); if (p < duty) return [stride / 2 - stride * (p / duty), 0]; const u = (p - duty) / (1 - duty); return [-stride / 2 + stride * u, -lift * Math.sin(Math.PI * u)]; }
function limb(g, a, k, f, w1, w2, col, opts) {
  let pts = [a, k, f];
  for (let it = 0; it < 2; it++) { const q = [pts[0]]; for (let i = 0; i < pts.length - 1; i++) { const p0 = pts[i], p1 = pts[i + 1]; q.push([p0[0] * .75 + p1[0] * .25, p0[1] * .75 + p1[1] * .25], [p0[0] * .25 + p1[0] * .75, p0[1] * .25 + p1[1] * .75]); } q.push(pts[pts.length - 1]); pts = q; }
  pts = resamplePoly(pts, Math.max(.8, Math.min(w1, w2) * .45));
  tube(g, pts, (u) => (u < .5 ? w1 * (1 - u * .25) : w2 * (1 - (u - .5) * .35)), col, null, { from: opts && opts.closed ? 0 : .16, lw: Math.min(2.1, w2 * .55 + .6) });
}
function headAt(g, c, x, y, s, rot, t, blink) { g.save(); g.translate(x, y); if (rot) g.rotate(rot); g.scale(s, s); c.hy = 0; g.translate(-150, 0); drawHead(g, c, t, blink); g.restore(); }
function neckSeg(g, c, a, b, w) { const d = Math.hypot(b[0] - a[0], b[1] - a[1]); if (d < 3) return; const pts = line(a, b, Math.max(3, Math.ceil(d / (w * .5)))); tube(g, pts, () => w, c.c1, null, { from: .3 }); g.fillStyle = c.c2; pts.forEach((p, i) => { if (i > 0) { g.beginPath(); g.arc(p[0] + w * .25, p[1], w * .5, 0, TAU); g.fill(); } }); }
// A long neck that moves like a swan's or a crane's: an S-curve that sways,
// a head that thrusts and holds while walking, a dip to sniff now and then,
// and a tuck back over the body to sleep. Returns where the neck ends.
function swanNeck(g, c, B, L, w, st, walking, ph) {
  const t = st.t, m = st.mode, sleep = m === 'sleep', seed = (c.spots[0][0] + 1) * .37;
  const cyc = fract(t / 8.3 + seed), dw = !walking && !sleep && (m === 'idle' || m === 'sit' || m === 'edgeSit') && cyc > .72 ? (cyc - .72) / .28 : 0, dip = dw ? Math.pow(Math.sin(dw * Math.PI), 2) : 0;
  let hx, hy, c1, c2;
  if (sleep) { hx = -.42 * L; hy = -.3 * L; }
  else if (walking) { hx = L * (.26 + .08 * Math.sin(ph * TAU * 2)); hy = -L * (.9 + .025 * Math.sin(ph * TAU * 2 + 1)); }
  else if (m === 'air' || m === 'fall' || m === 'flutter') { hx = L * .42; hy = -L * .78; }
  else { hx = L * (.2 + Math.sin(t * .45 + seed * 6) * .15); hy = -L * (.93 - .05 * Math.sin(t * .7 + seed * 4)); }
  if (dip) { hx += dip * L * .55; hy += dip * L * .95; }
  [hx, hy] = sm(st, 'neck', [hx, hy], .28);
  const H = [B[0] + hx, B[1] + hy];
  if (sleep) { c1 = [B[0] + .2 * L, B[1] - .75 * L]; c2 = [H[0] + .45 * L, H[1] - .45 * L]; }
  else { const bend = .3 + .15 * Math.sin(t * .8 + seed * 5) - dip * .25; c1 = [B[0] - bend * L, B[1] - .42 * L]; c2 = [H[0] - .04 * L + dip * .25 * L, H[1] + (.42 - dip * .3) * L]; }
  const pts = bez(B, c1, c2, H, Math.max(16, Math.ceil(L / (w * .45))));
  tube(g, pts, (u) => w * (1 - u * .22), c.c1, null, { from: .2 });
  g.fillStyle = c.c2; g.globalAlpha = .9; pts.forEach((q, i) => { if (i > 1 && i < pts.length - 1) { const a = pts[i + 1], dx = a[0] - q[0], dy = a[1] - q[1], d = Math.hypot(dx, dy) || 1; g.beginPath(); g.arc(q[0] + (dy / d) * w * .35, q[1] - (dx / d) * w * .35 * -1, w * .42 * (1 - i / pts.length * .2), 0, TAU); g.fill(); } });
  g.globalAlpha = 1;
  const e = pts[pts.length - 1], q = pts[pts.length - 3];
  return { end: e, ang: Math.atan2(e[1] - q[1], e[0] - q[0]) };
}
function sideShoe(g, x, y, s, col) {
  g.save(); g.translate(x, y); g.scale(s, s);
  g.beginPath(); g.moveTo(-6, -1); g.lineTo(-6, -13); g.quadraticCurveTo(-2, -15.5, 2, -13); g.lineTo(3, -7); g.quadraticCurveTo(12, -6.5, 14, -1); g.closePath(); fs(g, col, 1.4);
  g.fillStyle = 'rgba(255,255,255,.9)'; g.fillRect(-5.5, -14, 7, 2);
  g.beginPath(); g.roundRect(-7.5, -2.5, 23, 4.8, 2.2); fs(g, '#f6f3ea', 1.2);
  g.strokeStyle = '#fff'; g.lineWidth = 1; for (const k of [0, 1]) { g.beginPath(); g.moveTo(-1 + k * 3, -10 + k * 2); g.lineTo(2 + k * 3, -9 + k * 2); g.stroke(); }
  g.restore();
}
function footPaw(g, c, f, far, side) {
  if (c.shoes) { sideShoe(g, f[0] - 2, f[1], .95, far ? shade(c.shoeCol, -.15) : c.shoeCol); return; }
  if (c.legStyle === 'bird') { g.strokeStyle = far ? '#c97a22' : '#e8932e'; g.lineWidth = 2.8; g.lineCap = 'round'; for (const a of [-.15, .25, .7]) { g.beginPath(); g.moveTo(f[0], f[1] - 1.5); g.lineTo(f[0] + Math.cos(a) * 9, f[1] + Math.sin(a) * 2.5); g.stroke(); } return; }
  if (c.legStyle === 'jointed') { E(g, f[0] + 2, f[1] - 1.5, 4.5, 2.8); fs(g, c.c3, 1.3); return; }
  const sock = c.pat === 'socks' || (c.quirks.includes('One sock') && !far);
  E(g, f[0] + 3.5, f[1] - 4, 9, 5.5); fs(g, far ? shade(sock ? c.c2 : c.c1, -.15) : (sock ? c.c2 : c.c1), 2);
}
function bodyMarks(g, c, A, B) {
  g.save(); E(g, 0, 0, A - 1, B - 1); g.clip();
  E(g, 6, B * .62, A * .78, B * .55); g.fillStyle = c.c2; g.fill();
  if (c.pat === 'tabby' || c.pat === 'stripes' || c.pat === 'bands') { g.strokeStyle = c.pat === 'bands' ? c.c2 : c.c3; g.lineWidth = 4.5; for (let k = -2; k <= 1; k++) { g.beginPath(); g.moveTo(k * 15 + 4, -B - 2); g.quadraticCurveTo(k * 15 + 9, -B * .3, k * 15 + 2, B * .25); g.stroke(); } }
  if (c.pat === 'patch') { E(g, -A * .25 * c.patSide, -B * .2, A * .38, B * .55); g.fillStyle = c.c3; g.fill(); }
  if (c.pat === 'spots' || c.pat === 'chevrons' || c.pat === 'saddles') { g.fillStyle = c.c3; g.globalAlpha = .55; c.spots.forEach(([a, b, k]) => { E(g, a * A * .8, b * B * .5 - B * .25, 4 * k, 3.4 * k); g.fill(); }); g.globalAlpha = 1; }
  if (c.pat === 'scales') { g.strokeStyle = c.c3; g.globalAlpha = .35; g.lineWidth = 1.1; for (let y = -B; y < 0; y += 6) for (let x = -A; x < A; x += 8) { g.beginPath(); g.arc(x + ((y / 6 | 0) % 2) * 4, y, 4, .2, Math.PI - .2); g.stroke(); } g.globalAlpha = 1; }
  if (c.pat === 'wingbars' || c.pat === 'feathers' || c.pat === 'facedisc') { g.strokeStyle = shade(c.c1, -.3); g.lineWidth = 1.2; for (let y = -B * .7; y < B * .4; y += 8) for (let x = -A * .7; x < A * .7; x += 10) { g.beginPath(); g.arc(x + ((y / 8 | 0) % 2) * 5, y, 4.5, .2, Math.PI - .2); g.stroke(); } }
  if (c.pat === 'belly') { const gr = g.createLinearGradient(0, 0, 0, B); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(1, c.c2); g.fillStyle = gr; g.fillRect(-A, 0, A * 2, B); }
  if (c.hoodie) { g.fillStyle = c.hoodie; g.beginPath(); g.moveTo(-A * .1, -B - 4); g.lineTo(A + 4, -B - 4); g.lineTo(A + 4, B + 4); g.lineTo(A * .05, B + 4); g.closePath(); g.fill(); g.fillStyle = 'rgba(255,255,255,.1)'; g.fillRect(-A * .05, -B, A * .3, B * 2); g.fillStyle = shade(c.hoodie, -.25); g.fillRect(-A * .12, -B - 4, 5, B * 2 + 8); }
  if (c.glow) glowDots(g, c, 0, 0, A, B);
  g.restore();
}

// ---------------------------------------------------------------- trot
function drawTrot(g, c, st) {
  if (st.mode !== 'shake') return trotBody(g, c, st);
  const k = Math.sin(st.t * 38) * .13;
  g.save(); g.translate(0, -30); g.rotate(k); g.translate(0, 30); trotBody(g, c, { ...st, mode: 'idle' }); g.restore();
  g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 2; g.lineCap = 'round';
  for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(sd * (52 + i * 2), -46 + i * 12); g.lineTo(sd * (62 + i * 2), -48 + i * 12); g.stroke(); }
}
function trotBody(g, c, st) {
  const t = st.t, fat = clampR(c.fat, .75, 1.35), A = 40 * fat, B = 24 * fat, LL = 30 * clampR(c.g.legs, .6, 1.9);
  const l1 = LL * .58, l2 = LL * .6, stride = 22 + 12 * c.g.legs, ph = (st.dist || 0) / stride, m = st.mode;
  if (m === 'sleep') return drawCurl(g, c, st, A, B);
  const walking = m === 'walk' || m === 'climb', sit = st.sitA || 0;
  let H = LL + B * .5;
  if (m === 'crouch') H *= .7; if (m === 'land') H *= .78; if (m === 'slide') H *= .82;
  const bob = walking ? -Math.abs(Math.sin(ph * Math.PI * 2)) * 2.6 : Math.sin(t * 2.2) * .8;
  let tilt = m === 'air' || m === 'fall' ? clampR((st.vy || 0) * .0012, -.4, .4) : m === 'held' ? -.5 + Math.sin(t * 2.4) * .06 : 0;
  tilt += -.45 * sit + (m === 'bow' ? .34 : 0);
  H = sm(st, 'H', H, .09); tilt = sm(st, 'tilt', tilt, .12);
  const cy = -H + bob + sit * LL * .45;
  const T = (x, y) => [x * Math.cos(tilt) - y * Math.sin(tilt), cy + x * Math.sin(tilt) + y * Math.cos(tilt)];
  const pairs = 2 + (c.extraLegs || 0), legs = [];
  for (let k = 0; k < pairs; k++) {
    const u = k / (pairs - 1), hx = A * .6 - u * A * 1.2, front = u < .5;
    for (const far of [1, 0]) {
      const hip = T(hx, B * .3), off = (k % 2 ? .5 : 0) + (far ? .5 : 0);
      let foot;
      if (walking) { const f = gaitFoot(ph + off, stride * .8, 7); foot = [hip[0] + f[0] + (front ? 3 : -3), f[1]]; }
      else if (m === 'air' || m === 'fall') foot = [hip[0] + (front ? 16 : -16), hip[1] + LL * .72];
      else if (m === 'held') foot = [hip[0] + Math.sin(t * 3 + k + (far ? 1 : 0)) * 3, hip[1] + LL * .95];
      else if (m === 'slide') foot = [hip[0] + (front ? 10 : -10), 0];
      else if (m === 'bow') foot = [hip[0] + (front ? 20 : -2), 0];
      else foot = [hip[0] + (front ? 2 : -2) + (far ? 3 : 0), 0];
      if (sit > .01 && !front) foot = [hip[0] + 15 * sit, 0];
      foot = sm(st, 'tf' + k + far, foot, walking ? .03 : .07);
      legs.push({ hip, foot, far, front });
    }
  }
  const legCol = c.legStyle === 'jointed' ? mixC(c.c1, c.c3, .3) : c.legStyle === 'bird' ? '#e8932e' : c.c1;
  const lw = c.legStyle === 'paw' ? 7 * Math.sqrt(fat) : c.legStyle === 'bird' ? 2.4 : 4;
  const drawLeg = (L) => {
    const col = L.far ? shade(legCol, -.18) : legCol;
    const knee = ik2(L.hip, L.foot, l1, l2, L.front ? -1 : 1);
    if (c.claws && L.front && !L.far) { claw(g, c, L.hip, [L.hip[0] + 16, L.hip[1] - 4 - Math.sin(t * 3) * 3], .5, t, 1); return; }
    limb(g, L.hip, knee, L.foot, lw, lw * .85, col);
    footPaw(g, c, L.foot, L.far);
  };
  const tb = T(-A * .9, -B * .25), tk = clampR(c.g.tail, .5, 2.3);
  let P = [tb, [tb[0] - 20 * tk, tb[1] - 2], [tb[0] - 34 * tk, tb[1] - 18 * tk], [tb[0] - 30 * tk, tb[1] - 42 * tk]];
  if (m === 'bow') P = [tb, [tb[0] - 14 * tk, tb[1] - 14], [tb[0] - 20 * tk, tb[1] - 34 * tk], [tb[0] - 8 * tk, tb[1] - 52 * tk]];
  if (sit > .5) P = [tb, [tb[0] - 8, -3], [tb[0] + 16 * tk, -2], [tb[0] + 46 * tk, -4]];
  const wag = walking || m === 'happy' || m === 'bow' ? t * 2.6 : t;
  legs.filter((L) => L.far).forEach(drawLeg);
  if (c.tail !== 'none') { drawTail(g, c, P, wag); if (c.rare === 'Two tails') drawTail(g, c, P.map(([x, y], i) => [x + i * 5, y - i * 5]), t, 1.3); }
  if (c.rare === 'Little wings') { const w = T(-A * .1, -B * .9); littleWings(g, c, w[0], w[1], t); }
  g.save(); g.translate(0, cy); g.rotate(tilt); furBlob(g, 0, 0, A, B, c.c1, c.tex); bodyMarks(g, c, A, B); g.restore();
  legs.filter((L) => !L.far).forEach(drawLeg);
  const nb = T(A * .68, -B * .45), NL = 10 + (clampR(c.g.neck, .9, 2.4) - 1) * 46, hs = .66, hry = 46 * c.hh * hs;
  const nod = walking ? Math.sin(ph * Math.PI * 4) * 1.6 : Math.sin(t * 1.1) * .8;
  let hc = [nb[0] + 12 + sit * 6, nb[1] - NL - hry * .5 + nod - sit * 4], neckTilt = 0;
  if (NL > 18) { const r = swanNeck(g, c, nb, NL + 10, 10 * Math.sqrt(fat), st, walking, ph); hc = [r.end[0] + 4, r.end[1] - hry * .45]; neckTilt = clampR((r.ang + Math.PI / 2) * .25, -.3, .3); }
  else { hc = sm(st, 'hc', hc, .07); neckSeg(g, c, nb, [hc[0] - 6, hc[1] + hry * .5], 10 * Math.sqrt(fat)); }
  const cock = (m === 'idle' || m === 'sit') ? Math.sin(t * .55) * .16 : 0;
  headAt(g, c, hc[0], hc[1], hs, -(st.rot || 0) * (st.face || 1) * .85 - tilt * .4 + cock + neckTilt, t, st.blink);
}
function drawCurl(g, c, st, A, B) {
  const t = st.t, br = 1 + Math.sin(t * 1.4) * .03, R = A * .55 + B * .75;
  if (c.tail !== 'none' && c.tail !== 'puff' && c.tail !== 'stub') drawTail(g, c, [[-R * .8, -R * .55], [-R * 1.15, -R * .1], [-R * .7, 2], [R * .7, -2]], t * .2);
  g.save(); g.translate(0, -R * .8); g.scale(br, 1 / br); furBlob(g, 0, 0, R * 1.1, R * .8, c.c1, c.tex); bodyMarks(g, c, R * 1.1, R * .8); g.restore();
  const was = c.closed; c.closed = true;
  headAt(g, c, R * .55, -R * 1.02, .66, -(st.rot || 0) * (st.face || 1) + .22, t * .3, -1);
  c.closed = was;
}

// ---------------------------------------------------------------- hanging from a ledge, then pulling up (two-legged creatures)
// Origin is the grip point on the window's top corner; the wall is at +x.
function uprightHang(g, c, st, rx, ry, LL, fat, lw, legCol) {
  const t = st.t, m = st.mode, u = m === 'mantle' ? clampR(st.mantleU || 0, 0, 1) : 0, e = u * u * (3 - 2 * u);
  const bc = [-rx * .5 + e * (rx * .5 + 8), ry * .95 - e * (ry * .95 + ry * .85 + LL * .55)];
  const hs = .72, hry = 46 * c.hh * hs;
  const leg = (far) => {
    const hip = [bc[0] + (far ? -4 : 4), bc[1] + ry * .7];
    let f;
    if (m === 'hang') f = [hip[0] + 7 + Math.sin(t * 13 + (far ? 0 : 2.2)) * 6, hip[1] + LL * .85 - Math.max(0, Math.sin(t * 13 + (far ? 0 : 2.2))) * 7];
    else f = far ? [hip[0] + 4, hip[1] + LL * (.9 - .3 * e)] : [hip[0] + 12 + e * 4, Math.min(0, hip[1] + LL * (.9 - .65 * e))];
    const knee = ik2(hip, f, LL * .53, LL * .53, 1);
    limb(g, hip, knee, f, lw, lw * .92, far ? shade(legCol, -.18) : legCol);
    footPaw(g, c, f, far);
  };
  const arm = (far) => {
    const sh = [bc[0] + rx * (far ? .05 : .3), bc[1] - ry * .45];
    const hand = m === 'hang' ? [far ? -3 : 3, -2] : [6 + e * 6 + (far ? -4 : 2), -3 + e * 2];
    tube(g, line(sh, hand, 10), () => 6 * Math.sqrt(fat), far ? shade(c.hoodie || c.c1, -.18) : (c.hoodie || c.c1));
    E(g, hand[0], hand[1], 6.5, 6); fs(g, far ? shade(c.c1, -.18) : c.c1, 2);
  };
  leg(true); arm(true);
  if (c.tail !== 'none') { const tb = [bc[0] - rx * .8, bc[1] + ry * .4]; drawTail(g, c, [tb, [tb[0] - 12, tb[1] + 8], [tb[0] - 22, tb[1] + 4], [tb[0] - 24, tb[1] - 14]], t); }
  furBlob(g, bc[0], bc[1], rx, ry, c.c1, c.tex); g.save(); g.translate(bc[0], bc[1]); bodyMarks(g, c, rx, ry); g.restore();
  const hc = [bc[0] - rx * .15 + e * 8, bc[1] - ry * .78 - hry * .5];
  headAt(g, c, hc[0], hc[1], hs, -.12 + e * .12, t, st.blink);
  leg(false); arm(false);
}

// ---------------------------------------------------------------- hop
function drawHop(g, c, st) {
  if (st.mode === 'hang' || st.mode === 'mantle') { const f = clampR(c.fat, .75, 1.35); return uprightHang(g, c, st, 32 * f, 38, 20 * clampR(c.g.legs, .6, 2), f, c.legStyle === 'bird' ? 2.6 : c.legStyle === 'jointed' ? 4 : 7 * Math.sqrt(f), c.legStyle === 'bird' ? '#e8932e' : c.legStyle === 'jointed' ? mixC(c.c1, c.c3, .3) : c.c1); }
  const t = st.t, m = st.mode, fat = clampR(c.fat, .75, 1.35), rx = 32 * fat, ry = 38, LL = 20 * clampR(c.g.legs, .6, 2);
  const bounce = c.ear === 'tall' || c.tail === 'puff', stride = bounce ? 46 : 22, ph = (st.dist || 0) / stride;
  let lift = 0, sway = 0, bob = 0, legL = LL, feet = [[-3, 0], [4, 0]];
  const walking = m === 'walk';
  if (walking && bounce) { const u = fract(ph); lift = Math.sin(u * Math.PI) * 15; legL = LL * (u < .12 || u > .88 ? .72 : 1.05); feet = [[-3, -lift], [3, -lift]]; }
  else if (walking) { const a = gaitFoot(ph, 14, 5), b = gaitFoot(ph + .5, 14, 5); feet = [[a[0] - 2, a[1]], [b[0] + 2, b[1]]]; sway = Math.sin(ph * Math.PI * 2) * .08; bob = -Math.abs(Math.sin(ph * Math.PI * 2)) * 2; }
  if (m === 'climb') { const a = Math.sin(ph * Math.PI * 2); feet = [[6, -4 - a * 5], [6, -4 + a * 5]]; bob = -Math.abs(a) * 2; }
  if (m === 'slide') feet = [[4, -6], [6, -2]];
  if (m === 'thump') feet = [[-3, 0], [5, -Math.max(0, Math.sin(t * 9)) * 9]];
  if (m === 'crouch' || m === 'land') legL = LL * .6;
  if (m === 'air' || m === 'fall' || m === 'flutter') { legL = LL * .8; feet = [[-6, -LL * .3], [2, -LL * .25]]; }
  if (m === 'flutter') { feet = [[-3, Math.sin(t * 3) * 2], [4, Math.sin(t * 3 + 1) * 2]]; legL = LL; }
  if (m === 'held') { legL = LL; feet = [[-3 + Math.sin(t * 3) * 4, 0], [5 + Math.sin(t * 3 + 1.4) * 4, 0]]; }
  if (m === 'sleep' || st.sitA > .5) { legL = 2; feet = [[2, 0], [8, 0]]; }
  legL = sm(st, 'legL', legL, .06); feet = [sm(st, 'hf0', feet[0], .035), sm(st, 'hf1', feet[1], .035)];
  const by = -legL - ry * .85 + bob - lift, flap = (c.wings && (m === 'air' || m === 'climb' || m === 'slide' || m === 'fall' || m === 'flutter' || m === 'held')) ? Math.sin(t * (m === 'flutter' ? 34 : 24)) : 0;
  g.save(); g.rotate(sway);
  const legCol = c.legStyle === 'bird' ? '#e8932e' : c.legStyle === 'jointed' ? mixC(c.c1, c.c3, .3) : c.c1, lw = c.legStyle === 'bird' ? 2.6 : c.legStyle === 'jointed' ? 4 : 7 * Math.sqrt(fat);
  const hipY = by + ry * .7;
  const legDraw = (i, far) => { const hip = [far ? -5 : 5, hipY], f = feet[i]; const knee = ik2(hip, f, Math.max(4, legL * .6), Math.max(4, legL * .6), 1); limb(g, hip, knee, f, lw, lw * .9, far ? shade(legCol, -.18) : legCol); footPaw(g, c, f, far); };
  if (legL > 4) legDraw(0, true);
  const tk = clampR(c.g.tail, .5, 2.2), tb = [-rx * .85, by + ry * .3];
  if (c.tail !== 'none') drawTail(g, c, [tb, [tb[0] - 16 * tk, tb[1] + 4], [tb[0] - 28 * tk, tb[1] - 6 * tk], [tb[0] - 26 * tk, tb[1] - 30 * tk]], t);
  const arm = (far) => {
    const sh = [far ? rx * .1 : rx * .3, by - ry * .15];
    if (c.wings) { g.save(); g.translate(sh[0] - 4, sh[1]); g.scale(1.45, 1.45); g.rotate((far ? -.15 : .1) + (m === 'sleep' ? .1 : 0) - flap * .9 - (m === 'air' ? .5 : 0)); g.beginPath(); g.moveTo(0, -4); g.quadraticCurveTo(-30, 6, -12, 40); g.lineTo(-6, 32); g.lineTo(-2, 40); g.lineTo(4, 30); g.quadraticCurveTo(8, 10, 0, -4); fs(g, far ? shade(c.c1, -.3) : shade(c.c1, -.12));
      g.strokeStyle = shade(c.c1, -.42); g.lineWidth = 1.1; for (let k = 1; k < 4; k++) { g.beginPath(); g.moveTo(-2, k * 9); g.quadraticCurveTo(-10, k * 9 + 4, -12, k * 9 + 10); g.stroke(); } g.restore(); return; }
    let hand;
    if (m === 'climb' || m === 'slide') hand = [rx * 1.05, by - ry * (far ? .95 : 1.15) + (m === 'climb' ? Math.sin(ph * Math.PI * 2 + (far ? 0 : Math.PI)) * 6 : 0)];
    else if (m === 'air' || m === 'fall' || m === 'held') hand = [rx * .7 + (far ? -6 : 4), by - ry * 1.05];
    else if (m === 'sleep') hand = [rx * .55, by + ry * .35];
    else hand = [sh[0] + 4 + (walking ? Math.sin(ph * Math.PI * 2 + (far ? Math.PI : 0)) * 7 : 0), by + ry * .45];
    hand = sm(st, 'hh' + far, hand, .05);
    if (c.claws && !far) { claw(g, c, sh, [hand[0] + 6, hand[1] - 12], .55, t, 1); return; }
    tube(g, resamplePoly([sh, [(sh[0] + hand[0]) / 2 + 2, (sh[1] + hand[1]) / 2], hand], 2.5), () => 6 * Math.sqrt(fat), far ? shade(c.hoodie || c.c1, -.18) : (c.hoodie || c.c1), null, { from: .25 });
    E(g, hand[0], hand[1], 6.5, 6); fs(g, far ? shade(c.c1, -.18) : c.c1, 2);
  };
  arm(true);
  if (c.rare === 'Little wings' && !c.wings) littleWings(g, c, -rx * .2, by - ry * .4, t);
  g.save(); g.translate(0, by); const sq = m === 'land' ? 1.08 : m === 'sleep' ? 1.04 : 1; g.scale(sq, 1 / sq); furBlob(g, 0, 0, rx, ry, c.c1, c.tex); bodyMarks(g, c, rx, ry); g.restore();
  if (legL > 4) legDraw(1, false);
  arm(false);
  const NL = 4 + (clampR(c.g.neck, .9, 2.4) - 1) * 46, hs = .64, hry = 46 * c.hh * hs;
  const birdy = c.nose === 'beakbird' || c.nose === 'beak';
  let hc = [6 + (birdy && walking ? (fract(ph) < .5 ? 6 : -1) : 0), by - ry * .78 - NL - hry * .45 + (m === 'sleep' ? 12 : 0)], neckTilt = 0;
  if (NL > 18) { const r = swanNeck(g, c, [4, by - ry * .6], NL + ry * .2, 9 * Math.sqrt(fat), st, walking, ph * (bounce ? .5 : 1)); hc = [r.end[0] + 3, r.end[1] - hry * .45]; neckTilt = clampR((r.ang + Math.PI / 2) * .25, -.3, .3); }
  else if (NL > 8) neckSeg(g, c, [4, by - ry * .6], [hc[0], hc[1] + hry * .5], 9 * Math.sqrt(fat));
  const was = c.closed; if (m === 'sleep') c.closed = true;
  headAt(g, c, hc[0], hc[1], hs, -(st.rot || 0) * (st.face || 1) - sway + neckTilt + (m === 'sleep' ? (NL > 18 ? -.5 : .28) : 0), m === 'sleep' ? t * .3 : t, m === 'sleep' ? -1 : st.blink);
  c.closed = was;
  g.restore();
}

// ---------------------------------------------------------------- scuttle
function drawScuttle(g, c, st) {
  if (st.mode !== 'thread') return scuttleBody(g, c, st);
  const top = st.anchorY != null ? st.anchorY : -40 - (st.thread || 0) - (72 + 36 * (clampR(c.g.legs, .6, 2) - 1)) * .55;
  g.save(); g.translate(0, top); g.rotate(Math.sin(st.t * 1.5) * (st.swing != null ? st.swing : .16)); g.translate(0, -top); scuttleBody(g, c, st); g.restore();
}
function scuttleBody(g, c, st) {
  const t = st.t, m = st.mode, crab = c.plan === 'crab', Lg = clampR(c.g.legs, .6, 2), hs = crab ? .82 : .78;
  const hrx = 52 * c.hw * hs, hry = 46 * c.hh * hs, stride = crab ? 24 : 30, ph = (st.dist || 0) / stride;
  const walking = m === 'walk' || m === 'climb', R = 1 + (Lg - 1) * .5;
  let Hb = crab ? 30 + 24 * (Lg - 1) + hry * .55 : 72 + 36 * (Lg - 1);
  if (m === 'sleep' || m === 'thread') Hb *= .55; if (m === 'crouch' || m === 'land') Hb *= .8;
  Hb = sm(st, 'Hb', Hb, .1);
  const bob = walking ? -Math.abs(Math.sin(ph * Math.PI * 2)) * 2.2 : Math.sin(t * 2) * .8, hy = -Hb + bob;
  if (m === 'thread') { g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(0, hy - 40); g.lineTo(0, st.anchorY != null ? st.anchorY : hy - 40 - (st.thread || 0)); g.stroke(); }
  if (!crab) {
    const ay = hy - 28, arx = 60 * clampR(c.fat, .8, 1.3) * hs, ary = 50 * clampR(c.fat, .8, 1.3) * hs;
    furBlob(g, -8, ay, arx, ary, c.c1, c.tex);
    g.save(); E(g, -8, ay, arx, ary); g.clip();
    if (c.pat === 'chevrons') { g.strokeStyle = c.c2; g.lineWidth = 4.5; for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(-34 + k * 6, ay - 28 + k * 14); g.lineTo(-8, ay - 18 + k * 14); g.lineTo(18 - k * 6, ay - 28 + k * 14); g.stroke(); } }
    if (c.pat === 'spots') { g.fillStyle = c.c2; c.spots.slice(0, 5).forEach(([a, b, k]) => { E(g, -8 + a * arx * .6, ay - 16 + b * 14, 4.5 * k, 4.5 * k); g.fill(); }); }
    if (c.pat === 'bands') { g.strokeStyle = c.c2; g.lineWidth = 4; for (let k = 0; k < 3; k++) { g.beginPath(); g.ellipse(-8, ay - 26 + k * 16, arx * .8, 9, 0, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); } }
    if (c.glow) glowDots(g, c, -8, ay, arx, ary);
    g.restore();
  }
  const legCol = mixC(c.c1, c.c3, .25);
  for (let i = 3; i >= 0; i--) for (const s of [-1, 1]) {
    const hip = [s * hrx * .42, hy + hry * .3 + i * 2];
    const restX = s * (hrx + (crab ? 18 + i * 12 : 18 + i * 14) * R);
    let foot;
    if (m === 'sleep' || m === 'thread') foot = [restX * .5, m === 'thread' ? hy + hry * .9 : 0];
    else if (m === 'air' || m === 'fall') foot = [restX * 1.08, hip[1] + (crab ? 26 : 44) * R];
    else if (m === 'held') foot = [restX * .85 + Math.sin(t * 14 + i * 1.7 + s) * 6, hip[1] + (crab ? 22 : 36) * R + Math.cos(t * 14 + i) * 6];
    else if (m === 'wave' && i === 0) foot = [restX * .8, hy - 30 + Math.sin(t * 9 + s) * 8];
    else if (walking) { const f = gaitFoot(ph + (i % 2 ? .5 : 0) + (s > 0 ? .25 : 0), stride * .7, 9); foot = [restX + f[0], f[1]]; }
    else foot = [restX + Math.sin(t * 1.3 + i * 2 + s) * 1.2, 0];
    foot = sm(st, 'sc' + i + s, foot, walking ? .025 : .06);
    const D = Math.hypot(restX - hip[0], hip[1]), l = D * .64;
    const k1 = ik2(hip, foot, l, l, 1), k2 = ik2(hip, foot, l, l, -1), knee = k1[1] < k2[1] ? k1 : k2;
    const far = i % 2 === 1, col = far ? shade(legCol, -.12) : legCol;
    limb(g, hip, knee, foot, crab ? 5 : 6, crab ? 4 : 4.6, col);
    if (c.tex === 'fuzzy') { g.strokeStyle = OUT; g.lineWidth = 1; const ang = Math.atan2(foot[1] - knee[1], foot[0] - knee[0]); for (let q = 1; q < 5; q++) { const x = knee[0] + (foot[0] - knee[0]) * q / 5, y = knee[1] + (foot[1] - knee[1]) * q / 5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(ang - 1.3) * 7, y + Math.sin(ang - 1.3) * 7); g.stroke(); } }
    if (c.shoes && m !== 'sleep' && m !== 'thread') hightop(g, foot[0], foot[1] + 3, .62, c.shoeCol);
    else { E(g, foot[0], foot[1] - 1, 3.2, 2.4); fs(g, c.c3, 1.2); }
  }
  if (c.rare === 'Little wings') littleWings(g, c, 0, hy - hry, t);
  const was = c.closed; if (m === 'sleep') c.closed = true;
  headAt(g, c, 0, hy, hs, -(st.rot || 0) * (st.face || 1), m === 'sleep' ? t * .3 : t, m === 'sleep' ? -1 : st.blink);
  c.closed = was;
  if (crab && (m === 'idle' || m === 'sleep' || m === 'sit')) for (let k = 0; k < 3; k++) { const u = fract(t * .45 + k / 3); g.strokeStyle = `rgba(255,255,255,${(1 - u) * .85})`; g.lineWidth = 1.5; g.beginPath(); g.arc(10 + Math.sin(u * 6 + k) * 4, hy + hry * .15 - u * 46, 2.5 + u * 2.5, 0, TAU); g.stroke(); }
  if (crab || c.claws) for (const s of [-1, 1]) claw(g, c, [s * hrx * .7, hy + 4], [s * (hrx + 10), hy - 40 * hs - (m === 'sleep' ? -26 : 0)], (crab ? 1.05 : .7) * hs, m === 'sleep' ? 0 : t, s);
  else for (const s of [-1, 1]) { E(g, s * 11, hy + hry * .95, 7, 10); fs(g, mixC(c.c1, c.c3, .2)); }
}

// ---------------------------------------------------------------- stride: a proper two-legged walk
function drawStride(g, c, st) {
  if (st.mode === 'hang' || st.mode === 'mantle') { const f = clampR(c.fat, .75, 1.35); return uprightHang(g, c, st, 29 * f, 35, 32 * clampR(c.g.legs, .6, 2), f, c.legStyle === 'jointed' ? 4.5 : 7.5 * Math.sqrt(f), c.legStyle === 'jointed' ? mixC(c.c1, c.c3, .3) : c.c1); }
  const t = st.t, m = st.mode, fat = clampR(c.fat, .75, 1.35), rx = 31 * fat, ry = 40, LL = 32 * clampR(c.g.legs, .6, 2), l = LL * .53;
  const stride = 26 + 10 * c.g.legs, ph = (st.dist || 0) / stride, walking = m === 'walk';
  let H = LL, bob = 0, lean = 0, feet = [[-2, 0], [4, 0]], seat = false, dangle = false;
  if (walking) { const a = gaitFoot(ph, stride * .7, 7, .55), b = gaitFoot(ph + .5, stride * .7, 7, .55); feet = [[a[0], a[1]], [b[0], b[1]]]; bob = -Math.abs(Math.cos(ph * TAU)) * 2.6; lean = .06; }
  if (m === 'climb') { const a = Math.sin(ph * TAU); feet = [[6, -6 - a * 6], [6, -6 + a * 6]]; bob = -Math.abs(a) * 2; }
  if (m === 'crouch' || m === 'land') H = LL * .7;
  if (m === 'air' || m === 'fall') { H = LL * .85; feet = [[-8, -LL * .3], [6, -LL * .2]]; }
  if (m === 'held') { feet = [[-3 + Math.sin(t * 3) * 4, 0], [5 + Math.sin(t * 3 + 1.4) * 4, 0]]; }
  if (m === 'edgeSit') { seat = true; dangle = true; }
  if (m === 'sit' || m === 'sleep' || (st.sitA || 0) > .5) seat = true;
  H = sm(st, 'H', H, .08); feet = [sm(st, 'sf0', feet[0], .035), sm(st, 'sf1', feet[1], .035)];
  const by = seat ? -ry * .78 : -H - ry * .8 + bob;
  const legCol = c.legStyle === 'jointed' ? mixC(c.c1, c.c3, .3) : c.c1, lw = c.legStyle === 'jointed' ? 4.5 : 7.5 * Math.sqrt(fat);
  g.save(); g.rotate(lean);
  const legOf = (i, far) => {
    const hip = [far ? -4 : 4, seat ? -6 : by + ry * .72];
    let f = feet[i];
    if (dangle) f = [rx * .55 + 6 + (far ? -2 : 3), LL * .8 + Math.sin(t * 2.4 + (far ? 0 : 1.7)) * 5];
    else if (seat) f = [rx + 14 + (far ? -3 : 3), 0];
    const knee = ik2(hip, f, Math.max(4, l), Math.max(4, l), dangle ? 1 : 1);
    limb(g, hip, knee, f, lw, lw * .92, far ? shade(legCol, -.18) : legCol);
    if (dangle || seat) { g.save(); g.translate(f[0], f[1]); g.rotate(dangle ? -1.2 : 0); footPaw(g, c, [0, 0], far); g.restore(); } else footPaw(g, c, f, far);
  };
  legOf(0, true);
  const tk = clampR(c.g.tail, .5, 2.2), tb = [-rx * .85, by + ry * .35];
  if (c.tail !== 'none') drawTail(g, c, [tb, [tb[0] - 16 * tk, tb[1] + 4], [tb[0] - 28 * tk, tb[1] - 4 * tk], [tb[0] - 24 * tk, tb[1] - 28 * tk]], walking ? t * 2 : t);
  const arm = (far) => {
    const sh = [far ? rx * .05 : rx * .25, by - ry * .2];
    let hand;
    if (m === 'climb') hand = [rx * 1.05, by - ry * (far ? .95 : 1.15) + Math.sin(ph * TAU + (far ? 0 : Math.PI)) * 6];
    else if (m === 'air' || m === 'fall' || m === 'held') hand = [rx * .6 + (far ? -6 : 4), by - ry * 1.1];
    else if (m === 'wave' && !far) hand = [rx * 1.35 + Math.sin(t * 9) * 7, by - ry * 1.75];
    else if (seat) hand = [rx * .55 + (far ? -4 : 2), by + ry * .7];
    else hand = [sh[0] + (walking ? Math.sin(ph * TAU + (far ? 0 : Math.PI)) * 9 : 2), by + ry * .55];
    hand = sm(st, 'sh' + far, hand, .05);
    if (c.claws && !far) { claw(g, c, sh, [hand[0] + 6, hand[1] - 12], .55, t, 1); return; }
    tube(g, resamplePoly([sh, [(sh[0] + hand[0]) / 2 + 2, (sh[1] + hand[1]) / 2], hand], 2.5), () => 6 * Math.sqrt(fat), far ? shade(c.hoodie || c.c1, -.18) : (c.hoodie || c.c1), null, { from: .25 });
    E(g, hand[0], hand[1], 6.5, 6); fs(g, far ? shade(c.c1, -.18) : c.c1, 2);
  };
  arm(true);
  if (c.rare === 'Little wings') littleWings(g, c, -rx * .2, by - ry * .4, t);
  furBlob(g, 0, by, rx, ry, c.c1, c.tex); g.save(); g.translate(0, by); bodyMarks(g, c, rx, ry); g.restore();
  legOf(1, false);
  const NL = 4 + (clampR(c.g.neck, .9, 2.4) - 1) * 46, hs = .62, hry = 46 * c.hh * hs;
  let hc = [4, by - ry * .8 - NL - hry * .45 + (m === 'sleep' ? 10 : 0)], neckTilt = 0;
  if (NL > 18) { const r = swanNeck(g, c, [3, by - ry * .6], NL + ry * .2, 9 * Math.sqrt(fat), st, walking, ph); hc = [r.end[0] + 3, r.end[1] - hry * .45]; neckTilt = clampR((r.ang + Math.PI / 2) * .25, -.3, .3); }
  else if (NL > 8) neckSeg(g, c, [3, by - ry * .6], [hc[0], hc[1] + hry * .5], 9 * Math.sqrt(fat));
  const look = m === 'idle' || m === 'edgeSit' ? Math.sin(t * .6) * .1 : 0;
  const was = c.closed; if (m === 'sleep') c.closed = true;
  headAt(g, c, hc[0], hc[1], hs, -(st.rot || 0) * (st.face || 1) - lean + look + neckTilt + (m === 'sleep' ? (NL > 18 ? -.5 : .3) : 0), m === 'sleep' ? t * .3 : t, m === 'sleep' ? -1 : st.blink);
  c.closed = was;
  arm(false);
  g.restore();
}

function drawRig(g, c, st) {
  const fam = familyOf(c);
  if (fam === 'trot') drawTrot(g, c, st); else if (fam === 'hop') drawHop(g, c, st); else if (fam === 'stride') drawStride(g, c, st); else if (fam === 'scuttle') drawScuttle(g, c, st);
}

// ---------------------------------------------------------------- slither (drawn in world space along a trail)
// st.trail: [{x, y}] newest first, the path the head has taken over the surface.
// st.rot: surface rotation at the head (0 floor, -PI/2 left wall, PI/2 right wall).
function drawSlither(g, c, st, K) {
  const t = st.t, seg = c.plan === 'segment', TK = clampR(c.g.tail, .6, 2.2), BL = (seg ? 190 : 210) * TK * K;
  const tr = st.trail; if (!tr || tr.length < 2) return;
  // resample the trail every 3px
  const pts = []; let acc = 0, i = 0, carry = 0;
  pts.push({ x: tr[0].x, y: tr[0].y, s: 0 });
  for (i = 1; i < tr.length && acc < BL; i++) {
    const a = tr[i - 1], b = tr[i], d = Math.hypot(b.x - a.x, b.y - a.y); if (d < 1e-6) continue;
    let pos = 3 - carry;
    while (pos <= d && acc + pos <= BL) { const u = pos / d; pts.push({ x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u, s: acc + pos }); pos += 3; }
    carry = d - (pos - 3); acc += d;
  }
  while (pts.length > 1 && pts[pts.length - 1].s < BL - 3) { const p = pts[pts.length - 1], q = pts[pts.length - 2]; const dx = p.x - q.x, dy = p.y - q.y, d = Math.hypot(dx, dy) || 1; pts.push({ x: p.x + dx / d * 3, y: p.y + dy / d * 3, s: p.s + 3 }); }
  // surface normal along the body (pointing away from the surface)
  const W = 11 * K, odo = st.odo || 0, coil = st.coil || 0;
  const coilC = st.coilAt || [tr[0].x, tr[0].y];
  pts.forEach((p, k) => {
    const q = pts[Math.min(pts.length - 1, k + 1)], r0 = pts[Math.max(0, k - 1)];
    let tx = r0.x - q.x, ty = r0.y - q.y; const tl = Math.hypot(tx, ty) || 1; tx /= tl; ty /= tl;
    // the normal is whichever perpendicular points up/away from the surface
    let nx = ty, ny = -tx; const want = p.n || null;
    const sn = st.surfN ? st.surfN(p.x, p.y) : [0, -1]; if (nx * sn[0] + ny * sn[1] < 0) { nx = -nx; ny = -ny; }
    const u = p.s / BL, fade = Math.min(1, p.s / (18 * K));
    const z = Math.sin((p.s / K + odo) * TAU / 88) * fade;
    p.z = z; p.u = u; p.nx = nx; p.ny = ny; p.tx = tx; p.ty = ty;
    p.r = (seg ? 14 : 14) * K * (1 - u * .62) * clampR(c.fat, .8, 1.3);
    let x = p.x + nx * (z * W * .5 + p.r * .9), y = p.y + ny * (z * W * .5 + p.r * .9);
    if (coil > 0) {
      const th = u * 2.4 * TAU + .6, rr = (12 + 28 * u) * K, cx = coilC[0] + Math.cos(th) * rr, cy = coilC[1] - p.r - (1 - u) * 20 * K + Math.sin(th) * rr * .32;
      x += (cx - x) * coil; y += (cy - y) * coil; p.z = p.z * (1 - coil) + Math.sin(th) * coil;
    }
    const w = coil < .5 && st.walls && st.walls.find((q) => Math.abs(p.x - q.x) < 3.5 && p.y > q.y0 - 1 && p.y < q.y1 + 1);
    if (w) {
      const e = Math.max(0, Math.min(1, (p.y - w.y0) / (16 * K), (w.y1 - p.y) / (16 * K))), ph = p.y * TAU / (34 * K), R = 11 * K;
      const off = p.r * .9 * (1 - e) + (Math.sin(ph) * R + R * .3) * e;
      x = p.x + w.n[0] * off; y = p.y; p.z = p.z * (1 - e) + Math.cos(ph) * e; p.helix = e;
    }
    p.dx = x; p.dy = y;
  });
  const body = c.c1, belly = c.c2;
  const pass = (front) => {
    const list = pts.filter((p) => (p.z >= 0) === front);
    if (seg) {
      // centipede: little legs rippling under every plate, then the plates
      list.forEach((p, k) => { if (Math.round(p.s / 3) % 4) return; const ph = (odo / 10) - p.s / (9 * K);
        for (const sd of [-1, 1]) { const f = gaitFoot(ph + (sd > 0 ? .5 : 0), 9, 5); const base = [p.dx, p.dy];
          const foot = coil > .5 ? [p.dx + sd * (p.r + 3 * K), p.dy + p.r * .4] : [p.x + p.tx * (f[0] + sd * 2) * K - p.nx * f[1] * K, p.y + p.ty * (f[0] + sd * 2) * K - p.ny * f[1] * K];
          const knee = [(base[0] + foot[0]) / 2 + p.nx * 6 * K + sd * p.tx * 4 * K, (base[1] + foot[1]) / 2 + p.ny * 6 * K];
          limb(g, base, knee, foot, 2.2 * K * 1.6, 1.8 * K * 1.6, shade(mixC(c.c1, c.c3, .3), front ? 0 : -.2)); if (c.shoes && front) hightop(g, foot[0], foot[1] + 2 * K, .5 * K * 1.6, c.shoeCol); } });
      list.slice().reverse().forEach((p, k) => { if (Math.round(p.s / 3) % 3) return; const ang = Math.atan2(p.ty, p.tx);
        E(g, p.dx, p.dy, p.r * 1.1, p.r * .95, ang); fs(g, front ? body : shade(body, -.2), 2);
        E(g, p.dx - p.nx * p.r * .2, p.dy - p.ny * p.r * .2, p.r * .7, p.r * .45, ang); g.fillStyle = c.pat === 'bands' && (Math.round(p.s / 9) % 2) ? c.c2 : shade(body, .12); g.fill(); });
      return;
    }
    g.fillStyle = OUT; list.forEach((p) => { g.beginPath(); g.arc(p.dx, p.dy, p.r + 2.2, 0, TAU); g.fill(); });
    list.forEach((p) => { g.fillStyle = shade(body, p.z < 0 ? -.22 + p.z * .08 : p.z * .06); g.beginPath(); g.arc(p.dx, p.dy, p.r, 0, TAU); g.fill(); });
    if (front) { g.fillStyle = belly; list.forEach((p) => { g.beginPath(); g.arc(p.dx - p.nx * p.r * .45, p.dy - p.ny * p.r * .45, p.r * .5, 0, TAU); g.fill(); });
      g.fillStyle = 'rgba(255,255,255,.2)'; list.forEach((p) => { g.beginPath(); g.arc(p.dx + p.nx * p.r * .4, p.dy + p.ny * p.r * .4, p.r * .32, 0, TAU); g.fill(); });
      if (c.pat === 'scales' || c.pat === 'saddles' || c.pat === 'bands' || c.pat === 'spots') { g.fillStyle = c.c3; g.globalAlpha = .5; list.forEach((p) => { if (Math.round(p.s / 3) % 6) return; E(g, p.dx + p.nx * p.r * .3, p.dy + p.ny * p.r * .3, p.r * .55, p.r * .4, Math.atan2(p.ty, p.tx)); g.fill(); }); g.globalAlpha = 1; }
    }
  };
  if (st.windows) { g.save(); g.beginPath(); g.rect(-1e4, -1e4, 2e4, 2e4); st.windows.forEach((w) => g.rect(w.x, w.y, w.w, w.h)); g.clip('evenodd'); pass(false); g.restore(); } else pass(false);
  pass(true);
  // neck and head rise from the front of the body
  const h0 = pts[0], sleep = st.mode === 'sleep';
  const n0 = st.surfN ? st.surfN(h0.x, h0.y) : [0, -1], f0 = [-(h0.tx || 1), -(h0.ty || 0)];
  const NL = (sleep ? 8 : 26 + (clampR(c.g.neck, .9, 2.4) - 1) * 40) * K;
  const onWall = Math.abs(n0[0]) > .5, nd = onWall ? (() => { const v = [n0[0] * .5 + f0[0] * .85, n0[1] * .5 + f0[1] * .85], l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; })() : n0;
  const base = [h0.dx, h0.dy], top = [base[0] + nd[0] * NL + f0[0] * (onWall ? 0 : 8) * K, base[1] + nd[1] * NL + f0[1] * (onWall ? 0 : 8) * K];
  const neck = bez(base, [base[0] + nd[0] * NL * .5, base[1] + nd[1] * NL * .5], [top[0] - f0[0] * 4 * K, top[1] - f0[1] * 4 * K], top, 20);
  tube(g, neck, (u) => (13.5 - u * 2) * K * clampR(c.fat, .8, 1.3), body, 'rgba(255,255,255,.14)');
  g.fillStyle = belly; neck.forEach((p, k) => { if (k > 2) { g.beginPath(); g.arc(p[0] + f0[0] * 3 * K, p[1] + f0[1] * 3 * K, 4.5 * K, 0, TAU); g.fill(); } });
  if (c.hoodie && !sleep) tube(g, neck.slice(8), () => 15 * K, c.hoodie);
  if (c.claws && !sleep) for (const sd of [-1, 1]) { const p = neck[8]; claw(g, c, [p[0] + sd * 6 * K, p[1]], [p[0] + sd * 20 * K + f0[0] * 10 * K, p[1] - 14 * K], .4 * K * 1.6, t, sd); }
  const hs = .8 * K, hc = [top[0], top[1] - 46 * c.hh * hs * .45 + (sleep ? 6 * K : 0)];
  const was = c.closed; if (sleep) c.closed = true;
  headAt(g, c, hc[0], hc[1], hs, sleep ? .2 : 0, sleep ? t * .3 : t, sleep ? -1 : st.blink);
  c.closed = was;
  return { head: hc };
}

// Always hatch something wild: at least two standout traits, but the face stays sweet.
function wildScore(c) { return c.notes.length + c.quirks.length + (c.eyeCount !== 2 ? 1 : 0) + (c.rare ? 1 : 0) + (c.extraLegs ? 1 : 0) + (c.claws || c.antennae ? 1 : 0); }
function genWild(mix, seeds, theme = 'classic') {
  const s = { ...seeds };
  for (let i = 0; i < 60; i++) {
    const c = gen(mix, s, .72, theme);
    if (wildScore(c) >= 2) { c.eye = Math.min(c.eye, 1.7); return { c, seeds: { ...s } }; }
    s.shape = (s.shape + 37) % 1296; if (i % 3 === 2) s.quirks = (s.quirks + 101) % 1296; if (i % 5 === 4) s.limbs = (s.limbs + 59) % 1296;
  }
  return { c: gen(mix, s, .72, theme), seeds: s };
}
// ---------------------------------------------------------------- crawl: a centipede body, low and long, legs rippling down both sides
function trailPts(tr, BL, step) {
  const pts = [{ x: tr[0].x, y: tr[0].y, s: 0 }]; let acc = 0, carry = 0;
  for (let i = 1; i < tr.length && acc < BL; i++) {
    const a = tr[i - 1], b = tr[i], d = Math.hypot(b.x - a.x, b.y - a.y); if (d < 1e-6) continue;
    let pos = step - carry;
    while (pos <= d && acc + pos <= BL) { const u = pos / d; pts.push({ x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u, s: acc + pos }); pos += step; }
    carry = d - (pos - step); acc += d;
  }
  while (pts.length > 1 && pts[pts.length - 1].s < BL - step) { const p = pts[pts.length - 1], q = pts[pts.length - 2]; const dx = p.x - q.x, dy = p.y - q.y, d = Math.hypot(dx, dy) || 1; pts.push({ x: p.x + dx / d * step, y: p.y + dy / d * step, s: p.s + step }); }
  return pts;
}
function drawCrawl(g, c, st, K) {
  const t = st.t, tr = st.trail; if (!tr || tr.length < 2) return;
  const TK = clampR(c.g.tail, .6, 2.2), BL = 180 * TK * K, step = 9 * K, fatC = clampR(c.fat, .8, 1.25), odo = st.odo || 0, coil = st.coil || 0, sleep = st.mode === 'sleep';
  const coilC = st.coilAt || [tr[0].x, tr[0].y];
  const pts = trailPts(tr, BL, step);
  pts.forEach((p, k) => {
    const q = pts[Math.min(pts.length - 1, k + 1)], r0 = pts[Math.max(0, k - 1)];
    let tx = r0.x - q.x, ty = r0.y - q.y; const tl = Math.hypot(tx, ty) || 1; tx /= tl; ty /= tl;
    let nx = ty, ny = -tx; const sn = st.surfN ? st.surfN(p.x, p.y) : [0, -1]; if (nx * sn[0] + ny * sn[1] < 0) { nx = -nx; ny = -ny; }
    const u = p.s / BL; p.u = u; p.tx = tx; p.ty = ty; p.nx = nx; p.ny = ny;
    p.r = 14 * K * (1 - u * .4) * fatC;
    const lift = p.r * .8 + 9 * K + Math.sin(p.s / K * .2 - odo * .25) * 1.2 * K;
    let x = p.x + nx * lift, y = p.y + ny * lift;
    if (coil > 0) { const th = u * 2.2 * TAU + .4, rr = (10 + 26 * u) * K; const cx = coilC[0] + Math.cos(th) * rr, cy = coilC[1] - p.r * .8 - (1 - u) * 8 * K + Math.sin(th) * rr * .3; x += (cx - x) * coil; y += (cy - y) * coil; }
    p.dx = x; p.dy = y; p.ang = coil > .5 ? 0 : Math.atan2(ty, tx);
  });
  const legCol = mixC(c.c1, c.c3, .35);
  const legs = (far) => {
    if (coil > .6) return;
    pts.forEach((p, k) => {
      if (k === 0 || k % 2) return;
      const f = gaitFoot(odo / 7 + k * .23 + (far ? .5 : 0), 8, 5, .55);
      const base = [p.dx + p.tx * (far ? 2 : -2) * K, p.dy + p.ty * (far ? 2 : -2) * K];
      const fx = -f[0] * K * 1.4 + (far ? 4 : -4) * K;
      const foot = [p.x + p.tx * fx - p.nx * f[1] * K, p.y + p.ty * fx - p.ny * f[1] * K];
      const kx = fx * .5 + (far ? 7 : -7) * K, kh = p.r * .35 + 2 * K - f[1] * K * .5;
      const knee = [p.dx + p.tx * kx + p.nx * kh, p.dy + p.ty * kx + p.ny * kh];
      limb(g, base, knee, foot, 1.5 * K * 1.7, 1.15 * K * 1.7, far ? shade(legCol, -.25) : legCol);
      if (c.shoes && !far && k % 2 === 0) hightop(g, foot[0], foot[1] + 2 * K, .3 * K * 1.7, c.shoeCol);
    });
  };
  legs(true);
  // tail prongs
  { const p = pts[pts.length - 1]; for (const sd of [-1, 1]) { const e = [p.dx - p.tx * 16 * K + p.nx * (sd * 4 + 6) * K, p.dy - p.ty * 16 * K + p.ny * (sd * 4 + 6) * K + Math.sin(t * 3 + sd) * K]; g.strokeStyle = OUT; g.lineWidth = 4.5 * K * 1.6; g.lineCap = 'round'; g.beginPath(); g.moveTo(p.dx, p.dy); g.quadraticCurveTo(p.dx - p.tx * 10 * K, p.dy - p.ty * 10 * K, e[0], e[1]); g.stroke(); g.strokeStyle = c.c3; g.lineWidth = 2.5 * K * 1.6; g.stroke(); } }
  for (let k = pts.length - 1; k >= 0; k--) { const p = pts[k];
    E(g, p.dx, p.dy, p.r * 1.15, p.r * .82, p.ang); fs(g, c.c1, 2);
    E(g, p.dx + p.nx * p.r * .1, p.dy + p.ny * p.r * .1, p.r * .78, p.r * .5, p.ang); g.fillStyle = c.pat === 'bands' && k % 2 ? c.c2 : shade(c.c1, .14); g.fill();
    g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 1.6; g.beginPath(); g.ellipse(p.dx, p.dy, p.r * .9, p.r * .62, p.ang, Math.PI * 1.15, Math.PI * 1.5); g.stroke();
    if (c.glow && k % 3 === 0) glowDots(g, c, p.dx, p.dy, p.r, p.r * .7); }
  legs(false);
  // head, low and forward, with long feelers
  const h = pts[0], sn = st.surfN ? st.surfN(h.x, h.y) : [0, -1], fw = [h.tx, h.ty];
  const NL = (sleep ? 2 : 10 + (clampR(c.g.neck, .9, 2.4) - 1) * 30) * K;
  const hs = .34 * K, hry = 46 * c.hh * hs, hc = [h.dx + sn[0] * (NL + hry * .3) + fw[0] * 8 * K, h.dy + sn[1] * (NL + hry * .3) + fw[1] * 8 * K];
  neckSeg(g, c, [h.dx, h.dy], [hc[0], hc[1]], 9 * K);
  if (!c.antennae && !sleep) for (const sd of [-1, 1]) { const tip = [hc[0] + fw[0] * 34 * K + sn[0] * (16 + sd * 6) * K, hc[1] + fw[1] * 34 * K + sn[1] * (16 + sd * 6) * K + Math.sin(t * 6 + sd) * 2 * K]; g.strokeStyle = OUT; g.lineWidth = 3 * K * 1.4; g.lineCap = 'round'; g.beginPath(); g.moveTo(hc[0], hc[1] - hry * .6); g.quadraticCurveTo(hc[0] + fw[0] * 10 * K + sn[0] * 24 * K, hc[1] - hry * .6 + sn[1] * 24 * K, tip[0], tip[1]); g.stroke(); g.strokeStyle = c.c3; g.lineWidth = 1.6 * K * 1.4; g.stroke(); }
  if (c.claws && !sleep) for (const sd of [-1, 1]) claw(g, c, [hc[0] + sd * 8 * K, hc[1] + hry * .6], [hc[0] + sd * 20 * K + fw[0] * 12 * K, hc[1] + hry * .2], .4 * K * 1.6, t, sd);
  const was = c.closed; if (sleep) c.closed = true;
  headAt(g, c, hc[0], hc[1], hs, sleep ? .2 : 0, sleep ? t * .3 : t, sleep ? -1 : st.blink);
  c.closed = was;
  return { head: hc };
}
window.PPC = { familyOf, drawCrawl, headAt, drawHat, genWild, wildScore, drawRig, drawSlither,  ANIMALS, ORDER, GROUPS, THEMES, THEME_KEYS, RARES, QUIRKS, gen, grow, drawCreature, fitOf, sky, egg, codeOf, parseCode, mulberry, hashStr,
  fromCode(code, day) { const p = parseCode(code || ''); if (!p) return null; const c = gen(p.mix, p.seeds, p.wild, p.theme); return day == null ? c : grow(c, day); } };
})();
