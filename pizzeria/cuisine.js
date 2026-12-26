/* The kitchen (2D): dough, sauce, cheese, toppings, oven, slices.
   A pizza P is plain data plus two small canvases (sauce, cheese), so the finished one can be shown on the 3D table and corrected later.
   Coordinates on the pizza go from -1 to 1. G is the bridge to the game: {sfx, say, change, chef}. */
window.Cuisine = function (G) {
const cv = document.getElementById('cuisine'), c = cv.getContext('2d'), TAU = Math.PI * 2, INK = '#2b1240';
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t, rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const mix = (a, b, t) => { const p = h => h[0] === '#' ? [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)) : h.match(/\d+/g).map(Number), x = p(a), y = p(b); return `rgb(${x.map((v, i) => Math.round(lerp(v, y[i], t))).join()})` };
const mk = (w, h = w) => { const k = document.createElement('canvas'); k.width = w; k.height = h; return k };
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- ingredients: each drawing fits in a circle of radius 50 ---------- */
const E = (g, x, y, a, b, f, r = 0, s) => { g.beginPath(); g.ellipse(x, y, a, b, r, 0, TAU); if (f) { g.fillStyle = f; g.fill() } if (s) { g.strokeStyle = s; g.stroke() } };
const P2 = (g, d, f, s) => { const p = new Path2D(d); if (f) { g.fillStyle = f; g.fill(p) } if (s) { g.strokeStyle = s; g.stroke(p) } };
const DRAW = {
  tomate(g) { E(g, 0, 0, 44, 43, '#e8322b', 0, INK); E(g, 0, 0, 34, 33, '#ff6a4d'); for (let i = 0; i < 3; i++) { g.save(); g.rotate(i * TAU / 3); P2(g, 'M0 -6C-20 -12 -18 -30 0 -30S20 -12 0 -6z', '#d3201f'); E(g, -6, -20, 2.6, 4, '#ffe08a', .4); E(g, 6, -20, 2.6, 4, '#ffe08a', -.4); E(g, 0, -14, 2.4, 3.6, '#ffe08a'); g.restore() } },
  olive(g) { g.lineWidth = 6; E(g, 0, 0, 38, 36, '#3b2a55', 0, INK); E(g, 0, 0, 15, 14, '#c9473b', 0, INK); g.lineWidth = 6; g.lineCap = 'round'; P2(g, 'M-26 -8Q-22 -24 -6 -27', null, '#8d78b8') },
  champi(g) { P2(g, 'M-13 2L-15 34Q0 46 15 34L13 2z', '#fff4df', INK); P2(g, 'M-44 6C-46 -26 -22 -42 0 -42S46 -26 44 6C44 18 26 16 18 6 8 14 -8 14 -18 6 -26 16 -44 18 -44 6z', '#e9cfae', INK); P2(g, 'M-28 -10Q-20 -28 -2 -30', null, '#fff') },
  poivron(g) { g.lineWidth = 15; const p = 'M0 -36C14 -50 40 -38 36 -14 48 6 36 34 14 30 4 42 -10 40 -16 30 -40 34 -46 8 -36 -12 -42 -36 -14 -50 0 -36z'; g.lineWidth = 19; P2(g, p, null, INK); g.lineWidth = 11; P2(g, p, null, '#2fae3e'); g.lineWidth = 3; P2(g, 'M-33 -14C-38 -32 -16 -44 0 -34', null, '#a4ee8c') },
  mais(g) { for (const [x, y, r] of [[-22, -14, .3], [8, -26, -.4], [28, 2, .8], [-8, 8, 0], [-30, 20, -.5], [14, 28, .5]]) { g.save(); g.translate(x, y); g.rotate(r); P2(g, 'M-11 8C-14 -8 -6 -14 0 -14S14 -8 11 8Q0 15 -11 8z', '#ffd21f', INK); E(g, -3, -4, 3, 4, '#fff6b8'); g.restore() } },
  oignon(g) { for (const [r, s] of [[38, 7], [23, 6]]) { g.lineWidth = s + 7; E(g, 0, 0, r, r * .94, null, 0, INK); g.lineWidth = s; E(g, 0, 0, r, r * .94, null, 0, '#c65fc0'); g.lineWidth = 2.5; E(g, 0, 0, r - 1, r * .94 - 1, null, 0, '#ffe3fb') } },
  ananas(g) { P2(g, 'M-38 -24Q0 -46 38 -24L20 30Q0 40 -20 30z', '#ffd83d', INK); g.lineWidth = 4; P2(g, 'M-14 -26L-8 26M14 -26L8 26M-27 0Q0 -10 27 0', null, '#e59a14') },
  basilic(g) { P2(g, 'M-44 20C-44 -20 -8 -44 42 -34 40 14 4 44 -44 20z', '#36b34a', INK); g.lineWidth = 4; P2(g, 'M-40 18Q-6 4 34 -28M-16 8L-14 -14M2 -4L8 -24M-8 6L6 22M8 -8L24 6', null, '#1c7d35') },
  poulet(g) { P2(g, 'M-40 6C-44 -20 -20 -32 0 -26 22 -38 46 -16 38 8 34 32 8 30 -4 26 -24 36 -38 26 -40 6z', '#e8a45c', INK); g.lineWidth = 6; g.lineCap = 'round'; P2(g, 'M-24 -10L-8 12M-4 -16L12 8M16 -18L28 0', null, '#a65a26') },
  crevette(g) { P2(g, 'M34 -30C0 -48 -44 -26 -40 10 -37 34 -8 44 12 34L22 46 34 34 26 26C30 14 20 8 12 14 0 22 -14 14 -12 0 -10 -16 14 -16 34 -14z', '#ff9270', INK); g.lineWidth = 4; P2(g, 'M-34 -8L-14 -4M-36 14L-14 8M-22 32L-6 18M-14 -30L-4 -14', null, '#fff0e2'); E(g, 22, -26, 4, 4, INK) },
  oeuf(g) { P2(g, 'M-42 4C-48 -22 -24 -30 -10 -38 10 -48 30 -34 34 -18 50 -4 44 22 24 28 8 46 -16 36 -26 30 -40 28 -40 14 -42 4z', '#fffdf4', INK); E(g, 0, -4, 19, 18, '#ffb81f', 0, '#e08a00'); E(g, -6, -10, 5, 4, '#fff1b0') },
  bulle(g) { E(g, 0, 0, 40, 40, '#7be026', 0, INK); E(g, 6, 8, 28, 26, '#a5f552'); E(g, -14, -15, 10, 7, '#f6ffe0', -.6); g.lineWidth = 4; g.lineCap = 'round'; E(g, -9, 4, 4, 5, INK); E(g, 13, 4, 4, 5, INK); P2(g, 'M-5 14Q2 22 9 14', null, INK) },
  etoile(g) { let d = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * TAU / 10, r = i % 2 ? 21 : 45; d += (i ? 'L' : 'M') + Math.cos(a) * r + ' ' + Math.sin(a) * r } g.lineJoin = 'round'; P2(g, d + 'z', '#ff5fb8', INK); g.save(); g.scale(.5, .5); P2(g, d + 'z', '#ffd1ee'); g.restore() }
};
const sprites = {};
function sprite(k, cooked) {
  const id = k + (cooked ? '+' : ''); if (sprites[id]) return sprites[id]; const s = mk(132), g = s.getContext('2d'); g.translate(66, 66); g.scale(1.2, 1.2); g.lineWidth = 5; g.lineJoin = 'round'; DRAW[k](g);
  if (cooked) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = '#8a3c0022'; g.fillRect(-60, -60, 120, 120); g.fillStyle = '#6b2a0040'; for (let i = 0; i < 4; i++) E(g, rnd(-30, 30), rnd(-30, 30), rnd(3, 8), rnd(2, 5), g.fillStyle) } return sprites[id] = s;
}
const urls = {}; const icon = k => urls[k] ||= sprite(k).toDataURL();

