/* The game: days, orders, checking, coins, shop, album. The kitchen is in cuisine.js and the restaurant in salle.js. */
(() => {
const $ = id => document.getElementById(id), rnd = n => Math.floor(Math.random() * n), pick = a => a[rnd(a.length)], sleep = ms => new Promise(r => setTimeout(r, ms));
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1);[a[i], a[j]] = [a[j], a[i]] } return a };
const el = (t, cls, html) => { const e = document.createElement(t); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e };

/* ---------- ingredients: "des…", "pas de…", the noun alone, can it be counted? price in the shop (0: there from the start) ---------- */
const ING = {
  tomate: ['des tomates cerises', 'pas de tomates cerises', 'tomates cerises', 1, 0, 'Tomates'], olive: ['des olives', 'pas d’olives', 'olives', 1, 0, 'Olives'], champi: ['des champignons', 'pas de champignons', 'champignons', 1, 0, 'Champi­gnons'], poivron: ['des poivrons', 'pas de poivrons', 'poivrons', 1, 0, 'Poivrons'], mais: ['du maïs', 'pas de maïs', 'maïs', 0, 0, 'Maïs'],
  bulle: ['des bulles de slime', 'pas de bulles de slime', 'bulles de slime', 1, 15, 'Bulles'], oignon: ['des oignons', 'pas d’oignons', 'oignons', 1, 15, 'Oignons'], ananas: ['de l’ananas', 'pas d’ananas', 'ananas', 0, 20, 'Ananas'], basilic: ['du basilic', 'pas de basilic', 'basilic', 0, 20, 'Basilic'], poulet: ['du poulet', 'pas de poulet', 'poulet', 0, 25, 'Poulet'], crevette: ['des crevettes', 'pas de crevettes', 'crevettes', 1, 30, 'Crevettes'], oeuf: ['des œufs', 'pas d’œufs', 'œufs', 1, 30, 'Œufs'], etoile: ['des étoiles magiques', 'pas d’étoiles magiques', 'étoiles magiques', 1, 45, 'Étoiles']
};
const SAUCES = { tomate: ['à la sauce tomate', '#e8322b', 'Tomate'], creme: ['à la crème', '#fff3da', 'Crème'], slime: ['', '#7be026', 'Slime'] };
const DECOS = { guirlande: ['Guirlande', 15], plantes: ['Plantes', 15], ballons: ['Ballons', 20], tapis: ['Tapis', 20], tableaux: ['Tableaux', 25], aquarium: ['Aquarium', 40], jukebox: ['Juke-box', 45], boule: ['Boule disco', 50], fontaine: ['Fontaine de slime', 70] };
const FLOOR = { damier: ['Sol rouge', 0], menthe: ['Sol menthe', 15], bonbon: ['Sol bonbon', 15], nuit: ['Sol de nuit', 20] }, WALL = { bleu: ['Murs bleus', 0], rose: ['Murs roses', 15], soleil: ['Murs soleil', 15], slime: ['Murs slime', 20] };
const LOOK = {
  peau: ['Peau', ['#ffeadb', '#fddcc3', '#f8cfae', '#efbd96', '#dba275', '#b97648', '#8a5230', '#5c3420']], cheveux: ['Couleur des cheveux', ['#2a1a1a', '#5a3018', '#9a5a2a', '#e0a84a', '#d9502b', '#ff5fb8', '#7a4fe0', '#35a0f2']],
  coupe: ['Coiffure', { boucles: ['Bouclés', 0], long: ['Longs', 0], couettes: ['Couettes', 0], chignon: ['Chignon', 0], court: ['Courts', 0] }],
  chapeau: ['Chapeau', { toque: ['Toque', 0], rien: ['Rien', 0], bandana: ['Bandana', 10], noeud: ['Gros nœud', 10], casquette: ['Casquette pizza', 20], chat: ['Oreilles de chat', 25], couronne: ['Couronne', 40], slime: ['Chapeau slime', 45] }],
  tablier: ['Tablier', { rouge: ['Rouge', 0], bleu: ['Bleu', 0], violet: ['Violet', 0], arc: ['Arc-en-ciel', 25], slime: ['Slime', 30] }], lunettes: ['Lunettes', { rien: ['Rien', 0], coeur: ['Rouges', 15], etoile: ['Dorées', 15] }]
};

/* ---------- saved game (cookie + localStorage, like the other games) ---------- */
const KEY = 'pizzeria', dir = location.pathname.replace(/[^/]*$/, '');
const S = { day: 1, max: 1, coins: 0, own: [], deco: [], sol: 'damier', mur: 'bleu', album: {}, look: { peau: '#fddcc3', cheveux: '#5a3018', coupe: 'boucles', chapeau: 'toque', tablier: 'rouge', lunettes: 'rien' }, seen: {}, snd: 1, mus: 1, met: 0 };
try { const c = document.cookie.split('; ').find(c => c.startsWith(KEY + '=')), v = [localStorage.getItem(KEY), c && decodeURIComponent(c.slice(KEY.length + 1))].map(s => { try { return JSON.parse(s) } catch { return null } }).find(Boolean); if (v) Object.assign(S, v, { look: { ...S.look, ...v.look } }) } catch {}
const save = () => { const s = JSON.stringify(S); try { localStorage.setItem(KEY, s) } catch {} try { document.cookie = KEY + '=' + encodeURIComponent(s) + '; max-age=34560000; path=' + dir + '; SameSite=Lax' + (location.protocol === 'https:' ? '; Secure' : '') } catch {} };
const owned = k => (ING[k]?.[4] === 0) || S.own.includes(k), stock = () => Object.keys(ING).filter(owned);

