---
title: "Quest 2: Sign the trail register"
description: Every teammate adds themselves to team.yml through a reviewed pull request, and two of you cause and fix a merge conflict.
---

**Week 2 · whole team · about 45 minutes · also your sign-up for the sprint tracker**

Your team repository has a `team.yml` file. The sprint tracker reads it to know who's on your team. Each of you adds yourself to it, through your own pull request, reviewed by someone else.

## Steps

1. **Each person:** make a branch, `add-<your-username>`.
2. Add yourself under `members:`. You can ask the agent to do it, but check its YAML:
   ```yaml
   members:
     - name: Ada Lovelace
       github: adalovelace
       role: review lead      # your role this sprint (see docs/SPRINTS.md)
       fun_fact: I once debugged a loom
   ```
3. Push and open a PR labeled `quest:2`. Ask a teammate to review it.
4. **Reviewers:** check the YAML, the username, and that the role is one from `docs/SPRINTS.md`. Approve, or request changes.
5. **The conflict, on purpose.** Two of you both change the `team:` line (the team name) in your branches. Merge one PR. The second now has a conflict. Resolve it together: `git pull origin main`, fix the file, commit, push. Then merge.
6. Merge every PR once it's approved and CI is green.

## Done when

- [ ] Every member is in `team.yml` on `main`, each through their own merged PR labeled `quest:2`.
- [ ] One PR shows a resolved merge conflict.
- [ ] The PR with the conflict has two or three sentences on how you resolved it.
