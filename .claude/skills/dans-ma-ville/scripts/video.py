#!/usr/bin/env python3
"""Transforme une histoire (JSON) en vidéo verticale, sans voix.

    video.py histoire.json            la vidéo finie, le texte à lire et une planche d'images
    video.py histoire.json --verif    vérifie seulement l'histoire et le temps (rapide)
    video.py histoire.json --photos   une image par plan, sans faire la vidéo
"""
import json, os, re, shutil, subprocess as sp, sys
from pathlib import Path
R = Path(__file__).resolve().parent.parent; E = R / 'engine'; sys.path.insert(0, str(R / 'scripts'))
AMBIANCES = ('dusk', 'night', 'morning', 'storm'); CAMS = ('group', 'close', 'face', 'low', 'over', 'down', 'wide')
POSES = 'stand run hop leap crouch land cheer yell panic point flail shrug punch guard lie sitdown sip lookup pockets blown'.split()
VISAGES = 'calm smile happy grin focus go yell yell2 shock scared wince worry sad sideeye awkward blink dizzy angry'.split()
COIFFURES = 'short swoop bob long pony buns curly spiky chauve'.split(); CHAPEAUX = ('beanie', 'cap', 'band')
FX = ('glow', 'aura', 'shock', 'debris', 'dark', 'moon', 'whip'); SFX = ('whoosh', 'riser', 'steps', 'rumble', 'sparkle')
NIVEAU = -20     # musique assez basse pour poser une voix dessus
lire = lambda t: .25 + len(t) / 15      # secondes pour dire une phrase tranquillement


def couper(c):
    m = re.sub(r' (?=[?!:;»])', '\u00a0', c).replace('« ', '«\u00a0').split(' '); n = min(len(m), 2 if len(c) <= 28 else 3); best = None
    for i in range(1, len(m)):
        for j in (range(i + 1, len(m)) if n == 3 else (len(m),)):
            L = [' '.join(x) for x in (m[:i], m[i:j], m[j:]) if x]; k = max(map(len, L))
            if best is None or k < best[0]: best = (k, L)
    return '\n'.join(best[1]) if best else c


def charger(f):
    s = json.loads(f.read_text(encoding='utf-8')); bad = []; s.setdefault('style', 'dusk'); s.setdefault('bpm', 85); s.setdefault('accent', '#ffb52e'); B = 60 / s['bpm']; t = 0.; P = s.get('persos', {})
    ok = lambda v, a, w: v in a or bad.append(f'{w} : « {v} » n\'existe pas. Choix : {", ".join(a)}')
    ok(s['style'], AMBIANCES, 'style')
    if not P: bad.append('il faut au moins un perso dans « persos »')
    for n, c in P.items():
        ok(c.get('coiffure', 'short'), COIFFURES, f'{n}.coiffure')
        if 'chapeau' in c: ok(c['chapeau'][0], CHAPEAUX, f'{n}.chapeau')
        if 'badge' in c: ok(c['badge'][0], ('bolt', 'star', 'heart'), f'{n}.badge')
    for i, h in enumerate(s['shots'], 1):
        w = f'plan {i}'; h.setdefault('cam', 'group'); ok(h['cam'], CAMS, w + ' cam'); h['t0'] = round(t, 4); h['len'] = h['beats'] * B; t += h['len']
        if not h.get('cast'): bad.append(f'{w} : il faut au moins une personne dans « cast »'); continue
        ids = []
        for c in h['cast']:
            c.setdefault('x', 0); c.setdefault('z', 4); ids.append(c.get('id', c['who'])); ok(c['who'], tuple(P), w + ' who')
            for k in ('pose', 'then'):
                if k in c: ok(c[k], POSES, f'{w} {k}')
            for k in ('face', 'thenFace'):
                if k in c: ok(c[k], VISAGES, f'{w} {k}')
        if len(set(ids)) < len(ids): bad.append(f'{w} : la même personne deux fois, donne un « id » différent')
        for k in ('on', 'glowOn'):
            if k in h: ok(h[k], tuple(ids), f'{w} {k}')
        for k, L in (('fx', FX), ('sfx', SFX)):
            for x in h.get(k, []): ok(x, L, f'{w} {k}')
        if h.get('gap', 0) >= h['len']: bad.append(f'{w} : le silence est plus long que le plan')
        if h.get('say') and lire(h['say']) > h['len'] - h.get('gap', 0) + .05: bad.append(f'{w} : « {h["say"]} » demande {lire(h["say"]):.1f}s, le plan a {h["len"] - h.get("gap", 0):.1f}s. Ajoute des « beats » ou enlève des mots')
        cap = h.setdefault('caption', h.get('say', '').upper())
        if len(cap) > 15 and '\n' not in cap: h['caption'] = couper(cap)
        h['capIn'] = h['t0'] + .06; h['capOut'] = h['t0'] + h['len'] - h.get('gap', 0)
    s['dur'] = round(t, 4); s['hits'] = [[h['t0'], h['hit']] for h in s['shots'] if h.get('hit')]
    if bad: sys.exit('À corriger dans l\'histoire :\n  ' + '\n  '.join(bad))
    return s


