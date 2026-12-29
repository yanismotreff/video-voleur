"""Fabrique la voix d'un épisode et note quand chaque mot est dit.   python studio/voix.py 3 [elevenlabs|gratuite|enregistree]
Écrit episodeN/voix1.mp3 à voix6.mp3 (silences raccourcis à moins d'un quart de seconde), temps.json et voix.json."""
import base64, json, os, re, subprocess, sys, urllib.error, urllib.request
from pathlib import Path
import numpy as np
R = Path(__file__).resolve().parents[1]; n = int(sys.argv[1]); mode = sys.argv[2] if len(sys.argv) > 2 else 'elevenlabs'; E = R/f'episode{n}'; H = json.loads((E/'histoire.json').read_text()); SR = 44100; API = 'https://api.elevenlabs.io/v1'
def stop(m): print(f'::error::{m}'); sys.exit(1)
def mots(txt):                                                                    # les signes seuls (« ? ! : ») restent collés au mot voisin
    L = []; av = ''
    for m in txt.split():
        if not re.search(r'\w', m):
            if m == '«': av = '« '
            elif L: L[-1] += ' ' + m
        else: L.append(av + m); av = ''
    return L
def lis(f, a=0, d=None):
    o = subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-ss', str(a), *(['-t', str(d)] if d else []), '-i', str(f), '-f', 's16le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout; return np.frombuffer(o, '<i2').astype(np.float32)/32768
def appel(chemin, corps=None):
    q = urllib.request.Request(API + chemin, data=json.dumps(corps).encode() if corps else None, headers={'xi-api-key': os.environ['ELEVENLABS_API_KEY'].strip(), 'content-type': 'application/json'})
    try:
        with urllib.request.urlopen(q, timeout=180) as r: return json.loads(r.read())
    except urllib.error.HTTPError as e: raise RuntimeError(f'{e.code} {e.read().decode(errors="ignore")[:400]}')
def eleven():
    if not os.environ.get('ELEVENLABS_API_KEY', '').strip(): stop('Il manque le secret ELEVENLABS_API_KEY.')
    vid = os.environ.get('ELEVENLABS_VOICE_ID', '').strip(); nom = os.environ.get('ELEVENLABS_VOIX', '').strip() or 'Maxime'
    if not vid:
        try: V = appel('/voices')['voices']
        except RuntimeError as e: stop(f"ElevenLabs refuse la clé pour lire tes voix (il faut l'autorisation « Voices : Read ») : {e}")
        ok = [v for v in V if v['name'].lower().startswith(nom.lower())]
        if not ok: stop(f"La voix « {nom} » n'est pas dans tes voix ElevenLabs. Ajoute-la à « My Voices », ou change la variable ELEVENLABS_VOIX. Voix trouvées : {', '.join(v['name'] for v in V)[:500]}")
        vid = ok[0]['voice_id']; print('voix :', ok[0]['name'])
    choix = [('dialogue', 'eleven_v4'), ('tts', 'eleven_multilingual_v2')]; memo = E/'.modele'
    if memo.exists(): choix = [c for c in choix if c[1] == memo.read_text()] or choix
    def dire(txt):
        for i, (genre, modele) in enumerate(list(choix)):
            try:
                if genre == 'dialogue': r = appel('/text-to-dialogue/with-timestamps?output_format=mp3_44100_128', {'inputs': [{'text': txt, 'voice_id': vid}], 'model_id': modele, 'language_code': 'fr', 'settings': {'stability': .5}})
                else: r = appel(f'/text-to-speech/{vid}/with-timestamps?output_format=mp3_44100_128', {'text': txt, 'model_id': modele, 'voice_settings': {'stability': .5, 'similarity_boost': .75}})
                al = r.get('alignment') or {}; assert ''.join(al.get('characters', [])) == txt, 'les temps des mots ne correspondent pas au texte'; choix[:] = [(genre, modele)]; memo.write_text(modele); return r, al
            except (RuntimeError, AssertionError) as e:
                m = str(e); print(modele, ':', m)
                if 'quota' in m or 'credit' in m.lower(): stop("Il ne reste plus assez de crédits ElevenLabs. L'histoire est gardée : la fabrication reprendra au prochain lancement.")
                if m.startswith('401') or 'missing_permissions' in m: stop(f'ElevenLabs refuse la clé : {m}')
                if i == len(choix) - 1: stop(f"ElevenLabs n'a pas pu faire la voix : {m}")
    for k, s in enumerate(H['scenes'], 1):
        txt = ' '.join(p['dit'] for p in s['plans']); r, al = dire(txt); f = E/'.brut.mp3'; f.write_bytes(base64.b64decode(r['audio_base64'])); a, b = al['character_start_times_seconds'], al['character_end_times_seconds']; W = []; i = 0
        for m in mots(txt):
            brut = m.split(); d = txt.index(brut[0], i); i = d
            for x in brut: i = txt.index(x, i) + len(x)
            W.append([a[d], b[i-1], m])
        yield k, lis(f), W; f.unlink()
