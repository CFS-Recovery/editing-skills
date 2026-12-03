#!/bin/bash
# Regenerate the score with the current music.py and swap it into an existing video (no re-render).
# Usage: engine/remux_audio.sh NN_name [version, default 2]
set -e
. "$(dirname "$0")/env.sh"; C="$1"; V="${2:-2}"
W="$JV/work/$C"; O="$JV/out/$C"; MP4="$O/${C}_journey_v${V}.mp4"
[ -f "$MP4" ] || { echo "missing $MP4"; exit 1; }
NN="${C%%_*}"
"$PY" "$E/music.py" "$W/tl.json" "$W/music.wav" "$((10#$NN))" >/dev/null
TMP="$O/.remux_$$.mp4"
ffmpeg -y -loglevel error -i "$MP4" -i "$W/music.wav" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -ar 44100 -shortest -movflags +faststart "$TMP"
mv -f "$TMP" "$MP4"; cp "$W/music.wav" "$O/${C}_music.wav"
echo "remuxed $C v$V"
