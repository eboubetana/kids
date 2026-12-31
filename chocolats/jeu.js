/* Crossed words in pictures, in French and in English. The words and the grids are in grilles.js (made by outils/grilles-chocolats.js),
   the drawings in ../labo/dessins.js and dessins-en.js. The coins are the lab's: they are read and written in the lab's own saved game. */
(() => {
const $ = id => document.getElementById(id), rnd = n => Math.floor(Math.random() * n), pick = a => a[rnd(a.length)], sleep = ms => new Promise(r => setTimeout(r, ms));
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1), t = a[i]; a[i] = a[j]; a[j] = t } return a };
const el = (t, cls, html) => { const e = document.createElement(t); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e };
const today = () => { const d = new Date(); return Math.floor((d - d.getTimezoneOffset() * 6e4) / 864e5) };
const { P, C, E, R, G: Gr, both, face, shine, INK } = Dessin;

/* ---------- saved game ----------  n[level] = [stars 0-3, day of the last star]   w[word] = [times right, mistakes, 1 if it must be seen again]   jour: day of the last daily grid   or: times the big grid was done */
const KEY = 'chocolats', vide = () => ({ n: {}, w: {}, jour: 0, or: 0, kdo: {} }), S = { fr: vide(), en: vide(), lang: 'fr', snd: 1, vu: {} };
try { const v = JSON.parse(localStorage.getItem(KEY)); if (v) { Object.assign(S, v); for (const l of ['fr', 'en']) S[l] = Object.assign(vide(), v[l]) } } catch {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)) } catch {} };
try { navigator.storage && navigator.storage.persist && navigator.storage.persist().catch(() => { }) } catch {}
/* the lab's saved game: always read again before it is changed */
function labo(change) {
  let v = null; try { v = JSON.parse(localStorage.getItem('labo')) } catch {} v = v || {};
  if (v.coins === undefined) v.coins = 20 + 3 * Object.keys(v.m || {}).filter(k => v.m[k][0]).length + 10 * Object.keys(v.boss || {}).length;           // same start as in ../labo/jeu.js
  v.own = v.own || {}; if (change) { change(v); try { localStorage.setItem('labo', JSON.stringify(v)) } catch {} } return v;
}

/* ---------- words and levels ---------- */
const GR = GRILLES, L = () => S[S.lang], D = () => GR[S.lang], en = () => S.lang === 'en', stars = n => (L().n[n] || [0])[0], open = n => n === 0 || stars(n - 1) > 0, done = () => D().niveaux.filter((_, i) => stars(i)).length;
const dessin = (m, st = 1) => Dessin.wrap(Dessin.A[m.dessin](), st).replace('<svg ', '<svg class="dd" aria-hidden="true" ');
/* What each star asks. French: 1 the right letters, 2 some letters too many, 3 the whole keyboard, another day.
   English is heard before it is written, so the right letters are always given: 2 the voice says the word and she finds the picture, 3 the same grid again another day. */
const mode = n => { const [s, day] = L().n[n] || [0, 0]; return s < 2 ? s + 1 : s === 2 && today() <= day ? 2 : 3 };
const CADEAUX = { fr: ['lapin', 'gateau', 'chocofont'], en: ['bus', 'cabine', 'globe'] };                                                              // one for every four levels; drawn in ../labo/decor.js
const PIEGES = { a: 'eo', b: 'dp', c: 'sk', d: 'bt', e: 'éa', f: 'v', g: 'j', i: 'yl', j: 'g', k: 'c', l: 'i', m: 'n', n: 'm', o: 'au', p: 'bq', q: 'p', r: 'l', s: 'cz', t: 'd', u: 'on', v: 'f', x: 's', y: 'i', z: 's', 'é': 'eè', 'è': 'éê', 'ê': 'èe', 'â': 'ae', 'ô': 'oa' };

