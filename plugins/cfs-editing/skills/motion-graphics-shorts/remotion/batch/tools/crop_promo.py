"""Crop the full-video thumbnail out of a frame where the source shows its "check out the full video" promo.
Usage: python3 -I crop_promo.py <promo-frame.png> <out.png>
Finds the white-bordered card (the promo template draws a white frame), crops just inside the border."""
import sys
import numpy as np
from PIL import Image

img = Image.open(sys.argv[1]).convert('RGB')
a = np.array(img).astype(int)
white = a.min(axis=2) > 225
ys = [y for y in range(900, 1850) if white[y, 150:900].mean() > 0.9]
if not ys:
    sys.exit('no white card border found: check the frame time or crop by hand')
top, bot = min(ys), max(ys)
mid = (top + bot) // 2
xs = [x for x in range(20, 1060) if white[mid - 120:mid + 120, x].mean() > 0.9]
left, right = min(xs), max(xs)
t = top
while white[t, 540]:
    t += 1
b = bot
while white[b, 540]:
    b -= 1
l = left
while white[mid, l]:
    l += 1
r = right
while white[mid, r]:
    r -= 1
box = (l + 1, t + 1, r, b)
img.crop(box).save(sys.argv[2])
print('card border', (left, top, right, bot), 'crop', box, 'size', (box[2] - box[0], box[3] - box[1]))
