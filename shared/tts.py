"""Narración con Edge TTS (es-MX-JorgeNeural) y tiempos por palabra.
Uso: python3 shared/tts.py <proyecto>   (lee <proyecto>/script.json)"""
import asyncio, json, os, ssl, sys, edge_tts, edge_tts.communicate as ec
ec._SSL_CTX = ssl.create_default_context(cafile='/root/.ccr/ca-bundle.crt')
PROXY = os.environ.get('HTTPS_PROXY') or os.environ.get('https_proxy')
proj = sys.argv[1]; cfg = json.load(open(f"{proj}/script.json"))
if cfg.get("lang"):  # voces multilingües: forzar el idioma de lectura (p. ej. es-ES)
    _mk = ec.mkssml; ec.mkssml = lambda tc, t: _mk(tc, t).replace("xml:lang='en-US'", f"xml:lang='{cfg['lang']}'")
async def main():
    out = []
    roles = cfg.get("roles", {})
    for i, s in enumerate(cfg["sentences"]):
        r = {}
        if isinstance(s, dict): r = roles.get(s.get("who", ""), {}); s = s["text"]
        for intento in range(5):
            try:
                say = cfg.get("say", {}); spoken = " ".join(next((v for k, v in say.items() if t.startswith(k)), None) and t.replace(next(k for k in say if t.startswith(k)), say[next(k for k in say if t.startswith(k))], 1) or t for t in s.split())
                rate, pitch = r.get("rate", cfg.get("rate", "+6%")), r.get("pitch", cfg.get("pitch", "+2Hz"))
                if cfg.get("energy"):  # entonación viva: gancho, preguntas y exclamaciones más agudas y rápidas; el resto alterna
                    p0, r0 = int(pitch.replace("Hz", "")), int(rate.replace("%", ""))
                    up = 7 if i == 0 else 6 if ("?" in s or "¡" in s) else (3 if i % 2 else 0)
                    pitch, rate = f"{p0 + up:+d}Hz", f"{r0 + (4 if i == 0 else 0):+d}%"
                c = edge_tts.Communicate(spoken, r.get("voice", cfg.get("voice", "es-MX-JorgeNeural")), rate=rate, pitch=pitch, volume=cfg.get("volume", "+0%"), boundary="WordBoundary", proxy=PROXY)
                words = []
                with open(f"{proj}/public/s{i}.mp3", "wb") as f:
                    async for ch in c.stream():
                        if ch["type"] == "audio": f.write(ch["data"])
                        elif ch["type"] == "WordBoundary": words.append({"w": ch["text"], "s": ch["offset"]/1e7, "e": (ch["offset"]+ch["duration"])/1e7})
                break
            except edge_tts.exceptions.NoAudioReceived:
                print("reintento frase", i); await asyncio.sleep(3)
        toks = s.split()
        if len(toks) != len(words): print("AVISO: palabras distintas en frase", i, len(toks), len(words))
        out.append({"text": s, "words": words})
    json.dump(out, open(f"{proj}/words_raw.json", "w"), ensure_ascii=False, indent=1)
asyncio.run(main())
