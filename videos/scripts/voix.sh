#!/usr/bin/env bash
# Génère les voix off d'un script JSON. Usage : bash scripts/voix.sh voix/demo.json
set -euo pipefail
cd "$(dirname "$0")/.."
exec .venv/bin/python scripts/voix.py "${1:-voix/demo.json}"
