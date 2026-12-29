# Dessiner un épisode avec cartoon-shorts, look comic

Dans ce dossier :
- `histoire.json` : `personnages`, et pour chaque phrase `scenes[k].plans[i]` = `{dit, cap, image}` (`image` = ce qu'on doit voir).
- `reperes.txt` : les phrases numérotées `L0`, `L1`… avec leur début et leur durée, et les scènes `s1`, `s2`…
- `skill/` : le skill cartoon-shorts. Lis `references/engine-api.md`, `references/styles/comic.md` et `examples/comic/scenes.js` en entier, puis au besoin `engine/styles/toon.js` et `engine/styles/fx.js`. L'entretien, le script, la voix, le rendu final et le kit de publication sont déjà faits ailleurs : ne t'en occupe pas.

## Ce que tu écris, dans `scenes/`
- `scenes.js` : `window.buildEpisode = (world, S) => { … }` avec une scène par identifiant `s1`, `s2`…
- `commun.js` : les personnages et décors qui reviennent (looks, fonctions de dessin), chargé avant `scenes.js`. S'il existe déjà, il vient de la partie précédente : garde les personnages identiques, ajoute seulement ce qui manque.
- Le son : la voix doit toujours rester claire. 25 bruitages au plus dans toute la vidéo, seulement sur les moments importants, jamais deux en même temps, et une musique calme qui change peu (8 ambiances au plus).
- `son.json` : `{"score": […], "sfx": […], "amb": […], "no_whoosh": […]}` au format de `short.json` (engine-api.md).

Rien d'autre n'est gardé. La page charge déjà `toon.js`, `fx.js` et `core.js`.

## Règles
1. Look comic uniquement : contours épais, couleurs franches, gestes exagérés, mots de bruitage en français (« SPLASH ! », « MIAM ! »).
2. Les personnes sont des marionnettes `Toon` : donne à chacune une allure bien à elle, avec des vêtements et accessoires ajoutés à la main si besoin. Les animaux ne sont pas dans `Toon` : dessine une vraie marionnette SVG à toi, dans le même trait (contour `#17111b`), avec tête, oreilles, yeux, bouche, pattes et queue mobiles, et plusieurs expressions.
3. Chaque phrase a son action, calée sur `L3`, `L3%40`… Quelque chose change toutes les 2 à 3 secondes. Rien n'est jamais figé : respiration, clignement des yeux, queue, caméra.
4. L'image dépend seulement du temps : pas de `Math.random()`, de `Date`, de mémoire d'une image à l'autre. Aucune adresse internet, aucune image externe.
5. Le sujet se comprend dès la première image. Action et visages entre x 60 et 960, y 200 et 1300. Sous-titres automatiques entre y 1340 et 1560 : n'écris rien là.
6. Le compteur d'argent du héros est ajouté tout seul en haut (x 200 à 880, y 170 à 300), pendant toute la vidéo : n'y mets ni texte ni visage, et ne dessine pas d'autre compteur. Tes titres et bruitages vont entre y 330 et 1300.
7. Personnages identiques d'une scène à l'autre. Dessins originaux : ni marque, ni logo, ni personnage connu.
8. La vidéo dure environ 2 minutes : varie les cadrages (gros plan, plan large, plongée), les décors et les couleurs, et ne réutilise pas deux fois la même mise en scène. Fais ressentir le suspense : ombres, zooms lents, silences, impacts.
9. Peu de texte à l'écran, en français, sans faute.

## Contrôler
- `apercu` : prépare le son et dessine `planche.png`, une image toutes les 1,5 seconde.
- `apercu 2.5 7.1` : dessine `image-2.5.png` et `image-7.1.png` en grand.
Regarde ces images avec Read. Corrige ce qui est coupé, caché, vide, qui flotte, ou trop petit pour un téléphone, puis recommence. Regarde en grand au moins une image par scène. Avant de finir, `apercu` doit marcher sans erreur.
