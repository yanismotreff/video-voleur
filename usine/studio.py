"""Son de studio pour ma voix : nettoyage de l'enregistrement avant la copie, puis finition de chaque phrase.
« pureté » = harmoniques contre bruit dans la voix, en dB (plus c'est haut, moins ça grésille)."""
import os, subprocess, tempfile
from pathlib import Path
import numpy as np, parselmouth, soundfile as sf
from nara_wpe.utils import istft, stft
from nara_wpe.wpe import wpe
W = Path(tempfile.mkdtemp(dir=os.environ.get('RUNNER_TEMP'))); SORTIE = 44100
FINITION = 'highpass=f=80,equalizer=f=170:t=q:w=1:g=2.5,equalizer=f=400:t=q:w=1.2:g=-2.5,equalizer=f=3000:t=q:w=1:g=1.5,equalizer=f=7500:t=q:w=1.5:g=-2,lowpass=f=11000,deesser=i=0.4,acompressor=threshold=-24dB:ratio=2.5:attack=12:release=200:makeup=1'
def ff(a, b, filtre, *o): subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-i', str(a), '-af', filtre, *o, str(b)], check=True)
def sans_bruit(a, b): subprocess.run([os.environ['DEEP_FILTER'], '-D', '--pf', '-o', str(W/'df'), str(a)], check=True); (W/'df'/a.name).replace(b)
def nettoie(brut, sr):                                                            # clics, écho, souffle ; rend un wav à la fréquence du modèle
    a, b, c = W/'a.wav', W/'b.wav', W/'ref.wav'; ff(brut, a, 'highpass=f=70,adeclip,adeclick', '-ar', '48000', '-ac', '1'); x, f = sf.read(a)
    y = istft(wpe(stft(x[None], 1024, 256).transpose(2, 0, 1), taps=10, delay=3, iterations=3).transpose(1, 2, 0), 1024, 256)[0][:len(x)]; sf.write(a, y/max(1, np.abs(y).max()/.95), f)
    sans_bruit(a, b); ff(b, c, 'anull', '-ar', str(sr), '-ac', '1', '-c:a', 'pcm_s16le'); x, f = sf.read(c); sf.write(c, x/np.abs(x).max()*.8, f); return c
def purete(x, sr):                                                                # pureté en dB, et part de sauts bizarres dans la hauteur
    s = parselmouth.Sound(x.astype(np.float64), sr); h = s.to_harmonicity_cc(minimum_pitch=70).values; h = h[h > -100]; p = s.to_pitch(pitch_floor=70, pitch_ceiling=450).selected_array['frequency']; p = p[p > 0]
    return (float(np.mean(h)) if h.size else 0.), (float(np.mean(np.abs(np.diff(12*np.log2(p))) > 5)) if len(p) > 20 else 1.)
def vivant(ref, duree=9.):                                                         # l'extrait le plus enjoué de l'enregistrement : voix haute et forte, coupé dans des silences
    x, f = sf.read(ref); p = f//50; e = np.sqrt((x[:len(x)//p*p].reshape(-1, p)**2).mean(1)); q = parselmouth.Sound(x, f).to_pitch(time_step=.02, pitch_floor=70, pitch_ceiling=450).selected_array['frequency']; N = min(len(e), len(q)); L = int(duree*50)
    if N <= L + 50: return ref
    note = lambda i: float(np.median(12*np.log2(q[i:i+L][q[i:i+L] > 0]/100))) + 4*float(np.log10(e[i:i+L].mean() + 1e-6)); i = max(range(0, N - L, 5), key=note); creux = lambda j: max(0, j-30) + int(np.argmin(e[max(0, j-30):j+30])); a, b = creux(i), creux(min(N-1, i+L)); print(f'extrait enjoué : {a/50:.1f} à {b/50:.1f} s'); g = W/'vivant.wav'; sf.write(g, x[a*p:b*p], f); return g
def hauteur(x, sr):                                                               # hauteur moyenne de la voix et ses variations, en demi-tons
    q = parselmouth.Sound(x.astype(np.float64), sr).to_pitch(pitch_floor=70, pitch_ceiling=450).selected_array['frequency']; q = q[q > 0]; return (12*float(np.log2(np.median(q)/100)), float(np.std(12*np.log2(q)))) if len(q) > 20 else (0., 0.)
def finit(x, sr, vitesse, demi=0):                                                        # une phrase : clics, souffle, égaliseur, compression, même volume partout
    a, b, c, d = (W/f'{n}.wav' for n in 'pqrs'); sf.write(a, x, sr); ff(a, b, 'adeclick,aresample=48000:filter_size=64,apad=pad_dur=0.1', '-ar', '48000'); sans_bruit(b, c); ff(c, d, f'atempo={vitesse},' + (f'rubberband=pitch={2**(demi/12):.4f}:formant=preserved,' if demi else '') + FINITION, '-ar', str(SORTIE)); y = sf.read(d)[0].astype(np.float32)
    v = np.abs(y) > .03*np.abs(y).max(); y = y*(.15/max(float(np.sqrt(np.mean(y[v]**2))), 1e-6)); return np.tanh(y/.89*1.0)*.89 if np.abs(y).max() > .89 else y
