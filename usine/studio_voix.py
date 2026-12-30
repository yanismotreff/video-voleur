"""Démo « son de studio » : nettoie l'enregistrement, copie la voix, puis fait la finition. Deux versions : légère et forte.
   python usine/studio_voix.py <brut.wav 48 kHz> <deep-filter> <dossier de travail> <dossier de sortie>
« pureté » = harmoniques contre bruit dans la voix, en dB (plus c'est haut, moins ça grésille)."""
import difflib, re, subprocess, sys
from pathlib import Path
import librosa, numpy as np, parselmouth, soundfile as sf
from faster_whisper import WhisperModel
from nara_wpe.wpe import wpe
from nara_wpe.utils import istft, stft
from pocket_tts import TTSModel

PHRASES = ['Yanis a payé dix euros pour un coffre vide.', 'Le lendemain, on lui en offrait un million !']
brut, DF, W, S = Path(sys.argv[1]), sys.argv[2], Path(sys.argv[3]), Path(sys.argv[4]); W.mkdir(parents=True, exist_ok=True); S.mkdir(parents=True, exist_ok=True)
def ff(a, b, filtre, *o): subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-i', str(a), '-af', filtre, *o, str(b)], check=True)
def filtre_ia(a, b, lim, pf):                                                     # DeepFilterNet : retire souffle, bruits et une partie de l'écho
    d = W/'df'; d.mkdir(exist_ok=True); subprocess.run([DF, '-D', '-a', str(lim), *(['--pf'] if pf else []), '-o', str(d), str(a)], check=True); (d/Path(a).name).replace(b)
def purete(f):
    s = parselmouth.Sound(str(f)); h = s.to_harmonicity_cc(minimum_pitch=70).values; h = h[h > -100]; p = s.to_pitch(pitch_floor=70, pitch_ceiling=450).selected_array['frequency']; p = p[p > 0]
    return float(np.mean(h)) if h.size else 0., float(np.std(12*np.log2(p/np.median(p)))) if len(p) > 20 else 0., float(np.mean(np.abs(np.diff(12*np.log2(p))) > 5)) if len(p) > 20 else 1.
def sans_echo(a, b):
    x, sr = sf.read(a); X = stft(x[None], 1024, 256).transpose(2, 0, 1); y = istft(wpe(X, taps=10, delay=3, iterations=3).transpose(1, 2, 0), 1024, 256)[0][:len(x)]; sf.write(b, y/max(1, np.abs(y).max()/.95), sr)
oreille = WhisperModel('small', device='cpu', compute_type='int8'); net = lambda s: re.sub(r'\W', '', re.sub(r'\b10\b', 'dix', s.lower().replace('1 million', 'un million').replace('€', ' euros')))
m = TTSModel.load_model(language='french', sampler_decode_steps=4); SR = m.sample_rate
if not m.has_voice_cloning: sys.exit('::error::Le modèle de clonage est refusé (HF_TOKEN).')
print(f'enregistrement brut : pureté {purete(brut)[0]:.1f} dB')
VERSIONS = {
 'legere': dict(lim=12, pf=False, echo=False, coupe=14, fini='highpass=f=70,equalizer=f=160:t=q:w=1:g=1.5,equalizer=f=350:t=q:w=1.2:g=-1.5,equalizer=f=3500:t=q:w=1:g=1.5,deesser=i=0.2,acompressor=threshold=-20dB:ratio=2:attack=15:release=180:makeup=1'),
 'forte': dict(lim=100, pf=True, echo=True, coupe=100, fini='highpass=f=80,equalizer=f=170:t=q:w=1:g=2.5,equalizer=f=400:t=q:w=1.2:g=-2.5,equalizer=f=3000:t=q:w=1:g=1.5,equalizer=f=7500:t=q:w=1.5:g=-2,lowpass=f=11000,deesser=i=0.4,acompressor=threshold=-24dB:ratio=2.5:attack=12:release=200:makeup=1')}