/* ---------- the pizza ---------- */
const S = 520, SAUCE = { tomate: ['#d92c1f', '#f0523d'], creme: ['#f3e6cf', '#fffaf0'], slime: ['#58b80f', '#8ee32b'] };
const DOUGH = Array.from({ length: 40 }, () => rnd(-.012, .02));                        // the edge is never a perfect circle
const fresh = () => ({ dough: 0, a: 0, sauce: null, sm: mk(S), sauced: 0, cheese: null, ch: mk(S), cm: mk(S), cheesed: 0, tops: [], bake: 0, parts: 0, cuts: [], half: false, seen: new Set, seenC: new Set });
const edge = (g, R, sx = 1, sy = 1) => { const n = 20, at = i => { const a = i / n * TAU, r = R * (1 + DOUGH[(i + n) % n]); return [Math.cos(a) * r * sx, Math.sin(a) * r * sy] }; g.beginPath(); for (let i = 0; i <= n; i++) { const [x, y] = at(i), [u, v] = at(i + 1); i ? g.quadraticCurveTo(x, y, (x + u) / 2, (y + v) / 2) : g.moveTo((x + u) / 2, (y + v) / 2) } g.quadraticCurveTo(...at(1), (at(1)[0] + at(2)[0]) / 2, (at(1)[1] + at(2)[1]) / 2); g.closePath() };
function melt(P) {                                                                     // melted cheese: golden patches and bubbles
  const k = mk(S), g = k.getContext('2d'), slime = P.cheese === 'slime'; g.drawImage(P.cm, 0, 0); g.globalCompositeOperation = 'source-atop'; const put = (n, f) => { for (let i = 0; i < n; i++) { const a = rnd(TAU), q = Math.sqrt(rnd()) * S * .39; f(S / 2 + Math.cos(a) * q, S / 2 + Math.sin(a) * q) } };
  put(26, (x, y) => { g.globalAlpha = .5; E(g, x, y, rnd(14, 34), rnd(10, 22), slime ? '#5fc01a' : '#f2ab35', rnd(3)) }); put(30, (x, y) => { g.globalAlpha = .75; E(g, x, y, rnd(9, 24), rnd(7, 15), slime ? '#c3ff6e' : '#ffeb9c', rnd(3)) }); put(16, (x, y) => { const r = rnd(5, 11); g.globalAlpha = .55; E(g, x, y, r, r * .8, slime ? '#3f8a08' : '#b8621c', rnd(3)); g.globalAlpha = .8; E(g, x - r * .3, y - r * .3, r * .3, r * .22, '#fff8d8') }); return k;
}
function toppings(g, P, R) { const z = R * .27; for (const t of P.tops) { g.save(); g.translate(t.x * R, t.y * R); g.rotate(t.r); const s = z * (t.pop || 1); g.drawImage(sprite(t.k, P.bake > .5), -s / 2, -s / 2, s, s); g.restore() } }
function pizza(g, P, R, time = 0) {
  const b = P.bake, d = P.dough, r = R * lerp(.42, 1, d), st = P.st || 0, sx = 1 + st * Math.abs(Math.cos(P.a)) * .16, sy = 1 + st * Math.abs(Math.sin(P.a)) * .16, burnt = clamp((b - 1.15) * 3);
  g.save(); g.lineJoin = 'round';
  g.fillStyle = '#2b124033'; g.save(); g.translate(0, R * .035); edge(g, r * 1.015, sx, sy); g.fill(); g.restore();
  const crust = mix(mix('#fbe9c0', '#e6a552', clamp(b)), '#4a2a1c', burnt * .8); edge(g, r, sx, sy); g.fillStyle = crust; g.fill(); g.lineWidth = R * .018; g.strokeStyle = INK; g.stroke();
  if (d < 1) { g.fillStyle = '#fff6dc'; E(g, -r * .3 * sx, -r * .32 * sy, r * .26, r * .16, '#fffaf0cc', -.6); g.restore(); return }
  g.globalAlpha = .55; g.lineWidth = R * .035; g.lineCap = 'round'; g.strokeStyle = b > .4 ? '#ffd08a' : '#fffaf0'; g.beginPath(); g.arc(0, 0, r * .925, Math.PI * 1.02, Math.PI * 1.62); g.stroke(); g.globalAlpha = 1;
  g.fillStyle = mix('#f3dba6', '#d6913f', clamp(b)); g.beginPath(); g.arc(0, 0, r * .84, 0, TAU); g.fill();
  if (b > .4) { g.fillStyle = `rgba(140,70,20,${clamp((b - .4) * .9, 0, .5)})`; for (let i = 0; i < 11; i++) { const a = i * 2.4 + 1; E(g, Math.cos(a) * r * .925, Math.sin(a) * r * .925, r * .045, r * .02, g.fillStyle, a + 1.57) } }
  if (P.sauce) g.drawImage(P.sm, -R, -R, R * 2, R * 2);
  if (P.cheese) {
    const m = clamp((b - .12) * 2.2), slime = P.cheese === 'slime'; if (m < 1) { g.globalAlpha = 1 - m * m; g.drawImage(P.ch, -R, -R, R * 2, R * 2) } if (m > 0) { g.globalAlpha = m; const w = slime && !calm ? 1 + .012 * Math.sin(time * 5) : 1; P.mt ||= melt(P); g.drawImage(P.mt, -R * w, -R / w, R * 2 * w, R * 2 / w) } g.globalAlpha = 1;
  }
  toppings(g, P, R);
  if (P.cheese === 'slime' && b > .3) for (let i = 0; i < 9; i++) { const a = i * 2.4 + .4, q = (i * .37 % .6) + .12, k = calm ? .6 : (time * .55 + i * .31) % 1; g.globalAlpha = .9 * (1 - k); g.lineWidth = R * .008; E(g, Math.cos(a) * q * R, Math.sin(a) * q * R, R * .05 * k, R * .05 * k, '#d8ff9a', 0, '#3f8a08') } g.globalAlpha = 1;
  if (burnt) { edge(g, r); g.fillStyle = `rgba(30,12,10,${burnt * .55})`; g.fill() }
  if (P.half && step === 'garni') { g.setLineDash([R * .06, R * .05]); g.lineWidth = R * .022; g.strokeStyle = '#fff'; g.beginPath(); g.moveTo(0, -R * .98); g.lineTo(0, R * .98); g.stroke(); g.setLineDash([]) }
  for (const a of P.cuts) { g.strokeStyle = '#7a3a14'; g.lineWidth = R * .04; g.beginPath(); g.moveTo(Math.cos(a) * R * .99, Math.sin(a) * R * .99); g.lineTo(-Math.cos(a) * R * .99, -Math.sin(a) * R * .99); g.stroke(); g.strokeStyle = '#f7dda4'; g.lineWidth = R * .016; g.stroke() }
  g.restore();
}
function picture(P, size = 512) { const k = mk(size), g = k.getContext('2d'); g.translate(size / 2, size / 2); pizza(g, P, size * .47, .6); return k }