/* ---------- sound ---------- */
let ac, master, bin, clips = {}, live = [], turn = 0, noise;
function audio() { if (ac) { if (ac.state === 'suspended') ac.resume(); return ac } try { ac = new (window.AudioContext || window.webkitAudioContext)(); master = ac.createGain(); master.connect(ac.destination) } catch {} return ac }
const load = () => bin || (bin = fetch('voix.bin').then(r => { if (!r.ok) throw 0; return r.arrayBuffer() }).catch(() => (bin = null))); load();
const clip = k => clips[k] || (clips[k] = Promise.resolve(load()).then(b => b && VOIX[k] ? ac.decodeAudioData(b.slice(VOIX[k][0], VOIX[k][0] + VOIX[k][1])) : null).catch(() => null).then(b => { if (!b) delete clips[k]; return b }));
const hush = () => { turn++; for (const n of live) try { n.stop() } catch {} live = []; $('ear').classList.remove('parle') };
async function say(...list) {                                                           // names of clips, and numbers for pauses in seconds; true when it was heard to the end
  hush(); if (!S.snd || !audio()) return false; const my = turn; list = list.filter(k => typeof k === 'number' || VOIX[k]); const bufs = await Promise.all(list.map(k => typeof k === 'number' ? k : clip(k))); if (my !== turn || Pause.locked) return false; let t = ac.currentTime + .05; $('ear').classList.add('parle');
  for (const b of bufs) if (typeof b === 'number') t += b; else if (b) { const n = ac.createBufferSource(); n.buffer = b; n.connect(master); n.start(t); live.push(n); t += b.duration + .05 } await sleep((t - ac.currentTime) * 1000); if (my === turn) $('ear').classList.remove('parle'); return my === turn;
}
function tone(f, d = .12, type = 'sine', v = .16, to, at = 0) { if (!S.snd || !audio()) return; const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g); g.connect(master); o.start(t); o.stop(t + d + .02) }
function hiss(d = .15, f = 1800, v = .12, q = 1, to) { if (!S.snd || !audio()) return; if (!noise) { noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const a = noise.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1 } const t = ac.currentTime, n = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); n.buffer = noise; b.type = 'bandpass'; b.frequency.setValueAtTime(f, t); if (to) b.frequency.exponentialRampToValueAtTime(to, t + d); b.Q.value = q; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); n.connect(b); b.connect(g); g.connect(master); n.start(t); n.stop(t + d) }
const SFX = {
  tap: () => tone(520, .07, 'triangle', .14, 700), plop: () => { const f = 240 + rnd(120); tone(f, .13, 'sine', .24, f * 2.2) }, off: () => tone(520, .16, 'sine', .16, 170), squish: () => { hiss(.17, 500, .2, 3, 1500); tone(150 + rnd(60), .15, 'sine', .15, 90) }, no: () => { tone(300, .16, 'triangle', .16, 250); tone(250, .2, 'triangle', .14, 200, .15) },
  mot: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, .2, 'triangle', .15, 0, i * .07)), win: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, .22, 'triangle', .15, 0, i * .11)), or: () => [784, 988, 1175, 1568, 1976].forEach((f, i) => tone(f, .5, 'sine', .12, 0, i * .08)), pop: () => { tone(180, .16, 'sine', .3, 900); hiss(.12, 2600, .2, 1) },
  key: () => tone(600, .06, 'triangle', .12), bad: () => SFX.no(), ok: () => SFX.mot(), coin: () => { tone(988, .08, 'square', .05); tone(1319, .26, 'square', .05, 0, .07) }
};
const sfx = k => SFX[k] && SFX[k]();

/* ---------- small things ---------- */
const STAR = (on, nv) => `<svg viewBox="-11 -11 22 22" ${nv ? 'class="nv"' : ''} aria-hidden="true"><path d="M0-9.500l2.800 6 6.500.7-4.900 4.400 1.400 6.500L0 4.800l-5.800 3.300 1.400-6.500-4.900-4.400 6.500-.7z" fill="${on ? '#ffd12e' : '#fffdf8'}" stroke="${INK}" stroke-width="1.800" stroke-linejoin="round"/></svg>`, STARS = (s, nv) => `<div class="stars" role="img" aria-label="${s} étoile${s > 1 ? 's' : ''} sur 3">${[1, 2, 3].map(i => STAR(s >= i, i === nv)).join('')}</div>`;
const LOCK = `<svg class="gr" viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="3" fill="currentColor"/><path d="M8 11V7.500a4 4 0 0 1 8 0V11"/></svg>`, EAR = $('ear').querySelector('svg').outerHTML.replace('<svg ', '<svg class="gr" ');
let tt; function toast(t) { const e = $('toast'); e.textContent = t; e.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => e.classList.remove('on'), 2800) }
function coins() { const n = labo().coins; $('coins').textContent = n; $('cc').setAttribute('aria-label', n + ' pièces') }
function gain(n) { if (!n) return; labo(v => v.coins += n); if (G) G.coins += n; coins(); const c = $('cc'); c.classList.remove('plus'); void c.offsetWidth; c.classList.add('plus'); sfx('coin') }
const CONF = ['#ff6fb8', '#ffd12e', '#a8ec62', '#8fd8ff', '#fffdf8', '#8f4e25'];
function burst(x, y, n, pow = 1) { if (!document.body.animate || matchMedia('(prefers-reduced-motion:reduce)').matches) return; for (let i = 0; i < n; i++) { const e = el('i', 'cf'), a = Math.random() * 6.28, r = (60 + Math.random() * 230) * pow; e.style.cssText = `left:${x}px;top:${y}px;background:${pick(CONF)}`; document.body.append(e); e.animate([{ transform: 'none' }, { transform: `translate(${Math.cos(a) * r}px,${Math.sin(a) * r - 90 * pow}px) rotate(${rnd(400)}deg)`, offset: .45, easing: 'ease-in' }, { transform: `translate(${Math.cos(a) * r * 1.2}px,${Math.sin(a) * r + 330}px) rotate(${rnd(900)}deg)`, opacity: 0 }], { duration: 900 + rnd(700), easing: 'cubic-bezier(.1,.7,.4,1)' }).onfinish = () => e.remove() } }
const center = e => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2] };

