/* Fabrique chocolats/grilles.js : les mots en images, les 12 niveaux de chaque langue et les deux grandes grilles.
     node outils/grilles-chocolats.js
   Français : les mots viennent de labo/mots.js (phrase, astuce, dessin, voix). Anglais : la liste EN ci-dessous (mot, dessin, phrase).
   Changer les listes refait toutes les grilles ; les étoiles de l'enfant sont gardées par numéro de niveau. */
const fs = require('fs'), path = require('path'), D = f => path.join(__dirname, '..', f);
global.window = global; require(D('labo/mots.js')); require(D('chocolats/croise.js'));
let seed = 11; const R = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const FR = 'fée rivière malade mitaine monstre montre moto hibou soupe avion bâton lion savon pantalon chaton chiot sirop ski lutin sapin patin singe orange boule cadeau renne balle banane bateau brebis carotte pirate fantôme ferme vache cabane café camion canard clé crabe tableau tarte tigre tomate truie montagne'.split(' ')
  .map(mot => { const m = Object.values(MOTS).find(m => m.mot === mot && m.dessin); if (!m) throw mot; return { mot, dessin: m.dessin, phrase: m.phrase, astuce: m.astuce, labo: m.id } });
const EN = `cat chaton The cat says meow.|dog chiot The dog is happy.|bird bird The bird can fly.|fish fish The fish can swim.|horse horse The horse can run.|cow vache The cow says moo.|lion lion The lion says roar!|apple apple The apple is red.|bread bread I eat bread.|milk milk I drink milk.|water water I drink water.|hat hat I put on my hat.|coat coat My coat is blue.|boots boots My boots are yellow.|scarf scarf My scarf is red.|snow snow The snow is cold.|ball balle I play with a ball.|doll doll I play with my doll.|star etoile The star is yellow.|hands hands I clap my hands.|eyes eyes I see with my eyes.|ears ears I hear with my ears.|nose nose I smell with my nose.|mouth mouth Open your mouth!|feet feet I have two feet.|cloud cloud The cloud is white.|snake snake The snake is long.|egg egg I eat an egg.|pasta pasta I like pasta.|soup soupe The soup is hot.|pizza pizza I love pizza!|bells bells I hear the bells.|elf lutin The elf has a green hat.|gift cadeau The gift is for you!|table table The plate is on the table.|plate plate The plate is white.|owl hibou I see an owl in the tree.|baby baby The baby is small.|cap cap My cap is blue.|jeans pantalon My jeans are blue.|banana banane The banana is yellow.|turtle turtle The turtle is slow.|cookie cookie I like cookies.|window window I look out the window.|rainbow rainbow Look at the rainbow!`
  .split('|').map(l => { const [mot, dessin, ...p] = l.split(' '); return { mot, dessin, phrase: p.join(' ') } });
const STAR = 'tigre chaton lion fée renne hibou fantôme pirate vache canard crabe singe monstre lutin chiot sapin truie carotte mitaine camion clé cat dog owl elf cow fish bird baby turtle snake doll star horse gift egg cloud pizza snow apple'.split(' ');
const deja = new Set(), prix = g => { const w = g.mots.map(p => p.m.mot), k = STAR.find(s => w.includes(s) && !deja.has(s)) || w.find(s => !deja.has(s)); deja.add(k); return k };
function niveaux(L, plan, last, nom) {                                                       // the best of 400: small grids, short words first
  let top = null;
  for (let t = 0; t < 400; t++) {
    let left = L.map(m => [m.mot.length + (R() - .5) * 2.4, m]).sort((a, b) => a[0] - b[0]).map(a => a[1]); const out = [];
    for (const [n, max] of plan) { const g = Croise.faire(left.slice(0, n + 5), n, { max, essais: 60, R }); if (!g) break; out.push(g); left = left.filter(m => !g.mots.some(p => p.m === m)) }
    if (out.length < plan.length) continue; if (left.length > last[0]) continue;
    const rest = L.filter(m => m.mot.length > 4 && !left.includes(m)).map(m => [R(), m]).sort((a, b) => a[0] - b[0]).map(a => a[1]).slice(0, last[0] - left.length + 3);
    let or = null; for (let i = 0; i < 40; i++) { const g = Croise.faire(left.concat(rest), last[0], { max: last[1], essais: 60, R }); if (g && left.every(m => g.mots.some(p => p.m === m)) && (!or || g.note > or.note)) or = g } if (!or) continue;
    const note = or.note + out.reduce((a, g, i) => a + g.note - g.mots.reduce((a, p) => a + p.m.mot.length, 0) / g.mots.length * (12 - i) * .35, 0); if (!top || note > top.note) top = { note, N: out, or };
  }
  if (!top) throw 'pas trouvé : ' + nom; console.log(nom, '| grande grille :', top.or.mots.map(p => p.m.mot).join(' '), top.or.W + 'x' + top.or.H); return top;
}
const rep = (a, n) => Array(n).fill(a), pack = (L, g, extra) => ({ W: g.W, H: g.H, m: g.mots.map(p => [L.indexOf(p.m), p.x, p.y, p.d]), ...extra });
function langue(L, plan, last, nom) { deja.clear(); const r = niveaux(L, plan, last, nom); r.N.forEach((g, i) => console.log(' ', i + 1, g.mots.map(p => p.m.mot).join(' '), g.W + 'x' + g.H)); return { mots: L, niveaux: r.N.map(g => pack(L, g, { prix: L.findIndex((k => m => m.mot === k)(prix(g))) })), or: pack(L, r.or) } }
const J = { fr: langue(FR, [...rep([3, 6], 5), ...rep([4, 7], 4), ...rep([5, 8], 3)], [7, 9], 'fr'), en: langue(EN, [...rep([3, 5], 8), ...rep([4, 7], 4)], [7, 9], 'en') };
fs.writeFileSync(D('chocolats/grilles.js'), '// Fait par outils/grilles-chocolats.js. m : [numéro du mot, colonne, ligne, 0 horizontal ou 1 vertical]\nwindow.GRILLES=' + JSON.stringify(J) + ';\n');
