"""Vérifie qu'un nouvel enregistrement est bien la même voix que « ma-voix » avant de la copier.
   python usine/meme_voix.py <modele.onnx> <ma-voix.wav> <nouveau.wav> [autre.wav à écarter]      (wav 16 kHz mono)
N'écrit que des notes de ressemblance dans le journal (il est public), jamais ce qui est dit."""
import sys, wave
import numpy as np, sherpa_onnx
ex = sherpa_onnx.SpeakerEmbeddingExtractor(sherpa_onnx.SpeakerEmbeddingExtractorConfig(model=sys.argv[1], num_threads=4))
def lis(f): w = wave.open(f); return np.frombuffer(w.readframes(w.getnframes()), '<i2').astype(np.float32)/32768
def empreinte(x): s = ex.create_stream(); s.accept_waveform(16000, x); s.input_finished(); e = np.array(ex.compute(s)); return e/np.linalg.norm(e)
moi, neuf = lis(sys.argv[2]), lis(sys.argv[3]); a, b = empreinte(moi), empreinte(neuf); h = len(moi)//2; h2 = len(neuf)//2
print(f'ma-voix, début contre fin : {empreinte(moi[:h]) @ empreinte(moi[h:]):.2f}'); print(f'nouveau, début contre fin : {empreinte(neuf[:h2]) @ empreinte(neuf[h2:]):.2f}')
r = float(a @ b); print(f'nouveau contre ma-voix : {r:.2f}'); autre = 0.
if len(sys.argv) > 4:
    t = lis(sys.argv[4]); M = [empreinte(t[i:i+15*16000]) for i in range(0, len(t)-15*16000, 15*16000)]
    autre = max(float(m @ b) for m in M); print(f'nouveau contre voix-off : {autre:.2f}   (ma-voix contre voix-off : {max(float(m @ a) for m in M):.2f})')
if r < .5 or r < autre + .15: sys.exit('::error::Pas assez de ressemblance avec « ma-voix » : la démo n\'est pas faite.')
print('Même voix : la démo peut être faite.')
