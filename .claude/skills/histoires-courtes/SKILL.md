---
name: histoires-courtes
description: Fait tout de A à Z, du thème à la vidéo finie. Invente une histoire drôle en français, puis la transforme en dessin animé 3D vertical de 1 min 30 à 2 min 30, puis y ajoute la voix ElevenLabs envoyée par l'utilisateur, avec titre, description, hashtags et couverture. À utiliser pour toute nouvelle histoire ou vidéo.
---

# Histoires courtes

Ce skill fait **tout** : tirer un thème, inventer l'histoire, choisir les personnages et les lieux, fabriquer la vidéo, puis livrer le titre, la description, les hashtags et la couverture. Chaque vidéo est une **nouvelle histoire**, avec ses propres lieux et ses propres personnages.

**Le personnage principal :** si c'est un homme, c'est toujours Yanis, dessiné comme dans `moteur/yanis.js`. Si c'est une femme, invente son prénom et son allure. Yanis est le héros, pas le sujet : l'histoire compte d'abord.

L'utilisateur parle français et n'est pas technicien : réponses courtes, et toujours une image ou un extrait à regarder plutôt qu'une explication.

## Ce qui existe et ce qui manque

| Élément | État |
|---|---|
| `moteur/yanis.js` : Yanis en 3D (yeux, paupières, cernes, bouches, cheveux, bonnet, pull, jean, baskets) | fait, **validé par l'utilisateur : ne change pas son dessin** |
| `moteur/decor.js` : la chambre (un exemple, pas le lieu de toutes les histoires) | fait ; le vêtement rose du tiroir est à refaire |
| `moteur/index.html`, `tir.mjs`, `plans.json` : rendu d'images fixes | fait |
| Carnet des résultats : `scripts/carnet.py` | fait et testé |
| Son de fond en boucle : `scripts/boucle-son.sh` | fait et testé avec la musique de l'utilisateur |
| Voix + musique : `scripts/ajouter-voix.sh` | fait et testé |
| Recalage des plans et des sous-titres sur la voix | **à construire** |
| Mouvement, montage, sous-titres | **à construire** |
| Héroïnes, autres personnages et autres lieux, selon chaque histoire | **à construire** |
| Chemises de Yanis, autres pulls | **à construire** (couleur du pull : option `top`) |
| Rendu en parallèle sur GitHub Actions | **à construire, jamais testé** |

Images de référence : `references/yanis-visage.jpg`, `yanis-pied.jpg`, `yanis-panique.jpg`. Ne redessine pas Yanis : pars de ce code et compare toujours ton rendu à ces images.

Essai : `cd moteur && node tir.mjs visage` (il faut Node, Playwright et son Chromium ; `NODE_PATH` doit mener à Playwright). `tir.mjs` lit `plans.json` et écrit un PNG par plan.

Options d'un plan : `cam`, `at`, `fov`, `roll`, `ry` (rotation de Yanis), `flou` (flou du fond), `solNet` (hauteur à partir de laquelle le sol reste net). Options de Yanis, dans `y` : `lid` et `lidR` (paupières, 0 ouvert à 1 fermé), `look` [x, y], `cross`, `brow`, `browR`, `tilt`, `mouth` (`moue`, `ouverte`, `cri`), `armL` et `armR` ([coude, main]), `iris`, `top`, `head`.

## L'histoire

