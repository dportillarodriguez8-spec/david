"""Voz + música alegre + efectos -> <proyecto>/public/audio.wav y <proyecto>/src/timeline.json
Uso: python3 shared/build_audio.py <proyecto>"""
import json, subprocess, os, sys, numpy as np
SR, FPS = 44100, 30
proj = sys.argv[1]
cfg = json.load(open(f"{proj}/script.json")); W = json.load(open(f"{proj}/words_raw.json"))
def load(p):
    raw = subprocess.run(["ffmpeg","-v","error","-i",p,"-f","f32le","-ac","1","-ar",str(SR),"-"],capture_output=True,check=True).stdout
    return np.frombuffer(raw, np.float32).copy()
groups = cfg["groups"]; gstart = {g[0] for g in groups}
clips, sent = [], []; t = 0.10
for i, s in enumerate(W):
    c = load(f"{proj}/public/s{i}.mp3")
    a = max(0, s["words"][0]["s"]-0.05); b = s["words"][-1]["e"]+0.14
    clip = c[int(a*SR):int(b*SR)]
    if i > 0: t += cfg.get("gap", 0.30) + (cfg.get("group_gap", 0.18) if i in gstart else 0) + cfg.get("pause_after", {}).get(str(i-1), 0)
    toks = s["text"].split()
    sent.append({"start": round(t,3), "end": round(t+len(clip)/SR,3), "text": s["text"],
                 "words": [{"w": toks[j] if j < len(toks) else w["w"], "s": round(t+w["s"]-a,3), "e": round(t+w["e"]-a,3)} for j, w in enumerate(s["words"])]})
    clips.append(clip); t += len(clip)/SR
TOTAL = round(sent[-1]["end"] + cfg.get("tail", 2.3), 3); N = int(TOTAL*SR)
voice = np.zeros(N, np.float32)
for s, c in zip(sent, clips): a = int(s["start"]*SR); voice[a:a+len(c)] += c[:N-a]
scenes = []
for k, g in enumerate(groups): scenes.append({"start": 0.0 if k == 0 else round(sent[g[0]]["start"]-0.22, 3), "sentences": g})
for k in range(len(scenes)): scenes[k]["end"] = scenes[k+1]["start"] if k+1 < len(scenes) else TOTAL
rng = np.random.default_rng(7)
def lp(x, fc):
    a = np.exp(-2*np.pi*fc/SR); y = np.empty_like(x); acc = 0.0
    for i in range(len(x)): acc = (1-a)*x[i]+a*acc; y[i] = acc
    return y
def env(n, a=0.002, d=0.2): tt = np.arange(n)/SR; return np.minimum(1, tt/max(a,1e-4))*np.exp(-tt/d)
def add(buf, x, t0, g=1.0):
    a = int(t0*SR)
    if a < 0: x = x[-a:]; a = 0
    if a >= len(buf): return
    n = min(len(x), len(buf)-a); buf[a:a+n] += g*np.asarray(x[:n], np.float32)
note = lambda m: 440*2**((m-69)/12)
# ---- música (pop suave, 112 BPM) ----
beat = 60/112; bar = 4*beat
music = np.zeros(N, np.float32)
kn = int(0.35*SR); tk = np.arange(kn)/SR
kick = np.sin(2*np.pi*(50+90*np.exp(-tk*30))*tk)*np.exp(-tk*9)
clap = rng.standard_normal(int(0.18*SR))*env(int(0.18*SR),0.001,0.05); clap = clap-lp(clap,900)
hat = rng.standard_normal(int(0.05*SR)); hat = (hat-lp(hat,6000))*env(len(hat),0.0005,0.012)
chords = [[60,64,67],[55,59,62,67],[57,60,64],[53,57,60,65]]; roots = [36,43,45,41]
MYST = cfg.get("music") == "mystery"
if MYST:
    beat = 60/96; bar = 4*beat
    chords = [[57,60,64],[50,53,57],[52,56,59],[57,60,64]]; roots = [33,38,40,33]
def pluck(f, dur, d=0.35):
    n = int(dur*SR); tt = np.arange(n)/SR
    return ((2*((tt*f) % 1)-1)*0.5 + np.sin(2*np.pi*f*tt)*0.5)*env(n,0.004,d)
