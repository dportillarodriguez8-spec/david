#!/usr/bin/env bash
# Uso: shared/render.sh <proyecto> <IdComposición> <salida.mp4>
set -euo pipefail
cd "$(dirname "$0")/.."
P=$1; ID=$2; OUT=$3
mkdir -p output
export NO_PROXY="localhost,127.0.0.1,${NO_PROXY:-}"
npx remotion render $P/src/index.js $ID output/_${P}_mudo.mp4 --public-dir=$P/public --concurrency=3 --muted --timeout=120000
ffmpeg -y -v error -i output/_${P}_mudo.mp4 -i $P/public/audio.wav -map 0:v -map 1:a -c:v libx264 -preset slow -crf 18 -pix_fmt yuv420p -profile:v high -r 30 -c:a aac -b:a 192k -shortest -movflags +faststart output/$OUT
rm output/_${P}_mudo.mp4
echo "Listo: output/$OUT"
