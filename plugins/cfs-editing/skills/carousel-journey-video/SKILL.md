---
name: carousel-journey-video
description: Turns a transformation carousel into an animated journey video with music, SFX and DM ad cuts, on Miguel's Mac or a team Mac or PC. Use when Miguel or an editor says "carousel to video", "journey video for [name]" or "make the transformation video".
---

# Carousel Journey Video

You turn one client's transformation carousel into the approved Marco-style journey video: about 2 minutes, 1080x1920, each line revealed in time with music and sound effects. Then you make the organic and paid cuts. You build only. Miguel approves, uploads and posts.

---

## TWO SETUPS

- **Miguel's Mac:** every path below starts at the Cowork root.
- **Team computer (Mac or Windows):** this skill came from the `cfs-editing` plugin. Skip every step marked "Miguel's Mac only". Slides, photos and interview video come from Google Drive: copy them to the computer first, never work inside the Drive folder. Set these before every command (Windows runs them in Git Bash):
  ```bash
  SKILL="<this skill's base directory, shown when the skill loads>"; ENGINE="$SKILL/engine"
  export JV_ROOT="$PWD/journey-videos"   # the editor's working folder; sources/, work/, out/ and ftc/copy/ live here
  ```
  - First use, and after every plugin update: `bash "$ENGINE/setup.sh"`. It ends with `SETUP OK`. If it lists MISSING items, tell the editor what's missing and ask before installing anything.
  - Where this file says `engine/build.sh` or `engine/build_variant.sh`, run `bash "$ENGINE/build.sh"` (same arguments). `engine/photos.py` is `"$ENGINE/photos.py"`. Where it says `python3`, use `python` on Windows.
  - The engine in the plugin folder is shared by the whole team. Never edit it.

---

## BEFORE YOU START

Paths start at the Cowork root, `~/Desktop/CLAUDE COWORK/CFS RECOVERY - CLAUDE COWORK/`. Quote them, they have spaces. `D` = `CFS-RECOVERY/marketing/ads/paid-ads-nov2026/05-client-journey-videos`.

Team computer: the files in parentheses are in this skill's folder.

1. `journey-videos/AUTHORING.md` (`references/AUTHORING.md`): photo crops, the story.js format, scene types, hard rules. It's the source of truth for copy and layout.
2. `journey-videos/ftc/FIX-POLICY.md` (`references/FIX-POLICY.md`): the 9 FTC and Meta fixes. Apply them while you write, so there's one render, not two.
3. The reference build: `journey-videos/work/16_adam/story.js` (`references/example-story.js`) and, Miguel's Mac only, `journey-videos/out/16_adam/contact_sheet.jpg`.
4. Miguel's Mac only: `CFS-RECOVERY/.claude/rules/mac-studio.md`: where renders run.
5. Miguel's Mac only, talking end: `references/talking-end.md` in this skill's folder.
6. Team computer: `references/cfs-rules.md`, the voice and content rules.

---

## WHAT YOU NEED FROM MIGUEL

- Team computer: the client number NN from Miguel (never pick one yourself), the client's full name, and the Drive folder with the slide PNGs and the CAPTIONS doc. Then skip the next bullet.
- Miguel's Mac: the carousel slides as PNG files on this Mac, plus the client's full name. If the slides only live in Drive, give him these steps: 1. In Finder, open `journey-videos/_incoming/`. 2. Make a folder named with the client's first name. 3. Drag the slide PNGs into it. 4. Reply "slides in".
- Is this person on staff? (optional; staff get the organic cut only, never ads; default: client)
- Add a talking end? (optional; default yes when their interview is on this Mac or on our YouTube channel)

Do NOT ask more questions beyond these.

---

## PROCESS

### Step 1. Set up the client
- Team computer: use the NN Miguel gave you and skip `clients.tsv`. Make `journey-videos/sources/NN_first/slides/` in the working folder.
- Miguel's Mac only: NN = the next free number in `journey-videos/clients.tsv` (54 after Nov 30). Add the row `NN<TAB>first<TAB>first`. The folder is `NN_first` (lowercase), for example `54_dana`.
- Copy the slides to `journey-videos/sources/NN_first/slides/` as `slide01.png`, `slide02.png` and so on, in carousel order.
- Check that the name on slide 1 matches the client. Two clients can share a first name (06 and 22 Nicole), so put the full name in notes.md.

### Step 2. Write story.js
Follow AUTHORING.md steps 1 to 3: read every slide and the client's CAPTIONS doc (team computer: read it with the Google Drive connector if this Claude has one; otherwise ask the editor to download it as plain text into `sources/NN_first/`), crop photos with `engine/photos.py`, write `work/NN_first/story.js`. Use one scene per slide, in the carousel's own order, with exactly one `turn`.
- Copy words only from that client's slides and CAPTIONS doc. Slide says "I couldn't walk to the mailbox": write `'Couldn’t walk to the mailbox'`, never `'Too weak to leave the house'`.
- Opening photo: wide head and shoulders, at least 0.5 wide for every 1 tall (`build.sh check` fails anything narrower). Carousels 54 and up have a narrow slide-1 box (0.44), so take that photo from the person's interview video instead (AUTHORING.md step 2).
- Apply FIX-POLICY.md now. Slide says "WHAT CHANGED IN 3 MONTHS": write `'WHAT [[CHANGED]]'`.
- Slides often hold words the lint bans. Swap in the CAPTIONS wording or drop the line.

