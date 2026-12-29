# Où on en est

- **Épisode 1 :** terminé, `episode1/episode1.mp4` (53 secondes).
- **Épisodes 2 à 30 :** textes complets dans `textes/`, une fiche par épisode (texte de chaque scène, image, légende, commentaire, place du canard). Ce sont des propositions : change ce que tu veux.
- **Épisode 2 :** les six scènes sont programmées dans `episode2/`. Il manque seulement les voix.

# Pour finir l'épisode 2

1. Regarde le vote de l'épisode 1 (1 = je mange la baguette, 2 = je vais à la police).
2. Ouvre `textes/episode02.md`. Enregistre les six textes avec la voix Rudy sur le site ElevenLabs. Pour la scène 1, prends seulement la version qui a gagné.
3. Range les sons dans `voix/episode2/`, avec les noms `1.mp3` à `6.mp3`.
4. Dis à Claude Code : « Les voix de l'épisode 2 sont prêtes, le vote 1 a gagné. »

Les images et les sous-titres se calent tout seuls sur ta voix.

# Les commandes (pour Claude Code)

    node studio/calage.mjs episode2 1      cale les textes sur les sons ; 1 ou 2 = le vote gagnant
    node studio/rendu.mjs episode2 1       fabrique la scène 1 ; relancer la même commande reprend après une coupure
    node studio/assemble.mjs episode2      colle les six scènes
    python3 studio/textes.py               recrée les fiches à partir de textes/.partie1.txt, .partie2.txt et .partie3.txt

Attention : `studio/textes.py` réécrit les fiches. Pour changer un texte pour de bon, change-le dans les fichiers `.partie`, puis relance `studio/textes.py`, puis `studio/calage.mjs`.
Les scènes s'accrochent à des mots du texte (`q('...')`) : si ces mots changent, la scène affiche une erreur qui dit lequel manque.
