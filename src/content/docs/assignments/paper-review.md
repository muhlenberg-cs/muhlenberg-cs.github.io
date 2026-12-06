---
title: "Paper review (paper A and paper B)"
description: "Two papers per team: a 6-minute lightning talk on the seed paper (A), an 8-minute talk on the evaluation paper (B), and a two-page evaluation plan."
---

**Team · 6% of the course grade (paper A talk 2%, paper B talk 2%, paper B review 2%) · Week 3 Tuesday, Week 7 Tuesday and Week 8 Tuesday**

## What and why

Your team reads two research papers closely, and each one has a job in your project. **Paper A, the seed paper,** gives you an idea, algorithm or design pattern to build on: it shapes what you build. **Paper B, the evaluation paper,** gives you an evaluation method (a metric, a benchmark, a small user-study protocol): it shapes how you show your project works. You present each paper to the class, and you write up paper B as a two-page review in the form of an evaluation plan. You practise reading research the way a reviewer does: what question it asks, how it answers it, whether the evidence holds up, and what it means for your own project. Both papers feed the related-work, design and evaluation sections of your final paper.

| | **Paper A: the seed paper** | **Paper B: the evaluation paper** |
|---|---|---|
| Job | An idea, algorithm or design pattern the project builds on | An evaluation method the project uses |
| Presented | Week 3 Tuesday: lightning talk, 6 min + 2 min questions | Week 7 Tuesday: talk, 8 min + 2 min questions |
| Written | The proposal's **Research element** section | The **paper B review** (2 pages), written as an evaluation plan |
| In the project | Sprint 1 issues labeled `research`; [Quest R1](/quests/r1-paper-to-spike/) (spike) | Sprint 3–4 evaluation issues labeled `research`; [Quest R2](/quests/r2-reproduce-one-number/) (reproduce one number) |

Track each borrowed element in `docs/research.md`: the element, the issues and PRs that build it, and its status (planned, spiked, built, evaluated, or dropped and why).

## Who

Team. Every member reads both papers in full, and every member speaks or answers questions in each talk.

## When

- **Week 1, Thursday [DATE]:** each [idea submission](/assignments/idea-submission/) names one candidate paper per idea, and the instructor brings a short list of papers for each idea cluster.
- **By Week 2, Thursday [DATE]:** your team chooses paper A, from the instructor's short list for your cluster or a paper you found yourselves (approved by the instructor).
- **Week 3, Tuesday [DATE], in class:** the paper A lightning talk. 6 minutes of talk and 2 minutes of questions per team. Slides in Canvas before class.
- **Week 3, Thursday [DATE]:** the [proposal](/assignments/proposal/) names what you borrow from paper A in its Research element section.
- **Week 6, Tuesday [DATE]:** send the instructor your choice of paper B.
- **Week 7, Tuesday [DATE], in class:** the paper B talk. 8 minutes of talk and 2 minutes of questions per team. Slides in Canvas before class.
- **Week 8, Tuesday [DATE], before class:** the paper B review, so Sprint 3 planning can use it.

## What to hand in

**Choose the papers.** Paper A comes from the instructor's short list for your idea cluster, or is a peer-reviewed paper your team found and the instructor approved. Paper B comes from the course paper list on Canvas, or is another peer-reviewed paper whose evaluation method fits your project, approved by the instructor. Each team presents different papers.

**1. Paper A slides (PDF in Canvas)** for a 6-minute lightning talk, covering:

- the paper's idea and why it matters;
- how the idea works: the algorithm, design or method, at the level you'd need to build it;
- the key finding, with the one figure or table that matters most;
- one limitation: what you'd question or what might not carry over to your project;
- **the element you'll borrow**: what it would look like in your project, and how you'll know it works.

**2. Paper B slides (PDF in Canvas)** for an 8-minute talk, covering:

- the research question and why it matters;
- the method: data, system or study design, and above all how the paper evaluates its claims;
- the key findings, with the one figure or table that matters most;
- strengths and limitations: what you'd believe and what you'd question;
- **the evaluation method you'll use** and how you'll apply it to your project.

**3. The paper B review, 2 pages (PDF in Canvas)**, written as an evaluation plan, ACM template recommended:

- **Summary** (about half a page): question, method, findings, in your own words.
- **Assessment of the method:** strengths, weaknesses, threats to validity, and whether the conclusions follow from the evidence.
- **Your evaluation plan:** what you'll measure in your project and with what metric, benchmark or protocol; on what data or with which users; what you'll compare against; what result would count as success; and which result from the paper you'll try to reproduce in Quest R2.
- **Questions from class:** the best question you got during the paper B talk, and your answer now.
- **Reference** to the paper in ACM style.

