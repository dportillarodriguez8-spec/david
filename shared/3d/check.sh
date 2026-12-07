#!/usr/bin/env bash
# Fotogramas de prueba (uno por escena, al 70 %). Uso: shared/3d/check.sh <proyecto> <Id> <salida>
set -e
P=$1; ID=$2; S=$3
mkdir -p $P/public/models && cp -rlf shared/models/. $P/public/models/
mkdir -p $S
FR=$(python3 -c "import json;t=json.load(open('$P/src/timeline.json'));print(' '.join('$ID:%d'%round((s['start']*0.3+s['end']*0.7)*30) for s in t['scenes']))")
timeout 1200 node shared/stills3d.mjs $P $S $FR 2>&1 | grep -iE "error" | head -5 || true
cd $S && ls $ID_*.png 2>/dev/null | sort -t_ -k2 -n > l && N=$(wc -l < l) && H=$(( (N+1)/2 )) && ffmpeg -v error -y $(for f in $(cat l); do echo -i $f; done) -filter_complex "$(python3 -c "
n=$N;h=$H
a=''.join(f'[{i}]' for i in range(h)); b=''.join(f'[{i}]' for i in range(h,n))
pad='' if n%2==0 else '[0]'
print(f'{a}hstack={h}[a];{b}hstack={n-h}[b0];[b0]pad=iw*{h}/{n-h}:ih[b];[a][b]vstack' if n-h!=h else f'{a}hstack={h}[a];{b}hstack={h}[b];[a][b]vstack')
")" g.png && echo "ok $N"
