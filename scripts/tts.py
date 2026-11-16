import asyncio, json, os, ssl, edge_tts, edge_tts.communicate as ec
ec._SSL_CTX=ssl.create_default_context(cafile='/root/.ccr/ca-bundle.crt')
PROXY=os.environ.get('HTTPS_PROXY') or os.environ.get('https_proxy')
SENTS = [
 "¿Alguna vez te has preguntado cómo sabe una manguera de gasolina cuándo el depósito está lleno?",
 "¡Pues lo que ocurre dentro es mucho más inteligente de lo que parece!",
 "Cuando la gasolina sale de la manguera, un sistema permite que el combustible fluya hacia el depósito del coche.",
 "Pero aquí viene lo curioso: la boquilla tiene un pequeño mecanismo que detecta cuándo el nivel de gasolina llega hasta su abertura de detección.",
 "Cuando el combustible la cubre, cambia la presión del aire dentro del sistema y se activa un mecanismo automático que detiene el flujo.",
 "¡Y todo ocurre en apenas un instante!",
 "Lo más sorprendente es que no necesita una persona vigilando el depósito para saber cuándo parar.",
 "Así que la próxima vez que veas una gasolinera, recuerda: ¡esa manguera tiene un pequeño truco de ingeniería en su interior!",
]
async def main():
    out=[]
    for i,s in enumerate(SENTS):
        c=edge_tts.Communicate(s,"es-MX-JorgeNeural",rate="+6%",pitch="+2Hz",boundary="WordBoundary",proxy=PROXY)
        words=[]
        with open(f"public/s{i}.mp3","wb") as f:
            async for ch in c.stream():
                if ch["type"]=="audio": f.write(ch["data"])
                elif ch["type"]=="WordBoundary":
                    words.append({"w":ch["text"],"s":ch["offset"]/1e7,"e":(ch["offset"]+ch["duration"])/1e7})
        out.append({"text":s,"words":words})
    json.dump(out,open("scripts/words_raw.json","w"),ensure_ascii=False,indent=1)
asyncio.run(main())
