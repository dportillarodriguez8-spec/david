#!/usr/bin/env bash
# Render 3D + audio. Uso: shared/3d/render.sh <proyecto> <Id> <salida.mp4>
set -e
P=$1; ID=$2; OUT=$3
mkdir -p $P/public/models && cp -rlf shared/models/. $P/public/models/
npx remotion render $P/src/index.js $ID output/_${P}_mudo.mp4 --public-dir=$P/public --gl=angle --concurrency=4 --muted --timeout=120000 > /tmp/claude-0/-home-user-david/da0d048d-3f83-5294-84b1-8f406c1929a4/scratchpad/${P}_render.log 2>&1
ffmpeg -y -v error -i output/_${P}_mudo.mp4 -i $P/public/audio.wav -map 0:v -map 1:a -c:v libx264 -preset slow -crf 18 -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart output/$OUT
rm output/_${P}_mudo.mp4
echo "HECHO $OUT errores=$(ffmpeg -v error -i output/$OUT -f null - 2>&1 | wc -l)"
