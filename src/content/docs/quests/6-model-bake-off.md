---
title: "Quest 6: Model bake-off"
description: Give the same small issue to two different models, compare what they produce, and merge the better one.
---

**Week 8 · a lead and a reviewer · about 90 minutes**

## Steps

1. Pick a small issue (size 1 or 2) with clear acceptance criteria.
2. Make two branches from `main`: `<issue>-model-a` and `<issue>-model-b`.
3. In each branch, give the same prompt to a different model: two free zero-retention models, or a free one vs a subscription. Save both transcripts.
4. Open two PRs. Fill in this table in each:

   | | Model A | Model B |
   |---|---|---|
   | Time to a passing result | | |
   | Lines changed | | |
   | Tests pass? | | |
   | Mistakes you had to fix | | |
   | Would you merge it as is? | | |

5. Merge the better one, labeled `quest:6`, and close the other with a comment saying why.

## Done when

- [ ] One merged PR and one closed one, both with transcripts and the table.
- [ ] The closing comment says what decided it.
