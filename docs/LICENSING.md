# Licensing notes (not legal advice)

| Library | Licence | OK to sell with? |
|---|---|---|
| HyperFormula 3.5.0 (formula engine) | GPL-3.0 **or** paid commercial licence | **Not as a closed product without a licence.** GPL requires that people who receive the software can get its full source under GPL. Serving the JavaScript to browsers counts as distributing it. |
| ExcelJS 4.4.0 | MIT | Yes, keep the licence notice |
| JSZip 3.10.1 | MIT (dual MIT/GPL, MIT chosen) | Yes, keep the licence notice |
| Vite, ESLint, Playwright | MIT / Apache-2.0 (development only, not shipped) | Yes |

## Options for the engine before selling Pro

1. **Buy a HyperFormula commercial licence** from Handsontable, then set
   `VITE_HF_LICENSE_KEY` in the host settings. Fastest; no code change.
2. **Swap the engine** for an MIT-licensed one (e.g. Formula.js-based) by
   writing a new adapter in `src/engine/`. Cheaper long-term, but several weeks
   of work and some lessons may need adjusting where function support differs.
3. **Open-source the whole site under GPL-3.0.** Legal, but anyone could copy it.

## Naming

Avoid "Excel" (a Microsoft trademark) in the product name and domain. Saying
the lessons teach skills that work in Microsoft Excel is generally fine.
