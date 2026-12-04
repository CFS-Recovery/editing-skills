#!/usr/bin/env python3
"""Contact sheet of a stretch of a render: one tile per step, time stamped. usage:
python3 -E scripts/ads/contact_sheet.py <render.mp4> <out.png> <start s> <end s> <fps> [tile px] [columns]"""
import io, os, subprocess, sys
import shutil
from PIL import Image, ImageDraw
FF = next((p for p in (os.environ.get('FFMPEG'), os.path.expanduser('~/.local/bin/ffmpeg')) if p and os.path.exists(p)), None) or shutil.which('ffmpeg') or 'ffmpeg'  # Miguel's Mac: ~/.local/bin
src, out, a, b, fps = sys.argv[1], sys.argv[2], float(sys.argv[3]), float(sys.argv[4]), float(sys.argv[5])
T = int(sys.argv[6]) if len(sys.argv) > 6 else 270
cols = int(sys.argv[7]) if len(sys.argv) > 7 else 6
ts = [a + i / fps for i in range(int((b - a) * fps) + 1)]
rows = (len(ts) + cols - 1) // cols
W = Image.new('RGB', (cols * T, rows * T))
for i, t in enumerate(ts):
    raw = subprocess.run([FF, '-v', 'error', '-ss', f'{t:.3f}', '-i', src, '-frames:v', '1', '-vf', f'scale={T}:{T}', '-f', 'image2pipe', '-vcodec', 'png', '-'], capture_output=True).stdout
    im = Image.open(io.BytesIO(raw))
    ImageDraw.Draw(im).text((4, 4), f'{t:.1f}s', fill=(255, 255, 0))
    W.paste(im, ((i % cols) * T, (i // cols) * T))
W.save(out)