/* sauce and cheese are painted on small canvases; "seen" holds the squares already covered */
const cell = (x, y) => Math.round(x * 6) + ',' + Math.round(y * 6), CELLS = []; for (let y = -6; y <= 6; y++) for (let x = -6; x <= 6; x++) if (Math.hypot(x, y) / 6 < .8) CELLS.push(x + ',' + y);
const cover = seen => CELLS.filter(k => seen.has(k)).length / CELLS.length;
const spread = (seen, x, y, r) => { for (let j = -r; j <= r; j += .15) for (let i = -r; i <= r; i += .15) if (i * i + j * j <= r * r) seen.add(cell(x + i, y + j)) };
function dab(P, x, y) {
  const g = P.sm.getContext('2d'), [a, b] = SAUCE[P.sauce], q = Math.hypot(x, y), m = .68; if (q > m) { x *= m / q; y *= m / q } g.save(); g.translate(S / 2, S / 2); g.scale(S / 2, S / 2); E(g, x, y, .19, .19, a); g.globalAlpha = .5; E(g, x - .04, y - .05, .1, .06, b, rnd(3)); g.restore(); spread(P.seen, x, y, .2);
}
function fillSauce(P) { const g = P.sm.getContext('2d'), [a, b] = SAUCE[P.sauce]; g.save(); g.translate(S / 2, S / 2); g.scale(S / 2, S / 2); g.globalCompositeOperation = 'destination-over'; g.beginPath(); for (let i = 0; i <= 90; i++) { const t = i / 90 * TAU, r = .83 + .02 * Math.sin(t * 7) + .015 * Math.sin(t * 12 + 1); g[i ? 'lineTo' : 'moveTo'](Math.cos(t) * r, Math.sin(t) * r) } g.fillStyle = a; g.fill(); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = .45; g.lineWidth = .05; g.lineCap = 'round'; g.strokeStyle = b; g.beginPath(); for (let i = 0; i < 90; i++) { const t = i * .22, r = .04 + i * .0083; g.lineTo(Math.cos(t) * r, Math.sin(t) * r) } g.stroke(); g.restore(); P.sauced = 1 }
function shred(P, x, y) {
  P.mt = null; const g = P.ch.getContext('2d'), m = P.cm.getContext('2d'), slime = P.cheese === 'slime', q = Math.hypot(x, y); if (q > .74) { x *= .74 / q; y *= .74 / q }
  for (const k of [g, m]) { k.save(); k.translate(S / 2, S / 2); k.scale(S / 2, S / 2) } g.lineCap = 'round';
  for (let i = 0; i < 5; i++) { const px = x + rnd(-.13, .13), py = y + rnd(-.13, .13), a = rnd(TAU), l = .05; g.strokeStyle = slime ? '#2f7206' : '#c98a10'; g.lineWidth = .036; g.beginPath(); g.moveTo(px - Math.cos(a) * l, py - Math.sin(a) * l); g.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l); g.stroke(); g.strokeStyle = slime ? (i % 2 ? '#a5f552' : '#7be026') : (i % 2 ? '#ffe27a' : '#fff3b0'); g.lineWidth = .024; g.stroke() }
  E(m, x, y, .17, .15, slime ? '#86dd2a' : '#ffd257', rnd(3)); m.globalAlpha = .6; E(m, x + rnd(-.05, .05), y + rnd(-.05, .05), .08, .05, slime ? '#c9ff7a' : '#ffeaa0', rnd(3)); if (rnd() < .22) { m.globalAlpha = .5; E(m, x + rnd(-.08, .08), y + rnd(-.08, .08), .05, .035, slime ? '#4a9a10' : '#d98a2b', rnd(3)) }
  g.restore(); m.restore(); spread(P.seenC, x, y, .16); P.cheesed = cover(P.seenC);
}
const wipe = k => k.getContext('2d').clearRect(0, 0, S, S);

