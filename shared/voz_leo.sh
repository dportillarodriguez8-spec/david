#!/usr/bin/env bash
# Voz propia de Leo: Álvaro (Edge TTS) transformada -> timbre juvenil y nervioso.
# Uso: shared/voz_leo.sh <proyecto>   (procesa <proyecto>/public/s*.mp3 en sitio; misma duración)
set -euo pipefail
for f in "$1"/public/s*.mp3; do
  ffmpeg -y -v error -i "$f" -af "rubberband=pitch=1.09:formant=shifted:pitchq=quality,highpass=f=110,equalizer=f=250:t=q:w=1:g=-3,equalizer=f=3200:t=q:w=1.2:g=4,equalizer=f=7000:t=q:w=1:g=2,acompressor=threshold=-18dB:ratio=3:attack=5:release=80,volume=1.1" -ar 24000 "${f%.mp3}.tmp.mp3"
  mv "${f%.mp3}.tmp.mp3" "$f"
done