### Step 3. Timing check
Run `cd journey-videos && engine/build.sh NN_first check` (team computer: `bash "$ENGINE/build.sh" NN_first check`). The engine times everything from the word count, so you never set a timing by hand:

| What | Rule (engine/index.html) |
|---|---|
| Opening (Miguel, Dec 1) | The photo, kicker, name, city, first line and disclaimer are on screen at frame 0, and the music starts on frame 0. Nothing fades in. `hookAnim:true` only re-renders an old cut exactly |
| Reading time | 0.26 s per word, at least 1.6 s per item |
| Hold | 1.4 s after each scene's last reveal |
| Scene change | 0.55 s crossfade |
| Sound effects | a tick, stamp or bell on each reveal (the `EV` list in tl.json), mixed in by music.py |
| Music | bright hook, dark minor before the turn, a riser into it, major after. Seed = client number |

Pass = `LAYOUT/RULES OK` and a total of 110 to 132 s (105 s is fine for a short story). Too long: drop the least important items first. Only then set `pace: 0.9` at the top of story.js. Open every `work/NN_first/preview/scene_XX.png` and look at it.

### Step 4. Copy check
1. `node ftc/extract.js` writes `ftc/copy/NN_first.txt` (it rewrites every client's file; only yours should change). Team computer: `node "$SKILL/ftc/extract.js"`.
2. Miguel's Mac only: `python3 ../CFS-RECOVERY/tools/copy-lint/copy_lint.py --ads ftc/copy/NN_first.txt` must show 0 errors and 0 warnings.
3. Miguel's Mac only: send `ftc/copy/NN_first.txt` and FIX-POLICY.md to the compliance-reviewer agent (FTC) for one pass. Apply the fixes, then re-run step 3. A second FTC round only happens if a fix adds new sentences.
4. Team computer: check every line of `ftc/copy/NN_first.txt` against `references/cfs-rules.md` and FIX-POLICY.md, fix what breaks a rule, and list anything you're unsure of in notes.md. Miguel runs the lint and FTC when he reviews.

### Step 5. Render
- Two or more new clients: render one, get Miguel's OK on it, then render the rest.
- Miguel's Mac only: run renders on the Mac Studio (mac-studio.md). If it can't be reached, tell Miguel and ask before rendering on the MacBook. On the MacBook, run one render at a time and check `sysctl vm.swapusage` first.
- Team computer: render on the editor's own computer, one client at a time. Use `CHUNKS=2` on a laptop with 16 GB of memory or less (`CHUNKS` = how many Chrome windows render at once).
- Organic: `CHUNKS=4 engine/build.sh NN_first full` writes `out/NN_first/NN_first_journey_v2.mp4` with the COMMENT READY end card, plus the contact sheet, ffprobe.txt and music.wav. It takes 3 to 6 minutes.
- Paid (skip for staff): `engine/build_variant.sh NN_first 9x16` and `engine/build_variant.sh NN_first 4x5`. They write `NN_first_dm_9x16.mp4` and `NN_first_dm_4x5.mp4` with the TAP SEND MESSAGE end card and the same music. They need the full build first.
- Re-renders: never write over a delivered file. Delivery files are hard links, so the approved cut would change in place. For the main cut use `VER=3` (then 4, 5). Before re-running build_variant.sh, move the old `_dm_` files into `out/NN_first/_old/`.

### Step 6. QA
- Open `out/NN_first/contact_sheet.jpg` (cut from the rendered mp4). Every scene reads, it's the right person in every photo, and no unblurred bystander shows.
- `ffprobe.txt` shows h264 1080x1920 30/1, aac 44100 2ch, and the duration from step 3. Check the ad cuts with the same ffprobe command build.sh uses (the 4x5 cut is 1080x1350).
- Write `out/NN_first/notes.md` per AUTHORING.md step 7. Always include: "Audio not listened to (synth score generated by music.py, SFX synced to reveals)."

### Step 7. Miguel reviews
Team computer: copy every `.mp4`, `contact_sheet.jpg` and `notes.md` from `out/NN_first/` into `For review/NN_first/` in Google Drive, then tell the editor it's ready. Miguel's notes come back by message: apply each one in story.js, then go back through steps 3 to 6 with the next VER. Skip the rest of this step.

Miguel's Mac only: start the `journey-review` preview (the Cowork root's .claude/launch.json, http://127.0.0.1:8766). It plays every `journey_v*` and `_dm_*` file in `out/`. His notes land in `journey-videos/review/reviews.json`. Apply each one in story.js, then go back through steps 3 to 6 with the next VER. While he reviews, cut the talking-end clip (references/talking-end.md, steps 1 to 4).

### Step 8. Deliver (Miguel's Mac only, after his Approve)
```bash
cd "$HOME/Desktop/CLAUDE COWORK/CFS RECOVERY - CLAUDE COWORK"; D="CFS-RECOVERY/marketing/ads/paid-ads-nov2026/05-client-journey-videos"; O="journey-videos/out/NN_first"
ln -f "$O/NN_first_journey_vN.mp4" "$D/Organic/Comment READY/NN_first_comment_9x16.mp4"
ln -f "$O/NN_first_dm_9x16.mp4" "$O/NN_first_dm_4x5.mp4" "$D/Paid/Approved - Ready to Deploy/"
```
- Then render the talking end (references/talking-end.md, step 5). It reads its base video from these two folders. For a sample Miguel hasn't approved yet, pass `--base journey-videos/out/NN_first/<cut>.mp4` instead.
- Ad text: the copy-chief agent (Kennedy) writes the primary text, headline and description in the shape of the rows in `journey-videos/ads/ad_copy.json`. FTC runs one pass on it. Add the row, then run `python3 journey-videos/ads/build_launch_sheet.py`. A new staff member goes into that script's `STAFF` set.

### Never
- Post, schedule, upload or message anyone. That includes Buffer, Meta, Drive and Supabase.
- Invent or paraphrase a fact, quote, age, place, number or timeframe.
- Make ad cuts for staff: 02 Olga, 15 Ariel, 32 Chelsea, or anyone Miguel names as staff.
- Edit `journey-videos/engine/` (on a team computer, the engine in the plugin folder). Every client shares it. Work around a gap in story.js and note it in notes.md.
- Use `engine/build_dm.sh`. It's the old splice method, replaced by build_variant.sh.
- Rebuild 21 Marco (the original) or 50 Jenny (excluded).

---

## OUTPUT FORMAT

Files per client:

| File | What it is |
|---|---|
| `journey-videos/work/NN_first/story.js` | the copy, scene by scene |
| `journey-videos/out/NN_first/NN_first_journey_vN.mp4` | organic cut, COMMENT READY end card |
| `journey-videos/out/NN_first/NN_first_dm_9x16.mp4` and `_dm_4x5.mp4` | paid cuts, TAP SEND MESSAGE end card |
| `journey-videos/out/NN_first/contact_sheet.jpg`, `ffprobe.txt`, `notes.md` | QA proof |
| talking-end files (Miguel's Mac only) | see references/talking-end.md |

Report to Miguel in chat:
```
[NN_FIRST] [FULL_NAME]: built, [DURATION] s, [SCENE_COUNT] scenes.
Cuts: organic [YES/NO], DM 9x16 [YES/NO], DM 4x5 [YES/NO], talking end [YES/SKIP: REASON].
FTC: [APPROVED / FIXES APPLIED: LIST].
Review: http://127.0.0.1:8766 (journey-review) / team computer: Drive For review > NN_first.
Flags: [TIGHT_HERO / REUSED_PHOTO / DROPPED_COPY / NONE].
Nothing posted or uploaded.
```

---

## QUALITY CHECKLIST

- [ ] No em dashes anywhere in the output
- [ ] No banned phrases from master CLAUDE.md
- [ ] Follows voice rules (contractions, reading level, tone)
- [ ] All reference files were read before generating
- [ ] Every word on screen appears on that client's slides or CAPTIONS doc
- [ ] FIX-POLICY.md applied before the first render; Miguel's Mac: lint shows 0 errors and 0 warnings and FTC passed; team computer: every line checked against cfs-rules.md
- [ ] `engine/build.sh check` says LAYOUT/RULES OK and the total is 105 to 132 s
- [ ] Contact sheet opened and looked at; right person in every photo; no unblurred bystander
- [ ] ffprobe: h264 1080x1920 (4x5 cut 1080x1350) 30 fps, aac 44100 2ch
- [ ] No ad cuts for staff
- [ ] No delivered file written over; re-renders used the next VER
- [ ] notes.md has the sources, caveats and the "Audio not listened to" line
- [ ] Nothing posted, uploaded or sent

---

## SAVE LOCATION

Build files: `journey-videos/work/NN_first/` and `journey-videos/out/NN_first/` (Cowork root; on a team computer, the working folder). Team computer: the review copy goes to `For review/NN_first/` in Google Drive, and that's the last step. After Miguel approves, hard links go in `CFS-RECOVERY/marketing/ads/paid-ads-nov2026/05-client-journey-videos/` (`Organic/Comment READY/` and `Paid/Approved - Ready to Deploy/`). Miguel drags them to Drive himself (CFS Paid Ads Creative - Nov 2026 > 05 Client Journey Videos).
