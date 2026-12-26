/* The restaurant (3D, three.js r160): the room, its decorations, the clients and the chef.
   Every client is built from round shapes by CLIENTS below; the same models are photographed for the sticker album. */
window.CLIENTS = {
  tom: { n: 'Tom', t: 'h', skin: '#f2c199', hair: '#d9762b', cut: 'court', top: '#3b82f0', legs: '#2f3f7a', small: 1, v: 1.12 },
  rosalie: { n: 'Rosalie', t: 'h', skin: '#8a5534', hair: '#2a1a1a', cut: 'boules', top: '#ff7ac0', legs: '#7a4fd0', small: 1, v: 1.15 },
  gaston: { n: 'Papi Gaston', t: 'h', skin: '#efc4a4', hair: '#e8e8ee', cut: 'papi', top: '#3f8f5f', legs: '#6b5540', extra: 'moustache', v: .88 },
  lulu: { n: 'Mamie Lulu', t: 'h', skin: '#d9a279', hair: '#cfc4e8', cut: 'chignon', top: '#a65fd6', legs: '#a65fd6', extra: 'lunettes', v: 1.02 },
  minou: { n: 'Minou le chat', t: 'a', fur: '#f59a3a', belly: '#ffe3bd', ears: 'pointe', tail: 'long', nose: '#ff7a9a', v: 1.14 },
  barnabe: { n: 'Barnabé l’ours', t: 'a', fur: '#8a5a38', belly: '#e0b98c', ears: 'rond', tail: 'pompon', nose: '#3a2320', v: .86 },
  lapinou: { n: 'Lapinou', t: 'a', fur: '#f1eef8', belly: '#ffd6e6', ears: 'lapin', tail: 'pompon', nose: '#ff7a9a', small: 1, v: 1.16 },
  panda: { n: 'Madame Panda', t: 'a', fur: '#fbfbff', belly: '#fbfbff', ears: 'rond', dark: '#35304a', tail: 'pompon', nose: '#2a2338', v: .98 },
  grenouille: { n: 'Rainette', t: 'a', fur: '#4cc04a', belly: '#d9f7b0', ears: 'yeux', tail: '', nose: '', v: 1.08 },
  gluglu: { n: 'Gluglu', t: 's', c: '#ff5fb8', c2: '#ffb3dc', top: 'antennes', v: 1.22, slime: 1 },
  blobi: { n: 'Blobi', t: 's', c: '#35b6f2', c2: '#b8ecff', top: 'cornes', eyes: 1, v: .92, slime: 1 },
  pikou: { n: 'Pikou', t: 's', c: '#ffb52e', c2: '#ffe9a8', top: 'pics', eyes: 3, v: 1.18, slime: 1 },
  mochi: { n: 'Mochi', t: 's', c: '#a071f5', c2: '#e0ccff', top: 'feuille', v: 1.12, slime: 1 },
  perle: { n: 'Princesse Perle', t: 'h', skin: '#c98d62', hair: '#5a2d1a', cut: 'long', top: '#ff9ad0', legs: '#ff9ad0', dress: 1, extra: 'couronne', v: 1.12 },
  moustache: { n: 'Capitaine Moustache', t: 'h', skin: '#e8b48c', hair: '#2b1a14', cut: 'court', top: '#c42b36', legs: '#2b2440', extra: 'pirate', v: .87 },
  nova: { n: 'Nova l’astronaute', t: 'h', skin: '#a56a43', hair: '#1f1622', cut: 'court', top: '#f4f6ff', legs: '#dfe4f5', extra: 'casque', v: 1.05 },
  prunelle: { n: 'Prunelle la sorcière', t: 'h', skin: '#f0cba8', hair: '#6a2fb0', cut: 'long', top: '#4a2a8a', legs: '#4a2a8a', dress: 1, extra: 'sorciere', v: 1.08 },
  roi: { n: 'Le roi Slime', t: 's', c: '#7be026', c2: '#dcff9a', top: 'couronne', v: .85, slime: 1, rare: 1, big: 1 },
  boulon: { n: 'Boulon le robot', t: 'r', c: '#9fb4c8', v: .95, rare: 1 },
  licorne: { n: 'Étincelle la licorne', t: 'a', fur: '#fff4fb', belly: '#ffe0f2', ears: 'pointe', tail: 'arc', nose: '#ff9ac8', horn: 1, v: 1.2, rare: 1 },
  fantome: { n: 'Bouh le fantôme', t: 's', c: '#eef0ff', c2: '#ffffff', top: '', ghost: 1, v: 1.05, rare: 1 }
};
window.Salle = function (G) {
if (!window.THREE) return null;
const T = THREE, cv = document.getElementById('salle'), TAU = Math.PI * 2, INK = '#2b1240', lerp = (a, b, t) => a + (b - a) * t, V = (x, y, z) => new T.Vector3(x, y, z);
let R; try { R = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' }) } catch { return null }
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
R.setClearColor('#101a3a', 1);
const scene = new T.Scene(), cam = new T.PerspectiveCamera(38, 1, .1, 60); scene.add(new T.HemisphereLight('#fff6ea', '#b06a8a', 2.1)); const sun = new T.DirectionalLight('#fff', 1.7); sun.position.set(-3, 7, 6); scene.add(sun);
const ramp = new T.DataTexture(new Uint8Array([150, 215, 255, 255]), 4, 1, T.RedFormat); ramp.minFilter = ramp.magFilter = T.NearestFilter; ramp.needsUpdate = true;
const mats = {}; const M = (c, own) => own ? new T.MeshToonMaterial({ color: c, gradientMap: ramp }) : mats[c] ||= new T.MeshToonMaterial({ color: c, gradientMap: ramp }), flat = {}, F = c => flat[c] ||= new T.MeshBasicMaterial({ color: c });
const SPH = new T.SphereGeometry(1, 24, 18), LOW = new T.SphereGeometry(1, 12, 9), BOX = new T.BoxGeometry(1, 1, 1), CYL = new T.CylinderGeometry(1, 1, 1, 44), CONE = new T.ConeGeometry(1, 1, 20), TOR = new T.TorusGeometry(1, .16, 8, 26), SMILE = new T.TorusGeometry(1, .17, 6, 14, Math.PI), hull = new T.MeshBasicMaterial({ color: INK, side: T.BackSide });
const add = (p, g, c, x = 0, y = 0, z = 0, sx = 1, sy = sx, sz = sx, rx = 0, ry = 0, rz = 0) => { const m = new T.Mesh(g, typeof c === 'string' ? M(c) : c); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.rotation.set(rx, ry, rz); p.add(m); return m };
const line = (m, k = .035) => { const o = new T.Mesh(m.geometry, hull); o.position.copy(m.position); o.rotation.copy(m.rotation); o.scale.set(m.scale.x + k, m.scale.y + k, m.scale.z + k); m.parent.add(o); return m };   // cartoon outline
const paint = (w, h, f, rep) => { const k = document.createElement('canvas'); k.width = w; k.height = h; f(k.getContext('2d')); const t = new T.CanvasTexture(k); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; if (rep) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(...rep) } return t };

/* ---------- faces and bodies ---------- */
function face(h, r, o = {}) {                                                          // h: head group, r: head radius
  const n = o.eyes || 2, y = o.y ?? .02, big = o.big || 1; const xs = n === 1 ? [0] : n === 3 ? [-.42, 0, .42] : [-.36, .36]; h.lids = [];
  for (const [i, x] of xs.entries()) { const s = r * (n === 1 ? .3 : .15) * big, yy = r * (y + (n === 3 && i === 1 ? .28 : 0)), z = Math.sqrt(Math.max(.1, 1 - x * x - y * y)) * r * (o.z || 1); if (o.white || n !== 2) add(h, SPH, '#ffffff', x * r, yy, z * .93, s * 1.45, s * 1.6, s * .8); const e = add(h, SPH, F(INK), x * r, yy, z * .98 + (o.white || n !== 2 ? s * .55 : 0), s, s * 1.25, s * .5); add(h, LOW, F('#ffffff'), x * r + s * .3, yy + s * .45, e.position.z + s * .45, s * .34, s * .4, s * .2); h.lids.push(e) }
  const m = add(h, SMILE, F(INK), 0, r * (o.my ?? -.3), r * (o.mz ?? .9) * (o.z || 1), r * .2, r * .17, r * .2, .2, 0, Math.PI); h.mouth = m;
  if (o.blush !== 0) for (const s of [-1, 1]) add(h, LOW, F(o.blush || '#ff8fa8'), s * r * .6, r * (y - .28), r * .74 * (o.bz || o.z || 1), r * .15, r * .09, r * .06, 0, s * .6);
}
const HAIR = {
  court(h, c, r) { add(h, SPH, c, 0, r * .2, -r * .12, r * 1.07, r * .98, r * 1.03); if (!h.wrap) for (const x of [-.5, -.1, .35]) add(h, LOW, c, x * r, r * .82, r * .52, r * .32, r * .24, r * .26, 0, 0, x) },
  boules(h, c, r) { HAIR.court(h, c, r); for (const s of [-1, 1]) add(h, SPH, c, s * r * .82, r * .82, -r * .1, r * .42) },
  papi(h, c, r) { for (const s of [-1, 1]) add(h, SPH, c, s * r * .92, -r * .05, -r * .15, r * .26, r * .36, r * .42) },
  chignon(h, c, r) { HAIR.court(h, c, r); add(h, SPH, c, 0, r * 1.22, -r * .2, r * .42) },
  long(h, c, r) { HAIR.court(h, c, r); add(h, SPH, c, 0, -r * .35, -r * .5, r * 1.1, r * 1.35, r * .62); for (const s of [-1, 1]) add(h, SPH, c, s * r * .95, -r * .4, -r * .02, r * .24, r * .85, r * .3) },
  couettes(h, c, r) { HAIR.court(h, c, r); for (const s of [-1, 1]) { add(h, SPH, '#ff5fb8', s * r * 1.02, r * .1, -r * .15, r * .15); add(h, SPH, c, s * r * 1.22, -r * .35, -r * .15, r * .28, r * .6, r * .28, 0, 0, s * .25) } },
  boucles(h, c, r) { add(h, SPH, c, 0, r * .18, -r * .22, r * 1.12, r * 1.08, r * 1.02); for (let i = 0; i < 17; i++) { const a = i / 17 * TAU; if (h.wrap && Math.sin(a) > .1) continue; add(h, LOW, c, Math.cos(a) * r * 1.02, r * .16 + Math.abs(Math.sin(a * 2.5)) * r * .1 + (Math.sin(a) < 0 ? -r * .3 : r * .5), Math.sin(a) * r * (Math.sin(a) > 0 ? .62 : .8), r * .34) } if (!h.wrap) for (let i = 0; i < 6; i++) add(h, LOW, c, (i - 2.5) * r * .36, r * .98, r * (.2 - Math.abs(i - 2.5) * .08), r * .34); for (const s of [-1, 1]) for (const y of [-.1, -.5]) add(h, LOW, c, s * r * .98, y * r, -r * .18, r * .34) }
};
const crown = (h, y, r) => { const g = '#ffd12e'; add(h, CYL, g, 0, y, 0, r, r * .5, r); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; add(h, CONE, g, Math.cos(a) * r * .86, y + r * .5, Math.sin(a) * r * .86, r * .26, r * .6, r * .26); add(h, LOW, i % 2 ? '#ff4f7d' : '#35b6f2', Math.cos(a + .45) * r, y, Math.sin(a + .45) * r, r * .13) } };
const HATS = {
  toque(h, r) { const y = r * .92; add(h, CYL, '#ffffff', 0, y, -r * .05, r * .72, r * .5, r * .72); line(add(h, SPH, '#ffffff', 0, y + r * .55, -r * .05, r * .82, r * .52, r * .82), .03); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; add(h, LOW, '#ffffff', Math.cos(a) * r * .52, y + r * .62, Math.sin(a) * r * .52 - r * .05, r * .42) } },
  bandana(h, r) { add(h, SPH, '#e8322b', 0, r * .4, -r * .06, r * 1.16, r * .86, r * 1.14); for (let i = 0; i < 9; i++) { const a = i * 1.1; add(h, LOW, '#ffffff', Math.cos(a) * r * [1.02, .84, .55][i % 3], r * (.7 + [0, .22, .43][i % 3]), Math.sin(a) * r * [1, .82, .54][i % 3] - r * .06, r * .1) } for (const s of [-1, 1]) add(h, LOW, '#e8322b', s * r * .3, r * .3, -r * 1.25, r * .34, r * .16, r * .14, 0, 0, s * .5) },
  noeud(h, r) { for (const s of [-1, 1]) line(add(h, SPH, '#ff4fa8', s * r * .42, r * 1.12, r * .12, r * .42, r * .3, r * .2, 0, 0, s * .35), .025); add(h, SPH, '#ffc2e2', 0, r * 1.1, r * .2, r * .17) },
  casquette(h, r) { add(h, SPH, '#35b6f2', 0, r * .42, -r * .06, r * 1.12, r * .8, r * 1.12); add(h, CYL, '#1f7fc4', 0, r * .52, r * .95, r * .72, r * .09, r * .62); const p = add(h, CYL, '#ffd257', 0, r * .88, r * .88, r * .26, r * .07, r * .26, 1); for (const x of [-.09, .1]) add(h, LOW, '#e8322b', x * r, r * (.92 + x), r * .95, r * .07) },
  chat(h, r) { add(h, TOR, '#3a2f55', 0, r * .1, 0, r * 1.06, r * 1.06, r * .6); for (const s of [-1, 1]) { add(h, CONE, '#3a2f55', s * r * .62, r * 1.16, 0, r * .36, r * .66, r * .22, 0, 0, -s * .35); add(h, CONE, '#ff9ac8', s * r * .61, r * 1.1, r * .1, r * .2, r * .42, r * .16, 0, 0, -s * .35) } },
  couronne(h, r) { crown(h, r * 1.05, r * .62) },
  slime(h, r) { line(add(h, SPH, '#7be026', 0, r * .55, -r * .06, r * 1.12, r * .82, r * 1.12), .03); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + .2, l = [.5, .22, .38][i % 3]; if (Math.sin(a) > .5) { add(h, LOW, '#7be026', Math.cos(a) * r * 1.02, r * .52, Math.sin(a) * r * 1.0, r * .19, r * .26, r * .15); continue } add(h, LOW, '#7be026', Math.cos(a) * r * 1.02, r * (.45 - l * .5), Math.sin(a) * r * 1.02 - r * .06, r * .2, r * (.25 + l), r * .17) } for (const s of [-1, 1]) { add(h, LOW, F(INK), s * r * .24, r * 1.12, r * .82, r * .08, r * .11, r * .06) } add(h, LOW, '#dcff9a', -r * .45, r * 1.12, r * .45, r * .18, r * .1, r * .1) }
};
function human(o) {
  const g = new T.Group(), b = new T.Group(), h = new T.Group(), k = o.small ? .86 : 1, r = .5; g.add(b); const top = o.chef ? '#ffffff' : o.top;
  g.legs = [-1, 1].map(s => { const l = new T.Group(); l.position.set(s * .17, .42, 0); add(l, CYL, o.legs, 0, -.17, 0, .13, .36, .13); add(l, SPH, o.shoes || '#3a2f55', 0, -.36, .06, .15, .1, .21); g.add(l); return l });
  line(add(b, SPH, o.dress ? o.top : top, 0, .72, 0, o.dress ? .46 : .37, .44, .33)); if (o.dress) line(add(b, CONE, o.top, 0, .5, 0, .58, .72, .5));
  if (o.chef) { const a = M(o.apron, 1); add(b, SPH, a, 0, .66, .07, .335, .4, .3); add(b, BOX, a, 0, .92, .27, .3, .2, .06, -.3); add(b, BOX, '#fff6e0', 0, .6, .365, .26, .14, .03); if (o.rainbow) ['#ff4f5e', '#ffb52e', '#ffe14a', '#4fd06a', '#35b6f2'].forEach((c, i) => add(b, SPH, c, 0, .86 - i * .1, .085, .325 - Math.abs(i - 2) * .02, .055, .3)); if (o.bubbles) for (const [x, y, s] of [[-.17, .78, .06], [.15, .46, .07], [.18, .82, .045], [-.14, .46, .05]]) add(b, LOW, '#dcff9a', x, y, .33, s) }
  g.arms = [-1, 1].map(s => { const a = new T.Group(); a.position.set(s * .36, .95, 0); add(a, SPH, top, s * .05, -.16, .02, .13, .27, .13); add(a, SPH, o.glove || o.skin, s * .07, -.4, .04, .115); a.rotation.z = s * .25; b.add(a); return a });
  h.position.y = 1.52; b.add(h); line(add(h, SPH, o.skin, 0, 0, 0, r, r * .95, r * .93)); for (const s of [-1, 1]) add(h, LOW, o.skin, s * r * .98, -.02, 0, .1, .12, .08);
  h.wrap = ['bandana', 'casquette', 'slime'].includes(o.hat); HAIR[o.cut]?.(h, o.hair, r); face(h, r, { y: -.04 }); add(h, LOW, o.skin, 0, -.08, r * .95, .055, .05, .05);
  if (o.extra === 'moustache' || o.extra === 'pirate') for (const s of [-1, 1]) add(h, LOW, o.extra === 'pirate' ? o.hair : '#f4f4f8', s * .13, -.13, .46, .17, .065, .06, 0, 0, -s * .3);
  if (o.extra === 'lunettes' || o.glasses) { const col = o.glasses === 'coeur' ? '#ff4f7d' : o.glasses === 'etoile' ? '#ffb52e' : '#7a3fb0'; for (const s of [-1, 1]) add(h, TOR, col, s * .19, -.01, .47, .13, .13, .2, 0, s * .3); add(h, BOX, col, 0, 0, .5, .1, .03, .03); if (o.glasses) for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + Math.PI / 2; add(h, LOW, col, s * .19 + Math.cos(a) * .16, -.01 + Math.sin(a) * .16, .47, .045) } }
  if (o.extra === 'couronne') crown(h, .5, .26);
  if (o.extra === 'pirate') { line(add(h, SPH, '#2b2440', 0, .42, 0, .66, .24, .44)); add(h, SPH, '#2b2440', 0, .56, 0, .4, .3, .34); add(h, LOW, F('#fff'), 0, .53, .38, .1, .09, .04); for (const s of [-1, 1]) add(h, BOX, F('#fff'), 0, .44, .43, .24, .03, .02, 0, 0, s * .5); add(h, LOW, F(INK), .19, -.02, .5, .14, .13, .05); add(h, BOX, F(INK), 0, .12, .5, .9, .035, .03, 0, 0, -.32) }
  if (o.extra === 'casque') { const m = new T.MeshBasicMaterial({ color: '#bfe8ff', transparent: true, opacity: .24, depthWrite: false }); add(h, SPH, m, 0, .02, 0, .7); add(h, TOR, '#ff8a2e', 0, -.44, 0, .42, .42, .7, Math.PI / 2); add(b, BOX, '#c9d2ea', 0, .82, -.36, .5, .6, .24); add(b, LOW, '#ff4f5e', -.12, .82, .31, .05); add(b, LOW, '#35b6f2', .02, .82, .325, .05); add(h, LOW, '#ffd12e', .3, .72, 0, .07) }
  if (o.extra === 'sorciere') { add(h, CYL, '#33205f', 0, .47, 0, .82, .05, .82); line(add(h, CONE, '#33205f', 0, .95, -.03, .46, 1, .46, -.12, 0, .12)); add(h, CYL, '#ff8a2e', 0, .55, 0, .47, .12, .47) }
  if (o.hat) HATS[o.hat]?.(h, r); g.scale.setScalar(k); g.head = h; g.body = b; return g;
}
function animal(o) {
  const g = new T.Group(), b = new T.Group(), h = new T.Group(), r = .52, lim = o.dark || o.fur; g.add(b);
  g.legs = [-1, 1].map(s => { const l = new T.Group(); l.position.set(s * .2, .36, 0); add(l, SPH, lim, 0, -.14, 0, .16, .24, .17); add(l, SPH, lim, 0, -.3, .08, .16, .1, .22); g.add(l); return l });
  line(add(b, SPH, o.fur, 0, .68, 0, .42, .46, .38)); add(b, SPH, o.belly, 0, .64, .1, .31, .36, .31);
  g.arms = [-1, 1].map(s => { const a = new T.Group(); a.position.set(s * .38, .92, 0); add(a, SPH, lim, s * .05, -.2, .03, .13, .29, .14); a.rotation.z = s * .3; b.add(a); return a });
  h.position.y = 1.46; b.add(h); line(add(h, SPH, o.fur, 0, 0, 0, r * 1.05, r * .93, r * .92));
  if (o.ears === 'yeux') { for (const s of [-1, 1]) { add(h, SPH, o.fur, s * .26, .4, .08, .2); add(h, SPH, '#ffffff', s * .26, .43, .15, .16); add(h, SPH, F(INK), s * .26, .43, .27, .08, .1, .06) } add(h, SMILE, F(INK), 0, -.02, .46, .26, .16, .2, .2, 0, Math.PI); for (const s of [-1, 1]) add(h, LOW, F('#ff8fa8'), s * .36, -.08, .36, .08, .05, .04, 0, s * .6); h.lids = [] }
  else {
    if (o.dark) for (const s of [-1, 1]) add(h, SPH, o.dark, s * .2, 0, .36, .14, .17, .12, 0, 0, s * .4); face(h, r, { y: 0, my: -.42, mz: .92, white: o.dark ? 1 : 0, big: o.dark ? .75 : 1 }); if (!o.dark) add(h, SPH, o.belly, 0, -.15, .4, .21, .15, .12); else add(h, SPH, '#ffffff', 0, -.15, .4, .2, .13, .12); h.mouth.position.z = .52; add(h, SPH, o.nose, 0, -.07, .52, .07, .055, .05);
    for (const s of [-1, 1]) { if (o.ears === 'pointe') { add(h, CONE, o.fur, s * .32, .5, 0, .19, .38, .13, 0, 0, -s * .3); add(h, CONE, o.nose, s * .32, .47, .06, .1, .24, .09, 0, 0, -s * .3) } else if (o.ears === 'rond') { add(h, SPH, o.dark || o.fur, s * .38, .4, 0, .19, .19, .12); if (!o.dark) add(h, SPH, o.belly, s * .38, .4, .07, .11, .11, .08) } else { add(h, SPH, o.fur, s * .19, .78, -.02, .13, .44, .1, 0, 0, -s * .16); add(h, SPH, '#ff9ac8', s * .19, .78, .05, .07, .32, .06, 0, 0, -s * .16) } }
  }
  if (o.horn) { add(h, CONE, '#ffd12e', 0, .68, .2, .1, .52, .1, .25); ['#ff5fb8', '#a071f5', '#35b6f2', '#7be026'].forEach((c, i) => add(h, SPH, c, (i - 1.5) * .05, .5 - i * .24, -.4 + (i ? -.05 : .1), .22, .2, .2)) }
  if (o.tail === 'long') { for (let i = 0; i < 6; i++) add(b, LOW, o.fur, .1 + i * .07, .42 + i * i * .028, -.36 - i * .05, .1) } if (o.tail === 'pompon') add(b, SPH, o.belly, 0, .5, -.4, .16); if (o.tail === 'arc') ['#ff5fb8', '#ffb52e', '#7be026', '#35b6f2', '#a071f5'].forEach((c, i) => add(b, SPH, c, (i - 2) * .07, .45, -.45, .07, .3, .1, .5, 0, (i - 2) * .12));
  g.scale.setScalar(o.small ? .9 : 1.04); g.head = h; g.body = b; return g;
}
const goo = {}; function gooGeo(ghost) {                                                 // a soft drop, wide at the bottom
  const k = ghost ? 'g' : 's'; if (goo[k]) return goo[k]; const g = new T.SphereGeometry(1, 32, 24), p = g.attributes.position; for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const a = Math.atan2(z, x), w = y < 0 ? 1 + .22 * -y : 1 - .1 * y; if (y < -.35) { const f = (-.35 - y) / .65; y = ghost ? -.75 - .3 * f - .13 * f * Math.sin(a * 6) : -.72 + -.08 * f; const e = ghost ? .96 : 1.12 + .1 * Math.sin(a * 5 + 1) * f; const q = Math.hypot(x, z) || 1; const rr = f > .85 ? q : Math.max(q, .93); x = x / q * rr * e; z = z / q * rr * e } else { x *= w; z *= w } p.setXYZ(i, x, y, z) } g.computeVertexNormals(); return goo[k] = g;
}
function squish(o) {
  const g = new T.Group(), b = new T.Group(), h = new T.Group(), r = o.big ? .82 : .68; g.add(b); b.add(h); h.position.y = o.ghost ? .98 : r * .82; const geo = gooGeo(o.ghost), body = line(add(h, geo, M(o.c, 1), 0, 0, 0, r, r * 1.05, r * .9), .04); g.skin = body.material;
  add(h, SPH, F(o.c2), -r * .42, r * .62, r * .55, r * .17, r * .1, r * .08, -.4, -.5, .6); add(h, LOW, F(o.c2), -r * .62, r * .36, r * .62, r * .06, r * .07, r * .04); face(h, r, { eyes: o.eyes, y: .08, my: -.2, mz: 1.07, z: .92, big: 1.15, bz: 1.22, blush: o.ghost ? '#c9b8ff' : 0 });
  g.arms = [-1, 1].map(s => { const a = new T.Group(); a.position.set(s * r * .95, -r * .1, r * .2); add(a, SPH, g.skin, s * r * .1, -r * .1, 0, r * .19, r * .27, r * .19); a.rotation.z = s * .5; h.add(a); return a }); g.legs = [];
  const y = r * 1.02; if (o.top === 'antennes') for (const s of [-1, 1]) { add(h, CYL, g.skin, s * r * .3, y + .1, 0, .035, .36, .035, 0, 0, -s * .3); add(h, SPH, o.c2, s * r * .38, y + .32, 0, .11) } if (o.top === 'cornes') for (const s of [-1, 1]) add(h, CONE, o.c2, s * r * .46, y - .02, 0, .13, .4, .13, 0, 0, -s * .35);
  if (o.top === 'pics') for (let i = 0; i < 5; i++) add(h, CONE, '#ff6b3d', (i - 2) * r * .3, y + .08 - Math.abs(i - 2) * .09, 0, .11, .34, .11, 0, 0, -(i - 2) * .28); if (o.top === 'feuille') { add(h, CYL, '#2f9a3a', 0, y + .06, 0, .035, .24, .035); for (const s of [-1, 1]) add(h, SPH, '#4fd06a', s * .16, y + .2, 0, .17, .06, .1, 0, 0, s * .35) } if (o.top === 'couronne') crown(h, y + .06, .34);
  if (o.ghost) { g.skin.transparent = true; g.skin.opacity = .9; g.float = .12 } g.head = h; g.body = b; g.goo = 1; return g;
}
function robot(o) {
  const g = new T.Group(), b = new T.Group(), h = new T.Group(); g.add(b); g.legs = [-1, 1].map(s => { const l = new T.Group(); l.position.set(s * .2, .4, 0); add(l, CYL, '#6b7d94', 0, -.14, 0, .07, .34, .07); add(l, BOX, '#ff8a2e', 0, -.33, .06, .22, .12, .32); g.add(l); return l });
  line(add(b, BOX, o.c, 0, .74, 0, .72, .66, .5), .05); add(b, BOX, '#2b3a55', 0, .8, .26, .44, .28, .03); ['#ff4f5e', '#ffd12e', '#7be026'].forEach((c, i) => add(b, LOW, F(c), (i - 1) * .13, .8, .29, .05)); g.arms = [-1, 1].map(s => { const a = new T.Group(); a.position.set(s * .42, .98, 0); add(a, CYL, '#6b7d94', s * .05, -.2, 0, .06, .4, .06); add(a, SPH, '#ff8a2e', s * .05, -.44, 0, .12); a.rotation.z = s * .3; b.add(a); return a });
  h.position.y = 1.5; b.add(h); add(h, CYL, '#6b7d94', 0, -.4, 0, .1, .2, .1); line(add(h, BOX, o.c, 0, 0, 0, .96, .72, .64), .05); add(h, BOX, '#152238', 0, .02, .32, .78, .5, .03); for (const s of [-1, 1]) { add(h, SPH, F('#6ff0ff'), s * .19, .08, .35, .1, .12, .03); add(h, CYL, '#ff8a2e', s * .52, 0, 0, .13, .1, .13, 0, 0, Math.PI / 2) } h.mouth = add(h, SMILE, F('#6ff0ff'), 0, -.07, .35, .14, .1, .1, 0, 0, Math.PI); add(h, CYL, '#6b7d94', 0, .48, 0, .025, .24, .025); add(h, SPH, F('#ff4f5e'), 0, .64, 0, .09); h.lids = []; g.head = h; g.body = b; return g;
}
const make = o => ({ h: human, a: animal, s: squish, r: robot })[o.t](o);
const SHADOW = new T.MeshBasicMaterial({ color: '#2b1240', transparent: true, opacity: .2, depthWrite: false }), DISC = new T.CircleGeometry(1, 48);

