/* The game: levels, dictation, checking, kneading, playroom, album, slime maker, parents' page.
   The words are in mots.js, the drawings in dessins.js, the jelly in pate.js. */
(() => {
const $ = id => document.getElementById(id), rnd = n => Math.floor(Math.random() * n), pick = a => a[rnd(a.length)], sleep = ms => new Promise(r => setTimeout(r, ms));
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1), t = a[i]; a[i] = a[j]; a[j] = t } return a };
const el = (t, cls, html) => { const e = document.createElement(t); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e };
const today = () => { const d = new Date(); return Math.floor((d - d.getTimezoneOffset() * 6e4) / 864e5) };

/* ---------- saved game ----------  m[id] = [stars 0-3, day of the last star, mistakes, 1 if it must be seen again, right at the first try] */
const KEY = 'labo', S = { m: {}, boss: {}, slime: { c: 'rose', m: 'rien', d: 'paillettes' }, ing: 0, done: {}, ecole: [15, 16], jour: 0, snd: 1, seen: {} };
try { const v = JSON.parse(localStorage.getItem(KEY)); if (v) Object.assign(S, v) } catch {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)) } catch {} };
try { navigator.storage && navigator.storage.persist && navigator.storage.persist().catch(() => { }) } catch {}
const W = id => S.m[id] || (S.m[id] = [0, 0, 0, 0, 0]), stars = m => S.m[m.id] ? S.m[m.id][0] : 0, levelStars = N => Math.min(...N.mots.map(stars)), open = N => { const i = N.L.niveaux.indexOf(N); return i === 0 || levelStars(N.L.niveaux[i - 1]) > 0 }, bossOpen = L => L.niveaux.every(N => levelStars(N) > 0), allOf = L => L.niveaux.reduce((a, N) => a.concat(N.mots), []);

/* ---------- sound ---------- */
let ac, master, bin, clips = {}, live = [], turn = 0;
function audio() { if (ac) { if (ac.state === 'suspended') ac.resume(); return ac } try { ac = new (window.AudioContext || window.webkitAudioContext)(); master = ac.createGain(); master.connect(ac.destination) } catch {} return ac }
const load = () => bin || (bin = fetch('voix.bin').then(r => { if (!r.ok) throw 0; return r.arrayBuffer() }).catch(() => (bin = null))); load();
const clip = k => clips[k] || (clips[k] = Promise.resolve(load()).then(b => b && VOIX[k] ? ac.decodeAudioData(b.slice(VOIX[k][0], VOIX[k][0] + VOIX[k][1])) : null).catch(() => null).then(b => { if (!b) delete clips[k]; return b }));
const hush = () => { turn++; for (const n of live) try { n.stop() } catch {} live = []; $('ear').classList.remove('on') };
async function say(list) {                                                              // names of sentences, and numbers for pauses in seconds; true when it was heard to the end
  hush(); if (!S.snd || !audio()) return false; const my = turn; list = [].concat(list).filter(k => typeof k === 'number' || VOIX[k]); const bufs = await Promise.all(list.map(k => typeof k === 'number' ? k : clip(k))); if (my !== turn || Pause.locked) return false; let t = ac.currentTime + .05;
  for (const b of bufs) if (typeof b === 'number') t += b; else if (b) { const n = ac.createBufferSource(); n.buffer = b; n.connect(master); n.start(t); live.push(n); t += b.duration + .05 } await sleep((t - ac.currentTime) * 1000); if (my === turn) $('ear').classList.remove('on'); return my === turn;
}
function tone(f, d = .12, type = 'sine', v = .16, to, at = 0) { if (!S.snd || !audio()) return; const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g); g.connect(master); o.start(t); o.stop(t + d + .02) }
let noise; function hiss(d = .15, f = 1800, v = .12, q = 1, to) { if (!S.snd || !audio()) return; if (!noise) { noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const a = noise.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1 } const t = ac.currentTime, n = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); n.buffer = noise; b.type = 'bandpass'; b.frequency.setValueAtTime(f, t); if (to) b.frequency.exponentialRampToValueAtTime(to, t + d); b.Q.value = q; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); n.connect(b); b.connect(g); g.connect(master); n.start(t, Math.random() * .5, d) }
const SFX = {
  tap: () => tone(520, .07, 'triangle', .14, 700), plop: () => { const f = 260 + rnd(140); tone(f, .13, 'sine', .24, f * 2.4) }, off: () => tone(520, .16, 'sine', .16, 170), squish: () => { hiss(.17, 500, .2, 3, 1500); tone(150 + rnd(60), .15, 'sine', .15, 90) }, release: () => { hiss(.13, 1500, .12, 3, 500); tone(130, .16, 'sine', .14, 300) },
  plouf: () => { tone(420, .2, 'sine', .22, 120); hiss(.16, 900, .1, 1, 300) }, ronfle: () => { hiss(.6, 180, .5, 4, 320); setTimeout(() => hiss(.5, 420, .16, 5, 220), 620) }, no: () => { tone(300, .16, 'triangle', .16, 250); tone(250, .2, 'triangle', .14, 200, .15) }, ta: () => [523, 659, 784].forEach((f, i) => tone(f, .16, 'triangle', .15, 0, i * .07)),
  pop: () => { tone(180, .16, 'sine', .3, 900); hiss(.12, 2600, .2, 1) }, eclos: () => { SFX.pop();[659, 784, 988, 1319].forEach((f, i) => tone(f, .3, 'triangle', .13, 0, .12 + i * .09)) }, or: () => [784, 988, 1175, 1568, 1976].forEach((f, i) => tone(f, .5, 'sine', .12, 0, i * .08)), win: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, .22, 'triangle', .15, 0, i * .11)), splat: () => { hiss(.16, 700, .22, 2, 260); tone(190, .14, 'sine', .18, 80) }, boing: v => tone(110 + 60 * v, .22, 'sine', .1 + .12 * v, 260 + 160 * v), key: () => tone(600, .06, 'triangle', .12), bad: () => SFX.no(), ok: () => SFX.ta()
};
const sfx = (k, v) => SFX[k] && SFX[k](v);

