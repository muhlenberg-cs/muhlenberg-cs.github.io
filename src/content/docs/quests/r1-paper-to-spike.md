---
title: "Quest R1: Paper to spike"
description: Ask the agent to plan paper A's core idea, mark what it got wrong, then build a time-boxed spike in your project.
---

**Weeks 4–5 · a pair from your team (not the pair that did Quest 4) · the spike is time-boxed to one week · due Week 5 Thursday**

Paper A, your seed paper, is the idea your project builds on. Agents summarize papers confidently and wrongly, and a small spike tells you cheaply whether the idea works in your code before you plan a sprint around it.

## Steps

1. **Plan from the paper.** Start a fresh session (`/new`) in the plan agent. Give it paper A's PDF and ask for an implementation plan for the paper's core idea in your project.
2. **Mark the plan.** Check the plan against the paper. Mark every claim it got wrong or made up, with the page or section that shows it. Keep the marked plan for the PR.
3. **Spike.** Build a time-boxed spike of the core idea in `spikes/`: one week at most. Read each diff before you approve it.
4. **Decide.** Merge the spike into the project, or close the PR with a note on what you learned. Update the element's status line in `docs/research.md` (`spiked`, or `dropped` and why).
5. Label the PR `quest:r1`, put the marked plan in it, and link the transcript.
6. Show the result at the Sprint 1 review.

## Done when

- [ ] The plan, with every wrong or made-up claim marked, is in the PR.
- [ ] The spike PR is merged, or closed with a note on what you learned.
- [ ] `docs/research.md` shows the spike's outcome, and you showed it at the Sprint 1 review.