/* ---------- the room ---------- */
const room = new T.Group(), deco = new T.Group(); scene.add(room, deco); let floorM, wallM, wall2;
const FLOORS = { damier: ['#fff4ee', '#f0635a'], menthe: ['#eafff6', '#3fc9a5'], bonbon: ['#fff0f8', '#c48af5'], nuit: ['#4b4fa8', '#2a2c6e'] }, WALLS = { bleu: ['#2a93b0', '#1c6f89'], rose: ['#ff9ac4', '#e8679f'], soleil: ['#ffcf57', '#f09a2e'], slime: ['#a4e860', '#5fb82a'] };
{
  floorM = new T.MeshToonMaterial({ gradientMap: ramp }); wallM = new T.MeshToonMaterial({ gradientMap: ramp }); wall2 = new T.MeshToonMaterial({ gradientMap: ramp });
  const f = new T.Mesh(new T.PlaneGeometry(22, 16), floorM); f.rotation.x = -Math.PI / 2; f.position.set(0, 0, 2); room.add(f);
  const w = (x, z, l, ry) => { add(room, BOX, wallM, x, 7, z, l, 12, .2, 0, ry); add(room, BOX, wall2, x, .55, z, l, 1.1, .3, 0, ry); add(room, BOX, '#fff6e6', x, 1.12, z, l, .12, .38, 0, ry) }; w(0, -4.1, 22, 0); w(-8.2, 1, 12, Math.PI / 2); w(8.2, 1, 12, Math.PI / 2);
  // door, window, and the kitchen hatch
  add(room, BOX, '#7a3a1e', -5.2, 1.5, -3.95, 2, 3.1, .2); add(room, BOX, '#ffb52e', -5.2, 1.4, -3.86, 1.66, 2.8, .16); add(room, SPH, '#ffffff', -4.6, 1.3, -3.72, .09); const pane = add(room, CYL, F('#bfeaff'), -5.2, 2.05, -3.77, .48, .04, .48, Math.PI / 2); add(room, TOR, '#7a3a1e', -5.2, 2.05, -3.75, .5, .5, .5);
  for (let i = 0; i < 6; i++) add(room, BOX, i % 2 ? '#ffffff' : '#ef4b4b', -6.2 + i * .4, 3.35, -3.6, .4, .1, .9, .5);
  add(room, BOX, '#fff6e6', -.7, 2.75, -3.98, 3.3, 2.1, .12); add(room, BOX, new T.MeshBasicMaterial({ map: paint(256, 160, g => { const s = g.createLinearGradient(0, 0, 0, 160); s.addColorStop(0, '#4b7df0'); s.addColorStop(1, '#ffd0a8'); g.fillStyle = s; g.fillRect(0, 0, 256, 160); g.fillStyle = '#fff'; for (const [x, y] of [[50, 40], [66, 34], [84, 42], [190, 28], [204, 34]]) { g.beginPath(); g.ellipse(x, y, 18, 11, 0, 0, TAU); g.fill() } g.fillStyle = '#7a4fd0'; for (const [x, w, h] of [[0, 40, 60], [46, 30, 84], [82, 46, 52], [136, 34, 92], [176, 40, 62], [222, 34, 80]]) { g.fillRect(x, 160 - h, w, h); g.fillStyle = '#ffe98a'; for (let j = 0; j < h / 18 - 1; j++) for (let i = 0; i < w / 14 - 1; i++) if ((i * 3 + j * 5 + x) % 4) g.fillRect(x + 6 + i * 13, 166 - h + j * 18, 6, 8); g.fillStyle = '#7a4fd0' } }) }), -.7, 2.75, -3.9, 3, 1.8, .06); add(room, BOX, '#fff6e6', -.7, 2.75, -3.85, .1, 1.8, .06);
  add(room, BOX, '#fff6e6', 4.7, 2.3, -3.95, 4, 2.5, .16); add(room, BOX, F('#ffcf7a'), 4.7, 2.3, -3.87, 3.6, 2.1, .06); add(room, BOX, '#c98242', 4.7, .62, -3.3, 4.2, 1.24, 1.1); add(room, BOX, '#fff2f7', 4.7, 1.28, -3.25, 4.4, .12, 1.3); for (let i = 0; i < 4; i++) { add(room, CYL, F('#9aa7b8'), 3.4 + i * .85, 2.85 + i % 2 * .1, -3.78, .22, .04, .22, Math.PI / 2); add(room, BOX, F('#5a3b3b'), 3.4 + i * .85, 3.2 + i % 2 * .1, -3.78, .06, .4, .03) } add(room, SPH, '#ffd12e', 3.1, 1.42, -2.9, .15, .12, .15);
  // the sign, in dripping slime letters
  const sign = new T.Mesh(new T.PlaneGeometry(5.6, 2.1), new T.MeshBasicMaterial({ transparent: true })); sign.position.set(-.7, 5.05, -3.45); room.add(sign); const draw = () => { sign.material.map = paint(1024, 384, g => { g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; const put = (t, y, size, c, hi) => { g.font = size + 'px Chango, sans-serif'; g.lineWidth = 34; g.strokeStyle = INK; g.strokeText(t, 512, y); return () => { g.font = size + 'px Chango, sans-serif'; g.lineWidth = 12; g.strokeStyle = c; g.strokeText(t, 512, y); g.fillStyle = c; g.fillText(t, 512, y); g.save(); g.beginPath(); g.rect(0, y - size * .42, 1024, size * .2); g.clip(); g.fillStyle = hi; g.fillText(t, 512, y); g.restore() } };
    const a = put('PIZZERIA', 66, 84, '#ffd12e', '#fff3a8'), b = put('SLIME', 206, 172, '#7be026', '#e6ffb0'), w = g.measureText('SLIME').width / 2, D = [[-.86, 60], [-.6, 34], [-.34, 82], [-.06, 44], [.2, 70], [.46, 38], [.72, 88], [.92, 46]]; for (const [x, l] of D) { g.fillStyle = INK; g.beginPath(); g.roundRect(512 + x * w - 21, 230, 42, l + 56, 21); g.fill() } a(); b(); for (const [x, l] of D) { g.fillStyle = '#7be026'; g.beginPath(); g.roundRect(512 + x * w - 11, 236, 22, l + 38, 11); g.fill() } }); sign.material.needsUpdate = true }; draw(); document.fonts?.load('118px Chango').then(draw).catch(() => {});
}
function table(x, z, k = 1) { const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(k); add(g, CYL, '#7a3a1e', 0, .45, 0, .12, .9, .12); add(g, CYL, '#7a3a1e', 0, .05, 0, .5, .08, .5); add(g, CYL, '#ffffff', 0, .92, 0, 1.05, .1, 1.05); add(g, CYL, '#ef4b4b', 0, .85, 0, 1.12, .1, 1.12); const s = new T.Mesh(DISC, SHADOW); s.rotation.x = -Math.PI / 2; s.position.y = .012; s.scale.setScalar(1.2); g.add(s); for (const c of [[0, -1.25]]) { add(g, CYL, '#ffb52e', c[0], .5, c[1], .44, .1, .44); add(g, CYL, '#7a3a1e', c[0], .25, c[1], .07, .5, .07) } room.add(g); return g }
const TABLES = [{ x: 0, z: 1.5 }, { x: -4.3, z: -.3 }, { x: 4.4, z: -.3 }]; TABLES.forEach(t => t.g = table(t.x, t.z)); const DOOR = V(-5.2, 0, -3.2), PASS = V(4.6, 0, -1.9);

