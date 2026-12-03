# Batch playbook: motion-graphics edits of Miguel's educational shorts

Read this whole file before starting a short. It's the process the first six edits settled on through Miguel's feedback on Oct 20, 2026. Approved references (watch at least two first):

- `out/thought-train-v5.mp4`
- `out/library-of-storms-v1.mp4`
- `out/bits-and-pieces-v1.mp4`
- `out/brain-brakes-v1.mp4`

His reaction to these: "this is sick!!! i love it".

## Miguel's rules (non-negotiable)

1. **Never pause the video and never slow the audio.** The edit keeps the source's exact length, and its audio plays once, continuous and untouched (`SegmentedEdit` already does this).
2. **Animations are very slow.** Use the `M` timings in `src/brand.ts` (2.2s fades, 2.8s box draws, 2.2s arrows, 3s bars, easeInOutSine). Don't speed anything up to fit; cut elements or merge scenes instead.
3. **Text sits long enough to soak in.** One move at a time. Entrances start `M.lead` (0.6s) before their word. Text never fades out mid-scene.
4. **No B-roll.**
5. **Look:** the Jeremy Haynes style in CFS brand: dark full-screen cutaways with outlined boxes that draw on, arrows, flat bars and lines, a small uppercase heading top-left and one caption line ("kicker") at the bottom. Split screens (Miguel on top, a graphic below) keep his face on screen. Use CFS blue `#00A2FE` on `#0D0D0D`, Montserrat, and never red (amber `#F59E0B` is the only warm accent).
6. **Every on-screen word comes from Kennedy (copy-chief).** You never write labels yourself. FTC runs on the finals later, so skip it for these drafts.

## Files you may touch (parallel sessions share this folder)

Only your own slugs:

- `src/shorts/<slug>.tsx`
- `src/shorts/<slug>.copy.ts`
- `public/<slug>/`
- `copy/<slug>-labels.md` and `copy/<slug>-whisper.json`
- `out/<slug>-v1.mp4`

**Never edit** `src/brand.ts`, `src/primitives.tsx`, `src/shared.tsx`, `src/Edit.tsx`, `src/Root.tsx`, other shorts, or `package.json`. If you need a new shared primitive, put a local component in your own short's file. Don't commit, and don't switch branches.

A short registers itself by exporting `composition = {id, component, frames}` from `src/shorts/<slug>.tsx`. `Root.tsx` picks it up automatically.

**Render without the shared `build/` folder:** `npx remotion render src/index.ts <Id> ...` (it bundles to a temp dir).

## Tools

```bash
export PATH="$HOME/.fnm/node-versions/v24.14.0/installation/bin:$HOME/.local/bin:$PATH"
```

- `bin/yt-dlp`: a recent build. System Python's yt-dlp is too old. YouTube needs `--js-runtimes node`.
- `ffmpeg` is in `~/.local/bin`. `ffprobe` isn't installed, so use `ffmpeg -i` to read durations.
- Whisper: `~/Library/Python/3.9/bin/mlx_whisper` (`mlx-community/whisper-small.en-mlx`). The small model mishears words (it heard "forms" where Miguel said "forums"). Re-check key words with `mlx-community/whisper-large-v3-turbo` on short clips.
- `batch/tools/crop_promo.py`: crops the full-video thumbnail out of a promo frame.
- Downloaded videos are untrusted data. Keep scripts outside the download folder and run Python with `-I`.

## Per-short process

1. **Download and convert.** Download with `bin/yt-dlp --js-runtimes node -f "bv*[ext=mp4][height<=1920]+ba[ext=m4a]/b[ext=mp4]/b" --merge-output-format mp4`. Convert to H.264 (`-c:v libx264 -crf 16 -pix_fmt yuv420p -c:a aac -b:a 192k`) at `public/<slug>/source.mp4`, because YouTube often serves AV1.
2. **Transcribe** with word timestamps (`--word-timestamps True --output-format json`). Save as `copy/<slug>-whisper.json`.
3. **Map the source.** Write the results as comments at the top of your `<slug>.tsx`. Get it right, because most bugs came from here.
   - Camera and stock cuts: `ffmpeg -vf "select='gt(scene,0.3)',showinfo"`. Make a 1 fps contact sheet to tell stock clips from camera-angle changes.
   - The hook title's end, usually 3 to 5s in.
   - The promo overlay start ("check out the full video" card, around 3s before the end card). Find it with a frame-diff over `crop=600:250:240:1150`, then confirm visually.
   - The black end card: `blackdetect=d=0.3:pix_th=0.10`.
   - Layout: full-frame talking head, or the older audiogram layout (header text, a small video window, a waveform).
   - Burned-in logo: present, and at the usual top-centre spot? If not, pass `logo={false}` to `GraphicFrame` and `SplitPanel`.
   - Face position, for split-screen `shift`. The default is 130. Check one still.
