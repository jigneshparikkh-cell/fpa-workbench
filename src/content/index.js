/* All course content. Lesson order inside each category follows the order below. */
import {LESSONS_A} from "./lessons-foundations-variance.js";
import {LESSONS_B} from "./lessons-drivers-kpis.js";
import {LESSONS_C} from "./lessons-forecast-scenarios.js";
import {LESSONS_D} from "./lessons-cases.js";
import {LESSONS_E} from "./lessons-three-statement.js";
import {LESSONS_F} from "./lessons-board.js";
import {LESSONS_G} from "./lessons-month-end.js";
import {LESSONS_H} from "./lessons-interview.js";

export const CATS=[
  {id:"foundations", name:"FP&A foundations", blurb:"The SaaS P&L, margins and growth rates: the language every FP&A conversation uses."},
  {id:"variance", name:"Variance analysis", blurb:"Budget vs actual, favourable vs unfavourable, materiality and price-volume splits."},
  {id:"drivers", name:"Driver-based planning", blurb:"Build ARR, revenue and people costs from the operational drivers behind them."},
  {id:"kpis", name:"KPIs & unit economics", blurb:"Retention, CAC, payback, LTV, the Rule of 40 and the burn multiple."},
  {id:"forecast", name:"Budgeting & forecasting", blurb:"Growth-rate forecasts, seasonality phasing and rolling forecasts."},
  {id:"scenarios", name:"Scenario planning", blurb:"Scenario switches, break-even with Goal Seek, and base, upside and downside cases."},
  {id:"threestatement", name:"3-statement model", blurb:"Link the income statement, balance sheet and cash flow: deferred revenue, working capital, cash flow and runway."},
  {id:"board", name:"Board reporting", blurb:"KPI scorecards, revenue and EBITDA bridges, variance commentary and charts that answer the board's questions."},
  {id:"monthend", name:"Month-end simulation", blurb:"Close December at Cloudberry in four working days: check actuals, explain variances, reforecast and brief the CFO. An optional clock times each day."},
  {id:"interview", name:"Interview prep", blurb:"Timed cases modelled on real FP&A interviews: walk through a variance, link the statements, screen a SaaS company and make a hiring call. Then answer the follow-up questions out loud."},
  {id:"cases", name:"Case studies", blurb:"Multi-step projects at Cloudberry: a month-end variance pack, a full-year SaaS plan, a linked 3-statement model and a board pack."}
];

const order=CATS.map(c=>c.id);
export const LESSONS=[...LESSONS_A,...LESSONS_B,...LESSONS_C,...LESSONS_D,...LESSONS_E,...LESSONS_F,...LESSONS_G,...LESSONS_H]
  .map((l,i)=>[l,i]).sort((a,b)=>order.indexOf(a[0].cat)-order.indexOf(b[0].cat)||a[1]-b[1]).map(x=>x[0]);

/* Small live P&L on the home page. */
export const DEMO={data:[["Nov 2026","Budget","Actual","Variance"],["Subscriptions",780000,820000],["Services",70000,61000],["Cost of revenue",215000,228000],["Opex",665000,647000]],
  ex:{D2:"=C2-B2",D3:"=C3-B3",D4:"=B4-C4",D5:"=B5-C5"}};

export {QUIZZES} from "./quizzes.js";
export {COMPANY, ROADMAP} from "./company.js";
