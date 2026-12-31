"""Donne l'histoire, la voix et les dessins d'un épisode au skill cartoon-shorts (look comic, voix en mode « file »).
   cartoon.py reperes <épisode>            -> quand chaque phrase commence
   cartoon.py planche <épisode> <img.png>  -> une image toutes les 1,5 s ; erreur si la page ne marche pas
   cartoon.py images  <épisode> <dossier> 2.5 7   -> des images en grand
   cartoon.py video   <épisode> <video.mp4>
   cartoon.py couverture <épisode> <img.png>  -> la couverture (format « canard »)"""
import html, json, os, re, shutil, subprocess, sys
from pathlib import Path
import numpy as np
SKILL = Path(os.environ.get('SKILL', '/tmp/cartoon-shorts')); SR = 44100
quoi, D = sys.argv[1], Path(sys.argv[2]).resolve(); W = Path('/tmp/cartoon')/D.parent.name/D.name; E = W/'episodes/ep'; H = json.loads((D/'histoire.json').read_text()); T = json.loads((D/'temps.json').read_text()); CANARD = H.get('format') == 'canard'; UC = Path(__file__).resolve().parent/'canard'
COMPTEUR = '''function compteur(S) {                         // la somme file vers sa nouvelle valeur ; vert quand elle monte, rouge quand elle baisse
  const el = document.getElementById('argent'), tx = el.querySelector('span'), [depart, M] = window.ARGENT, P = M.map(([i, v]) => [S.T('L' + i + '%55'), v]);
  S.ups.push((t) => { let base = depart, v = depart, age = 9, sens = 0; for (const [q, n] of P) if (t >= q) { const k = Math.min(1, (t - q) / .9); v = base + (n - base) * (1 - (1 - k) ** 3); sens = Math.sign(n - base); age = t - q; base = n; }
    tx.textContent = Math.round(v).toLocaleString('fr-FR').replace(/\\s/g, '\\u00a0') + '\\u00a0€'; el.style.background = age < 1.3 ? (sens > 0 ? '#7be08a' : '#ff8a80') : '#fbf3e4'; el.style.transform = 'translateX(-50%) scale(' + (1 + .22 * Math.exp(-5 * age) * Math.cos(14 * age)).toFixed(3) + ')'; });
}
'''
def stop(m): print('ERREURS\n' + m); sys.exit(1)
def lance(*c, **k):
    r = subprocess.run([str(x) for x in c], cwd=W if W.exists() else None, capture_output=True, text=True, **k); s = r.stdout + r.stderr
    if r.returncode: stop(s[-3000:])
    return s
def ecrit(f, t):
    if not f.exists() or f.read_text() != t: f.write_text(t)
if not E.exists(): lance(sys.executable, SKILL/'scripts/new_episode.py', W, 'ep', '--voice', 'file', '--styles', 'comic')
rec = E/'rec'; rec.mkdir(exist_ok=True); L = []
for k, s in enumerate(H['scenes'], 1):                                            # un fichier de voix par phrase, coupé au creux entre deux phrases
    P = T[str(k)]['phrases']; X = None
    for i, p in enumerate(s['plans']):
        f = rec/f'line_{len(L):02d}.wav'; L.append({'scene': f's{k}', 'say': p['dit'], 'cap': p['cap']})
        if f.exists(): continue
        if X is None: X = np.frombuffer(subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-i', str(D/f'voix{k}.mp3'), '-f', 's16le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout, '<i2')
        def creux(j):
            if j < 0: return 0
            if j >= len(P) - 1: return len(X)
            a, b = int((P[j]['t1'] - .04)*SR), int((P[j+1]['t0'] + .04)*SR); p10 = SR//100; e = [np.abs(X[q:q+p10].astype(float)).mean() for q in range(a, max(a + 1, b - p10), p10)]; return a + int(np.argmin(e))*p10 + p10//2
        x = X[creux(i-1):creux(i)]; subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-', str(f)], input=x.tobytes(), check=True)
n = len(L); son = {}
if (D/'scenes/son.json').exists():
    try: son = json.loads((D/'scenes/son.json').read_text())
    except ValueError as e: stop(f'son.json : {e}')
