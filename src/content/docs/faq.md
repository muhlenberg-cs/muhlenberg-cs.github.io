---
title: Questions
description: Plain answers to what students ask most about CSI 370 and working with coding agents.
---

## Do I need to be good at coding?

You need to be able to read code and judge whether it does what it should. Agents write a lot of it, but you decide what gets merged, and anyone on your team can be asked to explain any change. If reading code is where you're weakest, this course is a good place to fix that.

## Is it free?

Yes. opencode is open source, and its free models cost nothing and need no account. If you already pay for Claude, ChatGPT or Copilot you can use that instead. Don't buy anything for this course.

## Does my code leave my laptop?

Yes: the model runs in the cloud, so your prompts and the code the agent reads go to the model's provider. That's why course work only uses [zero-retention models](/start/models/), whose providers don't keep or train on it, and why secrets never go in a prompt.

## Can I use Claude Code, Codex, Cursor or Copilot?

Yes. Say which tool and model you used in your pull request, and save its transcript. opencode is the default because it's free and open, and the studio demos use it.

## What's a transcript, and why hand it in?

The saved record of an agent session: what you asked, what it read, changed and ran. It shows how the work was done, not just the result, and it's how you show you understand code you didn't type. See [Transcripts](/agent/transcripts/).

## How much time do the quests take?

About 60 to 90 minutes each, roughly one every two weeks, and most of them move your own project forward. See [Quests](/quests/).

## Is the sprint tracker grading me?

No. It shows your team's burn-down and flags like unreviewed merges, so problems surface early. It feeds conversations, not grades. Your team sees its own charts and issue list; only the instructor sees per-person counts and all teams.

## What if the agent breaks something?

Git is your undo button: commit often and push your branch. `/undo` rolls back the agent's last change, and `main` can only change through a reviewed pull request.

## What if the agent is wrong?

It will be, sometimes, and confidently. Run the tests yourself, read the diff, and read the transcript when something looks off. Finding the agent's mistakes is part of the work, not a failure. Say what it got wrong in your pull request.

## Something's broken. Who do I ask?

Try [Troubleshooting](/agent/troubleshooting/) first. Then bring the exact error message to class, or send it to the instructor.