for b in range(int(TOTAL/bar)+1):
    t0 = b*bar; ch = chords[b%4]; r = roots[b%4]
    for q in range(4):
        tq = t0+q*beat
        if q in ((0,) if MYST else (0,2)): add(music, kick, tq, 0.55 if MYST else 0.8)
        if q in (1,3) and not MYST: add(music, clap, tq, 0.3)
        add(music, hat, tq+beat/2, 0.16); add(music, hat, tq, 0.08)
        add(music, pluck(note(r), beat*0.9, 0.18), tq, 0.33)
    if MYST:
        # pizzicato travieso en corcheas, saltando por el acorde
        for j in range(8):
            m = ch[(j * 2) % len(ch)] + (12 if j % 4 == 3 else 0)
            add(music, pluck(note(m+12), beat*0.4, 0.07), t0+j*beat/2, 0.11 if j % 2 == 0 else 0.07)
    else:
        for off in (0, 1.5, 2.5, 3.5):
            for m in ch: add(music, pluck(note(m+12), beat*1.2, 0.22), t0+off*beat, 0.065)
    if b % 2 == 1:
        for j, off in enumerate((0, 0.5, 1, 2, 2.5, 3)):
            m = ch[j % len(ch)] + 24; n = int(0.25*SR)
            add(music, np.sin(2*np.pi*note(m)*np.arange(n)/SR)*env(n,0.003,0.12), t0+off*beat, 0.045)
MOODS = cfg.get("moods")
if MOODS:
    music = np.zeros(N, np.float32)
    def mood_at(t):
        for k, sc in enumerate(scenes):
            if sc["start"] <= t < sc["end"]: return MOODS[k]
        return MOODS[-1]
    def pianoN(f, d):
        n = int(d*SR); tt = np.arange(n)/SR
        return (np.sin(2*np.pi*f*tt)+0.35*np.sin(2*np.pi*2*f*tt)*np.exp(-tt*3))*np.minimum(1,tt/0.006)*np.exp(-tt*2.2)
    def brass(f, d):
        n = int(d*SR); tt = np.arange(n)/SR
        x = sum((2*((tt*f*(1+0.003*k)) % 1)-1) for k in (-1,0,1))/3
        return lp(x.astype(np.float32), 1400)*np.minimum(1,tt/0.06)*np.minimum(1,(d-tt)/0.15)
    tom = lambda: (np.sin(2*np.pi*(90+60*np.exp(-np.arange(int(0.4*SR))/SR*15))*np.arange(int(0.4*SR))/SR)*np.exp(-np.arange(int(0.4*SR))/SR*7))
    SET = {"epic": (100, [[50,53,57],[46,50,53],[48,52,55],[50,53,57]], [38,34,36,38]),
           "mystery": (84, [[57,60,64],[53,57,60],[52,56,59],[57,60,64]], [33,29,28,33]),
           "sad": (76, [[57,60,64],[53,57,60],[48,52,55],[55,59,62]], [33,29,36,31]),
           "comic": (120, [[60,64,67],[62,65,69],[64,67,71],[60,64,67]], [36,38,40,36]),
           "happy": (112, [[60,64,67],[55,59,62],[57,60,64],[53,57,60]], [36,43,45,41])}
    t = 0.0; b = 0
    while t < TOTAL:
        md = mood_at(t); bpm, chs, rts = SET[md]; bt = 60/bpm; br = 4*bt
        ch = chs[b % 4]; r = rts[b % 4]
        if md == "epic":
            for m in ch: add(music, brass(note(m+12), br*0.95), t, 0.05)
            add(music, brass(note(r+12), br*0.95), t, 0.07)
            for q in (0, 1.5, 2, 3, 3.5): add(music, tom(), t+q*bt, 0.45)
            for q in range(4): add(music, hat, t+q*bt+bt/2, 0.06)
        elif md == "mystery":
            add(music, lp(sum(np.sin(2*np.pi*note(m)*np.arange(int(br*SR))/SR) for m in ch).astype(np.float32), 900)*np.minimum(1, np.arange(int(br*SR))/(0.4*SR)), t, 0.03)
            for j in range(8): add(music, pluck(note(ch[(j*2) % 3]+12), bt*0.4, 0.08), t+j*bt/2, 0.09 if j % 2 == 0 else 0.05)
            add(music, kick, t, 0.4)
        elif md == "sad":
            for j, m in enumerate([0,1,2,1,0,1,2,1]): add(music, pianoN(note(ch[m]+12), 1.6), t+j*bt/2, 0.08)
            add(music, pianoN(note(r+12), 3.0), t, 0.12)
        elif md == "comic":
            for j in range(8):
                m = ch[j % 3] + (12 if j % 4 == 3 else 0)
                add(music, pluck(note(m+12), bt*0.3, 0.05), t+j*bt/2, 0.12)
            for q in (0, 2): add(music, kick, t+q*bt, 0.6)
            for q in (1, 3): add(music, clap, t+q*bt, 0.25)
            add(music, pluck(note(r+12), bt*0.8, 0.1), t, 0.3); add(music, pluck(note(r+19), bt*0.8, 0.1), t+2*bt, 0.3)
        else:
            for q in range(4):
                if q in (0,2): add(music, kick, t+q*bt, 0.7)
                if q in (1,3): add(music, clap, t+q*bt, 0.25)
                add(music, hat, t+q*bt+bt/2, 0.14)
                add(music, pluck(note(r), bt*0.9, 0.18), t+q*bt, 0.3)
            for off in (0, 1.5, 2.5, 3.5):
                for m in ch: add(music, pluck(note(m+12), bt*1.2, 0.22), t+off*bt, 0.06)
        t += br; b += 1
