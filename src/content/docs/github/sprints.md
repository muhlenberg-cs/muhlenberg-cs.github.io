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
- **Sprint review days** are a 5-minute review per team, live from `main`, then a 10-minute retro inside your team. **Other Thursdays end with a ship-it round:** each team shows one merged pull request in 60 seconds.
- **Research moves every sprint:** at least one issue labeled `research` should move a paper element forward, and `docs/research.md` keeps the map. Each sprint report has a research element status line.

## The sprint tracker

Every morning, a GitHub Action in your repo updates your team's **sprint progress**: a burn-down chart for each sprint (points left each day against the ideal line, with scope changes marked), your velocity so far, and flags worth a look:

- an issue with no `size:` label (counted as 1 point);
- a PR merged without approval from someone other than its author;
- a PR that says an agent was used but links no transcript;
- an issue still open in a finished sprint.

Open the `sprint-progress` branch of your team repo on GitHub to see it: `github.com/muhlenberg-cs/cue-2027-<team>/tree/sprint-progress`. Each run's summary in the Actions tab shows the current sprint too.

- **You sign up** by adding yourself to `team.yml` in [Quest 2](/quests/2-trail-register/).
- **It isn't a grade.** It shows activity so problems surface early, not how good the work is. Points measure size, never effort.
- **It's private.** Your team's report lists issues and pull requests with their owners and reviewers, just as GitHub does, but no per-person counts or comparisons. Those, and the quest grid, are only in the instructor's report.

The chart is only as good as your board: size every issue, put it in the sprint's milestone, and close it when it's done.