/* ---------- sound: effects are synthesised; the voice is in voix.bin, one small mp3 per sentence ---------- */
let ac, master, musG, bin, clips = {}, live = [], turn = 0, speaking = 0;
function audio() { if (ac) { if (ac.state === 'suspended') ac.resume(); return ac } try { ac = new (window.AudioContext || window.webkitAudioContext)(); master = ac.createGain(); master.connect(ac.destination); musG = ac.createGain(); musG.gain.value = 0; musG.connect(ac.destination) } catch {} return ac }
const load = () => bin ||= fetch('voix.bin').then(r => { if (!r.ok) throw 0; return r.arrayBuffer() }).catch(() => (bin = null)); load();
const clip = k => clips[k] ||= load().then(b => b && VOIX[k] ? ac.decodeAudioData(b.slice(VOIX[k][0], VOIX[k][0] + VOIX[k][1])) : null).catch(() => null);
const hush = () => { turn++; for (const n of live) try { n.stop() } catch {} live = []; speaking = 0; document.querySelectorAll('.ear.on').forEach(e => e.classList.remove('on')) };
async function say(keys, rate = 1) {                                                   // resolves when the sentence is over
  hush(); if (!S.snd || !audio()) return 0; const my = turn, list = [].concat(keys); speaking = 1; const bufs = await Promise.all(list.map(clip)); if (my !== turn || Pause.locked) return 0; let t = ac.currentTime + .05; const t0 = t;
  for (const b of bufs) if (b) { const n = ac.createBufferSource(); n.buffer = b; n.playbackRate.value = rate; n.connect(master); n.start(t); live.push(n); t += b.duration / rate + .03 } D?.talk?.(t - t0); await sleep((t - ac.currentTime) * 1000); if (my === turn) { speaking = 0; document.querySelectorAll('.ear.on').forEach(e => e.classList.remove('on')) } return t - t0;
}
function tone(f, d = .12, type = 'sine', v = .16, to, at = 0) { if (!S.snd || !audio()) return; const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(master); o.start(t); o.stop(t + d + .02) }
let noise; function hiss(d = .15, f = 1800, v = .12, q = 1) { if (!S.snd || !audio()) return; if (!noise) { noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const a = noise.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1 } const t = ac.currentTime, n = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); n.buffer = noise; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); n.connect(b).connect(g).connect(master); n.start(t, Math.random() * .5, d); }
const SFX = {
  tap: () => tone(520, .07, 'triangle', .14, 700), pop: () => tone(330 + rnd(90), .11, 'sine', .22, 760), away: () => tone(520, .16, 'sine', .16, 170), roll: () => hiss(.16, 420, .16, .8), splat: () => { hiss(.12, 700, .14, 2); tone(190, .1, 'sine', .14, 110) }, grate: () => hiss(.09, 3800, .07, 1.5), cut: () => { hiss(.1, 3000, .16, 1); tone(180, .08, 'square', .05, 90) },
  ding: () => { tone(1320, .7, 'sine', .18); tone(1980, .5, 'sine', .08) }, hiss: () => hiss(.8, 2600, .16, .5), ta: () => [523, 659, 784].forEach((f, i) => tone(f, .16, 'triangle', .15, 0, i * .07)), bell: () => { tone(1568, .8, 'sine', .16); tone(2349, .5, 'sine', .07) }, coin: () => { tone(988, .08, 'square', .06); tone(1319, .28, 'square', .06, 0, .07) }, no: () => { tone(300, .16, 'triangle', .16, 250); tone(250, .2, 'triangle', .14, 200, .15) },
  win: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, .22, 'triangle', .15, 0, i * .11)), slime: () => { tone(120, .5, 'sine', .26, 420); tone(300, .4, 'triangle', .1, 90, .2) }, door: () => { tone(880, .3, 'sine', .12); tone(660, .4, 'sine', .12, 0, .16) }, key: () => tone(600, .06, 'triangle', .12), bad: () => SFX.no(), ok: () => SFX.ta()
};
const sfx = k => SFX[k]?.();
/* a little waltz of our own; it gets quieter when someone speaks */
const TUNE = [[76, 0, 77, 76, 74, 72], [71, 0, 74, 72, 0, 69], [72, 0, 74, 76, 0, 79], [77, 76, 74, 74, 0, 0], [74, 0, 76, 77, 0, 81], [79, 0, 76, 72, 0, 76], [77, 0, 74, 71, 0, 67], [72, 0, 76, 72, 0, 0]], BASS = [[45, 52], [40, 56], [48, 55], [43, 50], [50, 57], [48, 55], [43, 50], [48, 52]]; let bar = 0, beatAt = 0;
setInterval(() => { if (!ac || ac.state !== 'running') return; const want = S.mus && !document.hidden && !Pause.locked ? speaking ? .035 : .11 : 0; musG.gain.setTargetAtTime(want, ac.currentTime, .15); if (!want) { beatAt = 0; return } const st = .19; if (beatAt < ac.currentTime) beatAt = ac.currentTime + .05; while (beatAt < ac.currentTime + .4) { const n = (m, t, d, type, v) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = 440 * 2 ** ((m - 69) / 12); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .01); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(musG); o.start(t); o.stop(t + d + .02) }; const i = bar % 8, b = BASS[i]; TUNE[i].forEach((m, j) => m && n(m, beatAt + j * st, .34, 'triangle', .5)); n(b[0], beatAt, .5, 'sine', .8); for (const j of [2, 4]) { n(b[1], beatAt + j * st, .16, 'triangle', .28); n(b[1] + 4 + (i % 4 === 1 ? -1 : 0), beatAt + j * st, .16, 'triangle', .22) } bar++; beatAt += st * 6 } }, 150);

/* ---------- the two worlds ---------- */
const C = Cuisine({ sfx, change: () => refresh(), tick: (P, step) => { if (step === 'four' && gauge) gauge.style.left = Math.min(98, P.bake / 1.5 * 100) + '%' } });
let D = null; try { D = Salle({ sprite: C.sprite }) } catch (e) { console.warn(e) }
const no3 = !D; if (no3) { const f = () => { }, p = () => Promise.resolve(); D = { resize: f, decorate: f, dress: f, rain: f, show: f, sticker: () => '', portrait: () => '', enter: p, serve: p, talk: f, happy: f, effect: f, chefHome: f, chefFront: f, chefStage: f, clear: f, crowd: f, hurry: f, thing: () => '', FLOORS: { damier: ['#fff', '#ef4b4b'], menthe: ['#eafff6', '#3fc9a5'], bonbon: ['#fff0f8', '#c48af5'], nuit: ['#4b4fa8', '#2a2c6e'] }, WALLS: { bleu: ['#2a93b0'], rose: ['#ff9ac4'], soleil: ['#ffcf57'], slime: ['#a4e860'] } } }   // no 3D on this device: the bubbles and the kitchen still work
const lookOf = () => ({ ...S.look, chapeau: S.look.chapeau === 'rien' ? '' : S.look.chapeau, lunettes: S.look.lunettes === 'rien' ? '' : S.look.lunettes });
let faces = {}; const chefFace = p => faces[p] ||= D.portrait(lookOf(), p); const dress = () => { D.dress(lookOf()); faces = {} }, decorate = () => D.decorate(S);

