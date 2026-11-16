#!/usr/bin/env bash
# Renderiza el vídeo (imagen) con Remotion y añade la pista de audio final.
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p output
export NO_PROXY="localhost,127.0.0.1,${NO_PROXY:-}"
npx remotion render MainVideo output/_video_mudo.mp4 --concurrency=3 --muted
ffmpeg -y -v error -i output/_video_mudo.mp4 -i public/audio.wav -map 0:v -map 1:a -c:v libx264 -preset slow -crf 18 -pix_fmt yuv420p -profile:v high -r 30 -c:a aac -b:a 192k -shortest -movflags +faststart output/manguera-gasolina.mp4
rm output/_video_mudo.mp4
echo "Listo: output/manguera-gasolina.mp4"
