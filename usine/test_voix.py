"""Test : lit les 3 premières scènes d'une partie avec la voix clonée (Pocket TTS, français, processeur seul).
   python usine/test_voix.py <voix.wav> <dossier de la partie> <dossier de sortie>
La voix clonée reste en mémoire : elle n'est jamais écrite sur le disque."""
import json, subprocess, sys
from pathlib import Path
import scipy.io.wavfile
from pocket_tts import TTSModel

voix, partie, sortie = map(Path, sys.argv[1:4]); sortie.mkdir(parents=True, exist_ok=True)
m = TTSModel.load_model(language='french')
if not m.has_voice_cloning:
    sys.exit("::error::Le modèle de clonage est refusé. Connecte-toi sur https://huggingface.co/kyutai/pocket-tts avec le compte du HF_TOKEN, accepte les conditions, puis relance.")
etat = m.get_state_for_audio_prompt(voix)
for i, s in enumerate(json.loads((partie/'histoire.json').read_text())['scenes'][:3], 1):
    texte = ' '.join(p['dit'] for p in s['plans']); son = m.generate_audio(etat, texte); d = len(son)/m.sample_rate; mots = len(texte.split())
    if not mots/6 < d < mots*1.2 or float(son.abs().max()) < .02: sys.exit(f'::error::Scène {i} : son anormal ({d:.1f} s pour {mots} mots).')
    w = sortie/f'scene-{i}.wav'; scipy.io.wavfile.write(w, m.sample_rate, son.numpy())
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', w, '-b:a', '160k', sortie/f'scene-{i}.mp3'], check=True); w.unlink()
    print(f'scène {i} : {d:.1f} s pour {mots} mots', flush=True)
