#!/bin/bash
# Récupère mon enregistrement (release BROUILLON « ma-voix ») et le met en wav hors du dépôt : $RUNNER_TEMP/voix/voix.wav
set -euo pipefail; umask 077; V="$RUNNER_TEMP/voix"; mkdir -p "$V/brut"
T=$(gh release list --limit 100 --json tagName,name,isDraft --jq '[.[]|select(.isDraft and ((.tagName|ascii_downcase)=="ma-voix" or (.name|ascii_downcase)=="ma-voix"))][0].tagName // ""')
[ -n "$T" ] || { echo "::error::Aucun brouillon « ma-voix » trouvé."; exit 1; }
gh release download "$T" --dir "$V/brut" > /dev/null
F=$(find "$V/brut" -type f \( -iname '*.m4a' -o -iname '*.mp3' -o -iname '*.wav' -o -iname '*.ogg' -o -iname '*.opus' -o -iname '*.aac' -o -iname '*.flac' -o -iname '*.webm' -o -iname '*.mp4' \) | sort | head -1)
[ -n "$F" ] || { echo "::error::Aucun fichier son dans le brouillon « ma-voix »."; exit 1; }
ffmpeg -nostdin -v error -y -i "$F" -vn -t 30 -ac 1 -ar 24000 -c:a pcm_s16le "$V/voix.wav"
