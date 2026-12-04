---
title: Sprints and the board
description: How your team runs two-week sprints with GitHub milestones, issues and a project board.
---

Teams run two-week sprints on GitHub. The full framework is `docs/SPRINTS.md` in your team repository. In short:

- **A sprint is a milestone** named `Sprint N`. Sprint 0 is weeks 1–3, then sprints 1–6 run two weeks each (week 9 is spring break).
- **Work items are issues:** stories, tasks, bugs and spikes, created from the repo's issue templates.
- **The board's lanes are** Backlog → Ready → In Progress → In Review → Done. At most two items In Progress per person.
- **Roles rotate each sprint:** trail boss, review lead, quality lead, demo lead (and docs lead in teams of five).
- **Each sprint starts** with planning on Tuesday and **ends** with a review and retro on the last Thursday. The sprint report (`sprints/sprint-N.md`) is due that night.

## The sprint tracker

Every night, a GitHub Action in your repo updates your team's **sprint progress**: a burn-down chart for the current sprint (points left each day against the ideal line), your velocity so far, and what each member merged, reviewed and closed. Find it on the `sprint-progress` branch of your repo, in `progress/index.md`.

It also flags things worth a look: an issue with no `size:` label (counted as 1 point), a PR merged without someone else's approval, a PR with agent work but no transcript, or someone with no merged PR or review this sprint.

- **You sign up** by adding yourself to `team.yml` in [Quest 2](/quests/2-trail-register/).
- **It isn't a grade.** It shows activity so problems surface early, not how good the work is. Points measure size, never effort.
- **It's private.** Your team sees your team's charts, and only the instructor sees all teams.

The chart is only as good as your board: size every issue, put it in the sprint's milestone, and close it when it's done.
