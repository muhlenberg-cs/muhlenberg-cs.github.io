---
title: "Project execution"
description: "The software itself, its tests and CI, and your pull request and review practice, assessed from the repo."
---

**Team · 25% of the course grade: working software 10% · tests and CI 5% · pull request and review practice 5% · week 11 demo 5% · Checkpoints in Weeks 8, 12 and 16**

## What and why

This is the grade for the project itself: the software on `main`, the tests and CI that keep it working, and the way your team got it there through pull requests, reviews and traced agent work. There's nothing extra to write; it's assessed from your repository. The week 11 [project demo](/assignments/project-demo/) (5%) is part of project execution and has its own description; this page covers the other 20%.

## Who

Team.

## When

Assessed from the repo at three checkpoints:

| Checkpoint | When | What happens |
|---|---|---|
| 1 | Week 8 (end of Sprint 2, looked at during Week 8) | Written feedback and a provisional score |
| 2 | Week 12 (end of Sprint 4) | Written feedback and a provisional score |
| 3 | Week 16, Tuesday [DATE] (release checkpoint in class) | Final score, from the whole history of the repo |

The provisional scores tell you where you stand; the final score is set at Week 16 and can go up or down from them.

## What to hand in

Nothing separate: **the repo is the hand-in.** `muhlenberg-cs/cue-2027-<team>`:

- `main`: the software, a README that runs from a clean clone, `AGENTS.md`, `specs/`, `plans/`;
- tests run by `scripts/test.sh`, and CI history on every PR;
- issues, milestones and the board;
- pull requests and their reviews;
- `transcripts/`, linked from PRs under "Agent use".

At Week 16 the release checklist is: `main` green; every closed issue meets the Definition of Done; every agent-assisted PR links a transcript; the README runs from a clean clone.

## How it's graded

| Criterion | Points | Excellent | Good | Developing | Missing |
|:-----------------|------:|:-------------------|:-------------------|:-------------------|:-------------------|
| **Working software:** core stories work | 4.0 | The proposal's core stories (as revised in the mid-semester report) work end to end on `main` | Most core stories work; some rough edges | A few features work but don't add up to user flows | Little works |
| **Working software:** runs from a clean clone | 2.0 | README steps work first time on a fresh machine | Small missing steps | Needs help from the team to run | Doesn't run |
| **Working software:** code quality | 2.0 | Readable, consistent structure; no dead or duplicated agent-generated code; secrets out of the repo | Mostly clean, some clutter | Hard to follow; leftover junk | Unmaintainable |
| **Working software:** steady delivery | 2.0 | Working increments every sprint (visible in milestones and releases) | Most sprints deliver | Work bunched at the end | No visible increments |
| **Tests and CI:** meaningful tests | 2.5 | Tests cover acceptance criteria and real behaviour, including edge cases; no tests that test nothing | Good coverage with gaps | Few tests, or tests that don't check much | No tests |
| **Tests and CI:** CI on every PR | 1.5 | CI runs tests and lint on every PR and stays green; `main` protected | CI works, occasionally red for long | CI flaky or often skipped | No CI |
| **Tests and CI:** security hygiene | 1.0 | Secret scanning and dependency alerts handled; at least one security pass per sprint from Sprint 3 | Mostly handled | Alerts ignored | Secrets committed and left |
| **PR practice:** small, linked PRs | 1.5 | Small PRs that link issues ("Closes #N") and explain what and why | Mostly small and linked | Large, unlinked or undescribed PRs | Direct pushes to `main` |
| **Review practice:** human reviews | 2.0 | Every PR reviewed by a teammate who didn't write it, with substantive comments acted on | Most reviewed; some rubber stamps | Many unreviewed or rubber-stamped | No reviews |
| **PR practice:** agent use traced | 1.5 | Every agent-assisted PR names the tool and model and links its transcript; otherwise "written by hand" | A few missing | Many missing | Agent code merged with no transcripts |
| **Total (this page)** | **20** | | | | |
| Week 11 demo, graded on [its own page](/assignments/project-demo/) | 5 | | | | |
| **Project execution total** | **25** | | | | |

Each criterion is scored at one level: **Excellent** earns all its points, **Good** three quarters, **Developing** half, **Missing** none. Points are percentage points of the course grade. Story points and the sprint tracker's charts are not graded; the tracker helps everyone notice problems early.

**Team grade, individually adjusted.** Everyone on the team gets this score unless GitHub history (merged PRs, reviews, issues, commits) and the per-sprint peer check-ins show that a member's contribution was clearly below the team's. That member's score can be lowered. A member may be asked to explain any change they merged and its transcript; not being able to is an integrity concern (see the syllabus).

## How agents fit

- **Encouraged:** agents for planning, implementation, tests, review and security passes, within the course autonomy norm: weeks 1–4, approve every edit and run commands yourself; weeks 5–10, the agent may also run tests and git commands; from week 11, longer unattended runs inside the repo are fine.
- **Traced:** any agent session whose output is merged has its transcript in `transcripts/<YYYY-MM-DD>-<topic>.json` (`opencode session export <id>`, or your tool's export), linked from the PR. Read it for secrets before committing. Don't use `--sanitize`.
- **Never:** agents never push to `main`, merge pull requests, or handle secrets. No free model that keeps or trains on data, for team code. No passwords, keys, tokens or personal data in prompts.
- **Yourselves:** every merge is approved by a person who read the diff. You may be asked to explain any merged change, whoever typed it.

## Tips

- Protect `main` in Sprint 0 (PRs required, CI must pass) and most of the PR criteria take care of themselves.
- Read the agent's test diffs as carefully as its code: a changed expected value is the classic way a wrong implementation "passes".
- Keep PRs small enough to review in ten minutes.
- Use the Week 8 and Week 12 feedback: it tells you exactly what the final checkpoint will look for.
