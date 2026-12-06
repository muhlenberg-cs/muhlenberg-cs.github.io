---
title: "Sprint reports and mid-semester progress report"
description: "A report at the end of each sprint, drafted from the board and git history, and a mid-semester progress report."
---

**Team · 10% of the course grade (six sprint reports at 1.25% each = 7.5%; mid-semester report 2.5%) · Last Thursday of each sprint**

## What and why

At the end of every sprint your team writes a short report of what it planned, what it actually delivered, what got in the way, and what it will change. The report is drafted from the real record (the board, the milestone, the PRs and the transcripts), so it doubles as your retrospective. Halfway through the semester, the mid-semester progress report steps back further: how far you've come against your [proposal](/assignments/proposal/), what changed, and the plan for the rest.

## Who

Team. The sprint's **trail boss** submits the report; everyone writes and corrects their own lines.

## When

All due at 11:59 pm on the last Thursday of the sprint, after the in-class review and retro.

| Report | Due |
|---|---|
| Sprint 1 report | Week 5, Thursday [DATE] |
| Sprint 2 report **and mid-semester progress report** | Week 7, Thursday [DATE] |
| Sprint 3 report | Week 10, Thursday [DATE] |
| Sprint 4 report | Week 12, Thursday [DATE] |
| Sprint 5 report | Week 14, Thursday [DATE] |
| Sprint 6 report | Week 16, Thursday [DATE] |

Sprint 0 (weeks 1–3) has a checklist in `docs/SPRINTS.md` instead of a report. Reports are timestamped by their git commit.

## What to hand in

### Sprint report

- Copy `sprints/sprint-template.md` to `sprints/sprint-N.md`, fill it in, and merge it through a PR. Submit the link to the file on `main` in Canvas.
- Sections (from the template): dates, milestone and one-sentence sprint goal; roles; planned vs done (issue, owner, points, status, PR, transcript); what you shipped; blockers and risks; retrospective (what went well, what didn't and why, where the agent helped most and where it got it wrong, last sprint's action items, next sprint's action items with owners); contributions.
- **Research element status:** one line in every report, linking `docs/research.md`: where each borrowed element stands (planned, spiked, built, evaluated, or dropped and why).
- **Every claim links** to an issue, PR, commit or transcript. You may cite or paste from your team's sprint tracker report (the `sprint-progress` branch).

### Mid-semester progress report

`docs/midterm.md` in your team repo, merged through a PR, link submitted in Canvas. About two pages:

1. **Progress against the proposal:** which stories and sprint goals are done, with links; what the app can do now.
2. **What changed and why:** scope, architecture, tools or roles that differ from the proposal.
3. **Research status:** where the paper A element stands, from `docs/research.md`, with links to its issues and PRs, and the paper B method you'll use to evaluate the project.
4. **Risks:** the proposal's risks revisited (happened, retired, still open) and any new ones.
5. **Plan to the end:** what Sprints 3–6 will deliver, what the week 11 demo will show, and what you'll cut first if time runs short.
6. **Working with agents so far:** what works for your team, what doesn't, with one or two transcript links.

## How it's graded

### Sprint reports (1.25% each, 7.5% total)

Each report is scored with the rubric in `docs/SPRINTS.md`: six criteria, each scored 10, 8, 6 or 4 (0 if missing), for a total out of 60. The report's points are (score ÷ 60) × 1.25.

| Criterion | Excellent (10) | Good (8) | Satisfactory (6) | Poor (4) |
|:--------------|:-----------------|:-----------------|:-----------------|:-----------------|
| Sprint goal and plan | One clear goal; planned stories were Ready and sized | Goal clear; minor gaps in readiness | Goal vague or stories not Ready | No real goal or plan |
| Task breakdown and ownership | Every item owned and linked; roles recorded | Mostly owned and linked | Ownership unclear for several items | Board doesn't reflect the work |
| Delivery against Done | Done items truly meet the Definition of Done (tests, review, transcript); slips explained | Small gaps against Done | Several items "done" without tests or review | Little delivered, or Done ignored |
| Risks and blockers | Raised early and handled; dependencies tracked | Raised, mostly handled | Raised late | Not visible |
| Retrospective | Specific, evidence-linked, follows up last sprint's actions | Specific but thin on evidence | Generic | Missing or copy-pasted |
| Team contribution | Every member has merged work and reviews this sprint | One member light, and it's addressed | Clear imbalance, unaddressed | Work done by one or two people |

Story points are **never graded**: they measure size, not effort. The sprint tracker shows activity to help you notice problems early; it is not a grade by itself.

### Mid-semester progress report (2.5%)

| Criterion | Points | Excellent | Good | Developing | Missing |
|:-----------------|------:|:-------------------|:-------------------|:-------------------|:-------------------|
| Progress against the proposal | 0.75 | Every proposal promise accounted for, including the research element's status, with links to issues, PRs and the running app | Most promises covered, some without evidence | Vague progress claims | Missing |
| What changed and why | 0.5 | Each change explained with its reason | Changes listed, reasons thin | Changes hidden or unexplained | Missing |
| Risks | 0.5 | Proposal risks revisited; new risks with an action each | Risks listed without actions | Generic risks | Missing |
| Plan to the end | 0.5 | Realistic Sprint 3–6 plan, week 11 demo defined, a cut list | Plan present but optimistic or general | Unrealistic or vague | Missing |
| Working with agents | 0.25 | Specific lessons with transcript links | Lessons without evidence | Generic | Missing |
| **Total** | **2.5** | | | | |

Each criterion is scored at one level: **Excellent** earns all its points, **Good** three quarters, **Developing** half, **Missing** none. Points are percentage points of the course grade. Late reports follow the syllabus late policy.

**Team grade, individually adjusted.** Everyone on the team gets these scores unless GitHub history (merged PRs, reviews, issues) and the per-sprint peer check-ins show that a member's contribution was clearly below the team's. That member's score can be lowered. The private peer check-in form is due with each sprint report ([FORM LINK]).

## How agents fit

- **Encouraged:** have an agent draft the report or the retro from `git log`, the board and the tracker report. That's how the in-class retro starts.
- **Check:** agents invent sprint names, issue numbers, points and people. Each member corrects their own lines. Mark anything the agent inferred rather than read from GitHub as *(inferred)*, and remove the mark once a person has checked it.
- **Traced:** if an agent drafted the report, say so at the end of the file (tool and model). Code merged during the sprint follows the usual rule: transcript in `transcripts/`, linked from the PR.
- **Yourselves:** the retrospective's judgments (what went wrong, why, and what you'll change) are the team's own thinking. "Where the agent got it wrong" must point to a real transcript.

## Tips

- Keep the board honest during the sprint and the report almost writes itself.
- "The agent wrote tests that passed without checking anything (#31)" beats "testing was hard".
- Start each retro by checking off last sprint's action items.
- A slip explained is fine. A slip hidden costs points.
