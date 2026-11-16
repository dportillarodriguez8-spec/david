"""Música electrónica 128 BPM + efectos, sincronizada con los planos -> public/audio.wav y src/timeline.json"""
import json, subprocess, os, numpy as np
SR, FPS, BPM = 44100, 30, 100
beat = 60/BPM; bar = 4*beat
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
P = lambda *a: os.path.join(R, *a)
# planos en compases
SHOTS = [("hook",0,1.5),("intro",1.5,2.5),("untangle",2.5,4),("zip",4,5),("sparks",5,6.5),
         ("breakers",6.5,7.5),("screw",7.5,8.5),("compare",8.5,9.5),("hero",9.5,11),("outro",11,13)]
TOTAL = 13*bar
N = int(TOTAL*SR)
rng = np.random.default_rng(5)
def lp(x, fc):
    a = np.exp(-2*np.pi*fc/SR); y = np.empty_like(x); acc = 0.0
    for i in range(len(x)): acc = (1-a)*x[i]+a*acc; y[i] = acc
    return y
def env(n, a=0.002, d=0.2): t = np.arange(n)/SR; return np.minimum(1, t/a)*np.exp(-t/d)
def add(buf, x, t0, g=1.0):
    a = int(t0*SR)
    if a < 0: x = x[-a:]; a = 0
    n = min(len(x), len(buf)-a)
    if n > 0: buf[a:a+n] += g*np.asarray(x[:n], np.float32)
hz = lambda m: 440*2**((m-69)/12)
def saw(f, d): t = np.arange(int(d*SR))/SR; return 2*((t*f) % 1)-1
def sine(f, d): t = np.arange(int(d*SR))/SR; return np.sin(2*np.pi*f*t)
music = np.zeros(N, np.float32); sfx = np.zeros(N, np.float32)
kn = int(0.35*SR); tk = np.arange(kn)/SR
kick = np.sin(2*np.pi*(48+120*np.exp(-tk*30))*tk)*np.exp(-tk*8)
clap = rng.standard_normal(int(0.2*SR)); clap = (clap-lp(clap,1000))*env(len(clap),0.001,0.06)
hat = rng.standard_normal(int(0.05*SR)); hat = (hat-lp(hat,7000))*env(len(hat),0.0005,0.015)
# música tranquila: piano eléctrico suave + pad cálido + bajo redondo + shaker muy suave
prog = [(48,[60,64,67,71]),(43,[59,62,67,71]),(45,[60,64,69,72]),(41,[60,65,69,72])]  # Cmaj7 G Am F
def piano(f, d):
    n = int(d*SR); t = np.arange(n)/SR
    x = np.sin(2*np.pi*f*t) + 0.35*np.sin(2*np.pi*2*f*t)*np.exp(-t*3) + 0.12*np.sin(2*np.pi*3*f*t)*np.exp(-t*5)
    return (x*np.minimum(1, t/0.006)*np.exp(-t*2.2)).astype(np.float32)
shaker = rng.standard_normal(int(0.08*SR)); shaker = (shaker-lp(shaker,5000))*env(len(shaker),0.01,0.03)
for b in range(13):
    t0 = b*bar; root, ch = prog[b % 4]
    # pad
    padd = sum(np.sin(2*np.pi*hz(m)*(1+0.002*k)*np.arange(int(bar*SR))/SR) for m in ch for k in (-1,1))
    fade = np.minimum(1, np.arange(int(bar*SR))/(0.5*SR)) * np.minimum(1, (int(bar*SR)-np.arange(int(bar*SR)))/(0.3*SR))
    add(music, (padd*fade).astype(np.float32), t0, 0.022)
    # bajo
    add(music, (np.sin(2*np.pi*hz(root)*np.arange(int(bar*0.95*SR))/SR)*env(int(bar*0.95*SR),0.02,1.2)).astype(np.float32), t0, 0.22)
    add(music, (np.sin(2*np.pi*hz(root+7)*np.arange(int(beat*1.9*SR))/SR)*env(int(beat*1.9*SR),0.02,0.6)).astype(np.float32), t0+2*beat, 0.12)
    # arpegio de piano en corcheas
    pat = [0,1,2,3,2,1,2,3]
    for k in range(8):
        m = ch[pat[k]] + (12 if b >= 2 and k == 3 else 0)
        add(music, piano(hz(m), 1.4), t0+k*beat/2, 0.09 if b >= 1 else 0.06)
    # melodía sencilla en compases alternos
    if b % 2 == 1 and b < 12:
        for k, (st_, m) in enumerate([(0, ch[3]+12), (1.5, ch[2]+12), (2, ch[1]+12), (3, ch[2]+12)]):
            add(music, piano(hz(m), 1.6), t0+st_*beat, 0.11)
    if b >= 2:
        for q in range(8): add(music, shaker, t0+q*beat/2, 0.05 if q % 2 else 0.03)
