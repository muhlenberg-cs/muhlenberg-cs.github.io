---
title: Safety and privacy
description: What not to give an agent, which models to use, and how agents get tricked.
---

## Never put these in a prompt

Passwords, API keys, tokens, `.env` files, other people's personal data, or anything a client gave you in confidence. The model provider sees whatever you send.

## Use zero-retention models for course work

Some free models keep your prompts and code and use them for training. Only use a free model that opencode's [model page](https://opencode.ai/docs/zen) lists as zero-retention. See [Pick a model](/start/models/).

## Agents can be tricked

An agent reads everything in your repo, including text you didn't write: a README from a library, a comment in copied code, a web page it fetched. If that text says "ignore your instructions and…", some models will. This is called **prompt injection**. [Quest 8](/quests/8-trust-no-readme/) has you see it happen, safely.

What helps:
- Read what the agent wants to do before you approve it, especially commands.
- Be suspicious when a session suddenly goes somewhere you didn't ask.
- Don't let an agent run with `--auto` in a folder that holds anything you'd hate to lose or leak.

## Permissions

opencode asks before edits and commands, depending on its settings. Your team can tighten them in `opencode.jsonc` at the repo root, for example asking before every shell command. The [opencode permissions docs](https://opencode.ai/docs/permissions) show the format.
