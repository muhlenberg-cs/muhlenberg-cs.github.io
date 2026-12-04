---
title: "Quest 5: Catch the agent"
description: Write tests first, let the agent implement, then find a place where it was confidently wrong.
---

**Weeks 6–7 · a lead and a reviewer · about 90 minutes · bonus point for the best catch in class**

## Steps

1. **Tests first.** Pick a behaviour from your sprint. Write failing tests for it, by hand or with the agent, and commit them before any implementation.
2. **Implement.** Ask the agent to make the tests pass *without changing the tests*.
3. **Hunt.** Find one place the agent was confidently wrong, for example: an API that doesn't exist, a claim that it ran something it didn't, a test it quietly weakened, or an edge case it missed. Can't find one? Plant a subtle bug and see whether the agent catches it when you ask it to review the diff.
4. Open a PR labeled `quest:5` with the tests, the code and the transcript. Write up **the catch**: what it said, what was actually true, and how you noticed.
5. Post your catch on the class "agent bloopers" board.

## Done when

- [ ] Tests landed before the implementation (it shows in the commit order).
- [ ] CI is green, and the PR has the catch written up.
