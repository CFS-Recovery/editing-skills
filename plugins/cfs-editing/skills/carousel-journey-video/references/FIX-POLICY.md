# FTC / Meta fix policy for journey videos v2 (Miguel approved, Nov 9 2026)

These videos will run as Meta paid ads. Decisions already made by Miguel:
- Engine now shows "Results not typical. Individual results vary." on screen the whole video, and the end card CTA is "You don't have to do this alone." Do not touch the engine.
- One version for organic and ads: fix the main story.js, render as v2 (v1 stays for reference).
- 02 Olga, 15 Ariel, 32 Chelsea are staff: they get the same fixes but are ORGANIC ONLY, never ads.

Source of findings: `ftc/review_01-20.md`, `ftc/review_22-37.md`, `ftc/review_38-53.md` (per video) and `ftc/lint.json`. The reviewers were sometimes over-strict; follow THIS policy where they disagree.

## Must change (every video)
1. **COVID** (any form: COVID, Long COVID, post-COVID, coronavirus, also in timeline labels) -> "a virus", "post-viral illness", "a post-viral clinic". Timeline label "COVID" -> "The virus". "pandemic" may stay.
2. **"real"** -> cut or swap ("NO REAL ANSWERS" -> "NO ANSWERS", "real life" -> "everyday life", "real estate" may stay only as the client's job: change to "property investor" if it reads oddly).
3. **Crash family** (crash, crashed, crashing): reword to "hit a wall", "flared", "a big dip", "an adjustment period" keeping the meaning. **"died"** -> "passed away".
4. **Recovery percentages and absolute cure states**: cut "97% recovered", "95% recovered", "80 to 85% recovered", "80 to 90% functional", "fully recovered", "fully functional", "zero symptoms", "symptom-free", "no symptoms", "no dizziness" when stated as an outcome. Replace with an activity outcome that is already on that client's slides (what they can do now).
5. **Guarantees / promises to the viewer**: cut lines like "100% possible to get well", "better days are coming for sure", "you're going to get through this", "light at the end of every tunnel", "all adjustment periods end", "get your life back" / "life back". Use another line from that client's slides instead.
6. **Speed framing in headlines and hooks**: drop "in N months" / "within a month" from hooks, fromTo lines and headlines ("WHAT CHANGED IN 3 MONTHS" -> "WHAT CHANGED"; "FROM X TO Y IN 4 MONTHS" -> "FROM X TO Y."). Dated story steps (e.g. "March", "Week 2") may stay; the persistent disclaimer covers them.
7. **Medical content**: cut vaccine mentions; cut anything that reads as health advice or as stopping/avoiding medical care or medication (e.g. "sleeping without medication", skiing while pregnant, removing a health tracker then feeling better, exercising with a high heart rate, heart-rate numbers during exercise). Neutral facts about tests ("every test came back normal") may stay. Cut lines that mock doctors or treatments; keep plain facts of what happened.
8. **Tier/product claims**: cut anything implying chat, messaging, "real time", a personal/assigned coach, 1-on-1 calls or a personalized plan unless the slide explicitly says the person was in Platinum. Cut "Jumpstart" / "Recovery Jumpstart" (not an approved product name).
9. **Miguel**: cut anything implying Miguel had the same illness (e.g. "this guy knows exactly how I feel", "when you were talking about your symptoms"). "She found Miguel's videos" is fine.

## How to edit
- Only words from that client's slides/CAPTIONS (journey-videos/sources, Drive CAPTIONS doc), cut or neutrally reworded. Never invent facts.
- Keep the arc and the turn. If a scene loses too much, merge or drop it; keep total 105-132 s.
- After editing: `node ftc/extract.js` then `python3 ../CFS-RECOVERY/tools/copy-lint/copy_lint.py --ads ftc/copy/<client>.txt` must show 0 errors and 0 warnings (fix warnings too unless they are a dated step label). Then `engine/build.sh <client> check` must be LAYOUT/RULES OK. Then `CHUNKS=4 engine/build.sh <client> full` writes `out/<client>/<client>_journey_v2.mp4`.
- Back up first: `cp work/<client>/story.js work/<client>/story.v1.js` (once).
- Append a "## v2 FTC fixes" section to `out/<client>/notes.md`: each change as "old -> new", and anything left that Miguel should decide.
