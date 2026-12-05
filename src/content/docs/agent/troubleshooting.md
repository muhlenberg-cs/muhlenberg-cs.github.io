---
title: Troubleshooting
description: Fixes for the problems students hit most often with opencode, models, git and GitHub.
---

## `opencode: command not found`

Open a new terminal window: the installer changes your PATH, and old windows don't see it. On Windows, check that `npm install -g` finished without errors.

## `opencode --version` says 1.something

You have the old `opencode-ai` package. Remove it (`npm uninstall -g opencode-ai`), then follow [Install opencode](/start/install/).

## The model doesn't answer, or says you've hit a limit

Free models have daily limits and sometimes leave the free list. Run `opencode models`, switch to another zero-retention one with Ctrl+X M, or try later.

## The agent forgets what we were doing

Long sessions fill the model's memory, and it starts losing the beginning. Start fresh with `/new`, and give it a two-line summary of where you are. A session that long usually means the task is too big: split it into smaller issues.

## `git push` is rejected for `main`

That's on purpose: in course repos, `main` only changes through a pull request. Push a branch instead (`git push -u origin my-branch`) and open a PR with `gh pr create`.

## Merge conflict

Run `git status` to see which files conflict. Open each one, keep the right lines, delete the `<<<<<<<`, `=======` and `>>>>>>>` markers, then `git add` the file and `git commit`. If you're stuck, ask a teammate to look at it with you. That's what [Quest 2](/quests/2-trail-register/) practices.

## CI is red

See [Reading CI](/github/ci/).

## Still stuck?

Bring the exact error, and what you ran before it, to class.
