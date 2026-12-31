# L'usine à vidéos

Chaque histoire raconte quelqu'un parti de zéro qui devient riche, avec le canard du compte « Le canard a tout vu ». Elle est complète, en une seule partie d'environ 30 secondes, avec un compteur d'argent et une couverture. La vidéo n'a aucune voix : elle arrive avec le texte pour ElevenLabs et la seconde où commence chaque phrase. Tout se fabrique sur GitHub, avec `cartoon-shorts` et le look « comic ».

## Les boutons (onglet Actions, puis « Run workflow »)

1. **Raconter une nouvelle histoire** : l'usine invente une histoire et la range dans l'onglet Issues. Si tu lui donnes une idée, l'histoire est acceptée d'avance.
2. **Accepter ou refuser l'histoire** : « oui » prévoit la fabrication aux prochains horaires (tu peux choisir un autre titre ou une autre première phrase), « non » fait écrire une autre histoire.
3. **Fabriquer la suite** : fabrique tout de suite la prochaine vidéo. À relancer aussi après une panne.

Les vidéos finies sont dans l'onglet Releases, en brouillon. Rien n'est publié sur TikTok.

## La clé

Un secret est nécessaire (Settings, Secrets and variables, Actions) : `CLAUDE_CODE_OAUTH_TOKEN`, obtenu avec `claude setup-token`.

## La musique

Elle est dans la release brouillon « musique » et passe en boucle, très bas, dans chaque vidéo. Pour en changer, remplace le fichier. Ne publie jamais ce brouillon.

## Les horaires (heure de Paris)

- 17 h 47 : nouvelle histoire, à lire vers 18 h dans l'onglet Issues. Réponds avec le bouton 2.
- 22 h 07 : sans réponse, l'histoire est acceptée avec les choix de l'usine.
- 6 h 53 : la vidéo, prête à 10 h.

Chaque lancement a un secours une heure plus tard. Pour tout arrêter : Actions, « Horaires (automatique) », menu « … », Disable workflow.

## Le suivi

`stats.csv` se remplit à la main, une ligne par vidéo. Après 10 vidéos, on l'analyse et on change une seule chose à la fois.

## Les dossiers

- `histoires/` : les histoires, et `liste.json`, la liste de celles déjà faites ou refusées, pour ne jamais se répéter.
- `usine/` : les programmes. `usine/canard/` : le canard (dessin fixe), les consignes et le modèle de couverture.
- `essais/` : l'histoire test, qui sert de modèle de ton.
- `anciens-styles/` : les anciens styles et la série du chat livreur.
- `studio/`, `episode1/`, `episode2/`, `textes/` : la série du voleur.
