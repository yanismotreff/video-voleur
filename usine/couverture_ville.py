"""La couverture : le héros vu d'en bas, avec le titre. couverture_ville.py <dossier de l'histoire> <image.png>"""
import json, shutil, subprocess, sys, tempfile
from pathlib import Path
R = Path(__file__).resolve().parent.parent; D = Path(sys.argv[1]); F = json.loads((D/'film.json').read_text()); K = json.loads((D/'tiktok.json').read_text()); W = Path(tempfile.mkdtemp())
F['shots'] = [{'beats': 4, 'cam': 'low', 'fx': ['aura'], 'caption': '\n'.join(K['lignes']).upper(), 'cast': [{'who': K['heros'], 'pose': 'cheer', 'face': 'yell2'}]}]
(W/'couverture.json').write_text(json.dumps(F, ensure_ascii=False)); subprocess.run([sys.executable, str(R/'.claude/skills/dans-ma-ville/scripts/video.py'), str(W/'couverture.json'), '--photos'], check=True); shutil.copy(W/'.travail/couverture/photos/s000.png', sys.argv[2])
