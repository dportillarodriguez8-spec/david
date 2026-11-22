"""Busca candidatos en Wikimedia Commons por plano y guarda licencia/autor."""
import json, re, sys, urllib.parse, urllib.request, os
API = 'https://commons.wikimedia.org/w/api.php'
UA = {'User-Agent': 'DocumentaryResearchBot/1.0 (educational video production)'}
OK = re.compile(r'^(pd|public domain|cc0|cc[- ]by(-sa)?[- ]?[0-9.]*|cc by(-sa)? [0-9.]+)', re.I)
def api(**p):
    p.update(format='json'); u = API + '?' + urllib.parse.urlencode(p)
    return json.load(urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=30))
def search(q, n=6):
    r = api(action='query', generator='search', gsrsearch=f'{q} filetype:bitmap', gsrnamespace=6, gsrlimit=n, prop='imageinfo', iiprop='url|size|extmetadata', iiurlwidth=2400)
    out = []
    for pg in sorted(r.get('query', {}).get('pages', {}).values(), key=lambda x: x.get('index', 0)):
        ii = pg['imageinfo'][0]; m = ii.get('extmetadata', {})
        g = lambda k: re.sub('<[^>]+>', '', m.get(k, {}).get('value', '')).strip()
        lic = g('LicenseShortName')
        out.append({'title': pg['title'], 'thumb': ii.get('thumburl'), 'w': ii['width'], 'h': ii['height'], 'page': ii['descriptionurl'], 'license': lic, 'licok': bool(OK.match(lic)) or 'public domain' in lic.lower(), 'artist': g('Artist')[:120], 'date': g('DateTimeOriginal')[:40], 'desc': g('ImageDescription')[:160]})
    return out
if __name__ == '__main__':
    qs = json.load(open(sys.argv[1])); res = {}
    for k, q in qs.items():
        try: res[k] = search(q)
        except Exception as e: res[k] = []; print('ERR', k, e)
        print(k, q, len(res[k]), sum(x['licok'] for x in res[k]))
    json.dump(res, open(sys.argv[2], 'w'), ensure_ascii=False, indent=1)