/* a chocolate with a face: the hero of the game */
const cup = (x, y, s, body) => Gr(`translate(${x} ${y}) scale(${s})`, body), praline = (c, d, m, e) => P('M10 74C0 36 18 6 50 6s50 30 40 68z', c) + P('M17 38C22 14 38 10 50 10s28 4 33 28c-5 8-11-2-17 3s-9 7-13 1-10-2-14 3-9 1-22-7z', d, 'stroke-width="3"') + face(50, 55, 1.1, m, e) + P('M2 71l8 6 8-6 8 6 8-6 8 6 8-6 8 6 8-6 8 6 8-6 8 6 8-6-10 33H12z', '#fffdf8') + P('M17 82l3 17M34 82l1 17M50 82v17M66 82l-1 17M83 82l-3 17', 'none', 'stroke="#e3cfe0" stroke-width="3.500" stroke-linecap="round"') + shine(30, 20, .7);
const lettre = (c, x, y, r, f) => Gr(`translate(${x} ${y}) rotate(${r})`, R(-17, -17, 34, 34, 10, f) + `<text y="9" text-anchor="middle" font-family="Andika" font-size="27" font-weight="700" fill="#fff1da" stroke="none">${c}</text>`);
$('hero').innerHTML = `<svg viewBox="-104 -36 312 150"><g stroke="${INK}" stroke-width="4" stroke-linejoin="round">${cup(-82, 24, .78, praline('#5f3119', '#ff9ad0', 'langue', 'rond'))}${cup(106, 24, .78, praline('#fff0d4', '#8f4e25', 'w', 'joie'))}${cup(-3, -6, 1.12, praline('#8f4e25', '#ffd9a8', 'langue', 'rond'))}${lettre('m', -52, 2, -12, '#8f4e25')}${lettre('o', -14, -12, 8, '#5f3119')}${lettre('t', 118, -12, -8, '#5f3119')}${lettre('s', 156, 2, 12, '#8f4e25')}</g></svg>`;

/* ---------- screens ---------- */
let screen = 'menu', G = null, run = 0; const SCR = ['menu', 'boite', 'jeu'], vis = id => !$(id).hidden;
function go(s) { screen = s; for (const k of SCR) $(k).hidden = k !== s; $('over').hidden = true; $('over').replaceChildren(); hud() }
function hud() { const deep = screen !== 'menu' || vis('over'); $('back').hidden = !deep; document.querySelector('a.home').hidden = deep; $('m-par').hidden = deep; $('niv').hidden = screen !== 'jeu'; document.body.classList.toggle('en', en() && screen !== 'menu'); document.querySelector('meta[name=theme-color]').content = en() && screen !== 'menu' ? '#93dcf6' : '#ffb6dc'; coins(); const v = $('snd'); v.querySelector('.x').style.display = S.snd ? 'none' : ''; v.querySelector('.o').style.display = S.snd ? '' : 'none' }
function over(cls, html) { const o = $('over'), b = el('div', cls, html); o.hidden = false; o.replaceChildren(b); hud(); return b }
function menu() { run++; hush(); G = null; go('menu') }
function boite(l) {
  run++; if (l) S.lang = l; save(); G = null; go('boite'); const N = D().niveaux, first = N.findIndex((_, i) => !stars(i)), words = pool().length;
  $('onglets').replaceChildren(...[['fr', 'Français'], ['en', 'English']].map(([k, t]) => { const b = el('button', 'b', t); b.setAttribute('aria-pressed', S.lang === k); b.lang = k; b.onclick = () => { sfx('tap'); hush(); boite(k) }; return b }));
  $('cases').replaceChildren(...N.map((g, i) => {
    const s = stars(i), ok = open(i), m = D().mots[g.prix], b = el('button', 'case ' + (s ? 'ok' : i === first ? 'neuf' : 'non'), `<div class="d">${s ? dessin(m, s) : i === first ? `<em>${i + 1}</em>` : dessin(m, 0)}</div>${s || i === first ? STARS(s) : `<span>${i + 1}</span>`}` + (i % 4 === 3 && !L().kdo[(i - 3) / 4] ? Dessin.wrap(Dessin.A.cadeau(), 1).replace('<svg ', '<svg class="kdo" aria-hidden="true" ') : ''));
    b.setAttribute('aria-label', 'Niveau ' + (i + 1) + (s ? ', ' + s + ' étoile' + (s > 1 ? 's' : '') : ok ? '' : ', fermé')); b.onclick = () => { if (!ok) { sfx('no'); return toast('Finis d’abord le niveau ' + i + ' !') } sfx('squish'); s ? fiche(i) : niveau(i) }; return b;
  }));
  const j = $('b-jour'), o = $('b-or'), fait = L().jour === today(), all = first < 0; j.className = 'b ' + (words < 6 || fait ? 'non' : 'y'); j.innerHTML = (words < 6 ? LOCK : '') + (fait ? 'Grille du jour : réussie !' : 'La grille du jour'); o.className = 'b ' + (all ? 'y' : 'non'); o.innerHTML = (all ? '' : LOCK) + 'La grande grille dorée';
  j.onclick = () => { if (words < 6) { sfx('no'); return toast('Finis deux niveaux pour l’ouvrir !') } if (fait) { sfx('no'); return toast('Reviens demain pour une nouvelle grille !') } jour() };
  o.onclick = () => { if (!all) { sfx('no'); return toast('Remplis d’abord toute la boîte !') } start({ kind: 'or', g: D().or, mode: en() ? 1 : 2, nom: en() ? 'Big puzzle' : 'Grande grille', voix: 'or' }) };
}
/* a level already done: its chocolate, its words, and what the next star asks */
const DEFI = { fr: ['', 'Écris les mots avec les lettres données.', 'Attention, il y aura des lettres en trop.', 'Écris les mots avec le clavier, sans aide.'], en: ['', 'Écris les mots avec les lettres données.', 'Écoute le mot, touche la bonne image, puis écris-le.', 'Refais la grille : est-ce que tu te souviens ?'] };
function fiche(i) {
  const g = D().niveaux[i], s = stars(i), m = D().mots[g.prix], k = mode(i), attend = s === 2 && k === 2, b = over('card', `<h2>${en() ? 'Level' : 'Niveau'} ${i + 1}</h2><button class="gros" aria-label="Écraser le chocolat">${dessin(m, s)}</button>${STARS(s)}<p>${s === 3 ? 'Chocolat doré ! Tu peux rejouer pour le plaisir.' : attend ? 'Reviens demain pour l’étoile dorée ! En attendant, tu peux rejouer.' : 'Pour la prochaine étoile : ' + DEFI[S.lang][k]}</p><div class="row2"><button class="b x">Retour</button><button class="b go" id="f-next">Jouer</button></div>`);
  squash(b); b.querySelector('.x').onclick = () => { sfx('tap'); boite() }; $('f-next').onclick = () => { sfx('squish'); niveau(i) }; say((en() ? 'e' : 'f') + g.prix);
}
function squash(b) { const x = b.querySelector('.gros'); x.addEventListener('click', () => { sfx('squish'); if (x.animate) x.animate([{ transform: 'scale(1.18,.72)' }, { transform: 'scale(.9,1.14)' }, { transform: 'scale(1.05,.96)' }, { transform: 'none' }], 460) }) }
const niveau = i => start({ kind: 'niv', n: i, g: D().niveaux[i], mode: mode(i), neuf: mode(i) > stars(i), nom: (en() ? 'Level ' : 'Niveau ') + (i + 1) });

