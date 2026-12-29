# L'usine à vidéos

Tout se passe sur GitHub, dans l'onglet **Actions**. Rien ne tourne sur ton ordinateur.

| Bouton | À quoi il sert |
|---|---|
| **1. Nouvelle vidéo ou série** | Donner un titre et un sujet. La première vidéo part tout de suite. |
| **2. Fabriquer l'épisode suivant** | Fabriquer la suite. |
| **3. Entrer le vote** | Écrire le choix gagnant du public. Sans vote, l'usine prend l'option la plus drôle. |
| **4. Arrêter ou reprendre une série** | Mettre une série en pause ou la relancer. |

Aucun horaire automatique : une vidéo part seulement quand on clique. Les vidéos finies sont rangées dans **Releases**, en brouillon. Rien n'est publié sur TikTok.

Style : [cartoon-shorts](https://github.com/Matteoikarieth96/cartoon-shorts-skill) (licence MIT), toujours en look « comic ». Voix : ElevenLabs.

## Les deux clés (Settings > Secrets and variables > Actions)
- `CLAUDE_CODE_OAUTH_TOKEN` : Claude invente l'histoire et dessine. On l'obtient avec `claude setup-token`.
- `ELEVENLABS_API_KEY` : la voix.

## Les dossiers
- `usine/` : le programme. `series/` : les histoires, voix et dessins.
- `anciens-styles/` : les 15 autres styles et les horaires, retirés du menu.
- `studio/`, `episode1/`, `episode2/`, `textes/`, `serie.json` : la série « Le voleur » et sa 3D, terminée.