const DECO = {
  guirlande(g) { const c = ['#ff4f5e', '#ffd12e', '#7be026', '#35b6f2', '#ff5fb8']; for (let i = 0; i <= 26; i++) { const x = -7.6 + i * .585, y = 5.55 - .5 * Math.abs(Math.sin(i / 26 * Math.PI * 4)); const m = add(g, LOW, new T.MeshBasicMaterial({ color: c[i % 5] }), x, y, -3.7, .11, .15, .11); (g.blink ||= []).push(m) } },
  plantes(g) { for (const [x, z] of [[-7.2, -2.6], [7.3, 1.4]]) { add(g, CYL, '#ff8a2e', x, .4, z, .42, .8, .42); for (let i = 0; i < 9; i++) { const a = i * 2.4; add(g, SPH, i % 2 ? '#2fae3e' : '#4fd06a', x + Math.cos(a) * .4, 1.2 + i % 3 * .32, z + Math.sin(a) * .4, .16, .52, .1, Math.sin(a) * .6, 0, -Math.cos(a) * .6) } } },
  tableaux(g) { for (const [x, y, k] of [[-3.15, 3.2, 'tomate'], [2.05, 3.3, 'bulle']]) { add(g, BOX, '#ffd12e', x, y, -3.93, 1.05, 1.05, .1); add(g, BOX, new T.MeshBasicMaterial({ map: paint(128, 128, q => { q.fillStyle = '#7a4fd0'; q.fillRect(0, 0, 128, 128); q.fillStyle = '#e6a552'; q.beginPath(); q.arc(64, 64, 50, 0, TAU); q.fill(); q.fillStyle = k === 'bulle' ? '#86dd2a' : '#ffd257'; q.beginPath(); q.arc(64, 64, 42, 0, TAU); q.fill(); for (const [a, b] of [[44, 44], [82, 50], [62, 84]]) q.drawImage(G.sprite(k), a - 18, b - 18, 36, 36) }) }), x, y, -3.86, .86, .86, .06) } },
  tapis(g) { ['#7a4fd0', '#ffd12e', '#ff5fb8', '#7a4fd0'].forEach((c, i) => { const m = new T.Mesh(DISC, F(c)); m.rotation.x = -Math.PI / 2; m.position.set(0, .004 + i * .002, 1.4); m.scale.set(3.1 - i * .3, 2.5 - i * .26, 1); g.add(m) }) },
  ballons(g) { const c = ['#ff4f5e', '#35b6f2', '#ffd12e', '#7be026']; g.sway = c.map((k, i) => { const b = new T.Group(); b.position.set(-2.75 + i * .42, 0, -3.2 - i % 2 * .2); add(b, LOW, F('#ffffff'), 0, 1.2, 0, .015, 1.2, .015); add(b, SPH, k, 0, 2.7 + i % 2 * .4, 0, .32, .4, .32); g.add(b); return b }) },
  aquarium(g) { const x = 6.9, z = -1.2; add(g, BOX, '#7a3a1e', x, .5, z, 1.7, 1, .9); add(g, BOX, new T.MeshBasicMaterial({ color: '#4fc4f5', transparent: true, opacity: .55, depthWrite: false }), x, 1.6, z, 1.6, 1.15, .8); add(g, BOX, '#ffd12e', x, 1.05, z, 1.68, .1, .88); g.fish = ['#ff8a2e', '#ff5fb8', '#7be026'].map((c, i) => { const f = new T.Group(); add(f, SPH, c, 0, 0, 0, .16, .12, .08); add(f, CONE, c, -.18, 0, 0, .1, .14, .04, 0, 0, -Math.PI / 2); add(f, LOW, F(INK), .08, .03, .07, .025); f.position.set(x, 1.35 + i * .25, z); f.o = i; g.add(f); return f }) },
  jukebox(g) { const x = 2.1, z = -3.2; add(g, BOX, '#e8322b', x, .9, z, 1.1, 1.8, .7); add(g, CYL, '#ffd12e', x, 1.8, z, .55, .7, .55, Math.PI / 2); add(g, CYL, F('#ff9ae0'), x, 1.8, z + .06, .42, .7, .42, Math.PI / 2); for (let i = 0; i < 4; i++) add(g, BOX, F(['#7be026', '#35b6f2', '#ffd12e', '#ff5fb8'][i]), x - .33 + i * .22, .75, z + .37, .12, .8, .04) },
  boule(g) { const t = paint(64, 32, q => { for (let j = 0; j < 8; j++) for (let i = 0; i < 16; i++) { q.fillStyle = ['#ffffff', '#c9d6ff', '#8fa0e0', '#ffd0f0', '#b8fff0'][(i * 3 + j * 7) % 5]; q.fillRect(i * 4, j * 4, 3.6, 3.6) } }); add(g, CYL, F('#8a8fb0'), 3.5, 6.6, -1.6, .02, 3, .02); g.ball = add(g, SPH, new T.MeshBasicMaterial({ map: t }), 3.5, 4.75, -1.6, .5); g.spots = Array.from({ length: 12 }, (_, i) => { const m = new T.Mesh(DISC, new T.MeshBasicMaterial({ color: ['#fff6a8', '#ff9ae0', '#9af0ff'][i % 3], transparent: true, opacity: .4, depthWrite: false })); m.position.set(0, 3, -3.6); m.scale.setScalar(.16); g.add(m); return m }) },
  fontaine(g) { const x = -6.9, z = 1.2; add(g, CYL, '#a071f5', x, .3, z, .95, .6, .95); add(g, CYL, '#7be026', x, .6, z, .82, .06, .82); add(g, CYL, '#a071f5', x, 1, z, .16, .9, .16); add(g, CYL, '#a071f5', x, 1.42, z, .5, .14, .5); add(g, SPH, '#7be026', x, 1.5, z, .44, .2, .44); g.drops = Array.from({ length: 9 }, (_, i) => { const m = add(g, LOW, '#a5f552', x, 1.4, z, .09); m.o = i; return m }); g.cx = x; g.cz = z }
};
const shown = {};
function decorate(use) {
  for (const k in DECO) { const want = use.deco.includes(k); if (want && !shown[k]) { const g = new T.Group(); DECO[k](g); shown[k] = g; deco.add(g) } if (shown[k]) shown[k].visible = want }
  const [a, b] = FLOORS[use.sol] || FLOORS.damier; floorM.map?.dispose(); floorM.map = paint(128, 128, g => { g.fillStyle = a; g.fillRect(0, 0, 128, 128); g.fillStyle = b; g.fillRect(0, 0, 64, 64); g.fillRect(64, 64, 64, 64) }, [11, 8]); floorM.needsUpdate = true; const w = WALLS[use.mur] || WALLS.bleu; wallM.color.set(w[0]); wall2.color.set(w[1]);
}

