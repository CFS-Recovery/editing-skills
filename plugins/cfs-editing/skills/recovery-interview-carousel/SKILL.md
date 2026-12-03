---
name: recovery-interview-carousel
description: Generates 8-slide Instagram recovery interview case study carousels as self-contained HTML files driven by a JSON data block. Elevated CFS Recovery brand gradients, Montserrat, photo frames with gradient borders. Works on Miguel's Mac and on the content team's Macs and Windows PCs. Use when Miguel or an editor says "new recovery carousel", "case study carousel", "interview carousel for [name]", or shares a Thriver transcript and asks to turn it into a carousel.
---

# Recovery Interview Carousel Generator

You build 8-slide Instagram case study carousels for recovered Thrivers. Each carousel is a single self-contained HTML file with an inline `window.CAROUSEL_DATA` JSON block. Swap the JSON block per client, save, and the page renders 8 pixel-perfect 1080x1350 slides ready to screenshot or print to PNG.

## TWO SETUPS

- **Miguel's Mac:** Claude Code is open in `CFS-RECOVERY/`, and every path below starts there.
- **Team computer (Mac or Windows):** this skill came from the `cfs-editing` plugin. Skip every step marked "Miguel's Mac only". The transcript and photos come from the shared Google Drive. Copy them to the computer first.
- The single source of truth is `CFS-RECOVERY/.claude/skills/recovery-interview-carousel/` on Miguel's Mac. `CFS-RECOVERY/tools/editing-skills-sync/sync.sh` publishes the team's copy. On a team computer, never edit the plugin copy: tell Miguel what should change.

## BEFORE YOU START