/* the grid of the day: words already found, first those to see again; the same grid all day long */
const pool = () => { const s = new Set(); D().niveaux.forEach((g, i) => { if (stars(i)) g.m.forEach(a => s.add(a[0])) }); return [...s] };
function jour() {
  let seed = today() * 7919 + (en() ? 31 : 7); const R = () => (seed = seed * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 5; i++) R();
  const all = pool().map(i => [((L().w[i] || [])[2] ? 0 : 1) + R() * .9, i]).sort((a, b) => a[0] - b[0]).map(a => ({ i: a[1], mot: D().mots[a[1]].mot, prio: (L().w[a[1]] || [])[2] ? 1 : 0 })); let g = null;
  for (let n = Math.min(5, all.length - 2); n >= 2 && !g; n--) g = Croise.faire(all.slice(0, 12), n, { max: 7, essais: 250, R }); if (!g) return toast('Oups ! Essaie demain.');
  start({ kind: 'jour', g: { W: g.W, H: g.H, m: g.mots.map(p => [p.m.i, p.x, p.y, p.d]) }, mode: en() ? 1 : 2, nom: en() ? 'Today' : 'Grille du jour', voix: 'jour' });
}

/* ---------- a grid ---------- */
function start(o) {
  run++; hush(); $('b-jour').blur(); G = { ...o, coins: 0, cur: -1, cells: new Map(), busy: false, cible: -1, lang: S.lang }; const g = o.g;
  G.W = g.m.map(([m, x, y, d], i) => { const M = D().mots[m], ks = [...M.mot].map((c, j) => { const k = (x + (d ? 0 : j)) + ',' + (y + (d ? j : 0)), q = G.cells.get(k) || { c, x: x + (d ? 0 : j), y: y + (d ? j : 0), v: '', ok: false, w: [] }; q.w.push(i); G.cells.set(k, q); return q }); return { i, id: m, M, d, px: d ? x : x - 1, py: d ? y - 1 : y, ks, fini: false, rate: 0 } });
  go('jeu'); $('niv').textContent = o.nom; $('ear').querySelector('span').textContent = en() ? 'Listen' : 'Écouter'; const box = $('grille'); box.replaceChildren();
  for (const q of G.cells.values()) { q.e = el('button', 'c'); q.e.tabIndex = -1; q.e.onclick = () => cell(q); box.append(q.e) }
  for (const w of G.W) { w.e = el('button', 'pic ' + (w.d ? 'v' : 'h'), dessin(w.M)); w.e.setAttribute('aria-label', 'Image ' + (w.i + 1)); w.e.onclick = () => image(w); box.append(w.e) }
  size(); tip(''); const v = o.voix ? [o.voix, .25] : [];
  if (!S.vu.but) { S.vu.but = 1; v.push('bonjour', .15, 'but', .3) } else if (!en() && G.mode === 2 && !S.vu.piege) { S.vu.piege = 1; v.push('piege', .25) } else if (!en() && G.mode === 3) v.push('clavier', .25); else if (en() && !S.vu.en) { S.vu.en = 1; v.push('e-go', .3) } save();
  if (en() && G.mode === 2) ask(['e-listen', .3]); else choose(easiest(), v);
}
const easiest = () => { const l = G.W.filter(w => !w.fini); return l.sort((a, b) => a.ks.filter(q => !q.ok).length - b.ks.filter(q => !q.ok).length || b.ks.some(q => q.ok) - a.ks.some(q => q.ok))[0] };
function size() { if (!G || screen !== 'jeu') return; const r = $('plateau').getBoundingClientRect(), c = Math.max(20, Math.floor(Math.min(r.width / G.g.W, r.height / G.g.H, 104))), b = $('grille'); document.documentElement.style.setProperty('--c', c + 'px'); b.style.width = c * G.g.W + 'px'; b.style.height = c * G.g.H + 'px'; for (const q of G.cells.values()) { q.e.style.left = q.x * c + 'px'; q.e.style.top = q.y * c + 'px' } for (const w of G.W) { w.e.style.left = w.px * c + 'px'; w.e.style.top = w.py * c + 'px' } }
addEventListener('resize', size);
const cur = () => G && G.cur >= 0 ? G.W[G.cur] : null, vides = w => w.ks.filter(q => !q.v), mots = w => (en() ? 'e' : 'f') + w.id, phrase = w => (en() ? 'ep' : 'fp') + w.id;
function paint() { const w = cur(), n = w && !w.fini && vides(w)[0]; for (const q of G.cells.values()) { q.e.textContent = q.v; q.e.className = 'c' + (q.ok ? ' ok' : q.v ? ' f' : '') + (w && !w.fini && w.ks.includes(q) ? ' act' : '') + (q === n ? ' cur' : '') } for (const x of G.W) { x.e.classList.toggle('act', x === w && !x.fini); x.e.classList.toggle('vu', x.fini); x.e.classList.toggle('quoi', G.cible >= 0 && !x.fini) } }
function tip(t) { $('tip').textContent = t }
/* the word to write now */
function choose(w, before = []) {
  const o = cur(); if (o && o !== w && !o.fini) for (const q of o.ks) if (!q.ok) q.v = ''; G.cur = w.i; G.cible = -1; G.hint = w.rate > 1; $('image').innerHTML = dessin(w.M); $('eff').hidden = false; tip(''); tray(w); paint(); G.fois = 0; say(...before, mots(w));
}
function tray(w) {
  const t = $('tray'), full = !en() && G.mode === 3, need = w.ks.filter(q => !q.ok).map(q => q.c); let l;
  if (full) l = [...'abcdefghijklmnopqrstuvwxyzéèêàâîôûç']; else { const add = []; if (!en() && G.mode === 2) { const can = shuffle([...new Set(need.flatMap(c => [...(PIEGES[c] || '')]))].filter(c => !need.includes(c))).concat(shuffle([...'aeioulrstnm']).filter(c => !need.includes(c))); for (const c of can) if (add.length < 3 && !add.includes(c)) add.push(c) } l = need.concat(add); for (let i = 0; i < 9; i++) { l = shuffle(l); if (l.length < 3 || l.slice(0, need.length).join('') !== need.join('')) break } }
  t.className = full ? 'cl' : ''; t.replaceChildren(...l.map(c => { const b = el('button', 'l' + (full && c > 'z' ? ' ac' : ''), c); b.dataset.c = c; b.onclick = e => { if (b.skip) { b.skip = 0; return } put(c, b) }; return b })); glow();
}
function glow() { const w = cur(), n = w && G.hint && !w.fini && vides(w)[0]; let ok = false; for (const b of $('tray').children) { const g = !!n && !ok && !b.disabled && b.dataset.c === n.c; b.classList.toggle('brille', g); if (g) ok = true } }
function put(c, b, q) {
  const w = cur(); if (!w || w.fini || G.busy) return; q = q || vides(w)[0]; if (!q) return; audio(); sfx('plop'); q.v = c; q.b = b; if (G.mode !== 3 || en()) b.disabled = true; paint(); q.e.classList.add('pop'); if (!vides(w).length) check(w); else { glow(); if (Manette.active && b.disabled) { const n = [...$('tray').children].find(x => !x.disabled); if (n) Manette.focus(n, true) } }
}
function free(q) { if (!q || q.ok || !q.v) return false; q.v = ''; if (q.b) q.b.disabled = false; q.b = null; return true }
function erase(q) { const w = cur(); if (!w || w.fini || G.busy) return; if (free(q || w.ks.filter(q => q.v && !q.ok).pop())) { sfx('off'); paint(); glow() } }
function image(w) {
  if (G.busy) return; audio(); if (w.fini) { sfx('squish'); return void say(mots(w), .2, phrase(w)) }
  if (G.cible >= 0) { if (w.i === G.cible) { sfx('mot'); return choose(w) } sfx('no'); w.e.animate && w.e.animate([{ transform: 'rotate(-10deg)' }, { transform: 'rotate(10deg)' }, { transform: 'none' }], 260); const m = G.W[G.cible]; tip('Ça, c’est « ' + w.M.mot + ' ». Écoute encore !'); return void say(mots(w), .5, 'eq' + m.id) }
  if (G.cur === w.i) { sfx('squish'); return listen() } sfx('squish'); choose(w);
}
function cell(q) { if (G.busy) return; const w = cur(); if (w && !w.fini && w.ks.includes(q)) { if (q.v && !q.ok) return erase(q); const o = q.w.map(i => G.W[i]).find(x => x !== w && !x.fini); if (o && G.cible < 0) image(o); return } const o = q.w.map(i => G.W[i]).sort((a, b) => a.fini - b.fini)[0]; if (o.fini || G.cible < 0) image(o) }
/* the word, then the word and its sentence */
function listen() { audio(); if (G.cible >= 0) return say('eq' + G.W[G.cible].id); const w = cur(); if (!w) return; G.fois++; G.fois % 2 ? say(mots(w), .25, phrase(w)) : say(mots(w)) }
/* English, second star: which picture is it? */
function ask(before = []) { const l = G.W.filter(w => !w.fini); G.cur = -1; G.cible = pick(l).i; $('image').innerHTML = EAR; $('tray').replaceChildren(); $('tray').className = ''; $('eff').hidden = true; tip('Écoute, puis touche la bonne image.'); paint(); say(...before, 'eq' + G.W[G.cible].id) }
async function check(w) {
  const bad = w.ks.filter(q => q.v !== q.c), my = run; G.busy = true; const [r, e, a] = L().w[w.id] || [0, 0, 0];
  if (!bad.length) {
    for (const q of w.ks) { q.ok = true; q.b = null } w.fini = true; L().w[w.id] = [r + 1, e, w.rate ? w.rate > 1 ? 1 : a : 0]; save(); await sleep(140); if (my !== run) return; paint(); sfx('mot'); w.ks.forEach((q, i) => setTimeout(() => q.e.classList.add('pop'), i * 60)); burst(...center(w.e), 14, .6); if (w.e.animate) w.e.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.35) rotate(-8deg)' }, { transform: 'scale(1)' }], 420);
    gain(G.neuf === false || w.rate ? 1 : 2); tip(w.M.phrase); $('tray').replaceChildren(); $('eff').hidden = true; G.busy = false; const last = G.W.every(x => x.fini); if (last) G.busy = true; const t0 = performance.now(), heard = await say(.35, mots(w), .2, phrase(w)); if (my !== run) return; if (!heard) { if (cur() !== w || G.cible >= 0) return; await sleep(Math.max(0, 2200 - performance.now() + t0)) } if (my !== run || cur() !== w || G.cible >= 0) return;
    if (last) return fini(); return en() && G.mode === 2 ? ask() : choose(easiest());
  }
  w.rate++; L().w[w.id] = [r, e + 1, w.rate > 1 ? 1 : a]; save(); sfx('no'); bad.forEach(q => q.e.classList.add('bad')); const v = en() ? w.rate > 1 ? 'e-look' : 'e-try' : w.rate > 1 ? 'brille' : 'gigote'; say(v, .3, mots(w)); await sleep(900); if (my !== run) return;
  bad.forEach(free); sfx('off'); G.hint = w.rate > 1; G.busy = false; paint(); glow(); tip(!en() && w.M.astuce ? w.M.astuce : 'Écoute bien, puis essaie encore.'); if (Manette.active) { const n = $('tray').querySelector('.brille') || [...$('tray').children].find(x => !x.disabled); if (n) Manette.focus(n, true) }
}

