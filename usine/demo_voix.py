"""Démo : le même texte court lu 3 fois par la voix clonée, du plus calme au plus vivant.
   python usine/demo_voix.py <voix.wav> <dossier de sortie>
Chaque phrase est lue plusieurs fois ; un logiciel réécoute, puis on range les bonnes lectures selon le mouvement de la voix (grave/aigu)."""
import difflib, re, subprocess, sys
from pathlib import Path
import librosa, numpy as np
from faster_whisper import WhisperModel
from pocket_tts import TTSModel

PHRASES = ['Yanis a payé dix euros pour un coffre vide.', 'Le lendemain, on lui en offrait un million !']
STYLES = [('1-calme', .88, .8), ('2-naturel', .95, .6), ('3-vivant', 1.0, .5)]       # nom, vitesse, pause entre les deux phrases
voix, sortie = map(Path, sys.argv[1:3]); sortie.mkdir(parents=True, exist_ok=True)
m = TTSModel.load_model(language='french'); SR = m.sample_rate
if not m.has_voice_cloning: sys.exit('::error::Le modèle de clonage est refusé (HF_TOKEN).')
etat = m.get_state_for_audio_prompt(voix); oreille = WhisperModel('small', device='cpu', compute_type='int8')
def net(s):
    s = s.lower().replace('1 000 000', 'un million').replace('1 million', 'un million'); return re.sub(r'\W', '', re.sub(r'\b10\b', 'dix', s).replace('€', 'euros'))
def lectures(txt):
    L = []
    for temp in (.3, .6, .85):
        m.temp = temp
        for _ in range(6):
            x = m.generate_audio(etat, txt).numpy().astype(np.float32); x = x/max(float(np.abs(x).max()), 1e-6)*.89
            on = np.flatnonzero(np.abs(x) > .02); x = x[max(0, on[0]-int(.03*SR)):on[-1]+int(.08*SR)]; d = len(x)/SR
            lu = ' '.join(s.text for s in oreille.transcribe(librosa.resample(x, orig_sr=SR, target_sr=16000), language='fr', beam_size=5)[0]).strip()
            note = difflib.SequenceMatcher(None, net(txt), net(lu), autojunk=False).ratio()
            f, v, _p = librosa.pyin(x, fmin=65, fmax=400, sr=SR); f = f[v & ~np.isnan(f)]; mouv = float(np.std(12*np.log2(f/np.median(f)))) if len(f) > 20 else 0
            print(f'  temp {temp}  {d:.1f} s  clarté {note:.2f}  mouvement {mouv:.1f}  [{lu}]', flush=True); L.append((note, mouv, d, x))
    med = np.median([l[2] for l in L]); ok = [l for l in L if l[0] > .93 and 1.2 < l[1] < 7 and .7*med < l[2] < 1.4*med]
    if len(ok) < 3: sys.exit('::error::Pas assez de lectures claires.')
    ok.sort(key=lambda l: l[1]); return [ok[0], ok[len(ok)//2], ok[-1]]
choix = [lectures(t) for t in PHRASES]
for i, (nom, vit, pause) in enumerate(STYLES):
    a, b = choix[0][i], choix[1][i]; s = np.concatenate([np.zeros(int(.15*SR), np.float32), a[3], np.zeros(int(pause*vit*SR), np.float32), b[3], np.zeros(int(.3*SR), np.float32)])
    f = sortie/f'demo-{nom}.mp3'
    subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', f'atempo={vit},loudnorm=I=-16:TP=-1.5:LRA=11', '-ar', '44100', '-b:a', '160k', str(f)], input=s.astype('<f4').tobytes(), check=True)
    print(f'{nom} : {len(s)/SR/vit:.1f} s, clarté {min(a[0], b[0]):.2f}, mouvement {a[1]:.1f} / {b[1]:.1f}', flush=True)
