"""Voz (Edge TTS) + música de tensión con momentos cómicos + efectos -> public/audio.wav y src/timeline.json"""
import json, subprocess, os, numpy as np
SR, FPS, TOTAL = 44100, 30, 60.0
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
P = lambda *a: os.path.join(R, *a)
def load(p):
    raw = subprocess.run(["ffmpeg","-v","error","-i",p,"-f","f32le","-ac","1","-ar",str(SR),"-"],capture_output=True,check=True).stdout
    return np.frombuffer(raw, np.float32).copy()
W = json.load(open(P("scripts","words_raw.json")))
N = int(TOTAL*SR); voice = np.zeros(N, np.float32)
secs = []; t = 0.12; GAP = 0.42
for i, s in enumerate(W):
    c = load(P("public", f"v{i}.mp3"))
    a = max(0, s["words"][0]["s"]-0.05); b = s["words"][-1]["e"]+0.12
    clip = c[int(a*SR):int(b*SR)]
    st = int(t*SR); voice[st:st+len(clip)] += clip[:N-st]
    toks = s["text"].split()
    secs.append({"start": round(t,3), "end": round(t+len(clip)/SR,3), "text": s["text"],
                 "words": [{"w": toks[j], "s": round(t+w["s"]-a,3), "e": round(t+w["e"]-a,3)} for j, w in enumerate(s["words"])]})
    t += len(clip)/SR + GAP
print("voz termina en", round(secs[-1]["end"],2))
def wt(si, word, k="s", nth=0):
    hits = [w for w in secs[si]["words"] if w["w"].lower().strip("¡!¿?,.:") == word]
    return hits[nth][k]
# ---------- planos (imagen, inicio) ----------
SHOTS = [
 ("zombies", 0.0), ("calm", wt(0,"tranquilo")-0.1), ("neighbor", wt(0,"porque")-0.1),
 ("survey", secs[1]["start"]-0.15), ("caution", wt(1,"nada")-0.1), ("collapse", wt(1,"los")-0.1),
 ("architect", secs[2]["start"]-0.15), ("cutaway", wt(2,"necesitas")-0.1), ("pool", wt(2,"no",nth=0)-0.1),
 ("interior", secs[3]["start"]-0.15), ("floor", wt(3,"porque")-0.1),
 ("supplies", secs[4]["start"]-0.15), ("opener", wt(4,"y")-0.1),
 ("exit", secs[5]["start"]-0.15), ("radio", wt(5,"comprueba")-0.1), ("trap", wt(5,"un",nth=1)-0.1),
 ("family", secs[6]["start"]-0.15), ("secret", wt(6,"habitación")-0.6), ("outro", wt(6,"tú")-0.1),
]
shots = [{"img": n, "start": round(max(0,s),3)} for n, s in SHOTS]
for i in range(len(shots)): shots[i]["end"] = shots[i+1]["start"] if i+1 < len(shots) else TOTAL
EV = {"vecino": wt(0,"salvar","e"), "divertidos": wt(1,"divertidos","e"), "piscina": wt(2,"subterránea","s"),
      "suelo": wt(3,"no","s",nth=0), "abrelatas": wt(4,"abrelatas","s"), "trampa": wt(5,"trampa","s"),
      "secreta": wt(6,"secreta","s"), "uno": wt(6,"uno","e")}
# ---------- síntesis ----------
rng = np.random.default_rng(3)
def lp(x, fc):
    a = np.exp(-2*np.pi*fc/SR); y = np.empty_like(x); acc = 0.0
    for i in range(len(x)): acc = (1-a)*x[i]+a*acc; y[i] = acc
    return y
def env(n, a=0.003, d=0.2): tt = np.arange(n)/SR; return np.minimum(1, tt/a)*np.exp(-tt/d)
def add(buf, x, t0, g=1.0):
    a = int(t0*SR)
    if a < 0: x = x[-a:]; a = 0
    n = min(len(x), len(buf)-a)
    if n > 0: buf[a:a+n] += g*x[:n]
