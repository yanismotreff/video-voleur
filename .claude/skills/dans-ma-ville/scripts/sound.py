"""Bass-heavy sound for "in this town" shorts. Every sound is synthesised here from the story's shots; nothing is sampled."""
import subprocess as sp
import wave
import numpy as np

SR = 48000
T = lambda d: np.arange(int(d * SR)) / SR


def band(x, lo, hi):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); g = 1 / np.sqrt(1 + (f / max(hi, 1)) ** 8)
    if lo: g = g * np.sqrt((f / lo) ** 8 / (1 + (f / lo) ** 8))
    return np.fft.irfft(X * g, len(x))


def osc(f): return np.sin(2 * np.pi * np.cumsum(f) / SR)
def note(m): return 440 * 2 ** ((m - 69) / 12)


def read(path):
    raw = sp.run(['ffmpeg', '-v', 'error', '-i', str(path), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True, stdin=sp.DEVNULL).stdout
    a = np.frombuffer(raw, np.float32).astype(float); e = np.where(np.abs(a) > .012)[0]
    a = a[max(0, e[0] - 400):e[-1] + 1500]
    return a / np.abs(a).max()


def make(spec, voices, out):
    """spec: the prepared story (seconds). voices: [(start, samples)]. Writes an unmastered wav."""
    B = 60 / spec['bpm']; dur = spec['dur']; N = int(dur * SR); r = np.random.default_rng(5); shots = spec['shots']
    bus = {k: np.zeros((N, 2)) for k in ('mus', 'sfx', 'hit', 'vox')}; t = np.arange(N) / SR
    noise = lambda x: r.standard_normal(len(x))

    def put(b, y, at, g=1., p=0.):
        i = int(round(at * SR)); y = y[max(0, -i):]; i = max(0, i); y = y[:max(0, N - i)]
        bus[b][i:i + len(y)] += np.stack([y * g * min(1, 1 - p), y * g * min(1, 1 + p)], 1)
    ir = band(r.standard_normal(int(1.5 * SR)), 180, 5000) * np.exp(-T(1.5) / .36); ir /= np.sqrt((ir ** 2).sum())

    def rev(y, w):
        n = len(y) + len(ir); L = 1 << int(np.ceil(np.log2(n)))
        return np.pad(y, (0, len(ir))) + w * np.fft.irfft(np.fft.rfft(y, L) * np.fft.rfft(ir, L), L)[:n]

    def sub(d=1.5, f0=33, top=150, drive=2.6, dec=.34):      # dives to ~32 Hz; the drive adds harmonics so phones can play it
        x = T(d); y = osc(f0 + (top - f0) * np.exp(-x * 26)) * np.exp(-x / dec) * np.minimum(1, x / .002)
        return .62 * y + .5 * np.tanh(drive * y) / np.tanh(drive)

    def hit(at, g):
        x = T(.5); crack = band(noise(x), 900, 9000) * np.exp(-x / .035) + .6 * band(noise(x), 120, 900) * np.exp(-x / .11)
        z = T(1.9); boom = band(noise(z), 45, 320) * np.exp(-z / .42) * np.minimum(1, z / .006) * 2
        put('hit', sub(f0=36 - 4 * min(1, g), dec=.16 + .18 * g), at, g); put('hit', rev(crack, .5), at, .95 * g); put('hit', boom, at, .5 * g)

    def whoosh(at, g=.5, d=.34):
        x = T(d); n = noise(x); k = x / d; put('sfx', (band(n, 200, 900) * (1 - k) + band(n, 900, 5200) * k) * np.sin(np.pi * k) ** 2.2, at - d + .04, g)

    # ---- music: dark bed in G sharp minor; the heavy part starts on the first shot marked "drop"
    drop = next((s['t0'] for s in shots if s.get('drop')), None)
    def bell(m, d=.34):
        x = T(d); f = note(m); return band(np.sign(np.sin(2 * np.pi * f * x)) + .8 * np.sign(np.sin(2 * np.pi * f * 1.482 * x)), 350, 4200) * np.exp(-x / .1) * .5
    def pad(ms, d):
        x = T(d); return sum(np.sin(2 * np.pi * note(m) * c * x + p) / (1 + h) for m in ms for h, c in enumerate((1, 1.004, 2.003)) for p in (0, 1.3)) / len(ms) * np.minimum(1, x / .25) * np.minimum(1, (d - x) / .12)
    def bass(m, d): x = T(d); return band(np.tanh(3.2 * osc(note(m) * (1 + .5 * np.exp(-x * 40))) * np.exp(-x / (d * .9))) * np.minimum(1, (d - x) / .02), 48, 2200)
    tick = lambda d, lo, hi, k: band(r.standard_normal(int(d * SR)), lo, hi) * np.exp(-T(d) / k)
    Q = [68, None, 71, 68, None, 66, 68, None]; M = [68, 71, 68, 75, 73, 71, 68, 66, 68, 71, 68, 78, 75, 73, 71, 73]
    for b in range(int(np.ceil(dur / B))):
        at = b * B; heavy = drop is not None and at >= drop - 1e-3; i = b - round(drop / B) if heavy else b
        if i % 4 == 0: put('mus', pad((44, 56, 59, 63), 4 * B - .02), at, .2 if heavy else .16)
        if heavy:
            for j in range(4):
                m = M[(i * 4 + j) % 16]; put('mus', bell(m), at + j * B / 4, .5, .3 * (-1) ** j); put('mus', bell(m + 12, .2), at + j * B / 4, .16, -.3 * (-1) ** j); put('mus', tick(.05, 6000, 15000, .012), at + j * B / 4, .2 if j % 2 else .11, .2)
            if i % 2: put('mus', rev(tick(.2, 900, 8000, .05), .4), at, .6)
            for o, m in {0: ((0, 32), (.75, 32)), 1: ((.5, 35),), 2: ((0, 28), (.75, 28)), 3: ((.5, 27),)}[i % 4]: put('mus', bass(m, .5 * B), at + o * B, .27)
        else:
            for j in range(2):
                m = Q[(i * 2 + j) % 8]
                if m: put('mus', bell(m), at + j * B / 2, .3, .25 * (-1) ** j)
            if i % 2 == 0: put('mus', bass(32, .4 * B), at, .16)
            put('mus', osc(np.full(int(.05 * SR), 190.)) * np.exp(-T(.05) / .012), at + B / 2, .16)
    # ---- effects tied to the shots
    gate = np.ones(N); sg = np.ones(N)
    for n, s in enumerate(shots):
        a, L = s['t0'], s['len']; fx = set(s.get('fx', [])) | set(s.get('sfx', []))
        if s.get('hit'): hit(a, s['hit'])
        if a and (s.get('hit') or 'whoosh' in fx or 'whip' in fx): whoosh(a)
        if 'steps' in fx:
            for i in range(int((L - .1) / .33)): put('sfx', sub(.16, 70, 160, 1.5, .04), a + .05 + i * .33, .2, .4 * (-1) ** i)
        if 'rumble' in fx or 'dark' in fx: x = T(L); put('sfx', osc(44 + 5 * np.sin(2 * np.pi * .9 * x)) * np.sin(np.pi * x / L) ** .8 + .5 * band(noise(x), 40, 180) * np.sin(np.pi * x / L), a, .22)
        if 'glow' in fx or 'aura' in fx: x = T(L); put('sfx', (osc(110 + 3 * np.sin(2 * np.pi * 7 * x)) + .6 * osc(221 + 5 * np.sin(2 * np.pi * 9 * x))) * (.7 + .3 * np.sin(2 * np.pi * 17 * x)) * np.minimum(1, x / .1) * np.minimum(1, (L - x) / .1), a, .08)
        if 'debris' in fx or 'shock' in fx:
            for i in range(9): put('sfx', sub(.14, 80 + r.random() * 80, 260, 1.5, .035), a + .45 + r.random() * .9, .16, r.random() - .5)
        if 'sparkle' in fx:
            for i, m in enumerate((92, 95, 99, 104)): put('sfx', osc(np.full(int(.5 * SR), note(m))) * np.exp(-T(.5) / .12), a + .15 + i * .06, .07, (i - 1.5) * .3)
        g = s.get('gap', 0); e = a + L
        if 'riser' in fx: d = min(1.6, L - g - .05); x = T(d); put('sfx', (band(noise(x), 500, 7000) * .5 + osc(90 + 520 * (x / d) ** 3) * .35) * (x / d) ** 3, e - g - d, .34)
        if g: gate[(t >= e - g) & (t < e)] = 0; k = (t >= e - g - .05) & (t < e - g); gate[k] = (e - g - t[k]) / .05; sg[(t >= e - g) & (t < e)] = 0
    for at, a in voices:
        a = np.tanh(1.5 * (band(a, 70, 14000) + .35 * band(a, 70, 190))) * .72; put('vox', rev(a, .12), at)
    duck = np.ones(N)
    for h, g in spec['hits']: k = t >= h; duck[k] *= 1 - min(.8, .75 * g) * np.exp(-(t[k] - h) / .16)
    v = np.convolve(np.abs(bus['vox']).max(1)[::480], np.ones(12) / 12, 'same'); vd = 1 - .6 * np.clip(np.interp(t, np.arange(len(v)) * .01, v) * 6, 0, 1)
    hg = np.where(gate < 1, gate, 1)                         # the hit's tail also stops for the silence
    mix = bus['mus'] * (gate * duck * vd)[:, None] * .9 + bus['sfx'] * (sg * (.5 + .5 * duck))[:, None] + bus['hit'] * hg[:, None] * .72 + bus['vox'] * (.85 * sg)[:, None]
    mix *= np.minimum(1, (dur - t) / .12)[:, None]; mix = np.tanh(mix * 1.25) * .9
    with wave.open(str(out), 'w') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32000).astype(np.int16).tobytes())
