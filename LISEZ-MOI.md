# L'usine à vidéos

Chaque histoire raconte un homme parti de zéro qui devient riche. Elle est complète, coupée en 2 parties d'environ 2 minutes (parfois 3), avec un compteur d'argent en haut de l'image. Tout se fabrique sur GitHub, avec `cartoon-shorts`, le look « comic » et une copie de ta voix (Pocket TTS, gratuit).

## Les boutons (onglet Actions, puis « Run workflow »)

1. **Raconter une nouvelle histoire** : l'usine invente une histoire et la range dans l'onglet Issues. Si tu lui donnes une idée, l'histoire est acceptée d'avance.
2. **Accepter ou refuser l'histoire** : « oui » lance la fabrication, « non » fait écrire une autre histoire.
3. **Fabriquer la suite** : fabrique la prochaine partie, puis les suivantes. À relancer aussi après une panne.

Les vidéos finies sont dans l'onglet Releases, en brouillon. Rien n'est publié sur TikTok.

## La clé

Deux secrets sont nécessaires (Settings, Secrets and variables, Actions) : `CLAUDE_CODE_OAUTH_TOKEN`, obtenu avec `claude setup-token`, et `HF_TOKEN` pour Pocket TTS.

## Ta voix

Ton enregistrement est dans la release brouillon « Ma-voix ». Ne la publie jamais. Ta voix et les vidéos vont seulement dans des brouillons, jamais dans le dépôt.

## Les horaires

Ils sont éteints. Ils attendent dans `usine/en-attente/horaires.yml` : histoire à 18 h, fabrication à 22 h sans réponse.

## Les dossiers

- `histoires/` : les histoires, et `liste.json`, la liste de celles déjà faites ou refusées, pour ne jamais se répéter.
- `usine/` : les programmes.
- `anciens-styles/` : les anciens styles et la série du chat livreur.
- `studio/`, `episode1/`, `episode2/`, `textes/` : la série du voleur.
