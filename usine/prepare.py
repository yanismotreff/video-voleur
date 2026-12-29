"""Range dans un dossier tout ce qu'il faut pour dessiner une scène dans le style choisi.
   prepare.py <mode> <dossier du skill> <dossier des scènes> <numéro ou « demo »> <durée> <dossier de travail>"""
import importlib.util, json, os, re, shutil, sys
from pathlib import Path
mode, skill, src, k, dur, work = sys.argv[1], Path(sys.argv[2]), Path(sys.argv[3]), sys.argv[4], float(sys.argv[5]), Path(sys.argv[6])
S = Path(os.environ.get('SKILLS', '/tmp/skills')); sys.path.insert(0, str(S/'kit')); import anim
demo = k == 'demo'; f = src/f'{k}.{"html" if mode == "page" else "js"}'; commun = src/'commun.js'; C = commun.read_text() if commun.exists() else ''
if not demo and not f.exists(): sys.exit(f'il manque {f.name}')
if work.exists(): shutil.rmtree(work)
if mode in ('kit', 'page'):
    spec = {}
    if (skill/'build.py').exists():
        m = importlib.util.spec_from_file_location('build', skill/'build.py'); b = importlib.util.module_from_spec(m); m.loader.exec_module(b); spec = dict(b.DEFAULTS)
        if demo: spec.update({'graph': {'label': 'Abonnés', 'values': [0, 4, 9, 22, 41, 78, 100], 'final': 100, 'suffix': 'K'}, 'map-route': {'destination': 'La boulangerie', 'minutes': 12, 'distance': 2.8}}.get(skill.name, {}))
        if demo and hasattr(b, 'check'): b.check(spec)
    if demo: html = (skill/'template.html').read_text()
    elif mode == 'page': html = f.read_text()
    else:                                                       # le kit du style est gardé, seule la partie SCENE est remplacée
        T = (skill/'template.html').read_text().split('\n'); i = [n for n, l in enumerate(T) if re.match(r'^[^\w]*SCENE\b', l) and n > 200][-1] - 1
        html = '\n'.join(T[:i]) + '\n' + C + '\n' + f.read_text() + '\nwindow.__ready = true; window.__built = true;\n</script>\n</div>\n</body></html>\n'
    t = work.with_suffix('.html'); t.parent.mkdir(parents=True, exist_ok=True); t.write_text(html); anim.prepare(t, spec, dur, work, True); t.unlink()
    if C: (work/'commun.js').write_text(C)
elif mode == 'zach':
    shutil.copytree(skill/'engine', work); (work/'node_modules').symlink_to(S/'kit/node_modules')
    if C: (work/'src/commun.js').write_text(C)
    if not demo: shutil.copy(f, work/'src/shots.js')
else:
    shutil.copytree(skill/'engine/template/web', work)
    if not demo: (work/'words.js').write_text('const WORDS=[];\n'); (work/'shots.js').write_text(C + '\n' + f.read_text())
