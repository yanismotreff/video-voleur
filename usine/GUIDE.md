# Animer un épisode

Tu animes toutes les scènes d'une vidéo verticale 1080 x 1920 dans UN style. Dans ce dossier :
- `histoire.json` : le texte dit et, pour chaque phrase, l'image voulue (`scenes[k].plans[i]`), et `personnages`.
- `temps.json` : pour la scène k, `fin` (durée en secondes) et `phrases[i]` = `{t0, t1, mots: [[début, fin, mot]]}`. Chaque scène commence à 0.
- `skill/` : le style. Lis `skill/SKILL.md`, puis son modèle. Ses étapes d'installation, de voix, de sous-titres et de rendu ne te concernent pas : tout cela est déjà fait ailleurs.
- `scenes/` : là où tu écris. Rien d'autre n'est gardé.

## Quoi écrire, selon le mode (indiqué dans la consigne)
- **kit** : `scenes/K.js` = le contenu de la partie SCENE de `skill/template.html` (tout ce qui suit la bannière SCENE jusqu'à `</script>`, sans la balise). Le STYLE KIT est ajouté tout seul avant ton code : utilise ses fonctions, ne le recopie pas. Finis par `window.addEventListener('hf-seek', (e) => renderAt(e.detail.time)); renderAt(window.__hfThreeTime || 0);`
- **page** : `scenes/K.html` = une page complète bâtie comme `skill/template.html` (même `#root` avec `data-duration="__DURATION__"`, mêmes chemins `fonts/`, `vendor/gsap.min.js`, `vendor/three/…`). Avec GSAP : une timeline en pause dans `window.__timelines.main`. Avec three.js : l'écoute de `hf-seek`. Écris le texte en dur, pas de `__SPEC__`. Si le skill n'a pas de `template.html`, fais la même structure en suivant l'esprit de son SKILL.md.
- **zach** : `scenes/K.js` remplace `skill/engine/src/shots.js`. Exporte `SHOTS`, `DURATION` (= `fin`), `CAPTIONS = []`, `FADES`. Le code commun s'importe avec `./commun.js`.
- **baton** : `scenes/K.js` remplace `skill/engine/template/web/shots.js`. Le premier plan commence à 0, le dernier finit à `fin`.

`scenes/commun.js` (facultatif, conseillé) : les personnages et décors qui reviennent. En **kit** et **baton** il est collé avant chaque scène (pas d'`import`/`export`) ; en **zach** c'est un module ; en **page** la page peut charger `commun.js`. S'il existe déjà, il vient des épisodes précédents : garde les personnages identiques, ajoute seulement ce qui manque.

## Règles
1. L'image dépend seulement de l'instant `t` : pas de `Math.random()`, de `Date`, de `setTimeout`, de mémoire d'une image à l'autre. Rien ne vient d'internet.
2. Chaque phrase a son image, calée sur ses mots. Nouveau cadrage ou nouvelle action toutes les 2 à 4 secondes. Jamais d'image figée : corps, visages ou caméra bougent toujours.
3. N'écris ni sous-titres ni « 1 / 2 » du vote : ils sont ajoutés ensuite. Laisse libre la bande y 1290 à 1510. Dans la dernière scène, s'il y a un vote, laisse aussi libre le haut (y 200 à 620) pendant les deux dernières phrases.
4. Visages et objets importants entre x 100 et 980, y 220 et 1280.
5. Personnages reconnaissables et identiques d'une scène à l'autre. Pas de logo, de marque, de personnage connu.
6. Rends l'action compréhensible sans le son.

## Contrôler
`apercu K` dessine 10 images de la scène K avec les sous-titres et écrit `apercuK.jpg` : regarde-la avec Read. Corrige les erreurs, les personnages coupés ou cachés, les objets qui flottent, les images trop sombres ou vides, puis recommence. Toutes les scènes doivent passer `apercu` sans erreur avant de finir.
