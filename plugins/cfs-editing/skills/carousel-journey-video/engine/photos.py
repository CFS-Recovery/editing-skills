# Find and crop the white-framed client photos on carousel slides.
#   python3 photos.py find <slides_dir>                 -> lists photo frames per slide (x0,y0,x1,y1 inner box)
#   python3 photos.py crop <slide.png> x0 y0 x1 y1 <out.jpg> [upscale_to_width]
# Crops keep the slide's existing blur on bystanders. Upscales with Lanczos + light unsharp.
import sys, os, glob, numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage
def find(path):
    im=np.asarray(Image.open(path).convert('RGB')).astype(int)
    white=(im.min(axis=2)>225)
    lab,n=ndimage.label(white)
    out=[]
    for sl in ndimage.find_objects(lab):
        if sl is None: continue
        h=sl[0].stop-sl[0].start; w=sl[1].stop-sl[1].start
        if w<140 or h<140: continue
        cnt=(lab[sl]>0).sum(); fill=cnt/(w*h)
        if fill>0.35: continue  # solid white area (e.g. light slide), not a border ring
        b=10
        out.append((sl[1].start+b,sl[0].start+b,sl[1].stop-b,sl[0].stop-b))
    return out
if sys.argv[1]=='find':
    for f in sorted(glob.glob(os.path.join(sys.argv[2],'*.png'))):
        fr=find(f)
        if fr: print(os.path.basename(f),' '.join(f'[{a},{b},{c},{d}] {c-a}x{d-b}' for a,b,c,d in fr))
elif sys.argv[1]=='crop':
    src,x0,y0,x1,y1,out=sys.argv[2],*map(int,sys.argv[3:7]),sys.argv[7]
    W=int(sys.argv[8]) if len(sys.argv)>8 else 1000
    im=Image.open(src).convert('RGB').crop((x0,y0,x1,y1))
    if im.width<W:
        im=im.resize((W,round(im.height*W/im.width)),Image.LANCZOS).filter(ImageFilter.UnsharpMask(radius=2,percent=60,threshold=2))
    im.save(out,quality=94); print(out,im.size,'ar=%.3f'%(im.width/im.height))
