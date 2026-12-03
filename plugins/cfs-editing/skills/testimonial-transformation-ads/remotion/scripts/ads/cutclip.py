#!/usr/bin/env python3
"""Find cut points in measured silence, and cut client clips (one contiguous stretch each, fast seeking).

usage (from the remotion-motion-graphics folder):
  python3 -E scripts/ads/cutclip.py snap <source> <first word start> <last word end> [pad s]
      Prints the 10 ms level around both ends and suggests an in and an out point inside real silence (a run of at least
      60 ms, 22 dB or more under the sentence's own speech level). Whisper word times are only a starting point.
  python3 -E scripts/ads/cutclip.py auto <specs.json> <out dir>
      specs: [{"id", "src", "crop": [x, y, size], "w0": first word start, "w1": last word end, "text": the line}]. Picks the cut points as
      `snap` does, cuts, and writes <out dir>/expect.json for scripts/ads/clipcheck.py.
  python3 -E scripts/ads/cutclip.py cut <specs.json> <out dir>
      specs: [{"id": "plan-b1", "src": "path.mp4", "crop": [x, y, size], "a": 12.34, "b": 15.67}, ...]
      Crops a square of `size` px at x, y, scales it to 1080x1080 at 30 fps, level-untouched AAC 192k, 10 ms edge fades.
Fast seeking: -ss before -i, so a 1 h source costs seconds. No inner cuts, nothing joined.
"""
import json, os, subprocess, sys
import shutil
import numpy as np

FF = next((p for p in (os.environ.get('FFMPEG'), os.path.expanduser('~/.local/bin/ffmpeg')) if p and os.path.exists(p)), None) or shutil.which('ffmpeg') or 'ffmpeg'  # Miguel's Mac: ~/.local/bin
SR = 16000