/* ---------- people who move ---------- */
const actors = new Set();
function actor(o, p) { const g = new T.Group(), m = make(o), s = new T.Mesh(DISC, SHADOW); s.rotation.x = -Math.PI / 2; s.position.y = .015; s.scale.setScalar(.5); g.add(m, s); g.position.copy(p); scene.add(g); const a = { g, m, o, path: [], t: Math.random() * 9, sit: 0, sitTo: 0, face: 0, happy: 0, fx: '' }; actors.add(a); return a }
const drop = a => { if (!a) return; actors.delete(a); scene.remove(a.g); a.pz && scene.remove(a.pz); a.g.traverse(m => { if (m.material && !Object.values(mats).includes(m.material) && !Object.values(flat).includes(m.material) && m.material !== hull && m.material !== SHADOW) m.material.dispose() }) };
const walk = (a, pts, speed = 3) => new Promise(ok => { a.path = pts.map(p => p.clone()); a.speed = speed; a.sitTo = 0; a.done?.(); a.done = ok });
let chef, client = null, sides = [null, null], mode = 'menu', time = 0, last = 0, raf = 0, on = false, camP = V(0, 3.4, 11), camL = V(0, 1.8, 0), look = null, hurry = 1;
const chefOpts = l => ({ t: 'h', chef: 1, skin: l.peau, hair: l.cheveux, cut: l.coupe, top: '#ffffff', legs: '#3b4a8a', apron: { rouge: '#e8322b', bleu: '#35a0f2', violet: '#8a4fe0', arc: '#ff9ac4', slime: '#7be026' }[l.tablier] || '#e8322b', rainbow: l.tablier === 'arc', bubbles: l.tablier === 'slime', hat: l.chapeau, glasses: l.lunettes });
function dress(l) { look = l; const p = chef ? chef.g.position.clone() : PASS.clone(), f = chef?.face || 0; if (chef) drop(chef); chef = actor(chefOpts(l), p); chef.face = f }