def gratuite():
    from piper import PiperVoice
    import wave, io
    v = PiperVoice.load(os.environ['PIPER_VOIX'])
    for k, s in enumerate(H['scenes'], 1):
        A, W, t = [], [], 0
        for p in s['plans']:
            b = io.BytesIO(); w = wave.open(b, 'wb'); v.synthesize_wav(re.sub(r'[«»]', '', p['dit']), w); w.close(); b.seek(0); w = wave.open(b); sr = w.getframerate(); x = np.frombuffer(w.readframes(w.getnframes()), '<i2').astype(np.float32)/32768
            on = np.flatnonzero(np.abs(x) > .02); x = x[max(0, on[0]-int(.03*sr)):on[-1]+int(.06*sr)]; x = np.interp(np.arange(0, len(x), sr/SR), np.arange(len(x)), x).astype(np.float32); d = len(x)/SR; M = mots(p['dit']); q = np.cumsum([0]+[len(re.sub(r'\W', '', m))+1.2 for m in M]); q = q/q[-1]*d
            W += [[t+q[i], t+q[i+1], m] for i, m in enumerate(M)]; A += [x, np.zeros(int(.2*SR), np.float32)]; t += d + int(.2*SR)/SR
        yield k, np.concatenate(A), W
def enregistree():                                                               # une voix enregistrée à la main, déjà écoutée par studio/ecoute.py (mots.json)
    M = json.loads((E/'mots.json').read_text())[0]; f = R/M['fichier']; J = []
    for w in M['mots']:
        if J and (not w['m'].startswith(' ') or not re.search(r'\w', w['m'])): J[-1][1] = w['b']; J[-1][2] += w['m'].strip()
        else: J.append([w['a'], w['b'], w['m'].strip()])
    L = [mots(' '.join(p['dit'] for p in s['plans'])) for s in H['scenes']]; assert sum(map(len, L)) == len(J), (sum(map(len, L)), len(J)); net = lambda x: re.sub(r'\W', '', x).lower()[:3]; X = lis(f); i = 0
    for k, l in enumerate(L, 1):
        for a, b in zip(l, J[i:]):
            if net(a) != net(b[2]): print('  à vérifier :', a, '/', b[2])
        a = max(0, J[i][0]-.12); fin = min(len(X)/SR, (J[i+len(l)][0]-.05) if i+len(l) < len(J) else len(X)/SR); yield k, X[int(a*SR):int(fin*SR)], [[u-a, v-a, m] for (u, v, _), m in zip(J[i:], l)]; i += len(l)
def resserre(x, W, garde=.2):                                                    # coupe le début et la fin, et raccourcit les silences trop longs
    p = int(.01*SR); N = len(x)//p; e = np.sqrt((x[:N*p].reshape(N, p)**2).mean(1)+1e-12); seuil = np.percentile(e, 95)*10**(-30/20); on = np.flatnonzero(e > seuil); a, b = max(0, on[0]-4), min(N, on[-1]+9); C = [(0, a)]; i = a
    while i < b:
        if e[i] <= seuil:
            j = i
            while j < b and e[j] <= seuil: j += 1
            if (j-i)*.01 > garde+.03 and j < b: h = int(garde*50); C.append((i+h, j-(int(garde*100)-h)))
            i = j
        else: i += 1
    G = []; d = 0
    for u, v in C + [(b, N)]: G.append(x[d*p:u*p].copy()); d = v
    G = [g for g in G if len(g)]; r = 220
    for g in G:
        if len(g) > 2*r: g[:r] *= np.linspace(0, 1, r); g[-r:] *= np.linspace(1, 0, r)
    neuf = lambda t: t - sum(min(max(t-u*.01, 0), (v-u)*.01) for u, v in C); return np.concatenate(G), [[round(neuf(s), 3), round(neuf(f), 3), m] for s, f, m in W]
texte = [' '.join(p['dit'] for p in s['plans']) for s in H['scenes']]
if (E/'temps.json').exists():
    T = json.loads((E/'temps.json').read_text())
    if [T[str(k)]['texte'] for k in range(1, 7)] == texte and all((E/f'voix{k}.mp3').exists() for k in range(1, 7)): print('La voix est déjà faite.'); sys.exit()
T, V = {}, {}
for k, x, W in {'elevenlabs': eleven, 'gratuite': gratuite, 'enregistree': enregistree}['enregistree' if H.get('voix') == 'enregistree' else mode]():
    x, W = resserre(x, W); x = x/np.abs(x).max()*.89; f = E/f'voix{k}.mp3'; subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', '128k', str(f)], input=(x*32767).astype('<i2').tobytes(), check=True)
    ph, i = [], 0
    for p in H['scenes'][k-1]['plans']: m = W[i:i+len(mots(p['dit']))]; i += len(m); ph.append({'t0': m[0][0], 't1': m[-1][1], 'mots': m})
    assert i == len(W); d = round(len(x)/SR, 3); T[k] = {'texte': texte[k-1], 'fin': d, 'phrases': ph}; V[k] = {'fichier': f'episode{n}/voix{k}.mp3', 'debut': 0, 'fin': d}; print(f'scène {k} : {d:.1f} s')
(E/'temps.json').write_text(json.dumps(T, ensure_ascii=False)); (E/'voix.json').write_text(json.dumps(V, indent=1)); print(f"total : {sum(v['fin'] for v in V.values()):.1f} s")
