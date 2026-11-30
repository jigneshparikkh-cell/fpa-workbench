# Code shared with the Excel hub

FP&A Workbench started as a copy of
[formula-workbench](https://github.com/jigneshparikkh-cell/formula-workbench)
at commit `5a6f8f2` (2026-11-27). The plan is "separate products on the
outside, shared parts underneath". For now the shared parts are **copied**;
once both products are stable they should move into one shared package so a
fix lands in both.

## Copied as-is (keep in sync with the Excel hub)

| File | What it does |
|---|---|
| `src/engine/hyperformula-adapter.js`, `src/engine/index.js` | Formula engine boundary |
| `src/builder/xlsx-export.js` | `.xlsx` writer (ExcelJS + JSZip) |
| `src/ui/tools-pivot-chart-cf.js` | PivotTable, chart and conditional-formatting tools (used for charts) |

## Copied and adapted

| File | What changed |
|---|---|
| `src/ui/core.js` | Home page, sandbox data, "Key ideas" heading, Excel refresher links, topic chips |
| `src/ui/paths-tour.js` | Level badges instead of Excel version badges; FP&A learning paths; per-lesson `help` |
| `src/ui/tools-practice.js` | Goal Seek and Scenario Manager success messages come from the lesson |
| `src/ui/router.js` | `#company` page; nav highlighting tolerates missing links |
| `src/builder/templates.js`, `builder.js` | FP&A templates |
| `src/styles/app.css` | Blue accent so the two products look related but distinct |
| Storage keys | `fw.*` became `fp.*`, progress codes start `FP1:`, so both sites can share a domain |

## New in FP&A Workbench

`src/content/*` (all content), `src/ui/company.js` (Meet Cloudberry),
`src/ui/universe.js` (links to sister products), `tests/answers.mjs`.

## Moving to a shared package later

1. Create a `workbench-core` package (or a monorepo with `packages/core`)
   holding the engine, sheet grid, checking, quizzes, progress and `.xlsx` export.
2. Make the product-specific parts (home page, badges, paths, templates)
   plug-ins that each site passes in.
3. Point both sites at the package. Single sign-in and a bundle price become
   easy once accounts exist, because both sites already use the same progress format.
