// @ts-check
import { defineConfig } from "astro/config"
import starlight from "@astrojs/starlight"
import starlightLinksValidator from "starlight-links-validator"

export default defineConfig({
  site: "https://muhlenberg-cs.github.io",
  integrations: [
    starlight({
      title: "CSI 370 · CUE",
      description: "Capstone software engineering with coding agents, Muhlenberg College, Spring 2027",
      logo: { src: "./src/assets/mulecode-app-icon.svg", alt: "" },
      favicon: "/favicon.svg",
      customCss: ["@fontsource/jetbrains-mono/400.css", "@fontsource/jetbrains-mono/700.css", "./src/styles/brand.css"],
      social: [{ icon: "github", label: "muhlenberg-cs on GitHub", href: "https://github.com/muhlenberg-cs" }],
      lastUpdated: true,
      plugins: [starlightLinksValidator()],
      sidebar: [
        {
          label: "Start here",
          items: [
            { label: "Before the first class", slug: "start" },
            { label: "1. GitHub", slug: "start/github" },
            { label: "2. Install opencode", slug: "start/install" },
            { label: "3. Pick a model", slug: "start/models" },
            { label: "4. Sign in to gh", slug: "start/gh" },
            { label: "5. Check it all works", slug: "start/check" },
          ],
        },
        { label: "Questions", slug: "faq" },
        { label: "Schedule", slug: "schedule" },
        {
          label: "Quests",
          items: [
            { label: "How quests work", slug: "quests" },
            { label: "1. Hello, agent", slug: "quests/1-hello-agent" },
            { label: "2. Sign the trail register", slug: "quests/2-trail-register" },
            { label: "3. AGENTS.md makeover", slug: "quests/3-agents-md" },
            { label: "4. Plan, then build", slug: "quests/4-plan-then-build" },
            { label: "5. Catch the agent", slug: "quests/5-catch-the-agent" },
            { label: "6. Model bake-off", slug: "quests/6-model-bake-off" },
            { label: "7. Review roulette", slug: "quests/7-review-roulette" },
            { label: "8. Trust no README", slug: "quests/8-trust-no-readme" },
            { label: "R1. Paper to spike", slug: "quests/r1-paper-to-spike" },
            { label: "R2. Reproduce one number", slug: "quests/r2-reproduce-one-number" },
            { label: "Bonus: Teach the agent a chore", slug: "quests/bonus-teach-a-chore" },
            { label: "Portfolio", slug: "quests/portfolio" },
          ],
        },
        {
          label: "Working with an agent",
          items: [
            { label: "Plan, build, and autonomy", slug: "agent/basics" },
            { label: "Transcripts", slug: "agent/transcripts" },
            { label: "Safety and privacy", slug: "agent/safety" },
            { label: "Troubleshooting", slug: "agent/troubleshooting" },
          ],
        },
        {
          label: "GitHub guide",
          items: [
            { label: "Git in one page", slug: "github/git" },
            { label: "The team flow", slug: "github/team-flow" },
            { label: "Reading CI", slug: "github/ci" },
            { label: "Sprints and the tracker", slug: "github/sprints" },
          ],
        },
        {
          label: "Assignments",
          items: [
            { label: "All assignments", slug: "assignments" },
            { label: "Idea submission", slug: "assignments/idea-submission" },
            { label: "Presentation 1: Idea pitch", slug: "assignments/idea-pitch" },
            { label: "Project proposal", slug: "assignments/proposal" },
            { label: "Paper review", slug: "assignments/paper-review" },
            { label: "Sprint reports and mid-semester report", slug: "assignments/sprint-reports" },
            { label: "Presentation 3: Technical", slug: "assignments/technical-presentation" },
            { label: "Project demo", slug: "assignments/project-demo" },
            { label: "Peer teaching", slug: "assignments/peer-teaching" },
            { label: "Poster", slug: "assignments/poster" },
            { label: "Final paper", slug: "assignments/final-paper" },
            { label: "Final presentation", slug: "assignments/final-presentation" },
            { label: "Project execution", slug: "assignments/project-execution" },
            { label: "Final portfolio", slug: "assignments/portfolio" },
            { label: "Participation and peer review", slug: "assignments/participation" },
          ],
        },
        { label: "Policies", slug: "policies" },
        { label: "Videos", slug: "videos" },
      ],
    }),
  ],
})
