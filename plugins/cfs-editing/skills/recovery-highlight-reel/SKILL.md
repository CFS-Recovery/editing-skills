---
name: recovery-highlight-reel
description: End-to-end builder for sub-90-second CFS Recovery testimonial highlight reels. Claude cuts the clips itself with ffmpeg + local Whisper (no Descript Underlord prompts), following the hero's-journey structure (intro → symptom barrage → grey flashbacks from real Fathom call footage → warming → bright today → recommend → advice → hope), removes filler words and pauses over half a second, verifies every cut by re-transcribing the rendered file, and optionally pushes the finished clips into the Descript master project. Works on Miguel's Mac and on the content team's Macs and Windows PCs. Use when Miguel or an editor says "make the highlight reel", "cut a reel for [name]", "build [name]'s highlight", "highlight reel from this transcript/these calls", or pastes a recovery interview transcript and asks for a short-form cut.
---

# Recovery Highlight Reel — End-to-End Local Cutting Pipeline

## What this skill does

Takes a Thriver's recovery interview + their Fathom call recordings and produces a folder of
individually trimmed, filler-free, verified clips (plus a stitched preview) for a 60–90s
vertical testimonial reel. Claude does the actual video cutting locally with ffmpeg and
word-level Whisper timestamps. Descript Underlord prompts are DEPRECATED — they don't follow
instructions reliably. Miguel does captions, vertical reframing, color grade, and date
overlays himself in Final Cut Pro or Descript.

## Two setups

- **Miguel's Mac:** Claude Code is open in `CFS-RECOVERY/`, and every path below starts there.
- **Team computer (Mac or Windows):** this skill came from the `cfs-editing` plugin. Skip every step marked "Miguel's Mac only". The footage comes from the shared Google Drive. Copy it to the computer before cutting. Never cut inside the Drive folder.

## Required reads before cutting anything

