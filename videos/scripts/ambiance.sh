#!/usr/bin/env bash
# Génère une nappe musicale douce (accord La mineur) 100 % FFmpeg, libre de droits.
set -euo pipefail
cd "$(dirname "$0")/.."
DUREE="${1:-40}"
mkdir -p public/audio
ffmpeg -y -loglevel error \
  -f lavfi -i "aevalsrc='0.20*sin(2*PI*110*t)+0.14*sin(2*PI*164.81*t)+0.12*sin(2*PI*220*t)+0.08*sin(2*PI*261.63*t)+0.05*sin(2*PI*329.63*t)':s=48000:d=${DUREE}" \
  -af "tremolo=f=0.25:d=0.35,lowpass=f=1800,aecho=0.8:0.7:420|700:0.35|0.25,afade=t=in:d=3,afade=t=out:st=$((DUREE-4)):d=4,loudnorm=I=-26:TP=-3" \
  -ac 2 -ar 48000 public/audio/ambiance.wav
echo "✔ public/audio/ambiance.wav (${DUREE}s)"
