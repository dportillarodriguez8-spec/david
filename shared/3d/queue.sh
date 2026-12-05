#!/usr/bin/env bash
# Cola de render: lee líneas "carpeta Id salida.mp4" de shared/3d/queue.txt y renderiza las que falten.
cd "$(dirname "$0")/../.."
LOG=/tmp/claude-0/-home-user-david/da0d048d-3f83-5294-84b1-8f406c1929a4/scratchpad/queue.log
while true; do
  LINE=$(grep -v '^#' shared/3d/queue.txt | while read P ID OUT; do [ -n "$P" ] && [ ! -f "output/.done_$OUT" ] && echo "$P $ID $OUT" && break; done)
  [ -z "$LINE" ] && { echo "COLA VACÍA $(date +%T)" >> $LOG; sleep 120; continue; }
  set -- $LINE
  echo "EMPIEZA $3 $(date +%T)" >> $LOG
  if ./shared/3d/render.sh $1 $2 $3 >> $LOG 2>&1; then touch "output/.done_$3"; echo "HECHO $3 $(date +%T)" >> $LOG; else echo "FALLO $3 $(date +%T)" >> $LOG; touch "output/.done_$3"; fi
done