def audio(src, t0, t1):
    t0 = max(0.0, t0)
    raw = subprocess.run([FF, '-v', 'error', '-ss', f'{t0:.3f}', '-t', f'{t1 - t0:.3f}', '-i', src, '-vn', '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout
    return t0, np.frombuffer(raw, np.float32)


def levels(x):
    n = len(x) // 160
    return 20 * np.log10(np.sqrt((x[: n * 160].reshape(n, 160) ** 2).mean(1)) + 1e-9)


def quiet_runs(db, thr, min_len=10):
    runs, s = [], None
    for i, v in enumerate(db):
        if v <= thr and s is None:
            s = i
        if (v > thr or i == len(db) - 1) and s is not None:
            e = i if v > thr else i + 1
            if e - s >= min_len:
                runs.append((s, e))
            s = None
    return runs


def pick_edges(src, w0, w1, pad=1.2, verbose=False):
    """(in, out, notes) for a sentence whose first word starts at w0 and last word ends at w1 (Whisper seconds)."""
    t0, x = audio(src, w0 - pad, w1 + pad)
    db = levels(x)
    a, b = int((w0 - t0) * 100), int((w1 - t0) * 100)
    p90 = np.percentile(db[a:b], 90)
    notes = [f'speech level p90 {p90:.0f} dB; window starts at {t0:.2f} s']
    out = {}
    # in: the last quiet run that ends at or just after the first word's Whisper start (Whisper can be 0.15 s late);
    # out: the first quiet run that starts at or just before the last word's Whisper end.
    # "Quiet" is 22 dB under speech; if a room is noisier, 20 then 18 dB (clipcheck's own edge limit is 18).
    for name in ('in', 'out'):
        found, first = None, None
        for drop in (22, 20, 18):
            runs = quiet_runs(db, p90 - drop, 6 if name == 'in' else 10)  # a start needs 60 ms of quiet, an end 100 ms
            cand = [r for r in runs if r[0] < a + 15] if name == 'in' else [r for r in runs if r[1] > b - 15]
            if not cand:
                continue
            r = cand[-1] if name == 'in' else cand[0]
            first = first or (r, drop)
            gap = max(0, (a - r[1]) / 100) if name == 'in' else max(0, (r[0] - b) / 100)
            if abs(gap) <= 0.35:  # close to the word edge: take it, the strictest threshold that gets this close
                found = (r, drop)
                break
        found = found or first
        if found and not (max(0, (a - found[0][1]) / 100 if name == 'in' else (found[0][0] - b) / 100) <= 0.5):
            notes.append(f'{name}: nearest quiet run of 100 ms or more is over 0.5 s from the word edge, so the sentence has no clean {name} point')
            found = None
        if not found:
            notes.append(f'{name}: NO quiet run found near the word edge')
            out[name] = None
            continue
        r, drop = found
        lo, hi = r[0] / 100 + t0, r[1] / 100 + t0
        # inside the silence, on the side nearer the speech: up to 0.18 s of room (half of a short run, never under 30 ms from its edge)
        room = max(0.03, min(0.18, (hi - lo) / 2))
        pick = hi - room if name == 'in' else lo + room
        if hi - lo < 0.06:
            pick = (lo + hi) / 2
        dist = (a / 100 + t0 - hi) if name == 'in' else (lo - (b / 100 + t0))
        if name == 'in' and lo < a / 100 + t0 < hi:  # the run covers the Whisper start: stay a little before it
            pick = min(pick, a / 100 + t0 - 0.02)
        if name == 'out' and lo < b / 100 + t0 < hi:
            pick = max(pick, b / 100 + t0 + 0.02)
        out[name] = round(pick, 3)
        notes.append(f'{name}: quiet {lo:.2f}-{hi:.2f} ({(hi - lo) * 1000:.0f} ms, loudest {db[r[0]:r[1]].max():.0f} dB, {drop} dB under speech) -> {pick:.3f}   (Whisper word edge {dist * 1000:+.0f} ms from the run)')
    if verbose:
        for name, c in (('start', a), ('end', b)):
            lo, hi = max(0, c - 25), min(len(db), c + 25)
            notes.append(f'{name} levels dB (10 ms steps from {lo / 100 + t0:.2f} s): ' + ' '.join(f'{v:.0f}' for v in db[lo:hi]))
    return out['in'], out['out'], notes


def snap(src, w0, w1, pad=1.2):
    _, _, notes = pick_edges(src, w0, w1, pad, verbose=True)
    print('\n'.join(notes))


def auto(specs, outdir):
    """specs: [{id, src, crop, w0, w1, text}] -> cuts at measured silence, plus <outdir>/expect.json for clipcheck."""
    os.makedirs(outdir, exist_ok=True)
    cuts, expect = [], {}
    for s in specs:
        a, b, notes = pick_edges(s['src'], s['w0'], s['w1'])
        print(f"{s['id']}: in {a} out {b}" + ('' if a and b else '   <-- NO CUT, edge has no silence'))
        for n in notes[1:]:
            print('   ', n[:200])
        if a and b:
            cuts.append({'id': s['id'], 'src': s['src'], 'crop': s['crop'], 'a': a, 'b': b})
            expect[s['id']] = s['text']
    cut(cuts, outdir)
    prev = json.load(open(f'{outdir}/expect.json')) if os.path.exists(f'{outdir}/expect.json') else {}
    prev.update(expect)
    json.dump(prev, open(f'{outdir}/expect.json', 'w'), indent=1)


def cut(specs, out):
    os.makedirs(out, exist_ok=True)
    for s in specs:
        x, y, w = s['crop']
        a, b = s['a'], s['b']
        d = b - a
        vf = f"crop={w}:{w}:{x}:{y},scale=1080:1080:flags=lanczos,fps=30,format=yuv420p"
        af = f"aresample=48000,aformat=channel_layouts=stereo,afade=t=in:d=0.01,afade=t=out:st={d - 0.01:.3f}:d=0.01"
        subprocess.run([FF, '-v', 'error', '-y', '-ss', f'{a:.3f}', '-t', f'{d:.3f}', '-i', s['src'], '-vf', vf, '-af', af, '-c:v', 'libx264', '-crf', '14', '-preset', 'veryfast', '-c:a', 'aac', '-b:a', '192k', f"{out}/{s['id']}.mp4"], check=True)
        print(s['id'], f'{d:.2f} s', flush=True)


if __name__ == '__main__':
    if sys.argv[1] == 'snap':
        snap(sys.argv[2], float(sys.argv[3]), float(sys.argv[4]), float(sys.argv[5]) if len(sys.argv) > 5 else 1.2)
    elif sys.argv[1] == 'auto':
        auto(json.load(open(sys.argv[2])), sys.argv[3])
    else:
        cut(json.load(open(sys.argv[2])), sys.argv[3])
