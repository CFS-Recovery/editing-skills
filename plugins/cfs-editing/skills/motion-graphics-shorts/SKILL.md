---
name: motion-graphics-shorts
description: Adds motion graphics and split screens to Miguel's talking-head shorts in Remotion, timed to his words, on Miguel's Mac or a team Mac or PC. Use when Miguel or an editor says "motion graphics for [short]", "graphics edit" or "edit this short".
---

# Motion Graphics Shorts

You edit one of Miguel's finished talking-head shorts: dark full-screen graphics and split screens in CFS blue cut in over his video, each one timed to the word that names it. The short keeps its exact length and its audio plays once, untouched. You build only. Miguel approves and posts.

---

## TWO SETUPS

- **Miguel's Mac:** the project is `CFS-RECOVERY/marketing/remotion-motion-graphics/` (RMG). Run everything from there, after `export PATH="$HOME/.fnm/node-versions/v24.14.0/installation/bin:$HOME/.local/bin:$PATH"`. Tools: RMG `batch/PLAYBOOK.md`, "Tools".
- **Team computer (Mac or Windows):** this skill came from the `cfs-editing` plugin. Skip every step marked "Miguel's Mac only".
  1. Remotion needs a paid company license for a team our size. Before the first setup, ask the editor: "Has Miguel told you the Remotion license is set up for the team?" Anything but yes: stop and tell them to ask Miguel.
  2. Setup, first use and after every plugin update: `bash "<this skill's base directory>/remotion/setup.sh" "$PWD/cfs-remotion"`. It ends with `SETUP OK`. If it lists MISSING items, tell the editor what's missing and ask before installing anything.
  3. Run every command below from `cfs-remotion/`. Windows runs them in Git Bash, with `python` where this file says `python3`.
  4. The short's video comes from Google Drive. Copy it in (step 1). Never work inside the Drive folder.

---

## BEFORE YOU START

