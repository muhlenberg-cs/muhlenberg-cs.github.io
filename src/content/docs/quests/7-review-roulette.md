---
title: "Quest 7: Review roulette"
description: Your agent reviews another team's pull request, a human from your team reviews it too, and you compare.
---

**Weeks 10–11 · your team, paired with another team · about 60 minutes**

The instructor pairs teams and gives each team read access to its partner's repo.

## Steps

1. Pick one of the other team's open PRs (ask them which).
2. **Agent review.** Check out their branch. In the plan agent, ask for a review of the diff against `main`: bugs, missing tests, unclear code. Post the useful points as review comments on their PR. Say they came from an agent.
3. **Human review.** Someone on your team, who didn't see the agent's review, reviews the same PR by hand.
4. In **your own** repo, open an issue labeled `quest:7`: what the agent caught that the human missed, what the human caught that the agent missed, and anything the agent got wrong. Link the PR.

## Done when

- [ ] Review comments are on the other team's PR, marked as agent or human.
- [ ] Your `quest:7` issue has the comparison, and is closed.
