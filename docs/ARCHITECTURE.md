# Architecture

FP&A Workbench uses the same architecture as the Excel hub (Formula Workbench).
What was copied and what changed is listed in [SHARED-CODE.md](SHARED-CODE.md).

## Stack and why

| Choice | Why |
|---|---|
| **Plain JavaScript, no framework** | The app was already written this way and works. A rewrite in React or similar would cost weeks and add risk with no visible benefit to learners. |
| **Vite** (build tool) | Bundles and minifies the code, installs libraries from npm instead of public CDNs, splits big libraries so they only download when needed, and gives a live-reload dev server. Standard, well documented, free. |
| **npm packages** for HyperFormula, ExcelJS, JSZip | Versions are pinned in `package-lock.json` and served from our own host, so the site doesn't break if a CDN is down or blocked at a workplace. |
| **Static hosting** (Cloudflare Pages recommended) | Free, fast worldwide, and allows commercial use. Its `functions/` folder covers the small server pieces payments will need. |

## How the page loads

1. `index.html` paints the header and menu shell.
2. `src/main.js` loads the CSS and app code (~100 KB gzipped).
3. The formula engine (~170 KB gzipped) loads next, then the router shows the page.
4. ExcelJS + JSZip (~285 KB gzipped) load only when someone downloads a workbook.

Routing uses the URL hash (`/#xlookup`), so any static host works with no
rewrite rules. See "Known limits" for the SEO trade-off.

## Module map

```
main.js ── engine/index.js ── engine/hyperformula-adapter.js   (formula library boundary)
        └─ ui/router.js ── ui/core.js            sheet grid, lesson page, home, sandbox, errors
                         ├─ ui/tools-pivot-chart-cf.js   PivotTable, chart, conditional formatting lessons
                         ├─ ui/tools-practice.js         validation, Goal Seek, scenarios, quizzes, progress
                         ├─ ui/paths-tour.js             learning paths, version badges, first-visit tour
                         ├─ ui/case-study.js             multi-step case studies
                         └─ builder/builder.js ── builder/templates.js, builder/xlsx-export.js, pro/pro-gate.js
content/index.js  (imported by the above) ── lessons-*.js in a fixed order
```

Content correctness is checked by `npm run check:content`, which enters every
model answer into the engine and fails on any error value.

## Two boundaries that matter for the business

- **Engine boundary** (`src/engine/`): nothing else imports HyperFormula. The
  Sheet interface the app relies on is documented at the top of
  `hyperformula-adapter.js`. Replacing the engine means writing one new adapter.
- **Pro boundary** (`src/pro/pro-gate.js`): `isPro()` and `requirePro()` are the
  only gate. Step 2 changes this file to ask the server instead of localStorage.

## Known limits (worth fixing before marketing)

- **Hash URLs aren't indexed well by Google.** Each lesson is a great search
  landing page ("XLOOKUP tutorial"), but `/#xlookup` is one page to a crawler.
  Moving to real paths (`/lessons/xlookup`) with pre-rendered HTML is the main
  SEO task before launch.
- Progress lives in one browser until accounts exist (the Progress page has a
  copy/paste code to move it).
- Google Fonts are loaded from Google. Self-hosting them is a small privacy win
  for EU visitors.
