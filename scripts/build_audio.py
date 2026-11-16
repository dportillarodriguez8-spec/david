"""Construye la pista de audio final (voz + música + efectos) y src/timeline.json.
Todo se sintetiza localmente salvo la voz (generada con scripts/tts.py)."""
import json, subprocess, numpy as np, os
SR = 44100
FPS = 30
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
P = lambda *a: os.path.join(ROOT, *a)

def load_mp3(path):
    raw = subprocess.run(["ffmpeg","-v","error","-i",path,"-f","f32le","-ac","1","-ar",str(SR),"-"],capture_output=True,check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).copy()

words = json.load(open(P("scripts","words_raw.json")))
clips = [load_mp3(P("public",f"s{i}.mp3")) for i in range(len(words))]
GAPS = [0.30, 0.38, 0.42, 0.42, 0.55, 0.30, 0.50]
t = 0.10
sent = []
for i, c in enumerate(clips):
    d = len(c)/SR
    sent.append({"start": round(t,3), "end": round(t+d,3), "text": words[i]["text"],
                 "words": [{"w": w["w"], "s": round(t+w["s"],3), "e": round(t+w["e"],3)} for w in words[i]["words"]]})
    t += d + (GAPS[i] if i < len(GAPS) else 0)
TOTAL = round(sent[-1]["end"] + 2.6, 3)
N = int(TOTAL*SR)

voice = np.zeros(N, np.float32)
for s, c in zip(sent, clips):
    a = int(s["start"]*SR); voice[a:a+len(c)] += c[:N-a]

def word_time(si, w, which="s"):
    for x in sent[si]["words"]:
        if x["w"].lower().strip("¡!¿?,.:") == w: return x[which]
    raise KeyError(w)

groups = [[0],[1],[2],[3],[4],[5,6],[7]]
scenes = []
for k, g in enumerate(groups):
    st = 0.0 if k == 0 else sent[g[0]]["start"] - 0.22
    scenes.append({"start": round(st,3)})
for k in range(len(scenes)):
    scenes[k]["end"] = scenes[k+1]["start"] if k+1 < len(scenes) else TOTAL

ev = {
  "cubre": word_time(4,"cubre"), "presion": word_time(4,"presión"), "activa": word_time(4,"activa"),
  "detiene": word_time(4,"detiene"), "flujo": word_time(4,"flujo"),
  "curioso": word_time(3,"curioso"), "mecanismo3": word_time(3,"mecanismo"), "abertura": word_time(3,"abertura"),
  "nivel": word_time(3,"nivel"),
  "instante": word_time(5,"instante"), "sorprendente": word_time(6,"sorprendente"), "persona": word_time(6,"persona"),
  "parar": word_time(6,"parar"), "recuerda": word_time(7,"recuerda"), "ingenieria": word_time(7,"ingeniería"),
  "sistema2": word_time(2,"sistema"), "fluya": word_time(2,"fluya"), "deposito2": word_time(2,"depósito"),
  "inteligente": word_time(1,"inteligente"), "manguera0": word_time(0,"manguera"), "lleno": word_time(0,"lleno"),
}

# ---------- síntesis ----------
rng = np.random.default_rng(7)
def env_ad(n, a=0.002, d=0.2):
    tt = np.arange(n)/SR
    return np.minimum(1, tt/max(a,1e-4)) * np.exp(-tt/d)
def lowpass(x, cutoff):
    # filtro de un polo simple
    a = np.exp(-2*np.pi*cutoff/SR); y = np.empty_like(x); acc = 0.0
    for i in range(len(x)): acc = (1-a)*x[i] + a*acc; y[i] = acc
    return y
def add(buf, x, t0, g=1.0):
    a = int(t0*SR)
    if a >= len(buf): return
    n = min(len(x), len(buf)-a); buf[a:a+n] += g*x[:n]
def note(f): return 440*2**((f-69)/12)