1. Voice rules, banned words/phrases: `CFS-RECOVERY/CLAUDE.md` on Miguel's Mac, `references/cfs-rules.md` in this skill's folder on a team computer
2. (Miguel's Mac only) `CFS-RECOVERY/_master-cabinet/avatar-usp/avatar-segments/CFS RECOVERY AVATAR - UPDATED OCT 2026.md`
3. (Miguel's Mac only) Matching gender sub-avatar (MEN.md / WOMEN.md) in the same folder

## Tooling + first-run setup on a new machine

Check these exist. On a team computer, tell the editor what's missing and ask before installing.

**Windows PC or Intel Mac** (mlx_whisper runs only on Apple Silicon):
- **ffmpeg + ffprobe**: Windows `winget install -e --id Gyan.FFmpeg`, then restart Claude Code so it's on PATH. Intel Mac: `brew install ffmpeg`.
- **Python** (Windows): `winget install -e --id Python.Python.3.12`, then restart Claude Code.
- **Whisper**: `python -m pip install faster-whisper`. Use `WhisperModel("base.en", compute_type="int8")` for rough/full passes and `"small.en"` for short windowed passes, always with `word_timestamps=True` and the same `initial_prompt` the cutting method below uses. Save the same word list `[(start, end, word)]` as JSON so every later step works unchanged.
- Windows: Claude Code runs commands in Git Bash. Use `python` where this file says `python3`.

**Apple Silicon Mac** (Miguel's Mac and any M-chip Mac):

- **ffmpeg** (arm64): `~/.local/bin/ffmpeg`. If absent:
  `mkdir -p ~/.local/bin && cd /tmp && curl -fsSL -o ff.zip https://www.osxexperts.net/ffmpeg71arm.zip && unzip -o ff.zip && mv -f ffmpeg ~/.local/bin/ && chmod +x ~/.local/bin/ffmpeg && xattr -c ~/.local/bin/ffmpeg` then confirm `~/.local/bin/ffmpeg -version`.
- **Whisper**: `mlx_whisper` at `~/Library/Python/3.9/bin`. If absent: `pip3 install --user mlx-whisper`.
  Model: `mlx-community/whisper-base.en-mlx` for rough/full passes; `mlx-community/whisper-small.en-mlx`
  for short windowed passes (more accurate on quiet audio). Add the bin dir to PATH for the session:
  `export PATH="$HOME/Library/Python/3.9/bin:$PATH"`.
- Transcribe with `--word-timestamps True --output-format json`. ALWAYS self-transcribe the
  exact MP4s being cut. NEVER trust Descript SRT exports — an edited-composition SRT against a
  raw MP4 once shifted every cut by ~5 minutes.
- The single source of truth is `CFS-RECOVERY/.claude/skills/recovery-highlight-reel/` on
  Miguel's Mac. The team gets a copy through the `cfs-editing` plugin
  (`CFS-RECOVERY/tools/editing-skills-sync/sync.sh` publishes it). Edit only the source. On a
  team computer, never edit the plugin copy: tell Miguel what should change.

## Folder convention (per Thriver)

Miguel's Mac: `CFS-RECOVERY/marketing/recovery-highlight-reels/<first-last>/`.
Team computer: `highlight-reels/<first-last>/` inside the folder Claude Code is open in (outside Google Drive).

```
<job folder>/<first-last>/
  source/        ← interview MP4 + Fathom call MP4s + SRTs (Miguel drops these in)
  fcpx-ready/    ← final trimmed clips numbered in play order, + cut sheet, + FCPXML, + preview
  fcpx-ready/AD-COPY.md   ← (Miguel's Mac only) Meta ad copy for this reel: primary text (MUST end with the
                            results-vary / not-medical-advice disclaimer), a short variant,
                            and meme-bar title options. Single source of truth for the reel's
                            ad copy — do NOT create packets elsewhere.
```

After delivery, keep ONLY `source/` and `fcpx-ready/`. Delete intermediate `clips*/`, `clips_v*/`,
and root preview files — they bloat the folder and confuse the canonical set.

## Sourcing the footage

- **Interview ("Recovery Voices" StreamYard file) = the bright TODAY footage**: intro, hook,
  wins, recommendation, advice, hope-close.
  - **Prefer the StreamYard webcam ISO** (`...-<Name>-webcam-...-StreamYard.mp4`) over the
    composed recording when Miguel drops it in source/ — full-frame solo shot of the Thriver,
    no layout switching. Its clock matches the composed file (within ~0.3s), so the composed
    file's SRT works for rough anchors. Three traps (all bit on Anne's reel):
    1. Full-file Whisper COLLAPSES on it (long silent stretches where only Miguel talks —
       base.en returned 378 words for 65 min). Never full-pass it; anchor via the composed
       SRT, then windowed small.en passes per span.
    2. The ISO mic is QUIET — word tails sit between -35dB and -28dB, so silencedetect at
       -28dB reads quiet speech as silence and clips words ("recovery"→"week"). Use
       **-35dB** for ISO clips and prefer word-boundary cuts over silence-interior cuts.
    3. Solo-mic spans can differ from the composed transcript (crosstalk vanishes) —
       re-verify every span against the ISO's own audio, never assume.
- **Fathom calls = the authentic flashback footage.** Team computer: the call recordings come
  from the shared Google Drive. If the calls you need aren't there, name the call types and
  dates you need and ask Miguel. The rest of this bullet is Miguel's Mac only (it needs Fathom
  access). Scout via the Fathom MCP (read-only:
  `find_person`, `search_meetings`, `list_meetings` filtered by coach email + date window,
  `get_recording_by_url` for pasted share links). The MCP can read transcripts but not video.
  The Fathom REST API can: look up the recording's `share_url` (FATHOM_API_KEY, narrow
  created_at window) and ffmpeg reads `<share_url>/video.m3u8` directly (Oct 13 2026). Pull
  the window once to a local file before analysing or cutting, expect transcript timestamps to
  sit up to ~70 s off the video, and fall back to fetching .ts segments when a playlist has
  discontinuities. Working tools: `marketing/thriver-retreat-2026-campaign/opening-wins-reel/tools/`.
  Otherwise give Miguel the exact share URLs to download (usually 3: application call,
  one early/mid check-in, the latest check-in).
  - Application/screening call → deepest trench (them AT their worst — gold).
  - Early/mid check-in → "getting better" (Flashback 2).
  - If no Fathom exists for the era (pre-Fathom clients), source flashbacks from the
    interview retelling instead — works, just less raw.
  - Scout the transcript BEFORE telling Miguel which calls to download — pick the calls that
    actually contain clean trench / getting-better lines, and quote them so he grabs the right ones.
- **Win cards**: team computer: use win screenshots only when they're in the Drive folder.
  Miguel's Mac: check `marketing/social-proof/wins-repository/` for the Thriver's Skool win
  PNG (manifest: `_capture-manifest.json`; files are `<first>-<lastinitial>.png`). Render as a
  ~4s clip: ffmpeg `-loop 1` over the PNG, scale to height 1000 on a #0A0E14 1920x1080 pad,
  `anullsrc` silent stereo audio. Note: the category folders contain colons — `cd` into them
  or quote carefully; `find` can misbehave. Most Thrivers have no win card — that's fine, skip it.

