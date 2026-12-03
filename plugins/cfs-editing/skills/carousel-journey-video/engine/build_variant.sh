#!/bin/bash
# Paid DM variants. Usage: engine/build_variant.sh NN_name 9x16|4x5
# -> out/NN_name/NN_name_dm_9x16.mp4 or NN_name_dm_4x5.mp4 (end card "TAP SEND MESSAGE", bigger disclaimer)
set -e
. "$(dirname "$0")/env.sh"; C="$1"; F="$2"
W="$JV/work/$C"; O="$JV/out/$C"; DST="$O/${C}_dm_${F}.mp4"
case $F in 9x16) H=1920; Q='?cta=dm';; 4x5) H=1350; Q='?cta=dm&fmt=4x5';; *) echo "size?"; exit 1;; esac
[ -f "$W/music.wav" ] && [ -f "$W/tl.json" ] || { echo "run build.sh first"; exit 1; }
cp "$E/index.html" "$W/index.html"; link_assets "$W"
NF=$("$PY" -c "import json,math;print(math.ceil(json.load(open('$W/tl.json'))['END']*30))")
FR="$W/vframes_${F}_$$"; mkdir -p "$FR"; cd "$E"
K=${CHUNKS:-4}; per=$(( (NF + K - 1) / K )); pids=()
for ((k=0;k<K;k++)); do a=$((k*per)); b=$((a+per-1)); [ $b -ge $NF ] && b=$((NF-1)); [ $a -gt $b ] && continue
  PAGE_QUERY="$Q" VIEW_H=$H node render.js "$W" "$FR" $a $b & pids+=($!); done
for p in "${pids[@]}"; do wait $p || { echo "render failed"; exit 3; }; done
GOT=$(ls "$FR" | wc -l | tr -d ' '); [ "$GOT" = "$NF" ] || { echo "frames $GOT != $NF"; exit 4; }
ffmpeg -y -loglevel error -framerate 30 -i "$FR/%05d.jpg" -i "$W/music.wav" -map 0:v -map 1:a \
  -c:v libx264 -preset medium -crf 18 -pix_fmt yuv420p -r 30 -c:a aac -b:a 192k -ar 44100 -shortest -movflags +faststart "$DST"
rm -rf "${FR:?}"
echo "DONE $DST"
