#!/usr/bin/env bash
# Renderiza el Short del búnker y añade la pista de audio.
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p ../output
export NO_PROXY="localhost,127.0.0.1,${NO_PROXY:-}"
npx remotion render src/index.js BunkerShort ../output/_bunker_mudo.mp4 --public-dir=public --concurrency=3 --muted
ffmpeg -y -v error -i ../output/_bunker_mudo.mp4 -i public/audio.wav -map 0:v -map 1:a -c:v libx264 -preset slow -crf 18 -pix_fmt yuv420p -profile:v high -r 30 -c:a aac -b:a 192k -shortest -movflags +faststart ../output/bunker-jardin.mp4
rm ../output/_bunker_mudo.mp4
echo "Listo: output/bunker-jardin.mp4"
