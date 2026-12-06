---
title: "Project proposal"
description: "A 2–4 page ACM-format plan: problem, users, the research element from your seed paper, stories, scope, architecture, risks and license."
---

**Team · 5% of the course grade · Due Week 3 Thursday, 11:59 pm**

## What and why

The proposal is your team's plan for the semester, written as a short ACM-format paper. It turns the pitch into decisions: the problem and users, what you borrow from your seed paper, the first user stories, what is in and out of scope, a first architecture, the risks, and the license. It is also the baseline the [mid-semester progress report](/assignments/sprint-reports/) measures you against, so make promises you can check.

## Who

Team. Write it together; every member should be able to explain every section.

## When

- **Week 3, Tuesday [DATE]:** specs and proposal writing in class.
- **Due Week 3, Thursday [DATE], 11:59 pm.**

## What to hand in

1. **A PDF, 2–4 pages** (references don't count), made from the [ACM Conference Proceedings template](https://www.overleaf.com/latex/templates/acm-conference-proceedings-primary-article-template/wbvnghjbzwpc) on Overleaf, uploaded to Canvas.
2. **The same PDF in your team repo** at `docs/proposal/proposal.pdf` (add the `.tex` and `.bib` too if you like), merged through a PR that a teammate reviewed.

### Sections

1. **Title and abstract.** A specific title; a 150–200 word abstract: problem, solution, expected outcome.
2. **Problem and users.** Background, who has the problem, and why it matters. What did you learn from talking to a user?
3. **Related work.** At least three existing products, systems or papers, and the gap your project fills.
4. **Research element.** What your team borrows from paper A, your seed paper (see the [paper review](/assignments/paper-review/)): the idea, algorithm or design pattern, where it goes in your architecture, and how you'll know it works (a test, a measurement or a comparison). Start `docs/research.md` with the element and its status, `planned`.
5. **User stories and scope.** Five or more user stories with acceptance criteria ("As a … I want … so that …"). A clear **in scope / out of scope** list, and what the week 11 demo will show.
6. **Architecture diagram.** A diagram of the main parts and how data flows between them, plus the languages, frameworks, data and services you'll use. Excalidraw is fine.
7. **Risks.** The three biggest risks (technical, data, people, time) and how you'll find out early whether each one is real.
8. **Plan and roles.** What each sprint aims to deliver (Sprints 1–6), and who leads what at the start.
9. **License and ownership.** The license you chose and why (see below).
10. **Links.** The first spec in `specs/`, your `AGENTS.md`, `docs/research.md`, and the repo.
11. **References** in ACM style.

### Choosing a license

The project is the joint work of the whole team: nobody may use it alone after the course without written permission from every contributor, and work a member contributed stays part of the project if they leave. Pick one license, add it as `LICENSE` in the repo, and explain the choice in a few sentences:

- **MIT** (permissive): anyone may use, change and redistribute it, even commercially, with credit. Good for projects meant to be reused.
- **GPL** (copyleft): others may use and change it only if they keep their changes open source too.
- **Apache 2.0** (permissive, with a patent grant): like MIT, with extra patent protection.
- **No public license** (private or internal use): the code stays within the team and the college; it can't be shared without team approval.

Every member also signs the project licensing and ownership agreement (form linked on Canvas) before the proposal is due.

## How it's graded

| Criterion | Points | Excellent | Good | Developing | Missing |
|:-----------------|------:|:-------------------|:-------------------|:-------------------|:-------------------|
| Problem, users and abstract | 0.75 | Specific problem and users, with evidence; abstract summarizes problem, solution and outcome | Clear, with minor gaps | Vague problem or users; weak abstract | Missing |
| Related work and research element | 0.75 | Three or more relevant works, analysed; a clear gap your project fills; the paper A element named, with where it goes and how you'll know it works | Three works, summarized more than analysed; research element general | Fewer than three, no gap identified, or research element vague | Missing |
| User stories and scope | 0.75 | Five or more stories with testable acceptance criteria; clear in/out of scope; week 11 demo defined | Stories present; some criteria not testable | Few stories or scope unclear | Missing |
| Architecture and approach | 1.0 | Clear diagram; parts, data flow and technologies justified; technical challenges named | Diagram and stack present; some choices unexplained | Sketchy or inconsistent with the stories | Missing |
| Risks, plan and roles | 0.75 | Real risks, each with an early test; a sprint-by-sprint plan; balanced roles | Risks and plan present but general | Generic risks or an unrealistic plan | Missing |
| License and repo links | 0.5 | License chosen and justified, `LICENSE` in the repo; spec and `AGENTS.md` linked and real | License chosen; one link missing | License named without reasons; links missing | Missing |
| Writing, format and references | 0.5 | ACM template, 2–4 pages, clear and correct; ACM-style references; AI use stated | Minor format or writing issues | Off-template, over length, or many errors | Missing |
| **Total** | **5** | | | | |

Each criterion is scored at one level: **Excellent** earns all its points, **Good** three quarters, **Developing** half, **Missing** none. Points are percentage points of the course grade. Late work follows the syllabus late policy.

**Team grade, individually adjusted.** Everyone on the team gets this score unless GitHub history (merged PRs, reviews, issues) and the per-sprint peer check-ins show that a member's contribution was clearly below the team's. That member's score can be lowered.

## How agents fit

- **Encouraged:** ask an agent to critique your user stories (are the acceptance criteria testable?), to look for risks you missed, to draft a first spec in `specs/` that you then edit, or to fix LaTeX errors.
- **Check:** agents invent papers and citations. Every reference must be one you opened and read.
- **Traced:** end the paper with a short **AI use** statement: the tool, the model, and what it helped with. Specs or code that an agent wrote in the repo follow the usual rule: transcript in `transcripts/`, linked from the PR.
- **Yourselves:** the ideas, the analysis and the final wording are the team's. Don't paste agent prose into the proposal.

## Tips

- Use the pitch feedback: every question the class asked should have an answer somewhere in the proposal.
- Write the stories first. Scope, architecture and plan all follow from them.
- Keep the week 11 demo honest and small; you'll be held to it.
- Citations: in Google Scholar, turn on *Settings → Bibliography manager → Show links to import citations into BibTeX*, click **Import into BibTeX** under a result, paste it into your `.bib` file, and cite with `\cite{key}`.
- Commit the proposal to the repo through a PR like any other change. A teammate reviews it.