for nom, v in VERSIONS.items():
    a, b = W/f'{nom}-1.wav', W/f'{nom}-2.wav'; ff(brut, a, 'highpass=f=70,adeclip,adeclick', '-ar', '48000', '-ac', '1')
    if v['echo']: sans_echo(a, b); b.replace(a)
    filtre_ia(a, b, v['lim'], v['pf']); ref = W/f'{nom}-ref.wav'; ff(b, ref, 'volume=0dB', '-ar', str(SR), '-ac', '1', '-c:a', 'pcm_s16le'); x, _ = librosa.load(ref, sr=None); sf.write(ref, x/np.abs(x).max()*.8, SR)
    print(f'\n== {nom} : enregistrement nettoyé, pureté {purete(ref)[0]:.1f} dB', flush=True); etat = m.get_state_for_audio_prompt(ref); garde = []
    for t in PHRASES:
        L = []
        for i in range(10):
            m.temp = (.3, .5)[i % 2]; x = m.generate_audio(etat, t).numpy().astype(np.float32); x = x/max(float(np.abs(x).max()), 1e-6)*.8; on = np.flatnonzero(np.abs(x) > .015); x = x[max(0, on[0]-int(.05*SR)):on[-1]+int(.15*SR)]
            lu = ' '.join(s.text for s in oreille.transcribe(librosa.resample(x, orig_sr=SR, target_sr=16000), language='fr', beam_size=5)[0]); note = difflib.SequenceMatcher(None, net(t), net(lu), autojunk=False).ratio()
            f = W/'essai.wav'; sf.write(f, x, SR); p, mouv, sauts = purete(f); L.append((note, p, mouv, sauts, x)); print(f'  clarté {note:.2f}  pureté {p:.1f}  mouvement {mouv:.1f}  sauts {sauts:.2f}', flush=True)
        n = max(l[0] for l in L); ok = [l for l in L if l[0] >= min(.97, n)]                    # mots bien dits d'abord, puis la plus pure, avec un peu de vie
        garde.append(max(ok, key=lambda l: l[1] + .5*min(l[2], 4) - 20*l[3]))
    fondu = lambda x: x*np.minimum(1, np.minimum(np.arange(len(x)), np.arange(len(x))[::-1])/(.02*SR)).astype(np.float32)
    x = np.concatenate([np.zeros(int(.2*SR)), fondu(garde[0][4]), np.zeros(int(.5*SR)), fondu(garde[1][4]), np.zeros(int(.4*SR))]); c = W/f'{nom}-clone.wav'; sf.write(c, x, SR)
    c48, d48, e = W/f'{nom}-c48.wav', W/f'{nom}-d48.wav', W/f'{nom}-e.wav'; ff(c, c48, 'adeclick,aresample=48000:resampler=swr:filter_size=64', '-ar', '48000'); filtre_ia(c48, d48, v['coupe'], v['pf']); ff(d48, e, f"atempo=0.94,{v['fini']}")
    r = subprocess.run(['ffmpeg', '-nostdin', '-hide_banner', '-i', str(e), '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr; I = float(re.findall(r'I:\s+(-?[\d.]+) LUFS', r)[-1])
    f = S/f'demo-studio-{nom}.mp3'; ff(e, f, f'volume={-16-I:.2f}dB,alimiter=limit=0.84:level=false:attack=5:release=80', '-ar', '48000', '-b:a', '256k')      # volume fixe : pas de pompage
    w = W/'fin.wav'; ff(f, w, 'anull'); print(f'{nom} : clarté {min(g[0] for g in garde):.2f}, pureté copie {purete(c)[0]:.1f} dB, finie {purete(w)[0]:.1f} dB, {len(x)/SR/.94:.1f} s', flush=True)
for f in sys.argv[5:]: w = W/'vieux.wav'; ff(f, w, 'anull'); print(f'ancienne démo : pureté {purete(w)[0]:.1f} dB')
