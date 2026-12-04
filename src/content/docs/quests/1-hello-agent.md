---
title: "Quest 1: Hello, agent"
description: Fix a bug in a tiny Python project with opencode, add a test, and open your first pull request.
---

**Week 1 · on your own · about 60 minutes**

Your repository `first-trail-<username>` holds a tiny Python program that plans a hiking trip. One function has a bug, and one test catches it. Fix it with an agent, add a test of your own, and hand it in as a pull request.

## Steps

1. **Clone it** and make a branch. Don't work on `main`.
   ```bash
   git clone https://github.com/muhlenberg-cs/first-trail-<username>.git
   cd first-trail-<username>
   git switch -c fix-days-needed
   ```
2. **Run the tests** and watch one fail:
   ```bash
   python3 -m pip install -r requirements.txt
   python3 -m pytest
   ```
3. **Plan first.** Start `opencode`, press **Shift+Tab** to switch to the plan agent, paste the failing test output, and ask what's wrong and how to fix it. Read the plan. Is it right?
4. **Then build.** Shift+Tab back to build and ask it to make the fix. Read each diff before you approve it.
5. **Check it yourself:** run `python3 -m pytest` again. All tests should pass.
6. **Add a test** for a case the starter tests miss. Write it yourself or with the agent, but make sure it would have failed before the fix.
7. **Save the transcript** ([how](/agent/transcripts/)) into `transcripts/`.
8. **Commit, push, open a PR:**
   ```bash
   git add -A
   git commit -m "Fix days_needed rounding and add a test"
   git push -u origin fix-days-needed
   gh pr create --fill
   ```
   In the PR description, write three or four sentences: what the agent got right, what it got wrong or missed, and how you checked.

## Done when

- [ ] The PR's tests pass (the "Grade" check is green).
- [ ] There's a new test, and a transcript in `transcripts/`.
- [ ] The PR description has your reflection.
