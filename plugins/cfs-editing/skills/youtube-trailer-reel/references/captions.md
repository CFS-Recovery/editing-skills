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

## The rules

- One phrase at a time: whole phrases that follow how he speaks, never 1 to 3 words flashing by. Up to about 9 words, one or two lines. Example: "Maybe it's mast cell activation," then "it's something with your thyroid,".
- Sentence case, never ALL CAPS. Montserrat 700, off-white #F8F9FA, about 50 px on a 1080 x 1920 frame.
- No word-by-word highlight and no colour changes inside a caption.
- No pop, bounce, scale, slide or shake. The text simply changes at the phrase break.
- Hold a phrase through short pauses (under 1 s) so nothing blinks on and off. A soft opacity fade only around a longer silence.
- Same spot for the whole video, inside the safe zone, never over a face or a graphic's labels.
- Contrast from a soft dark shadow or thin outline only. No glow, no flashing, no bright boxes.

## Where it's built

- Remotion: `CaptionTrack` in `marketing/remotion-motion-graphics/src/trailer-kit.tsx` is the reference (phrase splitting included). Reuse it rather than writing a new caption style.
- Descript, CapCut or any other editor: pick the plainest preset, then switch off word highlight and animation, and set phrase-length lines.
- Captions on any other surface follow the same rules.
