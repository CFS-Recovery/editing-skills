# 1x1 booked-call ads: the style contract

The reference is the TwoPeople ad. Miguel approved it on Oct 30 2026: "YES THIS IS AWESOME I LOVE IT. IT ENDED MORE NATURALLY."
- Code: `two-people-ad.tsx`. It predates `adkit.tsx` and stays as built.
- Render: `out/two-people-ad-v4.mp4`.
- Ideas, doubts and sources for every ad: `operations/grok-bots-oct2026/paid-ads-bot/BOOKED-CALL-MECHANISM-ADS.md`.

This file covers how an ad looks and sounds. What it says, the one job it does and the one step it asks for come from `marketing/reference/ad-principles.md`. Fill in that ad brief first.

New ads live in `src/ads/<slug>.tsx`. Build them from `adkit.tsx`. `Root.tsx` picks up any file here that exports `composition` and registers it at 1080x1080, 30 fps. Render with:

`npx remotion render src/ads/index.ts <Id> out/<slug>-v1.mp4 --codec=h264 --crf=17 --audio-bitrate=192k`

## Sound
- **His voice the whole way.** Use Miguel's own recorded audio, or a client's in client re-cuts. Never slow it and never add pauses.
- **Splices.** Build the voice track with ffmpeg into `public/<slug>/voice.wav`.
  - Cut only in silence. Check the energy at each cut point, not just the Whisper times.
  - Level-match clips from different takes.
  - Prefer stitching clips from the same shoot and outfit.
  - Never stitch two different people together.
- **What to cut.** Trim out all of these:
  - The workshop CTA and "$7".
  - Any condition named next to "you" or "your", and "COVID" in any form.
  - Fear words: crash, setback, relapse, flare-up, and the catastrophic list.
  - Prices, timelines and guarantees.
  - Competitor names and any knocking of another approach.
  - "Here's the thing".
- **Music runs the whole video or not at all.** Miguel, Oct 30: "there's either music throughout the entire video or no music at all."
  - B-roll with no voice for more than 2 seconds: the music comes up about 3 dB there, on a soft ramp (GLOBAL, Miguel, Dec 17, 2026).
  - A source clip with a music bed baked in is not usable unless the whole ad carries that bed. Check before cutting: 12a's opener (Pre-Call Overview), 12e's opener (daily-routine short) and the last 9 s of hardware-1 all have one, and it stops mid-ad.
  - Test: spectrogram the render under 1.5 kHz and look for a sustained low band that ends while he's still talking.
  - Licensed source: Envato Elements, registered to the project. The Storyblocks tracks on disk are out: that plan licensed Miguel personally, not CFS Recovery (Storyblocks, Apr 2025), and it lapsed in Jan 2026.
  - The sound: quiet and a little scientific, never happy (Miguel, Oct 30, on the uplifting track: "way too loud and too happy").
  - Build and levels: `scripts/feature-12/synth_science_bed.py` (original, so no licence to clear) and `mix_12b_v6_music.py`. 26 LU under Miguel, 28 LU under client audio, no sudden swells, and the bed's last chord lands on the end card.
- **Client testimonials play back to back.** Miguel, Oct 30: "multiple testimonials back to back to back don't cut it up and split into different sections." One block of 4-5 people ("it's so powerful"), hard cuts between clients. Never scatter them through the video.
  - Then the same people again, in the same order, saying what they can do now (Miguel, Oct 30: "5 in a row talking about the plan then 5 in a row talking about their wins and what they can do now"). The wins run half the length of the plan block, one short line each. Reference: `feature-12b-v9.tsx`, clips `public/testimonials/win-1..5.mp4`.
  - Every clip must pass `scripts/feature-12/clipcheck.py` before it goes in. Sound must have stopped at both edges, and the words heard with silence padded around the clip must match the caption. Whisper's word times are not cut points. Miguel, Oct 30: "ensure no words are cut off and they complete what's said in the subtitles."
  - Pick finished sentences that end on a pause of at least 100 ms in the source. Avoid joining far-apart parts of an answer: Miguel caught the picture not matching the audio on one (v7, 1:17).
  - Name cards say "Academy member", never "client" or "Platinum client" (Miguel, Oct 30).
  - Different people in every video. Miguel, Oct 30: "Don't use the same people in the videos over and over again. I want a big variety of people." Check who the other ads already use before picking a clip.

## Picture
- **The opening.** His clip fills the whole square, using `FullScreenHook`.
  - His head sits below the headline, never behind it (Miguel, Oct 30). `feature-12b-v6.tsx` shows how to drop the picture when the source has no headroom.
  - Kennedy's two-line headline sits over the top.
  - Line 2 can be red with a slow pulse.
  - Everything is visible on frame 0, which is also the thumbnail.
  - No box around the clip.
- **Burned-in text.** Hide the source's captions and titles by framing (the `top` offset), never with a band or a blur.
  - Measure the rows for each clip.
  - The TwoPeople selfie's captions sit at rows ~1290-1500, and Is-It's start at ~1320.
- **Variety.** Something new happens every few seconds:
  - slow push-ins on every shot of him;
  - graphics that build on his words (bars, day boxes, stamps, counters that roll to exact approved numbers);
  - splits with him on one side.
- **Graphics.** Use metaphors that fit what he's saying. Use the CFS blue palette on #0D0D0D, in Montserrat.
  - Red #E20D0D is only for the struggling side. Miguel asked for red over amber.
  - Keep functional colors as they are.
