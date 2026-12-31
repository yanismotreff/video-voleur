"""Fabrique la voix d'un épisode et note quand chaque mot est dit.   python usine/voix.py series/ma-serie/ep1 [elevenlabs|gratuite|clonee]
Écrit voix1.mp3, voix2.mp3… (silences raccourcis à moins d'un quart de seconde) et temps.json."""
import base64, json, os, re, subprocess, sys, urllib.error, urllib.request
from pathlib import Path
import numpy as np
E = Path(sys.argv[1]).resolve(); mode = sys.argv[2] if len(sys.argv) > 2 else 'elevenlabs'; H = json.loads((E/'histoire.json').read_text()); SR = 44100; API = 'https://api.elevenlabs.io/v1'
VITESSE, PAUSE = .94, .45                                                         # ma voix : un peu ralentie, avec une vraie pause entre les phrases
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
def par_phrase(dire, pause=.2):                                                              # une phrase à la fois ; dire(texte) -> son, fréquence
    for k, s in enumerate(H['scenes'], 1):
        A, W, t = [], [], 0
        for p in s['plans']:
            x, sr = dire(re.sub(r'[«»]', '', p['dit']))
            on = np.flatnonzero(np.abs(x) > .02); x = x[max(0, on[0]-int(.03*sr)):on[-1]+int(.06*sr)]; x = np.interp(np.arange(0, len(x), sr/SR), np.arange(len(x)), x).astype(np.float32); d = len(x)/SR; M = mots(p['dit']); q = np.cumsum([0]+[len(re.sub(r'\W', '', m))+1.2 for m in M]); q = q/q[-1]*d
            W += [[t+q[i], t+q[i+1], m] for i, m in enumerate(M)]; A += [x, np.zeros(int(pause*SR), np.float32)]; t += d + int(pause*SR)/SR
        yield k, np.concatenate(A), W
def gratuite():
    from piper import PiperVoice
    import wave, io
    v = PiperVoice.load(os.environ['PIPER_VOIX'])
    def dire(txt):
        b = io.BytesIO(); w = wave.open(b, 'wb'); v.synthesize_wav(txt, w); w.close(); b.seek(0); w = wave.open(b); return np.frombuffer(w.readframes(w.getnframes()), '<i2').astype(np.float32)/32768, w.getframerate()
    yield from par_phrase(dire)
def clonee():                                                                     # ma voix (MA_VOIX = un wav hors du dépôt), nettoyée, copiée par Pocket TTS, puis finie comme en studio
    import difflib
    import studio
    from faster_whisper import WhisperModel
    from num2words import num2words
    from pocket_tts import TTSModel
    vit, temps, gaite, demi = {'1': (.96, (.3, .5), .3, 0), '2': (1.0, (.5, .7), .8, .7), '3': (1.04, (.6, .8), 1.2, 1.6)}.get(os.environ.setdefault('TON', '2' if H.get('format') == 'canard' else ''), (VITESSE, (.3, .5), 0, 0))   # TON : 1 naturel, 2 joyeux, 3 très joyeux
    m = TTSModel.load_model(language='french', sampler_decode_steps=4); sr = m.sample_rate
    if not m.has_voice_cloning: stop('Le modèle de clonage est refusé : accepte les conditions sur https://huggingface.co/kyutai/pocket-tts avec le compte du HF_TOKEN.')
    ref = studio.nettoie(Path(os.environ['MA_VOIX']), sr); ref = studio.vivant(ref) if os.environ.get('TON') in ('2', '3') else ref; etat = m.get_state_for_audio_prompt(ref); oreille = WhisperModel('small', device='cpu', compute_type='int8'); chiffres = lambda s: re.sub(r'\d+(?:[\s\u202f\u00a0.]\d{3})*', lambda c: num2words(int(re.sub(r'\D', '', c[0])), lang='fr'), s); net = lambda s: re.sub(r'\W', '', chiffres(s.lower().replace('€', ' euros'))); notes, P = [], []
    def dire(txt):                                                                # jusqu'à 10 lectures, réécoutées par un logiciel ; parmi les bien dites (3 suffisent), on garde la plus pure
        L, n = [], len(txt.split())
        for i in range(10):
            m.temp = temps[i % 2]; x = m.generate_audio(etat, txt).numpy().astype(np.float32); x = x/max(float(np.abs(x).max()), 1e-6)*.8; d = len(x)/sr
            y = np.interp(np.arange(0, len(x), sr/16000), np.arange(len(x)), x).astype(np.float32); lu = ' '.join(s.text for s in oreille.transcribe(y, language='fr', beam_size=5)[0]).strip()
            note = difflib.SequenceMatcher(None, net(txt), net(lu), autojunk=False).ratio() - (.3 if d > n*.7+2 else 0); p, sauts = studio.purete(x, sr); hh, va = studio.hauteur(x, sr) if gaite else (0, 0); L.append((note, p - 20*sauts + gaite*(hh + min(va, 5)), p, x, lu))
            if sum(l[0] > .97 for l in L) >= 3: break
        h = min(.97, max(l[0] for l in L)); b = max((l for l in L if l[0] >= h), key=lambda l: l[1]); notes.append(b[0]); P.append(b[2])
        print(f'{b[0]:.2f}  pureté {b[2]:.1f}  {txt}' + ('' if b[0] > .93 else f'   [entendu : {b[4]}]'), flush=True); return studio.finit(b[3], sr, vit, demi), studio.SORTIE
    yield from par_phrase(dire, PAUSE)
    print(f'ressemblance avec le texte : {np.mean(notes):.2f} en moyenne, {min(notes):.2f} au pire ; pureté {np.mean(P):.1f} dB en moyenne')
    if np.mean(notes) < .8: stop('La voix clonée ne dit pas assez clairement le texte.')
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
    if [t['texte'] for t in T.values()] == texte and all((E/f'voix{k}.mp3').exists() for k in T): print('La voix est déjà faite.'); sys.exit()
T = {}
for k, x, W in {'elevenlabs': eleven, 'gratuite': gratuite, 'clonee': clonee}[mode]():
    x, W = resserre(x, W, PAUSE if mode == 'clonee' else .2); x = x*min(1, .89/np.abs(x).max()) if mode == 'clonee' else x/np.abs(x).max()*.89; f = E/f'voix{k}.mp3'; subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', '192k', str(f)], input=(x*32767).astype('<i2').tobytes(), check=True)
    ph, i = [], 0
    for p in H['scenes'][k-1]['plans']: m = W[i:i+len(mots(p['dit']))]; i += len(m); ph.append({'t0': m[0][0], 't1': m[-1][1], 'mots': m})
    assert i == len(W); d = round(len(x)/SR, 3); T[k] = {'texte': texte[k-1], 'fin': d, 'phrases': ph}; print(f'scène {k} : {d:.1f} s')
(E/'temps.json').write_text(json.dumps(T, ensure_ascii=False)); print(f"total : {sum(t['fin'] for t in T.values()):.1f} s")
