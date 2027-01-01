# muhlenberg-cs.github.io

The public site for CSI 370 (CUE) at Muhlenberg College: setup guide, schedule, quests, agent and GitHub guides, and tutorial videos. Built with [Astro Starlight](https://starlight.astro.build) and deployed to GitHub Pages by `.github/workflows/deploy.yml` on every push to `main`.

```bash
npm install
npm run dev       # http://localhost:4321
npm run build     # also checks every internal link
```

- Pages: `src/content/docs/`. The sidebar is in `astro.config.mjs`.
- Decks and the syllabus PDF: `npm run sync` shows what would be copied from the course Drive folder, and `python3 scripts/sync-from-drive.py --copy` copies it. Open each new PDF before pushing: the site is public.
- Videos: `public/videos/<ID>.mp4` with `<ID>.vtt` captions. A page shows its video with `<TutorialVideo id="A1" title="…" />`, and until the file exists it shows a short placeholder.
- The course spec these pages follow is `course/COURSE-2027.md` in the instructor's course repo.

- CSI 240 schematic viewer: a standalone static page at `public/csi240/schematic/` (served at `/csi240/schematic/`, not in the Starlight sidebar). After editing it, run `node scripts/csi240-schematic/check-official.mjs` (all 28 official tests should pass) and bump the `?v=` numbers in `index.html` and `viewer.js` so browsers fetch the new files. `scripts/csi240-schematic/gen-official-tests.py <nand2tetris/projects>` rebuilds the bundled stubs and tests.
- First-Year Seminar: its own repository, [muhlenberg-cs/fys](https://github.com/muhlenberg-cs/fys), served at `/fys/`. Don't add a page or `public/` folder named `fys` here. The home page links to it.

Never commit student names, rosters or grades here.