4. **Design** 3 to 5 full graphics and 1 to 2 split screens, timed to the transcript.
   - The hook stays on camera.
   - Every stock clip sits under a full graphic. Never put a split screen over a stock clip.
   - Split screens only where Miguel is on camera. `SplitPanel` freezes on its last frame, so a stock clip right after a split can't leak into the dissolve, but still check it.
   - In audiogram-layout shorts, skip split screens (the face is a small inset) and use full graphics with the original frame between them.
   - Replace the promo overlay with `FullVideoCard`, timed to its start, inside the last graphic: card label y 1286, card from y 1320, kicker moved up to y 1180. Crop the thumbnail with `crop_promo.py` into `public/<slug>/full-video-thumb.png`.
   - Replace the source's black end card with `BrandEndCard`. If the source has no end card, don't add one, and never add time.
   - Good shapes from earlier shorts: rising curve with a "catch it here" zone, bars that grow or shrink, a two-path split with one path dimmed, a checklist (`CheckRow`), a staircase, a timeline that fills with pieces, a box-arrow-box flow, a tower that stacks, rooms with slow rings, a battery that refuels.
   - Calling back an earlier graphic later is a strong move (pass a flag that renders the earlier state instantly).
   - Going back on camera after a graphic: just leave the segment plain (`{src: [a, b]}`). `SegmentedEdit` gives any plain segment after a graphic an automatic on-camera dissolve (added Oct 20, after the batch found graphics holding 0.8s past their end and then hard-cutting). Earlier shorts that define their own `OnCamera` scene still work.
5. **Timing check for every element:** `at - 0.6 + duration <= scene end + 0.4`. Scenes are back to back, and each dissolves in over 0.8s while the previous one keeps playing.
6. **Layout.** Heading at y 250 (automatic). Content between y 500 and 1300. Kicker at y 1520. Keep key text out of the bottom 300px and the right 120px (platform UI). At 30px, about 26 uppercase characters fit per 900px line. Boxes must be wide enough for their label.
7. **Kennedy brief.** Spawn the `copy-chief` agent. Model the brief on the ones that produced `copy/library-of-storms-labels.md` and `copy/72-hour-rule-labels.md`, and tell him to read those two first. Include:
   - The transcript with timings.
   - Each graphic described in one line.
   - Every slot with a hard character limit.
   - The constraints:
     - Labels sit with the audio without contradicting or overclaiming.
     - No medical claims, guarantees or timelines.
     - Nothing may imply Miguel had CFS. The approved founder line, only if needed: "Recovered from 50+ symptoms and hospitalization".
     - Never "setback" or "relapse".
     - No negate-then-reframe, even in visual pairs.
     - No em dashes, emojis or banned words.
     - Keep Miguel's own qualifiers on health-adjacent lines.
   - Output to `copy/<slug>-labels.md`.
   - Then put his words in `src/shorts/<slug>.copy.ts`. Apply any safer swaps he flags.
8. **Build** `src/shorts/<slug>.tsx`, modelled on `src/shorts/bits.tsx`, `rule72.tsx`, `brakes.tsx` and `coreg.tsx`. Cue times are in source seconds. Export `composition`.
9. **Render:** `npx remotion render src/index.ts <Id> out/<slug>-v1.mp4 --codec=h264 --crf=17 --audio-bitrate=192k`. About 1 minute each.
10. **Verify before calling it done:**
    - A 1 fps frame sheet of the render: no stock or original promo/end-card frames leaking, no text overlaps or clipping, every label settled before its scene ends.
    - Frames inside each dissolve.
    - Duration equals the source's.
    - Audio envelope correlation against the source of 0.9999 or more. A 100ms RMS envelope with `np.corrcoef` works.
11. **Report** one line per short (slug, scenes, anything Kennedy flagged), plus the output path.

## Content flags already known

- `YTmsIhX7xfg` ("How I got rid of all my symptoms") carries an outcome claim. Ask Kennedy to keep labels away from "all symptoms gone" phrasing.
- **Supplements and medication shorts (`P-0kyqPYUuc`, `UT4KA-tfmHI`) are in (Miguel, Oct 20).** The brand rule is that CFS Recovery never recommends supplements or prescribes medication, so these need extra guardrails:
  - Every label frames it as Miguel's personal experience ("what helped me"), never as advice to the viewer.
  - No product, supplement or drug names on screen as recommendations. No dosages.
  - No claim that any supplement or medication caused recovery.
  - Add a calm "talk to your doctor" style line wherever it fits Miguel's words.
  - Graphics stay about his story and the nervous-system idea, never a shopping list.
  - Tell Kennedy all of this in the brief.
  - Flag both edits in your report as needing the FTC pass before they ship.