/* ---------- orders ---------- */
const kindOf = d => d <= 3 ? 'image' : d <= 6 ? 'voix' : d <= 9 ? 'lire' : 'calcul';
const KINDS = { image: 'en images', voix: 'à écouter', lire: 'à lire', calcul: 'avec des calculs' };
function order(d, i, who, slime) {
  let kind = kindOf(d); if (d > 10 && i === 2) kind = pick(['voix', 'lire']); const c = CLIENTS[who], have = stock(), num = have.filter(k => ING[k][3]), o = { who, kind, no: [], half: false, cheese: slime ? 'slime' : 'moz' };
  o.sauce = slime ? 'slime' : d === 1 ? 'tomate' : pick(['tomate', 'tomate', 'creme']); o.parts = d === 1 ? pick([4, 4, 6]) : pick([4, 6, 8]);
  const n = d === 1 ? (i ? 2 : 1) : d === 4 ? (i ? 2 : 1) : d === 6 || d === 9 ? 2 + (i % 2) : 2; let ks = shuffle(have).slice(0, n); const counted = { 3: 2, 5: 1, 6: 1, 9: 1 }[d] || (d > 10 && kind !== 'calcul' ? 1 : 0);
  if (kind === 'calcul' || counted) { const a = shuffle(num).slice(0, Math.max(1, counted)); ks = [...a, ...ks.filter(k => !a.includes(k))].slice(0, Math.max(n, a.length)) } o.tops = ks.map((k, j) => ({ k, n: j < counted ? 3 + rnd(4) : 0 }));
  if (kind === 'lire' && d >= 8 && i % 2 === 0) { const left = have.filter(k => !ks.includes(k)); if (left.length) o.no = [pick(left)] } if (kind === 'lire' && d >= 9 && i === 1 && !slime) o.cheese = null;
  if (kind === 'calcul') {
    const t = o.tops[0], forms = d === 10 ? ['+', '-'] : d === 11 ? ['+', '-', 'half'] : ['+', '-', 'half', '/', 'x'], f = i === 0 && d === 11 ? 'half' : pick(forms);
    if (f === 'half') { o.half = true; o.tops.forEach(t => t.n = 0) } else if (f === '+') { const a = 4 + rnd(5), b = 3 + rnd(10 - a); t.n = a + b; t.x = [a, '+', b] } else if (f === '-') { const r = 4 + rnd(6), b = 4 + rnd(6); t.n = r; t.x = [r + b, '−', b] } else if (f === '/') { t.n = 3 + rnd(5); t.x = ['/', t.n * 2] } else { const a = 2 + rnd(5); t.n = a * 2; t.x = ['x', a] }
    if (i % 2 === 0) { const pay = d < 12 ? pick([10, 20, 20]) : pick([20, 20, 50]); const price = pay === 10 ? 4 + rnd(5) : pay === 20 ? 8 + rnd(11) : 32 + rnd(16); o.money = { price, pay } }
  }
  o.rate = c.v; words(o); return o;
}
function words(o) {                                                                    // the same order as a sentence and as voice clips
  const S1 = o.sauce, two = o.tops.length > 1, txt = t => t.x ? t.x[0] === '/' ? `la moitié de ${t.x[1]} ${ING[t.k][2]}` : t.x[0] === 'x' ? `le double de ${t.x[1]} ${ING[t.k][2]}` : `${t.x.join('\u00a0')} ${ING[t.k][2]}` : t.n ? `${t.n} ${ING[t.k][2]}` : ING[t.k][0];
  const vo = (t, last) => t.x ? t.x[0] === '/' ? ['moitie', 'num' + t.x[1], 'x-' + t.k] : t.x[0] === 'x' ? ['double', 'num' + t.x[1], 'x-' + t.k] : ['num' + t.x[0], t.x[1] === '+' ? 'plus' : 'moins', 'num' + t.x[2], 'x-' + t.k] : [(last ? 'e' : '') + (t.n || (last ? '' : 'd')) + '-' + t.k];
  const base = S1 === 'slime' ? 'la pizza slime' : 'une pizza ' + SAUCES[S1][0]; let s = `Je voudrais ${base}`, v = [pick(['b1-', 'b2-']) + S1];
  if (o.half) { s += ` : une moitié avec ${ING[o.tops[0].k][0]}, et l’autre moitié avec ${ING[o.tops[1].k][0]}`; v = [pick(['b1-', 'b2-']) + S1, 'm1', 'd-' + o.tops[0].k, 'm2', 'd-' + o.tops[1].k] }
  else { s += ' avec ' + o.tops.map(txt).reduce((a, b, i, l) => a + (i === l.length - 1 ? ' et ' : ', ') + b); o.tops.forEach((t, i) => v.push(...vo(t, two && i === o.tops.length - 1))) }
  if (o.no.length) { s += ', mais ' + ING[o.no[0]][1]; v.push('mp-' + o.no[0]) } s += '.'; if (!o.cheese) { s += ' Sans fromage, s’il vous plaît.'; v.push('sansf') } s += ` Coupez-la en ${o.parts}\u00a0parts.`; v.push('c' + o.parts); o.text = s; o.voice = v;
}
/* what is wrong first, or null */
function check(P, o) {
  if (P.sauce !== o.sauce) return { step: 'sauce', t: { tomate: 'Je voulais la sauce tomate !', creme: 'Je voulais de la crème !', slime: 'Je voulais la sauce slime !' }[o.sauce], v: ['s-' + o.sauce] }; const ch = P.cheesed > .3 ? P.cheese : null;
  if (ch !== o.cheese) return !o.cheese ? { step: 'fromage', t: 'Je ne veux pas de fromage !', v: ['f-non'] } : !ch ? { step: 'fromage', t: 'Il manque le fromage !', v: ['f-oui'] } : o.cheese === 'slime' ? { step: 'fromage', t: 'Je voulais du fromage slime !', v: ['f-slime'] } : { step: 'fromage', t: 'Je voulais du fromage normal !', v: ['f-moz'] };
  const n = {}; for (const t of P.tops) n[t.k] = (n[t.k] || 0) + 1; for (const k in n) if (!o.tops.some(t => t.k === k)) return { step: 'garni', t: `Oh ! Je ne veux ${ING[k][1]} !`, v: ['veuxpas', 'p-' + k] };
  for (const t of o.tops) { if (!n[t.k] || (!t.n && n[t.k] < 3)) return { step: 'garni', t: n[t.k] ? `Merci ! Mais il manque encore ${ING[t.k][0]}. Mettez-en au moins 3.` : `Merci ! Mais il manque ${ING[t.k][0]}.`, v: ['manque', 'd-' + t.k] }; if (t.n && n[t.k] !== t.n) return { step: 'garni', t: `Comptez encore les ${ING[t.k][2]} !`, v: ['compte', 'x-' + t.k] } }
  if (o.half) { const side = k => { const l = P.tops.filter(t => t.k === k).map(t => t.x); return l.every(x => x < .07) ? -1 : l.every(x => x > -.07) ? 1 : 0 }, a = side(o.tops[0].k), b = side(o.tops[1].k); if (!a || !b || a === b) return { step: 'garni', t: 'Je voulais une garniture de chaque côté !', v: ['cote'] } }
  if (P.parts !== o.parts) return { step: 'coupe', t: `Je voulais ${o.parts} parts !`, v: ['k' + o.parts] }; return null;
}

