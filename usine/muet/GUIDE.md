# Dessiner un épisode du « Canard a tout vu », look comic

Dans ce dossier :
- `histoire.json` : `personnages`, et pour chaque phrase `scenes[k].plans[i]` = `{dit, cap, image}` (`image` = ce qu'on doit voir). `couverture` = le titre et ce qu'on doit voir sur la couverture.
- `reperes.txt` : les phrases numérotées `L0`, `L1`… avec leur début et leur durée, et les scènes `s1`, `s2`…
- `canard.js` : LE CANARD, déjà dessiné et déjà chargé dans la page. Son mode d'emploi est en tête du fichier.
- `skill/` : le skill cartoon-shorts. Lis `references/engine-api.md`, `references/styles/comic.md` et `examples/comic/scenes.js` en entier, puis au besoin `engine/styles/toon.js` et `engine/styles/fx.js`. L'entretien, le script, la voix, le rendu final et le kit de publication sont déjà faits ailleurs : ne t'en occupe pas.

## Ce que tu écris, dans `scenes/`
- `scenes.js` : `window.buildEpisode = (world, S) => { … }` avec une scène par identifiant `s1`, `s2`…
- `commun.js` : les personnages et décors qui reviennent, chargé avant `scenes.js`. S'il existe déjà, c'est une boîte à outils d'une autre histoire : garde le même trait et ses fonctions utiles (P, L, O, B, G, mot, boum, rayons, billet, piece, visage, Perso…), dessine les personnages de cette histoire, et enlève ce qui ne sert pas.
- `couverture.js` : `window.illustration = (g, S) => { … }` dessine dans `g` (un `<g>` SVG, 1080 x 1920) la scène de la couverture, avec les fonctions de `commun.js`. Reste entre x 400 et 990, y 780 et 1390 : un seul sujet, énorme, compris en une demi-seconde, immobile (temps fixe). Le fond, le titre et le canard (en bas à gauche) sont ajoutés tout seuls : ne les dessine pas. Tu peux choisir `window.COULEURS = [centre, bord, rayons]` et `window.POSE = {face, bras, regard…}` pour le canard.
- `son.json` : `{"score": […], "sfx": […], "amb": […], "no_whoosh": […]}` au format de `short.json` (engine-api.md). Musique joueuse et légère (`groove`, `rise`, `waltz`), 18 bruitages au plus, jamais deux en même temps.

Rien d'autre n'est gardé. La page charge déjà `toon.js`, `fx.js`, `core.js` et `canard.js`.

## Pas de voix
La vidéo n'a aucune voix : le créateur posera la sienne après. Personne ne parle ni ne récite à l'écran : n'utilise pas `Canard.voix`, ne fais pas bouger les bouches en rythme. Les sous-titres affichent la phrase entière, tout seuls. Les bruitages portent les gags : place-les juste après le début des phrases ou dans les pauses.

## Le canard
Utilise `new Canard(groupe)` et `c.set({…})`, jamais un autre dessin de lui, et ne change pas ses couleurs, ses lunettes ni son écharpe. Suis ce que dit `image` pour savoir quand il est là : il n'est pas obligé d'être partout.

## Règles
1. Look comic uniquement : contours épais (`#17111b`), couleurs franches, gestes exagérés, mots de bruitage en français (« SPLASH ! », « MIAM ! »). C'est absurde et drôle, avec du mystère, jamais effrayant.
2. L'ACCROCHE : la toute première image (temps 0) montre déjà le moment le plus fou, en grand, net et complet : aucun fondu, aucun écran vide, aucune entrée lente. Dans les 2 premières secondes, il y a un mouvement fort.
3. RYTHME : UNE image simple par phrase, qui change au début de la phrase. Un seul sujet, énorme, un seul gag, un fond très simple (deux ou trois formes, des rayons). Aucun détail inutile, aucun figurant qui n'est pas demandé. Un enfant de 8 ans comprend en une seconde.
4. Les personnes sont des marionnettes `Toon` avec une allure bien à elles, habillées à la main. Les animaux et objets sont de vraies marionnettes SVG à toi, dans le même trait, avec yeux et bouche mobiles.
5. L'image dépend seulement du temps : pas de `Math.random()`, de `Date`, de mémoire d'une image à l'autre. Aucune adresse internet, aucune image externe.
6. Action et visages entre x 60 et 960, y 320 et 1300. Sous-titres automatiques entre y 1340 et 1560 : n'écris rien là, et garde le fond calme derrière eux.
7. Le compteur d'argent est ajouté tout seul en haut (x 200 à 880, y 170 à 300) : n'y mets ni texte ni visage, et ne dessine pas d'autre compteur. Tes bruitages vont entre y 330 et 1300.
8. Personnages identiques d'une scène à l'autre. Dessins originaux : ni marque, ni logo, ni personnage connu.
9. Peu de texte à l'écran, en français, sans faute, avec les accents.
10. La dernière image regarde le spectateur et reste nette jusqu'au bout.

11. Après chaque changement de plan, le sujet est déjà là dès la première image du plan : pas de décor vide qui attend quelqu'un.
12. La couverture : le titre occupe le haut jusqu'à y 760, ne dessine rien au-dessus de y 780.

## Contrôler
- `apercu` : prépare le son et dessine `planche.png`, une image toutes les 1,5 seconde.
- `apercu 0 2.5 7.1` : dessine `image-0.png`, `image-2.5.png` et `image-7.1.png` en grand.
- `apercu couverture` : dessine `couverture.png`.
Regarde ces images avec Read. Corrige ce qui est coupé, caché, vide, qui flotte, ou trop petit pour un téléphone, puis recommence. Regarde toujours en grand l'image 0, l'image 1.5, la couverture, et au moins une image par scène. Avant de finir, `apercu` et `apercu couverture` doivent marcher sans erreur.