/* ---------- the room: drawn once per size ---------- */
let W = 0, H = 0, D = 1, bg, bare, X = 0, Y = 0, R = 100, oven = {};
function layout() {
  D = Math.min(devicePixelRatio || 1, 1.6); W = innerWidth; H = innerHeight; cv.width = W * D; cv.height = H * D;
  const s = getComputedStyle(document.getElementById('kitchen')), top = parseFloat(s.getPropertyValue('--top')) || 70, tray = document.getElementById('tray').offsetHeight + 14, tall = H > W, tk = document.getElementById('ticket').getBoundingClientRect();
  const y0 = tall ? tk.bottom + 12 : top, x0 = tall ? 0 : tk.right * .92, x1 = W - (tall ? 0 : Math.min(200, W * .16)); X = (x0 + x1) / 2; Y = (y0 + H - tray) / 2 + 4; R = Math.max(70, Math.min((x1 - x0) * .44, (H - tray - y0) * .418));
  bg = mk(cv.width, cv.height); const g = bg.getContext('2d'); g.scale(D, D);
  const line = H * (tall ? .4 : .36), u = clamp(H / 12, 44, 76);                       // tiles above, marble below
  g.fillStyle = '#17657d'; g.fillRect(0, 0, W, line); for (let y = 0, j = 0; y < line; y += u * .5, j++) for (let x = -u * (j % 2 ? .5 : 0); x < W; x += u) { g.fillStyle = ['#1f7d97', '#23879f', '#1c748d', '#2691a6'][(x / u * 7 + j * 5 | 0) & 3]; g.beginPath(); g.roundRect(x + 2, y + 2, u - 4, u * .5 - 4, 4); g.fill() }
  g.fillStyle = '#ffd6e6'; g.fillRect(0, line, W, H - line); g.fillStyle = '#ffc2da'; for (let i = 0; i < 26; i++) { const x = (i * 197) % W, y = line + (i * 131) % (H - line); g.beginPath(); g.ellipse(x, y, 40 + i % 5 * 18, 5 + i % 3 * 3, -.35, 0, TAU); g.fill() } g.fillStyle = '#fff'; g.fillRect(0, line, W, 7); g.fillStyle = '#2b1240'; g.fillRect(0, line - 5, W, 5);
  bare = mk(cv.width, cv.height); bare.getContext('2d').drawImage(bg, 0, 0);
  // the round wooden board under the pizza
  g.save(); g.translate(X, Y); g.fillStyle = '#2b124030'; E(g, 0, R * .1, R * 1.2, R * 1.2, g.fillStyle); g.lineWidth = 5; E(g, 0, 0, R * 1.17, R * 1.17, '#c98242', 0, INK); g.save(); g.beginPath(); g.arc(0, 0, R * 1.15, 0, TAU); g.clip(); g.fillStyle = '#b87234'; for (let i = -4; i < 5; i++) g.fillRect(-R * 1.2, i * R * .29, R * 2.4, 3); g.restore(); g.fillStyle = '#fff8e8aa'; for (let i = 0; i < 34; i++) { const a = i * 2.4, q = 1.03 + (i * .17 % .1); E(g, Math.cos(a) * R * q, Math.sin(a) * R * q, 2 + i % 3, 1.6 + i % 2, g.fillStyle) } g.restore();
}
function drawOven(t) {                                                                 // a big brick oven, seen from the front
  const w = R * 1.62, h = R * 1.42, y = Y + R * .75; c.save(); c.translate(X, y); c.lineJoin = 'round';
  c.fillStyle = '#c4472f'; c.strokeStyle = INK; c.lineWidth = 6; c.beginPath(); c.moveTo(-w, R * .3); c.lineTo(-w, -h * .35); c.bezierCurveTo(-w, -h * 1.35, w, -h * 1.35, w, -h * .35); c.lineTo(w, R * .3); c.closePath(); c.fill(); c.stroke();
  c.save(); c.clip(); c.strokeStyle = '#8f2c1f'; c.lineWidth = 4; for (let j = 0; j < 12; j++) { const yy = R * .3 - j * R * .17; c.beginPath(); c.moveTo(-w, yy); c.lineTo(w, yy); for (let i = -8; i < 9; i++) { const xx = i * R * .3 + (j % 2) * R * .15; c.moveTo(xx, yy); c.lineTo(xx, yy - R * .17) } c.stroke() } c.restore();
  const a = R * 1.24, b = R * 1.13; c.beginPath(); c.moveTo(-a, R * .16); c.lineTo(-a, -b * .3); c.bezierCurveTo(-a, -b * 1.2, a, -b * 1.2, a, -b * .3); c.lineTo(a, R * .16); c.closePath(); c.fillStyle = '#34101c'; c.fill(); c.lineWidth = R * .11; c.strokeStyle = '#ffb35c'; c.stroke(); c.lineWidth = 5; c.strokeStyle = INK; c.stroke(); c.clip();
  const glow = c.createRadialGradient(0, -R * .1, 0, 0, -R * .1, a); glow.addColorStop(0, '#ff8a2ecc'); glow.addColorStop(1, '#ff8a2e00'); c.fillStyle = glow; c.fillRect(-a, -b * 1.2, a * 2, b * 1.6);
  for (let i = 0; i < 11; i++) { const x = (i - 5) * a * .19, f = calm ? .8 : .7 + .3 * Math.sin(t * 7 + i * 1.9), hh = R * (.5 + .16 * Math.sin(i * 2.1)) * f; for (const [k, col] of [[1, '#ff5a1f'], [.66, '#ffb02e'], [.34, '#fff0a0']]) { c.fillStyle = col; c.beginPath(); c.moveTo(x - R * .15 * k, -R * .12); c.quadraticCurveTo(x - R * .16 * k, -R * .12 - hh * k * .5, x + Math.sin(t * 5 + i) * 5, -R * .12 - hh * k); c.quadraticCurveTo(x + R * .16 * k, -R * .12 - hh * k * .5, x + R * .15 * k, -R * .12); c.fill() } }
  c.fillStyle = '#7a3428'; c.fillRect(-a, -R * .12, a * 2, R * .4); c.save(); c.translate(0, R * .0); c.scale(1, .3); pizza(c, P, R * .86, t); c.restore();
  c.restore();
}

