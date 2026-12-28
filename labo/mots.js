/* All the words of the game. One line per word:  mot | phrase | astuce | dessin | voix
   A letter after a dot is silent (it sleeps): "toujour.s". Between [ ] is what the child writes; the rest is shown: "nous [aimon.s]".
   dessin: a drawing of dessins.js (empty: a mystery squishy). voix: how to say the word when it isn't read as it is written.
   After a change of words or sentences, run outils/voix-labo.py again. */
window.LISTES = [
{ n: 1, titre: 'Mots simples', niveaux: [`
moi|C'est à moi.|Le son « oi » : o et i se tiennent la main.
toi|Je joue avec toi.|toi rime avec moi : o, i.
non|Moi, je dis non.|Le son « on » : o, n.
oui|Oui, j'ai faim !|Trois petites lettres : o, u, i.
si|Viens si tu veux.|Un s et un i, c'est tout.
ni|Je ne veux ni pomme ni poire.|Un n et un i, c'est tout.
`, `
me|Tu me donnes la main.|me, te, se : la même famille.
m'|Il m'aide.|Devant une voyelle, le e s'en va et l'apostrophe arrive.||le petit mot me, avec une apostrophe
te|Je te vois.|me, te, se : la même famille.
t'|Je t'aime.|Devant une voyelle, le e s'en va et l'apostrophe arrive.||le petit mot te, avec une apostrophe
se|Il se lave.|me, te, se : la même famille.
s'|Elle s'amuse.|Devant une voyelle, le e s'en va et l'apostrophe arrive.||le petit mot se, avec une apostrophe
`] },
{ n: 2, titre: 'Mots simples', niveaux: [`
avec|Je joue avec papa.|Le c s'entend à la fin.
ici|Viens ici !|Le c fait « s » devant un i.
là|Le chat est là.|là, l'endroit, porte un accent grave.
no.s|Ce sont nos jouets.|nos = plusieurs : un s dort à la fin.
notr.e|C'est notre maison.|Un e dort à la fin.
y|J'y vais.|Un seul y, tout petit mot.||i
`, `
il [y] [a]|Il y a un chat.|Trois petits mots : il, y, a. Le a n'a pas d'accent.
par|Je passe par ici.|p, a, r : on entend tout.
partou.t|Il y a de la neige partout.|partout = par + tout. Le t de tout dort.
pour|C'est pour toi.|Le son « ou » : o et u.
sur|Le livre est sur la table.|s, u, r : on entend tout.
`] },
{ n: 3, titre: 'É, È, Ê', niveaux: [`
été|En été, il fait chaud.|Deux é, un de chaque côté du t.|soleil
zéro|Zéro, c'est rien du tout.|é avec l'accent aigu.|n0
cinéma|Je vais au cinéma.|c devant i fait « s ». Puis é.|popcorn
anné.e|Bonne année !|Deux n, et un e qui dort après le é.
fé.e|La fée a une baguette.|Un e dort après le é.|fee
idé.e|J'ai une bonne idée !|Un e dort après le é.|ampoule
`, `
élèv.e|L'élève lève la main.|D'abord é, ensuite è, puis un e qui dort.|cartable
rivièr.e|La rivière est froide.|Le son « ière » : i, è, r, e.|riviere
derrièr.e|Le chat est derrière la porte.|Deux r au milieu, et un e qui dort.
gran.d-mèr.e|Ma grand-mère fait des gâteaux.|grand (le d dort), un trait d'union, mère.|mamie
gran.d-pèr.e|Mon grand-père raconte une histoire.|grand (le d dort), un trait d'union, père.|papi
`] },
{ n: 4, titre: 'Lettre M', niveaux: [`
madam.e|Bonjour, madame !|Un e dort à la fin. En abrégé : Mme.
mesdam.e.s|Bonjour, mesdames !|Mes + dames = plusieurs : e et s dorment.
mal|J'ai mal au genou.|m, a, l : on entend tout.
mau.x|J'ai des maux de ventre.|Un mal, des maux : a, u, x.
malad.e|Le bébé est malade.|Un e dort à la fin.|malade
maladi.e|La grippe est une maladie.|malad + ie : un e dort après le i.
`, `
mettr.e|Je vais mettre mon manteau.|Deux t, et un e qui dort.
min.e|La mine de mon crayon est cassée.|Un e dort à la fin.|crayon
mitain.e|J'ai perdu une mitaine.|Le son « aine » : a, i, n, e.|mitaine
momen.t|Attends un moment.|Le son « an » s'écrit en, et le t dort.
monstr.e|Le monstre est gentil.|Un e dort à la fin.|monstre
montr.e|Ma montre fait tic-tac.|Un e dort à la fin.|montre
moto|La moto roule vite.|Deux o tout simples.|moto
`] },
{ n: 5, titre: 'Son OU', niveaux: [`
sou.s|Le chien dort sous la table.|Un s dort à la fin.
[tou.s] les|Tous les amis sont là.|tous = plusieurs : un s dort.
tou.t|J'ai tout mangé.|Un t dort à la fin.
surtou.t|J'aime surtout les fraises.|sur + tout : le t dort.
toujour.s|Elle est toujours contente.|Un s dort à la fin, toujours !
`, `
douz.e|Il y a douze œufs.|Un z, et un e qui dort.|n12
.hibou|Le hibou vit la nuit.|Un h dort au début.|hibou
soup.e|La soupe est chaude.|Un e dort à la fin.|soupe
nouveau|J'ai un nouveau vélo.|Le son « o » s'écrit eau.
nouvell.e|J'ai une nouvelle amie.|Deux l, et un e qui dort.
`] },
{ n: 6, titre: 'Son ON', niveaux: [`
avion|L'avion vole dans le ciel.|avi + on.|avion
bâton|Le chien rapporte le bâton.|Le â porte un petit chapeau.|baton
lion|Le lion a une crinière.|li + on.|lion
savon|Je me lave avec du savon.|sa + von.|savon
pantalon|Mon pantalon est bleu.|Le son « an » s'écrit an, puis « on ».|pantalon
`, `
chanson|Je chante une chanson.|ch, an, s, on.|note
donc|Il pleut, donc je reste ici.|Le c s'entend à la fin.
oncl.e|Mon oncle est drôle.|on + cle : un e dort.
onz.e|Onze enfants jouent dehors.|Un z, et un e qui dort.|n11
répondr.e|Je lève la main pour répondre.|é au début, et un e qui dort.
`] },
{ n: 7, titre: 'Verbe aimer', niveaux: [`
j'[aim.e]|J'aime le chocolat.|Avec je : aime finit par e.
tu [aim.e.s]|Tu aimes la neige.|Avec tu, un s dort toujours à la fin.
il [aim.e]|Il aime les chats.|Avec il : aime finit par e.
elle [aim.e]|Elle aime danser.|Avec elle : aime finit par e.
`, `
nous [aimon.s]|Nous aimons jouer dehors.|Avec nous, la fin est -ons.
vous [aime.z]|Vous aimez les histoires.|Avec vous, la fin est -ez.
ils [aim.e.n.t]|Ils aiment les squishis.|Avec ils, la fin est -ent : les trois lettres dorment.
elles [aim.e.n.t]|Elles aiment la musique.|Avec elles, la fin est -ent : les trois lettres dorment.
`, `
[à] [côté] de|Je suis à côté de papa.|à avec un accent grave. côté : un chapeau et un accent aigu.
alor.s|Alors, on joue ?|Un s dort à la fin.
aprè.s|Je joue après l'école.|è, et un s qui dort.
en|Je suis en pyjama.|Le son « an » s'écrit ici en.
encor.e|Encore une fois !|en + core : un e dort.
`] },
{ n: 8, titre: 'Verbe être', niveaux: [`
je [sui.s]|Je suis contente.|je suis : un s dort à la fin.
tu [e.s]|Tu es mon ami.|Avec tu, un s dort toujours à la fin.
il [e.s.t]|Il est grand.|e, s, t : on peut dire « il était ».
elle [e.s.t]|Elle est gentille.|e, s, t : on peut dire « elle était ».
`, `
nous [somm.e.s]|Nous sommes en vacances.|Deux m, puis e et s qui dorment.
vous [êt.e.s]|Vous êtes en avance.|ê porte un chapeau. e et s dorment.
ils [son.t]|Ils sont dans la cour.|ils sont : un t dort. On peut dire « ils étaient ».
elles [son.t]|Elles sont drôles.|elles sont : un t dort. On peut dire « elles étaient ».
`, `
chaton|Le chaton boit du lait.|chat + on.|chaton
chio.t|Le chiot remue la queue.|Un t dort à la fin.|chiot
chut.e|J'ai fait une chute en ski.|Un e dort à la fin.
che.z|Je vais chez mamie.|chez finit par un z, comme le zzz du dodo.
`] },
{ n: 9, titre: 'Le serpent', niveaux: [`
sabl.e|Je fais un château de sable.|Un e dort à la fin.|chateau
siro.p|J'aime le sirop d'érable.|Un p dort à la fin.|sirop
ski|Papa fait du ski.|s, k, i : trois lettres.|ski
semain.e|Il y a sept jours dans une semaine.|Le son « aine » : a, i, n, e.
superb.e|Ta robe est superbe !|Un e dort à la fin.
`, `
san.s|Je sors sans mon manteau.|sans : un s dort à la fin.
sauter|J'aime sauter dans la neige.|Le son « o » s'écrit au. La fin est -er.
savoir|Je veux tout savoir.|Le son « oi » : o, i.
sortir|Je veux sortir dehors.|sor + tir : on entend tout.
souven.t|Je lis souvent.|Le son « an » s'écrit en, et le t dort.
suivr.e|Le chien veut me suivre.|Un e dort à la fin.
`] },
{ n: 10, titre: 'Son IN', niveaux: [`
lutin|Le lutin a un chapeau vert.|Le son « in » : i, n.|lutin
sapin|Le sapin est décoré.|Le son « in » : i, n.|sapin
patin|J'ai perdu un patin.|Le son « in » : i, n.|patin
câlin|Je fais un câlin à maman.|Le â porte un petit chapeau.|coeur
`, `
enfin|Enfin, c'est les vacances !|en puis fin.
princ.e|Le prince a une couronne.|Le c fait « s » devant le e qui dort.|couronne
printem.p.s|Au printemps, les fleurs poussent.|Le p et le s dorment tous les deux.|fleur
sing.e|Le singe mange une banane.|g + e fait « j ».|singe
quinz.e|J'ai quinze billes.|qu fait « k ». Un e dort.|n15
`] },
{ n: 11, titre: 'Le fromage et les fêtes', niveaux: [`
imag.e|Je colorie une image.|La fin -age : g + e fait « j ».|image
larg.e|La rue est large.|g + e fait « j ».
orang.e|Je mange une orange.|Le son « an » s'écrit an. g + e fait « j ».|orange
sag.e|Le chat est sage.|La fin -age : g + e fait « j ».
villag.e|Il habite dans un village.|Deux l, puis -age.|maison
`, `
lumièr.e|Allume la lumière !|Le son « ière » : i, è, r, e.|ampoule
boul.e|Je lance une boule de neige.|Un e dort à la fin.|boule
cadeau|J'ouvre mon cadeau.|Le son « o » s'écrit eau.|cadeau
joue.t|Mon jouet est cassé.|Un t dort à la fin.|toupie
joyeu.x|Le chien est joyeux.|Un x dort à la fin.
Noël|C'est Noël !|Le ë a deux petits points.|etoile
renn.e|Le renne tire le traîneau.|Deux n, et un e qui dort.|renne
`] },
{ n: 12, titre: 'Lettre B, verbe avoir', niveaux: [`
ball.e|Je lance la balle.|Deux l, et un e qui dort.|balle
banan.e|La banane est jaune.|Un seul n à chaque fois.|banane
bateau|Le bateau flotte.|Le son « o » s'écrit eau.|bateau
[bon.homm.e] de [neig.e]|Le bonhomme de neige a froid.|bon + homme : un h dort, et il y a deux m.|bonhomme
brebi.s|La brebis est blanche.|Un s dort à la fin.|brebis
`, `
j'[ai]|J'ai un petit frère.|j'ai : a, i.
tu [a.s]|Tu as un beau dessin.|Avec tu, un s dort toujours à la fin.
il [a]|Il a un vélo.|On peut dire « il avait » : a sans accent.
elle [a]|Elle a un secret.|On peut dire « elle avait » : a sans accent.
`, `
nous [avon.s]|Nous avons faim.|Avec nous, la fin est -ons.
vous [ave.z]|Vous avez raison.|Avec vous, la fin est -ez.
ils [on.t]|Ils ont un chien.|ils ont : un t dort.
elles [on.t]|Elles ont gagné.|elles ont : un t dort.
`] },
{ n: 13, titre: 'Le pirate', niveaux: [`
carott.e|Le lapin croque une carotte.|Un r, mais deux t comme deux oreilles de lapin.|carotte
ensuit.e|Je mange, ensuite je joue.|en + suite : un e dort.
.haut.e|La tour est haute.|Un h dort au début, un e dort à la fin.
pirat.e|Le pirate cherche un trésor.|Un e dort à la fin.|pirate
tout.e|Toute la classe rit.|Un e dort à la fin.
[tout.e.s] les|Toutes les filles dansent.|toutes = plusieurs : e et s dorment.
vit.e|Cours vite !|Un e dort à la fin.
`, `
trent.e|Il y a trente élèves.|Le seul avec en : tr-en-te.|n30
quarant.e|Quarante, c'est quatre fois dix.|qu comme dans quatre, et la fin -ante.|n40
cinquant.e|J'ai cinquante cartes.|cinq + uante : on garde le q de cinq.|n50
soixant.e|Une heure dure soixante minutes.|On garde le x de six, et la fin -ante.|n60
`] },
{ n: 14, titre: 'Lettres F et V', niveaux: [`
fac.e|Pile ou face ?|Le c fait « s » devant le e qui dort.|piece
fantôm.e|Le fantôme fait bouh !|Le ô a un chapeau, comme un drap de fantôme.|fantome
fau.x|C'est vrai ou faux ?|Le son « o » s'écrit au, et un x dort.
fauss.e|La réponse est fausse.|au, deux s, et un e qui dort.
femm.e|La femme porte un chapeau.|On dit « fam » mais on écrit e, avec deux m.
ferm.e|Les vaches sont à la ferme.|Un e dort à la fin.|ferme
figur.e|Je me lave la figure.|Un e dort à la fin.
`, `
fi.ls|C'est mon fils.|Le l dort, mais le s s'entend.||fisse
fort.e|La lionne est forte.|Un e dort à la fin.
vach.e|La vache fait meuh.|Un e dort à la fin.|vache
venir|Tu peux venir chez moi.|ve + nir : on entend tout.
ver.s|Je marche vers la porte.|vers, la direction : un s dort.
votr.e|Voici votre table.|Un e dort à la fin.
vo.s|Prenez vos crayons.|vos = plusieurs : un s dort.
`] },
{ n: 15, titre: 'La bonne clé', niveaux: [`
caban.e|On construit une cabane.|Un seul n, et un e qui dort.|cabane
café|Maman boit un café.|é avec l'accent aigu.|cafe
camion|Le camion est rouge.|cami + on.|camion
canar.d|Le canard nage.|Un d dort à la fin.|canard
can.e|La cane a des petits.|La femelle du canard : un seul n, un e qui dort.|cane
clé|J'ai perdu ma clé.|é avec l'accent aigu.|cle
`, `
comm.e|Il est grand comme papa.|Deux m, et un e qui dort.
commen.t|Comment vas-tu ?|comme + nt : le t dort.
côté|Le crabe marche de côté.|Un chapeau sur le o, un accent aigu sur le e.
couper|Je vais couper le gâteau.|Le son « ou », et la fin -er.|ciseaux
cour|Je joue dans la cour.|La cour d'école : rien ne dort à la fin.
crab.e|Le crabe a deux pinces.|Un e dort à la fin.|crabe
`] },
{ n: 16, titre: 'Lettres D, N et T', niveaux: [`
dans.e|J'apprends une danse.|Le son « an » s'écrit an, puis s et e.|danse
deuxièm.e|Je suis deuxième dans la file.|deux + ième. En abrégé : 2e.|n2
natur.e|J'aime la nature.|Un e dort à la fin.|feuille
tableau|J'écris au tableau.|Le son « o » s'écrit eau.|tableau
tart.e|La tarte est délicieuse.|Un e dort à la fin.|tarte
tigr.e|Le tigre a des rayures.|Un e dort à la fin.|tigre
tomat.e|La tomate est rouge.|Un e dort à la fin.|tomate
`, `
tan.t|J'ai tant ri !|tant = beaucoup : un t dort.
tant.e|Ma tante est rigolote.|La sœur de maman : an, t, et un e qui dort.
tellemen.t|Il fait tellement froid !|Deux l. Le son « an » s'écrit en, et le t dort.
trè.s|Je suis très contente.|è, et un s qui dort.
tro.p|J'ai trop mangé.|Un p dort à la fin.
trui.e|La truie a dix bébés.|La maman cochon : tru + ie.|truie
`] },
{ n: 17, titre: 'Les mots coquins', niveaux: [`
Papa [et] maman.||et = et puis. On l'écrit e, t.||Papa et maman.
Le chat [e.s.t] noir.||On peut dire « était » : on écrit e, s, t.||Le chat est noir.
Il [a] faim.||On peut dire « avait » : a sans accent.||Il a faim.
Je vais [à] l'école.||On ne peut pas dire « avait » : à avec un accent.||Je vais à l'école.
`, `
des [lion.s]|Des lions mangent.|des = plusieurs : on ajoute un s.|lion
des [chio.t.s]|Des chiots jouent dehors.|Le t de chiot dort, et le s du pluriel aussi.|chiot
des [cha.t.s]|Des chats dorment.|Le t de chat dort, et le s du pluriel aussi.|chaton
des [enfan.t.s]|Des enfants patinent.|Le t d'enfant dort, et le s du pluriel aussi.
`, `
il [parl.e]|Il parle doucement.|Avec il : parle finit par e.
ils [parl.e.n.t]|Ils parlent de leurs vacances.|Avec ils, la fin est -ent : les trois lettres dorment.
ils [voi.e.n.t]|Ils voient la mer.|Avec ils, la fin est -ent : les trois lettres dorment.
montagn.e|La montagne est haute.|mon, ta, puis gn et un e qui dort.|montagne
`] }
];
/* Sentences to write, three for each list. A letter after a dot is silent. The words with _ are the ones to write the first time; later the child writes the whole sentence. */
window.PHRASES = {
1: ["C'e.s.t à _toi.", "Il _se lav.e.", "Tu _me voi.s."],
2: ["Je jou.e _avec toi.", "Il _y _a un cha.t _ici.", "_Notr.e cha.t e.s.t _là."],
3: ["La _fé.e a un.e _idé.e.", "_L'élèv.e e.s.t _derrièr.e moi.", "Ma _gran.d-mèr.e aim.e _l'été."],
4: ["Le _monstr.e e.s.t _malad.e.", "_Madam.e a un.e _moto.", "Je vai.s _mettr.e ma _mitain.e."],
5: ["Le _.hibou e.s.t _sou.s la tabl.e.", "J'ai un _nouveau cha.t.", "La _soup.e e.s.t _toujour.s bonn.e."],
6: ["Le _lion a un _bâton.", "Mon _oncl.e a un _avion.", "Ell.e _chant.e un.e _chanson."],
7: ["Nou.s _aimon.s _encor.e jouer.", "Tu _aim.e.s la neig.e.", "Il.s _aim.e.n.t le.s cha.t.s."],
8: ["Il.s _son.t _che.z toi.", "Le _chio.t _e.s.t peti.t.", "Nou.s _somm.e.s ici."],
9: ["Papa aim.e le _siro.p.", "Je veu.x _sortir _souven.t.", "Il jou.e dan.s le _sabl.e."],
10: ["Le _lutin aim.e le _sapin.", "Le _sing.e fai.t un _câlin.", "Le _princ.e a _quinz.e an.s."],
11: ["J'ai un _cadeau de _Noël.", "Le _renn.e e.s.t _sag.e.", "Son _joue.t e.s.t _orang.e."],
12: ["Nou.s _avon.s un _bateau.", "Il.s _on.t un.e _ball.e.", "Tu _a.s un.e _banan.e."],
13: ["Le _pirat.e cour.t _vit.e.", "Ell.e a _quarant.e _carott.e.s.", "_Tout.e.s le.s tour.s son.t _.haut.e.s."],
14: ["La _vach.e e.s.t à la _ferm.e.", "Le _fantôm.e vien.t _ver.s moi.", "_Votr.e _fi.ls e.s.t for.t."],
15: ["Le _canar.d e.s.t dan.s la _cour.", "_Commen.t va le _crab.e?", "J'ai la _clé de la _caban.e."],
16: ["Ma _tant.e aim.e la _dans.e.", "Le _tigr.e e.s.t _trè.s gran.d.", "J'ai _tro.p de _tomat.e.s."],
17: ["Le cha.t _e.s.t _à la maison.", "Il _a faim _et soif.", "De.s _enfan.t.s _voi.e.n.t la _montagn.e."]
};
/* -> LISTES[i].niveaux[j] = [mots], NIVEAUX = all the levels in order, MOTS = every word by id, LISTES[i].phrases = a level made of sentences, PHR = every sentence by id */
(() => {
  window.NIVEAUX = []; window.MOTS = {}; window.PHR = {}; let num = 0;
  for (const L of LISTES) {
    L.niveaux = L.niveaux.map((txt, j) => {
      const N = { id: L.n + '-' + (j + 1), num: ++num, L, mots: txt.trim().split('\n').map((l, k) => {
        const [m, phrase, astuce, dessin, voix] = l.split('|'), marked = /\[/.test(m) ? m : '[' + m + ']', parts = [];                                // parts: {t: 'nous '} shown, or {w: 'aimons', s: [silent places]} to write
        for (const p of marked.split(/(\[[^\]]*\])/)) if (p) { if (p[0] === '[') { let w = '', s = []; for (let i = 1; i < p.length - 1; i++) { if (p[i] === '.') { s.push(w.length); continue } w += p[i] } parts.push({ w, s }) } else parts.push({ t: p }) }
        const M = { id: N0(L.n, j, k), L, parts, mot: parts.map(p => p.w || p.t).join(''), phrase: phrase || '', astuce, dessin: dessin || '', voix: voix || '' }; MOTS[M.id] = M; return M
      }) }; NIVEAUX.push(N); return N
    });
    L.phrases = { id: L.n + '-p', phr: true, L, mots: PHRASES[L.n].map((txt, k) => {
      const end = txt.slice(-1), key = [], full = []; let mot = ''; for (const t of txt.slice(0, -1).split(' ')) { let w = '', s = [], k2 = t[0] === '_'; for (const c of t.slice(k2 ? 1 : 0)) if (c === '.') s.push(w.length); else w += c; mot += (mot ? ' ' : '') + w; full.push({ w, s }); key.push(k2 ? { w, s } : { t: w }) }
      const P = { id: L.n + '.p.' + (k + 1), L, phr: true, mot: mot + (end === '?' ? ' ?' : end), key: key.concat({ t: end }), full: full.concat({ t: end }), phrase: '', astuce: 'Une phrase commence par une majuscule et finit par un point.', dessin: '', voix: '' }; P.parts = P.key; PHR[P.id] = P; return P
    }) };
  }
  function N0(a, b, c) { return a + '.' + (b + 1) + '.' + (c + 1) }
})();