1. `batch/PLAYBOOK.md` (team computer: `references/PLAYBOOK.md` in this skill's folder): Miguel's rules, the files you may touch, how to map a source. Where it and this file differ, this file wins: it adds the v2 graphics (Oct 25) and the Dec 3 layout.
2. `src/kit.tsx`: the v2 pieces. `hookScene`, `clipScene`, `KitFrame` (full graphic), `KitSplit` (him on top, graphic below), `MixedHeading`, `Caption`, `focus` (blur to focus), `VTimeline`, `Gauge`, `RingCallouts`, `PeopleGrid`, `FogLines`, `BrickWall`, `HubCalm`, `PlainVideoCard`. Older pieces: `src/primitives.tsx`, `src/shared.tsx` (`FullVideoCard`, `BrandEndCard`, `CheckRow`), `src/Edit.tsx` (`SegmentedEdit`).
3. The reference builds. **Layout: `src/shorts/how-long-to-recover-v4.tsx`** (Dec 3, the style Miguel wants: "this is kind of the style that I want"). Copy its structure: full-screen opening, one continuous shot of him easing into a top panel, the graphic panel under it, the caption band between. Graphic pieces: `visual-snow-forest-v2.tsx` and `recovery-stories-common-v2.tsx` (the two pilots Miguel called amazing), and `bits-and-pieces-v2.tsx` (full-video card and end card). Miguel's Mac only: watch `out/how-long-to-recover-v4.mp4` first.
4. Voice rules: `CFS-RECOVERY/CLAUDE.md` on Miguel's Mac, `references/cfs-rules.md` on a team computer.
5. Miguel's Mac only: `CFS-RECOVERY/.claude/rules/mac-studio.md` (where renders run) and `.claude/rules/captions.md` (calm captions; the rules are repeated in Step 5).

---

## WHAT YOU NEED FROM MIGUEL

- The short: a YouTube link (Miguel's Mac) or its file in Google Drive (team computer).
- A slug for it, for example `visual-snow-forest` (optional; default: 2 to 4 words from the title).

Do NOT ask more questions beyond these.

---

## PROCESS

### Step 1. Source
- Miguel's Mac only: download with `bin/yt-dlp`, as PLAYBOOK step 1 says.
- Team computer: copy the file from Drive to `public/<slug>/source.mp4`.
- Both: if `ffprobe` shows a codec other than h264, convert it: `ffmpeg -i in.mp4 -c:v libx264 -crf 16 -pix_fmt yuv420p -c:a aac -b:a 192k public/<slug>/source.mp4`.

### Step 2. Transcript with word times
Save it as `copy/<slug>-whisper.json`. Miguel's Mac: `mlx_whisper` as PLAYBOOK "Tools" says. Re-check key words with large-v3-turbo on short clips. Team computer: the same JSON shape from faster-whisper:
```bash
python - public/<slug>/source.mp4 copy/<slug>-whisper.json <<'EOF'
import json, sys; from faster_whisper import WhisperModel
segs, _ = WhisperModel("small.en", compute_type="int8").transcribe(sys.argv[1], word_timestamps=True)
json.dump({"segments": [{"start": s.start, "end": s.end, "text": s.text, "words": [{"word": w.word, "start": w.start, "end": w.end} for w in s.words]} for s in segs]}, open(sys.argv[2], "w"), indent=1)
EOF
```

### Step 3. Map the source
Follow PLAYBOOK step 3: camera and stock cuts, the hook title's end, the promo card, the black end card, the layout, the burned-in logo, the face position. For every camera shot, note the rows of his hair top and his chin: the top panel must hold his chin in every shot. Write the map as comments at the top of `src/shorts/<slug>.tsx`, like `visual-snow-forest-v2.tsx` does. Every burned-in title, caption or sticker counts as on-screen words. List each one with its rows.

### Step 4. Design (the Dec 3 look)
Miguel, Dec 3: "i don't want my talking face to be inside a box just have it full screen no black on the screen", then "for anything negative, show the bubbles as red when i list off things. show more of my face throughout it and show captions the entire time somewhere consistent on the screen but make sure it doesn't cover any graphics or details of my face."
- **Opening:** him full frame, edge to edge. Scale up only the source rows with no burned-in text, fill above his head with his backdrop colour (sampled from the source's top edge, feathered in), and put the curiosity headline in bold uppercase on that backdrop. It's fully visible from frame 0 for 3.5 s (it's the thumbnail), with a slow push-in on his eyes. Never a box, a blur or black.
- **His face the whole way:** when the headline has faded, the same continuous shot eases up into a top panel (native size, hair to chin) while the graphic panel rises under it. The panel's top edge rides on the last clean row, so no burned-in text ever shows. From there his face stays on screen to the end, never frozen or covered. Only the graphics in the lower panel change, dissolving into each other.
- **Captions the entire time:** his spoken words (Step 5), in one band just under his chin, between his face and the graphics. During the full-screen opening his face fills the rest of the screen, so they sit under the headline; that's the only exception.
- **Colours:** blue for what to do (focus, be indifferent), grey for neutral items, red for the negatives he lists: symptoms, triggers, severity, negative thoughts, doubts. Red is `RED` (#E20D0D) with `redGlow`, from `src/ads/adkit.tsx`.
- **Cut any small label the captions already say.** Keep the headings and the visuals.
- **Scenes:** 3 to 4 scenes of 14 to 20 s each. Items wait blurred and come into focus on their word (`focus`). Nothing leaves once it's in. Each heading has a plain lead-in plus one big glowing blue accent word.
- **Pick each visual from what he says.** "So many others have this" is a `PeopleGrid` where one figure lights, then all of them. Miguel rejected a perspective road with signs: "doesn't really make any sense in this situation".
- **Stock clips:** if the source cuts to stock footage, a full-screen graphic covers that stretch, then the layout eases back to his panel. His panel never shows stock.
- **Timing:** the `M` timings in `src/brand.ts` or slower. Entrances start 0.6 s before their word. Check each element: `at - 0.6 + duration <= scene end + 0.4`. Crowded scene: cut elements. Never speed anything up.
- **Promo and end:** the source's "full video" promo becomes `FullVideoCard` (or `PlainVideoCard` if the thumbnail has outcome text). Its black end card becomes `BrandEndCard`. No end card in the source: add none, and never add time.
- **Safe zone:** x 35 to 1045, y 220 to 1470, and clear of x 980+ below y 1150. The panel graphics sit between the caption band (two lines) and y 1470. Labels that ask something end in "?".
- **Visuals FTC already flagged:** a dial never names a warning end that fades away; a "symptoms settle" visual shows many, never all; no battery for calm or trust; other people's paths never share a finish line.

### Step 5. Words
- Every label comes from what Miguel says in that short, shortened. Never a new claim, number or timeline. Keep his qualifiers on health lines ("for me", "it helped me").
- Never "setback" or "relapse", no negate-then-reframe (even in visual pairs), and nothing that says Miguel had CFS. Founder line, only if needed: "Recovered from 50+ symptoms and hospitalization".
- Miguel's Mac only: Kennedy (copy-chief) writes the labels from a brief built as PLAYBOOK step 7 says, into `copy/<slug>-labels.md`.
- Team computer: write them into `copy/<slug>-labels.md` (one line per slot, with its character limit). Miguel has Kennedy and FTC check them when he reviews.
- Then put them in `src/shorts/<slug>.copy.ts`.
- **Captions** (`.claude/rules/captions.md`) are his words as spoken, so they don't go to Kennedy. Fix Whisper's mishears against the source's burned-in captions and large-v3-turbo. Write them as phrases in `src/shorts/<slug>.captions.ts`, like v4.
  - Whole clauses of 4 to 9 words (10 at most), one or two lines. Never 1 to 3 words on their own.
  - Sentence case, Montserrat 700, off-white #F8F9FA, 50 px, thin dark outline and soft shadow. No highlight, glow, colour change, pop or movement.
  - A phrase holds until the next one when the pause is under 1 s. Only a longer pause gets a soft fade.
  - A guarantee or claim in his audio now shows on screen. Flag it in the report: that short is organic only, never an ad.
  - Leave these out of the caption (hold the phrase before, flag it): words that say Miguel had CFS, long COVID or another named condition; his own time in bed unless he says 8 months (then "8 months stuck in bed"; any other number, drop it); the trigger words in CLAUDE.md's Non-Negotiable Content Rules, "heart attack", and any line about not wanting to live; anything v2's FTC notes ban from the screen (drug names, doses, schedules, "off it soon" timelines); an offer we no longer sell, such as Recovery Jumpstart (Miguel, Dec 6: "Take it off screen"); an unfinished last sentence. Lessons from the 58-reel rollout, Dec 4: `marketing/remotion-motion-graphics/batch/v4-rollout/REPORT.md`.

### Step 6. Build and check stills
- Write `src/shorts/<slug>.tsx`, modelled on the reference builds. Cue times are seconds in the source. Export `composition = {id, component, frames}` and `Root.tsx` finds it. Edit only your own slug's files.
- Before any render, check stills: frame 0, one during the move into the panel, and one settled frame per scene. `npx remotion still src/index.ts <Id> out/<slug>-f<frame>.png --frame=<frame>`. Open each one: text inside the safe zone, nothing clipped, nothing on his face, no burned-in text showing, his chin inside the panel, the caption clear of the headings.

### Step 7. Render
- Miguel's Mac only: on the Mac Studio (mac-studio.md). If it can't be reached, tell Miguel and ask before rendering on the MacBook.
- Team computer: on the editor's computer, one render at a time.
- `npx remotion render src/index.ts <Id> out/<slug>-v1.mp4 --codec=h264 --crf=17 --audio-bitrate=192k`. Re-renders take the next version (`-v2`), never write over a file Miguel has seen.

### Step 8. Verify
1. Length: `ffprobe` duration within one frame (0.033 s) of the source.
2. Audio: `python3 scripts/ads/check_audio.py out/<slug>-v1.mp4 public/<slug>/source.mp4` prints `corr` 0.9999 or more.
3. Contact sheet: `ffmpeg -v error -i out/<slug>-v1.mp4 -vf "fps=1,scale=216:384,tile=8x8" -frames:v 1 out/<slug>-sheet.png`. Open it: no stray stock, promo or end-card frames, no overlaps, every label settled before its scene ends.
4. Frames inside every dissolve and during the move into the panel (`npx remotion still` at the middle frame).

### Never
- Pause the video, slow the audio, add holds or add time. Miguel: "dont ever pause the video though or slow down audio".
- Add B-roll. Use red anywhere but the negatives he lists (never a background, heading or accent). Amber `#F59E0B` is the only other warm colour.
- Edit `brand.ts`, `primitives.tsx`, `kit.tsx`, `shared.tsx`, `Edit.tsx`, `Root.tsx`, another short or `package.json`. A new piece goes in your own short's file.
- Post, upload or schedule anything.

---

## OUTPUT FORMAT

| File | What it is |
|---|---|
| `src/shorts/<slug>.tsx`, `<slug>.copy.ts`, `<slug>.captions.ts` | the edit, its labels and its caption phrases |
| `copy/<slug>-whisper.json`, `copy/<slug>-labels.md` | transcript and label sheet |
| `out/<slug>-v1.mp4`, `out/<slug>-sheet.png` | the render and its contact sheet |

Team computer: copy the mp4, the sheet and the labels sheet to `For review/<slug>/` in Google Drive. Report in chat:
```
[SLUG]: v[N], [SCENES] scenes, [DURATION] s (source [SOURCE_DURATION] s), audio corr [CORR].
Burned-in text covered: [LIST / NONE]. Flags: [CLAIMS IN HIS AUDIO, NOW IN THE CAPTIONS / NONE].
Words: [KENNEDY / FROM HIS AUDIO, NEEDS KENNEDY + FTC]. Nothing posted or uploaded.
```

---

## QUALITY CHECKLIST

- [ ] No em dashes anywhere in the output
- [ ] No banned phrases from master CLAUDE.md (team computer: references/cfs-rules.md)
- [ ] Follows voice rules (contractions, reading level, tone)
- [ ] All reference files were read before generating
- [ ] Every label traces to Miguel's own words in this short
- [ ] Opening: him full frame with no box, blur or black; headline fully visible on frame 0
- [ ] His face on screen from the opening to the end, never frozen, chin in every shot
- [ ] Captions the whole way in one band under his chin, phrases of 4+ words, never over his face or a label
- [ ] Red only on the negatives he lists
- [ ] No burned-in source title or caption left on screen
- [ ] Length within one frame of the source and audio corr 0.9999 or more
- [ ] Every element passes `at - 0.6 + duration <= scene end + 0.4`
- [ ] Nothing outside the safe zone or over his face, on the stills and the contact sheet
- [ ] Only this short's files were created or changed
- [ ] Nothing posted, uploaded or scheduled

---

## SAVE LOCATION

Miguel's Mac: `CFS-RECOVERY/marketing/remotion-motion-graphics/` (`src/shorts/`, `copy/`, `public/<slug>/`, `out/`), plus one row in `batch/INDEX.md`. Team computer: the same folders inside `cfs-remotion/`, and the review copy in Google Drive `For review/<slug>/`.