# música: 112 BPM, C - G - Am - F
BPM = 112; beat = 60/BPM
music = np.zeros(N, np.float32)
kick_n = int(0.35*SR); tk = np.arange(kick_n)/SR
kick = np.sin(2*np.pi*(50+90*np.exp(-tk*30))*tk)*np.exp(-tk*9)
clap = rng.standard_normal(int(0.18*SR))*env_ad(int(0.18*SR),0.001,0.05)
clap = clap - lowpass(clap, 900)
hat = rng.standard_normal(int(0.05*SR)); hat = (hat - lowpass(hat, 6000))*env_ad(len(hat),0.0005,0.012)
chords = [[60,64,67],[55,59,62,67],[57,60,64],[53,57,60,65]]
roots = [36,43,45,41]
def pluck(f, dur, d=0.35):
    n = int(dur*SR); tt = np.arange(n)/SR
    x = (2*((tt*f) % 1)-1)*0.5 + np.sin(2*np.pi*f*tt)*0.5
    return x*env_ad(n,0.004,d)
bar = 4*beat
nbars = int(TOTAL/bar)+1
for b in range(nbars):
    t0 = b*bar; ch = chords[b%4]; r = roots[b%4]
    for q in range(4):
        tq = t0+q*beat
        add(music, kick, tq, 0.9 if q in (0,2) else 0.0)
        if q in (1,3): add(music, clap, tq, 0.35)
        add(music, hat, tq+beat/2, 0.18); add(music, hat, tq, 0.10)
        # bajo
        add(music, pluck(note(r), beat*0.9, 0.18), tq, 0.35)
    # acordes sincopados
    for off in (0, 1.5, 2.5, 3.5):
        for m in ch: add(music, pluck(note(m+12), beat*1.2, 0.22), t0+off*beat, 0.07)
    # melodía ligera en compases alternos
    if b % 2 == 1:
        for j, off in enumerate((0, 0.5, 1, 2, 2.5, 3)):
            m = ch[j % len(ch)] + 24
            add(music, np.sin(2*np.pi*note(m)*np.arange(int(0.25*SR))/SR)*env_ad(int(0.25*SR),0.003,0.12), t0+off*beat, 0.05)
music = lowpass(music, 5200).astype(np.float32)
# fade in/out
fi = int(0.05*SR); music[:fi] *= np.linspace(0,1,fi)
fo = int(1.5*SR); music[-fo:] *= np.linspace(1,0,fo)

# ducking según la voz
win = int(0.03*SR)
venv = np.sqrt(np.convolve(voice**2, np.ones(win)/win, mode="same"))
vmask = (venv > 0.01).astype(np.float32)
sm = int(0.25*SR); vmask = np.convolve(vmask, np.ones(sm)/sm, mode="same")
music *= (0.55 - 0.33*np.clip(vmask,0,1)).astype(np.float32)

# efectos
sfx = np.zeros(N, np.float32)
def whoosh(dur=0.45, up=True):
    n = int(dur*SR); x = rng.standard_normal(n); tt = np.linspace(0,1,n)
    e = np.sin(np.pi*tt)**2
    lo = lowpass(x, 2500); hi = x - lowpass(x, 400)
    mix = (lo*(1-tt) + hi*tt) if up else (lo*tt + hi*(1-tt))
    return mix*e*0.5
def pop():
    n = int(0.12*SR); tt = np.arange(n)/SR
    return np.sin(2*np.pi*(900-600*tt/0.12)*tt)*env_ad(n,0.001,0.03)
def click():
    n = int(0.25*SR); tt = np.arange(n)/SR
    x = rng.standard_normal(n)*env_ad(n,0.0003,0.006)
    x += 0.8*np.sin(2*np.pi*2600*tt)*env_ad(n,0.0005,0.02) + 0.6*np.sin(2*np.pi*1200*tt)*env_ad(n,0.0005,0.05)
    x += 0.6*np.sin(2*np.pi*140*tt)*env_ad(n,0.001,0.06)
    return x
def ding(f=1568):
    n = int(1.2*SR); tt = np.arange(n)/SR
    return (np.sin(2*np.pi*f*tt) + 0.4*np.sin(2*np.pi*f*2.01*tt) + 0.2*np.sin(2*np.pi*f*3*tt))*env_ad(n,0.002,0.35)*0.5
