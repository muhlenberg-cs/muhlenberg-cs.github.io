---
title: Questions
description: Plain answers to what students ask most about CSI 370 and MuleCode.
---

## Do I need to be good at coding?

You need to be able to read code and say whether it does what it should. mule writes a lot of it, but you decide what gets merged, and anyone on your team can be asked to explain any change. If reading code is where you're weakest, this course is a good place to fix that.

## Is it really free?

Yes. MuleCode and the model are free, and they run on your laptop, so there's no subscription and no per-token bill. The cost is your laptop's memory and some patience: see [the hardware note](/start/).

## Does my code leave my laptop?

Not through mule. The model runs locally in Ollama. Your code goes to GitHub when you push it, like any course project. Don't paste passwords, keys or tokens into prompts.

## My laptop is slow, or it doesn't have enough memory

Say so in week 1. Teams share capable machines, and loaners are available. The first answer after starting Ollama always takes a while; after that it's faster.

## Can I use ChatGPT, Claude, Copilot or something else?

Yes, if you say so. Name the tool in your pull request and attach its transcript, or describe what it produced. mule is the default because its icebergs show exactly what happened.

## What's an iceberg?

A saved trace of an agent session: what the model was told, every tool it used, every file it changed, and every permission you gave or refused. You link one from each pull request with agent work in it, and two graded reviews ask you to explain one. See [Icebergs](/mule/iceberg/).

## Why can't mule do everything from day one?

Because an agent that edits and runs commands on its own is fast at being wrong. You unlock more modes as you show you can judge its work. See [Modes and stages](/mule/modes/).

## What if mule breaks something?

On a Mac, the commands it runs can only write inside your project. Inside the project, git is your undo button: commit often and push. In `pair` it asks before every edit and command, so read before you say yes.

## What if mule is wrong?

It will be, sometimes, and confidently. Run the tests yourself, read the diff, and check the iceberg when something looks off. Finding the agent's mistakes is part of the work, not a failure. Say what it got wrong in your pull request.

## Something's broken. Who do I ask?

Try [Troubleshooting](/mule/troubleshooting/) first. Then bring the exact error message to class, or send it to the instructor.
