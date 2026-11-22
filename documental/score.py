"""Banda sonora original del documental (sin derechos de terceros) + mezcla con la narración.
Capas: drone grave, colchón de cuerdas, piano espaciado, ambientes (viento/mar/lluvia) y golpes de capítulo.
La música se atenúa automáticamente bajo la voz (ducking)."""
import json, subprocess, numpy as np, sys
SR = 44100
rng = np.random.default_rng(7)
TL = json.load(open('documental/video/src/timeline.json'))
N = int(TL['frames'] / 30 * SR) + SR
def lp(x, fc):
    a = np.exp(-2 * np.pi * fc / SR); y = np.empty_like(x); s = 0.0
    # filtro de un polo vectorizado por bloques
    from scipy.signal import lfilter
    return lfilter([1 - a], [1, -a], x).astype(np.float32)
def note(m): return 440 * 2 ** ((m - 69) / 12)
def load(p):
    return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout, np.float32)
voice = np.zeros(N, np.float32)
for seg in TL['audio']:
    a = load(seg['file']); i = int(seg['t'] * SR); voice[i:i + len(a)] += a[:max(0, N - i)]
# Tonalidad por capítulo (raíz MIDI, modo menor) y ambiente
CH = TL['chapters']  # [{start, end, root, amb}]
music = np.zeros(N, np.float32); amb = np.zeros(N, np.float32); sfx = np.zeros(N, np.float32)
def pad(t0, t1, root, k):
    n = int((t1 - t0) * SR); t = np.arange(n) / SR; out = np.zeros(n, np.float32)
    prog = [[0, 3, 7], [-4, 0, 3], [-2, 2, 5], [-5, -2, 2]]
    bar = 8.0
    for b in range(int(np.ceil((t1 - t0) / bar))):
        ch = prog[(b + k) % 4]; s0 = int(b * bar * SR); s1 = min(n, int((b + 1) * bar * SR) + int(2 * SR)); tt = np.arange(s1 - s0) / SR
        env = np.minimum(1, tt / 2.5) * np.minimum(1, np.maximum(0, (bar + 2 - tt)) / 2.5)
        for iv in ch:
            for det in (-0.12, 0.12):
                f = note(root + 12 + iv) * (1 + det / 100)
                out[s0:s1] += (np.sin(2 * np.pi * f * tt) * 0.5 + np.sin(4 * np.pi * f * tt) * 0.15).astype(np.float32) * env * 0.06
    drone = (np.sin(2 * np.pi * note(root - 12) * t) * 0.5 + np.sin(2 * np.pi * note(root - 5) * t) * 0.2) * (0.75 + 0.25 * np.sin(2 * np.pi * t / 17))
    out += drone.astype(np.float32) * 0.09
    # piano espaciado
    for j in range(int((t1 - t0) / 5.5)):
        s0 = int((j * 5.5 + rng.uniform(0, 2)) * SR)
        if s0 >= n: break
        m = root + 24 + [0, 3, 7, 10, 12, 15][rng.integers(6)]; tt = np.arange(min(int(4 * SR), n - s0)) / SR
        out[s0:s0 + len(tt)] += (np.sin(2 * np.pi * note(m) * tt) + 0.3 * np.sin(4 * np.pi * note(m) * tt)).astype(np.float32) * np.exp(-tt / 1.1).astype(np.float32) * 0.05
    fade = np.minimum(1, np.minimum(t / 3, (t1 - t0 - t) / 3)).astype(np.float32)
    return out * fade
def ambience(kind, n):
    w = rng.standard_normal(n).astype(np.float32); t = np.arange(n) / SR
    if kind == 'wind': return lp(w, 400) * (0.5 + 0.5 * np.sin(2 * np.pi * t / 9)).astype(np.float32) * 0.5
    if kind == 'sea': return lp(w, 700) * (0.4 + 0.6 * np.abs(np.sin(2 * np.pi * t / 7))).astype(np.float32) * 0.45
    if kind == 'rain': return (w - lp(w, 3000)) * 0.05
    if kind == 'city': return lp(w, 250) * 0.4
    return lp(w, 150) * 0.25
for k, c in enumerate(CH):
    i0 = int(c['start'] * SR); i1 = min(N, int(c['end'] * SR))
    p = pad(c['start'], c['end'], c['root'], k)[:i1 - i0]; music[i0:i0 + len(p)] += p
    a = ambience(c['amb'], i1 - i0); fa = np.minimum(1, np.minimum(np.arange(i1 - i0) / SR / 2, (i1 - i0 - np.arange(i1 - i0)) / SR / 2)).astype(np.float32)
    amb[i0:i1] += a * fa * 0.18
# golpes suaves de capítulo
for c in TL['cards']:
    i = int(c['start'] / 30 * SR); n = int(3 * SR); tt = np.arange(n) / SR
    hit = (np.sin(2 * np.pi * (42 + 30 * np.exp(-tt * 5)) * tt) * np.exp(-tt / 0.9) + lp(rng.standard_normal(n).astype(np.float32), 180) * 3 * np.exp(-tt / 0.4)).astype(np.float32)
    sfx[i:i + n] += hit[:max(0, N - i)] * 0.35
# silencios narrativos: música y ambientes a cero
gate = np.ones(N, np.float32)
for s in TL['silences']:
    i0 = int(s[0] * SR); i1 = int(s[1] * SR); r = int(0.4 * SR)
    gate[i0:i1] = 0; gate[max(0, i0 - r):i0] = np.linspace(1, 0, min(r, i0)); gate[i1:i1 + r] = np.linspace(0, 1, len(gate[i1:i1 + r]))
# ducking bajo la voz
env = lp(np.abs(voice), 3); duck = 1 - 0.55 * np.clip(env / (np.percentile(env[env > 1e-4], 70) + 1e-9), 0, 1)
mix = voice * 1.0 + (music * duck + amb * duck) * gate + sfx
mix = mix / (np.max(np.abs(mix)) + 1e-9) * 0.9
tmp = 'documental/narr/mix.f32'; mix.astype(np.float32).tofile(tmp)
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', tmp, '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', '-ac', '2', '-c:a', 'pcm_s16le', 'documental/video/public/mix.wav'], check=True)
print('mezcla lista', round(N / SR / 60, 2), 'min')
