# Le fichier d'histoire

Exemple complet : `exemples/vingt-euros.json`.

| Champ | Rôle | Par défaut |
|---|---|---|
| `title` | titre | nom du fichier |
| `style` | `dusk` coucher de soleil, `night` nuit, `morning` matin, `storm` orage | `dusk` |
| `accent` | couleur des effets | `#ffb52e` |
| `bpm` | tempo | `85` |
| `persos` | les personnages | obligatoire |
| `shots` | les plans, dans l'ordre | obligatoire |

## Un perso
```json
"leo": { "haut": "#e2a12b", "pantalon": "#3d5a80", "chaussures": "#e9e4da", "peau": "#e8b48c", "coiffure": "curly", "cheveux": "#5a2f1a", "echarpe": "#b8432f" }
```
- `coiffure` : `short` court, `swoop` mèche, `bob` carré, `long`, `pony` queue de cheval, `buns` deux chignons, `curly` bouclé, `spiky` piquants, `chauve`
- En option, avec une couleur : `echarpe`, `cravate`, `tablier`, `ruban` (écharpe de maire en biais), `sac`, `lunettes`
- `chapeau` : `["beanie", "#couleur", "#pompon"]`, `["cap", "#couleur"]` ou `["band", "#couleur"]`
- `badge` : `["bolt" | "star" | "heart", "#couleur"]`
- `taches: true` taches de rousseur, `joues: true` joues roses

## Un plan
| Champ | Rôle |
|---|---|
| `beats` | durée ; 1 beat = 0,71 s |
| `cam` | `wide` toute la rue, `group` tout le monde, `close` buste, `face` visage, `low` d'en bas, `down` d'en haut, `over` très haut avec la lune (gens à `yaw: 180`, z 5 à 7) |
| `on` | qui la caméra suit (sinon le premier de `cast`) |
| `say` | la phrase que l’utilisateur lira ; c'est aussi le sous-titre |
| `caption` | sous-titre différent ; `""` pour aucun ; `\n` passe à la ligne |
| `hit` | coup de basse, de 0.5 à 1.25 |
| `drop` | la grosse musique part ici, une seule fois |
| `gap` | secondes de silence à la fin du plan |
| `black` | secondes de noir à la fin du plan |
| `fx` | `glow` lumière dans la main, `aura`, `shock`, `debris`, `dark`, `moon`, `whip` |
| `sfx` | `whoosh`, `riser`, `steps`, `rumble`, `sparkle` |

## Une personne dans `cast`
`who`, `x` (négatif = gauche), `z` (4 est normal, plus grand = plus près), `yaw` (0 = face caméra, positif = tourne à droite), `pose`, `face`, `to: [x, z]` marche jusque-là, `then` / `thenFace` change au moment `at` (0 à 1), `scale`, `head: [haut-bas, gauche-droite, penchée]`, `id` si la même personne apparaît deux fois.

- Poses : stand run hop leap crouch land cheer yell panic point flail shrug punch guard lie sitdown sip lookup pockets blown
- Visages : calm smile happy grin focus go yell yell2 shock scared wince worry sad sideeye awkward blink dizzy angry
- Laisser au moins 3,5 entre deux personnes en `x`. Un perso qui parle à un autre : `yaw` 15 à 50, pas plus, sinon on perd son visage.
- Il n'y a pas d'objets (balai, billet...). Raconter l'objet dans la phrase, pas à l'image.