/* ---------- playing ---------- */
let P = fresh(), step = '', tool = '', on = false, last = 0, time = 0, ptr = null, held = null, bits = [], travel = 0, idle = 0, sticky = false, pc = null, smoke = 0, trail = [], raf = 0, slide = 0, doneT = 0;
const pos = e => ({ x: (e.clientX - X) / R, y: (e.clientY - Y) / R }), hitP = p => Math.hypot(p.x, p.y);
const puff = (x, y, col, n = 6, v = 1) => { for (let i = 0; i < n; i++) bits.push({ x, y, vx: rnd(-1, 1) * v, vy: rnd(-1.2, .3) * v, r: rnd(.015, .05), col, t: rnd(.4, .9) }) };
const changed = () => G.change();
function place(k, x, y) { const q = Math.hypot(x, y); if (q > .92) return false; if (q > .76) { x *= .76 / q; y *= .76 / q } if (P.tops.length >= 44) return false; P.tops.push({ k, x, y, r: rnd(-.5, .5), pop: 1.5 }); G.sfx('pop'); changed(); return true }
/* Controller or remote: an invisible finger (PAD) that the stick moves. See manette.js */
const PAD = -9; let far = 0; const ev = type => ({ pointerId: PAD, clientX: X + pc.x * R, clientY: Y + pc.y * R, type });
function padEnd() { if (ptr === PAD) { ptr = null; trail = [] } if (held?.pad) held = null; pc = null }
function padMove(x, y, dt) {
  if (!on) return; const fresh = !pc; if (fresh) { pc = { x: 0, y: 0 }; if (step !== 'garni' && !x && !y) { pc = null; return } } const v = ({ pate: 3.4, garni: 1.35 }[step] || 1.9) * dt, m = step === 'pate' ? 1.08 : step === 'garni' ? .95 : .9; pc.x += x * v; pc.y += y * v; const q = Math.hypot(pc.x, pc.y); if (q > m) { pc.x *= m / q; pc.y *= m / q }
  if (step === 'garni') { idle = 0; held = tool ? { k: tool, x: pc.x, y: pc.y, sx: 9, sy: 9, go: 1, pad: 1 } : null } else if (step !== 'coupe' && (x || y)) { if (ptr === null) down(ev('pointerdown')); else if (ptr === PAD) move(ev('pointermove')) }
}
function padPlace() { if (!pc) pc = { x: 0, y: 0 }; if (!tool) return padRemove(); let { x, y } = pc; if (P.tops.some(t => Math.hypot(t.x - x, t.y - y) < .09)) { const a = rnd(TAU); x += Math.cos(a) * .15; y += Math.sin(a) * .15; if (P.half && x * pc.x < 0) x = -x } place(tool, x, y) }
function padRemove() { if (!pc) return; const l = P.tops.map((t, i) => [Math.hypot(t.x - pc.x, t.y - pc.y), i]).sort((a, b) => a[0] - b[0])[0]; if (!l || l[0] > .24) return G.sfx('no'); const t = P.tops.splice(l[1], 1)[0]; puff(t.x, t.y, '#fff', 6); G.sfx('away'); changed() }
function padCut() { const g = P.parts && guides(P.parts).find(g => !P.cuts.includes(g)); if (g !== undefined && P.parts) cut(g) }
function down(e) {
  if (sticky) { sticky = false; ptr = null; return } if (ptr === PAD && e.pointerId !== PAD) padEnd(); if (!on || ptr !== null) return; const p = pos(e); ptr = e.pointerId; idle = 0; trail = [p]; far = 0; try { cv.setPointerCapture?.(ptr) } catch { } p.moved = 0;
  if (step === 'garni') { for (let i = P.tops.length - 1; i >= 0; i--) { const t = P.tops[i]; if (Math.hypot(t.x - p.x, t.y - p.y) < .13) { held = { k: t.k, t, x: p.x, y: p.y, sx: p.x, sy: p.y, from: i }; return } } if (tool) held = { k: tool, x: p.x, y: p.y, sx: p.x, sy: p.y } }
  else move(e);
}
function move(e) {
  if (!on || e.pointerId !== ptr && !sticky) return; const p = pos(e), a = trail.at(-1), d = Math.hypot(p.x - a.x, p.y - a.y); idle = 0; far += d;
  if (held) { held.x = p.x; held.y = p.y; if (Math.hypot(p.x - held.sx, p.y - held.sy) > .06) { held.go = 1; if (held.from !== undefined && P.tops[held.from] === held.t) { P.tops.splice(held.from, 1); held.from = undefined; held.old = 1; changed() } } return }
  trail.push(p); if (trail.length > 24) trail.shift();
  if (step === 'pate' && P.dough < 1 && hitP(p) < 1.25) { P.a = Math.atan2(p.y - a.y, p.x - a.x); P.st = Math.min(1, (P.st || 0) + d * 1.5); P.dough = Math.min(1, P.dough + d * .085); travel += d; if (travel > .5) { travel = 0; G.sfx('roll'); puff(p.x, p.y, '#fff8e8', 3, .5) } if (P.dough === 1) { G.sfx('ta'); puff(0, 0, '#fff8e8', 18, 1.4); changed() } }
  if ((step === 'sauce' || step === 'fromage') && tool && hitP(p) < 1.05) {
    const n = Math.max(1, Math.ceil(d / .07)); for (let i = 1; i <= n; i++) { const x = lerp(a.x, p.x, i / n), y = lerp(a.y, p.y, i / n); if (step === 'sauce') { if (P.sauced < 1) dab(P, x, y) } else if (P.cheesed < 1.01 && (d > .01 || e.type === 'pointerdown')) shred(P, x, y) }
    travel += d; if (travel > .32) { travel = 0; G.sfx(step === 'sauce' ? 'splat' : 'grate'); if (step === 'fromage') changed() }
    if (step === 'sauce' && P.sauced < 1 && cover(P.seen) > (ptr === PAD ? .7 : .84)) { fillSauce(P); G.sfx('ta'); puff(0, 0, SAUCE[P.sauce][1], 14, 1.2); changed() }
    if (step === 'fromage' && P.cheesed > (ptr === PAD ? .45 : .55) && !P.rich) { P.rich = 1; G.sfx('ta'); changed() }
  }
  if (step === 'coupe' && P.parts && P.cuts.length < P.parts / 2) { const s = trail[0], l = Math.hypot(p.x - s.x, p.y - s.y); if (l > .95) { const off = Math.abs((p.x - s.x) * s.y - (p.y - s.y) * s.x) / l; if (off < .42) { cut(Math.atan2(p.y - s.y, p.x - s.x)); trail = [p] } } }
}
function up(e) {
  if (e.pointerId !== ptr) return; if ((e.pointerType === 'mouse' || window.Manette?.tv) && far < .05 && (step === 'pate' && P.dough < 1 || step === 'sauce' && tool && P.sauced < 1 || step === 'fromage' && tool && !P.rich)) { sticky = true; return } ptr = null;   // a TV cursor can click but not drag: after a click the tool follows it until the next one
  if (held) { const h = held; held = null; if (!h.go && h.from !== undefined) { if (tool) place(tool, h.sx + .05, h.sy + .05) } else if (!place(h.k, h.x, h.y)) { if (h.old) { G.sfx('away'); puff(h.x, h.y, '#fff', 5) } changed() } }
  if (step === 'coupe' && P.parts && trail.length && Math.hypot(trail[0].x - pos(e).x, trail[0].y - pos(e).y) < .1 && hitP(pos(e)) > .15 && hitP(pos(e)) < 1.1 && P.cuts.length < P.parts / 2) cut(Math.atan2(pos(e).y, pos(e).x));   // a tap on a dotted line also cuts
}
const guides = n => Array.from({ length: n / 2 }, (_, i) => i * TAU / n + (n === 6 ? Math.PI / 6 : Math.PI / 2) % (TAU / n));
function cut(a) { const near = guides(P.parts).filter(g => !P.cuts.includes(g)).map(g => { let d = Math.abs(((a - g) % Math.PI + Math.PI) % Math.PI); return [Math.min(d, Math.PI - d), g] }).sort((x, y) => x[0] - y[0])[0]; if (!near || near[0] > .5) return; P.cuts.push(near[1]); G.sfx('cut'); for (let i = -8; i <= 8; i++) puff(Math.cos(near[1]) * i / 8, Math.sin(near[1]) * i / 8, '#ffe9b0', 1, .3); if (P.cuts.length === P.parts / 2) G.sfx('ta'); changed() }
cv.addEventListener('pointerdown', down); cv.addEventListener('pointermove', move); cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', e => { if (e.pointerId === ptr) { ptr = null; if (held?.old) place(held.k, clamp(held.x, -.5, .5), clamp(held.y, -.5, .5)); held = null } });