hz = lambda m: 440*2**((m-69)/12)
def tone(f, d, kind="saw"):
    n = int(d*SR); tt = np.arange(n)/SR
    if kind == "saw": return 2*((tt*f) % 1)-1
    if kind == "sq": return np.sign(np.sin(2*np.pi*f*tt))
    return np.sin(2*np.pi*f*tt)
BPM = 124; beat = 60/BPM
music = np.zeros(N, np.float32)
kick_n = int(0.4*SR); tk = np.arange(kick_n)/SR
kick = np.sin(2*np.pi*(45+110*np.exp(-tk*28))*tk)*np.exp(-tk*7)
tick = rng.standard_normal(int(0.03*SR)); tick = (tick-lp(tick,7000))*env(len(tick),0.0005,0.008)
# progresión menor tensa: Dm - Bb - Gm - A
roots = [38, 34, 31, 33]; stabs = [[62,65,69],[58,62,65],[55,58,62],[57,61,64]]
nb = int(TOTAL/(4*beat))+2
for b in range(nb):
    t0 = b*4*beat; r = roots[b % 4]
    drone = (tone(hz(r),4*beat)*0.5 + tone(hz(r)*1.005,4*beat)*0.5)
    add(music, lp(drone.astype(np.float32), 300)*0.22, t0)
    for q in range(16):
        tq = t0 + q*beat/4
        add(music, tick, tq, 0.12 if q % 2 else 0.2)
        # bajo pulsante en semicorcheas
        add(music, lp(tone(hz(r+12), beat/4*0.8, "saw").astype(np.float32)*env(int(beat/4*0.8*SR),0.002,0.06), 900), tq, 0.16)
    for q in (0, 1.5, 3): add(music, kick, t0+q*beat, 0.7)
    if b % 2 == 1:
        for m in stabs[b % 4]: add(music, lp((tone(hz(m),0.35,"saw")*env(int(0.35*SR),0.005,0.12)).astype(np.float32),2500), t0+2.5*beat, 0.06)
music *= np.minimum(1, np.arange(N)/(0.4*SR)).astype(np.float32)
# cortes cómicos: la música se detiene un instante en cada remate
gate = np.ones(N, np.float32)
for k in ("vecino","divertidos","suelo","trampa"):
    a = int((EV[k]+0.02)*SR); b = int((EV[k]+0.75)*SR); gate[a:b] = 0.08
gate = np.convolve(gate, np.ones(800)/800, mode="same").astype(np.float32)
fo = int(1.2*SR); gate[-fo:] *= np.linspace(1,0,fo)
music *= gate
# ducking bajo la voz
venv = np.sqrt(np.convolve(voice**2, np.ones(1300)/1300, mode="same"))
m = np.convolve((venv>0.01).astype(np.float32), np.ones(9000)/9000, mode="same")
music *= (1.0-0.5*m).astype(np.float32)
# efectos
sfx = np.zeros(N, np.float32)
def whoosh(d=0.35):
    n = int(d*SR); x = rng.standard_normal(n); tt = np.linspace(0,1,n)
    return ((lp(x,1800)*(1-tt)+(x-lp(x,500))*tt)*np.sin(np.pi*tt)**2*0.6).astype(np.float32)
def impact():
    n = int(1.0*SR); tt = np.arange(n)/SR
    return (np.sin(2*np.pi*(38+70*np.exp(-tt*10))*tt)*np.exp(-tt*3.5)+lp(rng.standard_normal(n),500)*np.exp(-tt*8)*0.9).astype(np.float32)
def boing():
    n = int(0.6*SR); tt = np.arange(n)/SR; f = 220+180*np.sin(2*np.pi*7*tt)*np.exp(-tt*3)+tt*200
    return (np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-tt*4)).astype(np.float32)
def scratch():
    n = int(0.45*SR); tt = np.arange(n)/SR; x = rng.standard_normal(n)
    f = 600+500*np.sin(2*np.pi*3*tt)
    return (lp(x,2500)*np.abs(np.sin(2*np.pi*np.cumsum(f)/SR*0.02))*np.exp(-tt*3)*1.4).astype(np.float32)
