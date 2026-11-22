import re, json, sys
md = open('documental/1000-formas-de-morir-guion.md').read()
parts = md.split('# PARTE II — GUION')[1].split('# PARTE III')[0]
blocks = []; story = 0; cur = None
for line in parts.split('\n'):
    m = re.match(r'^## (HISTORIA (\d+)|0:00)', line)
    if m: story = int(m.group(2)) if m.group(2) else 0
    m = re.match(r'^\*\*(\d+:\d+)[–-](\d+:\d+)\*\*(.*)', line)
    if m:
        cur = {"story": story, "t0": m.group(1), "t1": m.group(2), "planos": re.findall(r'\d+\.\d+', m.group(3)), "reg": None, "text": []}
        blocks.append(cur); continue
    if cur is None: continue
    if line.startswith('[') and cur['reg'] is None and any(k in line for k in ('MISTERIO','DOCUMENTAL','TENSIÓN','REFLEXIÓN')):
        cur['reg'] = next(k for k in ('MISTERIO','DOCUMENTAL','TENSIÓN','REFLEXIÓN') if k in line.split('·')[0] or k in line[:40])
    if line.startswith('«'):
        t = line.strip()[1:]
        t = t.replace('» ‖', ' ‖').rstrip('»')
        t = re.sub(r'\s*‖\s*$', ' ‖', t)
        cur['text'].append(t.replace('**', ''))
blocks = [b for b in blocks if b['text']]
json.dump(blocks, open('documental/narr/blocks.json', 'w'), ensure_ascii=False, indent=1)
print(len(blocks), sum(len(' '.join(b['text']).split()) for b in blocks), 'palabras')
for b in blocks[:4]: print(b['story'], b['t0'], b['reg'], b['planos'], ' '.join(b['text'])[:90])
