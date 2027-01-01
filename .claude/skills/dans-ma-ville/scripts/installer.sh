#!/usr/bin/env bash
# À lancer une fois : le navigateur qui filme, et numpy pour le son.
set -euo pipefail
R="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
for c in node npm python3 ffmpeg ffprobe; do command -v "$c" >/dev/null || { echo "Il manque : $c"; exit 1; }; done
cd "$R/engine" && npm install --no-audit --no-fund --loglevel=error
if [ "${CI:-}" = "true" ]; then npx playwright install --with-deps chromium; else npx playwright install chromium; fi
python3 -c "import numpy" 2>/dev/null || python3 -m pip install --quiet numpy || { echo "Installe numpy (pip install numpy)"; exit 1; }
echo "C'est prêt."
