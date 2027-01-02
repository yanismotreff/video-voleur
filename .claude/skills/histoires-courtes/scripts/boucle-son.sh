#!/usr/bin/env bash
# Met le son de fond en boucle sur toute la vidéo.
# Usage : boucle-son.sh video.mp4 son.(mp3|m4a|wav|mp4…) sortie.mp4 [volume LUFS, -30 par défaut]
set -euo pipefail
V=$1; S=$2; O=$3; L=${4:--30}; X=0.15
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
duree() { ffprobe -v error -show_entries format=duration -of csv=p=0 "$1"; }
ff() { ffmpeg -v error -nostdin -y "$@"; }
ff -i "$S" -vn -ac 2 -ar 48000 "$T/son.wav"
DV=$(duree "$V"); DS=$(duree "$T/son.wav")
case "$S" in
*boucle*) cp "$T/son.wav" "$T/boucle.wav" ;; # déjà coupé pile sur la mesure : ne rien rogner
*)
# La fin du son se fond dans son début : pas de clic ni de trou à chaque reprise.
M=$(awk "BEGIN{print $DS-$X}")
ff -i "$T/son.wav" -filter_complex "[0]asplit=3[a][b][c];[a]atrim=$X:$M,asetpts=N/SR/TB[m];[b]atrim=$M,asetpts=N/SR/TB[f];[c]atrim=0:$X,asetpts=N/SR/TB[d];[f][d]acrossfade=d=$X:c1=qsin:c2=qsin[j];[j][m]concat=n=2:v=0:a=1" "$T/boucle.wav"
;;
esac
F=$(awk "BEGIN{print ($DV>1)?$DV-0.3:0}")   # fin courte : la vidéo doit boucler
ff -i "$V" -stream_loop -1 -i "$T/boucle.wav" -map 0:v:0 -map 1:a:0 -t "$DV" -c:v copy -af "loudnorm=I=$L:TP=-2:LRA=11,afade=t=out:st=$F:d=0.3" -ar 48000 -c:a aac -b:a 192k -movflags +faststart "$O"