- **Miguel's own graphics.** Miguel, Oct 30: "use graphics like these to incorporate into graphics when needed." The blue-studio renders and the five `~/Downloads/Academy - *.mp4` clips (1920x1080, 6-7 s, play muted). Reference: `feature-12b-v5.tsx` (30 Day Roadmap Plan render full frame, Capacity Expansion clip on a glowing panel).
  - Check the words first. Left out of ads so far: the Recovery Trajectory and Milestones pages (outcome claims, "Platinum Program", "flareups"), the Diagnostic Assessment page (a filled client record), Classroom and Coaching Calls (show "flareups"), Questions and Wins (client posts).
- **Pacing.** Ads move quicker than the shorts. `pop()` runs about 0.6 s, but motion stays smooth (soft easing), never jumpy.

## Captions
- **Every spoken word gets a caption** (Miguel, Oct 30: "captions throughout the whole thing"). The only exception is "actually" and fillers.
- **The track.** Kennedy writes it from the Whisper word timings and saves it as `copy/<slug>-captions.json`. Generate `src/ads/<slug>.captions.ts` from it.
- **Format.** Kennedy writes chunks of 2-4 words, 22 characters max. The kit's `Captions` joins them into calm lines.
  - Lines run up to 33 characters and never cross a pause or a new sentence.
  - Sentence case, one steady white, on a dark box behind the words (`CAPTION_BOX` in brand.ts). Never outline the letters, and never an outline plus a box (GLOBAL, Miguel, Dec 17, 2026: "always [put] the text box behind the text").
  - No pop, no word-by-word highlight; each line fades in over ~0.15 s and holds.
  - Miguel, Oct 30: the old uppercase pop-in captions with a blue moving word were "a little hard on the eyes for people with brain fog".
- **The band.** Captions sit centred at y 905 (`CAP_Y`). Keep every graphic's text above ~850 so the band is always clear.
- **Edits.** Kennedy can drop words, such as "actually", filler, or a line that reads as a diagnosis or a before/after on screen. Nothing gets added or reworded.
- **The end card.** No captions there.

## The ending
- **Last words.** His voice lands on a complete closing sentence with falling intonation. Never end on a mid-sentence comma.
- **Proof first.** A proof beat comes before the close when there is one: his founder line, the reach line, the poster, the wins wall.
- **The question.** Kennedy's closing question (`Question`, accent word in blue, slow blue pulse) lands on his last words over a `TopShade`.
- **The end card.** The question then holds through the dissolve into the `EndCard`: payoff line, logo, a slow push-in, about 6 s.
- **The fade.** The card fades to black (`FadeOut`). Miguel, Oct 30: "it ends too abruptly" until it held and faded.
- **No sign-off.** Leave out "see you there" and similar lines. They pointed to the workshop, and he isn't on the sales calls.

## Words and gates
- **Kennedy writes them.** Every on-screen word (headline, labels, captions, question, payoff, Meta copy) comes from Kennedy (copy-chief).
- **Founder line.** On screen, it's only "Recovered from 50+ symptoms and hospitalization."
- **Stats.** Only the approved ones: 2,000+ clients across 50+ countries; over 100 hours of filmed case studies.
- **"Individual results vary."** Shows on screen whenever his recovery or client results come up, through to the end.
- **The call.** Say "your call" and "our team", never "Diagnostic Assessment Review".
- **Both windows.** Every line has to work before the call and after it.
- **FTC.** One FTC pass on the final before anything runs. Drafts go to Miguel first.

## Checks before sending
1. Render the voice track and compare the render's audio envelope against it.
2. Re-transcribe the render and confirm it starts and stops where intended.
3. Make a one-frame-per-second contact sheet. Confirm no burned-in caption leaks, graphics stay clear of the caption band, and the opening frame works as a thumbnail.
4. Check that any readable text in b-roll is safe.
5. Files over 30 MB don't reach Miguel's phone. Send a crf 22 preview copy as well.

## VE $1-training ads (Oct 30, V1 pilot sent to Miguel)
- **What they are.** Ten cold ads, V1 to V10, from the Descript project "VE Ads - Semi-Functional Avatar" (folder "CFS Recovery - Virtual Events").
  - Reference build: `ve-v1-the-loop.tsx`.
  - Exports are named by the ad title: `marketing/VIRTUAL EVENT/1x1-video-ads-oct2026/<title>.mp4`, plus a crf 24 copy in `phone-previews/`.
- **What stays.** These ads sell the seat, so the booked-call cut list's CTA, price and guarantee lines don't apply.
  - The training CTA stays, and so does the $1.
  - "Money-back guarantee" stays, but its terms never go on screen.
- **What gets cut from his ad-libs.** Trim these, and list every trim in `copy/<slug>-transcript.md` so Miguel can veto any of them:
  - quotes he extended past the script (the script quotes are verbatim client words)
  - presenting one client as two
  - unapproved stats
  - changed guarantee terms
  - knocks on doctors
  - extra severity lines
- **What stays in his voice.** Lines from his approved script, even ones Kennedy flags. Those go to Miguel as flags.
- **Pipeline** (`scripts/ve-ads/`):
  1. `cutpoints.py`, then cut points checked by transcribing short clips around each join.
  2. `keeps.json`, then `build_cut.py`, which writes `cut.mp4`, `voice.wav` and `cutmap.json`.
  3. Re-transcribe the cut.
  4. `caption_draft.py`, then Kennedy.
  5. `captions_ts.py`.
  - If the cut changes after graphics are timed, `remap.py` moves every cue and caption onto the new cut. Hand-fix keys that land in a removed stretch.
- **Footage.** 4K landscape, one camera, 23.976 fps, scaled to 2560x1440. `Cam` shows the full height in the square and pivots every zoom on his face.
  - Smooth zooms of 0.7 to 1.4 s on emphasis lines.
  - Hard punches only on joins.
