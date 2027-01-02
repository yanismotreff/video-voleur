#!/usr/bin/env bash
# Pose la voix envoyée par l'utilisateur sur la vidéo, avec la musique de fond en boucle dessous.
# Usage : ajouter-voix.sh video.mp4 voix.mp3 musique-boucle.wav sortie.mp4 [volume musique LUFS, -30 par défaut]
# La vitesse de l'image s'adapte à la voix (12 % au maximum). La voix, elle, n'est jamais accélérée ni coupée.
set -euo pipefail
V=$1; A=$2; M=$3; O=$4; L=${5:--30}
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
d() { ffprobe -v error -show_entries format=duration -of csv=p=0 "$1"; }
ff() { ffmpeg -v error -nostdin -y "$@"; }
# niveau exact, mesuré puis corrigé d'un simple gain (pas de compression de la voix)
niveau() { local i; i=$(ffmpeg -nostdin -i "$1" -af ebur128 -f null - 2>&1 | awk '/I:/{v=$2} END{print v}'); ff -i "$1" -af "volume=$(awk "BEGIN{print $2-($i)}")dB,alimiter=limit=0.84:level=0" -ac 2 -ar 48000 "$3"; }
niveau "$A" -16 "$T/voix.wav"; niveau "$M" "$L" "$T/fond.wav"
DV=$(d "$V"); DA=$(d "$T/voix.wav"); D=$(awk "BEGIN{print $DA+0.4}")   # fin courte : la vidéo doit boucler
K=$(awk "BEGIN{print $D/$DV}")
if awk "BEGIN{exit !($K>1.12||$K<0.88)}"; then
  echo "STOP : voix de ${DA}s pour une vidéo de ${DV}s, l'écart est trop grand. Recaler les plans un par un sur la voix (voir SKILL.md)." >&2; exit 3
fi
F=$(awk "BEGIN{print $D-0.3}")
ff -i "$V" -i "$T/voix.wav" -stream_loop -1 -i "$T/fond.wav" -filter_complex "[0:v]setpts=PTS*$K,fps=24[v];[1:a]apad[x];[2:a]afade=t=out:st=$F:d=0.3[m];[x][m]amix=inputs=2:normalize=0:duration=longest,alimiter=limit=0.89:level=0[a]" -map "[v]" -map "[a]" -t "$D" -c:v libx264 -crf 17 -preset medium -pix_fmt yuv420p -c:a aac -b:a 192k -ar 48000 -movflags +faststart "$O"
echo "ok : $(d "$O") s, image x$K"