/* ---------- the slime: colour, marbling, decoration. Every finished level gives the next ingredient. ---------- */
const { P, C, E, R, INK, NS } = Dessin, clar = (h, t) => { const n = parseInt(h.slice(1), 16), f = q => Math.round(t > 0 ? q + (255 - q) * t : q * (1 + t)); return `rgb(${f(n >> 16)},${f(n >> 8 & 255)},${f(n & 255)})` };
const COUL = { rose: '#ff6fb8', vert: '#7be026', bleu: '#35b4ff', jaune: '#ffd12e', violet: '#b07bff', orange: '#ff9438', menthe: '#4fe0b5', turquoise: '#22cbdc', rouge: '#ff5d66', nuit: '#7f8bff', blanc: '#f1ecff', arc: '#ff8ad0' };
const MARB = { rien: 0, blanc: '#ffffff', rose: '#ffa3d7', or: '#ffe27a', bleu: '#8fe0ff', vert: '#c4f58a' };
const star = (x, y, s, f, r = 0) => P('M0-9l2.600 5.800 6.200.6-4.700 4.200 1.400 6.200L0 3.700l-5.500 3.100 1.400-6.200-4.700-4.200 6.200-.6z', f, `stroke-width="2" transform="translate(${x} ${y}) rotate(${r}) scale(${s})"`), heart = (x, y, s, f, r = 0) => P('M0 8C-14-1-9-10-4-8L0-4 4-8C9-10 14-1 0 8z', f, `stroke-width="2" transform="translate(${x} ${y}) rotate(${r}) scale(${s})"`);
const DECO = {
  rien: () => '', paillettes: r => [...Array(34)].map((_, i) => R(12 + r() * 76, 18 + r() * 70, 2.6, 2.6, .6, ['#fff', '#fff7b0', '#ffd6f0'][i % 3], NS + ` transform="rotate(${i * 11} 50 50)"`)).join(''), etoiles: r => spots(r, 11, (x, y, i) => star(x, y, .62 + r() * .3, ['#ffe45c', '#fff', '#8fd8ff'][i % 3], r() * 60)), coeurs: r => spots(r, 11, (x, y, i) => heart(x, y, .62 + r() * .3, ['#ff3f7f', '#fff', '#ffd12e'][i % 3], r() * 50 - 25)), perles: r => spots(r, 22, (x, y, i) => C(x, y, 3 + r() * 2.6, ['#fff', '#ffe0f2', '#d9f3fb', '#fff3b8'][i % 4], 'stroke-width="1.800"')),
  bonbons: r => spots(r, 16, (x, y, i) => R(x - 5, y - 2, 10, 4, 2, ['#ef3e4a', '#35a0f2', '#ffd12e', '#33b04a', '#fff'][i % 5], `stroke-width="1.600" transform="rotate(${r() * 180} ${x} ${y})"`)), fleurs: r => spots(r, 9, (x, y, i) => [0, 1, 2, 3, 4].map(k => C(x + Math.cos(k * 1.257) * 4.4, y + Math.sin(k * 1.257) * 4.4, 3, ['#fff', '#ffc3e2', '#d9c8ff'][i % 3], 'stroke-width="1.500"')).join('') + C(x, y, 2.6, '#ffd12e', NS)), yeux: r => spots(r, 9, (x, y) => { const s = 4 + r() * 3; return C(x, y, s, '#fff', 'stroke-width="2"') + C(x + 1, y + 1, s * .5, INK, NS) }),
  fruits: r => spots(r, 9, (x, y, i) => i % 3 === 0 ? P('M-6 0a6 6 0 0 0 12 0z', '#ff5d66', `stroke="#33b04a" stroke-width="2.600" transform="translate(${x} ${y}) rotate(${r() * 90 - 45})"`) : i % 3 === 1 ? C(x, y, 5, '#ff9f1c', 'stroke-width="1.800"') + C(x, y, 2, '#ffe1a8', NS) : P(`M${x} ${y + 6}c-7-4-7-10 0-10s7 6 0 10z`, '#ef3e4a', 'stroke-width="1.800"') + P(`M${x - 3} ${y - 4}h6`, 'none', 'stroke="#33b04a" stroke-width="3" stroke-linecap="round"')), arcs: r => spots(r, 7, (x, y) => ['#ef3e4a', '#ffd12e', '#35a0f2'].map((c, k) => P(`M${x - 7 + k * 2.4} ${y}a${7 - k * 2.4} ${7 - k * 2.4} 0 0 1 ${14 - k * 4.8} 0`, 'none', `stroke="${c}" stroke-width="2.600"`)).join(''))
};
const NOMS = { 'c-violet': 'couleur violette', 'c-orange': 'couleur orange', 'c-menthe': 'couleur menthe', 'c-turquoise': 'couleur turquoise', 'c-rouge': 'couleur rouge', 'c-nuit': 'couleur du soir', 'c-blanc': 'couleur nuage', 'c-arc': 'couleur arc-en-ciel', 'm-blanc': 'tourbillon blanc', 'm-rose': 'tourbillon rose', 'm-or': 'tourbillon doré', 'm-bleu': 'tourbillon bleu', 'm-vert': 'tourbillon vert', 'd-etoiles': 'étoiles', 'd-coeurs': 'cœurs', 'd-perles': 'perles', 'd-bonbons': 'vermicelles', 'd-fleurs': 'fleurs', 'd-yeux': 'yeux rigolos', 'd-fruits': 'fruits', 'd-arcs': 'arcs-en-ciel' };
const INGR = ['d-etoiles', 'c-violet', 'm-blanc', 'd-coeurs', 'c-orange', 'd-perles', 'm-rose', 'c-menthe', 'd-bonbons', 'c-turquoise', 'm-or', 'd-fleurs', 'c-rouge', 'd-yeux', 'm-bleu', 'c-nuit', 'd-fruits', 'm-vert', 'c-blanc', 'd-arcs', 'c-arc'], have = id => !INGR.includes(id) || INGR.indexOf(id) < S.ing;
const seeded = n => () => { n = Math.imul(n ^ (n >>> 15), 2246822519) + 0x6d2b79f5 | 0; return ((n ^ (n >>> 14)) >>> 0) / 4294967296 };
let visage = false;                                                                      // true: nothing is put where the face is
function spots(r, n, f) { if (visage) n = Math.round(n * 1.5); let s = ''; for (let i = 0; i < n; i++) { const a = i * 2.4, q = Math.sqrt((i + .6) / n) * 36, x = 50 + Math.cos(a) * q * 1.02 + r() * 5 - 2.5, y = 53 + Math.sin(a) * q * .92 + r() * 5 - 2.5; if (visage && Math.abs(x - 50) < 33 && y > 37 && y < 73) continue; s += f(x, y, i) } return s }
const BLOB = 'M50 13C66 11 74 20 84 30 95 41 96 56 90 70 84 85 68 91 50 91S14 86 9 70C4 55 6 40 17 29 27 19 36 15 50 13z';
let uid = 0;
function slimeSVG(sl = S.slime, o = {}) {
  visage = o.face !== false; const id = 's' + (++uid), c = COUL[sl.c], m = MARB[sl.m], fill = sl.c === 'arc' ? `url(#${id}g)` : c, d = o.d || BLOB, r = seeded(o.seed || 77);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${o.vb || '0 4 100 94'}" width="400" height="376">${sl.c === 'arc' ? `<linearGradient id="${id}g" x2="1" y2=".5"><stop stop-color="#ff7ab8"/><stop offset=".25" stop-color="#ffc04d"/><stop offset=".5" stop-color="#a8ec6a"/><stop offset=".75" stop-color="#6fd0ff"/><stop offset="1" stop-color="#c08bff"/></linearGradient>` : ''}<clipPath id="${id}c"><path d="${d}"/></clipPath><g stroke="${INK}" stroke-width="4" stroke-linejoin="round"><path d="${d}" fill="${fill}" stroke="none"/><g clip-path="url(#${id}c)">${m ? `<g fill="none" stroke="${m}" stroke-width="7" stroke-linecap="round" opacity=".8"><path d="M2 40C20 22 34 52 52 36S84 22 100 40M0 66c18-14 30 10 50-2s34-6 52 4M22 92c10-14 24-2 34-8s20-4 26 4"/></g>` : ''}<path d="M4 72c12 16 80 16 92 0v30H4z" fill="${INK}" opacity=".13" stroke="none"/>${DECO[sl.d](r)}</g>${o.line === false ? '' : `<path d="${d}" fill="none"/>`}${o.face === false ? '' : Dessin.face(50, 50, 1.35, o.m || 'langue')}${o.shine === false ? '' : Dessin.shine(28, 29, 1.1)}</g></svg>`;
}
const uri = s => 'data:image/svg+xml,' + encodeURIComponent(s);
function paint() { const r = document.documentElement.style, c = COUL[S.slime.c]; r.setProperty('--slime', c); r.setProperty('--dark', clar(c, -.35)); $('hero').src = uri(hero()); $('marmite').dataset.k = '' }
function hero() { const inner = slimeSVG(S.slime, { m: 'langue' }).replace('width="400" height="376"', 'x="62" y="30" width="176" height="150"'), own = Object.values(MOTS).filter(m => stars(m)), side = own.length > 3 ? shuffle(own).slice(0, 4) : ['15.1.4', '10.2.4', '14.1.2', '16.1.7'].map(i => MOTS[i]), at = [[-104, 92], [-28, 116], [226, 116], [302, 92]]; return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-110 6 520 206" width="1040" height="412"><g stroke="${INK}" stroke-width="5" stroke-linejoin="round"><path d="M44 34h212l-10 22c24 20 34 52 34 86 0 46-22 62-130 62S20 188 20 142c0-34 10-66 34-86z" fill="#e9fbff" fill-opacity=".75"/></g>${inner}<g fill="none" stroke="${INK}" stroke-width="5" stroke-linejoin="round"><path d="M44 34h212l-10 22c24 20 34 52 34 86 0 46-22 62-130 62S20 188 20 142c0-34 10-66 34-86z"/><path d="M36 18h228q8 0 8 9t-8 9H36q-8 0-8-9t8-9z" fill="#fff"/></g><path d="M40 92q-8 26-6 56" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".9"/>${side.map((m, i) => `<image href="${Dessin.url(m, Math.max(1, stars(m)))}" x="${at[i][0]}" y="${at[i][1]}" width="${i % 3 ? 92 : 108}" height="${i % 3 ? 92 : 108}"/>`).join('')}</svg>` }
const STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.500l2.900 6.300 6.800.8-5 4.700 1.300 6.800L12 17.700l-6 3.400 1.300-6.800-5-4.700 6.800-.8z" fill="#ffd12e" stroke="#2b1240" stroke-width="1.800" stroke-linejoin="round"/></svg>', starRow = n => [0, 1, 2].map(i => i < n ? STAR : STAR.replace('<svg', '<svg class="off"')).join('');
const LOCK = '<svg class="lock" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.600" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="3" fill="currentColor"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';

/* ---------- confetti and drops ---------- */
const fx = $('fx'), fc = fx.getContext('2d'); let bits = [];
function burst(x, y, n, cols, pow = 1, kind = 'goutte') { if (matchMedia('(prefers-reduced-motion:reduce)').matches) n = Math.ceil(n / 5); for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = (120 + Math.random() * 520) * pow; bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 260 * pow, r: kind === 'goutte' ? 5 + Math.random() * 13 : 6 + Math.random() * 7, c: pick(cols), t: 0, l: .8 + Math.random() * .8, k: kind, a, s: Math.random() * 12 - 6 }) } }
const CONF = ['#ff5fb8', '#ffd12e', '#35a0f2', '#a8ec6a', '#a56bff', '#fff'];
function drawFx(dt) {
  if (!bits.length) { if (fx.on) { fc.clearRect(0, 0, fx.width, fx.height); fx.on = 0 } return } fx.on = 1; if (fx.width !== innerWidth || fx.height !== innerHeight) { fx.width = innerWidth; fx.height = innerHeight } fc.clearRect(0, 0, fx.width, fx.height);
  for (const b of bits) { b.t += dt; b.vy += 1300 * dt; b.vx *= 1 - dt; b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.s * dt; const k = Math.min(1, (b.l - b.t) * 4); if (k <= 0) continue; fc.fillStyle = b.c; fc.strokeStyle = INK; fc.lineWidth = 2.5; if (b.k === 'goutte') { fc.beginPath(); fc.arc(b.x, b.y, b.r * k, 0, 7); fc.fill(); fc.stroke() } else { fc.save(); fc.translate(b.x, b.y); fc.rotate(b.a); fc.fillRect(-b.r * k, -b.r * k * .55, b.r * 2 * k, b.r * 1.1 * k); fc.restore() } } bits = bits.filter(b => b.t < b.l && b.y < innerHeight + 40);
}

