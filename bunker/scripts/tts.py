import asyncio, json, os, ssl, sys, edge_tts, edge_tts.communicate as ec
ec._SSL_CTX = ssl.create_default_context(cafile='/root/.ccr/ca-bundle.crt')
PROXY = os.environ.get('HTTPS_PROXY') or os.environ.get('https_proxy')
RATE = sys.argv[1] if len(sys.argv) > 1 else "+15%"
SECS = [
 "¿Y si mañana ocurre un apocalipsis zombi? Tranquilo, hoy vamos a preparar un búnker en tu jardín. ¡Porque tu vecino no te va a salvar!",
 "Primero, busca un lugar adecuado. Nada de ponerte a cavar un agujero gigante sin saber lo que haces. Los derrumbamientos no son precisamente divertidos.",
 "Segundo, consulta con un profesional para diseñar un refugio seguro. Necesitas estructura resistente, protección frente al agua y ventilación adecuada. ¡No queremos convertirlo en una piscina subterránea!",
 "Tercero, prepara el interior: una cama, iluminación, comunicación y espacio para guardar provisiones. Porque sobrevivir está bien, pero dormir en el suelo durante tres días no.",
 "Cuarto, almacena agua potable, alimentos no perecederos, una linterna, una radio y un botiquín. ¡Y no olvides un abrelatas!",
 "Quinto, organiza una salida segura y comprueba que puedas comunicarte con el exterior. Un búnker sin salida no es un refugio, ¡es una trampa!",
 "Y listo: ya tienes el proyecto de tu refugio preparado. Ahora solo falta convencer a tu familia de que esto no es una excusa para tener una habitación secreta. ¿Tú construirías uno?",
]
async def main():
    out = []
    for i, s in enumerate(SECS):
        c = edge_tts.Communicate(s, "es-MX-JorgeNeural", rate=RATE, pitch="-2Hz", boundary="WordBoundary", proxy=PROXY)
        words = []
        with open(f"public/v{i}.mp3", "wb") as f:
            async for ch in c.stream():
                if ch["type"] == "audio": f.write(ch["data"])
                elif ch["type"] == "WordBoundary":
                    words.append({"w": ch["text"], "s": ch["offset"]/1e7, "e": (ch["offset"]+ch["duration"])/1e7})
        out.append({"text": s, "words": words})
    json.dump(out, open("scripts/words_raw.json", "w"), ensure_ascii=False, indent=1)
asyncio.run(main())
