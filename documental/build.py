"""Construye timeline.json: narración + planos (fotos elegidas) + tarjetas + rótulos + frases clave.
Requiere: narr/plan.json (narrate.py), narr/blocks.json (parse.py), narr/picks.json (fotos elegidas y descargadas)."""
import json, re, subprocess
FPS = 30
D = 'documental'
md = open(f'{D}/1000-formas-de-morir-guion.md').read()
plan = json.load(open(f'{D}/narr/plan.json')); blocks = json.load(open(f'{D}/narr/blocks.json'))
picks = json.load(open(f'{D}/narr/picks.json'))  # {plano: {file,w,h,credit,archive,caption?,recreation?}}

# Movimiento de cámara por plano (columna «Cámara» de las tablas)
cam = {}
for line in md.split('\n'):
    m = re.match(r'^\| (\d+\.\d+) \|(.*)', line)
    if m: cells = [c.strip() for c in m.group(2).split('|')]; cam[m.group(1)] = cells[3]
def move_of(pid, k):
    c = cam.get(pid, '')
    if 'PUSH-IN' in c: return 'pushin'
    if 'PULL-OUT' in c or 'Corte' in c: return 'pullout'
    if 'PAN' in c: return 'panR' if k % 2 else 'panL'
    if 'TILT' in c: return 'tiltD' if 'arriba abajo' in c else 'tiltU'
    if 'DOC-ZOOM' in c: return 'doczoom'
    if '2.5D' in c: return 'parallax'
    if 'MAPA' in c: return 'pushin'
    return ['pushin', 'panR', 'pullout', 'panL'][k % 4]
ALT = {'pushin': 'panR', 'pullout': 'panL', 'panR': 'pushin', 'panL': 'pullout', 'tiltU': 'pushin', 'tiltD': 'pullout', 'doczoom': 'pullout', 'parallax': 'panL', 'still': 'pushin'}

STORY = {
 1: ('1', 'POMPEYA', 'Año 79 d. C.', 'Pompeya · Bahía de Nápoles (Italia)', 45, 'wind'),
 2: ('2', 'TITANIC', '14 – 15 de abril de 1912', 'Atlántico Norte', 43, 'sea'),
 3: ('3', 'HINDENBURG', '6 de mayo de 1937', 'Lakehurst, Nueva Jersey (EE. UU.)', 41, 'wind'),
 4: ('4', 'LAGO NYOS', '21 de agosto de 1986', 'Región noroeste de Camerún', 40, 'night'),
 5: ('5', 'MONTE PELÉE', '8 de mayo de 1902', 'Saint-Pierre, Martinica', 42, 'rain'),
 6: ('6', 'LA GRAN NIEBLA', '5 – 9 de diciembre de 1952', 'Londres (Reino Unido)', 38, 'city'),
 7: ('7', 'FÁBRICA TRIANGLE', '25 de marzo de 1911', 'Nueva York (EE. UU.)', 44, 'city'),
 8: ('8', 'MONTE SANTA HELENA', '18 de mayo de 1980', 'Estado de Washington (EE. UU.)', 41, 'wind'),
 9: ('9', 'EXPEDICIÓN FRANKLIN', '1845 – 1848', 'Ártico canadiense', 40, 'wind'),
 10: ('10', 'LA PANDEMIA DE 1918', '1918 – 1920', 'Todo el mundo', 45, 'city'),
}
# Planos de cada historia, en orden de la tabla
pool = {}
for pid in cam:
    s = int(pid.split('.')[0]); n = int(pid.split('.')[1])
    if n == 0: continue
    pool.setdefault(s, []).append(pid)
for s in pool: pool[s].sort(key=lambda p: int(p.split('.')[1]))

# Frases clave (subtítulos selectivos) a partir de los rótulos [R: …] del bloque
def rlabels(b):
    return []

# --- 1) Línea de tiempo de audio con tarjetas de capítulo
t = 0.0; audio = []; silences = []; cards = []; chapters = []; bt = {}
CARD = 4.0
prev = 0
for bi, b in enumerate(blocks):
    if b['story'] != prev and b['story'] > 0:
        if chapters: chapters[-1]['end'] = t
        k, title, date, place, root, amb = STORY[b['story']]
        cards.append({'start': round(t * FPS), 'frames': round(CARD * FPS), 'kicker': f'HISTORIA {k}', 'title': title, 'sub': date, 'story': b['story']})
        t += CARD + 0.3
        chapters.append({'start': t, 'end': None, 'root': root, 'amb': amb, 'story': b['story']})
        prev = b['story']
    elif not chapters:
        chapters.append({'start': 0, 'end': None, 'root': 40, 'amb': 'wind', 'story': 0})
    t0 = t
    for x in plan:
        if x['b'] != bi: continue
        if 'file' in x: audio.append({'t': round(t, 3), 'file': x['file'], 'text': x['text'], 'dur': x['dur']}); t += x['dur']
        else:
            if x['sil'] >= 2: silences.append([t + 0.1, t + x['sil'] - 0.1])
            t += x['sil']
    bt[bi] = (t0, t)