/* ---------- drawings of an order ---------- */
const jar = c => `<svg class="jar" viewBox="0 0 48 54" aria-hidden="true"><path d="M9 14h30c5 4 6 8 6 14v16c0 5-3 8-8 8H11c-5 0-8-3-8-8V28c0-6 1-10 6-14z" fill="#fff" stroke="#2b1240" stroke-width="3.500"/><path d="M6 27q9-5 18 0t18 0v16c0 4-2 6-6 6H12c-4 0-6-2-6-6z" fill="${c}"/><rect x="8" y="3" width="32" height="11" rx="4" fill="#ff5fb8" stroke="#2b1240" stroke-width="3.500"/></svg>`;
const cheese = s => `<svg class="jar" viewBox="0 0 54 48" aria-hidden="true"><path d="M4 26L40 6c7 2 10 9 10 17v19H4z" fill="${s ? '#7be026' : '#ffd12e'}" stroke="#2b1240" stroke-width="3.500" stroke-linejoin="round"/><path d="M4 26h46" stroke="#2b1240" stroke-width="3"/><g fill="${s ? '#2f7206' : '#d99a10'}"><circle cx="16" cy="34" r="4"/><circle cx="31" cy="36" r="3"/><circle cx="42" cy="32" r="3.500"/><circle cx="36" cy="18" r="3"/></g></svg>`;
const cutIcon = n => { let s = ''; for (let i = 0; i < n / 2; i++) { const a = Math.PI / n * 2 * i + (n === 6 ? Math.PI / 6 : 0); s += `M${24 + Math.cos(a) * 20} ${24 + Math.sin(a) * 20}L${24 - Math.cos(a) * 20} ${24 - Math.sin(a) * 20}` } return `<svg class="jar" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="20.500" fill="#ffd257" stroke="#2b1240" stroke-width="3.500"/><path d="${s}" stroke="#2b1240" stroke-width="3"/></svg>` };
const EAR = '<svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.300" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9Z" fill="currentColor"/><path class="w" d="M16.500 9q2 3 0 6M19.500 6.500q4 5.500 0 11"/></svg>';
const star = '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 4l6 13 14 2-10 10 2 14-12-7-12 7 2-14L4 19l14-2z" fill="#ffd12e" stroke="#2b1240" stroke-width="3.500" stroke-linejoin="round"/></svg>', stars = n => `<div class="stars" role="img" aria-label="${n} étoile${n > 1 ? 's' : ''} sur 3">${[0, 1, 2].map(i => `<span class="${i < n ? '' : 'off'}">${star}</span>`).join('')}</div>`;
function sample(o) {                                                                   // a small picture of the wanted pizza
  const P = C.fresh(); P.dough = 1; P.sauce = o.sauce; P.sauced = 1; const g = P.sm.getContext('2d'); g.fillStyle = SAUCES[o.sauce][1]; g.beginPath(); g.arc(260, 260, 214, 0, 7); g.fill(); if (o.cheese) { P.cheese = o.cheese; const m = P.cm.getContext('2d'); m.fillStyle = o.cheese === 'slime' ? '#a5f552' : '#ffd257'; for (let i = 0; i < 40; i++) { const a = i * 2.4, r = 165 * Math.sqrt(i / 40); m.beginPath(); m.arc(260 + Math.cos(a) * r, 260 + Math.sin(a) * r, 30, 0, 7); m.fill() } }
  const l = o.tops.flatMap(t => Array(t.n || 4).fill(t.k)), mixd = []; for (let i = 0; i < l.length; i++) mixd.push(l[(i * 5 + (l.length % 5 ? 0 : i / l.length * 5 | 0)) % l.length]); (l.length % 5 ? mixd : shuffle(l)).forEach((k, i) => { const a = i * 2.4 + .6, r = .66 * Math.sqrt((i + .6) / l.length); P.tops.push({ k, x: Math.cos(a) * r, y: Math.sin(a) * r, r: i }) }); P.bake = .85; const k = C.picture(P, 260); k.className = 'mini'; return k;
}
function pics(o) { const d = el('div', 'pics'); o.mini ||= sample(o); const k = document.createElement('canvas'); k.width = k.height = 260; k.getContext('2d').drawImage(o.mini, 0, 0); k.className = 'mini'; k.setAttribute('role', 'img'); k.setAttribute('aria-label', o.text); const t = el('div', 'tops'); t.innerHTML = jar(SAUCES[o.sauce][1]) + (o.cheese ? cheese(o.cheese === 'slime') : '') + o.tops.map(t => `<span>${`<img src="${C.icon(t.k)}" alt="">`.repeat(t.n || 1)}</span>`).join('') + cutIcon(o.parts); d.append(k, t); return d }
const heard = () => S.snd && bin && (!ac || ac.state === 'running' || !Manette.active);              // on a TV the sound can stay blocked until the remote is used: then the order is written
function ear(o, label) { const b = el('button', 'ear', EAR + `<span>${label}</span>`); b.onclick = () => { say(o.voice, o.rate); b.classList.add('on') }; return b }
function show(o, box, small) { if (o.kind === 'image') return box.append(pics(o)); if (o.kind === 'voix' && heard()) { box.append(ear(o, small ? 'Réécouter' : 'Écouter encore')); if (o.help) box.append(pics(o)); return } box.append(el('p', 'say', o.text)); if (S.snd && bin) box.append(ear(o, small ? 'Écouter' : 'Lis-moi la commande')) }

/* ---------- screens ---------- */
let run = 0, playing = false, o = null, guests = [], idx = 0, tries = 0, results = [], fixing = false, step = '', gauge = null, screen = '';
const SCREENS = ['menu', 'diner', 'kitchen', 'over'];
function go(s, over) { screen = s; for (const k of SCREENS) $(k).hidden = k !== s; if (over) $('over').hidden = false; $('cuisine').hidden = s !== 'kitchen'; const m = s === 'menu'; document.querySelector('a.home').hidden = !m; $('back').hidden = m; $('daychip').hidden = s !== 'diner' && s !== 'kitchen'; if (s !== 'kitchen') C.show(false); D.show(s !== 'kitchen'); hud() }
function hud() { $('coins').textContent = S.coins; for (const [id, k] of [['snd', 'snd'], ['mus', 'mus']]) { const b = $(id); b.setAttribute('aria-pressed', !!S[k]); b.querySelector('.x').style.display = S[k] ? 'none' : ''; const w = b.querySelector('.w'); if (w) w.style.display = S[k] ? '' : 'none' } $('daychip').textContent = `Jour ${S.day} · client ${Math.min(idx + 1, guests.length)} sur ${guests.length}` }
let toastT; const toast = t => { $('toast').textContent = t; $('toast').classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => $('toast').classList.remove('on'), 2600) };
async function curtain(fn) { const s = $('slime'); s.className = ''; void s.offsetWidth; s.className = 'a'; sfx('slime'); await sleep(400); fn(); await sleep(60); s.className = 'z'; setTimeout(() => { if (s.className === 'z') s.className = '' }, 450); await sleep(260) }
const over = (cls, html) => { const b = el('div', cls, html); $('over').replaceChildren(b); $('over').hidden = false; return b };

function menu() {
  run++; hush(); playing = false; o = null; D.clear(); D.mode = 'menu'; D.chefFront(); const seen = shuffle(Object.keys(S.album)); D.crowd(seen.length ? seen : ['gluglu']); go('menu');
  $('dayname').textContent = `Jour ${S.day} : commandes ${KINDS[kindOf(S.day)]}`; $('d-').disabled = S.day <= 1; $('d+').disabled = S.day >= S.max; menuDay();
}
$('d-').onclick = () => { if (S.day > 1) { S.day--; save(); sfx('tap'); menuDay() } }; $('d+').onclick = () => { if (S.day < S.max) { S.day++; save(); sfx('tap'); menuDay() } }; const menuDay = () => { $('dayname').textContent = `Jour ${S.day} : commandes ${KINDS[kindOf(S.day)]}`; for (const [i, off] of [['d-', S.day <= 1], ['d+', S.day >= S.max]]) { $(i).disabled = off; $(i).style.visibility = off ? 'hidden' : '' } };

