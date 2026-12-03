---
name: testimonial-transformation-ads
description: Builds 40 to 60 second Remotion ads where a member tells their transformation in their own words, on Miguel's Mac or a team Mac or PC. Use when Miguel or an editor says "testimonial ad for [name]", "transformation ad" or "member story ad".
---

# Testimonial Transformation Ads

You build a paid ad where one member, or a block of 4 to 5 members, tells the transformation in their own voice: where they started, what helped, and what they can do now. Captions run on every word, and the ad ends on a question and the end card. You build only. Miguel approves, runs FTC and launches.

---

## TWO SETUPS

- **Miguel's Mac:** the project is `CFS-RECOVERY/marketing/remotion-motion-graphics/` (RMG). Run everything from there, after `export PATH="$HOME/.fnm/node-versions/v24.14.0/installation/bin:$HOME/.local/bin:$PATH"`.
- **Team computer (Mac or Windows):** this skill came from the `cfs-editing` plugin. Skip every step marked "Miguel's Mac only".
  1. Remotion needs a paid company license for a team our size. Before the first setup, ask the editor: "Has Miguel told you the Remotion license is set up for the team?" Anything but yes: stop and tell them to ask Miguel.
  2. Setup, first use and after every plugin update: `bash "<this skill's base directory>/remotion/setup.sh" "$PWD/cfs-remotion"`. It ends with `SETUP OK`. If it lists MISSING items, tell the editor what's missing and ask before installing anything.
  3. Run every command below from `cfs-remotion/`. Windows runs them in Git Bash, with `python` where this file says `python3`.
  4. Interviews come from Google Drive. Copy them to `public/<slug>/src/`. Never work inside the Drive folder.

---

## BEFORE YOU START