chapters[-1]['end'] = t + 4
TOTAL = t + 4.0

# --- 2) Planos
shots = []; used = {}
def add_shot(pid, a, b, k):
    pk = picks.get(pid)
    if not pk: return False
    mv = move_of(pid, k); dur = b - a
    parts = [(a, b)] if dur <= 8.5 else [(a + i * dur / int(dur // 6 + 1), a + (i + 1) * dur / int(dur // 6 + 1)) for i in range(int(dur // 6 + 1))]
    for j, (x0, x1) in enumerate(parts):
        shots.append({'id': pid, 'start': round(x0 * FPS), 'frames': max(30, round((x1 - x0) * FPS)), 'file': pk['file'], 'w': pk['w'], 'h': pk['h'], 'move': mv if j % 2 == 0 else ALT[mv], 'credit': pk['credit'], 'archive': pk.get('archive', False), 'caption': pk.get('caption'), 'recreation': pk.get('recreation', False), 'origin': pk.get('origin')})
    return True
INTRO = {0: ['0.1'], 1: ['0.2', '0.3', '0.4', '0.5', '0.6', '0.7', '0.8', '0.9'], 2: ['0.1'], 3: ['1.1']}
k = 0
for bi, b in enumerate(blocks):
    a, e = bt[bi]; s = b['story']
    if s == 0: ids = INTRO.get(bi, ['0.1'])
    else:
        ids = [p for p in b['planos'] if p in picks]
        if not ids:  # bloque sin planos indicados: siguiente plano no usado de la historia
            rest = [p for p in pool.get(s, []) if p in picks and p not in used] or [p for p in pool.get(s, []) if p in picks]
            ids = rest[:1]
        # si un plano indicado es un rango «1.2–1.3», incluir intermedios
    ids = [p for p in ids if p in picks]
    if not ids: continue
    # variedad: si el bloque es largo, añadir las fotos menos usadas de la misma historia
    if s > 0:
        avail = [p for p in pool.get(s, []) if p in picks]
        while (e - a) / len(ids) > 7.5 and len(ids) < len(avail):
            cand = sorted([p for p in avail if p not in ids], key=lambda p: (used.get(p, 0), avail.index(p)))
            ids.append(cand[0])
    # extender el primer plano del bloque hasta el final del plano anterior (sin huecos)
    seg = (e - a) / len(ids)
    for j, pid in enumerate(ids):
        add_shot(pid, a + j * seg, a + (j + 1) * seg, k); used[pid] = used.get(pid, 0) + 1; k += 1
# encuadres distintos cuando una foto se repite (detalles de la misma imagen)
ORI = ['50% 50%', '30% 35%', '70% 40%', '40% 70%', '65% 65%', '50% 25%']
cnt = {}
for sh in shots:
    n_ = cnt.get(sh['file'], 0); cnt[sh['file']] = n_ + 1
    if n_ and not sh.get('origin'):
        sh['origin'] = ORI[n_ % len(ORI)]
        if sh['move'] in ('pullout', 'panL', 'panR', 'still'): sh['move'] = 'pushin' if n_ % 2 else 'doczoom'
# rellenar huecos entre planos (tarjetas aparte)
shots.sort(key=lambda s: s['start'])
for i in range(len(shots) - 1):
    gap = shots[i + 1]['start'] - (shots[i]['start'] + shots[i]['frames'])
    if 0 < gap < 6 * FPS and not any(c['start'] <= shots[i]['start'] + shots[i]['frames'] < c['start'] + c['frames'] for c in cards):
        shots[i]['frames'] += gap

# --- 3) Rótulos de fecha y lugar (al inicio de cada historia)
lowers = []
for c in cards:
    k_, title, date, place, *_ = STORY[c['story']]
    lowers.append({'start': c['start'] + c['frames'] + 15, 'frames': 6 * FPS, 'top': date, 'bottom': place.upper()})

# --- 4) Frases clave: rótulos [R: …] del guion, colocados en su bloque
keys = []
sec = md.split('# PARTE II — GUION')[1].split('# PARTE III')[0]
cur = -1; bmap = {}
lines = sec.split('\n'); bi = -1
for line in lines:
    if re.match(r'^\*\*(\d+:\d+)[–-](\d+:\d+)\*\*', line):
        # ¿este encabezado corresponde a un bloque con narración?
        nxt = None
        bi_candidates = [i for i, b in enumerate(blocks) if b['t0'] == re.match(r'^\*\*(\d+:\d+)', line).group(1)]
        cur = bi_candidates[0] if bi_candidates else cur
    for r in re.findall(r'\[R: «?([^»\]]+)»?\]', line):
        if cur in bt and 'título' not in r:
            a, e = bt[cur]; txt = r.strip().strip('«»"')
            big = txt.startswith('✔')
            keys.append({'start': round((a + 0.6) * FPS), 'frames': round(min(6, max(3.5, e - a - 0.8)) * FPS), 'text': txt, 'style': 'big' if big else 'note', 'color': '#e8c97a' if big else None})
# Título del documental en la intro
a, e = bt[3]
keys.append({'start': round((a + 1) * FPS), 'frames': round((e - a + 0.5) * FPS), 'text': '1000 FORMAS DE MORIR', 'style': 'big'})

# --- 5) Boca del narrador: volumen de la voz por fotograma (0-3)
import numpy as np
NF = round(TOTAL * FPS); lev = np.zeros(NF)
for a_ in audio:
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', a_['file'], '-f', 's16le', '-ac', '1', '-ar', '12000', '-'], capture_output=True).stdout
    x = np.frombuffer(raw, np.int16).astype(np.float32) / 32768; spf = 400
    n = len(x) // spf; r = np.sqrt((x[:n * spf].reshape(n, spf) ** 2).mean(1))
    i0 = round(a_['t'] * FPS); lev[i0:i0 + n] = np.maximum(lev[i0:i0 + n], r[:max(0, NF - i0)])
ref = np.percentile(lev[lev > 0.005], 80)
mouth = ''.join('0' if v < 0.012 else '1' if v < ref * 0.45 else '2' if v < ref * 0.85 else '3' for v in lev)
# --- 6) Subtítulos completos: frases de ≤ 2 líneas, tiempo proporcional a los caracteres
subs = []
def chunks(text, mx=84):
    words = text.split(); out = []; cur = ''
    for w in words:
        if cur and len(cur) + 1 + len(w) > mx: out.append(cur); cur = w
        else: cur = (cur + ' ' + w).strip()
        if cur.endswith(('.', '?', '!', ';', ':')) and len(cur) > 30: out.append(cur); cur = ''
    if cur: out.append(cur)
    return out
for a_ in audio:
    cs = chunks(a_['text']); tot = sum(len(c) for c in cs); t_ = a_['t']
    for c in cs:
        d = a_['dur'] * len(c) / tot; subs.append({'t': round(t_, 3), 'dur': round(d, 3), 'text': c}); t_ += d
tl = {'fps': FPS, 'frames': round(TOTAL * FPS), 'shots': shots, 'cards': cards, 'lowers': lowers, 'keys': keys, 'audio': audio, 'silences': silences, 'chapters': chapters, 'mouth': mouth, 'subs': [{'start': round(x['t'] * FPS), 'frames': max(10, round(x['dur'] * FPS)), 'text': x['text']} for x in subs]}
json.dump(tl, open(f'{D}/video/src/timeline.json', 'w'), ensure_ascii=False)
# Subtítulos SRT completos y capítulos para YouTube
def ts(x): h = int(x // 3600); m = int(x % 3600 // 60); s = x % 60; return f'{h:02d}:{m:02d}:{int(s):02d},{int((s % 1) * 1000):03d}'
with open(f'{D}/subtitulos.srt', 'w') as f:
    for i, a_ in enumerate(subs): f.write(f"{i + 1}\n{ts(a_['t'])} --> {ts(a_['t'] + a_['dur'])}\n{a_['text']}\n\n")
with open(f'{D}/capitulos.txt', 'w') as f:
    f.write('00:00 Introducción\n')
    for c in cards:
        x = c['start'] / FPS; k_, title, date, *_ = STORY[c['story']]
        f.write(f"{int(x // 60):02d}:{int(x % 60):02d} {title.title() if c['story'] != 10 else 'La pandemia de 1918'} ({date})\n")
print('total', round(TOTAL / 60, 2), 'min · planos', len(shots), '· claves', len(keys), '· sin foto:', [p for s in pool for p in pool[s] if p not in picks])
