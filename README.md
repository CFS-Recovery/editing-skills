# CFS Recovery editing skills

Claude Code skills for the CFS Recovery content team. Miguel keeps them up to date. They work on Mac and Windows.

## What's inside

| Skill | What it makes |
|---|---|
| `recovery-highlight-reel` | A 60 to 90 second testimonial reel cut from a recovery interview and the client's call recordings |
| `recovery-interview-carousel` | The 8-slide recovery interview carousel for Instagram |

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

Success looks like this: type `/cfs-editing` in Claude Code and both skills show up.

## Use

1. Make a working folder on your computer, outside Google Drive. Open Claude Code in it.
2. Ask in plain words: "make the highlight reel for Anne", or "interview carousel for Sean F.".
3. Claude asks where the footage or transcript is. Point it to the client's folder in Google Drive. It copies what it needs to your computer.
4. When the work is done, Claude copies it to the "For review" folder in Drive. Miguel reviews it there.

## Get updates

```
claude plugin marketplace update cfs-recovery
claude plugin update cfs-editing@cfs-recovery
```
Then restart Claude Code.

## Rules

- Footage, photos and renders stay in Google Drive and on your computer. They never go in this repo.
- Never post, upload or schedule anything. Miguel does that.
- Don't edit these skills. If one gets something wrong, tell Miguel what happened.