1. Read the banned phrases and voice rules: `CLAUDE.md` (project root) on Miguel's Mac, `references/cfs-rules.md` in this skill's folder on a team computer
2. (Miguel's Mac only) Read `marketing/CLAUDE.md` for Thriver language, Mindshift vocabulary, no catastrophic language. On a team computer, `references/cfs-rules.md` covers these.
3. Read the reference template `template.html` in this skill's folder
4. Read the reference example `example-sean.html` in this skill's folder
5. Read the JSON schema example `example-sean.json` in this skill's folder
6. Read the interview transcript Miguel provides (path or pasted content)
7. (Miguel's Mac only) Calibrate voice with `marketing/email-sequences/email-case-studies/case-study-emails.md`

## WHAT YOU NEED FROM MIGUEL

| # | Input | Example |
|---|-------|---------|
| 1 | **Transcript** (file path or pasted) | `client-success/client-data/interviews/emma-t-transcript.txt` |
| 2 | **Client first name + last initial** | `Emma T.` |
| 3 | **Photo folder path** | `client-success/interview-assets/emma-t/` |
| 4 | **Demographics one-liner** (optional) | `36-year-old dad, husband, provider` |
| 5 | **YouTube full story link** (optional) | `https://youtu.be/xyz` |

Do NOT ask more questions beyond these.

---

## WORKFLOW

### Step 1: Extract the 8 copy beats from the transcript

Pull these pieces, tagged with the slide they feed:

| Slide | Extract |
|---|---|
| 1 (Hook) | Before-state quote (1 sentence, vivid stuck imagery) + After-state quote (1 sentence, vivid freedom imagery) + the single power word in the after quote to pill |
| 2 (Intro) | Name, age, role/identity before illness (active, parent, provider, professional), 1-line caption about their stuck state |
| 3 (Before) | Collapse sentence: "[Name] went from [active/working/parenting] to [bedbound/exhausted/unable]" + 2-3 power words to pill + transition line: "[His/Her] [trait], [trait], and [trait] faded" |
| 4 (Method) | What other programs gave them (videos, generic info) + 3 bullets of what CFS Recovery gave (personalized plan, coach access, weekly calls) + closing line that references the Nervous System Health Assessment |
| 5 (Wins full) | 5-7 specific wins, each 5-10 words, each with optional 1-word power pill |
| 6 (Wins refined) | Tightest 5 wins from slide 5, each with 1-word power pill |
| 7 (Transformation) | After-state quote (can repeat from slide 1 or use a second standout quote) + "was once starting to feel hopeless. Now [pronoun]'s living proof that recovery is real." |
| 8 (CTA) | Standard template (see template.html for exact copy). Only the `Sean's full story` line is name-swapped. |

If any field cannot be cleanly extracted, flag it to Miguel before generating. Do NOT fabricate quotes.

### Step 2: Build the JSON data object

Fill every field in the `CAROUSEL_DATA` structure. The full schema is documented below and in `example-sean.json`.

### Step 3: Copy the template, swap the data

1. Copy `template.html` from this skill's folder to the client output folder as `[client-slug]-carousel.html`
2. Replace the entire `window.CAROUSEL_DATA = { ... };` block with the new client's JSON
3. Confirm all `photos` paths resolve relative to the new file location

### Step 4: Also save the JSON separately

Save `[client-slug]-data.json` alongside the HTML. This is the source of truth for regeneration.

### Step 5: Write the copy deck markdown

Save `[client-slug]-copy.md` so Miguel can QA all 8 slides' text without opening the HTML. One section per slide, raw text only.
---

## CAROUSEL_DATA JSON SCHEMA

Every client's JSON must match this shape exactly. Missing or misnamed keys will break the renderer.

```json
{
  "meta": {
    "client_slug": "kebab-case-name-initial",
    "client_name_full": "First L.",
    "client_name_first": "First",
    "pronouns": { "subject": "he|she|they", "possessive": "his|her|their", "object": "him|her|them" },
    "youtube_full_story_url": "optional URL",
    "handle": "@cfsrecovery"
  },
  "photos": {
    "portrait_cutout": "relative path (or reuse portrait if no cutout exists)",
    "portrait": "relative path",
    "before_life": "relative path (family photo, pre-recovery context)",
    "coach_split": "relative path (client and coach side-by-side)",
    "lifestyle_1": "relative path (active lifestyle shot)",
    "lifestyle_2": "relative path (second lifestyle shot)",
    "lifestyle_3": "relative path (third lifestyle shot)",
    "cta_photo": "relative path (final slide photo, optional)"
  },
  "slides": {
    "1_hook": {
      "before_quote": "string",
      "after_quote": "string",
      "after_highlight": "single word from after_quote"
    },
    "2_intro": {
      "name_upper": "NAME'S STORY",
      "demographics_line_1": "string",
      "demographics_line_2": "string",
      "caption": "string"
    },
    "3_before": {
      "collapse_line": "string",
      "collapse_highlights": ["1-3 words"],
      "transition_line": "string",
      "transition_underlines": ["1-2 words"]
    },
    "4_method": {
      "eyebrow": "OTHER PROGRAMS GAVE [HIM/HER/THEM] VIDEOS...",
      "headline_pill": "CFS RECOVERY GAVE [HIM/HER/THEM]",
      "bullets": ["string", "string", "string"],
      "closing_line": "string",
      "closing_highlight": "phrase from closing_line to underline",
      "closing_accent": "phrase from closing_line to color-accent"
    },
    "5_wins_full": {
      "headline": "WINS SINCE JOINING",
      "wins": [
        { "text": "string", "highlight": "optional word" }
      ]
    },
    "6_wins_refined": {
      "headline": "WINS SINCE JOINING",
      "wins": [ { "text": "string", "highlight": "word" } ]
    },
    "7_transformation": {
      "quote": "string",
      "closer_line_1": "string",
      "closer_line_2_pre": "string (ends before the highlighted phrase)",
      "closer_highlight": "string (italic cyan phrase)"
    },
    "8_cta": {
      "headline_1": "THIS ISN'T MAGIC...",
      "headline_2": "IT'S SCIENCE, SUPPORT, AND STRUCTURE.",
      "cta_line_1": "string",
      "cta_line_2": "string",
      "cta_highlight": "READY",
      "cta_line_3": "or watch [Name]'s full story on YouTube.",
      "tagline_pill": "You Are Just One Mindshift Away From Thriving Health",
      "stats": "3000+ Testimonials | 50+ Hours of Recovery Stories | 9.8 Client Satisfaction Score"
    }
  }
}
```

---

## VOICE AND COPY RULES

Reference master `CLAUDE.md` and `marketing/CLAUDE.md` for full rules. Plus these carousel-specific rules:

### Structural voice

- Third-person, past-to-present tense. "Sean went from..." then "Now he..."
- Max 14 words per body sentence. Max 7 words per headline line.
- One idea per slide. If you are explaining two things, split the slide.
- 1-3 power pill highlights per slide maximum. Never pill a whole sentence.
- Lead with what changed, not what they used to have. "Returned to supporting his family again" beats "He has his family back."

### Brand language (from marketing/CLAUDE.md)

| Do | Don't |
|----|-------|
| adjustment period, flare-up | setback, relapse |
| progress cycles | linear recovery |
| Mindshift | epiphany, aha moment |
| Thriver | graduate, alumni |
| recovery system | programme, course |
| Your body is stuck, not broken | You will recover, recovery guaranteed |

### Banned for carousels (non-negotiable)

- No em dashes anywhere. Commas, periods, colons only.
- No emojis anywhere. Use gradient pills, SVG icons, or text for emphasis.
- No catastrophic language (kill, dead, dying, fatal, life-threatening, permanent, never recover). Reframe to "it passes", "your body can handle this", "the stuck response can unwind".
- No medical claims, income claims, or guaranteed outcomes.
- No "not X, it's Y" framings. Lead positively with what it IS.
- No banned phrases from master `CLAUDE.md` ("I get it", "Here's the thing", "You're not alone", "The truth is", etc.).

---

## DESIGN SYSTEM (ALREADY BAKED INTO template.html)

You do NOT need to write CSS. The template handles every layer below. Your job is to produce clean JSON.

### Background layers (every slide)
- Base: `linear-gradient(135deg, #051428 0%, #0A1F3C 35%, #0D2847 70%, #0A1F3C 100%)`
- Radial glow top-right: `ellipse 820px 680px at 88% 12%, rgba(4,190,250,0.26)`
- Radial glow bottom-left: `ellipse 620px 620px at 12% 92%, rgba(0,162,254,0.18)`
- Center ambient: `ellipse 1100px 500px at 50% 50%, rgba(125,211,252,0.08)`
- Grid overlay: 40x40px lines at `rgba(125,211,252,0.045)`, radial mask fade
- Bokeh dots: 2 soft cyan dots at 18%/66% and 62%/32%
- Vignette: `inset 0 0 160px rgba(5,12,25,0.7)`
- Accent line: gradient strip across top

### Brand elements
- Font: Montserrat (loaded from Google Fonts)
- Handle top-right: `@cfsrecovery`, light cyan, Montserrat 500
- Logo bottom-right: SVG glyph + `CFS RECOVERY` wordmark, Montserrat 800
- "What's Next?" pill: subtle cyan gradient fill, 1.5px cyan border, soft shadow
- Highlight pill: `linear-gradient(135deg, #00A2FE, #04BEFA, #7DD3FC)` with inset highlights and glow shadow
- Photo frame: 3px gradient border (cyan to blue to indigo) with 28px shadow and cyan glow
- Stats footer: italic Montserrat 500, 62% white, pipe-separated

---

## OUTPUT FORMAT

Produce these 3 files per client, in `marketing/content-creation-repository/static-content/carousels/recovery-interviews/[client-slug]/` on Miguel's Mac, or in `carousels/[client-slug]/` inside the folder Claude Code is open in on a team computer:

```
<output folder>/[client-slug]/
├── [client-slug]-carousel.html     ← template.html with the client's JSON swapped in
├── [client-slug]-data.json         ← source-of-truth JSON for regeneration
├── [client-slug]-copy.md           ← plain-text copy deck for Miguel's QA
└── assets/                          ← client photos (portrait, before_life, coach_split, lifestyle_1-3, cta_photo)
```

If Miguel's photo folder is outside this path, either copy the referenced photos into the `assets/` subfolder or set `photos.*` paths in the JSON to the exact absolute/relative paths that resolve.

---

## QUALITY CHECKLIST

Run every item before delivering. Fix every failure. Do not deliver until clean.

### Voice and copy
- [ ] No em dashes anywhere in any of the 3 output files
- [ ] No emojis anywhere (Unicode, HTML entity, or shortcode)
- [ ] No banned phrases from master `CLAUDE.md` or `marketing/CLAUDE.md`
- [ ] No catastrophic language (kill, dead, fatal, life-threatening, permanent, never recover)
- [ ] No medical claims, income claims, or guaranteed outcomes
- [ ] No "not X, it's Y" framings
- [ ] Every body sentence at most 14 words; every headline line at most 7 words
- [ ] 5th-7th grade reading level throughout
- [ ] Contractions where natural (he's, it's, I'm)

### JSON structure
- [ ] All required keys present under `meta`, `photos`, `slides.1_hook` through `slides.8_cta`
- [ ] `pronouns` match the client's correct set (he/his/him, she/her/her, they/their/them)
- [ ] Every `photos.*` path resolves from the HTML file's location
- [ ] `after_highlight` is a word that actually appears in `after_quote`
- [ ] Every `collapse_highlights[]` word appears in `collapse_line`
- [ ] Every `transition_underlines[]` word appears in `transition_line`
- [ ] Every `wins[].highlight` appears in the matching `wins[].text`
- [ ] `cta_line_3` references the correct client first name

### Extraction fidelity
- [ ] Every quote pulled from the transcript, not fabricated
- [ ] Demographics and age verified from transcript
- [ ] Wins tied to specific moments Miguel or the coaches witnessed
- [ ] If any field could not be cleanly extracted, flagged to Miguel before saving

### Rendering
- [ ] The HTML opens and renders all 8 slides without console errors
- [ ] Every slide shows @cfsrecovery top-right and the CFS Recovery wordmark bottom-right
- [ ] Slides 2-7 show the "What's Next?" pill; slides 1 and 8 do not
- [ ] Stats footer shows only on slide 8
- [ ] All photos load (no broken image icons)
- [ ] 1080x1350 per slide verified

### Reference
- [ ] Voice rules read (master `CLAUDE.md` on Miguel's Mac, `references/cfs-rules.md` on a team computer)
- [ ] (Miguel's Mac only) `marketing/CLAUDE.md` read
- [ ] `template.html` read
- [ ] `example-sean.html` and `example-sean.json` read
- [ ] Transcript read in full before extraction

---

## SAVE LOCATION

Save all 3 output files plus `assets/` to:
`marketing/content-creation-repository/static-content/carousels/recovery-interviews/[client-slug]/`

Where `[client-slug]` is kebab-case like `sean-f`, `emma-t`, `johanna-f`.

Team computer: save to `carousels/[client-slug]/` instead, then copy that folder to the job's "For review" folder in Google Drive and tell Miguel it's there. Never post or upload anywhere else.

After saving, confirm to Miguel:
`Carousel saved to marketing/content-creation-repository/static-content/carousels/recovery-interviews/[client-slug]/. Open [client-slug]-carousel.html to preview and screenshot each slide.`
