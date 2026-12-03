#!/bin/bash
# Usage: engine/build.sh NN_name [check|full]
#   check: layout + rules check, writes work/NN_name/preview/scene_*.png (fast, use while authoring)
#   full : check + music + render + mux + contact sheet + ffprobe -> out/NN_name/
#   Team computer: JV_ROOT=<your journey-videos folder> bash <engine>/build.sh NN_name check   (env.sh explains)
set -e
. "$(dirname "$0")/env.sh"; C="$1"; MODE="${2:-full}"
W="$JV/work/$C"; O="$JV/out/$C"
[ -f "$W/story.js" ] || { echo "missing $W/story.js"; exit 1; }
cp "$E/index.html" "$W/index.html"; link_assets "$W"
cd "$E"
node chk.js "$W" | tee "$W/check.txt"
[ "$MODE" = "check" ] && exit 0
grep -q "LAYOUT/RULES OK" "$W/check.txt" || { echo "FIX ISSUES FIRST"; exit 2; }
NN="${C%%_*}"; "$PY" music.py "$W/tl.json" "$W/music.wav" "$((10#$NN))"
END=$("$PY" -c "import json;print(json.load(open('$W/tl.json'))['END'])")
NF=$("$PY" -c "import math;print(math.ceil($END*30))")
K=${CHUNKS:-6}; per=$(( (NF + K - 1) / K ))
FR="$W/frames_$$"; mkdir -p "$FR"
pids=()
for ((k=0;k<K;k++)); do a=$((k*per)); b=$((a+per-1)); [ $b -ge $NF ] && b=$((NF-1)); [ $a -gt $b ] && continue
  node render.js "$W" "$FR" $a $b & pids+=($!); done
for p in "${pids[@]}"; do wait $p || { echo "render chunk failed"; exit 3; }; done
GOT=$(ls "$FR" | wc -l | tr -d ' '); [ "$GOT" = "$NF" ] || { echo "frame count $GOT != $NF"; exit 4; }
mkdir -p "$O"
ffmpeg -y -loglevel error -framerate 30 -i "$FR/%05d.jpg" -i "$W/music.wav" -map 0:v -map 1:a \
  -c:v libx264 -preset medium -crf 18 -pix_fmt yuv420p -r 30 -c:a aac -b:a 192k -ar 44100 -shortest -movflags +faststart \
  "$O/${C}_journey_v${VER:-2}.mp4"
cp "$W/music.wav" "$O/${C}_music.wav"
# contact sheet from the rendered mp4 (each scene fully revealed)
"$PY" - "$W/tl.json" "$O/${C}_journey_v${VER:-2}.mp4" "$O/contact_sheet.jpg" "$W/sheet" <<'EOF'
import sys,json,subprocess,os
from PIL import Image
tl=json.load(open(sys.argv[1])); mp4,out,tmp=sys.argv[2],sys.argv[3],sys.argv[4]; os.makedirs(tmp,exist_ok=True)
ims=[]
for i,(t,d) in enumerate(zip(tl['T'],tl['D'])):
    ts=t+d-0.7; f=f'{tmp}/s{i:02d}.jpg'
    subprocess.run(['ffmpeg','-y','-loglevel','error','-ss',f'{ts:.2f}','-i',mp4,'-frames:v','1','-q:v','3',f],check=True)
    ims.append(Image.open(f).convert('RGB'))
cols=5; w,h=280,498; rows=(len(ims)+cols-1)//cols
sh=Image.new('RGB',(cols*w,rows*h),(10,10,10))
for k,im in enumerate(ims): sh.paste(im.resize((w,h),Image.LANCZOS),((k%cols)*w,(k//cols)*h))
sh.save(out,quality=88); print('sheet',out)
EOF
"$FFPROBE" -v error -show_entries stream=codec_name,width,height,r_frame_rate,sample_rate,channels:format=duration -of compact "$O/${C}_journey_v${VER:-2}.mp4" | tee "$O/ffprobe.txt"
rm -rf "${FR:?}" "${W:?}/sheet" "${W:?}/frames" 2>/dev/null || true
echo "DONE $O"
