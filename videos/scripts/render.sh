#!/usr/bin/env bash
# Rend une composition Remotion puis l'optimise pour iPhone (H.264 High, AAC, yuv420p, faststart).
# Usage : bash scripts/render.sh [Composition] [nom-fichier]
set -euo pipefail
cd "$(dirname "$0")/.."
COMP="${1:-Demo}"
NOM="${2:-$(echo "$COMP" | tr '[:upper:]' '[:lower:]')}"
mkdir -p out
BRUT="out/.${NOM}-brut.mp4"
FINAL="out/${NOM}.mp4"

npx remotion render "$COMP" "$BRUT" --codec=h264 --pixel-format=yuv420p --audio-codec=aac

# Remux sans perte : métadonnées en tête (lecture immédiate / streaming sur iPhone),
# tag 'avc1' et audio AAC 48 kHz stéréo.
ffmpeg -y -loglevel error -i "$BRUT" -map 0 -c:v copy -c:a aac -b:a 192k -ar 48000 -ac 2 \
  -tag:v avc1 -movflags +faststart "$FINAL"
rm -f "$BRUT"

echo
echo "✔ Vidéo prête : videos/$FINAL"
ffprobe -v error -show_entries stream=codec_name,profile,width,height,pix_fmt,r_frame_rate,sample_rate,channels \
  -show_entries format=duration,size -of default=nw=1 "$FINAL"
