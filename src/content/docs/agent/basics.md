---
title: Working with an agent
description: How opencode's plan and build agents work, what to approve, and how much to let the agent do as the semester goes on.
---

Start opencode inside your project folder:

```bash
opencode
```

## Two agents: plan and build

| Agent | What it does | Use it when |
|---|---|---|
| **plan** | Reads your code, asks questions and writes a plan. It doesn't edit your project files: it keeps its plans in opencode's own folder, so ask build to save one into `plans/` if you want it in the repo. | You're starting something, or you're not sure how it should work |
| **build** (the default) | Edits files and runs commands, asking first when its permissions say to | You know what you want and have a plan you agree with |

**Shift+Tab** switches between them. A good rhythm: plan, read and fix the plan, then switch to build and say "build the plan".

## Handy commands

| Type | To |
|---|---|
| Ctrl+X M | Switch model (or Ctrl+P → Switch model) |
| `/new` | Start a fresh session (a clean memory) |
| `/undo`, `/redo` | Roll back, or redo, the agent's last change |
| `!git status` | Run a command yourself without leaving opencode |
| `opencode run "…"` | Ask one thing from the terminal, without opening the app |

## How much to let it do

Your repo's `opencode.jsonc` sets how much the build agent may do without asking. It starts strict: ask before every edit and every command. The agent will do more on its own as the semester goes on, and you loosen the file to match:

| Weeks | Norm |
|---|---|
| 1–4 | Approve every edit after reading the diff. Run tests and git commands yourself. |
| 5–10 (from Sprint 1) | The agent may run tests and local git commands (status, diff, add, commit): add `allow` rules for those after the shell rule, for example `{ "action": "shell", "resource": "git status *", "effect": "allow" }`. The last matching rule wins. You still read every diff before you push. |
| 11–16 | Longer runs on their own inside your repo are fine, for example `opencode run` in a separate branch. Review the result as you would a teammate's PR. |

`opencode debug agents` shows the rules each agent actually ends up with, if you want to check.

Always, in every week:
- Agents never push to `main`, merge a pull request, or touch secrets. People do that.
- Don't use the `--auto` flag, which approves everything, before week 11. Even then, only use it in a branch.
- You're responsible for anything you merge, whoever wrote it.

## AGENTS.md

opencode reads `AGENTS.md` at the top of your repo in every session. It's where your team writes how to run, test and lint the project, and your conventions. [Quest 3](/quests/3-agents-md/) has you write yours. Keep it short, and keep it true.
