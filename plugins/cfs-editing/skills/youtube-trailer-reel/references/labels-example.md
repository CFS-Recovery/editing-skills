# New Diagnosis Trailer: on-screen labels

Trailer reel (1080x1920, organic Reels, Shorts and TikTok) for the long-form video "What to Do When You Get a New Diagnosis on Top of CFS" (youtu.be/X-5XojEmocc). His cold open runs untouched from 0 to 53.7 s, and the end card holds to 56.7 s. Draft for Miguel's feedback. FTC runs once on the final.

Leads and labels show in sentence case as written. Accent words render UPPERCASE in big blue, so they're written lowercase here. Char counts include spaces. Apostrophes are straight ASCII. "Lands" is the word onset in `public/trailer-new-diagnosis/dl/long16k.json`.

| Slot | Lands | Text | Chars / max |
|---|---|---|---|
| hook.lead | 0.00 | What to do after a | 18 / 24 |
| hook.accent | 0.00 | new diagnosis | 13 / 14 |
| g1.lead | 4.50 | Out of the doctor's | 19 / 20 |
| g1.accent | 4.50 | office | 6 / 12 |
| g1.line | 4.50 | Moving forward | 14 / 18 |
| g1.card | 6.62 | New diagnosis | 13 / 16 |
| s1.lead | 8.10 | New diagnoses | 13 / 16 |
| s1.accent | 8.10 | like these | 10 / 12 |
| s1.pill1 | 8.60 | Mast cell activation | 20 / 22 |
| s1.pill2 | 10.48 | Thyroid | 7 / 22 |
| s1.pill3 | 11.68 | Something with a long name | 26 / 28 |
| g2.lead | 16.20 | Layered | 7 / 20 |
| g2.accent | 16.20 | on top? | 7 / 12 |
| g2.top | 16.96 | A second illness? | 17 / 20 |
| g2.base | 19.38 | What you already have | 21 / 22 |
| g2.names | 20.50 | CFS, long COVID or fibromyalgia | 31 / 34 |
| s2.lead | 23.60 | Which one | 9 / 16 |
| s2.accent | 23.60 | is it? | 6 / 12 |
| s2.left | 26.60 | Nervous system? | 15 / 16 |
| s2.right | 28.02 | Something else? | 15 / 16 |
| g3.lead | 29.10 | Your work | 9 / 18 |
| g3.accent | 29.10 | still counts | 12 / 12 |
| g3.line1 | 31.40 | All the work you've done | 24 / 26 |
| g3.line2 | 33.82 | The momentum you've made | 24 / 26 |
| g3.caption | 35.64 | Improving your nervous system | 29 / 34 |
| g4.lead | 37.90 | Side by | 7 / 18 |
| g4.accent | 37.90 | side | 4 / 12 |
| g4.laneA | 37.94 | Your doctors | 12 / 16 |
| g4.laneASub | 39.42 | The medical side | 16 / 22 |
| g4.chip1 | 40.94 | Biomarkers | 10 / 12 |
| g4.chip2 | 43.18 | Blood tests | 11 / 12 |
| g4.chip3 | 44.28 | Scans | 5 / 12 |
| g4.laneB | 45.18 | Your nervous system work | 24 / 26 |
| g4.laneBTag | 46.18 | Keeps on going | 14 / 22 |
| e1.lead | 48.90 | One thing about | 15 / 18 |
| e1.accent | 48.90 | appointments | 12 / 14 |
| e1.card | 48.90 | Your next visit | 15 / 16 |
| e1.caption | 50.56 | Almost everybody gets it wrong | 30 / 32 |
| end.lead | 52.20 | Find out in the | 15 / 18 |
| end.accent | 52.20 | full video | 10 / 12 |
| end.cta | 52.20 | Comment DIAGNOSIS | 17 / 22 |
| end.ctaSub | 52.20 | We'll send you the link to the full video | 41 / 42 |

## Notes

- Headings read as one phrase: "What to do after a NEW DIAGNOSIS", "Out of the doctor's OFFICE", "New diagnoses LIKE THESE", "Layered ON TOP?", "Which one IS IT?", "Your work STILL COUNTS", "Side by SIDE", "One thing about APPOINTMENTS", "Find out in the FULL VIDEO".
- Hook: it names the topic in the video's own words and matches the thumbnail the end card shows. It names no condition, so it works for the upstream viewer too.
- s1 heading: "New diagnoses like these" frames the pills as examples of what people get told. "Maybe it's one of these" read like a list the viewer might have, which a health-anxious scroller could take as a self-check.
- s1.pill1: Whisper hears "muscle activation" at 8.60. He says "mast cell activation" (the video's own subtitle). Pill and captions both use the right term.
- Founder check: no "I" or "my" on screen. His "the thing I already have" becomes "What you already have", and "Is it my nervous system" becomes "Nervous system?". Nothing reads as Miguel's own diagnosis.
- s2 heading sits over "doing this all for nothing" (23.68). It names the question, and "nothing" stays in the audio only.
- g3 says the positive thing directly. "Doesn't erase" stays in his audio, and no label pairs a loss with a keep.
- g3.accent is at its limit (12 / 12). Fallback if it crowds: "stays" ("Your work STAYS").
- end.cta: comment-for-link only fires where the DIAGNOSIS automation is wired. Confirm it runs on each platform the reel goes to, or swap the CTA there.

## Flags for FTC

1. **g2.names and g2.base.** Condition names on screen under "What you already have". These are his words, and the video is for people who already have one of them. Organic only. If the reel is ever boosted on Meta, cut the names line and change g2.base to "What's already there" (the "you + condition" and COVID rules).
2. **g3 "Your work still counts".** The positive form of his "doesn't erase all the work you've done". It names no outcome and no timeline.
3. **g4.** "Your doctors" lane lights first and stays lit, and both lanes glow together on "alongside". Nothing on screen says the nervous system work treats a diagnosis. "Keeps on going" is his line about the work continuing next to medical care.
4. **s1 pills.** Diagnosis names on screen, framed as examples (note above). No claim is made about any of them.
5. **e1.caption.** "Almost everybody gets it wrong" is his line with his "almost". It teases the tip and states no fact.
6. **Audio only.** "Your heart sinks", "a second illness", "doing this all for nothing" and "doesn't erase" stay in his audio. No label repeats the fear words.
