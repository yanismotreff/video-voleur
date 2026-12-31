"""Banc d'essai du son de la voix (n'est utilisé par aucune vidéo).   python usine/labo_voix.py cause|ecoute <voix.wav> <dossier de sortie>
cause  : mesure chaque étape de la chaîne actuelle, puis chaque filtre tout seul.
ecoute : A voix actuelle, B échantillon nettoyé, C = B + traitement final, D voix libre toute faite. Même phrase, même volume, en wav."""
import difflib, re, subprocess, sys, tempfile, os
from pathlib import Path
import numpy as np, soundfile as sf, torch
import studio
from faster_whisper import WhisperModel
from pocket_tts import TTSModel
MODE, VOIX, OUT = sys.argv[1], Path(sys.argv[2]), Path(sys.argv[3]); OUT.mkdir(parents=True, exist_ok=True); W = Path(tempfile.mkdtemp(dir=os.environ.get('RUNNER_TEMP')))
TEXTE = ["Quelqu'un paie cet homme très cher pour ronfler !", "Moi, le canard, je dors sur son ventre, et ça rebondit !", 'Et chez toi, qui ronfle le plus fort ?']
SOX = 'aresample={}:resampler=soxr:precision=28'
FINAL = 'highpass=f=80,afftdn=nr=4:nf=-60,equalizer=f=250:t=q:w=1:g=-1.5,equalizer=f=3500:t=q:w=1:g=2,highshelf=f=9000:g=1.5,acompressor=threshold=-20dB:ratio=2:attack=15:release=180,deesser=i=0.25'
oreille = WhisperModel('small', device='cpu', compute_type='int8'); juge = torch.hub.load('tarepan/SpeechMOS:v1.2.0', 'utmos22_strong', trust_repo=True)
n = 0
def filtre(x, sr, f, sr2=None, ext='wav', *codec):                                  # passe un son dans ffmpeg, en wav flottant sauf si un codec est demandé
    global n; n += 1; a, b, c = W/f'{n}a.wav', W/f'{n}b.{ext}', W/f'{n}c.wav'; sf.write(a, x, sr, subtype='FLOAT'); q = ['ffmpeg', '-nostdin', '-v', 'error', '-y', '-i']
    subprocess.run([*q, str(a), '-af', f, *(['-ar', str(sr2)] if sr2 else []), *(codec or ['-c:a', 'pcm_f32le']), str(b)], check=True); subprocess.run([*q, str(b), '-c:a', 'pcm_f32le', str(c)], check=True)
    y, s = sf.read(c, dtype='float32'); [p.unlink(missing_ok=True) for p in (a, b, c)]; return y, s
