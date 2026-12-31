#!/bin/bash
# Installe, sur la machine de GitHub, ce qu'il faut pour copier et nettoyer ma voix.
set -euo pipefail
command -v ffmpeg > /dev/null || { sudo apt-get update -qq; sudo apt-get install -y -qq --no-install-recommends ffmpeg > /dev/null; }
pip install -q --no-cache-dir pocket-tts==4.0.1 'tokenizers<1' faster-whisper soundfile praat-parselmouth==0.4.7 nara-wpe==0.0.11 num2words --extra-index-url https://download.pytorch.org/whl/cpu
curl -sSfL --retry 4 -o "$RUNNER_TEMP/deep-filter" https://github.com/Rikorose/DeepFilterNet/releases/download/v0.5.6/deep-filter-0.5.6-x86_64-unknown-linux-musl; chmod +x "$RUNNER_TEMP/deep-filter"
echo "DEEP_FILTER=$RUNNER_TEMP/deep-filter" >> "$GITHUB_ENV"
