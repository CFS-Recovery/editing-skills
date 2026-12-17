---
paths:
  - "marketing/remotion-motion-graphics/**"
  - "marketing/content-creation-repository/video-content/**"
  - "marketing/retreat-asset-library/**"
  - "client-success/**/*.mp4"
  - ".claude/skills/youtube-trailer-reel/**"
  - ".claude/skills/motion-graphics-shorts/**"
  - ".claude/skills/recovery-highlight-reel/**"
  - ".claude/skills/carousel-journey-video/**"
  - ".claude/skills/hyperframes*/**"
  - "tools/editing-skills-sync/**"
---

# Calm captions (Miguel, Dec 3, 2026)

Our viewers have brain fog, headaches and light sensitivity. Every caption on our videos stays plain, steady and easy to read: reels, shorts, trailers, YouTube, client and community videos, anything organic. Miguel, Dec 3: "I don't like how much they're popping up and changing colours... make it a little bit simpler and easier to read."

The one exception is paid advertising (Meta ads and other paid placements). Ads keep their own caption style in `marketing/remotion-motion-graphics/src/ads/AD-STYLE.md`. A video that will run both organic and paid follows this file in its organic cut.

**The text box rule covers every video, ads included (GLOBAL, Miguel, Dec 17, 2026):** "never have an effect for outlined text AND a box behind the text. always [put] the text box behind the text. also apply this to any other videos you're creating in the future". Captions sit on a dark box behind the words. No outline or stroke on the letters, ever.

## The rules

- One phrase at a time: whole phrases that follow how he speaks, never 1 to 3 words flashing by. Up to about 9 words, one or two lines. Example: "Maybe it's mast cell activation," then "it's something with your thyroid,".
- Sentence case, never ALL CAPS. Montserrat 700, off-white #F8F9FA, about 50 px on a 1080 x 1920 frame.
- Social proof edits (Thriver testimonial videos, 9:16) use 64 px. Miguel asked for larger captions on Jessica v3 and approved v4 at 64 px (Dec 10 to 11, 2026). Bigger text sits close under chins, so look at every frame the face check flags.
- No word-by-word highlight and no colour changes inside a caption.
- No pop, bounce, scale, slide or shake. The text simply changes at the phrase break.
- Hold a phrase through short pauses (under 1 s) so nothing blinks on and off. A soft opacity fade only around a longer silence.
- Same spot for the whole video, inside the safe zone, never over a face or a graphic's labels.
- Contrast comes from a dark box behind the words, on every caption (Dec 16 and 17, 2026). Near-black #141414 at about 72% opacity, one box per line, with the boxes of a two-line phrase touching, no colour, no movement. No outline or stroke on the letters and no glow. A box plus an outline is never allowed.
- Where it's built: teaser_reel.py draws it by default (`"caption_box": false` turns it off, only if Miguel asks); trailer-kit `CaptionTrack` and the ads kit `Captions` draw it too.

## Where it's built

- Remotion: `CaptionTrack` in `marketing/remotion-motion-graphics/src/trailer-kit.tsx` is the reference (phrase splitting included). Reuse it rather than writing a new caption style.
- Descript, CapCut or any other editor: pick the plainest preset, then switch off word highlight and animation, and set phrase-length lines.
- Captions on any other surface follow the same rules.
