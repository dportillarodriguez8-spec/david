import json, os, re, time, subprocess, urllib.request
C = json.load(open('documental/narr/cands.json')); S = json.load(open('documental/narr/picksel.json'))
out = 'documental/video/public/img'; os.makedirs(out, exist_ok=True)
UA = {'User-Agent': 'DocumentaryResearchBot/1.0 (educational video production)'}
picks = {}
for pid, spec in S.items():
    src, idx = spec[0], spec[1]; c = C[src][idx]
    fn = f'{pid}.jpg'; p = f'{out}/{fn}'
    if not os.path.exists(p):
        url = (c['thumb'] or '').replace('/2400px-', '/1920px-')
        for a in range(5):
            try:
                data = urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60).read(); break
            except Exception as e:
                time.sleep(4 * (a + 1)); data = None
        if not data: print('FALLO', pid); continue
        tmp = p + '.src'; open(tmp, 'wb').write(data)
        subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', tmp, '-frames:v', '1', '-q:v', '3', p], check=True); os.remove(tmp)
        time.sleep(1.2)
    w, h = map(int, subprocess.check_output(['ffprobe', '-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', p]).decode().strip().split(','))
    artist = re.sub(r'\s+', ' ', c['artist']).strip() or 'Autor desconocido'
    credit = f"{artist[:60]} · {c['license']} · Wikimedia Commons"
    picks[pid] = {'file': fn, 'w': w, 'h': h, 'credit': credit, 'archive': len(spec) > 2 and spec[2] == 'a', 'caption': spec[3] if len(spec) > 3 and spec[3] else None, 'page': c['page'], 'title': c['title'], 'license': c['license'], 'artist': artist}
    if pid == '2.6': picks[pid]['recreation'] = False
    print(pid, w, h, end='; ', flush=True)
json.dump(picks, open('documental/narr/picks.json', 'w'), ensure_ascii=False, indent=1)