function cast(d) {                                                                     // who comes today: new faces first, one squishy for the slime pizza
  const ids = Object.keys(CLIENTS).filter(k => !CLIENTS[k].rare), n = d <= 3 ? 3 : 4, fresh = ids.filter(k => !S.album[k]), old = ids.filter(k => S.album[k]); let l = [...shuffle(fresh), ...shuffle(old)].slice(0, n); if (d > 6) l = shuffle([...new Set([...l.slice(0, 2), ...shuffle(ids)])]).slice(0, n);
  if (d > 1 && !l.some(k => CLIENTS[k].slime)) l[1] = pick(ids.filter(k => CLIENTS[k].slime)); if (d === 1 && CLIENTS[l[0]].slime) l.push(l.shift());
  if (d >= 3 && Math.random() < .42) { const r = Object.keys(CLIENTS).filter(k => CLIENTS[k].rare), nw = r.filter(k => !S.album[k]); l[n - 1] = pick(nw.length ? nw : r) }
  let s = d > 1 ? l.findIndex(k => CLIENTS[k].slime) : -1; return l.map((who, i) => ({ who, slime: i === s || (d > 2 && s !== i && Math.random() < .22) }));
}
async function startDay() {
  const my = ++run; playing = true; idx = 0; results = []; guests = cast(S.day); D.clear(); D.chefHome(); D.mode = 'diner'; go('diner'); $('bubble').hidden = true; const d = S.day;
  const news = { 4: ['Les clients parlent !', 'Écoute bien leur commande. Tu peux la réécouter quand tu veux.', 'j4'], 7: ['Les clients écrivent !', 'Lis bien leur commande avant de cuisiner.', 'j7'], 10: ['Des calculs !', 'Compte bien les ingrédients, et rends la monnaie.', 'j10'] }[d];
  if (news && !S.seen['j' + d]) { S.seen['j' + d] = 1; save(); const c = over('card', `<h2>${news[0]}</h2><p>${news[1]}</p><button class="b go">D’accord !</button>`); say(news[2]); await new Promise(r => c.querySelector('button').onclick = () => { sfx('tap'); r() }); $('over').hidden = true } if (my === run) next();
}
async function next() {
  const my = run; if (idx >= guests.length) return endDay(); const g = guests[idx]; o = order(S.day, idx, g.who, g.slime); tries = 0; fixing = false; $('bubble').hidden = true; go('diner'); D.chefHome(); D.mode = 'diner'; sfx('door'); D.hurry(false); await D.enter(g.who); D.hurry(false); if (my !== run) return;
  C.begin(o.half); const b = $('bubble'); b.replaceChildren(el('div', 'who', CLIENTS[g.who].n)); show(o, b); const a = el('div', 'acts'), k = el('button', 'b go', 'En cuisine !'); k.onclick = () => { sfx('tap'); hush(); curtain(() => { if (my === run) cook('pate') }) }; a.append(k); b.append(a); b.hidden = false; D.talk(1.6);
  if (o.kind === 'voix') { b.querySelector('.ear')?.classList.add('on'); say(o.voice, o.rate) } else if (S.seen.hi !== S.day) { S.seen.hi = S.day; } sfx('pop');
}
$('salle').addEventListener('pointerdown', () => { if (screen === 'diner' && $('bubble').hidden) D.hurry(true) });

/* ---------- kitchen ---------- */
const STEPS = ['pate', 'sauce', 'fromage', 'garni', 'four', 'coupe'], TIPS = { pate: ['Étale la pâte avec le rouleau !', 't-pate'], sauce: ['Choisis la sauce, puis étale-la !', 't-sauce'], fromage: ['Choisis le fromage, puis fais-le tomber en pluie !', 't-fromage'], garni: ['Glisse les ingrédients sur la pizza !', 't-garni'], four: ['Sors la pizza quand elle est bien dorée !', 't-four'], coupe: ['Combien de parts ? Choisis, puis coupe !', 't-coupe'] };
let onPizza = false; const readyNow = () => $('next').classList.contains('ready');
const tip = t => $('tip').textContent = t, chefPose = p => { const u = chefFace(p); $('chefpic').hidden = !u; if (u) $('chefpic').src = u };
const padTip = () => { const g = Manette.glyph, t = { pate: 'Bouge le joystick pour étaler la pâte !', sauce: `Choisis avec ${g('A')}, puis bouge le joystick !`, fromage: `Choisis avec ${g('A')}, puis bouge le joystick !`, garni: Manette.pad ? `${g('A')} poser<br>${g('X')} enlever<br>${g('B')} changer` : `Choisis, puis pose avec ${g('A')} !`, four: `${g('A')} quand elle est bien dorée !`, coupe: `Choisis avec ${g('A')}, puis coupe avec ${g('A')} !` }[step]; $('tip').innerHTML = Manette.pad ? t : t.replaceAll('le joystick', 'les flèches').replace('Bouge les', 'Utilise les').replace('bouge les', 'utilise les') };
function cook(s) {
  onPizza = false; step = s; if (screen !== 'kitchen') { go('kitchen'); const t = $('ticket'); t.replaceChildren(); show(o, t, 1) } chefPose('table'); tip(TIPS[s][0]); tray(); C.go(s); C.show(true); refresh();
  if (!fixing && (S.seen[s] || 0) < 2) { S.seen[s] = (S.seen[s] || 0) + 1; save(); say(TIPS[s][1]) } else if (s === 'garni' && !S.seen.moins && fixing) { S.seen.moins = 1; save(); if (!Manette.active) say('t-moins'); tip('Pour enlever un ingrédient, glisse-le hors de la pizza !') } if (Manette.active) padTip();
}
function tray() {
  const t = $('tray'); t.replaceChildren(); t.className = step === 'pate' ? 'none' : ''; gauge = null; const jarBtn = (k, art, name) => { const b = el('button', 'bin w', art + `<span>${name}</span>`); b.dataset.k = k; b.onclick = () => { sfx('tap'); C.choose(typeof k === 'number' ? k : k); refresh() }; t.append(b) };
  if (step === 'sauce') for (const k in SAUCES) jarBtn(k, jar(SAUCES[k][1]), SAUCES[k][2]);
  if (step === 'fromage') { jarBtn('moz', cheese(0), 'Fromage'); jarBtn('slime', cheese(1), 'Fromage slime'); const b = el('button', 'bin w', '<svg class="jar" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="18" fill="#fff" stroke="#e8322b" stroke-width="6"/><path d="M12 12l24 24" stroke="#e8322b" stroke-width="6"/></svg><span>Sans fromage</span>'); b.onclick = () => { sfx('away'); C.clearCheese(); refresh() }; b.dataset.k = 'non'; t.append(b) }
  if (step === 'garni') { const l = stock(); if (l.length > 8) t.className = 'many'; for (const k of l) { const b = el('button', 'bin', `<img src="${C.icon(k)}" alt=""><span>${ING[k][5]}</span><i hidden></i>`); b.dataset.k = k; b.setAttribute('aria-label', ING[k][2]); b.onpointerdown = e => { sfx('tap'); C.pull(k, e, b); refresh() }; b.onclick = e => { if (e.detail === 0) { const a = Math.random() * 6.3, r = Math.random() * .6; C.place(k, Math.cos(a) * r, Math.sin(a) * r) } }; t.append(b) } }   // keyboard: the ingredient falls on the pizza
  if (step === 'four') { const g = el('div', '', '<b>Parfaite !</b><i></i>'); g.id = 'gauge'; t.append(g); gauge = g.querySelector('i') }
  if (step === 'coupe') for (const n of [4, 6, 8]) jarBtn(n, cutIcon(n), n + ' parts');
}
function refresh() {                                                                   // after each change on the pizza
  const P = C.P, t = $('tray'), n = {}; for (const q of P.tops) n[q.k] = (n[q.k] || 0) + 1;
  for (const b of t.querySelectorAll('.bin')) { const k = b.dataset.k; b.classList.toggle('on', step === 'fromage' && k === 'non' ? !P.cheese && P.noCheese : String(C.tool) === k); const i = b.querySelector('i'); if (i) { i.hidden = !n[k]; i.textContent = n[k] || '' } }
  const ok = step === 'pate' ? P.dough === 1 : step === 'sauce' ? P.sauced === 1 : step === 'fromage' ? !P.cheese || P.cheesed > .3 : step === 'garni' ? P.tops.length > 0 : step === 'coupe' ? P.parts && P.cuts.length === P.parts / 2 : true, last = fixing || step === 'coupe', nx = $('next');
  nx.disabled = !ok; nx.textContent = step === 'four' ? 'Sors-la !' : last ? 'Servir !' : step === 'garni' ? 'Au four !' : 'Suivant'; nx.classList.toggle('ready', !!ok && (step === 'pate' || step === 'sauce' || step === 'coupe' || (step === 'fromage' && !!P.rich))); $('prev').hidden = fixing || !['sauce', 'fromage', 'garni'].includes(step) || step === 'sauce';
  if (onPizza && step !== 'garni' && (nx.classList.contains('ready') || step === 'fromage' && P.rich)) { onPizza = false; C.padEnd() }
}
$('prev').onclick = () => { sfx('tap'); cook(STEPS[STEPS.indexOf(step) - 1]) };
let busy = false; $('next').onclick = async () => {
  if (busy) return; if (step === 'four') { const r = C.take(); if (r === 'tot') { sfx('no'); tip('Encore un petit peu !'); say('tot'); return } if (r === 'brule') { sfx('hiss'); tip('Oups ! Ça fume ! Souffle dessus.'); say('brule'); C.blow(); return } sfx('win'); tip('Elle est parfaite !'); chefPose('joie'); say('dore'); busy = true; const my = run; await sleep(1200); busy = false; if (my === run) cook('coupe'); return }
  sfx('tap'); if (fixing || step === 'coupe') return serve(); cook(STEPS[STEPS.indexOf(step) + 1]);
};