/* dragging starts on a jar of the tray: tap it to choose it, or pull the ingredient straight to the pizza */
function pull(k, e, el) {
  if (!on || ptr !== null) return; tool = k; ptr = e.pointerId; el.setPointerCapture?.(ptr); const p = pos(e); held = { k, x: p.x, y: p.y, sx: p.x, sy: p.y, tray: 1 }; idle = 0;
  const m = v => { if (v.pointerId === ptr && held) { const q = pos(v); held.x = q.x; held.y = q.y; if (Math.hypot(q.x - held.sx, q.y - held.sy) > .12) held.go = 1 } }, u = v => { if (v.pointerId !== ptr) return; el.removeEventListener('pointermove', m); el.removeEventListener('pointerup', u); el.removeEventListener('pointercancel', u); const h = held; ptr = null; held = null; if (h?.go && v.type === 'pointerup') place(h.k, h.x, h.y) };
  el.addEventListener('pointermove', m); el.addEventListener('pointerup', u); el.addEventListener('pointercancel', u);
}
function choose(k) {
  tool = k; idle = 0; if (step === 'sauce') { if (P.sauce !== k) { P.sauce = k; P.sauced = 0; P.seen.clear(); wipe(P.sm); changed() } } else if (step === 'fromage') { if (P.cheese !== k) { P.cheese = k; P.cheesed = 0; P.rich = 0; P.seenC.clear(); wipe(P.ch); wipe(P.cm); P.mt = null; changed() } }
  else if (step === 'coupe') { if (P.parts !== k || P.cuts.length) { P.parts = k; P.cuts = []; changed() } }
}
function clearCheese() { P.cheese = null; P.noCheese = 1; P.cheesed = 0; P.rich = 0; P.seenC.clear(); wipe(P.ch); wipe(P.cm); P.mt = null; tool = ''; changed() }

