# Jeux pour enfants

- `marche/` : on met chaque fruit dans le panier de la même couleur.
- `squishis/` : jeu de plateforme, on saute sur les squishis monstres dans une jungle au sol en slime, on fait la course en mini kart, ou on court dans un monde en 3D (`trois.js`). Tunnels de calcul, 5 fruits magiques et personnage à habiller.

## Temps de jeu (tous les jeux)

`pause.js` : 30 minutes de jeu communes à tous les jeux, puis le mot de passe des parents ouvre 30 minutes de plus. **Chaque nouveau jeu doit l'utiliser**, avec le même mot de passe :

1. `<script src="../pause.js"></script>` avant le script du jeu ;
2. un élément `<div class="clock"></div>` là où afficher les minutes restantes ;
3. `Pause.start({text, playing, warn, sound, lock, unlock})` à la fin du script (options décrites dans `pause.js`) ;
4. `'../pause.js'` dans la liste `FILES` du `sw.js` du jeu.

Après une modification de `pause.js`, changer `V` dans le `sw.js` de chaque jeu.

Site statique servi par GitHub Pages, sans dépendance. Après une modification du jeu, changer `V` dans le `sw.js` de son dossier pour que les tablettes reçoivent la nouvelle version.

Voix : Piper, voix française SIWIS (CC BY 4.0). Polices : Fredoka et Gochi Hand (OFL).

3D : three.js r160 (MIT), inclus dans `squishis/three.min.js`.
