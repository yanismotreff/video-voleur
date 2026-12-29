# Écrit ce que dit un son, mot par mot.   python studio/ecoute.py episode2   -> episode2/mots.json et episode2/entendu.txt
import json, os, subprocess, sys
import numpy as np
from pathlib import Path
from faster_whisper import WhisperModel
R = Path(__file__).resolve().parents[1]; ep = sys.argv[1]; sons = sorted((R/'voix'/ep).glob('*.mp3'))
if not sons: sys.exit(f"Il n'y a aucun son dans voix/{ep}/")
m = WhisperModel(os.environ.get('MODELE', 'large-v3-turbo'), device='cpu', compute_type='int8'); tout, lignes = [], []
for f in sons:
    S, _ = m.transcribe(np.frombuffer(subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-i', str(f), '-f', 's16le', '-ac', '1', '-ar', '16000', '-'], capture_output=True, check=True).stdout, '<i2').astype(np.float32) / 32768, language='fr', word_timestamps=True, beam_size=5, initial_prompt='Préfet, mon chat. Le brigadier Ficelle. Madame Miche. Monsieur Virgule. Le canard.')
    lignes.append(f'{f.name}'); mots = []
    for s in S: lignes.append(f'{s.start:6.2f} > {s.end:6.2f}  {s.text.strip()}'); mots += [{'m': w.word, 'a': round(float(w.start), 2), 'b': round(float(w.end), 2), 'p': round(float(w.probability), 2)} for w in s.words]
    tout.append({'fichier': str(f.relative_to(R)), 'mots': mots})
(R/ep).mkdir(exist_ok=True); (R/ep/'mots.json').write_text(json.dumps(tout, ensure_ascii=False), encoding='utf-8'); T = '\n'.join(lignes); (R/ep/'entendu.txt').write_text(T, encoding='utf-8'); print(T)
if os.environ.get('GITHUB_STEP_SUMMARY'): open(os.environ['GITHUB_STEP_SUMMARY'], 'a', encoding='utf-8').write(f'## Ce que dit la voix ({ep})\n\n```\n{T}\n```\n')
