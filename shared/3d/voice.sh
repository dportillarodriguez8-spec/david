#!/usr/bin/env bash
# Voz + mezcla con tratamiento de micrófono. Uso: shared/3d/voice.sh <proyecto>
set -e
P=$1
python3 shared/tts.py $P
for f in $P/public/s*.mp3; do ffmpeg -y -v error -i "$f" -af "highpass=f=85,equalizer=f=150:t=q:w=1:g=2.5,equalizer=f=400:t=q:w=1.5:g=-2,equalizer=f=3200:t=q:w=1:g=4,equalizer=f=9000:t=q:w=1:g=2.5,acompressor=threshold=-26dB:ratio=4:attack=4:release=70:makeup=4,aexciter=amount=1.5:drive=6:freq=3500,alimiter=limit=0.95" "${f%.mp3}.t.mp3" && mv "${f%.mp3}.t.mp3" "$f"; done
python3 shared/build_audio.py $P | tail -1
python3 -c "import json;print(sorted(json.load(open('$P/src/timeline.json'))['ev']))"