## The locked structure (hero's journey, ≤90s total)

| Order | Beat | Source | Grade cue (in filename) |
|---|---|---|---|
| 00/01 | INTRO — first name + where from + age, **SPOKEN by the Thriver on camera** whenever it exists anywhere in the recordings. Interview first; if the age isn't said there, mine the application/check-in calls for an "I am [age]" line and cut it as 00a (Anne's came from her May 2025 app call). On-screen text is the FALLBACK only, never the default. **NO SURNAMES, ever** | interview, else app/check-in call | `TODAY_BRIGHT` (or dated call footage) |
| 02 | Setup / "how bad it got" tease. NEVER a "look at me now" hook: do not reveal what they can do today in the first seconds (Miguel, Sep 16 2026). Save every today-win for the snap-back | interview | `TODAY` |
| 03+ | SYMPTOM BARRAGE — rapid 2–4s stabs, symptom after symptom | interview or app call | `SYMPTOMS_GREY` |
| — | FLASHBACK 1 — deep trench, in-the-moment suffering | app call (or earliest check-in) | `FLASHBACK1_GREY` |
| — | FLASHBACK 2 — starting to heal, first small wins | mid check-in | `FLASHBACK2_WARMING` |
| — | Turning point → snap back to bright | interview | `TODAY_BRIGHT` |
| — | Wins + WIN CARDS: the Thriver's own posted win screenshots (Skool wins repository by firstName+lastInitial, Discord, or win-post screenshots burned into the YouTube edit, pulled as clean stills). Required whenever any exist | interview / late check-in / screenshots | `TODAY_BRIGHT` |
| — | Recommend (e.g. "it changed my life"; NEVER a clip that says "program", FTC ruling Sep 2026) | interview | `TODAY_BRIGHT` |
| — | Advice nugget | interview / late call | `TODAY_BRIGHT` |
| last | Hope close (honest, about THEIR journey, e.g. "it's just an exciting time"; NEVER a promise to the viewer like "if I can do it, anybody can", FTC cut these Sep 2026) | interview | `TODAY_BRIGHT` |

- Filenames carry stage + grade + date: `03b_FLASHBACK1_GREY_overload_oct2025.mov`,
  `09_seven-eight-years__DATE_aug-2025.mov`. The `__DATE_` suffix flags clips needing a
  month/year overlay (top of frame, bold white sans on translucent dark pill — no emojis,
  no em-dashes, no left-border bars). `__TXT_` flags a text overlay (e.g. unspoken location).
- Emotional logic: grade greys darkest at the trench, warm through Flashback 2, full color
  for today. Music drops heavy in the flashback, lifts at the snap-back. The viewer should
  feel moved — the trench needs enough stacked weight (30s+ across barrage + flashbacks)
  for the comeback to pay off.
