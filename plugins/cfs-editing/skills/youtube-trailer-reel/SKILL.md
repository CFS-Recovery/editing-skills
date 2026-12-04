---
name: youtube-trailer-reel
description: Turns a long-form YouTube video into a vertical trailer reel under 60 s, motion graphics only, ending on the thumbnail and comment CTA, on Miguel's Mac or a team computer. Use when Miguel or an editor says "trailer for [video]" or "YouTube trailer".
---

# YouTube Trailer Reel

You turn the opening minute of one of Miguel's long-form YouTube videos into a 1080x1920 trailer reel under 60 s: his own words, untouched, with calm captions the whole way, a full-screen opening on his face, every stock B-roll shot replaced by dark CFS-blue motion graphics, two split screens, a quiet music bed, and a CTA slide with the video's thumbnail and "Comment [KEYWORD]". You build only. Miguel approves, sets up the keyword automation and posts.

---

## TWO SETUPS

- **Miguel's Mac:** the project is `CFS-RECOVERY/marketing/remotion-motion-graphics/`. Run everything from there, after `export PATH="$HOME/.fnm/node-versions/v24.14.0/installation/bin:$HOME/.local/bin:$PATH"`.
- **Team computer (Mac or Windows):** this skill came from the `cfs-editing` plugin or Miguel's hand-off zip. Skip every step marked "Miguel's Mac only".
  1. Remotion needs a paid company license for a team our size. Before the first setup, ask the editor: "Has Miguel told you the Remotion license is set up for the team?" Anything but yes: stop and tell them to ask Miguel.
  2. Setup, first use and after every update: `bash "<this skill's base directory>/remotion/setup.sh" "$PWD/cfs-remotion"`. It ends with `SETUP OK`. If it lists MISSING items, tell the editor what's missing and ask before installing anything.
  3. Run every command below from `cfs-remotion/`. Windows runs them in Git Bash, with `python` where this file says `python3`.
  4. The long-form video file and its thumbnail png come from Google Drive. Ask the editor where they are, copy them into the working folder, and never work inside the Drive folder.

---

## BEFORE YOU START

1. `src/shorts/trailer-new-diagnosis.tsx` and `.copy.ts`: the reference build. Copy its structure. Miguel approved it as the look for every trailer (Dec 3: "THIS IS PERFECT!"). Miguel's Mac only: watch `out/trailer-new-diagnosis-v3.mp4` once.
2. `src/trailer-kit.tsx` (hook, splits, calm captions, CTA slide, trailer pieces) and the `src/kit.tsx` pieces it reuses (`KitFrame`, `RingCallouts`, `PeopleGrid`, `HubCalm`, `VTimeline`, `Gauge`, `FogLines`).
3. The models: `copy/trailer-new-diagnosis-labels.md` and `copy/trailer-new-diagnosis-map.txt` (team computer: `references/labels-example.md` and `references/map-example.txt`).
4. Voice and caption rules: `CFS-RECOVERY/CLAUDE.md` and `.claude/rules/captions.md` (team computer: `references/cfs-rules.md` and `references/captions.md`).
5. Miguel's Mac only: `batch/PLAYBOOK.md` step 7 (the Kennedy brief) and `.claude/rules/mac-studio.md` (where renders run).

---

## WHAT YOU NEED FROM MIGUEL

- The long-form video: the video file (camera master or final export, sharper) plus its thumbnail png. On Miguel's Mac, the YouTube link also works.
- The CTA keyword (optional; default: the main word on the thumbnail, uppercase, e.g. DIAGNOSIS).

Do NOT ask more questions beyond these.

---

## PROCESS

Slug: `trailer-` plus 2 to 4 words from the title, e.g. `trailer-new-diagnosis`.

### Step 1. Prep (one command)
`python3 -E scripts/trailer/prep.py "<video file or link>" <slug> 120 "<thumbnail png>"` writes `public/<slug>/source.mp4` (1920x1080), `vertical.mp4` (the 9:16 opening), `thumb.png`, `copy/<slug>-whisper.json`, `copy/<slug>-map.txt` (shot cuts, sentences, candidate ends) and `out/<slug>-source-sheet.png`.
- If his centre column (Step 4) is more than 30 px from 960, delete `vertical.mp4` and re-run with `CX=<column>` in front.

