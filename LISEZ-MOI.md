# L'usine à vidéos

Chaque histoire raconte un homme parti de zéro qui devient riche. Elle est complète, coupée en 2 parties d'environ 2 minutes, avec un compteur d'argent en haut de l'image. Tout se fabrique sur GitHub, avec `cartoon-shorts`, le look « comic » et une copie de ta voix (Pocket TTS, gratuit).

## Les boutons (onglet Actions, puis « Run workflow »)

1. **Raconter une nouvelle histoire** : l'usine invente une histoire et la range dans l'onglet Issues. Si tu lui donnes une idée, l'histoire est acceptée d'avance.
2. **Accepter ou refuser l'histoire** : « oui » prévoit la fabrication aux prochains horaires, « non » fait écrire une autre histoire.
3. **Fabriquer la suite** : fabrique tout de suite la prochaine partie. À relancer aussi après une panne.

Les vidéos finies sont dans l'onglet Releases, en brouillon. Rien n'est publié sur TikTok.

## La clé

Deux secrets sont nécessaires (Settings, Secrets and variables, Actions) : `CLAUDE_CODE_OAUTH_TOKEN`, obtenu avec `claude setup-token`, et `HF_TOKEN` pour Pocket TTS.

## Ta voix

Ton enregistrement est dans la release brouillon « Ma-voix2 », et chaque vidéo la nettoie comme en studio (l'ancien est dans « Ma-voix »). Ne les publie jamais. Si tu changes celui de « Ma-voix2 », il doit être vérifié avant que les vidéos puissent l'utiliser. Ta voix et les vidéos vont seulement dans des brouillons, jamais dans le dépôt.

## Les horaires (heure de Paris)

- 17 h 47 : nouvelle histoire, à lire vers 18 h dans l'onglet Issues. Réponds avec le bouton 2.
- 6 h 53 : partie 1, prête à 10 h.
- 10 h 53 : partie 2, prête à 14 h.

Chaque lancement a un secours une heure plus tard. Sans ton oui, rien n'est fabriqué et tu reçois un message. Pour tout arrêter : Actions, « Horaires (automatique) », menu « … », Disable workflow.

## Les dossiers

- `histoires/` : les histoires, et `liste.json`, la liste de celles déjà faites ou refusées, pour ne jamais se répéter.
- `usine/` : les programmes.
- `anciens-styles/` : les anciens styles et la série du chat livreur.
- `studio/`, `episode1/`, `episode2/`, `textes/` : la série du voleur.