def lufs(x, sr):
    a = W/'l.wav'; sf.write(a, x, sr, subtype='FLOAT'); t = subprocess.run(['ffmpeg', '-nostdin', '-i', str(a), '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr.split('Summary')[-1]
    return float(re.search(r'I:\s+(-?[\d.]+)', t)[1]), float(re.search(r'Peak:\s+(-?[\d.]+)', t)[1])
def volume(x, sr, cible=-14.):                                                      # même volume pour tous, pics sous -1,5 dB
    g = cible - lufs(x, sr)[0]
    for _ in range(3): y, _s = filtre(x, sr, f'volume={g}dB,aresample=192000,alimiter=limit=0.82:level=false:attack=3:release=60,aresample={sr}'); g += cible - lufs(y, sr)[0]
    return y
def etoiles(x, sr): return float(juge(torch.from_numpy(np.asarray(x, np.float32))[None], sr))
def souffle(x, sr):                                                                 # niveau des creux par rapport à la voix, en dB
    p = sr//50; e = np.sqrt((x[:len(x)//p*p].reshape(-1, p)**2).mean(1)) + 1e-7; return float(20*np.log10(np.percentile(e, 5)/np.percentile(e, 90)))
def aigus(x, sr):                                                                   # part des aigus (6 à 11 kHz) face au médium, en dB
    s = np.abs(np.fft.rfft(x*np.hanning(len(x))))**2; f = np.fft.rfftfreq(len(x), 1/sr); return float(10*np.log10(s[(f > 6000) & (f < 11000)].sum()/s[(f > 300) & (f < 3000)].sum()))
def fiche(nom, L):                                                                  # L : liste de (son, fréquence)
    v = [np.mean([g(x, s) for x, s in L]) for g in (etoiles, lambda x, s: studio.purete(x, s)[0], souffle, aigus)]; h = [studio.hauteur(x, s) for x, s in L]
    print(f'{nom:<46} note {v[0]:.2f}/5  pureté {v[1]:5.1f} dB  creux {v[2]:6.1f} dB  aigus {v[3]:6.1f} dB  variation {np.mean([a[1] for a in h]):.1f}', flush=True)
def lire(p): x, s = sf.read(p, dtype='float32'); return x, s
def coupe(x, sr):                                                                   # enlève les bords sans manger les fins de mots
    on = np.flatnonzero(np.abs(x) > .012*np.abs(x).max()); a, b = max(0, on[0]-int(.04*sr)), min(len(x), on[-1]+int(.12*sr)); x = x[a:b].copy(); r = int(.01*sr); x[:r] *= np.linspace(0, 1, r); x[-r:] *= np.linspace(1, 0, r); return x
def modele(l, pas=4): return TTSModel.load_model(language=l, sampler_decode_steps=pas)
net = lambda s: re.sub(r'\W', '', s.lower())
def prise(m, etat, txt, temp):
    m.temp = temp; sr = m.sample_rate; x = coupe(m.generate_audio(etat, txt).numpy().astype(np.float32), sr); x *= .7/np.abs(x).max(); y = filtre(x, sr, SOX.format(16000), 16000)[0]
    lu = ' '.join(s.text for s in oreille.transcribe(y, language='fr', beam_size=5)[0]); c = difflib.SequenceMatcher(None, net(txt), net(lu), autojunk=False).ratio(); p, sauts = studio.purete(x, sr); e = etoiles(x, sr); va = studio.hauteur(x, sr)[1]
    d = len(x)/sr; k = len(txt.split()); return {'x': x, 'clair': c, 'etoiles': e, 'purete': p, 'var': va, 'note': (c > .95)*10 + c + e + .12*min(va, 5) - 6*sauts - (1 if d > k*.55+1 else 0)}
def prises(m, etat, temps, combien): return [[prise(m, etat, t, temps[i % len(temps)]) for i in range(combien)] for t in TEXTE]
def resume(nom, P): L = [p for q in P for p in q]; print(f'{nom:<46} note {np.mean([p["etoiles"] for p in L]):.2f}/5  pureté {np.mean([p["purete"] for p in L]):5.1f} dB  clarté {np.mean([p["clair"] for p in L]):.2f}  variation {np.mean([p["var"] for p in L]):.1f}', flush=True); return float(np.mean([p['note'] for p in L]))
def colle(L, sr, pause=.32): z = np.zeros(int(pause*sr), np.float32); return np.concatenate([z[:len(z)//2]] + [a for x in L for a in (x, z)])
def echantillons():                                                                 # des copies : l'original n'est jamais modifié
    x, s = lire(VOIX); p = s//50; e = np.sqrt((x[:len(x)//p*p].reshape(-1, p)**2).mean(1)); on = np.flatnonzero(e > .06*np.percentile(e, 95)); on = on[on > 1.3*50]; a, b = on[0]*p - int(.08*s), min(len(x), on[-1]*p + int(.2*s)); x = x[max(0, a):b]; R = {}
    print(f'échantillon gardé : {a/s:.1f} à {b/s:.1f} s, soit {len(x)/s:.1f} s'); R['coupé, sans nettoyage'] = filtre(x, s, SOX.format(24000), 24000)
    R['nettoyage léger'] = filtre(x, s, 'highpass=f=70,adeclick,afftdn=nr=6:nf=-55:tn=1,' + SOX.format(24000), 24000)
    f = W/'leger.wav'; sf.write(f, R['nettoyage léger'][0], 24000); v = lire(studio.vivant(f, 11.)); R['nettoyage léger, 11 s les plus vivantes'] = v
    return {k: (y*(.7/np.abs(y).max()), 24000) for k, (y, _s) in R.items()}
def etat(m, x): return m.get_state_for_audio_prompt(torch.from_numpy(x)[None])
def moteur(x, sr):                                                                  # ce que la fabrication actuelle fait ensuite : mp3, filtres du moteur, aac, puis encore aac
    a = filtre(x, sr, 'anull', 44100, 'mp3', '-b:a', '192k'); b = filtre(*a, 'highpass=f=70,acompressor=threshold=0.1:ratio=3:attack=5:release=120,equalizer=f=3000:t=q:w=1:g=2,alimiter=limit=0.9', 48000, 'm4a', '-c:a', 'aac', '-b:a', '320k'); c = filtre(*b, 'anull', 48000, 'm4a', '-c:a', 'aac', '-b:a', '192k'); return a, b, c

actuel = studio.vivant(studio.nettoie(VOIX, 24000)); m6 = modele('french'); SR = m6.sample_rate; ea = m6.get_state_for_audio_prompt(actuel)
if MODE == 'cause':
    E = echantillons(); print('\n1. ENREGISTREMENT'); fiche("origine", [lire(VOIX)]); [fiche(k, [v]) for k, v in E.items()]; fiche('nettoyage actuel (fort) + extrait 9 s', [lire(actuel)])
    try:
        from pocket_tts.modules.stateful_module import init_states
        z = m6.mimi.encode_to_latent(torch.from_numpy(E['coupé, sans nettoyage'][0])[None, None]); y = m6.mimi.decode_from_latent(z, init_states(m6.mimi, batch_size=1, sequence_length=10000)).detach().numpy().squeeze().astype(np.float32); fiche('origine passée dans le codec de Pocket TTS', [(y, SR)])
    except Exception as e: print('codec non mesuré :', type(e).__name__, str(e)[:120])
    print('\n2. SORTIE BRUTE DE POCKET TTS (12 lectures)'); P = prises(m6, ea, (.5, .7), 4); resume('échantillon actuel', P); B = [(p['x'], SR) for q in P for p in q]
    for k in ('coupé, sans nettoyage', 'nettoyage léger'): resume(k, prises(m6, etat(m6, E[k][0]), (.5, .7), 4))
    print('\n3. TRAITEMENT DE CHAQUE PHRASE'); fiche('brut', B); F = [(studio.finit(x, s, 1.0, .7), studio.SORTIE) for x, s in B]; fiche('traitement actuel complet', F)
    def df(x, s, *o): a, b = W/'d.wav', W/'e.wav'; y = filtre(x, s, SOX.format(48000), 48000)[0]; sf.write(a, y, 48000); studio.sans_bruit(a, b); return lire(b)
    fiche('  seulement le débruitage', [df(*b) for b in B]); fiche('  seulement le changement de hauteur', [filtre(*b, f'rubberband=pitch={2**(.7/12):.4f}:formant=preserved', 48000) for b in B]); fiche('  seulement égaliseur et compression', [filtre(*b, studio.FINITION, 44100) for b in B]); fiche('nouveau traitement proposé', [filtre(volume(*b, -20), b[1], SOX.format(48000) + ',' + FINAL, 48000) for b in B])
    print('\n4. ENCODAGES (à partir du traitement actuel)'); M = [moteur(*f) for f in F]; fiche('après le MP3', [a[0] for a in M]); fiche('après filtres du moteur et 1er AAC', [a[1] for a in M]); fiche('après le 2e AAC (la vidéo)', [a[2] for a in M]); fiche('un seul AAC, sans le reste', [filtre(*f, 'anull', 48000, 'm4a', '-c:a', 'aac', '-b:a', '192k') for f in F]); sys.exit()
def sort(nom, x, sr): y = volume(filtre(x, sr, SOX.format(48000), 48000)[0], 48000); l, p = lufs(y, 48000); sf.write(OUT/f'{nom}.wav', y, 48000, subtype='PCM_16'); print(f'>> {nom} : {len(y)/48000:.1f} s, {l:.1f} LUFS, pic {p:.1f} dB, note {etoiles(y, 48000):.2f}/5, pureté {studio.purete(y, 48000)[0]:.1f} dB, variation {studio.hauteur(y, 48000)[1]:.1f}', flush=True)
def dit(nom, L): print(f'{nom} : ' + ' ; '.join(f"clarté {p['clair']:.2f} note {p['etoiles']:.2f} variation {p['var']:.1f}" for p in L))
def choisit(P): return [max(q, key=lambda p: p['note']) for q in P]
# A : exactement la règle de choix et la finition des vidéos d'aujourd'hui
L = []
for q in prises(m6, ea, (.5, .7), 5): h = min(.97, max(p['clair'] for p in q)); L.append(max((p for p in q if p['clair'] >= h), key=lambda p: p['purete'] - 20*studio.purete(p['x'], SR)[1] + .8*(studio.hauteur(p['x'], SR)[0] + min(p['var'], 5))))
dit('A', L); f = [studio.finit(p['x'], SR, 1.0, .7) for p in L]; sort('A-voix-actuelle', *moteur(colle(f, studio.SORTIE), studio.SORTIE)[2])
E = echantillons(); k = 'nettoyage léger'; resume('petit modèle, ' + k, prises(m6, etat(m6, E[k][0]), (.5, .7), 3)); del m6
m = modele('french_24l'); R = {}
for k, (x, _s) in E.items(): e = etat(m, x); P = prises(m, e, (.4, .6, .8), 3); R[k] = (resume('grand modèle, ' + k, P), e, P)
propres = [k for k in R if k.startswith('nettoyage')]; k = max(propres, key=lambda k: R[k][0]); print('échantillon retenu :', k); sf.write(OUT/'echantillon-nettoye.wav', E[k][0], 24000, subtype='PCM_16')
P = [a + b for a, b in zip(R[k][2], prises(m, R[k][1], (.3, .5, .7, .9), 8))]; L = choisit(P); dit('B et C', L)
x = colle([filtre(volume(p['x'], SR, -20), SR, 'anull')[0] for p in L], SR); sort('B-echantillon-nettoye', x, SR); sort('C-nettoye-et-traitement-final', *filtre(volume(x, SR, -20), SR, SOX.format(48000) + ',' + FINAL, 48000))
for nom, v in (('D-voix-libre-femme', 'estelle'), ('D-voix-libre-homme', 'hf://kyutai/tts-voices/unmute-prod-website/fabieng-enhanced-v2.wav')):
    L = choisit(prises(m, m.get_state_for_audio_prompt(v), (.5, .7, .9), 6)); dit(nom, L); x = colle([volume(p['x'], SR, -20) for p in L], SR); sort(nom, *filtre(x, SR, SOX.format(48000) + ',' + FINAL, 48000))