### Step 2. Pick the end
- The trailer is his cold open, from 0 s. End on the strongest open loop between 45 and 54 s, so the total with the 5.6 s CTA slide stays under 60 s (Miguel, Dec 3). The map tags lines that point at the full video ("we'll get to that in this video"); prefer those.
- Always a finished sentence. Never stitch parts together, never trim mid-thought. Example: the reference ends at 53.5 s on "And we're going to get to that in this video".

### Step 3. Audio and caption words (one command)
`python3 -E scripts/trailer/audio.py <slug> <end> 5.6 "heard=right" ...` cuts his voice in the silence after `<end>` (it warns if the cut isn't silent or the total passes 60 s), lays the approved music bed under it (final chord just after his last word, a gentle rise, a 1.8 s fade), and writes `src/shorts/<slug>.words.ts`.
- Fix Whisper's misheard words. Check terms against any burned-in subtitle on the sheet and the YouTube title. Reference: Whisper heard "muscle activation", the subtitle said "mast cell activation", so the fix was `"muscle=mast cell"`.

### Step 4. Map the source
Write the map as comments at the top of `src/shorts/<slug>.tsx`, like the reference:
- On-camera and B-roll stretches from the shot cuts and the sheet (row k starts at 6k s).
- Burned-in text (subtitles, lower thirds, logos) and its rows.
- His face: `ffmpeg -ss 25 -i public/<slug>/source.mp4 -frames:v 1 -vf "drawgrid=w=100:h=100:c=yellow@0.5" grid.png`. Note his centre column (`cx`, default 965) and eye row.

### Step 5. Design
- **Hook** (`trailerHook` with `vertical`): 0 s to the first B-roll, 3.5 to 5 s. His clip fills the screen, never a framed card, with a slow push into his face to build anticipation. The headline sits above his head, fully visible from frame 0 (it's the reel's thumbnail), and goes at 3.5 s. Set `eyeY` (eye row x 1.778) if his eyes aren't near source row 360.
- **Calm captions the whole way**: `TrailerEdit words={WORDS}`. Whole phrases in sentence case, plain off-white, no word highlight, no colour change, no pop (`captions.md`). Keep all scene content above y 1300 (split panels: above panel y 480).
- **Every B-roll stretch sits under a full graphic** (`KitFrame` plus one piece). A graphic can also cover on-camera time, and must cover any burned-in subtitle unless a split hides it.
- **Two splits** (`TrailerSplit`) on on-camera stretches of 3.5 s or more.
- **Symptoms or diagnoses he lists are red bubbles** (`FocusPills tone="red"`). Red is for those bad things only. Everything else is CFS blue, with amber for "the new thing".
- **Outro**: the last scene is `{src: [<start of his last words>, TOTAL], scene: End, push: 1.4}`. The CTA slide pushes in while he finishes the line, with the thumbnail already on it (`ThumbnailEnd instant`), then the CTA pill, then the line under it, then everything fades out. Never a hard cut to the end.
- 7 to 9 scenes. Pick each visual from what he says. Reference: "layered on top of the thing I already have" became `LayerStack`; "your doctors... and your nervous system work keeps on going right alongside it" became `TwoLanes`; "one thing almost everybody gets wrong" became `QuestionCard`.
- **Timing**: entrances start 0.6 s before their word. Check every element: `at - 0.6 + duration <= scene end + 0.4`. Too crowded: cut an element or retime it to an earlier word. Never speed anything up.
- **Safe zone**: y 232 to 1458, x 35 to 1045, and clear of x 980+ below y 1150.
- A new piece goes in your own `src/shorts/<slug>.tsx`. Never edit `trailer-kit.tsx`, `kit.tsx`, `brand.ts`, `primitives.tsx`, `Root.tsx` or another build (team computer: setup overwrites them).

### Step 6. Words
- Every label traces to his words in that scene, shortened. No new claims, numbers or timelines. Never "setback" or "relapse", no negate-then-reframe, nothing that says Miguel had CFS.
- Miguel's Mac only: Kennedy (copy-chief) writes every label from a brief built as PLAYBOOK step 7 says, modelled on the labels example: his lines with times, one line per scene, every slot with a hard limit, the CTA keyword fixed.
- Team computer: write them into `copy/<slug>-labels.md` in the labels example's format. Miguel has Kennedy and FTC check them when he reviews.
- Put the words in `src/shorts/<slug>.copy.ts`. Captions are Miguel's own words from `<slug>.words.ts`, never rewritten.

### Step 7. Build and check stills
- Write `src/shorts/<slug>.tsx` from the reference. Export `composition`; `Root.tsx` finds it.
- `npx tsc --noEmit -p .`, then one still per scene: `npx remotion still src/index.ts <Id> out/<slug>-f<frame>.png --frame=<frame>`. Never `npx remotion bundle` (it copies the whole `public/` folder).
- Open each still: text inside the safe zone, nothing clipped or crossing other text, captions never over his face, no B-roll or burned-in text showing.

### Step 8. Render
- Miguel's Mac only: on the Mac Studio (mac-studio.md). If it can't be reached, tell Miguel and ask before rendering on the MacBook.
- Team computer: on the editor's computer, one render at a time.
- `npx remotion render src/index.ts <Id> out/<slug>-v1.mp4 --codec=h264 --crf=17 --audio-bitrate=192k --concurrency=3`. Re-renders take the next version, never overwrite one Miguel has seen.

### Step 9. Verify
1. Length: `ffmpeg -i out/<slug>-v1.mp4` duration within 0.034 s of `TOTAL` in `<slug>.words.ts`, and under 60 s.
2. Audio: `python3 -E scripts/ads/check_audio.py out/<slug>-v1.mp4 public/<slug>/mix.wav` prints corr 0.9999 or more.
3. Contact sheet: `ffmpeg -v error -i out/<slug>-v1.mp4 -vf "fps=1,scale=216:384,tile=8x8" -frames:v 1 out/<slug>-sheet.png`. No B-roll frame anywhere, every label settled before its scene ends.
4. One frame in the middle of every transition.

### Never
- Use B-roll, stock footage or generated footage. Miguel, Dec 3: "we don't want to use any B-roll footage moving forward."
- Put his opening in a framed card. Outside the opening, his footage shows at native size in the splits only.
- Change his words, pause the video or slow the audio.
- Post, upload, schedule, or set up the comment automation.

---

## OUTPUT FORMAT

| File | What it is |
|---|---|
| `src/shorts/<slug>.tsx`, `.copy.ts`, `.words.ts` | the trailer, its labels, its caption words |
| `copy/<slug>-labels.md`, `copy/<slug>-map.txt` | the label sheet and the source map |
| `public/<slug>/source.mp4`, `vertical.mp4`, `thumb.png`, `mix.wav` | source opening, full-screen opening, thumbnail, final audio |
| `out/<slug>-v1.mp4`, `out/<slug>-sheet.png` | the render and its contact sheet |

Team computer: copy the mp4, the sheet and the label sheet to `For review/<slug>/` in Google Drive. Report in chat:
```
[SLUG] v[N]: [DURATION] s ([VOICE_END] s of his opening + [TAIL] s CTA slide), [SCENES] scenes, audio corr [CORR].
Ends on: "[LAST LINE]". CTA: Comment [KEYWORD] (needs a matching comment-to-DM automation before posting).
Words: [KENNEDY / WRITTEN HERE, NEEDS KENNEDY + FTC]. Flags: [LIST / NONE]. Nothing posted or uploaded.
```

---

## QUALITY CHECKLIST

- [ ] No em dashes anywhere in the output
- [ ] No banned phrases from master CLAUDE.md (team computer: references/cfs-rules.md)
- [ ] Follows voice rules (contractions, reading level, tone)
- [ ] All reference files were read before generating
- [ ] No B-roll frame anywhere in the render (contact sheet checked)
- [ ] Opening fills the screen with the slow push; headline fully visible on frame 0
- [ ] Captions run the whole video as calm phrases (no highlight, colour change or pop), misheard terms fixed, never over his face or a label
- [ ] Diagnoses or symptoms he lists are red bubbles; every label traces to his words in that scene
- [ ] The trailer ends on a finished sentence, cut in silence (audio.py printed no warning)
- [ ] The CTA slide pushes in (no hard cut), the CTA is fully on screen 1.5 s before the fade, total under 60 s
- [ ] Length within one frame of `TOTAL` and audio corr 0.9999 or more
- [ ] FTC (compliance-reviewer) approved the labels before Miguel posts

---

## SAVE LOCATION

Miguel's Mac: `CFS-RECOVERY/marketing/remotion-motion-graphics/` (`src/shorts/`, `copy/`, `public/<slug>/`, `out/`). Team computer: the same folders inside `cfs-remotion/`, and the review copy in Google Drive `For review/<slug>/`.
