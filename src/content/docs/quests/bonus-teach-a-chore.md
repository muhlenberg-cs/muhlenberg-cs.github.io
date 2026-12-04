---
title: "Bonus: Teach the agent a chore"
description: Write a custom opencode command that automates a team chore, and demo it in peer teaching.
---

**Weeks 14–15 · whole team · optional · counts toward peer teaching**

opencode runs custom commands from Markdown files in `.opencode/commands/`. The file's body is the prompt, and `$ARGUMENTS` is whatever you type after the command.

```markdown
---
description: Draft today's standup from git and the sprint milestone
---
Read `git log --since=yesterday` and the open issues in the current `Sprint` milestone
(use `gh issue list`). Draft a standup for each person: done, next, blocked. $ARGUMENTS
```

Saved as `.opencode/commands/standup.md`, it runs as `/standup`.

1. Pick a chore your team repeats: a standup draft, release notes, a PR checklist, or "explain this file to a new teammate".
2. Write the command, try it on real work, and fix the prompt until the output is useful.
3. Open a PR labeled `quest:bonus`, and demo the command in peer teaching.
