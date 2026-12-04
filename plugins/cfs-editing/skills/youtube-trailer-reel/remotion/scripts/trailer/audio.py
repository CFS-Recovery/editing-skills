#!/usr/bin/env python3
"""Step 2 of a YouTube trailer reel: cut his voice at the chosen end, lay the music bed under it, and write the caption words.

usage (from the remotion-motion-graphics folder):
  python3 -E scripts/trailer/audio.py <slug> <end seconds> [outro seconds, default 5.6] [fix ...]

<end seconds>: the end of the last word you keep (a "Candidate trailer ends" line in copy/<slug>-map.txt).
  The cut lands in the quietest 10 ms within 0.35 s after it, with a 25 ms fade, so no word is clipped.
<outro seconds>: how long the CTA slide runs after his voice stops. Keep the total under 60 s (Miguel, Dec 3).
fix: Whisper corrections for the captions, as "heard=right", e.g. "muscle=mast cell". Check names and terms against
  any subtitle burned into the video and against the YouTube title.

The music is the original science bed (scripts/feature-12/synth_science_bed.py, no licence to clear) at the levels Miguel
approved for the ads: 26 LU under his voice. The outro is shaped for a clean ending (Miguel, Dec 3: "it ends abruptly"):
the final chord lands 0.15 s after his last word, the bed rises to the end-card level (17 LU under his voice's loudness)
over the next 0.9 s, holds, and fades out over the last 1.8 s while the picture fades to black.

Writes public/<slug>/voice.wav, public/<slug>/mix.wav (+ -bed.wav, -music-stem.wav) and src/shorts/<slug>.words.ts
(WORDS for the captions, VOICE_END and TOTAL in seconds).
"""
import json, os, re, shutil, subprocess, sys
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
FF = next((p for p in (os.environ.get('FFMPEG'), os.path.expanduser('~/.local/bin/ffmpeg')) if p and os.path.exists(p)), None) or shutil.which('ffmpeg')
SR = 48000
UNDER_VOICE, END_LIFT, FINAL_LUFS, LIMIT = -26.0, -17.0, -14.0, 0.84
HIT_AFTER, RISE, FADE = 0.15, 0.9, 1.8

if len(sys.argv) < 3:
    sys.exit(__doc__)
slug, end = sys.argv[1], float(sys.argv[2])
rest = sys.argv[3:]
tail = 5.6
if rest and re.fullmatch(r'[0-9.]+', rest[0]):
    tail = float(rest.pop(0))
fixes = [tuple(f.split('=', 1)) for f in rest]

pub = os.path.join(ROOT, 'public', slug)
source = os.path.join(pub, 'source.mp4')


def load(p, extra=()):
    r = subprocess.run([FF, '-v', 'error', '-i', p, *extra, '-vn', '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(r, np.float32).reshape(-1, 2).copy()


def lufs(a):
    r = subprocess.run([FF, '-v', 'info', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-af', 'ebur128=framelog=quiet', '-f', 'null', '-'],
                       input=a.astype('<f4').tobytes(), capture_output=True).stderr.decode()
    return float([l for l in r.splitlines() if l.strip().startswith('I:')][-1].split()[1])


def write(a, path, af=None):
    cmd = [FF, '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-'] + (['-af', af] if af else []) + ['-c:a', 'pcm_s16le', path]
    subprocess.run(cmd, input=a.astype('<f4').tobytes(), check=True)


# His voice, cut in the quietest 10 ms window in [end, end + 0.35].
a = load(source, ('-t', f'{end + 1:.3f}'))
w = SR // 100
i0, i1 = int(end * SR), min(len(a) - w, int((end + 0.35) * SR))
rms = [np.sqrt((a[i:i + w] ** 2).mean()) for i in range(i0, i1, w // 2)]
cut = (i0 + int(np.argmin(rms)) * (w // 2) + w // 2) / SR
quiet_db = 20 * np.log10(min(rms) + 1e-9)
voice = a[: int(cut * SR)]
fade = int(0.025 * SR)
voice[-fade:] *= np.linspace(1, 0, fade)[:, None]
write(voice, os.path.join(pub, 'voice.wav'))
print(f'voice cut at {cut:.3f} s (quietest point {quiet_db:.0f} dB)' + ('   WARNING: not silent, a word may be clipped' if quiet_db > -38 else ''))

# Music bed: final chord just after his last word, then the outro.
total = cut + tail
hit = cut + HIT_AFTER
bed_path = os.path.join(pub, 'mix-bed.wav')
subprocess.run([sys.executable, '-E', os.path.join(ROOT, 'scripts', 'feature-12', 'synth_science_bed.py'), f'{hit:.3f}', f'{total:.3f}', bed_path], cwd=ROOT, check=True)
music = load(bed_path)
n = int(round(total * SR))
music = np.concatenate([music, np.zeros((max(0, n - len(music)), 2), np.float32)])[:n]
voice_full = np.concatenate([voice, np.zeros((n - len(voice), 2), np.float32)])
sec = lambda x, y: slice(int(x * SR), int(y * SR))
v_l = lufs(voice)
g_under = v_l + UNDER_VOICE - lufs(music[sec(0, cut)])
g_end = v_l + END_LIFT - lufs(music[sec(hit, min(hit + 3, total))])
keys = [(0.0, -60.0), (0.4, g_under), (cut - 0.15, g_under), (hit + RISE, g_end), (total - FADE, g_end), (total, -60.0)]
t = np.arange(n) / SR
env = 10 ** (np.interp(t, [k[0] for k in keys], [k[1] for k in keys]) / 20)
last = t >= total - FADE
env[last] *= np.linspace(1, 0, int(last.sum()))
stem = music * env[:, None]
mix = voice_full + stem
g = 10 ** ((FINAL_LUFS - lufs(mix)) / 20)
write(mix * g, os.path.join(pub, 'mix.wav'), f'alimiter=limit={LIMIT}:attack=3:release=60:level=disabled:latency=1')
write(stem * g, os.path.join(pub, 'mix-music-stem.wav'))
print(f'mix: public/{slug}/mix.wav {total:.3f} s, final chord at {hit:.2f} s, fade from {total - FADE:.2f} s')

# Caption words up to the cut, with corrections.
words = [w for s in json.load(open(os.path.join(ROOT, 'copy', f'{slug}-whisper.json')))['segments'] for w in s['words']]
words = [w for w in words if w['start'] < cut - 0.05]
out = []
for w in words:
    text = w['word'].strip()
    for heard, right in fixes:
        text = re.sub(rf'\b{re.escape(heard)}\b', right, text, flags=re.I)
    out.append({'w': text, 's': round(w['start'], 3), 'e': round(min(w['end'], cut), 3)})
ts = os.path.join(ROOT, 'src', 'shorts', f'{slug}.words.ts')
with open(ts, 'w') as f:
    f.write(f'// Caption words for {slug}: Whisper word times, cut at the voice end. Written by scripts/trailer/audio.py. Fixes: {fixes or "none"}.\n')
    f.write(f'export const VOICE_END = {cut:.3f};\nexport const TOTAL = {total:.3f};\nexport const OUTRO_FADE = {FADE};\n')
    f.write('export const WORDS: {w: string; s: number; e: number}[] = ' + json.dumps(out, indent=0).replace('\n', '') + ';\n')
print(f'words: {ts} ({len(out)} words), total {total:.3f} s = {round(total * 30)} frames at 30 fps' + ('   WARNING: over 60 s' if total > 60 else ''))
