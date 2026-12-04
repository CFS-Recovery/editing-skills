#!/usr/bin/env python3
"""Step 1 of a YouTube trailer reel: pull the long-form video's opening and thumbnail, transcribe it, and map it.

usage (from the remotion-motion-graphics folder):
  python3 -E scripts/trailer/prep.py <youtube url or local video file> <slug> [seconds, default 120] [thumbnail png]

Writes (skips any step whose output already exists, so it's safe to re-run):
  public/<slug>/source.mp4          the first <seconds> of the video, H.264, 1920x1080, with its audio
  public/<slug>/thumb.png           the YouTube thumbnail (or the png you pass)
  public/<slug>/vertical.mp4        the first 70 s cropped to 9:16 around his centre column (env CX, default 960), for the full-screen opening
  copy/<slug>-whisper.json          word-timed transcript
  out/<slug>-source-sheet.png       2 fps contact sheet of the first 70 s (12 frames per row = 6 s per row)
  copy/<slug>-map.txt               shot cuts, sentences with times, and candidate end points
A local raw file (the 4K camera master) beats the YouTube download: pass its path instead of the url.
"""
import json, os, re, shutil, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
HOME = os.path.expanduser('~')
FF = next((p for p in (os.environ.get('FFMPEG'), f'{HOME}/.local/bin/ffmpeg') if p and os.path.exists(p)), None) or shutil.which('ffmpeg')
YTDLP = os.path.join(ROOT, 'bin', 'yt-dlp') if os.path.exists(os.path.join(ROOT, 'bin', 'yt-dlp')) else (shutil.which('yt-dlp') or 'yt-dlp')
NODE_BIN = f'{HOME}/.fnm/node-versions/v24.14.0/installation/bin'
MLX = f'{HOME}/Library/Python/3.9/bin/mlx_whisper'

if len(sys.argv) < 3:
    sys.exit(__doc__)
src_arg, slug = sys.argv[1], sys.argv[2]
secs = float(sys.argv[3]) if len(sys.argv) > 3 else 120.0
thumb_arg = sys.argv[4] if len(sys.argv) > 4 else None
if not re.fullmatch(r'trailer-[a-z0-9-]+', slug):
    sys.exit('slug must look like trailer-<2-4 words>, lowercase, e.g. trailer-new-diagnosis')

pub = os.path.join(ROOT, 'public', slug)
dl = os.path.join(pub, 'dl')
os.makedirs(dl, exist_ok=True)
os.makedirs(os.path.join(ROOT, 'copy'), exist_ok=True)
os.makedirs(os.path.join(ROOT, 'out'), exist_ok=True)
env = dict(os.environ, PATH=os.pathsep.join([NODE_BIN, os.path.dirname(FF), os.environ.get('PATH', '')]))
is_url = src_arg.startswith('http')


def run(cmd, **kw):
    return subprocess.run(cmd, check=True, env=env, **kw)


# 1. Source video: the opening only, 1080p (YouTube's max for most uploads), re-encoded to H.264 so Remotion reads it.
raw = os.path.join(dl, 'long.mp4') if is_url else src_arg
if is_url and not os.path.exists(raw):
    if not (os.path.exists(YTDLP) or shutil.which(YTDLP)):
        sys.exit('yt-dlp is not installed. Use the video file from Google Drive instead of the link (better quality anyway).')
    run([YTDLP, '--no-update', '--js-runtimes', 'node', '-f', 'bv*[height<=1080][vcodec^=avc1]+ba[ext=m4a]/bv*[height<=1080]+ba/b',
         '--download-sections', f'*0-{secs:.0f}', '--merge-output-format', 'mp4', '-o', os.path.join(dl, 'long.%(ext)s'), src_arg])
source = os.path.join(pub, 'source.mp4')
if not os.path.exists(source):
    run([FF, '-v', 'error', '-y', '-i', raw, '-t', f'{secs:.3f}', '-vf', 'scale=1920:1080:flags=lanczos,format=yuv420p',
         '-c:v', 'libx264', '-crf', '16', '-preset', 'fast', '-c:a', 'aac', '-b:a', '192k', source])
    print('source:', source)

# 2. Thumbnail.
thumb = os.path.join(pub, 'thumb.png')
if not os.path.exists(thumb):
    if thumb_arg:
        run([FF, '-v', 'error', '-y', '-i', thumb_arg, thumb])
    elif is_url:
        run([YTDLP, '--no-update', '--js-runtimes', 'node', '--skip-download', '--write-thumbnail', '--convert-thumbnails', 'png',
             '-o', os.path.join(dl, 'thumb'), src_arg])
        shutil.copy(os.path.join(dl, 'thumb.png'), thumb)
    else:
        print('NO THUMBNAIL: pass the thumbnail png as the 4th argument')
    if os.path.exists(thumb):
        print('thumb:', thumb)

