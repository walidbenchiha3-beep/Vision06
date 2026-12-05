#!/usr/bin/env bash
# Vérifie réellement chaque brique du studio. Aucun résultat simulé : chaque ligne exécute l'outil.
STUDIO="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
OM_DIR="${OPENMONTAGE_DIR:-$(dirname "$(dirname "$STUDIO")")/openmontage}"
[ -d "$OM_DIR" ] || OM_DIR="$(dirname "$(dirname "$STUDIO")")/openmontageinc/openmontage"
T="$(mktemp -d)"; ok=0; ko=0
test_() { local nom="$1"; shift; if out="$("$@" 2>&1)"; then echo "✅ $nom — $(echo "$out" | tail -1 | cut -c1-90)"; ok=$((ok+1)); else echo "❌ $nom — $(echo "$out" | tail -1 | cut -c1-150)"; ko=$((ko+1)); fi; }

test_ "Node.js"     node -v
test_ "FFmpeg x264" bash -c "ffmpeg -hide_banner -y -f lavfi -i testsrc=s=1080x1920:r=60:d=1 -c:v libx264 -pix_fmt yuv420p $T/t.mp4 && ffprobe -v error -show_entries stream=width,height,r_frame_rate -of csv=p=0 $T/t.mp4"
test_ "Chromium (Playwright)" bash -c "cd '$STUDIO/remotion' && node -e \"const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage();await p.setContent('<canvas id=c></canvas>');const gl=await p.evaluate(()=>!!document.getElementById('c').getContext('webgl2'));console.log((await b.version())+' webgl2='+gl);await b.close()})()\""
test_ "Remotion"    bash -c "cd '$STUDIO/remotion' && npx remotion versions 2>&1 | grep -m1 -E '^remotion|On version' ; npx remotion still src/index.ts Futuriste $T/s.png --frame=60 --log=error && ffprobe -v error -show_entries stream=width,height -of csv=p=0 $T/s.png"
test_ "Three.js"    node -e "console.log('three r'+require('$STUDIO/remotion/node_modules/three/package.json').version)"
test_ "GSAP"        node -e "console.log('gsap '+require('$STUDIO/remotion/node_modules/gsap/package.json').version)"
test_ "HyperFrames" bash -c "cd '$STUDIO/hyperframes/futuriste' && npx --yes hyperframes@0.10.15 doctor 2>&1 | grep -E 'Required checks|Version'"
test_ "Piper (voix FR)" bash -c "echo 'Test de la voix française.' | '$STUDIO/.venv/bin/piper' --model \$HOME/.piper/models/fr_FR-siwis-medium.onnx --output_file $T/v.wav >/dev/null 2>&1 && ffprobe -v error -show_entries format=duration -of csv=p=0 $T/v.wav"
test_ "OpenMontage" bash -c "cd '$OM_DIR' && .venv/bin/python -c \"from tools.tool_registry import registry; registry.discover(); print(len(registry._tools) if hasattr(registry,'_tools') else 'registre OK')\""
test_ "Skills (.claude/skills)" bash -c "ls '$STUDIO/../.claude/skills' | grep -vc LICENSES"
code=$(curl -s -o /dev/null -w '%{http_code}' --max-time 10 -H 'xi-api-key: injectee-par-le-proxy' https://api.elevenlabs.io/v1/user)
case "$code" in
  200) echo "✅ ElevenLabs — API joignable, clé valide"; ok=$((ok+1));;
  401) echo "⚠️  ElevenLabs — API joignable mais aucune clé valide (ajoutez-la comme secret réseau)"; ko=$((ko+1));;
  *)   echo "❌ ElevenLabs — api.elevenlabs.io bloqué par le réseau de l'environnement (code $code)"; ko=$((ko+1));;
esac
rm -rf "$T"; echo "— $ok OK, $ko à traiter"