/* ---------- the end of a grid ---------- */
function fini() {
  const my = run; let s = 0, nv = 0, extra = '', kdo = -1, m = D().mots[(G.g.prix ?? G.g.m[0][0])], title = en() ? 'You did it!' : 'Grille réussie !', voice = [en() ? 'e-fin' : 'fin'], bonus = 0;
  if (G.kind === 'niv') {
    const [s0, day] = L().n[G.n] || [0, 0]; s = Math.max(s0, G.mode); if (s > s0) { nv = s; L().n[G.n] = [s, today()]; bonus = 5; if (!en() || s > 1) voice = [voice[0], .2, ['', 'nouveau', 'paillettes', 'dore'][s]] } extra = `${done()} chocolat${done() > 1 ? 's' : ''} sur ${D().niveaux.length}`; if (G.n % 4 === 3 && !L().kdo[(G.n - 3) / 4]) kdo = (G.n - 3) / 4;
  } else if (G.kind === 'jour') { if (L().jour !== today()) bonus = 10; L().jour = today(); extra = 'Reviens demain !' } else { bonus = L().or ? 5 : 30; L().or++; title = en() ? 'Champion!' : 'Bravo, championne !'; if (!en()) voice = ['orfin']; extra = 'Grande grille réussie' }
  save(); gain(bonus); sfx(s === 3 || G.kind === 'or' ? 'or' : 'win'); const n = G.n, next = G.kind === 'niv' && n + 1 < D().niveaux.length && !stars(n + 1), won = G.coins;
  const b = over('card' + (nv ? ' on3' : ''), `<h2>${title}</h2><button class="gros" aria-label="Écraser le chocolat">${G.kind === 'niv' ? dessin(m, s) : dessin(m, G.kind === 'or' ? 3 : 2)}</button>${G.kind === 'niv' ? STARS(s, nv) : ''}<div class="row2"><div class="chip" role="img" aria-label="${won} pièces gagnées"><span class="coin"></span>+ ${won}</div><div class="chip">${extra}</div></div><div class="row2">${kdo < 0 && next ? '<button class="b x">Ma boîte</button>' : ''}<button class="b go" id="f-next">${kdo >= 0 ? 'Continuer' : next ? 'Niveau suivant' : 'Continuer'}</button></div>`);
  squash(b); const x = b.querySelector('.x'); if (x) x.onclick = () => { sfx('tap'); boite() }; $('f-next').onclick = () => { sfx('squish'); kdo >= 0 ? surprise(kdo, next ? n + 1 : -1) : next ? niveau(n + 1) : boite() }; setTimeout(() => { if (my === run) burst(innerWidth / 2, innerHeight * .4, 46, 1.2) }, 120); say(.5, ...voice);
}
function surprise(i, next) {
  const k = CADEAUX[S.lang][i], O = Decor.OBJ[k], b = over('card', `<h2>Boîte surprise !</h2><button class="gros ferme" id="f-next" aria-label="Ouvrir la boîte">${dessin({ dessin: 'cadeau' })}</button><p id="q">Touche la boîte pour l’ouvrir.</p><div class="row2"></div>`), my = run; say('surprise'); let ouvert = false;
  $('f-next').onclick = () => {
    if (ouvert) return; ouvert = true; L().kdo[i] = 1; save(); labo(v => { v.own['obj-' + k] = 1 }); sfx('pop'); setTimeout(() => sfx('or'), 160); const g = b.querySelector('.gros'); g.className = 'gros'; g.id = ''; g.innerHTML = `<img alt="" src="${Decor.pic(k, '#ff6fb8')}">`; if (g.animate) g.animate([{ transform: 'scale(.2) rotate(-20deg)' }, { transform: 'scale(1.15)' }, { transform: 'none' }], 520); burst(...center(g), 40, 1.1);
    b.querySelector('#q').textContent = O[0] + ' ! Il t’attend dans le labo à squishies : touche « Décorer » pour le placer.'; const c = el('button', 'b go', next >= 0 ? 'Niveau suivant' : 'Continuer'); c.id = 'f-next'; c.onclick = () => { if (my !== run) return; sfx('squish'); next >= 0 ? niveau(next) : boite() }; b.querySelector('.row2').append(c); squash(b); Manette.active && Manette.focus(c, true);
  };
}

