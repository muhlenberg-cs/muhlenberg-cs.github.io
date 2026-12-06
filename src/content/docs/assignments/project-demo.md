---
title: "Project demo"
description: "A live 8-minute demo from main, with a tagged v0.5 release, the paper A element and first evaluation numbers."
---

**Team · 5% of the course grade · Week 11 Thursday**

## What and why

Halfway through the build, your team shows the working software live, from `main`, with no slides. The demo checks what the proposal promised for week 11 against what actually runs, and gives you a hard deadline for getting stories done end to end instead of half-done everywhere. It is part of [project execution](/assignments/project-execution/), listed here on its own.

## Who

Team. The sprint's demo lead usually drives; any member may be asked the question.

## When

- **Week 11, Thursday [DATE], in class.** 8 minutes of demo, then 2 minutes of questions, per team.
- **Release tag `v0.5`** on `main` by the start of class.

## What to hand in

1. **A tagged release `v0.5`** on `main` (`gh release create v0.5 --generate-notes`), with a few lines in the release notes on what a user can do in this version. Submit the release link in Canvas.
2. **The live demo**, run from a fresh checkout of the `v0.5` tag (or `main` at that commit): the real app, real flows, no slides. A single title screen with the team and project name is fine.

Show, in order: what a user can do now (one or two complete user stories, start to finish); the element your team borrowed from paper A, working in the app; the first evaluation numbers from paper B's method, shown from the repo (the script and its output), not a slide; one thing that changed since the proposal and why; and what's next for Sprints 4–6.

## How it's graded

| Criterion | Points | Excellent | Good | Developing | Missing |
|:-----------------|------:|:-------------------|:-------------------|:-------------------|:-------------------|
| Live from `main`, release tagged | 1.0 | Runs live from the `v0.5` tag without workarounds; release notes clear | Runs live with a small hiccup; notes thin | Needs local hacks or an unmerged branch; no notes | Not live, or no release |
| Working user value | 1.5 | One or more complete user stories, end to end, matching the proposal's week 11 promise, with the paper A element working | Stories work with gaps | Pieces that don't connect into a user flow | Nothing works |
| Honesty about scope | 0.5 | Clear about what's done, what changed and what's next; first evaluation numbers shown with what they do and don't show | Mostly clear | Glosses over gaps | Misrepresents what works |
| Clarity and timing | 1.0 | Easy to follow; about 8 minutes of demo | Within a minute of time | Over time or hard to follow | Not presented |
| Questions | 1.0 | Direct, accurate answer from any member asked | Answered with some hesitation | Vague answer | Can't answer |
| **Total** | **5** | | | | |

Each criterion is scored at one level: **Excellent** earns all its points, **Good** three quarters, **Developing** half, **Missing** none. Points are percentage points of the course grade.

**Team grade, individually adjusted.** Everyone on the team gets this score unless GitHub history (merged PRs, reviews, issues) and the per-sprint peer check-ins show that a member's contribution was clearly below the team's. That member's score can be lowered.

## How agents fit

- **Encouraged:** ask an agent to review the release diff, to write release notes from the merged PRs (you check them), or to help you find why a demo flow breaks.
- **Traced:** every PR in the release with agent-assisted code links its transcript, as always.
- **Not during the demo:** no agent running during the demo or the question. If something breaks, explain what you'd check.
- **Yourselves:** answer questions about any part of what you showed.

## Tips

- Rehearse from a fresh clone on the presentation machine the day before. Most demo failures are missing setup steps the README forgot.
- Seed realistic demo data in advance; don't type it live.
- Have a short screen recording as a fallback, but expect to demo live.
- A small thing that really works beats a big thing that almost works.
