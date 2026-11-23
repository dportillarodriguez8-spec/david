import json, os, re, time, subprocess, urllib.request, urllib.error
C = json.load(open('documental/narr/cands.json')); S = json.load(open('documental/narr/picksel.json'))
out = 'documental/video/public/img'; os.makedirs(out, exist_ok=True)
UA = {'User-Agent': 'DocumentaryResearchBot/1.0 (educational video production)'}
picks = {}
for pid, spec in S.items():
    src, idx = spec[0], spec[1]; c = C[src][idx]
    fn = f'{pid}.jpg'; p = f'{out}/{fn}'
    if not os.path.exists(p) and os.environ.get('OFFLINE'): continue
    if not os.path.exists(p):
        orig = (c['thumb'] or '').split('?')[0]
        m = re.match(r'(https://upload\.wikimedia\.org/wikipedia/commons)/(\w/\w\w)/(.+)$', orig)
        urls = []
        if m:
            base, h2, name = m.groups()
            if '/thumb/' in orig:
                urls.append(re.sub(r'/\d+px-', '/1920px-', orig))
            else:
                suf = '.png' if name.lower().endswith('.svg') else ('.jpg' if name.lower().endswith(('.tif', '.tiff')) else '')
                pre = 'lossy-page1-' if name.lower().endswith(('.tif', '.tiff')) else ''
                for w_ in (1920, 1280, 960):
                    urls.append(f'{base}/thumb/{h2}/{name}/{pre}{w_}px-{name}{suf}')
        urls.append(orig); data = None
        for url in urls:
            for a in range(2):
                try:
                    data = urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60).read(); break
                except urllib.error.HTTPError as e:
                    if e.code == 429: time.sleep(10 * (a + 1)); continue
                    break
                except Exception: time.sleep(5)
            if data: break
        if not data: print('FALLO', pid); continue
        tmp = p + '.src'; open(tmp, 'wb').write(data)
        subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', tmp, '-frames:v', '1', '-q:v', '3', p], check=True); os.remove(tmp)
        time.sleep(1.5)
    w, h = map(int, subprocess.check_output(['ffprobe', '-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', p]).decode().strip().split(','))
    artist = re.sub(r'\s+', ' ', c['artist']).strip() or 'Autor desconocido'
    credit = f"{artist[:60]} · {c['license']} · Wikimedia Commons"
    picks[pid] = {'file': fn, 'w': w, 'h': h, 'credit': credit, 'archive': len(spec) > 2 and spec[2] == 'a', 'caption': spec[3] if len(spec) > 3 and spec[3] else None, 'page': c['page'], 'title': c['title'], 'license': c['license'], 'artist': artist}
    if pid == '2.6': picks[pid]['recreation'] = False
    print(pid, w, h, end='; ', flush=True)
json.dump(picks, open('documental/narr/picks.json', 'w'), ensure_ascii=False, indent=1)