/* ---------- serving ---------- */
async function serve() {
  if (busy) return; busy = true; const my = run, P = C.P; hush(); sfx('bell'); const pic = C.picture(P, 640), bad = check(P, o);
  await curtain(() => { if (my !== run) return; $('bubble').hidden = true; D.mode = 'diner'; go('diner') }); if (my !== run) { busy = false; return } await D.serve(pic); busy = false; if (my !== run) return;
  if (bad) { tries++; fixing = true; if (tries > 0) o.help = 1; sfx('no'); const b = $('bubble'); b.replaceChildren(el('div', 'who', CLIENTS[o.who].n), el('p', 'say', bad.t)); const k = el('button', 'b go', 'Je répare !'); k.onclick = () => { sfx('tap'); hush(); curtain(() => { if (my === run) { D.chefHome(); cook(bad.step) } }) }; const a = el('div', 'acts'); a.append(k); b.append(a); b.hidden = false; say(bad.v, o.rate); return }
  const n = Math.max(1, 3 - tries), c = CLIENTS[o.who], first = !S.album[o.who], win = 4 + n * 2 + (o.sauce === 'slime' ? 2 : 0) + (c.rare ? 8 : 0); let line = pick([['Miam ! C’est délicieux !', 'y1'], ['Merci, chef !', 'y2'], ['C’est la meilleure pizza du monde !', 'y3'], ['Oh ! Que c’est bon !', 'y4'], ['Bravo, chef ! Je reviendrai demain !', 'y5']]); D.happy(3); sfx('win');
  if (o.sauce === 'slime' && !c.slime) { const f = pick(c.t === 'h' || c.t === 'a' ? ['vert', 'bond', 'vole'] : ['bond', 'vole']); D.effect(f); sfx('slime'); line = { vert: ['Oh là là ! Je suis tout vert !', 'z1'], bond: ['Boing ! Boing ! Je rebondis !', 'z2'], vole: ['Au secours ! Je flotte !', 'z3'] }[f] }
  results.push({ who: o.who, n }); S.album[o.who] = (S.album[o.who] || 0) + 1; const b = $('bubble'); b.replaceChildren(el('div', 'who', c.n), el('p', 'say', line[0])); b.insertAdjacentHTML('beforeend', stars(n)); b.hidden = false; say(line[1], o.rate);
  if (o.money) { await sleep(2300); if (my !== run) return; b.hidden = true; await change(o); if (my !== run) return; b.hidden = false; b.replaceChildren(el('div', 'who', c.n), el('p', 'say', 'Merci ! Le compte est bon.')); b.insertAdjacentHTML('beforeend', stars(n)); say('merci', o.rate) }
  S.coins += win; save(); hud(); D.rain(8); sfx('coin'); setTimeout(() => sfx('coin'), 160); b.append(el('div', 'pics', `<span class="coin"></span> + ${win} pièces`)); const a = el('div', 'acts'), k = el('button', 'b go', idx + 1 < guests.length ? 'Client suivant' : 'Fin de la journée'); a.append(k); b.append(a);
  k.onclick = async () => { sfx('tap'); hush(); k.disabled = true; if (first) { b.hidden = true; await sticker(o.who); if (my !== run) return } idx++; next() };
}
async function sticker(id) { const c = CLIENTS[id], u = D.sticker(id), k = over('card', `<h2>${c.rare ? 'Un client très rare !' : 'Nouvel autocollant !'}</h2>${u ? `<img class="stk" src="${u}" alt="">` : ''}<p>${c.n} est dans ton album.</p><button class="b go">Super !</button>`); sfx('win'); say(c.rare ? 'rare' : 'sticker'); await new Promise(r => k.querySelector('button').onclick = () => { sfx('tap'); r() }); $('over').hidden = true }