def page(s, d):
    shutil.rmtree(d, ignore_errors=True); d.mkdir(parents=True); html = ''.join((E / f).read_text(encoding='utf-8') for f in ('kit.html', 'cast.js', 'world.js', 'director.js'))
    (d / 'index.html').write_text(html.replace('__SPEC__', json.dumps(s, ensure_ascii=False).replace('</', '<\\/')).replace('__DURATION__', f'{s["dur"]:.3f}'), encoding='utf-8')
    shutil.copy(E / 'env.js', d); shutil.copytree(E / 'fonts', d / 'fonts'); shutil.copytree(E / 'vendor', d / 'vendor')


def filmer(*a):
    if sp.run(['node', str(R / 'scripts/images.mjs'), *map(str, a)]).returncode: sys.exit('Le tournage des images a échoué.')


def ff(*a): sp.run(['ffmpeg', '-v', 'error', '-y', *map(str, a)], check=True, stdin=sp.DEVNULL)


def volume(p):
    e = sp.run(['ffmpeg', '-hide_banner', '-nostats', '-i', str(p), '-af', 'ebur128=peak=true:framelog=quiet', '-f', 'null', '-'], capture_output=True, text=True, stdin=sp.DEVNULL).stderr
    return float(re.findall(r'I:\s+(-?[\d.]+)', e)[-1]), float(re.findall(r'Peak:\s+(-?[\d.]+)', e)[-1])


def main():
    a = sys.argv[1:]
    if not a or a[0].startswith('-'): sys.exit(__doc__)
    f = Path(a[0]).resolve(); s = charger(f); w = f.parent / '.travail' / f.stem; w.mkdir(parents=True, exist_ok=True); n = len(s['shots'])
    T = [f'{h["t0"]:5.1f}s  {h["say"]}' for h in s['shots'] if h.get('say')]
    print(f'{n} plans, {s["dur"]:.1f}s'); print('\n'.join(T))
    f.with_suffix('.texte.txt').write_text(f'{s.get("title", f.stem)}\nTexte à lire, avec le moment où chaque phrase commence\n\n' + '\n'.join(T) + '\n', encoding='utf-8')
    if '--verif' in a: return
    page(s, w / 'page'); ph = w / 'photos'; shutil.rmtree(ph, ignore_errors=True)
    if '--photos' in a:
        filmer(w / 'page', ph, '--a', ','.join(f'{h["t0"] + h["len"] * .6:.3f}' for h in s['shots'])); o = f.with_suffix('.photos.jpg')
        ff('-i', ph / 's%03d.png', '-vf', f'scale=300:-1,tile={min(7, n)}x{-(-n // 7)}', '-frames:v', 1, o); print('photos :', o); return
    import sound
    brut, son, muet, out = w / 'brut.wav', w / 'son.wav', w / 'muet.mp4', f.with_suffix('.mp4'); sound.make(s, [], brut); g = NIVEAU - volume(brut)[0]
    ff('-i', brut, '-af', f'volume={g:.2f}dB,alimiter=limit=0.76:attack=2:release=60:level=disabled', '-ar', 48000, son)
    filmer(w / 'page', muet, s['dur'], os.environ.get('ONGLETS', max(1, min(4, (os.cpu_count() or 2)))))
    ff('-i', muet, '-i', son, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', out)
    ff('-i', out, '-vf', f'fps={min(8, n) / s["dur"]:.5f},scale=270:-1,tile={min(8, n)}x1', '-frames:v', 1, f.with_suffix('.planche.jpg')); i, p = volume(out)
    print(f'volume {i:.1f} LUFS, pic {p:.1f} dB\nfini : {out}')


main()
