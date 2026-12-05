#!/usr/bin/env bash
# Voz + mezcla con tratamiento de micrófono. Uso: shared/3d/voice.sh <proyecto>
set -e
P=$1
python3 shared/tts.py $P
for f in $P/public/s*.mp3; do ffmpeg -y -v error -i "$f" -af "highpass=f=80,equalizer=f=180:t=q:w=1:g=2,equalizer=f=3000:t=q:w=1:g=2,aecho=0.8:0.5:18|32:0.12|0.07,acompressor=threshold=-20dB:ratio=2.5" "${f%.mp3}.t.mp3" && mv "${f%.mp3}.t.mp3" "$f"; done
python3 shared/build_audio.py $P | tail -1
python3 -c "import json;print(sorted(json.load(open('$P/src/timeline.json'))['ev']))"