/* ---------- screens ---------- */
let screen = 'menu', phase = '', playing = false; const SCR = ['menu', 'carte', 'jeu', 'petrin', 'salle'];
function go(s) { screen = s; for (const k of SCR) $(k).hidden = k !== s; $('over').hidden = true; $('over').replaceChildren(); hud(); if (s !== 'petrin') knead = null }
function hud() { const deep = screen !== 'menu' || !$('over').hidden, inLevel = (screen === 'jeu' || screen === 'petrin') && L; $('back').hidden = !deep; document.querySelector('a.home').hidden = deep; $('niv').hidden = $('oeufs').hidden = !inLevel; $('snd').querySelector('.x').style.display = S.snd ? 'none' : ''; $('snd').querySelector('.w').style.display = S.snd ? '' : 'none' }
let tt; function toast(t) { const e = $('toast'); e.textContent = t; e.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => e.classList.remove('on'), 2600) }
function over(cls, html) { const o = $('over'); o.hidden = false; const b = el('div', cls, html); o.replaceChildren(b); if (cls === 'panel') $('menu').hidden = true; hud(); return b }
function menu() { hush(); L = null; phase = ''; playing = false; go('menu'); $('m-salle').innerHTML = (S.jour === today() ? '' : LOCK) + 'Salle de jeu'; $('hero').src = uri(hero()) }
function back() { sfx('tap'); const from = screen; if (!$('over').hidden && screen === 'menu') return menu(); if (from === 'jeu' || from === 'petrin') { run++; hush(); L = null; playing = false; phase = ''; return carte() } if (from === 'salle') { room.leave(); return room.from === 'carte' ? carte() : menu() } menu() }

/* ---------- shelves ---------- */
let cur = 0;
function jar(k, face, label, id) {                                                      // k: how full, 0 to 3
  const y = 176 - k * 38, c = COUL[S.slime.c]; return `<svg class="pot" viewBox="0 -44 180 252" preserveAspectRatio="xMidYMax meet" aria-hidden="true">${face.top}<g stroke="${INK}" stroke-width="5" stroke-linejoin="round"><path d="M34 34h112c4 12 24 18 24 44v96q0 28-28 28H38q-28 0-28-28V78c0-26 20-32 24-44z" fill="#eefcff" fill-opacity=".85"/>${k ? `<path d="M12 ${y}q13-10 26 0t26 0 26 0 26 0 26 0 26 0V174q0 26-26 26H38q-26 0-26-26z" fill="${S.slime.c === 'arc' ? '#ff8ad0' : c}" stroke-width="4"/>` : ''}<path d="M34 34h112c4 12 24 18 24 44v96q0 28-28 28H38q-28 0-28-28V78c0-26 20-32 24-44z" fill="none"/><rect x="26" y="14" width="128" height="24" rx="10" fill="#ff9ad0"/></g><path d="M26 84q-4 20-2 60" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round"/>${face.in}<g>${label}</g></svg>`;
}
function carte(n = S.ecole[0]) {
  if (cur && n === S.ecole[0]) n = cur; cur = n; playing = false; go('carte'); const b = $('listes'); b.replaceChildren(...LISTES.map(l => { const x = el('button', (S.ecole.includes(l.n) ? 'ecole ' : '') + (S.boss[l.n] ? 'fini' : ''), l.n > 16 ? '★' : l.n); x.setAttribute('aria-label', 'Liste ' + l.n); x.setAttribute('aria-pressed', l.n === n); x.dataset.n = l.n; x.onclick = () => { sfx('tap'); carte2(l.n) }; return x })); shelf();
}
const carte2 = n => { cur = n; carte(n) };
function shelf() {
  const l = LISTES[cur - 1], all = allOf(l), got = all.filter(stars).length, e = $('etagere'); e.innerHTML = `<div><h2>${l.n > 16 ? '' : 'Liste ' + l.n + ' : '}${l.titre}</h2><p>${got} squishies sur ${all.length}</p></div><div id="jars"></div>`;
  for (const N of l.niveaux) {
    const st = levelStars(N), ok = open(N), some = N.mots.filter(stars), b = el('button', 'jar' + (ok ? '' : ' non')); b.dataset.niv = N.id; b.setAttribute('aria-label', `Niveau ${N.num}, ${N.mots.length} mots, ${st} étoiles${ok ? '' : ', fermé'}`);
    const pics = N.mots.slice(0, 3).map((m, i) => stars(m) ? `<image href="${Dessin.url(m, stars(m))}" x="${[24, 84, 54][i]}" y="${[132, 132, 84][i]}" width="70" height="70"/>` : '').join('');
    b.innerHTML = jar(some.length ? Math.max(.6, st) : 0, { in: pics, top: [0, 1, 2].map(i => `<g transform="translate(${42 + i * 34} -40) scale(1.2)">${(i < st ? STAR : STAR.replace('#ffd12e', '#ffffff90')).replace('<svg', '<svg width="24" height="24"')}</g>`).join('') }, ok ? `<g transform="translate(90 ${some.length ? 66 : 122})" text-anchor="middle"><text class="big" font-size="${some.length ? 44 : 74}" y="16" fill="#fff" stroke="${INK}" stroke-width="9" paint-order="stroke" stroke-linejoin="round" style="font-family:Modak">${N.num}</text></g>` : `<g transform="translate(62 90) scale(2.400)" color="${INK}">${LOCK.replace('class="lock"', 'width="24" height="24"')}</g>`);
    b.onclick = () => { if (!ok) { sfx('no'); toast('Finis d’abord le niveau ' + (N.num - 1) + '.'); return } sfx('squish'); start(N) }; $('jars').append(b);
  }
  const ok = bossOpen(l), b = el('button', 'jar' + (ok ? '' : ' non')); b.dataset.niv = 'boss'; b.setAttribute('aria-label', 'Grande dictée' + (ok ? '' : ', fermée')); b.innerHTML = `<svg class="pot" viewBox="0 -44 180 252" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><text x="90" y="-18" text-anchor="middle" font-size="25" fill="${INK}">Grande dictée</text><image href="${Dessin.url({ boss: l.n }, ok ? S.boss[l.n] ? 3 : 1 : 0)}" x="-4" y="22" width="188" height="188"/>${ok ? '' : `<g transform="translate(62 96) scale(2.400)" color="${INK}">${LOCK.replace('class="lock"', 'width="24" height="24"')}</g>`}</svg>`;
  b.onclick = () => { if (!ok) { sfx('no'); toast('Finis tous les niveaux de la liste pour réveiller le monstre.'); return } sfx('splat'); start(null, l) }; $('jars').append(b);
}