cfg = {'title': H['titre'], 'lang': 'fr', 'voice': {'engine': 'file', 'dir': 'rec'}, 'fallback': {'engine': 'file', 'dir': 'rec'}, 'lead': .15, 'gap': .35, 'scene_gap': .5, 'end_hold': 1.6, 'music_gain': .15, 'fx_gain': .14, 'amb_gain': .12}   # la voix d'abord : musique et bruitages restent loin derrière
if CANARD: cfg.update(lead=.03, gap=.22, scene_gap=.12, end_hold=1.2)               # format « Le canard a tout vu » : court et rapide
if CANARD:                                                                        # 45 à 60 secondes : la voix est un peu accélérée ou ralentie si besoin
    v = sum(p['t1'] - p['t0'] for s in T.values() for p in s['phrases']); r = (n-1)*.22 + (len(T)-1)*.12 + .1; k = v/(min(max(v + r, 47.), 57.5) - r)
    if abs(k - 1) > .005: cfg['voice']['tempo'] = cfg['fallback']['tempo'] = round(min(max(k, .88), 1.18), 3)
cfg.update({k: son[k] for k in ('score', 'sfx', 'amb', 'no_whoosh') if k in son}); cfg.setdefault('score', [['0', 'groove', .7]])
if len(cfg.get('sfx', [])) > 40: fort = sorted(cfg['sfx'], key=lambda x: -(x[2] if len(x) > 2 else .5))[:40]; cfg['sfx'] = [x for x in cfg['sfx'] if x in fort][:40]   # 40 bruitages au plus : les plus importants
M, a = [], H.get('argent_depart')                                                # le compteur d'argent : [phrase, somme]
if a is not None:
    for i, p in enumerate(p for s in H['scenes'] for p in s['plans']):
        if p['argent'] != a: M.append([i, p['argent']]); cfg['sfx'] = cfg.get('sfx', []) + [[f'L{i}%55', 'ding' if p['argent'] > a else 'plop', .5]]; a = p['argent']
if CANARD:                                                                        # la ponctuation reste collée au mot : jamais un « ! » tout seul à l'écran
    for l in L: l['cap'] = re.sub(r'«\s+', '«', re.sub(r'\s+(?=[!?:;»])', '', l['cap'])).replace('«*', '*«').replace('*»', '»*')
cfg['lines'] = L; ecrit(E/'short.json', json.dumps(cfg, ensure_ascii=False, indent=1))
tete = re.search(r'<style>.*?</style>', (SKILL/'examples/comic/short.html').read_text(), re.S)[0]; orig = E/'gabarit.html'
if not orig.exists(): shutil.copy(E/'short.html', orig)
page = re.sub(r'<style>.*?</style>', lambda m: tete, orig.read_text(), count=1, flags=re.S)
if H.get('vote'):                                                             # les choix 1 et 2, pendant les deux dernières phrases
    bloc = ''.join(f'<div class="a vote12" style="left:{x}px;width:440px;top:190px;text-align:center" data-k="pop@L{l}" data-on="L{l}..s{len(H["scenes"])}e"><div class="boom" style="font-size:230px;color:{c}">{q}</div><span class="pill" style="font-size:50px">{html.escape(m)}</span></div>' for x, l, q, m, c in ((80, n-2, 1, H['vote']['un'], '#ffb81c'), (560, n-1, 2, H['vote']['deux'], '#4fb3ff')))
    page = page.replace('<div id="flash">', bloc + '\n  <div id="flash">', 1)
page = page.replace('<script src="scenes.js">', '<script src="commun.js"></script>\n<script src="scenes.js">', 1)
if H.get('argent_depart') is not None:
    page = page.replace('<div id="flash">', '<div id="argent"><i>€</i><span></span></div>\n  <div id="flash">', 1).replace('</style>', '''#argent{position:absolute;left:50%;top:176px;transform:translateX(-50%);display:flex;align-items:center;gap:20px;height:112px;padding:0 38px 0 14px;border:8px solid var(--ink);border-radius:60px;background:#fbf3e4;color:var(--ink);font:400 72px/1 var(--title);white-space:nowrap;box-shadow:0 9px 0 rgba(0,0,0,.45);z-index:5}
#argent i{width:80px;height:80px;border-radius:50%;background:var(--gold);border:6px solid var(--ink);display:grid;place-items:center;font:800 48px/1 var(--body)}
</style>''', 1).replace('<script src="scenes.js"></script>', '<script src="scenes.js"></script>\n<script>window.ARGENT = ' + json.dumps([H['argent_depart'], M]) + ';\n' + COMPTEUR + '</script>', 1).replace("buildEpisode(document.getElementById('world'), Short)", "{ await buildEpisode(document.getElementById('world'), Short); compteur(Short); }", 1)
    if 'compteur(Short)' not in page or 'window.ARGENT' not in page: stop('le compteur ne se branche pas')
if CANARD:
    page = page.replace('<script src="commun.js">', f'<script>window.NB = {n};</script>\n<script src="canard.js"></script>\n<script src="commun.js">', 1); shutil.copy(UC/'canard.js', E/'canard.js'); shutil.copy(UC/'modele.js', E/'modele.js')
