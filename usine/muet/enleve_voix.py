"""Enlève la voix d'une vidéo déjà faite : mêmes images, bruitages gardés, musique très basse.
   enleve_voix.py <épisode préparé par cartoon.py reperes> <histoire.json> <video.mp4> <sortie.mp4> <texte.txt>"""
import json, subprocess, sys, wave
from pathlib import Path
import numpy as np
E, HJ, V, S, X = map(Path, sys.argv[1:6]); TL = json.loads((E/'timeline.json').read_text()); H = json.loads(HJ.read_text())
def lit(f): w = wave.open(str(E/'audio'/f)); return np.frombuffer(w.readframes(w.getnframes()), '<i2').astype(float)/32768, w.getframerate()
(mu, sr), (fx, _) = lit('music.wav'), lit('fx.wav'); m = min(len(mu), len(fx)); mu, fx = mu[:m], fx[:m]
mu = mu*(10**(-36/20)/max(np.sqrt(np.mean(mu**2)), 1e-6)); fx = fx*min(8., .32/max(np.abs(fx).max(), 1e-6))
d = lambda f, s: float(subprocess.run(['ffprobe', '-v', 'error', '-select_streams', s, '-show_entries', 'stream=duration', '-of', 'csv=p=0', str(f)], capture_output=True, text=True, check=True).stdout.strip().strip(','))
if abs(d(V, 'v') - TL['total']) > .15: sys.exit(f"::error::la vidéo ({d(V, 'v'):.2f} s) et le son ({TL['total']:.2f} s) ne correspondent pas")
subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-i', str(V), '-f', 's16le', '-ar', str(sr), '-ac', '1', '-i', '-', '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-af', 'aresample=48000', '-ac', '2', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', str(S)], input=(np.clip(mu + fx, -.8, .8)*32767).astype('<i2').tobytes(), check=True)
if abs(d(S, 'v') - d(S, 'a')) > .15: sys.exit('::error::le son et les images ne durent pas pareil')
P = [p['dit'] for s in H['scenes'] for p in s['plans']]; assert len(P) == len(TL['lines'])
X.write_text(f"{H['titre']} ({TL['total']:.1f} secondes)\n\nDébut    Fin      Phrase\n" + ''.join(f"{l['t']:5.1f} s  {l['t']+l['d']:5.1f} s  {p}\n" for l, p in zip(TL['lines'], P))); print(X.read_text())