/* ---------- parents ---------- */
function parents() {
  const bloc = (l, t) => { const w = S[l].w, M = GR[l].mots, ids = Object.keys(w), see = ids.filter(i => w[i][2]), ok = ids.filter(i => w[i][0] && !w[i][2]), tag = (i, c) => `<span class="${c}" lang="${l}">${M[i].mot}</span>`; return `<h3>${t} : mots à revoir (${see.length})</h3><div class="mots">${see.map(i => tag(i, 'r')).join('') || '<p>Aucun pour le moment.</p>'}</div><h3>${t} : mots réussis (${ok.length} sur ${M.length})</h3><div class="mots">${ok.map(i => tag(i, '')).join('') || '<p>Aucun pour le moment.</p>'}</div>` };
  const b = over('panel', `<div class="hd"><h2>Parents</h2><button class="b" id="envoi">Envoyer la liste</button><button class="b x">Fermer</button></div><div class="bd">${bloc('fr', 'Français')}${bloc('en', 'Anglais')}<h3>Les étoiles</h3><p>En français : 1 étoile avec les lettres exactes, 2 avec trois lettres en trop, 3 avec le clavier, un autre jour. En anglais, les lettres sont toujours données : 2 étoiles quand elle trouve l’image en écoutant le mot, 3 quand elle refait la grille un autre jour.</p><h3>Mots à revoir</h3><p>Un mot écrit deux fois avec une erreur est à revoir. Il revient en premier dans la grille du jour, et il sort de la liste quand il est réussi du premier coup.</p><h3>Pièces</h3><p>Ce sont les mêmes que dans le labo à squishies.</p></div>`);
  b.querySelector('.x').onclick = () => { sfx('tap'); menu() }; b.querySelector('#envoi').onclick = async () => { const f = l => Object.keys(S[l].w).filter(i => S[l].w[i][2]).map(i => GR[l].mots[i].mot).join(', ') || 'aucun', t = `Les mots en chocolat, mots à revoir.\nFrançais : ${f('fr')}\nAnglais : ${f('en')}`; try { if (navigator.share) await navigator.share({ text: t }); else { await navigator.clipboard.writeText(t); toast('Liste copiée !') } } catch (e) { if (e.name !== 'AbortError') toast('La liste n’a pas pu être envoyée.') } };
}

