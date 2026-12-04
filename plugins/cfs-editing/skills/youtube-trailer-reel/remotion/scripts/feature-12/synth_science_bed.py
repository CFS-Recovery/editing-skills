#!/usr/bin/env python3
"""An original music bed for the feature ads, synthesised here, so there's no licence to clear. Miguel, Oct 30: quieter, less
happy, "a little bit more scientific". Soft pad, a quiet pulsing arpeggio, a low root and a rare glassy note, in a minor,
curious progression, no drums. The last chord lands on `hit` and rings out on the end card.

usage: python3 scripts/feature-12/synth_science_bed.py <hit seconds> <total seconds> <out.wav>
"""
import os, shutil, subprocess, sys
import numpy as np

FF = next((p for p in (os.environ.get('FFMPEG'), os.path.expanduser('~/.local/bin/ffmpeg')) if p and os.path.exists(p)), None) or shutil.which('ffmpeg') or 'ffmpeg'
SR = 48000
hit, total, out_path = float(sys.argv[1]), float(sys.argv[2]), sys.argv[3]
BARS = int(hit / 2.5 / 8) * 8  # whole 8-bar loops up to the hit, 96 bpm or slower so the pulse never gets busy
bar = hit / BARS
s16 = bar / 16
rng = np.random.default_rng(12)
n = int((total + 4) * SR)
hz = lambda m: 440.0 * 2 ** ((m - 69) / 12)
# root, pad notes, arpeggio notes: Am9, Fmaj7, Dm9, Em7
CHORDS = [
    (33, [57, 60, 64, 71], [69, 72, 76, 83]),
    (29, [53, 57, 60, 64], [65, 69, 72, 76]),
    (26, [50, 53, 57, 64], [62, 65, 69, 76]),
    (28, [52, 55, 59, 62], [64, 67, 71, 74]),
]
FINAL = (33, [45, 57, 64, 71], [])
PATTERN = [0, 2, 1, 3, 2, 0, 3, 1]


def add(buf, sig, t, pan=0.0):
    i = int(t * SR)
    if i >= n:
        return
    sig = sig[: n - i]
    buf[i : i + len(sig), 0] += sig * np.cos((pan + 1) * np.pi / 4)
    buf[i : i + len(sig), 1] += sig * np.sin((pan + 1) * np.pi / 4)


def pad_note(m, dur, bright):
    tt = np.arange(int(dur * SR)) / SR
    f = hz(m)
    sig = np.zeros_like(tt)
    for k, a in enumerate([1.0, 0.45 * bright, 0.2 * bright, 0.08 * bright], start=1):
        for det, ph in ((-0.0016, 0.3), (0.0016, 1.7)):
            sig += a * np.sin(2 * np.pi * f * k * (1 + det) * tt + ph * k)
    env = np.minimum(1, tt / 1.3) * np.minimum(1, (dur - tt) / 1.3).clip(0, 1)
    return sig * env * 0.5


def pluck(m, accent):
    tt = np.arange(int(0.9 * SR)) / SR
    f = hz(m)
    idx = (0.9 + 0.5 * accent) * np.exp(-tt / 0.05)
    sig = np.sin(2 * np.pi * f * tt + idx * np.sin(2 * np.pi * f * 2 * tt))
    return sig * np.exp(-tt / 0.2) * (0.55 + 0.45 * accent) * np.minimum(1, tt / 0.004)


def bell(m):
    tt = np.arange(int(4 * SR)) / SR
    f = hz(m)
    return (np.sin(2 * np.pi * f * tt) + 0.3 * np.sin(2 * np.pi * f * 2.76 * tt) * np.exp(-tt / 0.4)) * np.exp(-tt / 1.3) * np.minimum(1, tt / 0.01)


def lowpass(x, hzc):
    # gentle 12 dB/oct rolloff, done in the frequency domain
    X = np.fft.rfft(x, axis=0)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    return np.fft.irfft(X / (1 + (f / hzc) ** 2)[:, None], len(x), axis=0)


pad, arp, low, glass = (np.zeros((n, 2)) for _ in range(4))
chord_len = 2 * bar
for c in range(BARS // 2):
    t0 = c * chord_len
    root, notes, ar = CHORDS[c % 4]
    bright = 0.6 + 0.4 * c / (BARS // 2)
    for j, m in enumerate(notes):
        add(pad, pad_note(m, chord_len + 1.4, bright), t0 - 0.2 if t0 else 0, pan=(-0.5, 0.5, -0.2, 0.2)[j])
    tl = np.arange(int(chord_len * SR)) / SR
    swell = np.sin(np.pi * ((tl / bar) % 1)) ** 2 * 0.7 + 0.3
    add(low, np.sin(2 * np.pi * hz(root + 12) * tl) * swell, t0)
    for k in range(32):
        m = ar[PATTERN[k % 8]]
        accent = 1.0 if k % 4 == 0 else 0.45
        add(arp, pluck(m, accent), t0 + k * s16, pan=-0.45 if k % 2 else 0.45)
    if c % 2 == 1:
        add(glass, bell(ar[3] + 12), t0, pan=0.3 if c % 4 == 1 else -0.3)
# the resolving chord
root, notes, _ = FINAL
for j, m in enumerate(notes):
    tt = np.arange(int((total + 3 - hit) * SR)) / SR
    note = pad_note(m, len(tt) / SR, 0.7)
    add(pad, note * np.exp(-tt[: len(note)] / 3.2), hit - 0.1, pan=(-0.5, 0.5, -0.2, 0.2)[j])
tt = np.arange(int(5 * SR)) / SR
add(low, np.sin(2 * np.pi * hz(root + 12) * tt) * np.exp(-tt / 1.8) * np.minimum(1, tt / 0.02), hit)
add(glass, bell(76), hit)
add(glass, bell(83), hit + bar / 2, pan=0.3)


def delay(x, secs, fb, wet):
    d = int(secs * SR)
    y = x.copy()
    for rep in range(1, 5):
        sh = d * rep
        y[sh:] += x[:-sh][:, ::-1 if rep % 2 else 1] * (fb ** rep) * wet
    return y


arp = lowpass(delay(arp, 3 * s16, 0.45, 0.6), 2400)
pad = lowpass(pad, 1500)
irn = int(3.0 * SR)
ir = rng.standard_normal((irn, 2)) * np.exp(-np.arange(irn) / SR / 0.8)[:, None]
ir = lowpass(ir, 3500)


def reverb(x):
    L = len(x) + irn
    out = np.stack([np.fft.irfft(np.fft.rfft(x[:, c], L) * np.fft.rfft(ir[:, c], L), L) for c in (0, 1)], axis=1)[: len(x)]
    return out / np.sqrt((ir ** 2).sum(0))


mix = pad * 0.42 + arp * 0.17 + low * 0.26 + glass * 0.05
mix = mix + reverb(pad * 0.2 + arp * 0.16 + glass * 0.2) * 0.9
mix = mix[: int(total * SR)]
mix /= np.abs(mix).max() / 0.8
subprocess.run([FF, '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'pcm_s24le', out_path], input=mix.astype('<f4').tobytes(), check=True)
print(f'{out_path}: {len(mix) / SR:.2f} s, {BARS} bars at {240 / bar:.1f} bpm, final chord at {hit:.2f} s')
