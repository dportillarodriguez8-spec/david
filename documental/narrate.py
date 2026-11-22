"""Narración del documental: un archivo por segmento, con registros de voz y silencios."""
import asyncio, json, os, re, ssl, subprocess, edge_tts, edge_tts.communicate as ec
ec._SSL_CTX = ssl.create_default_context(cafile='/root/.ccr/ca-bundle.crt')
PROXY = os.environ.get('HTTPS_PROXY') or os.environ.get('https_proxy')
V = 'es-ES-AlvaroNeural'
REG = {'MISTERIO': ('-10%', '-6Hz'), 'DOCUMENTAL': ('+0%', '-3Hz'), 'TENSIÓN': ('+8%', '-3Hz'), 'REFLEXIÓN': ('-12%', '-6Hz'), None: ('+0%', '-3Hz')}
D = 'documental/narr'
B = json.load(open(f'{D}/blocks.json'))
def dur(p): return float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', p]))
async def main():
    plan = []
    for bi, b in enumerate(B):
        txt = ' '.join(b['text']).replace('»', '').replace('«', '"')
        segs = re.split(r'\s*(‖‖|‖)\s*', txt)
        rate, pitch = REG[b['reg']]; k = 0
        for s in segs:
            if s in ('‖', '‖‖'): plan.append({'b': bi, 'sil': 2.0 if s == '‖‖' else 1.0}); continue
            s = re.sub(r'\s*/\s*', ' ', s).strip()
            if not s: continue
            p = f'{D}/b{bi:03d}_{k}.mp3'; k += 1
            if not os.path.exists(p):
                await edge_tts.Communicate(s, V, rate=rate, pitch=pitch, proxy=PROXY).save(p)
            plan.append({'b': bi, 'file': p, 'text': s, 'dur': dur(p)})
        plan.append({'b': bi, 'sil': 0.45})
    json.dump(plan, open(f'{D}/plan.json', 'w'), ensure_ascii=False, indent=1)
    tot = sum(x.get('dur', x.get('sil', 0)) for x in plan); print('total', round(tot / 60, 2), 'min', len(plan))
asyncio.run(main())