- **ONE flashback block, ONE snap-back (Miguel's rule).** Never interleave interview and
  call footage. The reel dives into the past exactly once: all call-sourced clips play as a
  single continuous block in CHRONOLOGICAL order (app call → early check-in → late
  check-in), worst → fighting → climbing. Then it snaps back to the interview and STAYS
  there (turning point, wins, recommend, close). Any interview-sourced trench line goes
  BEFORE the dive as setup, not inside the block.

## Cutting method

**PRIME RULE — NEVER CUT OFF A WORD (Miguel's hard rule, outranks everything below).** When
in doubt leave extra breath; Miguel can trim excess in FCP but can NEVER extend a clip past
where it was cut. Whisper word-END timestamps run early on this audio, so pad tails generously
and clamp to the next REMOVED word's start.

1. Whisper each source → word list `[(start, end, word)]`.
2. Find spans by contiguous normalized-token match (`re.sub(r'[^a-z0-9]','',w.lower())`).
   Pitfall: numbers/abbreviations tokenize oddly ("7 a.m."→"7 a m"); Whisper also mishears
   ("dock all day"→"doctor day", "thrive"→"tried"). Match what it HEARD, cut what was SAID;
   the spoken audio is correct, captions are Miguel's job.
3. **No filler words, no pauses > 0.5s** (Miguel's hard rule). Remove um/uh, stray
   "yeah"/"like"/"you know"/"I mean", stutters ("doing doing"), restarts. Compress inter-word
   gaps. Build multi-segment cuts (multiple `-ss/-t` extracts of the source + concat filter,
   or trim/atrim+concat in one filter_complex; x264 crf18 + aac 192k + 48k audio).
   **Whisper hides fillers.** Plain Whisper drops um/uh and stutters ("was, was, it was"), so
   Miguel still heard them in "verified" cuts (Nov 27 2026). Before cutting, transcribe each
   window again with `initial_prompt="Umm, uh, so I, I was like, uh, you know, um, I mean..."`
   and cut on those timings. Verify with the same prompt. For paid ads Miguel wants pauses
   under about 0.1 s. Protect "s"/"f" endings with a high-pass energy check, and use 5 to 7
   people per compilation, each on the ad's angle every second
   (Miguel's Mac only: `_one-on-one-compilation/tools/nov27-reels/build_v3.py`).
4. Keep the Thriver's voice only — strip Miguel/coach audio entirely. Brand carve-out: the
   recommend beat may keep "CFS Recovery"/product names in the THRIVER'S OWN words.
5. Prefer ONE render from a raw window (extract window → surgery → done) over stacking
   re-encodes; each generation degrades audio and shifts Whisper's hearing.

## THE VERIFY LOOP (non-negotiable)

Whisper timings on compressed mono audio are imprecise (±0.3s). After EVERY render,
re-transcribe the OUTPUT file and check: (a) text complete — no clipped word tails
("breakdown"→"break" means tail pad too tight), (b) max inter-word gap ≤ 0.5s, (c) no bleed
from adjacent words. Then run `silencedetect` on the rendered clip for ground-truth gaps —
Whisper-timing compression can leave a pause that only energy detection catches. Iterate the
pad/threshold constants, not hope.

- Word tail clipped → widen TAIL pad (0.12–0.2s), clamped to the next REMOVED word's start.
- Pause survives → `silencedetect=noise=-32dB:d=0.35` (use **-35dB** for the quiet webcam ISO)
  for true gaps; cut the silence interior leaving ~0.10–0.14s each side.
- Protect the final ~0.6s of a clip from the silence-compressor — soft endings (s, f) decay
  below threshold and get eaten, which is how word tails get clipped.

### Energy-first cut points (learned on the one-on-one compilation, Oct 5 2026)

- Whisper word ENDS ran 0.15 to 0.4s early on YouTube-downloaded and StreamYard files ("away",
  "through", "normal?", "lifeline" were all chopped at the Whisper end). Set every tail from a
  10 ms energy profile: cut ~0.08s into the first quiet run after the word, never at the Whisper
  end. Same for splices: find the dip between words in the energy, not in the word list.
- Whisper also invents a leading "And" on short clips. If the energy before the first word is
  deep silence, the "And" is not in the audio; stop chasing it.
- Removing a spoken coach name: the name often has two energy bursts ("Kris" then "ta"). The
  second syllable survived one cut and Whisper read "you Krista" as "YUKTA". Check each burst.
- Head-snapping a start can swallow the previous word ("We-", "and"). Default to the word-edge
  start and only snap when the energy before it is clean silence.
- Source frames vary: 1280x720 and 1920x1080 files, 23.98/24/30 fps, a taller "Recovery
  Jumpstart" banner (about 240 px at 1080) vs the newer banner (about 195 px), and solo layouts
  with a blurred fill band at the frame edge. Crop per clip inside the real camera area, below the
  banner, then run a 3-frame contact sheet per clip (start, middle, end) to catch layout switches.
- (Miguel's Mac only) Reusable tools from that build live in
  `marketing/recovery-highlight-reels/_one-on-one-compilation/tools/` (cut.py one-pass multi-segment
  cut with crop and energy-snapped tails, verify.py, prof.py energy profile, findline.py,
  framecheck.py, assemble.py with per-clip loudness and FCPXML).

## Compliance guardrails (every clip, every Thriver)

- NO "COVID"/"long COVID"/"coronavirus"/"vaccine" in any clip (Meta auto-ban) — start spans
  after such sentences; say "post-viral" in overlays/copy if needed.
- NEVER touch suicidal-ideation content, even partially. Skip medication / ketamine /
  psilocybin passages entirely (app calls are full of them — route around).
- Banned words (die, dead, kill, fatal, never recover...), no coach/competitor names
  (Raylan Agle, Dan Buglio, and all CFS Recovery coaches: Junior, Ariel, Krista, Jon, Olga,
  Nicole, Adrianne, Dana, Preston), no last names anywhere, bleep/avoid profanity. A Thriver's
  own "mental breakdown"-type phrasing is allowed.
- Run an automated scan (regex over the rendered transcript) for the above on every clip.

## Preview + handoff (FCP delivery)

1. Stitch all clips (scale/pad to 1920x1080, fps 30, aresample stereo, concat) into a
   `_PREVIEW_reference_cut.mp4` and assert < 90s — trim the longest advice/recommend beats
   first if over.
2. Renumber clips 00..N in final play order (no gaps from dropped clips).
3. Write `CUT-SHEET.md`: a table of every clip with its spoken line, duration, and grade/overlay
   cue, plus the suggested drops to get under 90s and the end-card note.
4. Write `<First-Last>-HIGHLIGHT.fcpxml` (v1.9, 30fps, frame-floored durations so links never
   exceed media, media-rep paths URL-encoded to the fcpx-ready dir, 1080p + 720p formats).
   Validate with `xmllint --noout` (Windows: `python -c "import sys,xml.dom.minidom as m; m.parse(sys.argv[1])" <file>.fcpxml`).
   Double-clicking it drops the whole sequence into FCP in order. DaVinci Resolve imports it too.
5. Deliver everything inside `fcpx-ready/`. Reel is FCP-first; the Descript push below is
   ONLY on explicit request. Team computer: copy `fcpx-ready/` to the job's "For review"
   folder in Google Drive, then tell Miguel it's there. Never post or upload anywhere else.

## AD-COPY.md (Miguel's Mac only; required there, ships inside fcpx-ready/ with every reel)

1. **Primary text** — the Meta ad body. Tells the THRIVER'S story in third person (never
   "you have X" — Meta's personal-health rule), no cure or guaranteed-outcome language,
   results framed as this one person's experience, "recovery system" never "program", no
   COVID words, no em-dashes, no emojis, no negate-then-reframe, 5th–7th grade reading level,
   soft watch/apply CTA, ~4 short paragraphs.
   **ALWAYS end the primary text with the standard disclaimer as its own final line — never
   optional, never reworded:** "Results vary. [First name]'s experience is their own and not a
   guarantee of any outcome. This is not medical advice." (First name only. When no individual
   is featured: "Results vary from person to person. This is educational coaching, not medical
   advice.") Identical wording lives in the meta-ad-carousel-creator skill — keep them in sync.
2. **Three meme-bar title options, ALL CAPS** — the on-video top-banner headline. Front-load
   the struggle, land the payoff in one read. Specific numbers beat adjectives (years sick,
   age, hours worked, km run). First name or no name — never a surname. Same compliance as the
   primary text. Never write an outcome claim that isn't literally true (no "threw away the
   cane and never looked back" if she went back to the cane that day).

## Descript push (Miguel's Mac only, ONLY when Miguel says go)

Project: **Recovery Transformations MASTER FILE - v2** (`a1acd623-9e77-48a4-bd2e-56ee9e8e83c0`).
Per Thriver: media folder key `"First Last Highlight Clips/<file>.mov"`, composition
`"First Last - HIGHLIGHT"`. NEVER touch `- RAW` or `- Interview` compositions.

- `import_media` takes ONE clip per request on this project (batches hit "Query count
  exceeded") and ONE job at a time. Loop: import → PUT bytes to the returned upload_url
  (`Content-Type: application/octet-stream`) → `wait_for_job` → next. ~40s per clip. Other
  instances share the lock, so retry on "a job is already running"; `list_jobs` to find the
  live one and `wait_for_job` it.
- "Media already exists" → import under a new key (`08v2_...`).
- Then `prompt_project_agent` (target the composition id, or have it create one): list every
  clip path in EXACT order, "back-to-back, hard cuts, no gaps, do not reorder."

## Quality checklist (run before delivering)

- [ ] Read the voice rules (CLAUDE.md or references/cfs-rules.md) + avatar docs on Miguel's Mac
- [ ] Spoken first-name + age intro present (mined from calls if interview lacks it); fallback overlay only
- [ ] Symptom barrage + a real flashback block with enough stacked trench weight (30s+)
- [ ] Every clip re-transcribed AND silencedetect-checked: words intact, no gap > 0.5s
- [ ] Compliance regex clean: no COVID, banned words, coach/competitor names, surnames
- [ ] fcpx-ready/ holds: numbered clips, CUT-SHEET.md, FCPXML (validated), preview, and AD-COPY.md on Miguel's Mac
- [ ] (Miguel's Mac only) AD-COPY.md primary text ends with the required disclaimer line
- [ ] Team computer: fcpx-ready/ copied to the Drive "For review" folder, nothing posted
- [ ] Folder pruned to source/ + fcpx-ready/ only
