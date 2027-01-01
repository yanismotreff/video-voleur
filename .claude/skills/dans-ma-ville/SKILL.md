---
name: dans-ma-ville
description: Fabrique des vidéos verticales « Dans cette ville… » en 3D avec des bonshommes en blocs style Roblox, en français, sans voix, environ 30 secondes. À utiliser pour toute vidéo style Roblox ou « dans ma ville ».
---

# Dans ma ville

Une idée, une vidéo verticale finie : 1080 x 1920, 30 images par seconde, avec musique, bruitages et sous-titres, **sans voix**. L'utilisateur ajoute sa propre voix après.

`SKILL` désigne le dossier de ce skill.

## Étapes
1. **Idée.** Si l'utilisateur n'en donne pas, en proposer trois en une ligne chacune. Une seule question au maximum.
2. **Texte.** Écrire 10 à 14 phrases, une par plan, et les montrer.
3. **Fichier.** Écrire `histoires/<nom>.json`, jamais dans le dossier du skill. Tous les champs sont dans `references/histoire.md`, un exemple complet dans `exemples/vingt-euros.json`.
4. **Vérifier.** `python3 SKILL/scripts/video.py histoires/<nom>.json --verif` (Python seul, marche partout). Corriger tout ce qui est signalé.
5. **Fabriquer.** Voir plus bas.
6. **Contrôler.** Regarder la planche d'images : visages visibles, personne coupé, sous-titre qui ne cache pas un visage. Dire ce qui n'a pas été vérifié : le son ne peut pas être écouté.
7. **Livrer** le `.mp4` et le `.texte.txt` (les phrases à lire, avec leur moment).

## L'histoire
- Très simple, en une seule partie, environ 30 secondes (42 à 46 beats au total).
- Phrases de 2 à 7 mots. Aucun détail inutile. Ton sérieux, c'est ce qui fait rire.
- La forme : une règle bizarre, celui qui n'y colle pas, il fait une chose simple, ça grossit, silence, gros coup, tout le monde a besoin de lui, dernière phrase qui surprend.
- Drôle et absurde, jamais horrifique. Pas de marque ni de vraie personne.
- Créer ses propres persos. Ne pas copier ceux, les phrases ou le son d'un autre créateur.

## Ce qui rend la vidéo bonne
- Alterner les caméras : jamais deux fois la même à la suite.
- Un seul `drop`. Le plan d'avant a `"gap": 0.5` et `"sfx": ["riser"]` ; le plan du `drop` n'a pas de phrase et a `"hit": 1.25`.
- Trois ou quatre `hit` en tout, pas plus.
- Le visage change avec l'histoire.

## Fabriquer sur GitHub Actions (par défaut)
L'ordinateur de l'utilisateur est un Chromebook : ne pas y lancer le calcul.
1. Mettre ce skill dans le dépôt, dans `.claude/skills/dans-ma-ville/` (le dossier entier).
2. Copier `SKILL/github/video.yml` dans `.github/workflows/video.yml`. Si le dépôt a déjà d'autres automatismes, ne pas y toucher.
3. Envoyer `histoires/<nom>.json` sur GitHub : la vidéo se fabrique toute seule. Elle est à télécharger dans l'onglet Actions, fichier « videos ».
4. Au premier essai, suivre le calcul jusqu'au bout et corriger si besoin : ce fichier GitHub n'a pas encore été testé en vrai.

## Fabriquer ailleurs
Il faut Node 20+, Python 3.9+ et ffmpeg. Une fois : `bash SKILL/scripts/installer.sh`. Ensuite :
- `video.py <histoire> --photos` : une image par plan, moins d'une minute.
- `video.py <histoire>` : la vidéo. La variable `ONGLETS` règle le nombre d'images calculées en même temps.

## Origine
Adapté de roblox-ai-video-skill d'Ali Solanki (MIT) ; voir `licences/CREDITS.md`.
