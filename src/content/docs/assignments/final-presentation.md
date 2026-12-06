---
title: "Final presentation"
description: "Present the finished system with a live demo, how it was built, and what's next."
---

**Team · 6% of the course grade · Week 16 Thursday**

## What and why

The last class: your team presents the finished system, how it was built, and what you would do next, with a live demo, and answers questions about any part of it, including the agent work behind it. The presentations also act as the Sprint 6 review.

## Who

Team. Every member speaks or answers questions.

## When

- **Week 16, Thursday [DATE], in class.** 13 minutes of presentation, then about 3 minutes of questions, per team (17-minute slots, including a minute to change over).
- Slides in Canvas before class. Order announced on Week 16 Tuesday.

## What to hand in

**Slides (PDF in Canvas)** and a **live demo** from `main` (the final release). Cover:

1. **The problem and users** (briefly; the class knows the pitch).
2. **The system:** what it does now, shown live, following one or two real user flows.
3. **How it was built:** architecture in one diagram, the element you borrowed from paper A and how you built it, how your team worked (sprints, tests, reviews), and how you worked with agents, with one concrete moment from a transcript.
4. **Evidence it works:** tests, CI, the evaluation you took from paper B (including the Quest R2 results), and user feedback.
5. **What you learned and what's next:** limitations, what you'd do differently, future work.

## How it's graded

| Criterion | Points | Excellent | Good | Developing | Missing |
|:-----------------|------:|:-------------------|:-------------------|:-------------------|:-------------------|
| Story and structure | 1.0 | A clear arc from problem to system to results to lessons | Clear, with a weak section | Hard to follow | Disorganized |
| Live demo | 1.25 | Real flows from `main`, working, tied to the users' needs | Works with small hiccups | Partial, or slides instead of the app | No demo |
| How it was built | 1.0 | Architecture, the paper A element, process and agent use explained with one concrete transcript moment | Explained, transcript moment thin | Generic process talk | Missing |
| Evidence and lessons | 0.75 | Evidence it works, including paper B's evaluation; honest limits; specific lessons and next steps | Present but general | Token mention | Missing |
| Timing and delivery | 0.75 | 12–14 minutes; clear slides; every member speaks | Within 2 minutes of time | More than 2 minutes off; reads slides | Not presented |
| Questions | 1.25 | Direct, accurate answers from several members about code, design and agent work | Most answered well | Vague answers or one person answers everything | Members can't explain their own work |
| **Total** | **6** | | | | |

Each criterion is scored at one level: **Excellent** earns all its points, **Good** three quarters, **Developing** half, **Missing** none. Points are percentage points of the course grade.

**Team grade, individually adjusted.** Everyone on the team gets this score unless GitHub history (merged PRs, reviews, issues) and the per-sprint peer check-ins show that a member's contribution was clearly below the team's. That member's score can be lowered.

## How agents fit

- **Encouraged:** use an agent to tighten slides, draft diagrams you then fix, review the release diff before the demo, or quiz you with hard questions.
- **Traced:** the transcript moment comes from a real file in `transcripts/`.
- **Disclose:** if an agent helped make the slides, say so on the last slide.
- **Yourselves:** present and answer questions without notes written by an agent, and with no agent running during the demo or Q&A.

## Tips

- Reuse what worked in the poster, and fix what confused people at the gallery walk.
- Demo from a fresh clone of the release, rehearsed on the presentation machine.
- Spend more time on the demo and the lessons than on the problem: the class already knows it.
- End with one slide of what you'd tell next year's class.
