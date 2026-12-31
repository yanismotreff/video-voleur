# Dessiner un épisode du « Canard a tout vu », look comic

Dans ce dossier :
- `histoire.json` : `personnages`, et pour chaque phrase `scenes[k].plans[i]` = `{dit, cap, image}` (`image` = ce qu'on doit voir). `couverture` = le titre et ce qu'on doit voir sur la couverture.
- `reperes.txt` : les phrases numérotées `L0`, `L1`… avec leur début et leur durée, et les scènes `s1`, `s2`…
- `canard.js` : LE CANARD, déjà dessiné et déjà chargé dans la page. Son mode d'emploi est en tête du fichier.
- `skill/` : le skill cartoon-shorts. Lis `references/engine-api.md`, `references/styles/comic.md` et `examples/comic/scenes.js` en entier, puis au besoin `engine/styles/toon.js` et `engine/styles/fx.js`. L'entretien, le script, la voix, le rendu final et le kit de publication sont déjà faits ailleurs : ne t'en occupe pas.

## Ce que tu écris, dans `scenes/`
- `scenes.js` : `window.buildEpisode = (world, S) => { … }` avec une scène par identifiant `s1`, `s2`…
- `commun.js` : les personnages et décors qui reviennent, chargé avant `scenes.js`. S'il existe déjà, il vient de la partie 1 : garde les personnages identiques, ajoute seulement ce qui manque.
- `couverture.js` : `window.illustration = (g, S) => { … }` dessine dans `g` (un `<g>` SVG, 1080 x 1920) la scène de la couverture, avec les fonctions de `commun.js`. Reste entre x 400 et 990, y 780 et 1390 : un seul sujet, énorme, compris en une demi-seconde, immobile (temps fixe). Le fond, le titre, le canard (en bas à gauche) et « PARTIE 1 ou 2 » sont ajoutés tout seuls : ne les dessine pas. Tu peux choisir `window.COULEURS = [centre, bord, rayons]` et `window.POSE = {face, bras, regard…}` pour le canard.
- `son.json` : `{"score": […], "sfx": […], "amb": […], "no_whoosh": […]}` au format de `short.json` (engine-api.md). Musique joueuse et légère (`groove`, `rise`, `waltz`), 18 bruitages au plus, jamais deux en même temps : la voix doit rester claire.

Rien d'autre n'est gardé. La page charge déjà `toon.js`, `fx.js`, `core.js` et `canard.js`.

## Le canard
C'est lui qui raconte, dans toutes les vidéos. Utilise `new Canard(groupe)` et `c.set({…})`, jamais un autre dessin de lui, et n'ajoute ni ne change ses couleurs, ses lunettes ou son écharpe. Tu peux le mettre derrière un meuble, dans un évier, au bord de l'image, petit ou en gros plan.
- Il est visible dès la toute première image, puis dans au moins une phrase sur deux. Quand la phrase parle de lui (« moi, le canard »), il est au centre et en grand.
- Quand on le voit, son bec suit la voix : `parle: Canard.voix(S, t)`. Il réagit à tout : choc, rire, jalousie, prise de notes.

## Règles
1. Look comic uniquement : contours épais (`#17111b`), couleurs franches, gestes exagérés, mots de bruitage en français (« SPLASH ! », « MIAM ! »). C'est absurde et drôle, avec du mystère, jamais effrayant.
2. L'ACCROCHE : la toute première image (temps 0) montre déjà le moment le plus fou, en grand, net et complet : aucun fondu, aucun écran vide, aucune entrée lente. Dans les 2 premières secondes, il y a un mouvement fort et le mot-choc de la phrase est illustré.
3. RYTHME : chaque phrase a son image à elle, et quelque chose change vraiment toutes les 2 à 3 secondes au plus : nouveau cadrage, zoom rapide, entrée, gag, décor. Aucun plan ne reste plus de 3 secondes sans changement visible. Alterne gros plan, plan large, plongée.
4. Les personnes sont des marionnettes `Toon` avec une allure bien à elles, habillées à la main. Les animaux et objets sont de vraies marionnettes SVG à toi, dans le même trait, avec yeux et bouche mobiles.
5. L'image dépend seulement du temps : pas de `Math.random()`, de `Date`, de mémoire d'une image à l'autre. Aucune adresse internet, aucune image externe.
6. Action et visages entre x 60 et 960, y 320 et 1300. Sous-titres automatiques entre y 1340 et 1560 : n'écris rien là, et garde le fond calme derrière eux.
7. Le compteur d'argent est ajouté tout seul en haut (x 200 à 880, y 170 à 300) : n'y mets ni texte ni visage, et ne dessine pas d'autre compteur. Tes bruitages vont entre y 330 et 1300.
8. Personnages identiques d'une scène à l'autre. Dessins originaux : ni marque, ni logo, ni personnage connu.
9. Peu de texte à l'écran, en français, sans faute, avec les accents.
10. Fin de la partie 1 : l'image s'arrête juste avant la révélation. Ne montre jamais la réponse, ni dans la vidéo ni sur la couverture. Fin de la partie 2 : le canard regarde le spectateur et pose la question.

11. Après chaque changement de plan, le sujet est déjà là dès la première image du plan : pas de décor vide qui attend quelqu'un.
12. La couverture : le titre occupe le haut jusqu'à y 760, ne dessine rien au-dessus de y 780.

## Contrôler
- `apercu` : prépare le son et dessine `planche.png`, une image toutes les 1,5 seconde.
- `apercu 0 2.5 7.1` : dessine `image-0.png`, `image-2.5.png` et `image-7.1.png` en grand.
- `apercu couverture` : dessine `couverture.png`.
Regarde ces images avec Read. Corrige ce qui est coupé, caché, vide, qui flotte, ou trop petit pour un téléphone, puis recommence. Regarde toujours en grand l'image 0, l'image 1.5, la couverture, et au moins une image par scène. Avant de finir, `apercu` et `apercu couverture` doivent marcher sans erreur.
