#!/usr/bin/env bash
# Render 3D + audio. Uso: shared/3d/render.sh <proyecto> <Id> <salida.mp4>
# Renderiza por tramos de CH fotogramas y conserva los terminados, para que un
# reinicio del contenedor solo pierda el tramo en curso.
set -e
P=$1; ID=$2; OUT=$3; CH=${CH:-150}
S=/tmp/claude-0/-home-user-david/da0d048d-3f83-5294-84b1-8f406c1929a4/scratchpad
D=$S/chunks_$P; LOG=$S/${P}_render.log
mkdir -p $P/public/models $D && cp -rlf shared/models/. $P/public/models/
N=$(npx remotion compositions $P/src/index.js --public-dir=$P/public 2>/dev/null | awk -v id=$ID '$1==id{print $4}')
[ -n "$N" ] || { echo "no encuentro $ID"; exit 1; }
: > $D/list.txt
for ((a=0; a<N; a+=CH)); do
  b=$((a+CH-1)); [ $b -ge $N ] && b=$((N-1))
  f=$(printf "c%05d.mp4" $a)
  if [ ! -f $D/$f ]; then
    echo "tramo $a-$b de $N" >> $LOG
    npx remotion render $P/src/index.js $ID $D/tmp_$f --frames=$a-$b --public-dir=$P/public --gl=angle --concurrency=4 --muted --timeout=120000 >> $LOG 2>&1
    mv $D/tmp_$f $D/$f
  fi
  echo "file '$D/$f'" >> $D/list.txt
done
ffmpeg -y -v error -f concat -safe 0 -i $D/list.txt -i $P/public/audio.wav -map 0:v -map 1:a -c:v libx264 -preset slow -crf 18 -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart output/$OUT
rm -rf $D
echo "HECHO $OUT errores=$(ffmpeg -v error -i output/$OUT -f null - 2>&1 | wc -l)"
