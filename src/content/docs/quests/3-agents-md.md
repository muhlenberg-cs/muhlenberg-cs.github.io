---
title: "Quest 3: AGENTS.md makeover"
description: See how much an agent understands your repo with and without AGENTS.md, then write a good one.
---

**Week 3 · a lead and a reviewer · about 60 minutes**

`AGENTS.md` is the file every session reads first. Good context makes a bigger difference than a better model.

## Steps

1. **Before.** Move the template's placeholder out of the way (`git mv AGENTS.md AGENTS.template.md`), then in a fresh session (`/new`) ask: "Explain what this project does, how to run it, and how to run its tests." Save the answer.
2. **Draft.** Ask the agent to draft `AGENTS.md`: what the project is, how to run, test and lint it, the folder layout, and your conventions.
3. **Fix it by hand.** It will guess wrong somewhere. Correct it until every command in it actually works. Keep it under a page.
4. **After.** `/new`, then ask the same question again. Save the answer.
5. Delete `AGENTS.template.md`, then open a PR labeled `quest:3` with `AGENTS.md` and the transcript. In the description, put the before and after answers side by side, and say what changed.

## Done when

- [ ] `AGENTS.md` is merged, and every command in it works.
- [ ] The PR shows the before and after answers and what you corrected by hand.