/* ---------- a level ---------- */
let L = null, M = null, run = 0;                                                         // L: the level being played, M: the word being written
function start(N, boss) {
  audio(); run++; let words; if (N) words = levelStars(N) ? shuffle(N.mots) : N.mots.slice(); else words = shuffle(allOf(boss)).sort((a, b) => (W(b.id)[3] - W(a.id)[3]) || stars(a) - stars(b)).slice(0, 8), words = shuffle(words);
  L = { N, boss, todo: words.slice(), n: words.length, i: 0, words, up: {}, before: N ? levelStars(N) : 0 }; playing = true; $('niv').textContent = N ? 'Niveau ' + N.num : 'Grande dictée'; if (boss) { $('marmite').dataset.k = 'boss'; $('marmite').innerHTML = `<img id="boss" alt="" src="${Dessin.url({ boss: boss.n })}">` } else pot(); next(boss && 'boss');
}
function pot() {
  const m = $('marmite'), k = JSON.stringify(S.slime); if (m.dataset.k === k) return; m.dataset.k = k; const d = 'M40 78C40 50 360 50 360 78V120C352 210 300 226 200 226S48 210 40 120z';
  const s = '<clipPath id="pot"><path d="' + d + '"/></clipPath><g clip-path="url(#pot)">' + slimeSVG(S.slime, { d: 'M-40-40H140V140H-40z', face: false, shine: false, line: false, vb: '4 18 92 58' }).replace('width="400" height="376"', 'x="38" y="50" width="324" height="180" preserveAspectRatio="xMidYMid slice"') + '</g>';
  m.innerHTML = `<svg viewBox="0 0 400 270" aria-hidden="true"><g stroke="${INK}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"><path d="M96 218l-16 42M304 218l16 42" stroke-width="16"/><path d="M96 218l-16 42M304 218l16 42" stroke="#8d78b5" stroke-width="5"/><path d="M160 262c-8-14 6-20 4-32 14 6 16 14 14 20 8-6 8-16 6-24 18 8 22 26 14 36zM210 262c-6-12 8-16 4-28 16 8 22 18 16 28z" fill="#ff9f1c" stroke-width="4"/></g>${s}<g stroke="${INK}" stroke-width="6" fill="none" stroke-linejoin="round"><path d="${d}" fill="#dff8ff" fill-opacity=".22"/><ellipse class="surf" cx="200" cy="74" rx="152" ry="22" fill="var(--slime)" stroke-width="5"/><path d="M28 58h344q12 0 12 11t-12 11H28q-12 0-12-11t12-11z" fill="none" stroke="none"/></g><g class="bul" fill="#ffffffa0" stroke="${INK}" stroke-width="4"><circle cx="150" cy="70" r="11"/><circle cx="246" cy="66" r="8"/></g><path d="M58 112q0 56 28 84" fill="none" stroke="#fff" stroke-width="11" stroke-linecap="round" opacity=".85"/></svg>`;
}
const eggs = () => { $('oeufs').innerHTML = [...Array(L.n)].map((_, i) => `<i class="${i < L.i ? 'ok' : i === L.i ? 'on' : ''}"></i>`).join(''); $('oeufs').setAttribute('aria-label', L.i + ' mots sur ' + L.n) };
function next(intro) {
  const w = L.todo.shift(); if (!w) return finish(); go('jeu'); const again = L.up[w.id] === 'revient', st = stars(w), mode = L.boss ? 1 : again || st === 0 ? 0 : st;       // 0 a few letters, 1 the whole keyboard, 2 and 3 the same without the number of letters
  M = { w, st, tray: mode === 0, free: mode >= 2, again, err: 0, shown: false, at: 0, typed: w.parts.map(p => p.w ? mode >= 2 ? [] : Array(p.w.length).fill(null) : null), zz: {} }; M.at = w.parts.findIndex(p => p.w); eggs(); build(); draw(); lesson(false); tip(again ? 'Ce mot revient. Tu vas y arriver !' : L.i < 2 && !S.seen.t1 ? 'Écoute le mot, puis lance les bonnes lettres.' : ''); listen(intro ? [intro, .4] : again ? ['revient', .3] : L.i ? [.25] : [.5]);
}
const dict = w => ['m' + w.id].concat(VOIX['p' + w.id] ? [.45, 'p' + w.id, .5, 'm' + w.id] : [.7, 'm' + w.id]);
function listen(pre = []) { const l = pre.concat(dict(M.w)); say(l); if (S.snd) $('ear').classList.add('on') }
function tip(t) { $('tip').textContent = t || '' }

