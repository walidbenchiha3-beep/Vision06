#!/usr/bin/env bash
# Installe tout l'environnement vidéo (gratuit) : dépendances npm, Piper TTS, voix FR, ambiance.
set -euo pipefail
cd "$(dirname "$0")/.."
command -v ffmpeg >/dev/null || { echo "FFmpeg manquant : sudo apt-get install -y ffmpeg (ou brew install ffmpeg)"; exit 1; }
npm ci --no-audit --no-fund
[ -d .venv ] || python3 -m venv .venv
.venv/bin/pip install -q piper-tts scipy
mkdir -p voices
for v in fr-siwis-medium fr-gilles-low; do
  [ -f "voices/$v.onnx" ] || curl -fsSL "https://github.com/rhasspy/piper/releases/download/v0.0.2/voice-$v.tar.gz" | tar xz -C voices
done
# Voix Piper « medium » (Hugging Face, gratuites) : Tom (homme), UPMC (Pierre/Jessica), Siwis (femme)
HF=https://huggingface.co/rhasspy/piper-voices/resolve/main/fr/fr_FR
for v in tom/medium/fr_FR-tom-medium upmc/medium/fr_FR-upmc-medium siwis/medium/fr_FR-siwis-medium; do
  n=$(basename "$v")
  [ -f "voices/$n.onnx" ] || { curl -fsSL -o "voices/$n.onnx.json" "$HF/$v.onnx.json" && curl -fsSL -o "voices/$n.onnx" "$HF/$v.onnx"; } || echo "⚠ $n non téléchargée (huggingface.co bloqué ?)"
done
[ -f public/audio/ambiance.wav ] || bash scripts/ambiance.sh
echo "✔ Environnement prêt. Essaie : npm run voix && npm run render:demo"
