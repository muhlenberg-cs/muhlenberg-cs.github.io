---
title: Transcripts
description: Save the session behind any agent work you merge, link it from the pull request, and read it before you commit.
---

A **transcript** is the saved record of an agent session: your prompts, the agent's replies, the files it read and changed, and the commands it ran. When code that an agent wrote gets merged, its transcript goes in the repo and the pull request links it. Quests are graded partly on them, and the presentations ask you to walk through one.

## Saving one from opencode

```bash
opencode session list                      # newest first; copy the ID
opencode session export <id> > transcripts/2027-02-03-login-form.json
```

Name it `transcripts/<date>-<topic>.json`, and link it in the "Agent use" part of your pull request.

Don't use `--sanitize` for transcripts you hand in. It blanks out the whole conversation, so nobody can review it.

## From another tool

Claude Code, Codex, Cursor and Copilot can all export or copy a conversation. Save it as `transcripts/<date>-<topic>.md` and say which tool and model it came from.

## Read it before you commit it

A transcript holds every file the agent read and every command's output. If it contains a password, API key, token or anyone's personal data, don't commit it. Remove that part, or ask the instructor.

## What to look for when you read one

- **A claim with no action behind it.** "I ran the tests" with no test command anywhere in the session.
- **Edits you didn't expect.** Files changed that have nothing to do with the request.
- **Confident guesses.** An API or option that doesn't exist, used as if it does.
- **The fix that weakens a test** instead of fixing the code.