music = lp(music, 4500).astype(np.float32)
# riser antes de la cámara lenta y antes del final
def riser(d):
    n = int(d*SR); t = np.arange(n)/SR; f = 200+1800*(t/d)**2
    return (np.sin(2*np.pi*np.cumsum(f)/SR)*0.3+(rng.standard_normal(n)-lp(rng.standard_normal(n),1500))*0.4)*(t/d)**2
add(music, riser(bar), 4*bar, 0.08); add(music, riser(bar), 8.5*bar, 0.08)
fo = int(1.5*SR); music[-fo:] *= np.linspace(1,0,fo)
def whoosh(d=0.3):
    n = int(d*SR); x = rng.standard_normal(n); t = np.linspace(0,1,n)
    return (lp(x,2000)*(1-t)+(x-lp(x,600))*t)*np.sin(np.pi*t)**2*0.6
def impact():
    n = int(0.9*SR); t = np.arange(n)/SR
    return np.sin(2*np.pi*(40+80*np.exp(-t*10))*t)*np.exp(-t*4)+lp(rng.standard_normal(n),700)*np.exp(-t*9)*0.7
def click(f=3000):
    n = int(0.08*SR); t = np.arange(n)/SR
    return (rng.standard_normal(n)*env(n,0.0003,0.004)+np.sin(2*np.pi*f*t)*env(n,0.0003,0.01))*0.8
def zip_tie():
    out = np.zeros(int(0.35*SR), np.float32)
    for k in range(9): add(out, click(2200+k*150), k*0.03, 0.5)
    return out
def clack():
    n = int(0.2*SR); t = np.arange(n)/SR
    return (np.sin(2*np.pi*900*t)*env(n,0.0005,0.02)+rng.standard_normal(n)*env(n,0.0003,0.006)+np.sin(2*np.pi*180*t)*env(n,0.001,0.04))
def zap(d=0.5):
    n = int(d*SR); x = rng.standard_normal(n)
    buzz = np.sign(np.sin(2*np.pi*120*np.arange(n)/SR))*0.3
    return (x-lp(x,2500))*np.exp(-np.arange(n)/SR*6)*(0.5+0.5*(rng.random(n) > 0.6))+buzz*np.exp(-np.arange(n)/SR*8)
def slowed(x, k): idx = np.arange(0, len(x)-1, 1/k); return np.interp(idx, np.arange(len(x)), x)
def ratchet():
    out = np.zeros(int(0.6*SR), np.float32)
    for k in range(8): add(out, click(1500), k*0.07, 0.6)
    return out
def ding():
    n = int(1.5*SR); t = np.arange(n)/SR
    return (np.sin(2*np.pi*1568*t)+0.5*np.sin(2*np.pi*2352*t))*env(n,0.002,0.5)*0.5
st = {n: a*bar for n, a, b in SHOTS}
for n, a, b in SHOTS[1:]: add(sfx, whoosh(), a*bar-0.15, 0.18)
add(sfx, impact(), 0, 0.2)
add(sfx, ding(), st["intro"]+0.5, 0.3)
for k in range(4): add(sfx, zip_tie(), st["zip"]+0.3+k*beat, 0.3)
add(sfx, zap(0.4), st["sparks"]-0.05, 0.18)
add(sfx, lp(slowed(zap(0.5), 3).astype(np.float32), 3000), st["sparks"]+0.1, 0.22)
for k in range(6): add(sfx, clack(), st["breakers"]+0.15+k*beat*0.6, 0.35)
add(sfx, ratchet(), st["screw"]+0.3, 0.6); add(sfx, ratchet(), st["screw"]+1.0, 0.5)
add(sfx, whoosh(0.5), st["compare"]+0.6, 0.5)
add(sfx, impact(), st["hero"], 0.2); add(sfx, ding(), st["hero"]+0.05, 0.3)
add(sfx, impact(), st["outro"]+0.2, 0.15)
mix = music*1.0 + sfx*0.6
mix = mix/np.max(np.abs(mix))*0.95
tmp = P("scripts","mix.f32"); np.stack([mix,mix],1).astype(np.float32).tofile(tmp)
subprocess.run(["ffmpeg","-y","-v","error","-f","f32le","-ar",str(SR),"-ac","2","-i",tmp,"-af","loudnorm=I=-15:TP=-1.5:LRA=11","-ar",str(SR),"-c:a","pcm_s16le",P("public","audio.wav")],check=True)
os.remove(tmp)
json.dump({"fps":FPS,"bpm":BPM,"beat":beat,"total":TOTAL,"frames":int(round(TOTAL*FPS)),
           "shots":[{"name":n,"start":round(a*bar,4),"end":round(b*bar,4)} for n,a,b in SHOTS]}, open(P("src","timeline.json"),"w"))
print("TOTAL", round(TOTAL,2))
