# ¿Cómo sabe una manguera de gasolina cuándo el depósito está lleno?

Vídeo educativo animado (1080×1920, 9:16, 30 fps, ~54 s) hecho con React + Remotion.

**Vídeo final:** `output/manguera-gasolina.mp4`

## Regenerar
```bash
npm install
pip install edge-tts numpy
python3 scripts/tts.py          # narración (voz es-MX-JorgeNeural) + tiempos por palabra
python3 scripts/build_audio.py  # música y efectos sintetizados, mezcla y src/timeline.json
./scripts/render.sh             # render Remotion + mezcla de audio -> output/
npm run studio                  # vista previa interactiva
```

## Componentes
`src/Character.jsx`, `AnimatedText.jsx`, `FloatingCards.jsx`, `GasStation.jsx`, `FuelNozzle.jsx`,
`FuelMechanism.jsx`, `Scene.jsx`, `Subtitles.jsx`, `MainVideo.jsx` y una escena por archivo en `src/scenes/`.