function animate(a, dt) {
  a.t += dt; const g = a.g, m = a.m; let moving = false;
  if (a.path.length) { const p = a.path[0], dx = p.x - g.position.x, dz = p.z - g.position.z, d = Math.hypot(dx, dz), s = a.speed * dt * hurry; moving = true; a.face = Math.atan2(dx, dz); if (d <= s) { g.position.x = p.x; g.position.z = p.z; a.path.shift(); if (!a.path.length) { a.face = 0; const f = a.done; a.done = null; f?.() } } else { g.position.x += dx / d * s; g.position.z += dz / d * s } }
  let df = (a.face - g.rotation.y) % TAU; if (df > Math.PI) df -= TAU; if (df < -Math.PI) df += TAU; g.rotation.y += df * Math.min(1, dt * 9); a.sit += (a.sitTo - a.sit) * Math.min(1, dt * 7);
  const w = Math.sin(a.t * 11), hop = moving ? Math.abs(w) * (m.goo ? .32 : .09) : 0; a.happy = Math.max(0, a.happy - dt); const joy = a.happy > 0 && !calm ? Math.abs(Math.sin(a.t * 9)) * .28 : 0; let y = hop + joy + a.sit * (m.goo ? .8 : .24) + (m.float ? .12 + .08 * Math.sin(a.t * 2) : 0);
  for (const [i, l] of m.legs.entries()) l.rotation.x = moving ? (i ? w : -w) * .8 : -a.sit * 1.35; for (const [i, r] of (m.arms || []).entries()) { const s = i ? 1 : -1; r.rotation.x = a.carry ? -1.45 : moving ? (i ? -w : w) * .6 : -a.sit * .5; r.rotation.z = a.happy > 0 ? s * (2.3 + .3 * Math.sin(a.t * 14)) : a.carry ? -s * .1 : s * .28 }
  const br = calm ? 0 : Math.sin(a.t * 2.6); if (m.goo) { const q = moving ? w * .1 : br * .035 + joy * .3; m.body.scale.set(1 - q * .6, 1 + q, 1 - q * .6) } else m.body.scale.y = 1 + br * .008; m.head.rotation.z = calm ? 0 : Math.sin(a.t * 1.3) * .05; const blink = a.t % 3.7 < .13 ? .12 : 1; for (const e of m.head.lids || []) { e.userData.y ||= e.scale.y; e.scale.y = e.userData.y * blink }
  if (a.talk > 0) { a.talk -= dt; if (m.head.mouth) { m.head.mouth.userData.y ||= m.head.mouth.scale.y; m.head.mouth.scale.y = m.head.mouth.userData.y * (1 + .5 * Math.abs(Math.sin(a.t * 13))) } } else if (m.head.mouth?.userData.y) m.head.mouth.scale.y = m.head.mouth.userData.y;
  if (a.fx) { a.fxT = (a.fxT || 0) + dt; const k = Math.min(1, a.fxT * 1.4); if (a.fx === 'bond') y += Math.abs(Math.sin(a.fxT * 6)) * .75 * k; if (a.fx === 'vole') { y += k * (.75 + .18 * Math.sin(a.fxT * 2)); m.rotation.z = Math.sin(a.fxT * 1.6) * .3 } if (a.fx === 'vert' && !a.green && k > .3) { a.green = 1; const seen = new Map; a.m.traverse(q => { if (q.material?.isMeshToonMaterial) { if (!seen.has(q.material)) { const n = q.material.clone(); n.color.lerp(new T.Color('#7be026'), .78); seen.set(q.material, n) } q.material = seen.get(q.material) } }) } }
  m.position.y = y; if (a.pz) { a.pz.position.y = 1.02 }
}
const plate = tex => { const g = new T.Group(); add(g, CYL, '#fdfdff', 0, -.02, 0, .78, .04, .78); const m = new T.Mesh(DISC, new T.MeshBasicMaterial({ map: tex, transparent: true })); m.rotation.x = -Math.PI / 2; m.position.y = .02; m.scale.setScalar(.8); g.add(m); g.tex = m; return g };
const WIDE = { p: V(0, 3.7, 12.4), l: V(0, 1.75, -1) }, NEAR = { p: V(.42, 2.75, 7.7), l: V(.42, 1.42, .6) };
let halt = 0, turn = 0, slow = .016, late = 0, quality = 1;
function frame(t) {
  if (!on) return; raf = requestAnimationFrame(frame); const dt = Math.min(.05, (t - last) / 1000 || 0); last = t; time += dt; tick(dt); R.render(scene, cam); if (dt > 0) { slow += (dt - slow) * .05; if (slow > .038 && quality > .55 && ++late > 30) { quality *= .8; late = 0; slow = .02; resize(); R.render(scene, cam) } }
}
function tick(dt) {
  for (const a of actors) animate(a, dt); const tall = cam.aspect < 1, v = mode === 'menu' ? WIDE : mode === 'chef' ? { p: V(chef.g.position.x + (tall ? 0 : 1.15), 1.75 + (tall ? -.6 : 0), chef.g.position.z + (tall ? 7 : 4.9)), l: V(chef.g.position.x + (tall ? 0 : 1.15), 1.15 + (tall ? -.6 : 0), chef.g.position.z) } : NEAR, k = 1 - Math.pow(halt ? 0 : .03, dt || .016); halt = 0;
  if (tall && v === NEAR) { v.p.x = v.l.x = 0 } else NEAR.p.x = NEAR.l.x = .42; const far = mode === 'chef' ? 1 : tall ? 1.32 : 1, sway = calm || mode === 'chef' ? 0 : Math.sin(time * .35) * (mode === 'menu' ? .5 : .12); camP.lerp(V(v.p.x + sway, v.p.y * (far > 1 ? 1.12 : 1), v.p.z * far), k); camL.lerp(V(v.l.x, v.l.y + (tall && mode !== 'chef' ? .1 : 0), v.l.z), k); cam.position.copy(camP); cam.lookAt(camL);
  const s = shown; if (s.guirlande?.visible) s.guirlande.blink.forEach((m, i) => m.scale.setScalar(calm ? .12 : .1 + .04 * Math.sin(time * 4 + i * 1.7))); if (s.ballons?.visible) s.ballons.sway.forEach((b, i) => b.rotation.z = Math.sin(time * 1.2 + i) * .05); if (s.aquarium?.visible) s.aquarium.fish.forEach(f => { const q = time * .8 + f.o * 2; f.position.x = 6.9 + Math.sin(q) * .52; f.rotation.y = Math.cos(q) > 0 ? 0 : Math.PI });
  if (s.boule?.visible) { s.boule.ball.rotation.y = time * .8; s.boule.spots.forEach((m, i) => { const a = time * .4 + i * .52; m.position.set(Math.sin(a) * 7.4, 2 + (i * 1.3 % 3.2), -3.62) }) } if (s.fontaine?.visible) s.fontaine.drops.forEach(d => { const q = (time * .9 + d.o / 9) % 1, a = d.o * 2.4; d.position.set(s.fontaine.cx + Math.cos(a) * (.1 + q * .62), 1.6 + q * 1.1 - q * q * 2.1, s.fontaine.cz + Math.sin(a) * (.1 + q * .62)) });
  for (const c of coins) { c.t += dt; c.m.rotation.y += dt * 9; c.m.position.y = c.y + 1.7 * c.t * (1.7 - c.t); c.m.position.x = c.x + c.vx * c.t; c.m.visible = c.t < 1.5 } coins = coins.filter(c => c.t < 1.5 || (scene.remove(c.m), false));
}
let coins = []; function rain(n) { for (let i = 0; i < n; i++) { const m = add(scene, CYL, '#ffd12e', (Math.random() - .5) * 1.2, 1.3, 2.1, .1, .03, .1, Math.PI / 2); coins.push({ m, t: -i * .07, x: m.position.x, y: 1.25, vx: (Math.random() - .5) * 1.8 }) } }
function resize() { const w = innerWidth, h = innerHeight; R.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5) * quality); R.setSize(w, h, false); cam.aspect = w / h; cam.fov = w < h ? 46 : w / h < 1.3 ? 42 : 36; cam.updateProjectionMatrix() }

