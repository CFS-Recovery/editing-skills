# Talking end: the client speaks on the end slide

Miguel's Mac only. It needs the talking-end build kit, interview files and YouTube tools that live on his Mac. On a team computer, skip the talking end and say so in notes.md.

Miguel approved this on Nov 30 2026 (Kim, 24). The end slide's text lifts up and the client talks in a card under it. The music ducks under their voice. Picture and sound hold 0.4 s, then fade out over 1.2 s. `build_reel2.py` does all of the layout and audio. Your job is picking and cutting the lines.

`TE` = `CFS-RECOVERY/marketing/ads/paid-ads-nov2026/05-client-journey-videos/Organic/talking-end-sample` (from the Cowork root). These rules merge the three rounds in `TE/batch/BRIEF.md` and `TE/batch/STATUS.md`. Those files are the history; this file is the rule.

## The shape (Miguel's words)
1. "I couldn't X" (before)
2. What they do now (one specific win)
3. What the coaches, the community or CFS Recovery did for them
4. A thank-you or shout-out, if they said one
5. The closer: a complete, strong sentence

That's 3 to 6 lines and 15 to 30 s in total. Kim's lines, the worked example: "I can't even take care of myself. My husband's my caretaker." / "And I took care of all three kids by myself that whole day." / "And then I did go rock climbing." / "They will carry you through is what stands out the most to me." / "They don't leave you hanging."

## Step 1. Find their interview
- On this Mac first: `marketing/recovery-highlight-reels/<person>/source/` and `final-for-fcp/`, `recovery-highlight-reels/_one-on-one-compilation/source-youtube/`, `remotion-motion-graphics/copy/academy-trial/story-specs.json`, `clipper-kit-whop/corpus/<video_id>.txt`. Prefer the person's own-mic file when there is one.
- A file under `~/Library/CloudStorage` counts only if it's fully on disk (`du -k` shows its full size). Never download from Drive.
- Our own YouTube channel (Miguel approved this on Nov 30): `python3 -E TE/build/yt_get.py subs <video_id>` for captions, then `yt_get.py section <id> <start_s> <end_s> TE/batch/NN_first/src/<id>_<piece>.mp4` for only the lines, plus about 2 s on each side. Never download a whole interview.
- Confirm it's the same person (full name, city, story in `journey-videos/work/NN_first/story.js`). Unsure or no footage: write `TE/batch/NN_first/SKIP.txt` with one line on why. The video keeps its normal ending.

## Step 2. Pick the lines
- Use their own words. Each line is one stretch of the file and starts and ends on a full sentence or a clean clause.
- The last line ends on a full stop with a falling voice and a pause after it. It never ends on "and", "so", "like", "you know?" or "um". Check the last half second of levels.
- Closers that passed FTC: "Just do it." "Don't give up." "Keep going." "There is hope, keep going." "Best decision ever." "I would jump all the way in." "They don't leave you hanging." "Healing is possible."
- Search the whole interview for a closer: recommend, do it, join, worth, best decision, on the fence, reach out, don't wait, trust, grateful, changed.

Never use a line with:
- Promises to the viewer: "you won't regret it", "it gets better", "you will recover".
- Cure or "gone" claims: cured, symptom-free, 100%, fully recovered, no symptoms, "life back", "independence back", "lifeline".
- Support claims: "always there", "any time", one-on-one calls (Platinum only), Beyond Recovery coaches (it's group calls only).
- COVID, vaccines, medications, doctors being wrong, money, prices or guarantees.
- Alarm words ("hopelessness", "severe") or any trigger word from `tools/copy-lint/rules.json`.
- The banned word for our offer, or Miguel's or a coach's name. "The coaches", "you guys", "CFS Recovery" and "the community" are fine.
- Anyone else's voice or face in the clip.

## Step 3. Cut the card clip
1. Word times: `python3 -E TE/build/te_tools.py whisper <src> <start_s> <dur_s>` (windows under 90 s; at most 2 Whisper jobs run at once, it queues).
2. Snap each cut: from `CFS-RECOVERY/marketing/remotion-motion-graphics/`, run `python3 -E scripts/ads/cutclip.py snap <src> <first word start> <last word end>`. Whisper ends run early. Never clip a word or keep part of the next one.
3. Write `TE/batch/NN_first/spec.json`: `{"reel": "NN_first", "src": "/abs/path.mp4", "crop": [x, y, w], "pieces": [{"id": "A", "a": 12.34, "b": 15.67, "text": "exact words"}]}`. The crop height is w*650/772. Frame the face in the middle with headroom. Keep any other video tile out. YouTube sections each get their own `"src"`, with a/b counted inside that file.
4. `python3 -E TE/build/te_tools.py cut TE/batch/NN_first/spec.json` writes card_voice.mov, check.txt and sheet.png.
5. Check: every word of every line is in check.txt and nothing extra. Open sheet.png and look at every frame: right person, face fully visible, not dark or blurry. Then run `python3 CFS-RECOVERY/tools/copy-lint/copy_lint.py --ads TE/batch/NN_first/check.txt` as a backstop. The a-word is fine in their speech; keep it out of any captions.
6. Write `TE/batch/NN_first/notes.md` (each line with source times) and `CLOSE.txt` (the closer and its source times).

## Step 4. FTC
Put the lines in a dated `TE/batch/FTC-LINES-<date>.md`, in the same format as `FTC-LINES.md`. Run the compliance-reviewer agent once on it. Trim or drop what it flags, then re-run step 3.4.

## Step 5. Build (after the main cuts are delivered, SKILL.md step 8)
From `TE/build/`:
- `python3 -E build_reel2.py NN_first --variant comment` writes `TE/batch/NN_first/NN_first_comment_talking-end_9x16.mp4`. Before Miguel approves the main cuts, add `--base journey-videos/out/NN_first/<cut>.mp4` (one per variant).
- The layout.json flag "music level differs by ... dB" over 1 dB means `music_long.py` no longer matches `journey-videos/engine/music.py`. Apply the same change to both files, delete `music_long.wav`, then rebuild.
- `--variant dm9` and `--variant dm45` (skip both for staff) write `NN_first_dm_talking-end_9x16.mp4` and `_4x5.mp4`. In ad cuts the card sits right under TAP SEND MESSAGE, clear of the player bars (Miguel, Nov 30).
- `python3 -E qa_reel.py NN_first` writes qa_tail.png and qa.txt for the comment cut. Open qa_tail.png and every `debug_layout*.png`.
- Same machine rules as SKILL.md step 5: the Studio first, and one render at a time on the MacBook.

## Step 6. Review and deliver
- Review page: the `journey-reels-ig` preview (port 8768, `Organic/review-server.py`). It serves a scratchpad copy because the preview can't read the Desktop. STATUS.md says how to refresh that copy.
- After Miguel's OK, hard-link the comment cut into `Organic/Talking End READY/` and the two dm cuts into `Paid/Talking End DM READY/`, each folder under `05-client-journey-videos/`.
