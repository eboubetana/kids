# Jeux pour enfants

`index.html` est la rue des jeux : une maison par jeu, installable comme une application sur la tablette. C'est elle qu'on installe ; elle télécharge aussi tous les jeux pour jouer sans internet.

## Ajouter un jeu

1. Mettre le jeu dans son dossier, avec `index.html`, `sw.js` et `icon-512.png` (carré, sans texte) ;
2. ajouter une ligne dans `jeux.json` : `dossier` et `nom` suffisent. Au choix : `toit` (`pointu`, `rond`, `auvent`, `slime`), `couleur` (du toit) et `mur` ;
3. mettre dans le jeu un lien `<a class="home" href="../" aria-label="Retour à la rue des jeux">` (géré par `pause.js`) ;
4. suivre « Temps de jeu » ci-dessous ;
5. changer `V` dans le `sw.js` de la racine pour que la nouvelle maison apparaisse sur les tablettes.

Pas de prénom d'enfant dans ce dépôt : il est public.

## Les jeux

- `marche/` : on met chaque fruit dans le panier de la même couleur.
- `squishis/` : jeu de plateforme, on saute sur les squishis monstres dans une jungle au sol en slime, on fait la course en mini kart, ou on court dans un monde en 3D (`trois.js`). Tunnels de calcul, 5 fruits magiques et personnage à habiller.

## Temps de jeu (tous les jeux)

`pause.js` : 30 minutes de jeu communes à tous les jeux, puis le mot de passe des parents ouvre 30 minutes de plus. **Chaque nouveau jeu doit l'utiliser**, avec le même mot de passe :

1. `<script src="../pause.js"></script>` avant le script du jeu ;
2. un élément `<div class="clock"></div>` là où afficher les minutes restantes ;
3. `Pause.start({text, playing, warn, sound, lock, unlock})` à la fin du script (options décrites dans `pause.js`) ;
4. `'../pause.js'` dans la liste `FILES` du `sw.js` du jeu.

Après une modification de `pause.js`, changer `V` dans le `sw.js` de chaque jeu et dans celui de la racine.

Site statique servi par GitHub Pages, sans dépendance. Après une modification du jeu, changer `V` dans le `sw.js` de son dossier pour que les tablettes reçoivent la nouvelle version.

Voix : Piper, voix française SIWIS (CC BY 4.0). Polices : Fredoka et Gochi Hand (OFL).

3D : three.js r160 (MIT), inclus dans `squishis/three.min.js`.