1. `src/ads/AD-STYLE.md` (team computer: `references/AD-STYLE.md` in this skill's folder): the style contract for sound, picture, captions and the ending. Its sections on Miguel's own voice, the VE ads and Miguel's feature clips don't apply to member ads.
2. `src/ads/adkit.tsx`: `FullScreenHook`, `Captions` (`CAP_Y` 905), `SmallPrint`, `TopShade`, `Question`, `EndCard`, `FadeOut`, `Backdrop`, `Window`, `Pill`. `src/ads/clients-block-kit.tsx`: `BlockEdit`, `NameCard`, `CutCaptions` for a block of members.
3. The reference build: `src/ads/clicked-1-v3.tsx`. One member, one stretch of her own voice, name card, results line, captions, question, end card. It isn't cleared to run; copy the build, not the words.
4. Voice rules: `CFS-RECOVERY/CLAUDE.md` on Miguel's Mac, `references/cfs-rules.md` on a team computer.
5. Miguel's Mac only: `marketing/reference/ad-principles.md` (fill in the ad brief first), `marketing/reference/proof-and-stats.md`, and `CFS-RECOVERY/.claude/rules/mac-studio.md`.

---

## WHAT YOU NEED FROM MIGUEL

- The member (or the 4 to 5 members) and where each full interview is: a file on Miguel's Mac, or a Google Drive folder.
- Team computer: the headline, closing question and payoff line from his brief. Never write these yourself.
- A slug, for example `member-anita-1` (optional; default: `member-<first name>-1`).

Do NOT ask more questions beyond these.

---

## PROCESS

### Step 1. Transcript
Transcribe each full interview with word times into `copy/<slug>-whisper-<name>.json`. Miguel's Mac: `mlx_whisper` with `mlx-community/whisper-large-v3-turbo`. Team computer: faster-whisper (use `"base.en"` for a long interview):
```bash
python - public/<slug>/src/<file>.mp4 copy/<slug>-whisper-<name>.json <<'EOF'
import json, sys; from faster_whisper import WhisperModel
segs, _ = WhisperModel("base.en", compute_type="int8").transcribe(sys.argv[1], word_timestamps=True)
json.dump({"segments": [{"start": s.start, "end": s.end, "text": s.text, "words": [{"word": w.word, "start": w.start, "end": w.end} for w in s.words]} for s in segs]}, open(sys.argv[2], "w"), indent=1)
EOF
```

### Step 2. Pick the story (40 to 60 s)
- Read the whole transcript. Pick lines in three parts, in the member's own words: where they started, what helped (nervous system retraining, what they learned), what they can do now. Features (calls, coaches, the group) only appear as the thing that helped. Miguel on an ad that toured features: "YOU FOCUS SO MUCH ON THE FEATURES AND NOT THE ACTUAL BENEFITS".
- A block of members: all of them back to back with hard cuts, then the same people in the same order saying what they can do now, at half the length (AD-STYLE "Client testimonials play back to back").
- Each line is one stretch of the file that starts and ends on a finished sentence, with at least 100 ms of pause after it. Don't join far-apart parts of one answer.
- The last line is a complete sentence with a falling voice. Never a trailing "and" or "so".
- Never use: COVID in any form, a condition named next to "you", crash or relapse words, prices, timelines, guarantees, "cured", "100%", "symptom-free", "life back", competitor or coach names, anyone else's voice.
- Write `copy/<slug>-cuts.md`: each line, its file, start and end seconds, and which part it is. Miguel's Mac only: FTC clears this cut list before any render.

### Step 3. Cut and check the clips
1. Snap each line into measured silence: `python3 -E scripts/ads/cutclip.py snap <source> <first word start> <last word end>`. Whisper word ends run early, so never cut on them.
2. Write `copy/<slug>-specs.json`: `[{"id": "<name>-1", "src": "public/<slug>/src/<file>.mp4", "crop": [x, y, size], "w0": 12.34, "w1": 15.67, "text": "exact words"}]`. The crop square puts the face in the middle with headroom and holds no other person's tile.
3. `python3 -E scripts/ads/cutclip.py auto copy/<slug>-specs.json public/<slug>/clips` cuts 1080x1080 clips and writes `expect.json`.
4. `python3 -E scripts/ads/clipcheck.py public/<slug>/clips/expect.json out/<slug>-clipcheck public/<slug>/clips` must print PASS for every clip. A FAIL gets a new snap, never a forced pass.
5. The voice track: list the clips in order in `out/<slug>-clips.txt` (`file '../public/<slug>/clips/<id>.mp4'`, one per line), then `ffmpeg -f concat -safe 0 -i out/<slug>-clips.txt -vn -ac 2 -ar 48000 public/<slug>/voice.wav`.

### Step 4. Captions
Every spoken word gets a caption except fillers and the a-word that cfs-rules.md bans. Chunks of 2 to 4 words, 22 characters at most, the member's exact words, nothing added or reworded. Take the times from a Whisper pass on `voice.wav`. Save `copy/<slug>-captions.json` and turn it into `src/ads/<slug>.captions.ts` in adkit's `CapChunk` shape (`{words: [{w, s, e}]}`). Miguel's Mac only: Kennedy (copy-chief) writes the chunks.

### Step 5. Build
Write `src/ads/<slug>.tsx` from adkit, modelled on `clicked-1-v3.tsx` (a block of members: `clients-block-kit.tsx`). Export `composition = {id, component, frames}`; `src/ads/Root.tsx` registers it at 1080x1080, 30 fps.
- **Opening:** `FullScreenHook` with the two-line headline, visible on frame 0 (it's the thumbnail). The member's head sits below the headline, never behind it.
- **Picture:** the member fills the frame, face centred, with a slow push-in. Hide burned-in captions by framing, never with a band or a blur. Never stretch a small tile into a big block, and never hold a still frame of a talking member.
- **Text and faces:** no text, name card or banner touches any part of a face (forehead to chin) on any frame. Keep graphic text above y 850 so the caption band is clear.
- **Cards:** name card "Academy member", never "client" or "Platinum client". `SmallPrint` "Individual results vary." from the first member frame to the end. No perk lines.
- **Ending:** `Question` over a `TopShade` on the last words, then `EndCard` with the payoff (about 6 s, slow push-in), then `FadeOut`. No sign-off line.
- **Sound:** the member's voice, never slowed, with no pauses added. Music runs the whole ad or not at all. Team computer: build it without music. Miguel's Mac only: the bed is mixed 28 LU under the voice (AD-STYLE "Sound").

### Step 6. Stills, render, checks
1. Stills first: frame 0, one frame per clip, the question and the end card. `npx remotion still src/ads/index.ts <Id> out/<slug>-f<frame>.png --frame=<frame>`. Open each one and check the face rule.
2. Render. Miguel's Mac only: on the Mac Studio (mac-studio.md), and ask Miguel before rendering on the MacBook. Team computer: on the editor's computer, one at a time. `npx remotion render src/ads/index.ts <Id> out/<slug>-v1.mp4 --codec=h264 --crf=17 --audio-bitrate=192k`. Re-renders take the next version, never write over a file Miguel has seen.
3. `python3 scripts/ads/check_audio.py out/<slug>-v1.mp4 public/<slug>/voice.wav` prints `corr` 0.9999 or more.
4. Re-transcribe the render: it starts and stops where the cut list says.
5. `python3 -E scripts/ads/contact_sheet.py out/<slug>-v1.mp4 out/<slug>-sheet.png 0 <duration> 1`. Open it: no face covered, no burned-in caption showing, the opening frame works as a thumbnail.
6. Over 30 MB: also render a phone copy with `--crf=22`.

### Never
- Before and after images (Meta bans them). The then and now lives in their words.
- Stitch two people into one line, or present one member as two.
- Use the same members the other ads use, when Miguel gives a choice. He wants "a big variety of people".
- Post, upload, schedule or message anyone.

---

## OUTPUT FORMAT

| File | What it is |
|---|---|
| `copy/<slug>-cuts.md`, `copy/<slug>-specs.json`, `copy/<slug>-captions.json` | cut list, clip specs, captions |
| `src/ads/<slug>.tsx`, `<slug>.captions.ts` | the ad |
| `public/<slug>/clips/`, `public/<slug>/voice.wav` | the checked clips and voice track (never in git) |
| `out/<slug>-v1.mp4`, `out/<slug>-sheet.png` | the render and its contact sheet |

Team computer: copy the mp4, the sheet and `<slug>-cuts.md` to `For review/<slug>/` in Google Drive. Report in chat:
```
[SLUG] ([MEMBER NAMES]): v[N], [DURATION] s, [CLIP_COUNT] clips, all clipcheck PASS.
Story: start [S] s / what helped [H] s / now [N] s. Music: [YES / NONE]. Audio corr [CORR].
Faces clear on every frame: [YES]. FTC: [CLEARED / NEEDS MIGUEL'S FTC PASS]. Nothing posted or uploaded.
```

---

## QUALITY CHECKLIST

- [ ] No em dashes anywhere in the output
- [ ] No banned phrases from master CLAUDE.md (team computer: references/cfs-rules.md)
- [ ] Follows voice rules (contractions, reading level, tone)
- [ ] All reference files were read before generating
- [ ] 40 to 60 s, and the story has all three parts in the member's own words
- [ ] Every clip passes clipcheck.py; no clipped word at either edge
- [ ] Every spoken word captioned, nothing added or reworded
- [ ] No text, card or banner touches a face on any frame
- [ ] "Academy member" card and "Individual results vary." from the first member frame to the end
- [ ] Last spoken line is a complete sentence; question, end card and fade follow
- [ ] Music runs the whole ad or not at all
- [ ] Nothing posted, uploaded or scheduled

---

## SAVE LOCATION

Miguel's Mac: `CFS-RECOVERY/marketing/remotion-motion-graphics/` (`src/ads/`, `copy/`, `public/<slug>/`, `out/`). Team computer: the same folders inside `cfs-remotion/`, and the review copy in Google Drive `For review/<slug>/`.