/* giving change, with coins and notes */
const bill = v => v > 2 ? `<svg viewBox="0 0 118 66" aria-hidden="true"><rect x="3" y="3" width="112" height="60" rx="9" fill="${v === 5 ? '#8fd8ff' : '#d3b0ff'}" stroke="#2b1240" stroke-width="4"/><circle cx="59" cy="33" r="21" fill="#fff"/><text x="59" y="42" text-anchor="middle" font-family="Chango" font-size="24" fill="#2b1240">${v}</text><path d="M14 16h14M90 50h14" stroke="#2b1240" stroke-width="4" stroke-linecap="round"/></svg>` : `<svg viewBox="0 0 66 66" aria-hidden="true"><circle cx="33" cy="33" r="29" fill="${v === 1 ? '#ffd12e' : '#dfe6ee'}" stroke="#2b1240" stroke-width="4"/>${v === 2 ? '<circle cx="33" cy="33" r="18" fill="#ffd12e" stroke="#2b1240" stroke-width="2.500"/>' : ''}<text x="33" y="42" text-anchor="middle" font-family="Chango" font-size="24" fill="#2b1240">${v}</text></svg>`;
function change(o) {
  const { price, pay } = o.money, give = []; let miss = 0; const k = over('card', `<h2>La monnaie</h2><div class="sum"><span>La pizza coûte <b>${price} $</b></span><span>Je vous donne <b>${pay} $</b></span></div><p>Combien faut-il me rendre ?</p><div id="till"></div><div class="row" id="purse"></div><div class="row"><button class="b" id="re">Effacer</button><button class="b go" id="give">Donner</button></div>`); k.id = 'change'; const total = () => give.reduce((a, b) => a + b, 0);
  const draw = () => { const t = $('till'); t.replaceChildren(...give.map((v, i) => { const b = el('button', 'money', bill(v)); b.setAttribute('aria-label', `Enlever ${v} dollars`); b.onclick = () => { give.splice(i, 1); sfx('away'); draw() }; return b })); if (!give.length) t.textContent = 'Touche les pièces et les billets.'; else if (miss) t.append(el('span', '', `= ${total()} $`)); $('give').disabled = !give.length };
  for (const v of [1, 2, 5, 10]) { const b = el('button', 'money', bill(v)); b.setAttribute('aria-label', `Ajouter ${v} dollars`); b.onclick = () => { if (give.length < 14) { give.push(v); sfx('coin'); draw() } }; $('purse').append(b) } $('re').onclick = () => { give.length = 0; sfx('away'); draw() }; draw(); say(['coute', 'num' + price, 'dollars', 'donne', 'num' + pay, 'dollars', 'rendre'], o.rate);
  return new Promise(r => $('give').onclick = () => { if (total() === pay - price) { sfx('ta'); $('over').hidden = true; r() } else { miss++; sfx('no'); say('monnaie', o.rate); k.querySelector('p').textContent = miss > 1 ? `Compte à partir de ${price} pour aller jusqu’à ${pay}.` : 'Ce n’est pas la bonne monnaie. Comptez encore !'; draw() } });
}
function endDay() {
  playing = false; const sum = results.reduce((a, r) => a + r.n, 0), bonus = sum === results.length * 3 ? 10 : 5; S.coins += bonus; const was = S.day; if (S.day === S.max) S.max++; S.day = Math.min(S.max, S.day + 1); save(); $('bubble').hidden = true; hud(); $('daychip').hidden = true; sfx('win'); say('fin');
  const k = over('card', `<h2>Jour ${was} terminé !</h2><div class="guests">${results.map(r => `<div>${D.sticker(r.who) ? `<img src="${D.sticker(r.who)}" alt="${CLIENTS[r.who].n}">` : CLIENTS[r.who].n}${stars(r.n)}</div>`).join('')}</div><p>Pourboire : + ${bonus} pièces</p><div class="row"><button class="b y">Boutique</button><button class="b go">Jour ${S.day}</button></div>`), [a, b] = k.querySelectorAll('button'); a.onclick = () => { sfx('tap'); $('over').hidden = true; menu(); shop('deco') }; b.onclick = () => { sfx('tap'); $('over').hidden = true; startDay() };
}

/* ---------- shop, album, chef ---------- */
const buy = (id, price) => { if (S.coins < price) { sfx('no'); say('sous'); toast(`Il te manque ${price - S.coins} pièces. Prépare encore des pizzas !`); return false } S.coins -= price; S.own.push(id); sfx('coin'); say('achat'); save(); hud(); return true };
const priceTag = p => `<span class="coin"></span>${p}`;
function shop(tab, top = 0) {
  go('menu', 1); $('menu').hidden = true; $('back').hidden = false; document.querySelector('a.home').hidden = true; const b = over('panel', `<div class="hd"><h2>Boutique</h2><div class="tabs">${[['deco', 'Restaurant'], ['ing', 'Ingrédients']].map(([k, n]) => `<button class="tab" data-t="${k}" aria-pressed="${k === tab}">${n}</button>`).join('')}</div><button class="b go x">Fermer</button></div><div class="bd"><div class="grid"></div></div>`); b.style.setProperty('--hd', '#ffd12e'); const g = b.querySelector('.grid'), bd = b.querySelector('.bd');
  b.querySelector('.x').onclick = () => { sfx('tap'); closeOver() }; b.querySelectorAll('.tab').forEach(t => t.onclick = () => { sfx('tap'); shop(t.dataset.t) }); const again = () => shop(tab, bd.scrollTop);
  const item = (art, name, st, cls, act) => { const k = el('button', 'it ' + cls, art + `<span>${name}</span><span class="st">${st}</span>`); k.onclick = act; g.append(k) };
  if (tab === 'ing') for (const k in ING) { if (ING[k][4] === 0) continue; const own = owned(k), p = ING[k][4]; item(`<img src="${C.icon(k)}" alt="">`, ING[k][5], own ? 'Dans la cuisine' : priceTag(p), own ? 'use' : S.coins < p ? 'poor' : '', () => { if (!own && buy(k, p)) again() }) }
  else {
    for (const k in DECOS) { const [n, p] = DECOS[k], id = 'd-' + k, own = S.own.includes(id), on = S.deco.includes(k), u = D.thing(k); item(u ? `<img src="${u}" alt="">` : '', n, own ? on ? 'Installé' : 'Installer' : priceTag(p), own ? on ? 'use' : 'own' : S.coins < p ? 'poor' : '', () => { if (!own) { if (!buy(id, p)) return; S.deco.push(k) } else { sfx('tap'); S.deco = on ? S.deco.filter(x => x !== k) : [...S.deco, k] } save(); decorate(); again() }) }
    for (const [key, L, sw] of [['mur', WALL, k => D.WALLS[k][0]], ['sol', FLOOR, k => { const [a, c] = D.FLOORS[k]; return `repeating-conic-gradient(${a} 0 25%,${c} 0 50%) 0 0/40px 40px` }]]) for (const k in L) { const [n, p] = L[k], id = key + '-' + k, own = !p || S.own.includes(id), on = S[key] === k; item(`<span class="sw" style="background:${sw(k)}"></span>`, n, own ? on ? 'Installé' : 'Installer' : priceTag(p), own ? on ? 'use' : 'own' : S.coins < p ? 'poor' : '', () => { if (!own && !buy(id, p)) return; if (own) sfx('tap'); S[key] = k; save(); decorate(); again() }) }
  } bd.scrollTop = top;
}
function album() {
  go('menu', 1); $('menu').hidden = true; $('back').hidden = false; document.querySelector('a.home').hidden = true; const ids = Object.keys(CLIENTS), n = ids.filter(k => S.album[k]).length, b = over('panel', `<div class="hd"><h2>Album</h2><span>${n} sur ${ids.length}</span><button class="b go x">Fermer</button></div><div class="bd"><div class="grid"></div></div>`); b.style.setProperty('--hd', '#8fd8ff'); b.querySelector('.x').onclick = () => { sfx('tap'); closeOver() };
  b.querySelector('.grid').append(...ids.map(k => { const c = CLIENTS[k], has = S.album[k]; return el('div', `it ${c.rare ? 'rare' : has ? 'use' : ''} ${has ? '' : 'no'}`, `${D.sticker(k) ? `<img src="${D.sticker(k)}" alt="">` : ''}<span>${has ? c.n : c.rare ? 'Client rare' : 'Pas encore venu'}</span><span>${has ? has + (has > 1 ? ' pizzas' : ' pizza') : '?'}</span>`) }));
}
function chef(first, top = 0) {
  go('menu', 1); $('menu').hidden = true; $('back').hidden = false; document.querySelector('a.home').hidden = true; D.clear(); D.chefStage(); D.mode = 'chef'; const b = over('panel', `<div class="hd"><h2>${first ? 'Habille ta chef !' : 'Ma chef'}</h2><button class="b go x">${first ? 'C’est prêt !' : 'Fermer'}</button></div><div class="bd"></div>`); b.id = 'chefp'; const bd = b.querySelector('.bd'); b.querySelector('.x').onclick = () => { sfx('tap'); if (first) { S.met = 1; save(); $('over').hidden = true; startDay() } else closeOver() };
  const again = () => { const t = bd.scrollTop; save(); dress(); D.chefStage(1); chef(first, t) };
  for (const k in LOOK) { const [n, L] = LOOK[k], d = el('div', 'opt', `<h3>${n}</h3><div></div>`), r = d.lastChild; if (Array.isArray(L)) L.forEach((c, i) => { const x = el('button', 'dot' + (S.look[k] === c ? ' on' : '')); x.style.background = c; x.setAttribute('aria-label', `${n} ${i + 1}`); x.onclick = () => { sfx('tap'); S.look[k] = c; again() }; r.append(x) }); else for (const v in L) { const [m, p] = L[v], id = k + '-' + v, own = !p || S.own.includes(id); if (first && !own) continue; const x = el('button', 'pick' + (S.look[k] === v ? ' on' : ''), m + (own ? '' : ` ${priceTag(p)}`)); x.onclick = () => { if (!own && !buy(id, p)) return; if (own) sfx('tap'); S.look[k] = v; again() }; r.append(x) } bd.append(d) } bd.scrollTop = top;
}
const closeOver = () => { $('over').hidden = true; menu() };
$('m-shop').onclick = () => { sfx('tap'); shop('deco') }; $('m-album').onclick = () => { sfx('tap'); album() }; $('m-chef').onclick = () => { sfx('tap'); chef() };
$('play').onclick = () => { audio(); sfx('tap'); if (!S.met) { say('habille'); chef(true) } else startDay() }; $('back').onclick = () => { sfx('tap'); busy = false; $('over').hidden = true; menu() };
for (const k of ['snd', 'mus']) $(k).onclick = () => { S[k] = S[k] ? 0 : 1; if (k === 'snd' && !S.snd) hush(); audio(); save(); hud(); sfx('tap'); if (k === 'snd' && o && screen === 'kitchen') { const t = $('ticket'); t.replaceChildren(); show(o, t, 1) } };
addEventListener('pointerdown', audio, { capture: true }); addEventListener('contextmenu', e => e.preventDefault()); let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { D.resize(); C.resize() }, 80) });
document.addEventListener('visibilitychange', () => { if (document.hidden) hush() });
window.Jeu = { S, C, D, order, check, words, cast, save, menu, startDay, cook, serve, get o() { return o }, set o(v) { o = v }, get step() { return step }, get screen() { return screen } };