/* ---------- pictures: album stickers and the chef behind the kitchen counter ---------- */
const shots = {};
function shot(o, w, h, y, z, key, pose) {
  if (key && shots[key]) return shots[key]; const s = new T.Scene(), k = new T.PerspectiveCamera(30, w / h, .1, 30), m = make(o); s.add(new T.HemisphereLight('#fff6ea', '#b06a8a', 2.1)); const l = new T.DirectionalLight('#fff', 1.7); l.position.set(-3, 5, 6); s.add(l, m); m.rotation.y = pose === 'joie' ? 0 : -.2; m.arms?.forEach((a, i) => { const q = i ? 1 : -1; if (pose === 'joie') a.rotation.z = q * 2.5; else if (pose === 'table') { a.rotation.x = -.9; a.rotation.z = q * .2 } }); k.position.set(0, y + .25, z); k.lookAt(0, y, 0); const u = develop(s, k, w, h); if (key) shots[key] = u; return u;
}
function photo(k) { const s = new T.Scene(), g = new T.Group(), c = new T.PerspectiveCamera(28, 220 / 200, .1, 80); DECO[k](g); s.add(new T.HemisphereLight('#fff6ea', '#b06a8a', 2.1), g); const l = new T.DirectionalLight('#fff', 1.7); l.position.set(-3, 5, 6); s.add(l); if (k === 'plantes' || k === 'guirlande') g.children.slice(k === 'plantes' ? 10 : 9).forEach(m => m.visible = false), g.children.filter(m => !m.visible).forEach(m => g.remove(m)); if (g.spots) g.spots.forEach(m => m.visible = false); if (k === 'boule') g.children[0].visible = false; g.updateMatrixWorld(true); const b = new T.Box3(); g.traverse(m => m.isMesh && m.visible && b.expandByObject(m)); const q = b.getCenter(V(0, 0, 0)), z = b.getSize(V(0, 0, 0)), d = Math.max(z.y, z.x / 1.1) * 2.15 + z.z / 2; c.position.set(q.x + d * .12, q.y + d * (k === 'tapis' ? 1.1 : .22), q.z + d); c.lookAt(q); return develop(s, c, 220, 200) }
function develop(s, k, w, h) {
  const size = R.getSize(new T.Vector2()), pr = R.getPixelRatio(), rt = new T.WebGLRenderTarget(w, h, { samples: 4 }); R.setRenderTarget(rt); R.setClearColor('#000', 0); R.clear(); R.render(s, k); const px = new Uint8Array(w * h * 4); R.readRenderTargetPixels(rt, 0, 0, w, h, px); R.setRenderTarget(null); R.setClearColor('#101a3a', 1); rt.dispose();
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), im = g.createImageData(w, h), gam = v => { v /= 255; return 255 * (v <= .0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - .055) }, lut = Uint8Array.from({ length: 256 }, (_, i) => gam(i)); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const a = ((h - 1 - j) * w + i) * 4, b = (j * w + i) * 4; for (let q = 0; q < 3; q++) im.data[b + q] = lut[px[a + q]]; im.data[b + 3] = px[a + 3] } g.putImageData(im, 0, 0); return c.toDataURL();
}
resize();
return {
  resize, decorate, dress, rain, FLOORS, WALLS, get client() { return client }, get mode() { return mode }, set mode(v) { mode = v }, snap() { halt = 1; tick(.016) }, hurry(v) { hurry = v ? 3 : 1 },
  show(v) { on = v; cv.style.visibility = v ? '' : 'hidden'; cancelAnimationFrame(raf); if (v) { last = performance.now(); raf = requestAnimationFrame(frame) } },
  step(n = 1) { for (let i = 0; i < n; i++) { time += .03; tick(.03) } R.render(scene, cam) },
  sticker: id => shot(CLIENTS[id], 220, 240, CLIENTS[id].t === 's' ? .85 : 1.12, CLIENTS[id].t === 's' ? 4.1 : 4.9, id), portrait: (l, pose) => shot(chefOpts(l), 360, 480, 1.35, 4.4, null, pose),
  async enter(id) {                                                                    // the one before moves to a side table
    if (client) {
      const old = client, i = turn++ % 2, s = TABLES[i + 1], gone = sides[i]; client = null; old.m.rotation.z = 0; if (old.fx !== 'vert') old.fx = '';
      if (gone) { if (gone.pz) { scene.remove(gone.pz); gone.pz = null } walk(gone, [V(s.x * .8, 0, -2.4), V(DOOR.x + 1, 0, -2.2), DOOR]).then(() => drop(gone)) }
      sides[i] = old; walk(old, [V(s.x * .5, 0, -.7), V(s.x, 0, s.z - 1.2)], 3.4).then(() => { old.sitTo = 1; old.happy = 1 }); if (old.pz) old.pz.position.set(s.x, 1.02, s.z + .1);
    }
    const a = client = actor(CLIENTS[id], DOOR); await walk(a, [V(-3, 0, -1.9), V(-1.2, 0, -.6), V(0, 0, .35)], 3.1); a.sitTo = 1;
  },
  talk(s) { if (client) client.talk = s }, happy(s = 2) { if (client) client.happy = s; chef.happy = s }, effect(k) { if (client) { client.fx = k; client.fxT = 0; client.sitTo = k === 'bond' || k === 'vole' ? 0 : client.sitTo } },
  async serve(pic) { const tex = new T.CanvasTexture(pic); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4; const p = plate(tex); if (client.pz) { scene.remove(client.pz); client.pz = null } chef.g.position.set(-3.8, 0, 1.3); chef.carry = 1; p.position.set(0, .95, .62); chef.g.add(p); await walk(chef, [V(-1.72, 0, 1.75)], 3); chef.g.remove(p); chef.carry = 0; chef.face = .4; p.position.set(0, 1.02, 1.62); scene.add(p); client.pz = p },
  chefHome() { chef.carry = 0; chef.path = []; chef.g.position.copy(PASS); chef.face = 0; chef.happy = 0 }, chefFront() { chef.path = []; chef.g.position.set(1.95, 0, 1.6); chef.face = -.2 },
  chefStage(quiet) { chef.path = []; chef.g.position.set(0, 0, 3.7); chef.face = 0; if (!quiet) chef.g.rotation.y = -1.2 },
  thing(k) { return shots['d-' + k] ||= photo(k) },
  clear() { if (client) drop(client); client = null; sides.forEach(drop); sides = [null, null]; for (const a of [...actors]) if (a !== chef) drop(a) },
  crowd(ids) { this.clear(); ids.slice(0, 3).forEach((id, i) => { const s = TABLES[i], a = actor(CLIENTS[id], V(s.x, 0, s.z - 1.15)); a.sit = a.sitTo = 1; if (i) sides[i - 1] = a; else client = a }) }
};
};