/* a hand shows what to do when nothing happens for a while */
function hand(x, y) { c.save(); c.translate(X + x * R, Y + y * R); c.scale(R / 210, R / 210); c.lineWidth = 5; c.lineJoin = 'round'; P2(c, 'M-6 -4C-6 -16 12 -16 12 -4V26C14 18 28 20 28 30 32 24 44 28 43 38 48 34 58 40 56 50 56 78 48 92 22 92 0 92 -8 80 -26 54 -32 44 -20 36 -12 44L-6 50z', '#fff', INK); c.restore() }
function pin(x, y, a) { c.save(); c.translate(X + x * R, Y + y * R); c.rotate(a); const w = R * .82, h = R * .17; c.lineWidth = 5; c.strokeStyle = INK; for (const s of [-1, 1]) { c.fillStyle = '#ff5fb8'; c.beginPath(); c.roundRect(s > 0 ? w * .5 : -w * .5 - h * 1.7, -h * .28, h * 1.7, h * .56, h * .28); c.fill(); c.stroke() } c.fillStyle = '#eab676'; c.beginPath(); c.roundRect(-w * .5, -h * .5, w, h, h * .3); c.fill(); c.stroke(); c.fillStyle = '#fff3'; c.fillRect(-w * .44, -h * .3, w * .88, h * .2); c.restore() }

