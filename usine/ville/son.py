"""Le son de l'essai « Dans cette ville » : la voix devant, la musique en boucle très bas, les bruitages d'Earshot.
   son.py demande <bruitages.json> <spec.json>   |   son.py mixe <bruitages.json> <sons> <voix> <musique> <durée> <sortie.wav>"""
import json, subprocess, sys
from pathlib import Path
import numpy as np
SR = 48000; B = json.loads(Path(sys.argv[2]).read_text()); MOTS = list(dict.fromkeys(b[1] for b in B)); nom = {w: f's{i:02d}' for i, w in enumerate(MOTS)}
if sys.argv[1] == 'demande': Path(sys.argv[3]).write_text(json.dumps({'sounds': [{'name': nom[w], 'want': w} for w in MOTS]})); sys.exit()
SONS, VOIX, MUS, D, OUT = Path(sys.argv[3]), sys.argv[4], sys.argv[5], float(sys.argv[6]), sys.argv[7]; N = int(D*SR)
def lit(f, *flt): return np.frombuffer(subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-i', str(f), '-vn', *flt, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout, '<f4').astype(float)
v = np.zeros(N); x = lit(VOIX, '-af', 'highpass=f=70,loudnorm=I=-13:TP=-1.5:LRA=9')[:N]; v[:len(x)] = x
fx = np.zeros(N); cache = {w: lit(SONS/f'{n}.wav') for w, n in nom.items()}
for t, w, g, *deb in B:
    x = cache[w][int((deb or [0])[0]*SR):].copy(); c = np.abs(x).max()
    if c < 1e-3: sys.exit(f'::error::son vide : {w}')
    x = x[np.flatnonzero(np.abs(x) > .03*c)[0]:][:int(1.4*SR)]; r = min(len(x), int(.12*SR)); x[-r:] *= np.linspace(1, 0, r); a = int(t*SR); x = x[:N - a]; fx[a:a + len(x)] += x*g*.36/c
fx = np.clip(fx, -.4, .4); x = lit(MUS); r = int(.02*SR); x[:r] *= np.linspace(0, 1, r); x[-r:] *= np.linspace(1, 0, r); mu = np.tile(x, N//len(x) + 1)[:N]; r = int(.6*SR); mu[-r:] *= np.linspace(1, 0, r); mu *= 10**(-31/20)/np.sqrt(np.mean(mu**2))
subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', 'alimiter=limit=0.84:level=false', '-ac', '2', OUT], input=(v + fx + mu).astype('<f4').tobytes(), check=True)
