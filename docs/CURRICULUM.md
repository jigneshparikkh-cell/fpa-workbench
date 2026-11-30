# FP&A Workbench curriculum

**Audience:** beginners moving into FP&A and working analysts who want practice.
Learners are assumed to know basic Excel. Optional refresher links point to the
Excel hub; nothing requires it.

**One company throughout:** Cloudberry Software, a B2B SaaS company with
about $10M revenue, 610 customers and 85 staff (see `src/content/company.js`).
Every number in every lesson is Cloudberry's, so ideas connect: the November
budget vs actual in the variance lessons is the same month the case study closes.

**Levels:** each lesson is tagged Beginner, Intermediate or Advanced.

Legend: ✅ built in v0.1 · 🔜 planned

## 1. FP&A foundations
| Lesson | Level | Status |
|---|---|---|
| The SaaS P&L | Beginner | ✅ |
| Margins and % of revenue | Beginner | ✅ |
| Growth rates: YoY and CAGR | Beginner | ✅ |
| EBITDA and the walk from operating income | Beginner | 🔜 |
| What FP&A does: the planning calendar | Beginner | 🔜 |

## 2. Variance analysis
| Lesson | Level | Status |
|---|---|---|
| Budget vs actual | Beginner | ✅ |
| Favourable or unfavourable? | Beginner | ✅ |
| Which variances need a comment? (materiality) | Intermediate | ✅ |
| Price and volume variance | Advanced | ✅ |
| Writing variance commentary | Intermediate | 🔜 |
| Year-to-date and full-year variances | Intermediate | 🔜 |

## 3. Driver-based planning
| Lesson | Level | Status |
|---|---|---|
| The ARR bridge | Beginner | ✅ |
| Revenue from drivers | Beginner | ✅ |
| Headcount-driven costs | Intermediate | ✅ |
| Hiring plans with start months | Intermediate | 🔜 |
| Non-headcount opex drivers | Intermediate | 🔜 |

## 4. KPIs & unit economics
| Lesson | Level | Status |
|---|---|---|
| Churn, GRR and NRR | Intermediate | ✅ |
| CAC and payback period | Intermediate | ✅ |
| LTV and LTV:CAC | Intermediate | ✅ |
| Rule of 40 and burn multiple | Advanced | ✅ |
| Cohort retention tables | Advanced | 🔜 |

## 5. Budgeting & forecasting
| Lesson | Level | Status |
|---|---|---|
| Forecast with a growth rate | Beginner | ✅ |
| Spreading a budget with seasonality | Intermediate | ✅ |
| Rolling forecast: actuals + forecast | Intermediate | ✅ |
| Top-down vs bottom-up budgets | Beginner | 🔜 |
| Trend forecasts (FORECAST.LINEAR) | Intermediate | 🔜 |
| 12-month rolling window into next year | Advanced | 🔜 |

## 6. Scenario planning
| Lesson | Level | Status |
|---|---|---|
| A scenario switch (CHOOSE / INDEX) | Intermediate | ✅ |
| Break-even with Goal Seek | Intermediate | ✅ |
| Base, upside and downside cases (Scenario Manager) | Intermediate | ✅ |
| Two-way sensitivity tables | Advanced | 🔜 |

## 7. 3-statement model
| Lesson | Level | Status |
|---|---|---|
| How the three statements connect | Beginner | ✅ |
| Deferred revenue for annual billing | Intermediate | ✅ |
| Working capital: AR and AP days | Intermediate | ✅ |
| The indirect cash flow | Intermediate | ✅ |
| Cash runway | Beginner | ✅ |
| Monthly cash forecast | Advanced | 🔜 |

## 8. Board reporting
| Lesson | Level | Status |
|---|---|---|
| KPI scorecard with RAG status | Intermediate | ✅ |
| Revenue bridge | Intermediate | ✅ |
| EBITDA bridge, year over year | Intermediate | ✅ |
| Writing variance commentary | Intermediate | ✅ |
| Charts for the board | Beginner | ✅ |
| One-page board summary (quarter selector with INDEX/MATCH, trend arrows) | Advanced | ✅ |

## Case studies
| Case | Level | Status |
|---|---|---|
| Month-end variance pack (6 steps) | Intermediate | ✅ |
| Build the FY2027 SaaS plan (9 steps) | Advanced | ✅ |
| Link Cloudberry's three statements (6 steps) | Advanced | ✅ |
| Build the FY2026 board pack (5 steps) | Advanced | ✅ |

## 9. Month-end simulation
The December 2026 close in four working days. Each day starts from the numbers the
day before produced. An optional close clock times each day against a target
(15, 20, 20 and 15 minutes) and totals the whole close; it never blocks the learner.

| Day | Steps | Level | Status |
|---|---|---|---|
| Day 1: Load and check actuals (tie-out, find a double-posted journal, clean SUMIFS) | 5 | Intermediate | ✅ |
| Day 2: Variances and commentary (materiality, drafted sentences, full-year result) | 6 | Intermediate | ✅ |
| Day 3: Reforecast the next quarter (roll December actual into Q1 2027, gap to budget) | 6 | Advanced | ✅ |
| Day 4: Brief the CFO (headline numbers, biggest variance with INDEX/MATCH, KPI RAG, headline sentence) | 5 | Advanced | ✅ |

Key numbers: the GL is $26,000 over the trial balance until duplicate J-1210 is
excluded; December operating income $9,000 vs $2,000 budget; FY2026 operating income
$295,000 vs $242,000; Q1 2027 forecast gap about $12k, closed by new MRR of $33,000 a month.

## 10. Interview prep
Timed cases modelled on real FP&A interview exercises. Each has a target time (an
optional interview clock) and three follow-up questions with model answers, which
the learner reveals after answering out loud.

| Case | Steps | Target | Level |
|---|---|---|---|
| Walk me through this variance (signs, price vs volume, lead with the miss) | 5 | 12 min | Intermediate |
| Link the three statements, fast (incl. the "$10 of depreciation" question) | 4 | 15 min | Advanced |
| Screen a SaaS company's metrics (Fernway: growth, NRR, CAC, payback, LTV:CAC, verdict) | 5 | 15 min | Intermediate |
| Should we hire 10 more sales reps? (ramp, attainment, recommendation) | 4 | 15 min | Advanced |

Fernway is a second, fictional company used only in the screening case, so its
numbers don't need to match Cloudberry's.

## Practice features
- **Daily challenge** (`#daily`): one 5-minute task a day from a pool of 21 ("Fix it" or quick calc), with a streak, best streak and last-7-days view. Stored in the browser.
- **Commentary coach** (`#coach`): 5 variances with budget-owner notes. The learner writes the commentary. A free rubric check scores six criteria (size, direction, cause, timing vs permanent, next step, length). AI feedback is Pro and needs a grading service (docs/AI-GRADING.md).

## Learning paths
- **New to FP&A** (18 lessons): foundations to a first variance pack.
- **Working analyst fast track** (31): skips basics; materiality, price-volume, unit economics, scenarios, working capital and cash flow, board reporting, all four cases, the four-day month-end simulation and the four interview cases.
- **SaaS metrics** (7): ARR, retention, CAC, LTV, efficiency, the plan case.

## Pro templates ($24 one-time; bundle with the Excel hub $39)
- **Budget vs actual pack**: favourable variances, %, materiality flags, operating income, chart.
- **SaaS ARR plan**: 12-month driver-based plan with ARR bridge, revenue, gross profit, CAC, payback.

Planned: 3-statement model, headcount plan, board KPI pack.
