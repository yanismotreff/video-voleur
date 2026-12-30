"""Vérifie qu'un nouvel enregistrement est bien fait par la personne elle-même avant de le copier.
   python usine/meme_voix.py <modele.onnx> <ma-voix.wav> <nouveau.wav> [voix refusées .wav…]      (wav 16 kHz mono)
Accepté si la voix ressemble nettement à « ma-voix », ou si la personne lit mot pour mot le texte d'accord ci-dessous
(écrit pour elle, donc introuvable ailleurs) et que ce n'est pas clairement une voix refusée. La note seule baisse beaucoup quand on change de ton.
N'écrit que des notes dans le journal (il est public), jamais ce qui est dit."""
import difflib, re, sys, wave
import numpy as np, sherpa_onnx
from faster_whisper import WhisperModel
TEXTE = "C'est Yanis, j'enregistre ma voix pour mes vidéos. Cet homme n'a plus rien. Pas de maison, pas d'argent, pas d'amis ! Mais ce matin, il trouve une vieille clé dans la rue. Et cette clé va changer toute sa vie ! Tu veux savoir ce qu'elle ouvre ? Attends, parce que personne n'est prêt pour la suite !"
ex = sherpa_onnx.SpeakerEmbeddingExtractor(sherpa_onnx.SpeakerEmbeddingExtractorConfig(model=sys.argv[1], num_threads=4))
def lis(f): w = wave.open(f); return np.frombuffer(w.readframes(w.getnframes()), '<i2').astype(np.float32)/32768
def empreinte(x): s = ex.create_stream(); s.accept_waveform(16000, x); s.input_finished(); e = np.array(ex.compute(s)); return e/np.linalg.norm(e)
def morceaux(x, n=15*16000): return [empreinte(x[i:i+n]) for i in range(0, max(1, len(x)-n+1), n)]
moi, neuf = lis(sys.argv[2]), lis(sys.argv[3]); a, b = empreinte(moi), empreinte(neuf); h = len(moi)//2; h2 = len(neuf)//2
print(f'ma-voix, début contre fin : {empreinte(moi[:h]) @ empreinte(moi[h:]):.2f}'); print(f'nouveau, début contre fin : {empreinte(neuf[:h2]) @ empreinte(neuf[h2:]):.2f}')
r = float(a @ b); print(f'nouveau contre ma-voix : {r:.2f}'); autre = 0.
for i, f in enumerate(sys.argv[4:], 1):
    M = morceaux(lis(f)); n = max(float(m @ b) for m in M); autre = max(autre, n); print(f'nouveau contre voix refusée {i} : {n:.2f}   (ma-voix contre voix refusée {i} : {max(float(m @ a) for m in M):.2f})')
net = lambda s: re.sub(r'\W', '', s.lower()); lu = ' '.join(s.text for s in WhisperModel('small', device='cpu', compute_type='int8').transcribe(neuf, language='fr', beam_size=5)[0])
t = difflib.SequenceMatcher(None, net(TEXTE), net(lu), autojunk=False).ratio(); intro = difflib.SequenceMatcher(None, net(TEXTE)[:45], net(lu)[:45], autojunk=False).ratio()
print(f"nouveau, texte d'accord lu : {t:.2f}   (première phrase : {intro:.2f})")
if not (r >= .5 and r >= autre + .15 or t >= .95 and intro >= .9 and autre < .6): sys.exit("::error::Rien ne prouve que c'est la bonne personne : la démo n'est pas faite.")
print('Enregistrement accepté : la démo peut être faite.')
