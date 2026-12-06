---
title: "Final paper"
description: "A 6–8 page ACM-format paper on the project, including how agents were used, with transcript evidence."
---

**Team · 7% of the course grade · Due Week 16 Tuesday, 11:59 pm**

## What and why

The final paper is a 6–8 page ACM-format paper about your project: what problem you tackled, what you built and why it's built that way, how you know it works, and what working with coding agents taught you, backed by your own transcripts. It is the lasting record of the project, and the piece you can show a graduate school or an employer.

## Who

Team. Write it together; every member should be able to defend every section.

## When

- **Due Week 16, Tuesday [DATE], 11:59 pm.**
- The poster feedback from Week 15 should shape it.

## What to hand in

1. **A PDF, 6–8 pages** (references and appendices don't count), made from the [ACM Conference Proceedings template](https://www.overleaf.com/latex/templates/acm-conference-proceedings-primary-article-template/wbvnghjbzwpc), uploaded to Canvas.
2. **The same PDF in the repo** at `docs/final-paper/final-paper.pdf` (with the `.tex` and `.bib` if you like), merged through a reviewed PR.

### Sections

1. **Abstract and introduction:** the problem, the users, and your contribution in one paragraph.
2. **Related work:** existing products and research, grown from your research log (`docs/related-work.md`) and including papers A and B, and how yours differs.
3. **Design:** architecture, data model and key decisions, with the alternatives you rejected and why. Report the element you borrowed from paper A: how you adapted it and where it ended up (its status in `docs/research.md`).
4. **Implementation:** the interesting parts: hard problems and how you solved them. Short code excerpts only where they help.
5. **Evaluation and testing:** how you know it works: tests and coverage of acceptance criteria, CI, any user testing or measurements, and what the results show. Report the evaluation method you took from paper B, its results, and the number you reproduced in Quest R2.
6. **How agents were used, and what that taught you:** your workflow (context, plans, autonomy, review), where agents helped and where they were confidently wrong, with **transcript evidence** (cite files in `transcripts/` and quote short excerpts). Include at least one concrete case where you caught an agent mistake.
7. **Limitations and future work:** what doesn't work, what you'd do with another semester.
8. **References** in ACM style, and an **AI use** statement.

## How it's graded

| Criterion | Points | Excellent | Good | Developing | Missing |
|:-----------------|------:|:-------------------|:-------------------|:-------------------|:-------------------|
| Problem and related work | 0.75 | Clear problem and contribution; related work analysed, not listed, grown from the research log | Clear, related work thin | Vague problem or little related work | Missing |
| Design | 1.0 | Architecture and key decisions explained with alternatives and reasons, including the paper A element | Design clear, reasons thin | Description without reasons | Missing |
| Implementation | 1.0 | The hard parts explained well enough to rebuild | Explained with gaps | Feature list rather than explanation | Missing |
| Evaluation and testing | 1.25 | Convincing evidence it works: tests mapped to acceptance criteria, CI, paper B's evaluation method, results interpreted honestly | Evidence present, interpretation thin | Claims with little evidence | Missing |
| Agent use with transcript evidence | 1.25 | Specific workflow and lessons, at least one caught mistake, all backed by cited transcripts | Specific, some lessons without evidence | Generic statements about AI | Missing |
| Limitations and future work | 0.75 | Honest, specific limitations and realistic next steps | Present but general | Token mention | Missing |
| Writing, format and references | 1.0 | ACM template, 6–8 pages, clear and correct; complete ACM references; AI use stated | Minor issues | Off-template, wrong length or many errors | Missing |
| **Total** | **7** | | | | |

Each criterion is scored at one level: **Excellent** earns all its points, **Good** three quarters, **Developing** half, **Missing** none. Points are percentage points of the course grade. Late work follows the syllabus late policy.

**Team grade, individually adjusted.** Everyone on the team gets this score unless GitHub history (merged PRs, reviews, issues) and the per-sprint peer check-ins show that a member's contribution was clearly below the team's. That member's score can be lowered.

## How agents fit

- **Encouraged:** agents can help you outline, find gaps in an argument, check that every claim has evidence, summarize your git history or test results as raw material, and fix LaTeX.
- **Check:** agents invent citations, numbers and transcript details. Every reference must be one you read; every number must come from your own repo, tests or tracker.
- **Traced:** end with an **AI use** statement (tools, models, what each helped with). The agent-use section cites real files in `transcripts/`.
- **Yourselves:** the ideas, the analysis and the final wording are the team's. Don't paste agent prose into the paper.

## Tips

- Start from the proposal, the mid-semester report and `docs/related-work.md`: much of the problem, related work and design is there, ready to be updated.
- Pick transcripts for section 6 as you go (keep a list from Sprint 3 on), not the night before.
- One good figure for the architecture and one for results are worth a page of text.
- Have a teammate who didn't write a section review it before merging.