if cfg.get("score") == "suspense":  # música de suspense que crece: dron grave, acordes, latido y tic-tac
    tt = np.arange(N)/SR; prog = tt/TOTAL
    music = (np.sin(2*np.pi*55*tt) + 0.7*np.sin(2*np.pi*55.4*tt) + 0.5*np.sin(2*np.pi*82.4*tt)) * (0.18 + 0.22*prog) * (0.8 + 0.2*np.sin(2*np.pi*0.13*tt))
    music += lp(rng.standard_normal(N).astype(np.float32), 300) * 1.2 * (0.3 + 0.7*prog)
    CH = [[57, 60, 64], [53, 57, 60], [50, 53, 57], [52, 56, 59]]; seg = 8.0
    for j in range(int(TOTAL/seg)+1):
        n = int(seg*SR); t2 = np.arange(n)/SR; sw = np.sin(np.pi*np.clip(t2/seg, 0, 1))**1.5
        x = sum(np.sin(2*np.pi*note(m)*t2) + 0.3*np.sin(2*np.pi*note(m)*2.003*t2) for m in CH[j % 4]) * sw
        add(music, x.astype(np.float32), j*seg, 0.035 + 0.03*min(1, j*seg/TOTAL))
    t = 0.5
    while t < TOTAL - 1:
        bpm = 56 + 44*(t/TOTAL); b = 60/bpm; g = 0.35 + 0.55*(t/TOTAL)
        for off, gg in ((0, 1.0), (0.22, 0.7)):
            nn = int(0.25*SR); t3 = np.arange(nn)/SR
            add(music, (np.sin(2*np.pi*(48+40*np.exp(-t3*30))*t3)*np.exp(-t3*14)).astype(np.float32), t+off, g*gg)
        if t > TOTAL*0.22:
            for h in (0, 0.5):
                nn = int(0.02*SR); add(music, (rng.standard_normal(nn)*env(nn, 0.0005, 0.004)).astype(np.float32), t+h*b, 0.05 + 0.08*(t/TOTAL))
        t += b
music = lp(music, 5200).astype(np.float32)
music[:int(0.05*SR)] *= np.linspace(0,1,int(0.05*SR)); fo = int(1.5*SR); music[-fo:] *= np.linspace(1,0,fo)
venv = np.sqrt(np.convolve(voice**2, np.ones(1300)/1300, mode="same"))
m = np.convolve((venv>0.01).astype(np.float32), np.ones(11000)/11000, mode="same")
music *= (0.55-0.33*np.clip(m,0,1)).astype(np.float32)
# ---- efectos ----
sfx = np.zeros(N, np.float32)
def whoosh(d=0.4):
    n = int(d*SR); x = rng.standard_normal(n); tt = np.linspace(0,1,n)
    return (lp(x,2500)*(1-tt)+(x-lp(x,400))*tt)*np.sin(np.pi*tt)**2*0.5
