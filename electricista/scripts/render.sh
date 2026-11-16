#!/usr/bin/env bash
# Renderiza el anuncio de IP Electricidad en 4K (2160x3840, 9:16, 30 fps) y añade el audio.
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p ../output
export NO_PROXY="localhost,127.0.0.1,${NO_PROXY:-}"
npx remotion render src/index.js IPElectricidad ../output/_ip_mudo.mp4 --public-dir=public --scale=2 --concurrency=3 --muted --timeout=120000
ffmpeg -y -v error -i ../output/_ip_mudo.mp4 -i public/audio.wav -map 0:v -map 1:a -c:v libx264 -preset slow -crf 17 -pix_fmt yuv420p -profile:v high -level 5.1 -r 30 -c:a aac -b:a 192k -shortest -movflags +faststart ../output/ip-electricidad-4k.mp4
rm ../output/_ip_mudo.mp4
echo "Listo: output/ip-electricidad-4k.mp4"
