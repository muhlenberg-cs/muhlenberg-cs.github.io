---
title: "Peer teaching"
description: "Teach the class one agent workflow or custom command your team built, with a one-page handout."
---

**Team · 3% of the course grade · Week 12 Tuesday or Week 14 Tuesday**

## What and why

Your team teaches the class one agent workflow or custom command it built and actually uses, well enough that another team can install it and run it the same day. Teaching a workflow makes you understand why it works; watching four teams teach gives everyone four tools to try. The optional [bonus quest](/quests/) (Teach the agent a chore) can be what you teach.

## Who

Team. Every member has a part: teaching, the live run, helping the audience install it, or answering questions.

## When

- **Week 12, Tuesday [DATE]:** teams 1–2. **Week 14, Tuesday [DATE]:** teams 3–4.
- **15 minutes per team:** about 12 minutes of teaching (including a live run) and 3 minutes of questions. If the session has time, a short hands-on try-out follows, in which the class installs it in a scratch clone and runs it.
- `docs/teaching.md` merged by the start of your session.

## What to hand in

1. **The workflow in your repo.** For example a custom command in `.opencode/commands/<name>.md`, an agent review or security-pass prompt your team runs on every PR, a test-first routine, or a standup or release-notes generator. It must be something your team really used during the project.
2. **A handout page, `docs/teaching.md`**, merged through a PR. One page:
    - what the workflow does and the problem it solves for your team;
    - how to install it in another repo (exact files and steps);
    - how to run it, with one example input and the output it produced;
    - what it gets wrong and how you check its output;
    - a link to one transcript of it in real use.
3. **The session itself:** what it does and why, the file, a live run, and its transcript.

## How it's graded

| Criterion | Points | Excellent | Good | Developing | Missing |
|:-----------------|------:|:-------------------|:-------------------|:-------------------|:-------------------|
| Real, useful workflow | 0.5 | Used by the team during the project, with evidence (PRs, transcripts); solves a real chore | Used, but evidence thin | Built for the presentation only | No workflow |
| Teaching and live run | 0.75 | Clear what, why and how; live run works and is explained step by step | Clear, live run has small issues | Hard to follow or no live run | Not presented |
| Others can use it | 0.75 | The audience can install and run it from the handout without help | Works with a little help | Install steps missing or broken | Can't be reused |
| Handout `docs/teaching.md` | 0.5 | All five parts, accurate and concise, transcript linked | One part missing or thin | Several parts missing | No handout |
| Timing | 0.25 | Within 15 minutes; every member has a part | Within a minute or two | More than two minutes over or under | Not presented |
| Questions | 0.25 | Direct, honest answers, including about limitations | Most answered well | Vague answers | Can't answer |
| **Total** | **3** | | | | |

Each criterion is scored at one level: **Excellent** earns all its points, **Good** three quarters, **Developing** half, **Missing** none. Points are percentage points of the course grade.

**Team grade, individually adjusted.** Everyone on the team gets this score unless GitHub history (merged PRs, reviews, issues) and the per-sprint peer check-ins show that a member's contribution was clearly below the team's. That member's score can be lowered.

## How agents fit

- **Encouraged:** the workflow is about agents, so use one: have it draft the command or prompt, then improve it by running it on real work. An agent can draft `docs/teaching.md` from your command file; you correct it.
- **Traced:** link at least one transcript of the workflow in real use, plus the transcript of building it if an agent helped.
- **Safety:** a workflow you hand to others must not need secrets, must not push to `main` or merge PRs, and must say what permissions it needs.
- **Yourselves:** teach and answer questions without agent-written notes. Explain why the prompt is worded the way it is.

## Tips

- Pick the chore your team does most often, or hates most.
- Test the install steps in a fresh clone of the course template before class, on a machine that isn't yours.
- Show a failure: when does your workflow give a wrong answer, and how do you notice?
- Keep the command short. A prompt you can read on one slide is easier to teach and to trust.