def pop():
    n = int(0.12*SR); tt = np.arange(n)/SR
    return np.sin(2*np.pi*(900-600*tt/0.12)*tt)*env(n,0.001,0.03)
def ding(f=1568):
    n = int(1.2*SR); tt = np.arange(n)/SR
    return (np.sin(2*np.pi*f*tt)+0.4*np.sin(2*np.pi*f*2.01*tt)+0.2*np.sin(2*np.pi*f*3*tt))*env(n,0.002,0.35)*0.5
def boom():
    n = int(0.8*SR); tt = np.arange(n)/SR
    return np.sin(2*np.pi*(40+60*np.exp(-tt*12))*tt)*np.exp(-tt*4)+lp(rng.standard_normal(n),600)*np.exp(-tt*10)*0.8
def splash():
    n = int(0.7*SR); tt = np.arange(n)/SR; x = rng.standard_normal(n)
    out = (x-lp(x,800))*np.exp(-tt*6)*0.6
    for k in range(5):
        nn = int(0.08*SR); t2 = np.arange(nn)/SR
        add(out, np.sin(2*np.pi*(500+700*t2/0.08)*t2)*env(nn,0.003,0.02), 0.1+k*0.07, 0.4)
    return out
def clink():
    n = int(0.9*SR); tt = np.arange(n)/SR
    return (np.sin(2*np.pi*2400*tt)+0.6*np.sin(2*np.pi*3900*tt)+0.3*np.sin(2*np.pi*5600*tt))*env(n,0.0005,0.12)*0.4
def crack():
    n = int(0.35*SR); out = np.zeros(n, np.float32)
    for k in range(12):
        nn = int(0.01*SR); add(out, rng.standard_normal(nn)*env(nn,0.0002,0.003), rng.random()*0.3, 0.8)
    return out
def yawn_tone():
    n = int(1.6*SR); tt = np.arange(n)/SR; f = 300-120*tt/1.6+30*np.sin(2*np.pi*3*tt)
    return np.sin(2*np.pi*np.cumsum(f)/SR)*np.minimum(1,tt/0.3)*np.exp(-np.maximum(0,tt-1.0)*4)*0.35
def boing():
    n = int(0.6*SR); tt = np.arange(n)/SR; f = 220+180*np.sin(2*np.pi*7*tt)*np.exp(-tt*3)+tt*200
    return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-tt*4)
def wrong():
    n = int(0.5*SR); tt = np.arange(n)/SR
    return (np.sign(np.sin(2*np.pi*150*tt))*0.4+np.sin(2*np.pi*155*tt)*0.4)*env(n,0.005,0.3)
def heart():
    out = np.zeros(int(0.6*SR), np.float32)
    for k in (0, 0.22): add(out, np.sin(2*np.pi*(60+40*np.exp(-np.arange(int(0.15*SR))/SR*30))*np.arange(int(0.15*SR))/SR)*np.exp(-np.arange(int(0.15*SR))/SR*20), k, 0.9)
    return out
def sonar():
    n = int(1.6*SR); tt = np.arange(n)/SR
    return np.sin(2*np.pi*1400*tt)*env(n,0.002,0.25)*0.6 + np.sin(2*np.pi*1400*tt)*env(n,0.002,0.25)*0.25*np.roll(np.ones(n),0)
def bloopfx():
    # recreación (no es el audio real de la NOAA): barrido grave ascendente con ruido
    n = int(2.4*SR); tt = np.arange(n)/SR; f = 70+160*(tt/2.4)**1.5
    x = np.sin(2*np.pi*np.cumsum(f)/SR) + 0.5*np.sin(2*np.pi*np.cumsum(f*2.01)/SR)
    x += lp(rng.standard_normal(n).astype(np.float32), 400)*1.5
    return (x*np.minimum(1,tt/0.3)*np.minimum(1,(2.4-tt)/0.5)*0.7)
def hiss():
    n = int(1.4*SR); x = rng.standard_normal(n); tt = np.arange(n)/SR
    return (x-lp(x,3000))*np.minimum(1,tt/0.2)*np.exp(-np.maximum(0,tt-0.8)*4)*0.5