function frame(t) {
  if (!on) return; raf = requestAnimationFrame(frame); const dt = Math.min(.05, (t - last) / 1000 || 0); last = t; time += dt; idle += dt;
  c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(step === 'four' ? bare : bg, 0, 0); c.setTransform(D, 0, 0, D, 0, 0);
  P.st = (P.st || 0) * Math.pow(.02, dt); for (const q of P.tops) if (q.pop > 1) q.pop = Math.max(1, q.pop - dt * 3.5);
  if (step === 'four') {
    if (slide < 1) slide = Math.min(1, slide + dt * 2); else if (doneT === 0) { const was = P.bake; P.bake = Math.min(1.5, P.bake + dt * (P.bake < .6 ? .13 : P.bake < 1.15 ? .062 : .1)); if (was < .6 && P.bake >= .6) G.sfx('ding'); if (was < 1.2 && P.bake >= 1.2) G.sfx('hiss') }
    drawOven(time); if (P.bake > 1.12 && !doneT) { smoke += dt; if (smoke > .09) { smoke = 0; bits.push({ x: rnd(-.6, .6), y: .2, vx: rnd(-.1, .1), vy: -.7, r: rnd(.06, .14), col: '#4b4350', t: 1.2, up: 1 }) } }
  } else {
    c.save(); c.translate(X, Y); if (slide > 0) { slide = Math.max(0, slide - dt * 2.4) } pizza(c, P, R, time);
    if (step === 'coupe' && P.parts) { c.setLineDash([R * .05, R * .05]); c.lineWidth = R * .022; c.strokeStyle = '#fff'; c.lineCap = 'round'; for (const a of guides(P.parts)) if (!P.cuts.includes(a)) { c.beginPath(); c.moveTo(Math.cos(a) * R * 1.12, Math.sin(a) * R * 1.12); c.lineTo(-Math.cos(a) * R * 1.12, -Math.sin(a) * R * 1.12); c.stroke() } c.setLineDash([]) }
    c.restore(); const p = ptr !== null && trail.length ? trail.at(-1) : null;
    if (step === 'pate' && P.dough < 1) { const q = p || { x: 0, y: calm ? .2 : .9 * Math.sin(time * 1.6) * (idle > 1.5 ? 1 : 0) + (idle > 1.5 ? 0 : .95) }; pin(q.x, q.y, p && travelled() ? P.a + Math.PI / 2 : 0); if (!p && idle > 1.5) hand(q.x + .05, q.y + .02) }
    if ((step === 'sauce' && P.sauced < 1 || step === 'fromage' && !P.rich) && tool && !p && idle > 1.6) { const a = calm ? 1 : time * 2.2; hand(Math.cos(a) * .45, Math.sin(a) * .45) }
    if (step === 'coupe' && P.parts && P.cuts.length < P.parts / 2 && !p && idle > 1.6) { const a = guides(P.parts).find(g => !P.cuts.includes(g)), k = calm ? 0 : Math.cos(time * 2); hand(Math.cos(a) * k, Math.sin(a) * k) }
    if (step === 'coupe' && p && P.cuts.length < P.parts / 2) { c.save(); c.translate(X + p.x * R, Y + p.y * R); c.rotate(time * 6); c.lineWidth = 5; E(c, 0, 0, R * .15, R * .15, '#dfe9f2', 0, INK); E(c, 0, 0, R * .04, R * .04, '#ff5fb8', 0, INK); c.restore() }
    if (step === 'sauce' && p && P.sauced < 1) { c.save(); c.translate(X + p.x * R, Y + p.y * R); c.rotate(.6); c.lineWidth = 5; c.strokeStyle = INK; c.fillStyle = '#c4ccd8'; c.beginPath(); c.roundRect(-R * .035, -R * .8, R * .07, R * .7, R * .03); c.fill(); c.stroke(); E(c, 0, 0, R * .15, R * .13, '#dfe6ee', 0, INK); E(c, 0, R * .01, R * .1, R * .08, SAUCE[P.sauce][0]); c.restore() }
    if (held && (held.go || !held.tray)) { const s = R * .34; c.save(); c.translate(X + held.x * R, Y + held.y * R - (held.tray ? R * .1 : 0)); c.drawImage(sprite(held.k), -s / 2, -s / 2, s, s); c.restore() }
    if (pc && step === 'garni' && !held) hand(pc.x, pc.y);
  }
  for (const b of bits) { b.x += b.vx * dt; b.y += b.vy * dt; if (!b.up) b.vy += 2.6 * dt; b.t -= dt; c.globalAlpha = clamp(b.t * 1.6); E(c, X + b.x * R, Y + b.y * R, b.r * R * (b.up ? 1 + (1.2 - b.t) : 1), b.r * R * (b.up ? 1 + (1.2 - b.t) : 1), b.col) } c.globalAlpha = 1; bits = bits.filter(b => b.t > 0); G.tick?.(P, step);
}
const travelled = () => trail.length > 1;
const run = () => { cancelAnimationFrame(raf); last = performance.now(); raf = requestAnimationFrame(frame) };
return {
  icon, sprite, picture, pizza, fresh, SAUCE,
  get P() { return P }, get step() { return step }, get tool() { return tool }, get geo() { return { X, Y, R } },
  begin(half) { P = fresh(); P.half = half }, show(v) { on = v; if (v) { layout(); run() } else { cancelAnimationFrame(raf); ptr = held = null } },
  go(s) { step = s; tool = s === 'coupe' ? P.parts : ''; idle = 0; trail = []; held = null; ptr = null; sticky = false; pc = null; doneT = 0; if (s === 'four') { slide = 0; P.bake = Math.min(P.bake, .1) } else slide = 0 },
  resize() { if (on) layout() }, choose, pull, clearCheese, place, padMove, padPlace, padRemove, padCut, padEnd, hold(k) { tool = k }, get pc() { return pc },
  take() { if (P.bake < .58) return 'tot'; if (P.bake > 1.15) return 'brule'; doneT = 1; puff(0, 0, '#ffe9b0', 14, 1.2); return 'ok' }, blow() { P.bake = .72; bits = []; puff(0, 0, '#ffffff', 26, 2) },
  finishCook() { P.bake = .85 }
};
};
