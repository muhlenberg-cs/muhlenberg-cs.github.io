---
title: "Quest 4: Plan, then build"
description: Have the plan agent plan a real story, review the plan as a team, then build it.
---

**Weeks 4–5 · a lead and a reviewer · about 90 minutes**

Agents are good at writing code and worse at choosing *what* to write. Reviewing a plan is cheaper than reviewing the wrong code.

## Steps

1. Pick one **Ready** story from your sprint (sized 3 or less). Where you can, make it a `research` issue: one that builds part of paper A.
2. **Plan.** In the plan agent, ask for a plan for that story: files to change, steps, and the test for each step. The plan agent can't write to your repo, so when the plan looks right, press Shift+Tab to build and say "save that plan to `plans/<story>.md`". Approve that one edit.
3. **Review the plan, not the code.** Open a PR with just the plan. The reviewer comments on it: is anything missing, wrong, or too big? Fix the plan and merge it.
4. **Build.** Switch to build and say "build plans/<story>.md". Read each diff.
5. Open the build PR with "Closes #N" for the story, label it `quest:4`, and link the plan and the transcript.

## Done when

- [ ] A merged plan PR, and a merged build PR that closes the story.
- [ ] The build PR says where the code differs from the plan, and why.