1. Tire le thème avec `python3 .claude/skills/histoires-courtes/scripts/carnet.py theme`, lancé depuis la racine du dépôt. Il évite les 2 derniers et donne plus de chances à ceux qui marchent. Le détail des thèmes est dans `references/themes.json`.
2. Trouve 3 idées ; l'utilisateur choisit (voir « Les sous-agents »). L'histoire part d'un détail que tout le monde connaît.
3. **Accroche, les 2 premières secondes.** La vidéo s'ouvre en plein sur le moment le plus fou de l'histoire : gros plan, le héros en panique, une phrase courte qui pose une question dans la tête (« Là, t'es enfermé dans le frigo de ton patron. »). Pas de bonjour, pas de titre, pas d'image calme. Ensuite, retour au début : « Une heure plus tôt… ». Varie cette formule d'une vidéo à l'autre. L'accroche ne dévoile jamais la chute, et l'histoire doit vraiment repasser par ce moment. Écris-en 3, garde la plus forte. Réutilise le plan de la scène au lieu d'en calculer un nouveau.
4. Écris-la en « tu », ton très sérieux, phrases courtes : « Tu es tellement fatigué que… ». Le héros ou l'héroïne est à l'ouest, et toujours convaincu d'avoir raison. Varie la première phrase et la situation d'une histoire à l'autre.
5. Entre deux scènes, il y a un « donc » ou un « mais », jamais un « et puis ». Ça empire à chaque fois.
6. Le retournement arrive dans le dernier tiers. La chute est une vraie chute : elle reprend le début avec un autre sens.
7. **Termine par une question qui donne envie de commenter**, juste après la chute. Elle porte sur l'histoire, on y répond en quelques mots, et deux avis s'opposent : « Et toi, t'aurais ouvert la porte ? », « Il a raison ou il abuse ? ». Une seule question, nouvelle à chaque fois, dite par la voix et écrite dans les sous-titres. Jamais « abonne-toi » ni « dis-moi en commentaire ». La description reprend la même question. S'il y a une partie 2, la question porte sur ce qui va arriver.
8. **Fais boucler la vidéo.** La dernière image reprend le même cadrage et la même pose que la toute première, pour que TikTok la relance sans qu'on voie la coupure. La dernière phrase doit s'enchaîner avec la première. La question de fin vient donc juste avant, ou se glisse dans cette boucle. Pas d'écran de fin, pas de fondu au noir. Vérifie en collant la fin et le début bout à bout. Exception : une partie 1 s'arrête net sur le suspense.
9. Relis à voix haute, coupe tout ce qui ne fait ni rire ni avancer.

Durée : de 1 min 30 à 2 min 30, soit environ 1 200 à 2 000 caractères. Vérifie-la avant de fabriquer la vidéo. Deuxième partie au maximum une histoire sur cinq, seulement si la fin donne vraiment envie ; écrire alors « Partie 1 » et « Partie 2 ».

**Phrase culte de Yanis : « T'inquiète, je gère. »** Il la dit une fois par vidéo, au pire moment, juste avant que tout empire. Toujours les mêmes mots, avec la même tête : paupière tombante, regard vide. De temps en temps, elle revient à la fin avec un autre sens. Une héroïne ne la dit pas, sauf pour se moquer de lui. Si l'utilisateur change la phrase, remplace-la ici.

Insultes et gros mots : **autorisés** dans le dialogue, comme dans une vraie engueulade entre potes, quand ils rendent la scène plus drôle. Pas à chaque phrase, jamais dans la première, et jamais dans le titre, la description ou la couverture. Pas d'insulte raciste, sexiste, homophobe ou sur un handicap.

Jamais : drogue (ni montrée ni suggérée), marques ou logos, suicide, violence réaliste, moquerie sur le poids. Jamais le personnage d'un autre créateur.

## Les personnages

- Héros masculin, toujours **Yanis** : cheveux longs ondulés, bonnet de running fin, un peu gros mais pas obèse, jean baggy de skateur, baskets blanches sans logo, toujours un pull ou une chemise.
- Héroïne : prénom et allure au choix, aussi soignée que Yanis. Même famille de visages (gros yeux de verre, tête en cube arrondi), une couleur dominante et un accessoire trop grand par personnage.

## L'image

- **Cartoon, mais soigné.** L'utilisateur a refusé un décor trop simple (« bâclé ») et un décor trop réaliste. Donc : formes rondes et couleurs vives, avec de vraies matières (veines du bois, tissu, usure), des objets qui racontent quelque chose et un fond un peu flou.
- Chaque décor a au moins 8 objets reconnaissables et un texte drôle lisible (ici « DEMAIN J'ARRÊTE DE REPORTER »).
- Ajoute dans le décor 2 petits détails drôles liés à l'histoire, comme un indice sur la chute.
- Un plan toutes les 2 à 3 secondes : gros plan, plan en pied, plan penché. Une demi-seconde de regard vide avant chaque réaction.
- Vie des personnages : les yeux bougent avant la tête, clignements, respiration, cheveux et pull qui suivent avec un peu de retard.
- **Sous-titres du skill `roblox`**, demandés par l'utilisateur : 1 ou 2 mots en minuscules, tout en blanc, contour foncé et rond, qui claquent en arrivant. Très gros (`gros`) pour un cri ou la chute, 8 lettres au plus. Commande : `moteur/soustitres.mjs mots.json video.mp4 sortie.mp4`.
- Ne génère jamais la voix : l'utilisateur la fait avec ElevenLabs (voir « La voix »). Cale d'abord les plans sur un temps de lecture normal, environ 14 caractères par seconde. 
- **Son de fond** : toujours `son/fond-boucle.wav`, la musique choisie par l'utilisateur, **dans toutes les vidéos sans exception**. Elle est déjà coupée sur la mesure (10,24 s) : ne la recoupe pas. Elle joue pendant **toute** la vidéo : dès qu'elle se termine, elle recommence, jusqu'à la dernière image. Ne mets aucune autre musique. Commande : `scripts/boucle-son.sh video.mp4 son/fond-boucle.wav finale.mp4`. La commande garde le son très bas (-30 LUFS) : c'est un simple fond, loin derrière sa voix, et l'adoucit juste sur la toute fin, pour que la vidéo boucle bien. La musique n'est pas de l'utilisateur (« Warm Glow Behind Tall Buildings », Lucian Soren Etude) : ne la présente jamais comme libre de droits. Livre aussi chaque vidéo finie sans la musique, au cas où TikTok couperait le son.

## La voix (ElevenLabs)

1. **Envoie le dialogue**, prêt à coller dans ElevenLabs : uniquement les mots à dire, sans numéros de scène, sans temps ni indications. Nombres et sigles écrits en lettres. Ponctuation soignée, c'est elle qui donne les pauses.
2. **Fabrique la vidéo** et montre-la avec la musique, sans voix et sans sous-titres. Garde chaque plan dans un fichier à part.
3. **Attends l'audio de l'utilisateur.** Ne publie pas et n'annonce pas la vidéo comme finie avant.
4. **Recale sur sa voix.** Repère le moment de chaque phrase (par exemple avec faster-whisper, gratuit), ajuste la durée de chaque plan, puis pose les sous-titres sur les mots vraiment prononcés. Ne recalcule un plan que s'il est trop court.
5. **Ajoute la voix** : `scripts/ajouter-voix.sh video.mp4 voix.mp3 son/fond-boucle.wav finale.mp4`. La voix passe devant (-16 LUFS), la musique reste loin derrière (-30 LUFS). Si l'écart de durée dépasse 12 %, la commande s'arrête : reprends l'étape 4.
6. **Montre la vidéo finie.** Il reste à écouter que le début et la fin de la voix ne sont pas coupés.

L'audio peut arriver plusieurs heures après : conserve le projet et reconnais l'histoire à son titre. Ne demande jamais sa clé ElevenLabs.

## Le calcul

Mesuré sur 2 cœurs sans carte graphique : 50 à 70 s pour une première image en 1080x1920, environ 45 s pour la suivante (mesure faite avant que le fond soit calculé à part). C'est trop lent tel quel. À faire avant d'animer :

1. Construire Yanis et le décor une seule fois, puis bouger les pièces, au lieu de tout recréer à chaque image comme le fait `shot()`.
2. Garder le fond flouté en mémoire tant que la caméra ne bouge pas.
3. Alléger quand Yanis est loin : moins de brins de cheveux et de poils de pull.
4. Animer à 24 images par seconde (l'utilisateur a trouvé 12 pas assez fluide).
5. Découper en morceaux sur plusieurs machines gratuites de GitHub Actions, puis assembler avec ffmpeg.

Mesure le temps réel sur GitHub et annonce-le avant de lancer une vidéo entière. Jamais de machine payante.

## Première mise en place (une seule fois)

1. Refaire les 3 images de référence sur GitHub, vérifier qu'elles sont identiques.
2. Extrait animé de 5 secondes de Yanis. **Montrer, attendre le oui.**
3. Proposer 3 histoires. **Attendre le choix.**
4. Extrait de 15 secondes de l'histoire choisie, avec sous-titres. **Montrer, attendre le oui.**
5. Vidéo entière, puis tout ce qui est listé dans `references/livraison.json`.

## Les sous-agents, à chaque nouvelle histoire

Demandé par l'utilisateur : à chaque nouvelle histoire, tous les sous-agents travaillent, sans qu'il ait à le redemander. Cette partie s'adresse seulement à la session principale : un sous-agent qui lit ce skill fait uniquement sa propre tâche.

1. **Idées** : donne à `auteur-histoires` le thème tiré (ou celui de l'utilisateur) et demande-lui 3 idées résumées, sans texte entier.
2. **Avis sur les idées** : `critique-histoires` et `scrolleur`, en même temps. Retire d'abord la préférence de l'auteur. Montre à l'utilisateur les 3 idées avec un classement court. **Attends son choix.**
3. **Texte entier** de l'idée choisie : `auteur-histoires` l'écrit, la session principale le range dans `histoires/<nom>/texte.txt`.
4. **Contrôle du texte** : `critique-histoires`, `scrolleur` et `testeur-skill`, en même temps. Les deux premiers reçoivent seulement le texte, sans la chute expliquée ni ta préférence. Le troisième reçoit aussi le chemin de ce skill.
5. **Corrections** : garde celles qui rendent l'histoire plus drôle ou plus claire, sans casser les règles de ce fichier. Si le début, le milieu ou la fin a beaucoup changé, repasse une seule fois `scrolleur`. Revérifie toujours la longueur, les dates et les règles sur le texte corrigé.
6. Montre le texte final et ce qui a changé, en quelques lignes. Leurs avis sont simulés : ne les présente jamais comme de vraies vues.

Si un sous-agent n'est pas disponible, dis-le et fais son contrôle toi-même.

## Ensuite, pour chaque vidéo

Thème, 3 idées, histoire (voir « Les sous-agents »), personnages et lieux, liste des plans, dialogue envoyé, images de contrôle, vidéo sans voix, **attente de son audio**, recalage, sous-titres, vidéo finie, puis tous les éléments de `references/livraison.json`. Ne refais jamais une histoire déjà notée dans le carnet.

## Le carnet des résultats

Il est gardé dans le dépôt, dans `histoires/carnet.json`. Enregistre-le dans le dépôt après chaque changement, sinon il est perdu.

- Vidéo finie : `carnet.py ajoute "Titre" "Thème" "Question de fin"`.
- L'utilisateur donne des vues en parlant normalement (« le frigo a fait 3 000 ») : retrouve la vidéo et lance `carnet.py vues "Titre" 3000`, avec le nombre de commentaires s'il le donne. Si tu hésites entre deux vidéos, demande.
- Pour comparer à égalité, demande-lui les vues environ 2 jours après la publication, une seule fois, en lui envoyant la vidéo suivante. S'il ne répond pas, continue sans.
- `carnet.py bilan` montre ce qui marche. Avant 6 vidéos avec leurs vues, tous les thèmes restent à égalité : ne tire pas de conclusion. Ensuite, regarde aussi les débuts et les questions des meilleures vidéos et inspire-t'en, sans les recopier. N'invente jamais un chiffre.

Regarde toi-même les images avant de les montrer : yeux, mains, cheveux qui traversent le corps, textes coupés.