/* Xbox controller or TV remote (see manette.js): the ring chooses a jar or an ingredient, then the stick moves it on the pizza */
{
  const vis = id => !$(id).hidden, click = q => { const e = document.querySelector(q); if (e && !e.disabled) { e.click(); return true } return false }, free = () => screen === 'kitchen' && !vis('over') && !$('slime').className;
  const leave = to => { onPizza = false; C.padEnd(); if (to) setTimeout(() => Manette.focus(to), 0) };
  const play = () => free() && (onPizza || step === 'pate' && C.P.dough < 1);
  Manette.start({
    keys: true, play, hold: () => !vis('over') && ($('slime').className === 'a' || screen === 'kitchen' && !!$('slime').className || screen === 'diner' && !vis('bubble')), help: `<span>${'<b class="mb Y">Y</b>'} écouter la commande</span>`,
    screen: () => [screen, vis('over') && $('over').querySelector('h2')?.textContent, step, screen === 'kitchen' && readyNow(), vis('bubble'), $('bubble').querySelector('.b')?.textContent],
    first: () => vis('over') ? ['#purse .money', '.it', '.dot.on', '#over .row .go', '#over .go'] : screen === 'kitchen' ? readyNow() || step === 'four' ? ['#next'] : ['.bin.on', '.bin', '#next'] : screen === 'diner' ? ['#bubble .go'] : ['#play'],
    act(e) {
      if (!e.matches('#tray .bin')) return false; const k = e.dataset.k; if (step === 'garni') { sfx('tap'); C.hold(k); onPizza = true; C.padMove(0, 0, 0); refresh(); return true }
      e.click(); if (k === 'non') { leave('#next'); return true } const P = C.P; onPizza = step === 'coupe' ? P.cuts.length < P.parts / 2 : step === 'sauce' ? P.sauced < 1 : !P.rich; return true;
    },
    nav(d, e) { if (!free() || step !== 'garni' || d !== 'up' || !e.matches('.bin')) return false; const t = e.getBoundingClientRect().top; if ([...$('tray').children].some(b => b.getBoundingClientRect().bottom <= t + 2)) return false; onPizza = true; C.padMove(0, 0, 0); return true },
    stick(x, y, dt) { C.padMove(x, y, dt) },
    press(n, down) {
      if (!down) return; if (!play()) return; const c = C.pc, bin = '.bin.on';
      if (n === 'a') { if (step === 'garni') C.padPlace(); else if (step === 'coupe') C.padCut() } else if (n === 'x' && step === 'garni') C.padRemove(); else if (n === 'y') click('#ticket .ear'); else if (n === 'start') { leave(); setTimeout(() => Manette.focus('#back'), 0) }
      else if (step === 'pate') return; else if (n === 'b') leave($('tray').querySelector(bin) || '.bin'); else if (step === 'garni' && c) { if (n === 'down' && c.y > .8) leave($('tray').querySelector(bin) || '.bin'); else if (n === 'right' && c.x > .86) leave('#next'); else if (n === 'left' && c.x < -.86 && $('ticket').querySelector('.ear')) leave('#ticket .ear') }
    },
    other(n) { if (n === 'y') click(screen === 'kitchen' ? '#ticket .ear' : '#bubble .ear') },
    back() { if (vis('over')) { click('#over .x') || click('#re'); return } if (screen === 'kitchen') { if (vis('prev')) click('#prev'); return } return screen === 'menu' ? false : undefined },
    menu() { Manette.focus(screen === 'menu' ? 'a.home' : '#back') },
    wake() { audio(); if (screen === 'kitchen') padTip() }
  });
  addEventListener('keydown', () => { if (screen === 'diner' && $('bubble').hidden) D.hurry(true) }); setInterval(() => { if (Manette.pad && screen === 'diner' && $('bubble').hidden && Manette.read().a) D.hurry(true) }, 120);
}

decorate(); dress(); menu();
Pause.start({ text: 'La pizzeria est fermée.', playing: () => playing, warn: toast, sound: sfx, lock: () => { hush(); D.show(false); C.show(false) }, unlock: () => { if (screen === 'kitchen') C.show(true); else D.show(true) } });
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => { });
})();
