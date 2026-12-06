"""Génère les effets sonores et la nappe musicale originale (synthèse numpy, aucun sample externe).
Usage : python3 tools/make_audio.py  -> public/sfx/*.wav, public/music/bed.wav
"""
import numpy as np, wave, os
SR = 44100
OUT = os.path.join(os.path.dirname(__file__), '..', 'public')
rng = np.random.default_rng(7)

def save(name, x, stereo=False):
    x = np.asarray(x, dtype=np.float64)
    peak = np.max(np.abs(x)) or 1
    x = x / peak * 0.89
    if x.ndim == 1:
        x = np.stack([x, x], 1)
    d = os.path.join(OUT, os.path.dirname(name))
    os.makedirs(d, exist_ok=True)
    with wave.open(os.path.join(OUT, name), 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((x * 32767).astype('<i2').tobytes())

def t(d): return np.arange(int(SR * d)) / SR
def env(n, a, r):
    e = np.ones(n); A = int(SR * a); R = int(SR * r)
    if A: e[:A] = np.linspace(0, 1, A)
    if R: e[-R:] *= np.linspace(1, 0, R) ** 2
    return e
def lp(x, k):  # passe-bas simple (moyenne glissante)
    return np.convolve(x, np.ones(k) / k, mode='same')

# whoosh / transition aérienne : bruit filtré qui monte puis redescend
d = 0.7; n = rng.standard_normal(int(SR * d))
sweep = np.concatenate([lp(n[i:i + 2205], int(30 - 26 * np.sin(np.pi * i / len(n)))) for i in range(0, len(n), 2205)])[:len(n)]
save('sfx/whoosh.wav', sweep * np.sin(np.pi * t(d) / d) ** 2)

# impact grave
tt = t(1.2); f = 80 * np.exp(-tt * 3) + 38
save('sfx/impact.wav', np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 4) + 0.3 * lp(rng.standard_normal(len(tt)), 8) * np.exp(-tt * 25))

# pièces : petits « ting » métalliques
coins = np.zeros(int(SR * 0.9))
for k in range(6):
    s0 = int(SR * (0.05 + k * 0.11 + rng.uniform(0, 0.03))); tt = t(0.35)
    fr = rng.uniform(2600, 4200)
    tone = (np.sin(2 * np.pi * fr * tt) + 0.5 * np.sin(2 * np.pi * fr * 2.76 * tt)) * np.exp(-tt * 18)
    coins[s0:s0 + len(tt)] += tone[: len(coins) - s0] * rng.uniform(0.5, 1)
save('sfx/coins.wav', coins)

# tic de compteur (une impulsion courte)
tt = t(0.05); save('sfx/tick.wav', np.sin(2 * np.pi * 1800 * tt) * np.exp(-tt * 120))

# compteur rapide (série de tics)
cnt = np.zeros(int(SR * 1.2))
for k in range(22):
    s0 = int(SR * 0.05 * k * (1 + k * 0.01)); tt = t(0.03)
    if s0 + len(tt) < len(cnt): cnt[s0:s0 + len(tt)] += np.sin(2 * np.pi * (1500 + k * 20) * tt) * np.exp(-tt * 150)
save('sfx/counter.wav', cnt)

# impulsion électronique douce
tt = t(0.35); save('sfx/pulse.wav', (np.sin(2 * np.pi * 660 * tt) + 0.4 * np.sin(2 * np.pi * 990 * tt)) * np.exp(-tt * 12) * env(len(tt), 0.005, 0.05))

# ping GPS
tt = t(0.6); save('sfx/gps.wav', np.sin(2 * np.pi * 1320 * tt) * np.exp(-tt * 7) + 0.6 * np.sin(2 * np.pi * 1760 * tt) * np.exp(-tt * 9) * (tt > 0.12))

# clés + porte
keys = np.zeros(int(SR * 1.0))
for k in range(9):
    s0 = int(SR * rng.uniform(0, 0.35)); tt = t(0.2)
    keys[s0:s0 + len(tt)] += np.sin(2 * np.pi * rng.uniform(3000, 6000) * tt) * np.exp(-tt * 30) * 0.6
tt = t(0.35); s0 = int(SR * 0.55)
keys[s0:s0 + len(tt)] += lp(rng.standard_normal(len(tt)), 40) * np.exp(-tt * 10) * 3 + np.sin(2 * np.pi * 120 * tt) * np.exp(-tt * 14)
save('sfx/keys.wav', keys)

# caisse enregistreuse : « ding »
tt = t(0.9); save('sfx/register.wav', (np.sin(2 * np.pi * 2093 * tt) + 0.5 * np.sin(2 * np.pi * 4186 * tt)) * np.exp(-tt * 5))

# passage de train
d = 2.2; tt = t(d); nn = lp(rng.standard_normal(len(tt)), 25)
rumble = nn * np.sin(np.pi * tt / d) ** 2 * (1 + 0.5 * np.sign(np.sin(2 * np.pi * 7 * tt)))
save('sfx/train.wav', rumble)

