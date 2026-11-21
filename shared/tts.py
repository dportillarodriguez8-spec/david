"""Narración con Edge TTS (es-MX-JorgeNeural) y tiempos por palabra.
Uso: python3 shared/tts.py <proyecto>   (lee <proyecto>/script.json)"""
import asyncio, json, os, ssl, sys, edge_tts, edge_tts.communicate as ec
ec._SSL_CTX = ssl.create_default_context(cafile='/root/.ccr/ca-bundle.crt')
PROXY = os.environ.get('HTTPS_PROXY') or os.environ.get('https_proxy')
proj = sys.argv[1]; cfg = json.load(open(f"{proj}/script.json"))
async def main():
    out = []
    roles = cfg.get("roles", {})
    for i, s in enumerate(cfg["sentences"]):
        r = {}
        if isinstance(s, dict): r = roles.get(s.get("who", ""), {}); s = s["text"]
        c = edge_tts.Communicate(s, r.get("voice", cfg.get("voice", "es-MX-JorgeNeural")), rate=r.get("rate", cfg.get("rate", "+6%")), pitch=r.get("pitch", cfg.get("pitch", "+2Hz")), boundary="WordBoundary", proxy=PROXY)
        words = []
        with open(f"{proj}/public/s{i}.mp3", "wb") as f:
            async for ch in c.stream():
                if ch["type"] == "audio": f.write(ch["data"])
                elif ch["type"] == "WordBoundary": words.append({"w": ch["text"], "s": ch["offset"]/1e7, "e": (ch["offset"]+ch["duration"])/1e7})
        toks = s.split()
        if len(toks) != len(words): print("AVISO: palabras distintas en frase", i, len(toks), len(words))
        out.append({"text": s, "words": words})
    json.dump(out, open(f"{proj}/words_raw.json", "w"), ensure_ascii=False, indent=1)
asyncio.run(main())
