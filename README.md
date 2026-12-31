# Jeux pour enfants

`index.html` est la rue des jeux : une maison par jeu, installable comme une application sur la tablette. C'est elle qu'on installe ; elle télécharge aussi tous les jeux pour jouer sans internet.

## Ajouter un jeu

1. Mettre le jeu dans son dossier, avec `index.html`, `sw.js` et `icon-512.png` (carré, sans texte) ;
2. ajouter une ligne dans `jeux.json` : `dossier` et `nom` suffisent. Au choix : `toit` (`pointu`, `rond`, `auvent`, `slime`, `pizza`, `marmite`, `chocolat`), `couleur` (du toit) et `mur` ;
3. mettre dans le jeu un lien `<a class="home" href="../" aria-label="Retour à la rue des jeux">` (géré par `pause.js`) ;
4. suivre « Temps de jeu » ci-dessous ;
5. changer `V` dans le `sw.js` de la racine pour que la nouvelle maison apparaisse sur les tablettes ;
6. manette Xbox et télécommande (Amazon Silk sur Fire TV) : suivre « Manette » ci-dessous ;
7. personnage principal : peau claire (blanche à beige) par défaut, et on peut choisir la couleur de peau dans le jeu.

Pas de prénom d'enfant dans ce dépôt : il est public.

## Les jeux

- `squishis/` : jeu de plateforme, on saute sur les squishis monstres dans une jungle au sol en slime, on fait la course en mini kart, ou on court dans un monde en 3D (`trois.js`). Tunnels de calcul, 5 fruits magiques et personnage à habiller.
- `labo/` : dictée. La voix dit un mot et une phrase, l'enfant lance les lettres dans une marmite de slime, malaxe, et un squishy sort. Les lettres muettes dorment (« zzz »). 38 niveaux, chacun avec des mots nouveaux, puis des phrases et une grande dictée par liste. Les mots justes donnent des pièces pour décorer le labo.
  - `mots.js` : tous les mots, une ligne par mot (lettres muettes, phrase, astuce, dessin), et `PHRASES`, trois phrases à écrire par liste. Pour ajouter une liste : l'ajouter à la fin, puis relancer `outils/voix-labo.py`. L'ordre des mots ne doit pas changer : la progression est gardée par numéro (`15.1.2`).
  - `dessins.js` : les squishies en SVG (un mot sans dessin reçoit un squishy mystère). `decor.js` : objets, murs, sols, chapeaux et marmites, avec leurs prix. `pate.js` : la matière molle (WebGL, 2D sinon). `jeu.js` : le jeu.
- `chocolats/` : mots croisés en images. L'enfant touche une image, entend le mot et l'écrit avec des lettres en chocolat. Deux langues séparées, 12 niveaux chacune, puis une grille du jour (mots déjà réussis, d'abord ceux à revoir) et une grande grille. 3 étoiles par niveau : en français, lettres exactes, puis lettres en trop, puis clavier un autre jour ; en anglais, les lettres sont toujours données et la 2e étoile demande de trouver l'image à l'oreille.
  - `outils/grilles-chocolats.js` : les listes de mots (le français vient de `labo/mots.js`) et le calcul des grilles, qui fait `grilles.js`. Un « é » ne croise qu'un « é ». Après un changement de liste, relancer aussi `outils/voix-chocolats.py`. Les mots sont gardés par numéro dans la sauvegarde : ajouter à la fin.
  - `croise.js` : le calcul d'une grille (outil et grille du jour). `dessins-en.js` : les dessins des mots anglais. `jeu.js` : le jeu.
  - Utilise du labo : `dessins.js`, `decor.js`, les polices, et sa sauvegarde pour les pièces (`coins`) et les cadeaux (`own`). Les objets gagnés ici ont un `1` à la fin de leur ligne dans `labo/decor.js` : ils n'apparaissent pas dans la boutique avant. Après un changement de ces fichiers, changer `V` dans les deux `sw.js`.

## Manette et télécommande (tous les jeux)

`manette.js` : dans les menus, un anneau va de bouton en bouton (stick ou flèches, A ou OK pour choisir, B pour revenir). **Chaque nouveau jeu doit l'utiliser** :

1. `<script src="../manette.js"></script>` avant `pause.js` ;
2. `Manette.start({...})` juste avant `Pause.start` (options décrites dans `manette.js`) : au moins `screen` et `first`, et `play` + `press` ou `stick` quand le jeu se joue directement au stick ;
3. `'../manette.js'` dans `FILES` du `sw.js` du jeu.

`compat.js` (dans `<head>`, juste après `<style>`, et dans `FILES`) ajoute ce qui manque aux navigateurs de télé plus anciens (LG webOS 22 à 25, Chromium 87 à 120).

Sur une télé qui ne donne qu'un curseur (Silk, Magic Remote de LG), le jeu doit rester jouable au clic : `Manette.tv` dit si c'est une télé.

`manette.html` montre ce que le navigateur reçoit de la manette, pour chercher un problème.

## Temps de jeu (tous les jeux)

`pause.js` : 1 heure de jeu commune à tous les jeux, puis le mot de passe des parents ouvre 1 heure de plus. **Chaque nouveau jeu doit l'utiliser**, avec le même mot de passe :

1. `<script src="../pause.js"></script>` avant le script du jeu ;
2. un élément `<div class="clock"></div>` là où afficher les minutes restantes ;
3. `Pause.start({text, playing, warn, sound, lock, unlock})` à la fin du script (options décrites dans `pause.js`) ;
4. `'../pause.js'` dans la liste `FILES` du `sw.js` du jeu.

Après une modification de `pause.js` ou de `manette.js`, changer `V` dans le `sw.js` de chaque jeu et dans celui de la racine.

Site statique servi par GitHub Pages, sans dépendance. Après une modification du jeu, changer `V` dans le `sw.js` de son dossier pour que les tablettes reçoivent la nouvelle version.

Voix : Piper, voix française SIWIS (CC BY 4.0) et voix anglaise LJ Speech (domaine public). Polices : Gochi Hand, Andika et Modak (OFL).

3D : three.js r160 (MIT), inclus dans `squishis/three.min.js`.
