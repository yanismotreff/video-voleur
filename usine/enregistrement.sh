#!/bin/bash
# Récupère mon enregistrement et le met en wav hors du dépôt : $RUNNER_TEMP/voix/voix.wav
#   bash usine/enregistrement.sh [ma-voix2|ma-voix]     (releases BROUILLON ; les vidéos utilisent ma-voix, tant que ma-voix2 n'est pas choisie)
# ma-voix2 : seul le fichier vérifié est accepté (empreinte ci-dessous). Pour en changer : lancer « Démo avec ma-voix2 », puis mettre la nouvelle empreinte ici.
set -euo pipefail; umask 077; B="${1:-ma-voix}"; V="$RUNNER_TEMP/voix"; mkdir -p "$V/brut"
VERIFIE=bf69a22d2f449e5dcf71492e931114f7317c8df81b5df021c5e5672d731b6c09
T=$(gh release list --limit 100 --json tagName,name,isDraft --jq "[.[]|select(.isDraft and ((.tagName|ascii_downcase)==\"$B\" or (.name|ascii_downcase)==\"$B\"))][0].tagName // \"\"")
[ -n "$T" ] || { echo "::error::Aucun brouillon « $B » trouvé."; exit 1; }
gh release download "$T" --dir "$V/brut" > /dev/null
F=$(find "$V/brut" -type f \( -iname '*.m4a' -o -iname '*.mp3' -o -iname '*.wav' -o -iname '*.ogg' -o -iname '*.opus' -o -iname '*.aac' -o -iname '*.flac' -o -iname '*.webm' -o -iname '*.mp4' -o -iname '*.mov' \) | sort | head -1)
[ -n "$F" ] || { echo "::error::Aucun fichier son dans le brouillon « $B »."; exit 1; }
N=anull
if [ "$B" = ma-voix2 ]; then
  [ "$(sha256sum "$F" | cut -d' ' -f1)" = "$VERIFIE" ] || { echo "::error::Le fichier de « ma-voix2 » a changé et n'a pas été vérifié. Remets l'ancien, ou demande la vérification du nouveau."; exit 1; }
  N="highpass=f=70,afftdn=nr=12:nf=-35:tn=1,loudnorm=I=-18:TP=-2"
fi
H=24000; if [ -n "${SANS_FILTRE:-}" ]; then N=anull; H=48000; fi
ffmpeg -nostdin -v error -y -i "$F" -vn -t 30 -ac 1 -af "$N" -ar "$H" -c:a pcm_s16le "$V/voix.wav"; rm -rf "$V/brut"
