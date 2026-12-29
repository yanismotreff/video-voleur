"""Pour dessiner sans la vraie voix : un simple bip à la place de chaque phrase, aux mêmes moments.   factice.py <dossier de la partie>"""
import json, subprocess, sys
from pathlib import Path
import numpy as np
D = Path(sys.argv[1]); SR = 44100
for k, s in json.loads((D/'temps.json').read_text()).items():
    x = np.zeros(int(s['fin']*SR), np.float32)
    for p in s['phrases']: a, b = int(p['t0']*SR), min(len(x), int(p['t1']*SR)); x[a:b] = .5*np.sin(2*np.pi*220*np.arange(b-a)/SR)
    subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', '128k', str(D/f'voix{k}.mp3')], input=(x*32767).astype('<i2').tobytes(), check=True)
