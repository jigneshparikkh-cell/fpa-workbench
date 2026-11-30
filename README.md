# FP&A Workbench

A hands-on FP&A learning site. Learners practise budgeting, forecasting,
variance analysis, SaaS metrics and scenario planning on live spreadsheets,
all at one fictional company: **Cloudberry Software**, a B2B SaaS business.

It is the second product in a family of learning sites. The first is
[Formula Workbench](https://github.com/jigneshparikkh-cell/formula-workbench),
the Excel hub. FP&A Workbench stands on its own: learners don't need the Excel
hub, but lessons link to it as an optional refresher.

**Now (v0.4):** 31 lessons, 4 case studies, a four-day month-end simulation and
4 timed interview cases across 11 tracks, 9 quizzes, 3 learning paths (beginner to advanced), a "Meet Cloudberry" page,
a daily challenge with a streak (`src/content/daily.js`), a commentary coach
(`src/coach/`, AI feedback is Pro and needs a grading service, see
[docs/AI-GRADING.md](docs/AI-GRADING.md)) and 2 Pro model templates. The full plan is in [docs/CURRICULUM.md](docs/CURRICULUM.md).

## Run it on your computer

You need [Node.js](https://nodejs.org) 20 or newer.

```bash
npm install          # once, downloads the libraries
npm run dev          # opens a local copy that reloads as you edit
npm run build        # makes the dist/ folder to upload to a host
npm run preview      # serves dist/ so you can check the built site
npm run check:content  # enters every model answer into the engine; fails on any error value
npm test             # clicks through the built site in a headless browser
```

## Where things live

| Folder | What's in it | Change it when you want to… |
|---|---|---|
| `src/content/` | Lessons, tracks, quizzes, the Cloudberry company facts and the roadmap (plain data) | add or edit lessons |
| `src/engine/` | The **only** code that talks to the formula library (shared with the Excel hub) | swap or license the engine |
| `src/ui/` | Pages: home, lessons, case studies, sandbox, tools, paths, progress, router | change how pages look or behave |
| `src/builder/` | Template Builder, its 2 FP&A templates, and the `.xlsx` writer | add templates |
| `src/pro/` | The **only** place that decides who has Pro | connect payments |
| `src/styles/` | All CSS (colours, light and dark mode) | restyle the site |
| `docs/` | Curriculum, shared-code notes, architecture, launch checklist, licensing | |

## Writing a lesson

Each lesson is one object in a `src/content/lessons-*.js` file. The fields:

- `id`, `cat` (track), `level` (`Beginner`, `Intermediate` or `Advanced`), `name`
- `sum`, `syntax` (the core idea or formula), `why` (why the CFO cares), `args` (key ideas), `tips`
- `data`, `put`, `ex` (the sheet, with worked examples in `ex`), `fmt` (`usd`, `pct`, `num`)
- `task: {text, ans, hint}`: `ans` maps each cell to a model formula. The site checks
  a learner's answer by recalculating, so any formula that gives the same results passes.
- `xl`: Excel hub lesson ids to offer as refreshers (see `src/ui/universe.js`)

Keep numbers consistent with `src/content/company.js`, and run
`npm run check:content` after editing: it prints every answer's result so the
numbers quoted in tips can be checked.

## Settings

See `.env.example`. `VITE_EXCEL_HUB_URL` turns Excel refresher names into links
once the Excel hub has a public address.

## Before you sell anything

Read [docs/LAUNCH.md](docs/LAUNCH.md). Two items are blockers:

1. **The Pro unlock is a testing switch**, not a paywall. Anyone can unlock it.
2. **HyperFormula is GPL-3.0.** Selling a closed product built on it needs a
   commercial licence or a different engine. See [docs/LICENSING.md](docs/LICENSING.md).