Sprint 3 planning turns the evaluation plan into issues labeled `research`.

## How it's graded

### Paper A lightning talk (2%)

| Criterion | Points | Excellent | Good | Developing | Missing |
|:-----------------|------:|:-------------------|:-------------------|:-------------------|:-------------------|
| Idea, method and findings | 0.75 | Accurate and clear; the audience could explain the idea afterwards | Accurate with minor gaps | Partly inaccurate or hard to follow | Missing |
| Critical assessment | 0.25 | A specific limitation, backed by the paper's own evidence | A limitation named but general | Summary only | None |
| The borrowed element | 0.5 | One specific element, what it looks like in your project, and how you'll know it works | Element named; how it fits is general | Vague connection | None |
| Timing and delivery | 0.25 | About 6 minutes of talk; clear slides; every member speaks | Within a minute of time; minor issues | More than a minute off; reads slides | Not presented |
| Questions | 0.25 | Direct, accurate answers from several members, about the paper itself | Most questions answered well | Vague answers, or one person answers everything | Can't answer basic questions |
| **Total** | **2** | | | | |

### Paper B talk (2%)

| Criterion | Points | Excellent | Good | Developing | Missing |
|:-----------------|------:|:-------------------|:-------------------|:-------------------|:-------------------|
| Question, method and findings | 0.5 | Accurate and clear, including how the paper evaluates its claims | Accurate with minor gaps | Partly inaccurate or hard to follow | Missing |
| Critical assessment | 0.5 | Specific strengths and limitations of the evaluation, backed by the paper's own evidence | Strengths and limits named but general | Mostly summary, little assessment | None |
| The method you'll use | 0.5 | A concrete evaluation method and how it applies to your project | A general connection | Vague | None |
| Timing and delivery | 0.25 | About 8 minutes of talk; clear slides; every member speaks | Within a minute of time; minor issues | More than a minute off; reads slides | Not presented |
| Questions | 0.25 | Direct, accurate answers from several members, about the paper itself | Most questions answered well | Vague answers, or one person answers everything | Can't answer basic questions |
| **Total** | **2** | | | | |

### Paper B review (2%)

| Criterion | Points | Excellent | Good | Developing | Missing |
|:-----------------|------:|:-------------------|:-------------------|:-------------------|:-------------------|
| Summary | 0.25 | Accurate, concise, in your own words | Accurate, a little long or close to the paper's wording | Inaccurate in places | Missing |
| Assessment of the method | 0.5 | Specific, evidence-based critique, including validity | Reasonable critique with thin evidence | Mostly opinion or summary | Missing |
| Evaluation plan | 0.75 | What you'll measure, how, against what, and what counts as success, all specific enough to become Sprint 3 issues; the R2 result named | Plan present; some parts general | Vague plan, or not tied to the paper's method | Missing |
| Class question | 0.25 | A real question from class, answered | Present but general | Vague | Missing |
| Writing and length | 0.25 | Two pages, clear, correct citation, AI use stated | Minor issues | Over length or many errors | Missing |
| **Total** | **2** | | | | |

Each criterion is scored at one level: **Excellent** earns all its points, **Good** three quarters, **Developing** half, **Missing** none. Points are percentage points of the course grade.

**Team grade, individually adjusted.** Everyone on the team gets this score unless GitHub history and the per-sprint peer check-ins show that a member's contribution was clearly below the team's. That member's score can be lowered.

## How agents fit

- **Encouraged:** ask an agent to explain a method or a statistical test you don't know, to quiz you on the paper, or to list questions a skeptical reviewer would ask. Turning the paper into a podcast (NotebookLM) to get started is fine.
- **Check:** agents summarize papers confidently and wrongly. Every claim on a slide or in the review must match the paper; quote page or section when it matters. Quest R1 makes this check its first step.
- **Disclose:** state in the review (and on the last slide of each talk) which tools you used and for what.
- **Yourselves:** read both papers in full. Present and answer questions without notes written by an agent, and with no agent running during Q&A. The assessment and the evaluation plan in the review are your own reasoning and your own wording.

## Tips

- Read each paper three times: abstract and figures; the whole thing; then the method and results again with a pen.
- One figure explained well beats ten figures skimmed.
- For paper A, ask "what is the smallest piece of this we could build in a week?" That piece is your Quest R1 spike.
- For paper B, "what would make you stop believing this result?" is the heart of the assessment, and the same question tests your own evaluation plan.
- Write down the questions you got in the paper B talk; the review asks for one.
