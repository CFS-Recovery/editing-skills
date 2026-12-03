#!/usr/bin/env python3
"""Hard test for every client clip (generalised from scripts/feature-12/clipcheck.py, which stays as it was).

A clip passes only if BOTH hold:
  1. Sound has stopped at both edges: the loudest 10 ms level in the first 30 ms and in the last 50 ms (the very last frame
     is skipped) sits at least 18 dB under the clip's own speech level (p90 of the 10 ms levels).
  2. The words heard, with 1 s of silence padded before and after the clip, match the expected line exactly (letters and
     digits only, case ignored, an immediate repeat such as "she's, she's" counted once on both sides). No extra word at either
     edge, no missing word. Whisper large-v3-turbo.

usage (from the remotion-motion-graphics folder):
  python3 -E scripts/ads/clipcheck.py <expect.json> <work dir> <clip dir> [clip id ...]

expect.json: {"win-1": "I can do pretty much whatever I want to do.", ...}  or  {"win-1": {"text": "...", "alt": ["..."]}}
  `alt` lists other spellings Whisper is allowed to use for the same words (for example "ok" for "okay", "10" for "ten").
The clip is <clip dir>/<id>.mp4. Writes <work dir>/<id>.wav and <id>.json (the Whisper output). Exit code 1 if anything fails.
Read the numbers: a pass on words with a head or tail near the limit is a clip to listen to.
"""
import json, os, re, subprocess, sys
import shutil
import numpy as np

FF = next((p for p in (os.environ.get('FFMPEG'), os.path.expanduser('~/.local/bin/ffmpeg')) if p and os.path.exists(p)), None) or shutil.which('ffmpeg') or 'ffmpeg'  # Miguel's Mac: ~/.local/bin
# Whisper: mlx_whisper on Miguel's Mac (and any Apple Silicon Mac with mlx-whisper); faster-whisper anywhere else
# (python -m pip install faster-whisper). Same model, large-v3-turbo.
WH = next((p for p in (os.path.expanduser('~/Library/Python/3.9/bin/mlx_whisper'), shutil.which('mlx_whisper')) if p and os.path.exists(p)), None)
_FW = None


def hear(wav, c):
    global _FW
    if WH:
        subprocess.run([WH, wav, '--model', 'mlx-community/whisper-large-v3-turbo', '--word-timestamps', 'True', '--output-format', 'json', '--output-dir', W], capture_output=True)
        return json.load(open(f'{W}/{c}.json'))['text'].strip()
    from faster_whisper import WhisperModel
    if _FW is None:
        _FW = WhisperModel('large-v3-turbo', compute_type='int8')
    segs, _ = _FW.transcribe(wav, word_timestamps=True)
    text = ''.join(s.text for s in segs).strip()
    json.dump({'text': text}, open(f'{W}/{c}.json', 'w'))
    return text
EXPECT, W, O = sys.argv[1], sys.argv[2], sys.argv[3]
ONLY = sys.argv[4:]
os.makedirs(W, exist_ok=True)


def norm(t):
    t = t.lower().replace('-', ' ').replace('’', "'")
    t = re.sub(r"[^a-z0-9' ]", '', t)
    out = []
    for w in t.split():  # a stutter ("she's, she's", "I, I") counts once on both sides: captions drop repeated words
        if not out or out[-1] != w:
            out.append(w)
    return out


def levels(path):
    x = np.frombuffer(subprocess.run([FF, '-v', 'error', '-i', path, '-vn', '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True).stdout, np.float32)
    n = len(x) // 160
    db = 20 * np.log10(np.sqrt((x[: n * 160].reshape(n, 160) ** 2).mean(1)) + 1e-9)
    return db


def main():
    exp = json.load(open(EXPECT))
    bad = 0
    for c, e in exp.items():
        if ONLY and c not in ONLY:
            continue
        text = e if isinstance(e, str) else e['text']
        alts = [] if isinstance(e, str) else e.get('alt', [])
        db = levels(f'{O}/{c}.mp4')
        n = len(db)
        p90 = np.percentile(db, 90)
        head = db[:3].max() - p90
        tail = db[-6:-1].max() - p90
        wav = f'{W}/{c}.wav'
        subprocess.run([FF, '-v', 'error', '-y', '-i', f'{O}/{c}.mp4', '-vn', '-ac', '1', '-ar', '16000', '-af', 'adelay=1000|1000,apad=pad_dur=1', wav], check=True)
        heard = hear(wav, c)
        words_ok = norm(heard) in [norm(text)] + [norm(a) for a in alts]
        edges_ok = head < -18 and tail < -18
        ok = words_ok and edges_ok
        bad += not ok
        why = '' if ok else ' [' + ', '.join(x for x, f in (('words differ', not words_ok), ('head sound', head >= -18), ('tail sound', tail >= -18)) if f) + ']'
        print(f"{'PASS' if ok else 'FAIL'} {c:12s} {n / 100:5.2f}s  head {head:5.0f} dB, tail {tail:5.0f} dB | heard: {heard}{why}")
        if not words_ok:
            print(f'     expected: {text}')
    sys.exit(1 if bad else 0)


main()
