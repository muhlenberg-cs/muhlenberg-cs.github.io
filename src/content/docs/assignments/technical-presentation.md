---
title: "Presentation 3: Technical, with a transcript walk-through"
description: "Teach one technical part of your project in 8 minutes and walk through a real agent transcript behind it."
---

**Team · 4% of the course grade · Week 8 Thursday**

## What and why

Teach the class how **one or two core technical parts** of your project work: the concepts, the design decisions and the code, well enough that another team could rebuild or extend them. Inside the talk, walk through one real agent transcript behind that part: what you asked, what the agent did, what you changed, and why. Explaining your own system and the agent's work in it, out loud and under questions, is the skill this course is about.

## Who

Team. Some members may focus on preparing the technical content and others on delivery, but every member must understand the material well enough to answer questions about any part of it, including the transcript.

## When

- **Week 8, Thursday [DATE]:** all teams, in one session. Order announced in Week 7.
- 8 minutes of presentation, then 3 minutes of questions, and a minute to change over (12-minute slots).
- Slides in Canvas before class.

## What to hand in

**Slides (PDF in Canvas)**, plus the transcript file you walk through, committed in your repo under `transcripts/` and linked on a slide.

### What counts as "technical"

Pick one or two of these, not everything. Depth over breadth: with eight minutes, one is usually better.

- **Applications:** architecture (frontend/backend, APIs), data model or database design, a key algorithm or piece of logic.
- **Data-driven projects:** data collection and labelling, features and representation, model choice and why.
- **Systems and tools:** the core pipeline or workflow (use a flowchart), a hard implementation problem and how you solved it.

### Structure (8 minutes)

1. **Context (about 1 min).** The problem, and which component you'll focus on.
2. **Technical deep dive (4–5 min).** The concepts needed to understand it; short, highlighted code excerpts (not whole files; a tool like Ray.so makes them readable); how and why it works. Ask yourself: *what would someone need to know to rebuild this?*
3. **Transcript walk-through (about 2 min, inside the deep dive).** One agent session that produced part of this component:
    - what you asked, and what context the agent had (AGENTS.md, a spec, a plan);
    - the two or three steps that mattered: a command it ran, an edit you approved or rejected, a mistake it made;
    - how you checked the result, and what you changed afterwards.

    Show the steps from the transcript itself, not the whole log and not from memory.
4. **Demonstration (about 2 min).** The component working, tied explicitly to the concepts you explained. Show an edge case or a limitation.
5. **Wrap-up (under 1 min).** Key takeaways and what you'd improve.

## How it's graded

| Criterion | Points | Excellent | Good | Developing | Missing |
|:-----------------|------:|:-------------------|:-------------------|:-------------------|:-------------------|
| Focus and scope | 0.5 | One or two meaningful technical elements; focus held throughout | Relevant elements; focus drifts a little | Too broad or unclear focus | No technical focus |
| Technical depth and code | 0.75 | Concepts, design decisions and implementation explained; well-chosen code excerpts explained line by line where it matters | Solid, with minor gaps; code relevant but explanations thin in places | Surface-level; code shown but not explained | Missing or code dumps |
| Transcript walk-through | 0.75 | The key steps, the agent's context, your approvals and rejections, and how you verified the result, all shown from the transcript | Right steps shown; context or verification thin | Transcript shown but steps lack reasons, or miss the ones that mattered | Missing, or a raw log dump |
| Demonstration | 0.5 | Demo shows the component and connects directly to the explanation | Relevant demo, weak connection | Demo limited or unrelated | No demo |
| Clarity and organization | 0.5 | Easy to follow; the audience could learn from it | Mostly clear | Uneven, hard to follow in places | Disorganized |
| Timing | 0.25 | 7–9 minutes; smooth transitions | Within 2 minutes of time | More than 2 minutes over or under | Not presented |
| Questions | 0.75 | Several members answer directly and accurately, including about any step of the transcript | Most questions answered well | Vague answers, or one person answers everything | Members can't explain their own code or transcript |
| **Total** | **4** | | | | |

Each criterion is scored at one level: **Excellent** earns all its points, **Good** three quarters, **Developing** half, **Missing** none. Points are percentage points of the course grade. Each audience team asks at least one question; the instructor asks at least one about the transcript.

**Team grade, individually adjusted.** Everyone on the team gets this score unless GitHub history (merged PRs, reviews, issues) and the per-sprint peer check-ins show that a member's contribution was clearly below the team's. That member's score can be lowered. A member who can't explain a step of their own team's transcript when asked may also be scored lower on Questions.

## How agents fit

- **Encouraged:** ask an agent to explain unfamiliar parts of your own code, to suggest which excerpt best shows an idea, to draw a first architecture diagram you then fix, or to quiz you with the hardest questions it can think of.
- **Traced:** the walk-through uses a real saved transcript from `transcripts/` (`opencode session export <id> > transcripts/<date>-<topic>.json`, or your tool's export), not a re-created one. Don't use `--sanitize`; read the transcript for secrets before showing it.
- **Disclose:** if an agent helped make the slides, say so on the last slide.
- **Yourselves:** present and answer questions without notes written by an agent, and with no agent running during Q&A. "The agent wrote it" is never an answer.

## Tips

- Choose the component first, then find the transcript behind it. If no transcript exists for it, pick a different component.
- The best walk-throughs show a mistake: where the agent was confidently wrong and how you caught it.
- Pick excerpts of 5–15 lines. Highlight the line you're talking about.
- Rehearse the demo on the presentation machine. Have a screen recording as a fallback.
- Hand the clicker around: switching speakers at section boundaries keeps it smooth.
