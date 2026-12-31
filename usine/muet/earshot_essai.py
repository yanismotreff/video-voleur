"""Essai d'Earshot : mêmes images, même musique, seuls les bruitages changent.
   earshot_essai.py demande <bruitages.json> <spec.json>
   earshot_essai.py mixe <bruitages.json> <dossier des sons> <épisode préparé> <musique ou ''> <video.mp4> <sortie.mp4>"""
import json, re, subprocess, sys
from pathlib import Path
import numpy as np
SR = 44100; B = json.loads(Path(sys.argv[2]).read_text())
if sys.argv[1] == 'demande': Path(sys.argv[3]).write_text(json.dumps({'sounds': [{'name': f's{i:02d}', 'want': w} for i, (_, w, *_g) in enumerate(B) if w != 'ancien']})); sys.exit()
SONS, E, MUS, V, S = Path(sys.argv[3]), Path(sys.argv[4]), sys.argv[5], sys.argv[6], sys.argv[7]; TL = json.loads((E/'timeline.json').read_text()); N = int(TL['total']*SR)
def lit(f): return np.frombuffer(subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-i', str(f), '-vn', '-f', 's16le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout, '<i2').astype(float)/32768
def T(e):
    m = re.fullmatch(r'L(\d+)(?:%(\d+))?([+-][\d.]+)?', e)
    if m: l = TL['lines'][int(m[1])]; return l['t'] + l['d']*float(m[2] or 0)/100 + float(m[3] or 0)
    m = re.fullmatch(r'(s\d+)([+-][\d.]+)?', e); return next(s['start'] for s in TL['scenes'] if s['id'] == m[1]) + float(m[2] or 0)
fx = np.zeros(N)
AV = lit(E/'audio/fx.wav')
for i, (t, w, g, *deb) in enumerate(B):                                             # « ancien » : le bruitage d'avant, quand Earshot n'a pas ce son ; deb : secondes à sauter au début
    x = AV[int(T(t)*SR):int((T(t) + 1.2)*SR)].copy() if w == 'ancien' else lit(SONS/f's{i:02d}.wav')[int((deb or [0])[0]*SR):]; c = np.abs(x).max()
    if c < 1e-3: sys.exit(f'::error::son vide : {w}')
    x = x[np.flatnonzero(np.abs(x) > .02*c)[0]:][:int(2*SR)]; r = min(len(x), int(.15*SR)); x[-r:] *= np.linspace(1, 0, r)       # sans silence au début, 2 s au plus
    a = int(T(t)*SR); x = x[:N - a]; fx[a:a + len(x)] += x*g/c; print(f'{T(t):5.1f} s  {len(x)/SR:.2f} s  {w}')
mu = np.zeros(N)
if MUS: x = lit(MUS); r = int(.02*SR); x[:r] *= np.linspace(0, 1, r); x[-r:] *= np.linspace(1, 0, r); mu = np.tile(x, N//len(x) + 1)[:N]; r = int(.6*SR); mu[-r:] *= np.linspace(1, 0, r); mu *= 10**(-36/20)/np.sqrt(np.mean(mu**2))
fx *= min(8., .32/np.abs(fx).max())
subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-i', V, '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-', '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-af', 'aresample=48000', '-ac', '2', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', S], input=(np.clip(mu + fx, -.8, .8)*32767).astype('<i2').tobytes(), check=True)
