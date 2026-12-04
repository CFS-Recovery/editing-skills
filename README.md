# CFS Recovery editing skills

Claude Code skills for the CFS Recovery content team. Miguel keeps them up to date. They work on Mac and Windows.

This file is published by `tools/editing-skills-sync/sync.sh` from Miguel's computer. Don't edit it here.

## What's inside

| Skill | What it makes |
|---|---|
| `recovery-highlight-reel` | A 60 to 90 second testimonial reel cut from a recovery interview and the client's call recordings |
| `recovery-interview-carousel` | The 8-slide recovery interview carousel for Instagram |
| `carousel-journey-video` | A 2 minute animated video of a client's transformation carousel, plus the paid ad cuts |
| `motion-graphics-shorts` | Miguel's talking-head shorts with full-screen motion graphics timed to his words |
| `testimonial-transformation-ads` | 40 to 60 second ads where members tell their own transformation |
| `youtube-trailer-reel` | A trailer reel under 60 seconds for one of Miguel's long-form YouTube videos: his opening, motion graphics instead of B-roll, calm captions, and the thumbnail with a comment CTA at the end |

The last three use Remotion. Don't use them until Miguel tells you the Remotion license is set up for the team.

## Install (once)

1. Accept the GitHub invite to `CFS-Recovery/editing-skills` (check your email).
2. Install GitHub CLI so your computer can open the private repo. Mac: the installer at https://cli.github.com. Windows: `winget install --id GitHub.cli`.
3. In a terminal, run `gh auth login`. Pick GitHub.com, then HTTPS, then "Login with a web browser". Then run `gh auth setup-git`.
4. In the same terminal, run these two lines:
   ```
   claude plugin marketplace add CFS-Recovery/editing-skills
   claude plugin install cfs-editing@cfs-recovery
   ```
5. Restart Claude Code.

Success looks like this: type `/cfs-editing` in Claude Code and all six skills show up.

The video skills also need Node.js, Python, ffmpeg and Google Chrome. You don't have to check them yourself. The first time you use a video skill, Claude runs its setup check and tells you what's missing. It asks before it installs anything.

## Use

1. Make a working folder on your computer, outside Google Drive. Open Claude Code in it.
2. Ask in plain words: "make the highlight reel for Anne", "journey video for Dana", "motion graphics for the visual snow short", or "trailer for the new diagnosis video".
3. Claude asks where the footage, slides or transcript are. Point it to the client's folder in Google Drive. It copies what it needs to your computer.
4. When the work is done, Claude copies it to the "For review" folder in Drive. Miguel reviews it there.

## Get updates

```
claude plugin marketplace update cfs-recovery
claude plugin update cfs-editing@cfs-recovery
```
Then restart Claude Code. The next time you use a video skill, Claude runs its setup again so your working folder picks up the new version.

## Rules

- Footage, photos and renders stay in Google Drive and on your computer. They never go in this repo.
- Never post, upload or schedule anything. Miguel does that.
- Don't edit these skills. If one gets something wrong, tell Miguel what happened.
