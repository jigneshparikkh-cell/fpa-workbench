/* Cloudberry Software: the fictional company used in every lesson.
   Keep numbers here consistent with the lessons that quote them. */
export const COMPANY={
  name:"Cloudberry Software",
  short:"Cloudberry",
  pitch:"A B2B SaaS company that sells Cloudberry Insights, an analytics dashboard for mid-sized retailers, on annual subscriptions.",
  facts:[
    ["Business model","Annual subscriptions billed up front, recognised monthly. A small services team does onboarding."],
    ["Plans","Starter ($6,000 a year), Growth ($18,000 a year) and Enterprise ($60,000 a year)."],
    ["Size","About 610 customers, 85 employees, ARR of $9.6M at the start of FY2026."],
    ["Fiscal year","January to December. The current year is FY2026; budgets are in for every month."],
    ["Stage","Growing about 25% a year and close to break-even. The board watches growth, burn and net revenue retention."],
    ["Your role","You've just joined the FP&A team. The CFO wants clear numbers, fast answers and a short story behind every variance."]
  ],
  pnl2025:[
    ["Subscription revenue",9200000],["Services revenue",800000],["Total revenue",10000000],
    ["Cost of revenue",2600000],["Gross profit",7400000],
    ["Sales & marketing",3900000],["Research & development",2700000],["General & admin",1300000],
    ["Operating income",-500000]
  ]
};

/* Tracks that are planned but not built yet. Shown on the home page. */
export const ROADMAP=[
  {name:"3-statement model",blurb:"Link the P&L, balance sheet and cash flow. Working capital, deferred revenue and the cash runway.",items:["How the three statements connect","Deferred revenue for annual billing","Working capital: AR and AP days","Indirect cash flow","Cash runway"]},
  {name:"Board reporting",blurb:"Turn the numbers into a board pack: KPI scorecards, revenue and EBITDA bridges, and commentary that answers 'so what?'.",items:["KPI scorecard","Revenue bridge","EBITDA bridge","Writing variance commentary","One-page board summary"]},
  {name:"Month-end simulation",blurb:"A timed month-end close at Cloudberry: load actuals, run the variance pack, update the forecast and brief the CFO.",items:["Day 1: load and check actuals","Day 2: variances and commentary","Day 3: reforecast","Day 4: CFO briefing"]}
];