def bubbles():
    out = np.zeros(int(1.2*SR), np.float32)
    for k in range(9):
        nn = int(0.07*SR); t2 = np.arange(nn)/SR
        add(out, np.sin(2*np.pi*(300+500*t2/0.07+rng.random()*200)*t2)*env(nn,0.003,0.02), k*0.12+rng.random()*0.05, 0.5)
    return out
def icecrack():
    n = int(1.2*SR); out = np.zeros(n, np.float32); tt = np.arange(n)/SR
    for k in range(25):
        nn = int(0.012*SR); add(out, rng.standard_normal(nn)*env(nn,0.0002,0.004), rng.random()*0.5, 0.9)
    add(out, (np.sin(2*np.pi*(45+50*np.exp(-tt*6))*tt)*np.exp(-tt*3)).astype(np.float32), 0.25, 0.9)
    return out
def shutter():
    out = np.zeros(int(0.3*SR), np.float32)
    for k in (0, 0.09):
        nn = int(0.03*SR); add(out, rng.standard_normal(nn)*env(nn,0.0005,0.008), k, 0.9)
    return out
def warp():
    n = int(1.6*SR); tt = np.arange(n)/SR; fq = 200 + 2400*(tt/1.6)**2
    x = np.sin(2*np.pi*np.cumsum(fq)/SR)*0.35 + (rng.standard_normal(n)-lp(rng.standard_normal(n),2000))*0.35*(tt/1.6)
    for k in range(6): add(x, np.sin(2*np.pi*(1800+k*300)*np.arange(int(0.2*SR))/SR)*env(int(0.2*SR),0.002,0.08), 0.2+k*0.22, 0.25)
    return x*np.minimum(1,tt/0.1)*np.minimum(1,(1.6-tt)/0.15)
def radio():
    n = int(0.9*SR); tt = np.arange(n)/SR
    x = (rng.standard_normal(n)-lp(rng.standard_normal(n),1500))*0.25*np.minimum(1,tt/0.02)*np.exp(-tt/0.5)
    add(x, np.sin(2*np.pi*1200*np.arange(int(0.12*SR))/SR)*0.5, 0.0, 1.0); add(x, np.sin(2*np.pi*1600*np.arange(int(0.1*SR))/SR)*0.45, 0.7, 1.0)
    return x
def beep():
    out = np.zeros(int(0.5*SR), np.float32)
    for k,fq in enumerate((880,1320,1760)): nn=int(0.09*SR); add(out, np.sin(2*np.pi*fq*np.arange(nn)/SR)*env(nn,0.002,0.06), k*0.11, 0.5)
    return out
def rumble():
    n = int(2.2*SR); tt = np.arange(n)/SR
    x = lp(rng.standard_normal(n), 120)*6 + np.sin(2*np.pi*38*tt)*0.4
    return (x*np.minimum(1,tt/0.15)*np.exp(-tt/1.0)).astype(np.float32)
FX = {"rumble": rumble, "radio": radio, "beep": beep, "whoosh": whoosh, "pop": pop, "ding": ding, "boom": boom, "splash": splash, "clink": clink, "crack": crack, "yawn": yawn_tone, "boing": boing, "wrong": wrong, "heart": heart, "sonar": sonar, "bloop": bloopfx, "hiss": hiss, "bubbles": bubbles, "icecrack": icecrack, "shutter": shutter, "warp": warp}
norm = lambda w: w.lower().strip("¡!¿?,.:;…«»\"()")
def wt(si, word, nth=0, k="s"):
    hits = [w for w in sent[si]["words"] if norm(w["w"]) == word]
    return hits[nth][k]
ev = {}
for c in cfg.get("cues", []):
    tt = wt(c["s"], c["w"], c.get("nth", 0), c.get("k", "s")) + c.get("off", 0)
    if c.get("name"): ev[c["name"]] = round(tt, 3)
    if c.get("fx"): add(sfx, FX[c["fx"]](), tt, c.get("g", 0.5))
add(sfx, boom(), 0.0, 0.45); add(sfx, pop(), 0.05, 0.35)
if cfg.get("scene_whoosh", True):
    for k in range(1, len(scenes)): add(sfx, whoosh(), scenes[k]["start"]-0.15, 0.42)