# sonnette de vélo
tt = t(0.8); bell = np.zeros(len(tt))
for s in (0, 0.18):
    m = tt >= s; tb = tt[m] - s
    bell[m] += (np.sin(2 * np.pi * 2400 * tb) + 0.6 * np.sin(2 * np.pi * 3550 * tb)) * np.exp(-tb * 9)
save('sfx/bell.wav', bell)

# wok / grésillement
tt = t(2.0); save('sfx/sizzle.wav', (rng.standard_normal(len(tt)) - lp(rng.standard_normal(len(tt)), 3)) * (0.6 + 0.4 * np.sin(2 * np.pi * 3 * tt)) * env(len(tt), 0.2, 0.5))

# klaxons lointains (trafic)
tt = t(1.4); hk = np.zeros(len(tt))
for s, f0 in ((0.0, 420), (0.5, 380), (0.9, 450)):
    m = (tt >= s) & (tt < s + 0.3); tb = tt[m] - s
    hk[m] += np.sign(np.sin(2 * np.pi * f0 * tb)) * 0.3 * env(m.sum(), 0.01, 0.05)
save('sfx/horns.wav', lp(hk, 6))

# signature sonore de la série : arpège montant + accord
d = 3.0; tt = t(d); sig = np.zeros(len(tt))
notes = [523.25, 659.25, 783.99, 1046.5]
for i, f0 in enumerate(notes):
    s = i * 0.12; m = tt >= s; tb = tt[m] - s
    sig[m] += (np.sin(2 * np.pi * f0 * tb) + 0.3 * np.sin(2 * np.pi * 2 * f0 * tb)) * np.exp(-tb * (2.2 if i == 3 else 5))
for f0 in (261.63, 329.63, 392.0):
    m = tt >= 0.48; tb = tt[m] - 0.48
    sig[m] += 0.5 * np.sin(2 * np.pi * f0 * tb) * np.exp(-tb * 1.2)
save('sfx/signature.wav', sig)

# ── nappe musicale (≈ 96 s, 100 BPM), chaleureuse et discrète ──
bpm = 100; beat = 60 / bpm; D = 96.0; N = int(SR * D); tt = np.arange(N) / SR
mus = np.zeros((N, 2))
prog_ = [(220.0, 261.63, 329.63), (174.61, 220.0, 261.63), (261.63, 329.63, 392.0), (196.0, 246.94, 293.66)]  # Am F C G
bar = beat * 4
for b in range(int(D / bar) + 1):
    chord = prog_[b % 4]; s = int(b * bar * SR); e = min(N, int((b + 1) * bar * SR))
    if s >= N: break
    tb = tt[s:e] - tt[s]
    pad = sum(np.sin(2 * np.pi * f * tb + k) + 0.3 * np.sin(2 * np.pi * f * 1.003 * tb) for k, f in enumerate(chord)) / 3
    pad *= env(e - s, 0.4, 0.4)
    mus[s:e, 0] += pad * 0.5; mus[s:e, 1] += pad * 0.5
    # basse
    bass = np.sin(2 * np.pi * chord[0] / 2 * tb) * (0.6 + 0.4 * np.cos(2 * np.pi * tb / beat))
    mus[s:e] += (bass * 0.35)[:, None]
    # petites notes pincées (marimba) sur les croches
    for k in range(8):
        ps = s + int(k * beat / 2 * SR)
        if ps >= e or (k % 3 == 2): continue
        f = chord[(k * 2) % 3] * 2; tp = np.arange(min(int(0.4 * SR), N - ps)) / SR
        note = np.sin(2 * np.pi * f * tp) * np.exp(-tp * 12) * 0.25
        pan = 0.5 + 0.3 * np.sin(k)
        mus[ps:ps + len(tp), 0] += note * (1 - pan); mus[ps:ps + len(tp), 1] += note * pan
# pied + charleston léger
for k in range(int(D / beat)):
    s = int(k * beat * SR); tk = np.arange(min(int(0.25 * SR), N - s)) / SR
    kick = np.sin(2 * np.pi * (50 + 80 * np.exp(-tk * 30)) * tk) * np.exp(-tk * 14) * 0.5
    mus[s:s + len(tk)] += kick[:, None]
    hs = s + int(beat / 2 * SR); th = np.arange(min(int(0.05 * SR), max(0, N - hs))) / SR
    if len(th): mus[hs:hs + len(th)] += (rng.standard_normal(len(th)) * np.exp(-th * 80) * 0.08)[:, None]
fade = np.ones(N); fade[: SR * 2] = np.linspace(0, 1, SR * 2); fade[-SR * 3:] = np.linspace(1, 0, SR * 3)
save('music/bed.wav', mus * fade[:, None])
print('ok')