def boom():
    n = int(0.8*SR); tt = np.arange(n)/SR
    return (np.sin(2*np.pi*(40+60*np.exp(-tt*12))*tt)*np.exp(-tt*4) + lowpass(rng.standard_normal(n),600)*np.exp(-tt*10)*0.8)
def riser(dur=1.2):
    n = int(dur*SR); tt = np.arange(n)/SR; f = 300 + 1500*(tt/dur)**2
    return (np.sin(2*np.pi*np.cumsum(f)/SR)*0.3 + (rng.standard_normal(n)-lowpass(rng.standard_normal(n),1000))*0.3)*(tt/dur)**2
def slow(x, factor=2.0):
    idx = np.arange(0, len(x)-1, 1/factor); return np.interp(idx, np.arange(len(x)), x)
def glug():
    n=int(0.5*SR); tt=np.arange(n)/SR
    return np.sin(2*np.pi*(180+80*np.sin(2*np.pi*9*tt))*tt)*np.exp(-tt*5)*0.4

add(sfx, boom(), 0.0, 0.55)
add(sfx, pop(), 0.05, 0.4)
add(sfx, whoosh(0.6), 0.25, 0.35)            # coche llegando
for k in range(1, len(scenes)): add(sfx, whoosh(0.4), scenes[k]["start"]-0.15, 0.45)
add(sfx, pop(), scenes[0]["start"]+0.9, 0.3)
for tt_ in (scenes[1]["start"]+0.9, scenes[1]["start"]+1.3, scenes[1]["start"]+1.7): add(sfx, pop(), tt_, 0.22)
add(sfx, glug(), ev["fluya"], 0.35); add(sfx, glug(), ev["fluya"]+0.6, 0.25)
add(sfx, ding(1318), ev["abertura"], 0.25)
add(sfx, pop(), ev["cubre"], 0.3)
add(sfx, riser(0.9), ev["detiene"]-0.9, 0.35)
add(sfx, click(), ev["detiene"], 0.9)
add(sfx, slow(click(), 3.0), scenes[5]["start"]+0.85, 0.8)
add(sfx, ding(1568), ev["sorprendente"], 0.3)
add(sfx, riser(1.0), ev["ingenieria"]-1.0, 0.3)
add(sfx, boom(), ev["ingenieria"], 0.5)
add(sfx, ding(2093), ev["ingenieria"]+0.05, 0.25)
add(sfx, pop(), sent[-1]["end"]+0.4, 0.3)

mix = voice*1.0 + music*0.9 + sfx*0.8
mix = mix/np.max(np.abs(mix))*0.95
stereo = np.stack([mix, mix], 1).astype(np.float32)
tmp = P("scripts","mix_raw.f32")
stereo.tofile(tmp)
subprocess.run(["ffmpeg","-y","-v","error","-f","f32le","-ar",str(SR),"-ac","2","-i",tmp,
                "-af","loudnorm=I=-14:TP=-1.5:LRA=11","-ar",str(SR),"-c:a","pcm_s16le",P("public","audio.wav")],check=True)
os.remove(tmp)

# envolvente de la voz por fotograma (para la boca del personaje)
nf = int(np.ceil(TOTAL*FPS)); spf = SR//FPS
mouth = []
for f in range(nf):
    seg = voice[f*spf:(f+1)*spf]
    mouth.append(float(np.sqrt(np.mean(seg**2))) if len(seg) else 0.0)
mouth = np.array(mouth); mouth = np.clip(mouth/np.percentile(mouth[mouth>0.005],90),0,1)
json.dump({"fps":FPS,"total":TOTAL,"frames":nf,"sentences":sent,"scenes":scenes,"ev":ev,
           "mouth":[round(float(m),2) for m in mouth]}, open(P("src","timeline.json"),"w"), ensure_ascii=False)
print("TOTAL", TOTAL, "frames", nf); print([ (round(s["start"],2), round(s["end"],2)) for s in scenes]); print(ev)