def bloop():
    out = np.zeros(int(0.7*SR), np.float32)
    for k in range(4):
        n = int(0.12*SR); tt = np.arange(n)/SR; f = 300+900*tt/0.12
        add(out, (np.sin(2*np.pi*np.cumsum(np.full(n,1.0)*f)/SR)*env(n,0.004,0.04)).astype(np.float32), k*0.13, 0.6)
    return out
def wahwah():
    out = np.zeros(int(2.2*SR), np.float32)
    for k, (m, d) in enumerate([(58,0.4),(57,0.4),(56,0.4),(55,0.9)]):
        n = int(d*SR); tt = np.arange(n)/SR
        f = hz(m)*(1+0.03*np.sin(2*np.pi*6*tt)*(k == 3))
        x = lp((2*((np.cumsum(f)/SR) % 1)-1).astype(np.float32), 900)*env(n,0.03,d*0.8)
        add(out, x, sum(dd for _, dd in [(58,0.4),(57,0.4),(56,0.4)][:k]), 0.5)
    return out
def ding():
    n = int(1.3*SR); tt = np.arange(n)/SR
    return ((np.sin(2*np.pi*1760*tt)+0.5*np.sin(2*np.pi*2640*tt)+0.3*np.sin(2*np.pi*3520*tt))*env(n,0.002,0.4)*0.5).astype(np.float32)
def dundun():
    out = np.zeros(int(2.0*SR), np.float32)
    for k, (m, d) in enumerate([(38,0.25),(39,0.25),(37,1.3)]):
        n = int(d*SR); x = (tone(hz(m),d,"saw")+tone(hz(m+12),d,"saw")*0.5)*env(n,0.004,d*0.7)
        add(out, lp(x.astype(np.float32),1200), [0,0.28,0.56][k], 0.7)
        add(out, impact(), [0,0.28,0.56][k], 0.4)
    return out
for sh in shots[1:]: add(sfx, whoosh(), sh["start"]-0.18, 0.4)
add(sfx, impact(), 0.0, 0.8)
for s in secs[1:]: add(sfx, impact(), s["start"]-0.1, 0.45)
add(sfx, boing(), EV["vecino"], 0.6)
add(sfx, scratch(), EV["divertidos"], 0.7)
add(sfx, bloop(), EV["piscina"]+0.1, 0.6)
add(sfx, wahwah(), EV["suelo"]+0.15, 0.7)
add(sfx, ding(), EV["abrelatas"]+0.1, 0.5)
add(sfx, dundun(), EV["trampa"], 0.7)
add(sfx, boing(), EV["secreta"]+0.3, 0.35)
add(sfx, impact(), EV["uno"]+0.05, 0.7)
mix = voice*1.0 + music*0.55 + sfx*0.75
mix = mix/np.max(np.abs(mix))*0.95
tmp = P("scripts","mix.f32"); np.stack([mix,mix],1).astype(np.float32).tofile(tmp)
subprocess.run(["ffmpeg","-y","-v","error","-f","f32le","-ar",str(SR),"-ac","2","-i",tmp,"-af","loudnorm=I=-14:TP=-1.5:LRA=11","-ar",str(SR),"-c:a","pcm_s16le",P("public","audio.wav")],check=True)
os.remove(tmp)
nf = int(TOTAL*FPS); spf = SR//FPS
mouth = np.array([float(np.sqrt(np.mean(voice[f*spf:(f+1)*spf]**2))) for f in range(nf)])
mouth = np.clip(mouth/np.percentile(mouth[mouth>0.005],90),0,1)
json.dump({"fps":FPS,"total":TOTAL,"frames":nf,"sections":secs,"shots":shots,"ev":EV,"mouth":[round(float(m),2) for m in mouth]}, open(P("src","timeline.json"),"w"), ensure_ascii=False)
for s in shots: print(s["img"], round(s["end"]-s["start"],2))
