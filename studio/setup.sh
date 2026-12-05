#!/usr/bin/env bash
# Installe / vérifie le studio vidéo Vision06. Idempotent : relancez-le à chaque nouvelle session.
#   bash studio/setup.sh            # studio (Remotion + Three.js + GSAP + Piper FR)
#   bash studio/setup.sh --complet  # + OpenMontage (agent de production) et cache HyperFrames
set -euo pipefail
STUDIO="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
OM_DIR="${OPENMONTAGE_DIR:-$(dirname "$(dirname "$STUDIO")")/openmontage}"

echo "==> Outils système"
command -v node >/dev/null || { echo "Node.js manquant"; exit 1; }
command -v ffmpeg >/dev/null || { echo "FFmpeg manquant : apt-get install -y ffmpeg"; exit 1; }
node -v; ffmpeg -version | head -1

echo "==> Remotion + Three.js + GSAP"
(cd "$STUDIO/remotion" && npm ci --no-audit --no-fund --loglevel=error)

echo "==> Piper (voix off française gratuite, hors ligne)"
[ -x "$STUDIO/.venv/bin/python" ] || python3 -m venv "$STUDIO/.venv"
"$STUDIO/.venv/bin/pip" install -q piper-tts pillow-heif  # pillow-heif : photos HEIC d'iPhone
mkdir -p "$HOME/.piper/models"
for v in fr_FR-siwis-medium fr_FR-tom-medium; do
  [ -f "$HOME/.piper/models/$v.onnx" ] || "$STUDIO/.venv/bin/python" -m piper.download_voices --download-dir "$HOME/.piper/models" "$v"
done

if [ "${1:-}" = "--complet" ]; then
  echo "==> OpenMontage dans $OM_DIR"
  [ -d "$OM_DIR/.git" ] || GIT_LFS_SKIP_SMUDGE=1 git clone --depth 1 https://github.com/OpenMontageInc/OpenMontage "$OM_DIR"
  (cd "$OM_DIR" && make setup)
fi
if [ "${1:-}" = "--skills" ]; then
  echo "==> Mise à jour des skills du dépôt (.claude/skills)"
  REPO="$(dirname "$STUDIO")"
  npx --yes hyperframes@latest skills update >/dev/null
  for d in hyperframes hyperframes-cli hyperframes-registry media-use; do rm -rf "$REPO/.claude/skills/$d"; cp -r "$HOME/.claude/skills/$d" "$REPO/.claude/skills/"; done
  if [ -d "$OM_DIR/.agents/skills" ]; then
    for d in "$REPO"/.claude/skills/{threejs-*,gsap-*,remotion-best-practices,motion-graphics,elevenlabs}; do
      n="$(basename "$d")"; [ -d "$OM_DIR/.agents/skills/$n" ] && { rm -rf "$d"; cp -r "$OM_DIR/.agents/skills/$n" "$d"; }
    done
  fi
fi
echo "==> Prêt. Vérification : bash studio/scripts/verifier.sh"
