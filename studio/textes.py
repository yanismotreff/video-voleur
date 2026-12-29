# Transforme les textes bruts en fiches : textes/episode02.md ... textes/episode30.md, et textes/episodes.json pour les outils.
import json, re, sys
from pathlib import Path
D = Path(__file__).resolve().parents[1] / 'textes'
eps = []
for part in sorted(D.glob('.partie*.txt')):
    for bloc in re.split(r'^# ', part.read_text(encoding='utf-8'), flags=re.M)[1:]:
        L = [l for l in bloc.strip().split('\n') if l.strip()]
        n, titre = [x.strip() for x in L[0].split('|')]
        e = {'n': int(n), 'titre': titre, 'scenes': []}
        i = 1
        while i < len(L):
            m = re.match(r'S(\d)(?: \(si (\d) a gagné\))? \| (.*)', L[i])
            if m:
                e['scenes'].append({'scene': int(m[1]), 'vote': int(m[2]) if m[2] else None, 'image': m[3], 'texte': L[i + 1]}); i += 2
            else:
                k, v = L[i].split(':', 1); e[k.strip()] = v.strip(); i += 1
        eps.append(e)
eps.sort(key=lambda e: e['n'])
MPS = 159 / 54.4 # mots par seconde mesurés sur les voix de l'épisode 1
err = 0
for e in eps:
    s = {x['scene'] for x in e['scenes']}
    if s != set(range(1, 7)) or not all(k in e for k in ('canard', 'legende', 'epingle')): print('INCOMPLET', e['n']); err = 1
    votes = [x['vote'] for x in e['scenes'] if x['vote']]
    if votes not in ([], [1, 2]): print('VOTE', e['n'], votes); err = 1
    mots = sum(len(x['texte'].split()) for x in e['scenes'] if x['vote'] != 2); e['duree'] = round(mots / MPS)
    o = [f"# Épisode {e['n']} : « {e['titre']} »", '', f"Durée estimée : {e['duree']} secondes. Voix : Rudy.", '',
         f"**Où ranger les sons :** `voix/episode{e['n']}/1.mp3` à `voix/episode{e['n']}/6.mp3`", '']
    if votes: o += ['**Le vote :** la scène 1 existe en deux versions. Enregistre seulement celle qui a gagné.', '']
    if any('[' in x['texte'] for x in e['scenes']): o += ['**Attention :** remplace le mot entre [crochets] avant de coller le texte.', '']
    for x in e['scenes']:
        v = f" (si {x['vote']} a gagné)" if x['vote'] else ''
        o += [f"## Scène {x['scene']}{v}", '', f"Image : {x['image']}", '', x['texte'], '']
    o += ['## Pour la publication', '', f"**Légende :** {e['legende']}", '', '**Hashtags :** #dansmaville #histoire #mystere #humour #animation', '', f"**Commentaire à épingler :** {e['epingle']}", '', '## Pour la fabrication', '', f"**Le canard :** {e['canard']}", '']
    if 'a-prevoir' in e: o += [f"**À prévoir :** {e['a-prevoir']}", '']
    (D / f"episode{e['n']:02d}.md").write_text('\n'.join(o), encoding='utf-8')
(D / 'episodes.json').write_text(json.dumps(eps, ensure_ascii=False, indent=1), encoding='utf-8')
print(len(eps), 'épisodes', [e['n'] for e in eps] == list(range(2, 31)), 'durées', min(e['duree'] for e in eps), 'à', max(e['duree'] for e in eps), 's'); sys.exit(err)