/* letters to choose from: those of the word, and traps that look or sound like them */
const TRAP = { e: 'éè', 'é': 'eè', 'è': 'ée', 'ê': 'èe', 'ë': 'ée', a: 'oà', 'à': 'aâ', 'â': 'aà', o: 'ôu', 'ô': 'ou', s: 'czs', c: 'sk', z: 's', t: 'dt', d: 'tb', p: 'bq', b: 'dp', x: 'sz', k: 'cq', q: 'kp', g: 'j', j: 'g', i: 'yl', y: 'i', m: 'nm', n: 'mn', u: 'nv', v: 'fu', f: 'v', h: 'n', l: 'il', r: 'nr', N: 'm', '-': 'e', "'": 's' };
const KB = ['abcdefghijklm', 'nopqrstuvwxyz', "éèêëàâôîçùû-'"], show = c => c === "'" ? '’' : c;
function build() {
  const t = $('tray'), w = M.w; t.replaceChildren(); t.className = M.tray ? '' : 'cl'; const add = (c, cls, txt) => { const b = el('button', 'l' + (cls || ''), txt || show(c)); b.dataset.c = c; if (c === "'") b.setAttribute('aria-label', 'apostrophe'); if (c === '-') b.setAttribute('aria-label', 'trait d’union'); b.onclick = () => put(c, b); t.append(b); return b };
  if (M.tray) { const need = w.parts.reduce((a, p) => p.w ? a.concat([...p.w]) : a, []), extra = [], n = Math.max(3, Math.min(5, 12 - need.length)), last = w.parts.filter(p => p.w).pop(), quiet = last.s.includes(last.w.length - 1); if (!quiet && need.length > 2) extra.push(pick(['e', 's', 't'])); const nu = { 'é': 'e', 'è': 'e', 'ê': 'e', 'ë': 'e', 'à': 'a', 'â': 'a', 'ô': 'o' }; for (const c of need) if (nu[c] && !need.includes(nu[c]) && !extra.includes(nu[c])) extra.push(nu[c]);       // the letter without its accent is always there
    for (const c of shuffle(need)) { if (extra.length >= n) break; const q = [...(TRAP[c] || '')].filter(x => !extra.includes(x) && !need.includes(x)); if (q.length) extra.push(pick(q)) } while (extra.length < Math.min(3, n)) { const c = pick([...'aeiourstln']); if (!extra.includes(c)) extra.push(c) } for (const c of shuffle(need.concat(extra))) add(c) }
  else { KB.forEach((r, i) => { for (const c of r) add(c, i === 2 ? ' ac' : '') }); if (M.free && w.parts.filter(p => p.w).length > 1) add(' ', ' esp', 'mot suivant') }
}
const eq = (a, b) => a !== null && a !== undefined && a.toLowerCase() === b.toLowerCase();
const Z = '<svg class="z" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5h13L6 19h13" fill="none" stroke="#2b1240" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><path d="M5 5h13L6 19h13" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>', EYES = '<svg class="oe" viewBox="0 0 40 10" aria-hidden="true"><path d="M4 3q5 6 11 0M25 3q5 6 11 0" fill="none" stroke="#2b1240" stroke-width="3" stroke-linecap="round"/></svg>';
function sizeWord() { let u = 0; M.w.parts.forEach((p, i) => { u += p.w ? Math.max(p.w.length, M.free ? M.typed[i].length + 1 : 1) * 1.1 + .4 : p.t.trim().length * .4 + .3 }); const small = innerHeight < 560 || innerWidth < 560, max = small ? 50 : Math.min(96, innerHeight * .115), W1 = innerWidth - 40; let s = W1 / u; if (s < 44 && !small && innerWidth < innerHeight) s = Math.min(max, W1 / u * 1.7); document.documentElement.style.setProperty('--s', Math.floor(Math.max(24, Math.min(max, s))) + 'px') }
function draw(o = {}) {                                                                   // o.full: the right word with its sleeping letters
  sizeWord(); const box = $('mot'); box.replaceChildren(); const cu = cursor(); M.w.parts.forEach((p, i) => {
    if (!p.w) { if (p.t.trim()) box.append(el('span', '', p.t.trim().replace(/'/g, '’'))); return } const d = el('span', 'part' + (M.free && !o.full ? ' lib' : '')), T = o.full ? [...p.w] : M.typed[i];
    T.forEach((c, j) => { const z = o.full ? p.s.includes(j) : (M.zz[i] || []).includes(j) && !c, b = el('button', 'sl' + (c ? ' f' : '') + (z ? ' dodo' : '') + (!o.full && cu && cu[0] === i && cu[1] === j ? ' cur' : ''), (c ? show(c) : '') + (z ? (c ? '' : EYES) + Z : '')); b.setAttribute('aria-label', c ? 'Enlever ' + c : 'case vide'); if (o.full) b.disabled = true; else b.onclick = () => take(i, j); d.append(b) });
    if (M.free && !o.full && M.at === i) d.append(el('span', 'sl cur')); if (M.free && !o.full) d.onclick = e => { if (e.target === d) { M.at = i; draw() } }; box.append(d);
  });
}
function cursor() { if (M.free) return null; for (let i = 0; i < M.typed.length; i++) if (M.typed[i]) { const j = M.typed[i].indexOf(null); if (j >= 0) return [i, j] } return null }
const cell = (i, j) => { const ps = $('mot').querySelectorAll('.part'), k = M.w.parts.slice(0, i).filter(p => p.w).length; return ps[k] && ps[k].children[j] };
function put(c, b) {
  if (phase !== 'ecrire' && phase !== '') return; if (c === ' ') { const nx = M.w.parts.findIndex((p, i) => p.w && i > M.at); M.at = nx >= 0 ? nx : M.w.parts.findIndex(p => p.w); sfx('tap'); return draw() }
  let i, j; if (M.free) { i = M.at; j = M.typed[i].length; if (j > M.w.parts[i].w.length + 4) return sfx('no') } else { const q = cursor(); if (!q) { sfx('no'); return tip('Tout est plein. Enlève une lettre, ou mélange !') } i = q[0]; j = q[1] }
  const good = M.w.parts[i].w[j]; if (good && good !== good.toLowerCase() && eq(c, good)) c = good; const from = b && b.getBoundingClientRect(); M.typed[i][j] = c; if (M.tray && b) { b.disabled = true; (M.used = M.used || []).push({ i, j, b }) } if (M.zz[i]) M.zz[i] = M.zz[i].filter(q => q !== j); tip(''); draw(); sfx('plop'); const e = cell(i, j); if (e && from && e.animate) { const r = e.getBoundingClientRect(); e.animate([{ transform: `translate(${from.left + from.width / 2 - r.left - r.width / 2}px,${from.top - r.top}px) scale(1.2)` }, { transform: 'translate(0,-14px) scale(.9,1.2)', offset: .7 }, { transform: 'scale(1.18,.8)', offset: .86 }, { transform: 'none' }], { duration: 300, easing: 'ease-out' }) }
}
function take(i, j) { if (phase !== 'ecrire' && phase !== '') return; if (M.free) M.at = i; if (!M.typed[i][j]) return; sfx('off'); drop(i, j); draw() }
function drop(i, j) { if (M.used) { const k = M.used.findIndex(u => u.i === i && u.j === j); if (k >= 0) { M.used[k].b.disabled = false; M.used.splice(k, 1) } } if (M.free) M.typed[i].splice(j, 1); else M.typed[i][j] = null }
function erase() { if (phase === 'montre' || !M) return; for (let i = M.typed.length - 1; i >= 0; i--) { if (!M.typed[i] || M.free && i !== M.at) continue; for (let j = M.typed[i].length - 1; j >= 0; j--) if (M.typed[i][j]) return take(i, j) } sfx('no') }
function clearWord() { for (const u of M.used || []) u.b.disabled = false; M.used = []; M.typed = M.w.parts.map(p => p.w ? M.free ? [] : Array(p.w.length).fill(null) : null); M.at = M.w.parts.findIndex(p => p.w) }

/* the letters that are right and in the right order: longest common subsequence -> for each letter of the word, its place in what was typed, or -1 */
function align(t, w) { const n = t.length, m = w.length, D = [...Array(n + 1)].map(() => Array(m + 1).fill(0)); for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) D[i][j] = eq(t[i], w[j]) ? 1 + D[i + 1][j + 1] : Math.max(D[i + 1][j], D[i][j + 1]); const out = Array(m).fill(-1); let i = 0, j = 0; while (i < n && j < m) if (eq(t[i], w[j]) && D[i][j] === 1 + D[i + 1][j + 1]) out[j++] = i++; else if (D[i + 1][j] >= D[i][j + 1]) i++; else j++; return out }
function compare() {
  const r = { ok: true, wrong: [], miss: [], quiet: true, any: false }; M.w.parts.forEach((p, i) => {
    if (!p.w) return; const T = M.typed[i], at = [], t = []; T.forEach((c, j) => { if (c) { at.push(j); t.push(c); r.any = true } }); const same = T.length === p.w.length && T.every((c, j) => eq(c, p.w[j])); if (same) return; r.ok = false; let al = align(t, p.w); if (!M.free && T.every(Boolean)) { const pos = [...p.w].map((c, j) => eq(T[j], c) ? j : -1); if (pos.filter(q => q >= 0).length >= al.filter(q => q >= 0).length - 1) al = pos }
    const kept = al.filter(q => q >= 0); t.forEach((c, k) => { if (!kept.includes(k)) r.wrong.push([i, at[k]]) }); al.forEach((q, j) => { if (q < 0) { r.miss.push([i, j]); if (!p.s.includes(j)) r.quiet = false } }); (r.al = r.al || {})[i] = { al, t };
  }); return r;
}
async function check() {
  if (phase !== 'ecrire' && phase !== '' || !M) return; const my = run, r = compare(); if (!r.any) { sfx('no'); tip('Lance d’abord des lettres !'); return listen() } if (r.ok) return right();
  phase = 'attend'; const w = W(M.w.id); if (M.err === 0) { w[2]++; w[3] = 1; save() } M.err++; hush();
  if (M.err >= 2) { sfx('no'); for (const [i, j] of r.wrong) { const e = cell(i, j); if (e) e.classList.add('bad') } await sleep(700); if (my !== run) return; return reveal() }
  if (r.wrong.length) { sfx('no'); for (const [i, j] of r.wrong) { const e = cell(i, j); if (e) e.classList.add('bad') } const extra = !r.miss.length; tip(extra ? 'Il y a une lettre de trop.' : 'Une lettre gigote. Essaie encore !'); say(extra ? 'trop' : 'gigote'); await sleep(850); if (my !== run) return; sfx('pop') } else { sfx(r.quiet ? 'ronfle' : 'no'); tip(r.quiet ? 'Zzz… Il manque une lettre qui dort !' : 'Il manque une lettre.'); setTimeout(() => my === run && say(r.quiet ? 'dort' : 'manque'), r.quiet ? 500 : 0) }
  /* keep what is right, each letter in its own place, and show the holes */
  const old = M.used || [], T = M.typed; M.used = []; M.typed = M.w.parts.map((p, i) => { if (!p.w) return null; if (!r.al || !r.al[i]) return [...p.w]; const { al, t } = r.al[i]; return al.map((q, j) => q < 0 ? null : t[q] && p.w[j]) }); M.free = false;
  if (M.tray) { const pool = old.map(u => u.b); for (const b of pool) b.disabled = false; M.typed.forEach((row, i) => row && row.forEach((c, j) => { if (!c) return; const k = pool.findIndex(b => eq(b.dataset.c, c)); if (k >= 0) { pool[k].disabled = true; M.used.push({ i, j, b: pool[k] }); pool.splice(k, 1) } })) }
  M.zz = {}; for (const [i, j] of r.miss) if (M.w.parts[i].s.includes(j)) (M.zz[i] = M.zz[i] || []).push(j); if (!M.tray) build(); phase = 'ecrire'; draw();
}
function lesson(on) { $('lecon').hidden = !on; $('tray').hidden = on; $('outils').style.visibility = on ? 'hidden' : ''; phase = on ? 'montre' : 'ecrire' }
function reveal() { M.shown = true; lesson(true); tip('Regarde bien le mot.'); $('lecon').querySelector('p').textContent = M.w.astuce; draw({ full: true }); say(['regarde', .3, 'm' + M.w.id]) }
$('cache').onclick = () => { sfx('tap'); M.free = false; M.zz = {}; M.err = 1; clearWord(); lesson(false); build(); draw(); tip('À toi ! Écris-le sans regarder.'); say(['cache', .3, 'm' + M.w.id]) };

async function right() {
  phase = 'attend'; const my = run, w = M.w, s = W(w.id), clean = M.err === 0, d = today(); S.seen.t1 = 1; tip(''); sfx('ta'); draw({ full: true }); const box = $('mot'); for (const b of box.querySelectorAll('.sl')) b.classList.remove('bad');
  let up = 0; if (clean && !M.again) { s[3] = 0; s[4]++ }
  if (M.shown && !M.again) { L.up[w.id] = 'revient'; L.todo.push(w) } else if (s[0] === 0) up = 1; else if (clean && !M.again && (s[0] === 1 || s[0] === 2 && d > s[1])) up = s[0] + 1;
  if (up) { s[0] = up; s[1] = d } save(); const back = L.up[w.id] === 'revient' && M.shown && !M.again; if (!back) { if (up) L.up[w.id] = up; L.i++ } eggs();
  await Promise.all([say(['b' + (1 + rnd(7))]), sleep(900)]); if (my !== run) return;
  /* the letters jump into the pot, or on the monster */
  const pot = $('marmite').getBoundingClientRect(), X = pot.left + pot.width / 2, Y = pot.top + pot.height * (L.boss ? .5 : .3), bs = [...box.querySelectorAll('.sl')]; bs.forEach((b, i) => { const r = b.getBoundingClientRect(); if (b.animate) b.animate([{ transform: 'none' }, { transform: `translate(${(X - r.left - r.width / 2) * .5}px,${-30}px) scale(1.1)`, offset: .4 }, { transform: `translate(${X - r.left - r.width / 2}px,${Y - r.top - r.height / 2}px) scale(.3)`, opacity: 1, offset: .96 }, { transform: `translate(${X - r.left - r.width / 2}px,${Y - r.top}px) scale(.1)`, opacity: 0 }], { duration: 420, delay: i * 70, fill: 'forwards', easing: 'ease-in' }); setTimeout(() => { if (my !== run) return; sfx(L && L.boss ? 'splat' : 'plouf'); burst(X, Y, 4, [COUL[S.slime.c]], .5) }, 400 + i * 70) });
  await sleep(560 + bs.length * 70); if (my !== run) return;
  if (L.boss) { const b = $('boss'); if (b && !back) { b.style.transform = `scale(${(1 - .68 * L.i / L.n).toFixed(3)})`; sfx('boing', 1) } await sleep(700); if (my === run) next(); return }
  if (back || !up) { await sleep(150); if (my === run) next(); return } hatch(w, up);
}

/* ---------- kneading, then the squishy comes out ---------- */
let pate, knead = null;
function hatch(w, up) {
  go('petrin'); if (!pate) pate = new Pate($('petrin').querySelector('canvas')); pate.size(); pate.list = []; const r = Math.min(pate.w * .3, pate.h * .3), b = pate.add(up === 1 ? uri(slimeSVG(S.slime, { vb: '-6 -4 112 112' }).replace('height="376"', 'height="400"')) : Dessin.url(w, up - 1), pate.w / 2, pate.h * .5, r); pate.img(Dessin.url(w, up)); b.vs = 6; knead = { b, w, up, p: 0, out: false, y: pate.h * .5, r }; phase = 'petrir'; $('pt').textContent = 'Malaxe !'; $('ps').innerHTML = '<div id="jauge"><i></i></div>'; say('malaxe'); if (up > 1) { knead.p = .55; gauge() }
}
const gauge = () => { const i = document.querySelector('#jauge i'); if (i) i.style.width = Math.min(100, knead.p * 100) + '%' };
function work(d) { if (!knead || knead.out) return; const o = Math.floor(knead.p * 6); knead.p += d; gauge(); if (Math.floor(knead.p * 6) > o) { sfx('squish'); burst(knead.b.x, knead.b.y, 3, [COUL[S.slime.c]], .5) } if (knead.p >= 1) out() }
async function out() {
  const K = knead, my = run; K.out = true; phase = 'attend'; K.b.vs = 16; await sleep(260); if (my !== run) return; const cols = K.up === 3 ? ['#ffd12e', '#fff6a8', '#ffb52e'] : K.up === 2 ? ['#fff', '#ffd6f0', COUL[S.slime.c]] : [COUL[S.slime.c], clar(COUL[S.slime.c], .4)]; burst(K.b.x, K.b.y, 46, cols, 1.1); K.b.url = Dessin.url(K.w, K.up); K.y = pate.h * (innerHeight < 560 ? .42 : .455); K.r = Math.min(pate.w * .3, pate.h * (innerHeight < 560 ? .23 : .25)); Object.assign(K.b, { held: false, dentTo: 0, toX: 0, toY: 0, sqTo: 0, vs: -15 }); sfx(K.up === 3 ? 'or' : 'eclos'); phase = 'eclos';
  $('pt').textContent = K.up === 1 ? 'Nouveau squishy !' : K.up === 2 ? 'Pailleté !' : 'Doré !'; $('ps').innerHTML = `<div class="m">${wordHTML(K.w)}</div>${K.w.phrase ? `<p>${K.w.phrase.replace(/'/g, '’')}</p>` : ''}<button class="b go" id="suite">Suivant</button>`; $('suite').onclick = () => { if (my !== run || phase !== 'eclos') return; sfx('tap'); knead = null; next() }; hud(); say([K.up === 1 ? 'nouveau' : K.up === 2 ? 'paillettes' : 'dore', .2, 'm' + K.w.id]);
}
const wordHTML = w => w.parts.map(p => p.w ? [...p.w].map((c, j) => p.s.includes(j) ? `<span class="q">${show(c)}</span>` : show(c)).join('') : p.t.replace(/'/g, '’')).join('');

/* ---------- end of a level ---------- */
function finish() {
  phase = 'fin'; playing = false; const N = L.N, boss = L.boss, my = run, words = L.words; S.jour = today(); let html = '', ing = '', voice = ['fin']; const nextN = N && NIVEAUX[NIVEAUX.indexOf(N) + 1], done = N ? N.id : 'b' + boss.n;
  if (N && !S.done[done] && S.ing < INGR.length) { const k = INGR[S.ing++]; ing = k; voice.push(.3, 'ingredient') } S.done[done] = (S.done[done] || 0) + 1; if (boss) { S.boss[boss.n] = (S.boss[boss.n] || 0) + 1; voice = ['gagne'] } save(); cur = N ? N.L.n : boss.n; carte(cur);
  const st = N ? levelStars(N) : 0, wait = N && words.some(m => stars(m) === 2 && W(m.id)[1] === today()), prev = ing && { ...S.slime, [ing[0]]: ing.slice(2) };
  html = `<h2>${N ? `Niveau ${N.num} réussi !` : 'Tu as gagné !'}</h2>` + (N ? `<div class="stars">${starRow(st)}</div><div class="lot">${N.mots.map(m => `<span><img alt="" src="${Dessin.url(m, Math.max(1, stars(m)))}">${m.mot.replace(/'/g, '’')}</span>`).join('')}</div>` : `<img alt="" style="width:min(38vmin,260px)" src="${Dessin.url({ boss: boss.n }, 3)}"><p>Le monstre est devenu ton ami. Il est dans ta collection.</p>`)
    + (ing ? `<div class="info">${slimeSVG(prev, { face: false })}<span>Nouvel ingrédient pour ton slime : ${NOMS[ing]} !</span></div>` : wait ? `<div class="info">${STAR}<span>Reviens demain pour les squishies dorés !</span></div>` : '')
    + `<div class="row"><button class="b v" id="f-salle">Salle de jeu</button>${ing ? '<button class="b u" id="f-slime">Mon slime</button>' : ''}<button class="b go" id="f-next">${nextN && nextN.L === (N && N.L) ? 'Niveau suivant' : 'Continuer'}</button></div>`;
  L = null; over('card', html); sfx('win'); burst(innerWidth / 2, innerHeight * .4, 90, CONF, 1.5, 'confetti'); setTimeout(() => my === run && say(voice), 500);
  $('f-salle').onclick = () => { sfx('tap'); room.open('carte') }; if (ing) $('f-slime').onclick = () => { sfx('tap'); go('menu'); maker() }; $('f-next').onclick = () => { sfx('tap'); if (nextN && N && nextN.L === N.L) start(nextN); else carte(cur) };
}

/* ---------- playroom ---------- */
const room = (() => {
  let p, bodies = [], floor = 0, cx = 0, cy = 0, pad = false, down = false, from = 'menu', lastB = 0; const cv = $('salle').querySelector('canvas');
  const owned = () => Object.values(MOTS).filter(stars).map(m => ({ k: m.id, url: Dessin.url(m, stars(m)), n: m.mot, m })).concat(LISTES.filter(l => S.boss[l.n]).map(l => ({ k: 'b' + l.n, url: Dessin.url({ boss: l.n }), n: 'monstre', big: 1 }))).reverse();
  function size() { if (!p) return; p.size(); floor = p.h - 2 }
  function add(o, x) { const r = Math.min(p.w * .15, p.h * .19) * (o.big ? 1.35 : 1), b = p.add(o.url, x || p.w * (.15 + Math.random() * .7), -r, r); b.k = o.k; b.o_ = o; if (p.list.length > 7) { const q = p.list.shift(); mark(q.k, false) } mark(o.k, true) }
  const mark = (k, on) => { const e = $('bac').querySelector(`[data-k="${k}"]`); if (e) e.classList.toggle('on', on) };
  return {
    get from() { return from }, get pad() { return pad }, set pad(v) { pad = v; $('curs').hidden = !v || !Manette.active }, get list() { return p ? p.list : [] },
    open(f) {
      from = f; hush(); L = null; go('salle'); phase = ''; playing = true; if (!p) p = new Pate(cv); p.list = []; const O = owned(); $('bac').replaceChildren(...O.map(o => { const b = el('button', '', `<img alt="" loading="lazy" src="${o.url}">`); b.dataset.k = o.k; b.setAttribute('aria-label', o.n); b.onclick = () => { const i = p.list.findIndex(q => q.k === o.k); if (i >= 0) { p.list.splice(i, 1); mark(o.k, false); sfx('off') } else { add(o); sfx('plop'); if (o.m) say('m' + o.m.id) } }; return b })); size(); cx = p.w / 2; cy = p.h * .5; O.slice(0, innerWidth < 700 ? 3 : 5).forEach((o, i, a) => setTimeout(() => screen === 'salle' && add(o, p.w * (i + 1) / (a.length + 1)), i * 160)); say('salle'); room.pad = Manette.active;
    },
    leave() { playing = false; if (p) p.list = [] ; touches.clear() }, size, hit: (x, y) => pickBody(p, x, y), get p() { return p }, get floor() { return floor },
    step(dt) {
      if (!p) return; const G = 1700, B = p.list; if (pad) { const c = $('curs'); c.style.left = cx + 'px'; c.style.top = cy + 'px' }
      for (const b of B) {
        if (b.held) { const lim = .72, l = Math.hypot(b.gx, b.gy) || 1, k = Math.min(1, lim * b.r / l); b.toX = b.gx * k / b.r; b.toY = b.gy * k / b.r; const over = Math.max(0, l - lim * b.r * .8); b.vx += (b.gx / l * over * 14 - b.vx * 9) * dt; b.vy += (b.gy / l * over * 14 - b.vy * 9) * dt; if (over < 4) b.vy += G * dt * .8 } else b.vy += G * dt;
        b.x += b.vx * dt; b.y += b.vy * dt; const R1 = b.r * .82; let hit = 0; if (b.y > floor - R1) { hit = b.vy; b.y = floor - R1; if (b.vy > 0) b.vy = b.vy > 160 ? -b.vy * .52 : 0; b.vx *= 1 - 3.2 * dt } if (b.x < R1) { hit = Math.max(hit, -b.vx); b.x = R1; b.vx = Math.abs(b.vx) * .7 } if (b.x > p.w - R1) { hit = Math.max(hit, b.vx); b.x = p.w - R1; b.vx = -Math.abs(b.vx) * .7 } if (b.y < R1 * .4 && b.vy < 0 && b.y < -b.r) { b.vy = 0 }
        if (hit > 260) { b.vs += Math.min(11, hit / 130); if (performance.now() - lastB > 60) { lastB = performance.now(); sfx('boing', Math.min(1, hit / 1400)) } } b.vr += (-b.rot * 60 - b.vr * 7 + b.vx * .02) * dt; b.rot += b.vr * dt; b.sqTo = b.held && b.gx * b.gx + b.gy * b.gy < 900 && b.y > floor - R1 - 4 ? .42 : 0; p.soft(b, dt);
      }
      for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) { const a = B[i], b = B[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, m = (a.r + b.r) * .78; if (d >= m) continue; const nx = dx / d, ny = dy / d, o = (m - d) / 2, wa = a.held ? .15 : 1, wb = b.held ? .15 : 1; a.x -= nx * o * wa; a.y -= ny * o * wa; b.x += nx * o * wb; b.y += ny * o * wb; const v = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; if (v < 0) { a.vx += nx * v * .8; a.vy += ny * v * .8; b.vx -= nx * v * .8; b.vy -= ny * v * .8; if (v < -200) { a.vs += Math.min(6, -v / 150); b.vs += Math.min(6, -v / 150); if (performance.now() - lastB > 90) { lastB = performance.now(); sfx('boing', .4) } } } }
      p.draw();
    },
    stick(x, y, dt) { cx = Math.max(0, Math.min(p.w, cx + x * 760 * dt)); cy = Math.max(0, Math.min(floor + 20, cy + y * 760 * dt)); if (down) grabMove('pad', cx, cy) }, btn(on) { down = on; if (on) grab('pad', p, cx, cy); else letGo('pad') }
  };
})();

/* ---------- fingers: press, pull, let go (kneading and playroom) ---------- */
const touches = new Map();
function pickBody(p, x, y) { for (let i = p.list.length - 1; i >= 0; i--) { const b = p.list[i], q = p.local(b, x, y); if (Math.hypot(q[0], q[1]) < .95) return b } return null }
function grab(id, p, x, y) { const b = pickBody(p, x, y); if (!b || b.held) return; const q = p.local(b, x, y); b.held = true; b.tx = q[0] * .9; b.ty = q[1] * .9; b.dentTo = .85; b.gx = b.gy = 0; touches.set(id, { b, p, x, y, lx: x, ly: y, h: [] }); sfx('squish'); if (p === pate) work(.09) }
function grabMove(id, x, y) { const t = touches.get(id); if (!t) return; const b = t.b, d = Math.hypot(x - t.lx, y - t.ly); t.lx = x; t.ly = y; if (t.p === pate) { const X = (x - t.x) / b.r, Y = (y - t.y) / b.r, l = Math.hypot(X, Y) || 1, k = Math.min(1, .95 / l); b.toX = X * k; b.toY = Y * k; b.dentTo = Math.max(.1, .85 - l); work(d / b.r * .085) } else { b.gx = x - (b.x + b.tx * b.r); b.gy = y - (b.y + b.ty * b.r); b.dentTo = Math.max(.15, .85 - Math.hypot(b.gx, b.gy) / b.r); t.h.push([performance.now(), x, y]); if (t.h.length > 6) t.h.shift() } }
function letGo(id) { const t = touches.get(id); if (!t) return; touches.delete(id); const b = t.b; b.held = false; b.dentTo = b.toX = b.toY = 0; sfx('release'); if (t.p !== pate && t.h.length > 1) { const a = t.h[0], z = t.h[t.h.length - 1], dt = Math.max(.02, (performance.now() - a[0]) / 1000); const m = 2200; b.vx = Math.max(-m, Math.min(m, (z[1] - a[1]) / dt * .8)); b.vy = Math.max(-m, Math.min(m, (z[2] - a[2]) / dt * .8)) } }
for (const [s, get] of [['petrin', () => pate], ['salle', () => room.p]]) { const c = $(s).querySelector('canvas'); c.addEventListener('pointerdown', e => { const r = c.getBoundingClientRect(); try { c.setPointerCapture(e.pointerId) } catch {} grab(e.pointerId, get(), e.clientX - r.left, e.clientY - r.top) }); c.addEventListener('pointermove', e => { const r = c.getBoundingClientRect(); grabMove(e.pointerId, e.clientX - r.left, e.clientY - r.top) }); for (const k of ['pointerup', 'pointercancel']) c.addEventListener(k, e => letGo(e.pointerId)) }

/* ---------- album, slime maker, parents ---------- */
const head = (t, x = 'Fermer') => `<div class="hd"><h2>${t}</h2><button class="b go x">${x}</button></div><div class="bd"></div>`;
const nums = (sel, f) => { const d = el('div', 'nums'); d.append(...LISTES.map(l => { const b = el('button', '', l.n > 16 ? '★' : l.n); b.setAttribute('aria-pressed', !!sel(l.n)); b.setAttribute('aria-label', 'Liste ' + l.n); b.onclick = () => { sfx('tap'); f(l.n) }; return b })); return d };
function album(n = cur || S.ecole[0]) {
  const l = LISTES[n - 1], tot = Object.values(MOTS), b = over('panel', head('Ma collection')), bd = b.querySelector('.bd'), g = el('div', 'grid'); b.style.setProperty('--hd', '#ffd12e'); b.querySelector('.x').onclick = () => { sfx('tap'); menu() }; b.querySelector('h2').insertAdjacentHTML('afterend', `<span>${tot.filter(stars).length} squishies sur ${tot.length}</span>`);
  for (const m of allOf(l)) { const s = stars(m), c = el('button', 'it s' + s, `<img alt="" src="${Dessin.url(m, s)}">${s ? wordHTML(m).replace(/<\/?span[^>]*>/g, '') : '?'}`); c.onclick = () => { if (s) { sfx('squish'); say('m' + m.id) } else sfx('no'); if (c.animate) c.animate([{ transform: 'none' }, { transform: 'scale(1.1,.82)' }, { transform: 'scale(.94,1.08)' }, { transform: 'none' }], 320) }; g.append(c) }
  g.append(el('div', 'it s' + (S.boss[n] ? 3 : 0), `<img alt="" src="${Dessin.url({ boss: n }, S.boss[n] ? 1 : 0)}">${S.boss[n] ? 'Monstre' : '?'}`)); bd.append(nums(k => k === n, k => { cur = k; album(k) }), g);
}
function maker(top = 0) {
  const b = over('panel', head('Mon slime', 'C’est prêt !')), bd = b.querySelector('.bd'); b.style.setProperty('--hd', 'var(--slime)'); b.querySelector('.x').onclick = () => { sfx('tap'); menu() }; const g = el('div', 'cree', `<div class="v">${slimeSVG()}</div><div></div>`), r = g.lastChild; bd.append(g);
  for (const [t, k, O] of [['Couleur', 'c', COUL], ['Tourbillon', 'm', MARB], ['Décoration', 'd', DECO]]) { const d = el('div', 'opt', `<h3>${t}</h3><div></div>`); for (const v in O) { const ok = have(k + '-' + v), x = el('button', 'dot' + (S.slime[k] === v ? ' on' : '') + (ok ? '' : ' non'), ok ? slimeSVG({ c: k === 'c' ? v : S.slime.c, m: k === 'm' ? v : 'rien', d: k === 'd' ? v : 'rien' }, { face: false, shine: false, d: 'M-10-10H110V110H-10z', vb: '20 20 60 60' }) : LOCK); x.setAttribute('aria-label', NOMS[k + '-' + v] || v); x.onclick = () => { if (!ok) { sfx('no'); toast('Finis un nouveau niveau pour le gagner.'); return } sfx('squish'); S.slime[k] = v; save(); paint(); maker(bd.scrollTop) }; d.lastChild.append(x) } r.append(d) } bd.scrollTop = top; if (!top && !S.seen.sl) { S.seen.sl = 1; say('slime') }
}
function parents() {
  const b = over('panel', head('Parents')), bd = b.querySelector('.bd'), all = Object.values(MOTS), see = all.filter(m => S.m[m.id] && S.m[m.id][3]).sort((x, y) => S.m[y.id][2] - S.m[x.id][2]), good = all.filter(m => S.m[m.id] && S.m[m.id][4] && !S.m[m.id][3]), tag = m => `<span class="r">${m.mot}${S.m[m.id][2] > 1 ? ' × ' + S.m[m.id][2] : ''}</span>`; b.querySelector('.x').onclick = () => { sfx('tap'); menu() }; bd.className = 'bd par';
  bd.innerHTML = `<h3>Listes de l’école en ce moment</h3><p>Touchez une ou deux listes : le jeu s’ouvre dessus.</p><div id="p-l"></div><h3>Mots à revoir (${see.length})</h3><div class="mots">${see.map(tag).join('') || '<p>Aucun pour le moment.</p>'}</div><h3>Mots réussis du premier coup (${good.length})</h3><div class="mots">${good.map(m => `<span>${m.mot}</span>`).join('') || '<p>Aucun pour le moment.</p>'}</div><h3>Comment ça marche</h3><p>Un mot juste donne un squishy. Au deuxième passage, tout le clavier : il devient pailleté. Au troisième, un autre jour et sans voir le nombre de lettres : il devient doré. Un mot raté deux fois revient à la fin du niveau.</p>`;
  bd.querySelector('#p-l').append(nums(n => S.ecole.includes(n), n => { const i = S.ecole.indexOf(n); if (i >= 0) { if (S.ecole.length > 1) S.ecole.splice(i, 1) } else { S.ecole.push(n); if (S.ecole.length > 2) S.ecole.shift() } S.ecole.sort((x, y) => x - y); cur = 0; save(); parents() }));
  const sh = el('button', 'b y', 'Envoyer la liste'); b.querySelector('.x').before(sh); sh.onclick = async () => { const t = `Labo à squishies, ${new Date().toLocaleDateString('fr-CA')}\nÀ revoir : ${see.map(m => m.mot + (S.m[m.id][2] > 1 ? ' (' + S.m[m.id][2] + ' fois)' : '')).join(', ') || 'aucun'}\nRéussis du premier coup : ${good.map(m => m.mot).join(', ') || 'aucun'}`; try { if (navigator.share) await navigator.share({ text: t }); else { await navigator.clipboard.writeText(t); toast('Liste copiée.') } } catch (e) { if (!e || e.name !== 'AbortError') toast('Prenez cette page en photo.') } };
}

/* ---------- buttons ---------- */
$('play').onclick = () => { sfx('squish'); carte() }; $('m-album').onclick = () => { sfx('tap'); album() }; $('m-slime').onclick = () => { sfx('tap'); maker() }; $('m-par').onclick = () => { sfx('tap'); parents() }; $('m-salle').onclick = () => { if (S.jour !== today()) { sfx('no'); return toast('Finis d’abord un niveau aujourd’hui !') } sfx('tap'); room.open('menu') };
$('back').onclick = back; $('ear').onclick = () => { if (!S.snd) { S.snd = 1; save(); hud() } audio(); if (M && phase !== 'attend') listen() }; $('eff').onclick = erase; $('mix').onclick = check; $('snd').onclick = () => { S.snd = S.snd ? 0 : 1; if (!S.snd) hush(); save(); hud(); sfx('tap') };
addEventListener('pointerdown', audio, { capture: true }); addEventListener('contextmenu', e => e.preventDefault()); document.addEventListener('visibilitychange', () => { if (document.hidden) hush() });
addEventListener('keydown', e => { if (screen !== 'jeu' || phase !== 'ecrire' || e.ctrlKey || e.metaKey || e.altKey || Pause.locked) return; if (e.key === 'Backspace') { e.preventDefault(); return erase() } const k = e.key === '’' ? "'" : e.key.toLowerCase(); if (k.length !== 1) return; const b = [...$('tray').children].find(b => b.dataset.c.toLowerCase() === k && !b.disabled); if (b) { e.preventDefault(); b.click() } });
let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { if (screen === 'jeu' && M) draw(phase === 'montre' ? { full: true } : {}); if (pate && screen === 'petrin') { pate.size(); if (knead) { knead.b.x = pate.w / 2; knead.y = pate.h * (knead.out ? .455 : .5); knead.r = Math.min(pate.w * .3, pate.h * (knead.out ? .25 : .3)) } } room.size() }, 90) });
let last = 0; function frame(t) { requestAnimationFrame(frame); const dt = Math.min(.033, (t - last) / 1000 || 0); last = t; if (Pause.locked || document.hidden) return; if (screen === 'petrin' && knead) { knead.b.rot = Math.sin(t / 500) * .03; if (!knead.b.held) knead.b.sqTo = Math.sin(t / 420) * .05; const b = knead.b, q = Math.min(1, dt * 9); b.y += (knead.y - b.y) * q; b.r += (knead.r - b.r) * q; pate.soft(b, dt); pate.draw() } else if (screen === 'salle') room.step(dt); drawFx(dt) }
window.Labo = { S, room, start, right, check, menu, carte, album, maker, parents, slimeSVG, work, save, get L() { return L }, get M() { return M }, get phase() { return phase }, get screen() { return screen }, get knead() { return knead } };

/* Xbox controller or TV remote (see manette.js) */
{
  const vis = id => !$(id).hidden, click = q => { const e = document.querySelector(q); if (e && !e.disabled) e.click() }; let a = 0;
  Manette.start({
    keys: true, play: () => !vis('over') && (screen === 'petrin' && phase === 'petrir' || screen === 'salle' && room.pad), hold: () => !vis('over') && phase === 'attend' && (screen === 'jeu' || screen === 'petrin'), help: '<span><b class="mb X">X</b> effacer</span><span><b class="mb Y">Y</b> écouter</span>',
    screen: () => [screen, vis('over') && $('over').querySelector('h2') && $('over').querySelector('h2').textContent, phase === 'attend' ? 'a' : phase, M && screen === 'jeu' && M.w.id, screen === 'carte' && cur], first: () => vis('over') ? ['#f-next', '.dot.on', '.it', '.x'] : screen === 'menu' ? ['#play'] : screen === 'carte' ? ['.jar:not(.non)'] : screen === 'jeu' ? phase === 'montre' ? ['#cache'] : ['#tray .l'] : screen === 'petrin' ? ['#suite'] : ['#bac button'],
    press(n, on) { if (screen === 'petrin') { if (on && /^(a|x|up|down|left|right)$/.test(n) && knead) { const b = knead.b; b.tx = Math.random() * 1.2 - .6; b.ty = Math.random() * 1.2 - .6; b.vd += 9; b.vpx += rnd(12) - 6; b.vpy += rnd(12) - 6; work(.12) } return } if (n === 'a') room.btn(on); else if (on && (n === 'b' || n === 'y')) { room.btn(false); room.pad = false; setTimeout(() => Manette.focus('#bac button.on') || Manette.focus('#back'), 0) } else if (on && n === 'start') back() },
    stick(x, y, dt) { if (screen === 'salle') room.stick(x, y, dt); else if (knead && !knead.out && (x || y)) { const b = knead.b; b.tx = -x * .3; b.ty = -y * .3; b.toX = x * .7; b.toY = y * .7; a = 1; work(dt * .45) } else if (a && knead) { a = 0; knead.b.toX = knead.b.toY = 0; sfx('release') } },
    other(n) { if (screen !== 'jeu') return; if (n === 'x') erase(); else if (n === 'y') click('#ear') }, nav(d, e) { if (screen === 'salle' && d === 'up' && e.closest('#bac')) { room.pad = true; return true } return false },
    back() { if (vis('over')) { const x = document.querySelector('#over .x') || $('f-next'); if (x) x.click(); return } if (screen === 'menu') return false; back() }, menu() { Manette.focus(screen === 'menu' ? 'a.home' : '#back') }, wake() { audio(); if (screen === 'salle') room.pad = true }
  });
}
paint(); menu(); requestAnimationFrame(frame);
Pause.start({ text: 'Le labo est fermé.', playing: () => playing, warn: toast, sound: sfx, lock: () => { hush(); touches.clear() }, unlock: () => { } });
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => { });
})();
