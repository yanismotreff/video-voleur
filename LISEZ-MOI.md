# L'usine à vidéos

Tout se passe sur GitHub, dans l'onglet **Actions**. Rien ne tourne sur ton ordinateur.

| Bouton | À quoi il sert |
|---|---|
| **1. Nouvelle vidéo ou série** | Donner un titre, un sujet, un style, un rythme. La première vidéo part tout de suite. |
| **2. Fabriquer l'épisode suivant** | Fabriquer la suite sans attendre l'heure prévue. |
| **3. Entrer le vote** | Écrire le choix gagnant du public. Sans vote, l'usine prend l'option la plus drôle. |
| **4. Arrêter ou reprendre une série** | Mettre une série en pause ou la relancer. |
| **5. Voir les styles** | Obtenir une image qui montre tous les styles. |

« Horaires (automatique) » lance les séries à 7 h 17, 14 h 17, 19 h 17 et 1 h 17, selon le rythme choisi.

Les vidéos finies sont rangées dans **Releases**, en brouillon. Rien n'est publié sur TikTok.

## Les clés (Settings > Secrets and variables > Actions)
- `CLAUDE_CODE_OAUTH_TOKEN` : obligatoire, Claude invente l'histoire et dessine les scènes. On l'obtient avec `claude setup-token`.
- `ELEVENLABS_API_KEY` : pour la voix ElevenLabs. Pas besoin avec la voix gratuite.

## Pour les curieux
- `usine/` : le programme. `series/` : les histoires, voix et scènes. `mes-skills/` : tes styles en plus (un dossier avec un `SKILL.md`).
- Styles : https://github.com/artemnovitckii/claude-animation-skills (licence MIT).
- `studio/`, `episode1/`, `episode2/`, `textes/`, `serie.json` : l'ancienne série « Le voleur », terminée.