# ---- «edit» final opcional: beat fuerte tras una frase (cfg["edit"] = {"after": i, "lead": s, "bpm": n}) ----
EDIT = None; editbuf = np.zeros(N, np.float32)
if cfg.get("edit"):
    ec = cfg["edit"]; E0 = round(sent[ec["after"]]["end"] + ec.get("lead", 0.45), 3); bt = 60/ec.get("bpm", 150)
    EDIT = {"start": E0, "bpm": ec.get("bpm", 150)}
    fi = int(E0*SR); fd = int(0.25*SR); music[fi-fd:fi] *= np.linspace(1, 0, fd); music[fi:] = 0
    def k808(f0=43, d=1.0):
        n = int(d*SR); tt = np.arange(n)/SR
        x = np.sin(2*np.pi*np.cumsum(f0+120*np.exp(-tt*28))/SR)*np.exp(-tt*2.6)
        return np.tanh(x*2.2)*0.8
    def snare():
        n = int(0.25*SR); x = rng.standard_normal(n); tt = np.arange(n)/SR
        return (x-lp(x,1200))*np.exp(-tt*16)*0.8 + np.sin(2*np.pi*190*tt)*np.exp(-tt*25)*0.6
    def bell(f, d=0.22):
        n = int(d*SR); tt = np.arange(n)/SR
        x = np.sign(np.sin(2*np.pi*f*tt))*0.5 + np.sign(np.sin(2*np.pi*f*1.48*tt))*0.35
        return lp(x.astype(np.float32), 3000)*np.exp(-tt*14)
    mel = [63, 63, 66, 63, 70, 68, 66, 63]; bass = [27, 27, 30, 25]
    add(editbuf, boom(), E0, 1.0); add(editbuf, whoosh(0.5), E0-0.5, 0.8)
    nb = int((TOTAL - E0)/bt)
    for q in range(nb):
        t0 = E0 + q*bt; bar_i = q//4
        if q % 4 in (0,) or (q % 8 == 6): add(editbuf, k808(note(bass[bar_i % 4]), 0.9), t0, 0.85)
        if q % 4 in (1, 3): add(editbuf, snare(), t0, 0.5)
        for h in range(2 if q % 8 != 7 else 4):
            add(editbuf, hat, t0 + h*bt/(2 if q % 8 != 7 else 4), 0.22)
        for j in range(2): add(editbuf, bell(note(mel[(q*2+j) % 8]+12)), t0 + j*bt/2, 0.16)
    fo2 = int(1.2*SR); editbuf[-fo2:] *= np.linspace(1, 0, fo2)
if EDIT: editbuf *= (1-0.45*np.clip(m,0,1)).astype(np.float32)
mix = voice*1.0 + music*0.9 + sfx*0.8 + editbuf*0.75
mix = mix/np.max(np.abs(mix))*0.95
tmp = f"{proj}/mix.f32"; np.stack([mix,mix],1).astype(np.float32).tofile(tmp)
subprocess.run(["ffmpeg","-y","-v","error","-f","f32le","-ar",str(SR),"-ac","2","-i",tmp,"-af","loudnorm=I=-14:TP=-1.5:LRA=11","-ar",str(SR),"-c:a","pcm_s16le",f"{proj}/public/audio.wav"],check=True)
os.remove(tmp)
nf = int(np.ceil(TOTAL*FPS)); spf = SR//FPS
mouth = np.array([float(np.sqrt(np.mean(voice[f*spf:(f+1)*spf]**2))) if f*spf < N else 0 for f in range(nf)])
mouth = np.clip(mouth/np.percentile(mouth[mouth>0.005],90),0,1)
if EDIT:
    gi = next(k for k, g in enumerate(groups) if cfg["edit"]["after"] in g)
    scenes[gi]["end"] = EDIT["start"]; scenes[gi+1]["start"] = EDIT["start"]
json.dump({"fps":FPS,"total":TOTAL,"frames":nf,"sentences":sent,"scenes":scenes,"ev":ev,"keywords":cfg.get("keywords",[]),
           "edit":EDIT,"mouth":[round(float(x),2) for x in mouth]}, open(f"{proj}/src/timeline.json","w"), ensure_ascii=False)
print(proj, "TOTAL", TOTAL, [(round(s["start"],1), round(s["end"],1)) for s in scenes])