# 2b. Full-screen copy for the opening (Miguel, Dec 3: the opening clip fills the screen, no frame): a 9:16 crop around his
# centre column CX (env, in 1920-wide pixels, default 960), cut from the full-resolution input, so a 4K master stays sharp.
# A 1080p input gets upscaled with lanczos and a light sharpen, which looks better than the browser's scaling.
vertical = os.path.join(pub, 'vertical.mp4')
if not os.path.exists(vertical):
    cx = int(os.environ.get('CX', '960'))
    crop = f"crop=trunc(ih*9/32)*2:ih:max(0\\,min(iw-trunc(ih*9/32)*2\\,{cx}*iw/1920-ih*9/32)):0"
    run([FF, '-v', 'error', '-y', '-i', raw, '-t', '70', '-an', '-vf', f'{crop},scale=1080:1920:flags=lanczos,unsharp=5:5:0.45:5:5:0,format=yuv420p',
         '-c:v', 'libx264', '-crf', '15', '-preset', 'fast', vertical])
    print('vertical:', vertical)

# 3. Transcript with word times. Miguel's Mac: mlx_whisper. Team computer: faster-whisper, same JSON shape.
wj = os.path.join(ROOT, 'copy', f'{slug}-whisper.json')
if not os.path.exists(wj):
    wav = os.path.join(dl, 'voice16k.wav')
    run([FF, '-v', 'error', '-y', '-i', source, '-vn', '-ac', '1', '-ar', '16000', wav])
    if os.path.exists(MLX):
        run([MLX, wav, '--model', 'mlx-community/whisper-small.en-mlx', '--word-timestamps', 'True', '--output-format', 'json', '--output-dir', dl],
            stdout=subprocess.DEVNULL)
        shutil.copy(os.path.join(dl, 'voice16k.json'), wj)
    else:
        from faster_whisper import WhisperModel
        segs, _ = WhisperModel('small.en', compute_type='int8').transcribe(wav, word_timestamps=True)
        json.dump({'segments': [{'start': s.start, 'end': s.end, 'text': s.text, 'words': [{'word': w.word, 'start': w.start, 'end': w.end} for w in s.words]} for s in segs]},
                  open(wj, 'w'), indent=1)
    print('transcript:', wj)

# 4. Shot cuts (stock B-roll, burned-in titles) and a contact sheet to tell them apart.
probe = subprocess.run([FF, '-i', source, '-t', '75', '-vf', "select='gt(scene,0.2)',showinfo", '-f', 'null', '-'], capture_output=True, text=True, env=env).stderr
cuts = [float(x) for x in re.findall(r'pts_time:([0-9.]+)', probe)]
sheet = os.path.join(ROOT, 'out', f'{slug}-source-sheet.png')
run([FF, '-v', 'error', '-y', '-t', '72', '-i', source, '-vf', 'fps=2,scale=192:108,tile=12x12', '-frames:v', '1', sheet])

# 5. Sentences, and where the trailer can end: a sentence end between 40 and 65 s with a clean gap after it.
words = [w for s in json.load(open(wj))['segments'] for w in s['words']]
lines, cur = [], []
for w in words:
    cur.append(w)
    if re.search(r'[.?!]$', w['word'].strip()):
        lines.append(cur)
        cur = []
if cur:
    lines.append(cur)
out = [f'# {slug} source map (seconds in source.mp4)', '', 'Shot cuts (scene > 0.2): ' + ' '.join(f'{c:.2f}' for c in cuts),
       f'Contact sheet: out/{slug}-source-sheet.png (2 fps, 12 per row, row k starts at 6 x k s)', '', 'Sentences:']
for ln in lines:
    out.append(f"  {ln[0]['start']:6.2f}-{ln[-1]['end']:6.2f} {''.join(w['word'] for w in ln).strip()}")
out += ['', 'Candidate trailer ends (sentence end, then gap to the next word):']
for i, ln in enumerate(lines):
    end = ln[-1]['end']
    nxt = lines[i + 1][0]['start'] if i + 1 < len(lines) else end + 1
    if 40 <= end <= 65:
        text = ''.join(w['word'] for w in ln).strip()
        tag = '  <- points at the full video' if re.search(r'this video|in a second|later|stick around|get to that', text, re.I) else ''
        out.append(f'  end {end:6.2f}  gap {nxt - end:4.2f}  "{text[-60:]}"{tag}')
mp = os.path.join(ROOT, 'copy', f'{slug}-map.txt')
open(mp, 'w').write('\n'.join(out) + '\n')
print('\n'.join(out))
print('\nmap:', mp, '\nsheet:', sheet)