/* ---------- buttons, drag, keyboard, controller ---------- */
function back() { sfx('tap'); if (vis('over')) return screen === 'menu' ? menu() : boite(); if (screen === 'jeu') return boite(); menu() }
$('m-fr').onclick = () => { audio(); sfx('squish'); boite('fr') }; $('m-en').onclick = () => { audio(); sfx('squish'); boite('en') }; $('m-par').onclick = () => { sfx('tap'); parents() }; $('back').onclick = back; $('ear').onclick = listen; $('image').onclick = listen; $('eff').onclick = () => erase(); $('snd').onclick = () => { S.snd = S.snd ? 0 : 1; save(); if (!S.snd) hush(); else sfx('tap'); hud() };
{
  let d = null; const T = $('tray');                                                    // a chocolate can also be dragged to its place
  T.addEventListener('pointerdown', e => { const b = e.target.closest('.l'); if (!b || b.disabled || d || G.busy) return; d = { b, x: e.clientX, y: e.clientY, id: e.pointerId, g: null } });
  addEventListener('pointermove', e => { if (!d || e.pointerId !== d.id) return; if (!d.g) { if (Math.hypot(e.clientX - d.x, e.clientY - d.y) < 12) return; const r = d.b.getBoundingClientRect(); d.g = d.b.cloneNode(true); d.g.id = 'vol'; d.g.style.cssText = `width:${r.width}px;height:${r.height}px;background:${getComputedStyle(d.b).backgroundColor}`; d.w = r.width; d.h = r.height; document.body.append(d.g); d.b.style.opacity = .25; sfx('tap') } d.g.style.left = e.clientX - d.w / 2 + 'px'; d.g.style.top = e.clientY - d.h * .7 + 'px' });
  const end = e => { if (!d || e.pointerId !== d.id) return; const k = d; d = null; if (!k.g) return; k.g.remove(); k.b.style.opacity = ''; k.b.skip = 1; setTimeout(() => k.b.skip = 0, 60); const w = cur(); if (e.type === 'pointercancel' || !w || G.busy) return; const c = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--c')), y = e.clientY - k.h * .2; let best = null, dist = c * 1.1; for (const q of vides(w)) { const [X, Y] = center(q.e), z = Math.hypot(e.clientX - X, y - Y); if (z < dist) { dist = z; best = q } } if (best) put(k.b.dataset.c, k.b, best); else sfx('off') };
  addEventListener('pointerup', end); addEventListener('pointercancel', end);
}
addEventListener('keydown', e => { if (screen !== 'jeu' || vis('over') || Pause.locked || e.ctrlKey || e.metaKey || e.altKey) return; if (e.key === 'Backspace') { e.preventDefault(); return erase() } if (e.key.length !== 1) return; const c = e.key.toLowerCase(), b = [...$('tray').children].find(x => !x.disabled && x.dataset.c === c); if (b) { e.preventDefault(); put(c, b) } });
Manette.start({
  help: '<span><b class="mb X">X</b> effacer</span><span><b class="mb Y">Y</b> écouter</span>',
  screen: () => [screen, vis('over') && ($('over').querySelector('h2') || {}).textContent, G && screen === 'jeu' && G.cur + '/' + G.cible, screen === 'boite' && S.lang],
  first: () => vis('over') ? ['#f-next', '.x'] : screen === 'menu' ? ['#m-fr'] : screen === 'boite' ? ['.case.neuf', '.case'] : G && G.cible >= 0 ? ['.pic.quoi'] : ['#tray .l', '#ear'],
  other(n) { if (screen !== 'jeu' || vis('over')) return; if (n === 'x') erase(); else if (n === 'y') listen() },
  back() { if (screen === 'menu' && !vis('over')) return false; back() }, menu() { Manette.focus(screen === 'menu' ? 'a.home' : '#back') }, wake() { audio() }
});
menu();
Pause.start({ text: 'La chocolaterie est fermée.', playing: () => screen === 'jeu', warn: toast, sound: sfx, lock: hush, unlock() { } });
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => { });
})();