ecrit(E/'short.html', page)
S = D/'scenes'; js = S/'scenes.js'
if quoi != 'reperes' and not js.exists(): stop('il manque scenes/scenes.js')
for f in ('commun.js', 'scenes.js'):
    if (S/f).exists(): lance('node', '--check', S/f)
    ecrit(E/f, (S/f).read_text() if (S/f).exists() else '')
if CANARD: ecrit(E/'couverture.js', (S/'couverture.js').read_text() if (S/'couverture.js').exists() else '')
sortie = lance(sys.executable, 'engine/audio.py', 'episodes/ep')
if 'WARNING' in sortie: stop(sortie)
if quoi == 'reperes': print(sortie); sys.exit()
def rendu(*a, **k):
    s = lance('node', 'engine/render.mjs', 'episodes/ep', *a, **k); print(s[-1500:])
    if 'page errors' in s or 'did not load' in s: stop(s[-1500:])
    return s
if quoi == 'planche': rendu('sheet', '1.5'); shutil.copy(E/'stills/sheet.png', sys.argv[3])
elif quoi == 'images':
    ts = sys.argv[4:]; [float(t) for t in ts]; rendu('still', *ts); [shutil.copy(E/f'stills/t{t}.png', Path(sys.argv[3])/f'image-{t}.png') for t in ts]
elif quoi == 'couverture':
    if not (S/'couverture.js').exists(): stop('il manque scenes/couverture.js')
    lance('node', '--check', S/'couverture.js'); I = {'partie': H['partie'], 'lignes': H['couverture']['lignes']}
    c = re.sub(r'<style>.*?</style>', lambda m: tete, orig.read_text(), count=1, flags=re.S).replace('<script src="scenes.js"></script>', f'<script>window.NB = {n};</script>\n' + ''.join(f'<script src="{x}.js"></script>\n' for x in ('canard', 'commun', 'couverture', 'modele')), 1).replace("buildEpisode(document.getElementById('world'), Short)", f"couverture(document.getElementById('world'), Short, {json.dumps(I, ensure_ascii=False)})", 1)
    if 'couverture(document' not in c: stop('la couverture ne se branche pas')
    ecrit(E/'couverture.html', c); rendu('still', '0', env={**os.environ, 'PAGE': 'couverture.html', 'HIDE': '#cap,#grain,#vig'}); shutil.copy(E/'stills/t0.png', sys.argv[3])
elif quoi == 'video':
    out = Path(sys.argv[3]).resolve(); maitre = E/'out/maitre.mp4'; rendu('full', env={**os.environ, 'OUT': str(maitre), 'WORKERS': os.environ.get('WORKERS', '4')})
    lance('ffmpeg', '-nostdin', '-v', 'error', '-y', '-i', maitre, '-c:v', 'libx264', '-preset', 'slow', '-tune', 'animation', '-crf', '20', '-maxrate', '6M', '-bufsize', '12M', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', out)          # une version légère, facile à télécharger
    I = json.loads(subprocess.run(['ffprobe', '-v', 'error', '-count_packets', '-show_entries', 'stream=codec_type,width,height,r_frame_rate,nb_read_packets,duration', '-of', 'json', str(out)], capture_output=True, text=True, check=True).stdout)['streams']; v = next(s for s in I if s['codec_type'] == 'video'); a = next((s for s in I if s['codec_type'] == 'audio'), None)
    tot = json.loads((E/'timeline.json').read_text())['total']; pb = []
    if (v['width'], v['height'], v['r_frame_rate']) != (1080, 1920, '30/1'): pb.append('mauvais format')
    if abs(int(v['nb_read_packets'])/30 - tot) > .15: pb.append('durée inattendue')
    if CANARD and not 45 <= tot <= 60: pb.append(f'la partie dure {tot:.1f} s au lieu de 45 à 60 s')
    if not a or abs(float(a['duration']) - float(v['duration'])) > .15: pb.append("le son et les images n'ont pas la même durée")
    if subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-xerror', '-i', str(out), '-f', 'null', '-'], capture_output=True).returncode: pb.append("la vidéo ne se lit pas jusqu'au bout")
    t = f"{v['width']} x {v['height']}, {float(v['duration']):.1f} s, {v['nb_read_packets']} images, {out.stat().st_size/1e6:.0f} Mo, son compris."; print(t)
    if os.environ.get('GITHUB_STEP_SUMMARY'): open(os.environ['GITHUB_STEP_SUMMARY'], 'a').write(f"## {'Vidéo à revoir' if pb else 'Vidéo prête'}\n\n{t}\n\n" + ''.join(f'- {p}\n' for p in pb))
    if pb: stop(' ; '.join(pb))
