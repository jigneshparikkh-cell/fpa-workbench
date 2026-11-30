/* Daily FP&A challenges: one short task a day, picked by date, about 5 minutes each.
   Same shape as a lesson (data / put / ex / fmt / task). "Fix it" challenges ship a broken
   formula in `put` inside the task cell: the learner replaces it.
   Numbers are Cloudberry's, so they match the lessons. Add new ones at the END of the list:
   the day-to-challenge mapping is (days since 1 Jan 2026) mod the list length. */
import {fill} from "./helpers.js";

export const DAILY=[
{id:"d-margin-fix",type:"Fix it",name:"The margin that's too good",
 sum:"The November gross margin says 286%. Nobody's that profitable. Fix B5.",
 data:[["November 2026","$"],["Revenue",881000],["Cost of revenue",228000],["Gross profit"],["Gross margin"]],ex:{B4:"=B2-B3"},put:{B5:"=B4/B3"},
 fmt:{B2:"usd",B3:"usd",B4:"usd",B5:"pct"},task:{text:"Replace the formula in B5 so it shows gross margin: gross profit as a share of revenue.",ans:{B5:"=B4/B2"},hint:"Margin is always divided by revenue (B2), not by cost."},
 explain:"74.1% is right. Dividing by cost gives a markup, which is a different (and much bigger) number. Check the denominator first when a margin looks odd."},

{id:"d-yoy",type:"Quick calc",name:"How fast did we grow?",
 sum:"Cloudberry's revenue went from $10.0M in FY2025 to $12.5M in FY2026.",
 data:[["Year","Revenue"],["FY2025",10000000],["FY2026",12500000],["YoY growth"]],fmt:{B2:"usd",B3:"usd",B4:"pct"},
 task:{text:"In B4, work out year-over-year growth.",ans:{B4:"=B3/B2-1"},hint:"New ÷ old − 1."},
 explain:"25%. Writing it as new ÷ old − 1 keeps the sign right when revenue falls, too."},

{id:"d-cost-sign",type:"Fix it",name:"Overspend shown as good news",
 sum:"Marketing spent more than budget, yet the variance shows +$7,000. On a favourable-is-positive pack, that's backwards.",
 data:[["December 2026","Budget","Actual","Fav / (Unfav)"],["Sales & marketing",345000,352000]],put:{D2:"=C2-B2"},fmt:{B:"usd",C:"usd",D:"usd"},
 task:{text:"Fix D2 so an overspend on a cost line shows as negative.",ans:{D2:"=B2-C2"},hint:"For costs, favourable means budget minus actual."},
 explain:"−$7,000. Revenue variances are actual − budget; cost variances are budget − actual. Mixing them up flips the story."},

{id:"d-cac",type:"Quick calc",name:"What does a customer cost?",
 sum:"Sales & marketing spent $1.2M last quarter and won 75 new customers.",
 data:[["Q4 FY2026",""],["S&M spend",1200000],["New customers",75],["CAC"]],fmt:{B2:"usd",B4:"usd"},
 task:{text:"In B4, work out customer acquisition cost (CAC).",ans:{B4:"=B2/B3"},hint:"Spend ÷ customers won."},
 explain:"$16,000 per customer. On its own it means little; compare it with what a customer is worth (LTV) and how fast they pay it back."},

{id:"d-phasing-lock",type:"Fix it",name:"The phasing that broke on fill",
 sum:"Someone filled C3 down without locking the annual budget. Only Q1 is right.",
 data:[["Annual budget",12000000],[null,"Weight","Budget"],["Q1","22%"],["Q2","24%"],["Q3","26%"],["Q4","28%"]],put:{C3:"=B3*B1",C4:"=B4*B2",C5:"=B5*B3",C6:"=B6*B4"},
 fmt:{B1:"usd",C:"usd"},task:{text:"Fix C3:C6 so every quarter multiplies its weight by the annual budget in B1.",ans:fill("C3","=B{r}*$B$1",3,6),hint:"Lock the annual budget with $: =B3*$B$1, then Fill down."},
 explain:"The quarters now add back to $12M. A quick check that phased numbers sum to the annual total catches this every time."},

{id:"d-runway",type:"Quick calc",name:"How long does the cash last?",
 sum:"Cloudberry closed FY2026 with $7.169M of cash. Next year's plan burns $250,000 a month.",
 data:[["Runway",""],["Cash",7169000],["Monthly burn",250000],["Runway (months)"]],fmt:{B2:"usd",B3:"usd"},
 task:{text:"In B4, work out the runway in months.",ans:{B4:"=B2/B3"},hint:"Cash ÷ monthly burn."},
 explain:"About 28.7 months. Boards like to see at least 18 to 24 months, so this is comfortable, as long as burn doesn't creep up."},

{id:"d-nrr",type:"Quick calc",name:"Did existing customers grow?",
 sum:"ARR from customers Cloudberry had a year ago: $9.6M opening, $600k expansion, $100k contraction, $500k churn.",
 data:[["Retention",""],["Opening ARR",9600000],["Expansion",600000],["Contraction",100000],["Churn",500000],["Net revenue retention"]],fmt:{B2:"usd",B3:"usd",B4:"usd",B5:"usd",B6:"pct"},
 task:{text:"In B6, work out net revenue retention (NRR).",ans:{B6:"=(B2+B3-B4-B5)/B2"},hint:"(Opening + expansion − contraction − churn) ÷ opening."},
 explain:"100%: existing customers exactly replaced what churned. Growth this year came only from new logos."},

{id:"d-sum-range",type:"Fix it",name:"The missing cost line",
 sum:"Total opex looks $98,000 too low. The SUM stops one row short.",
 data:[["December 2026","Actual"],["Sales & marketing",352000],["Research & development",229000],["General & admin",104000],["Other opex",98000],["Total opex"]],put:{B6:"=SUM(B2:B4)"},fmt:{B:"usd"},
 task:{text:"Fix B6 so it totals all four opex lines.",ans:{B6:"=SUM(B2:B5)"},hint:"The range should run from B2 to B5."},
 explain:"$783,000. Rows added at the bottom of a list are the classic way SUMs go stale. Insert new rows inside the range, or use a Table."},

{id:"d-payback",type:"Quick calc",name:"How fast do we earn it back?",
 sum:"CAC is $16,000. A new customer pays $19,000 a year at a 77% gross margin.",
 data:[["Payback",""],["CAC",16000],["ACV",19000],["Gross margin","77%"],["Payback (months)"]],fmt:{B2:"usd",B3:"usd",B4:"pct"},
 task:{text:"In B5, work out CAC payback in months.",ans:{B5:"=B2/(B3/12*B4)"},hint:"CAC ÷ monthly gross profit per customer, which is ACV ÷ 12 × margin."},
 explain:"About 13.1 months. Under 12 is excellent for SaaS; over 24 starts to worry investors."},

{id:"d-breakeven",type:"Quick calc",name:"How many customers to break even?",
 sum:"A new product line has $690,000 of fixed costs. Each customer pays $1,350 and variable costs are 25% of that.",
 data:[["Break-even",""],["Fixed costs",690000],["Price per customer",1350],["Variable cost %","25%"],["Customers needed"]],fmt:{B2:"usd",B3:"usd",B4:"pct"},
 task:{text:"In B5, work out the break-even number of customers.",ans:{B5:"=B2/(B3*(1-B4))"},hint:"Fixed costs ÷ contribution per customer, which is price × (1 − variable %)."},
 explain:"About 681. Round up: you can't sign 0.48 of a customer, so 682 is the real target."},

{id:"d-average-total",type:"Fix it",name:"An average that counts twice",
 sum:"Average monthly revenue for Q4 shows $1.65M. Months run about $1.1M. The total row has crept into the average.",
 data:[["Q4 FY2026","Revenue"],["October",1080000],["November",1100000],["December",1120000],["Q4 total",3300000],["Monthly average"]],put:{B6:"=AVERAGE(B2:B5)"},fmt:{B:"usd"},
 task:{text:"Fix B6 so it averages only the three months.",ans:{B6:"=AVERAGE(B2:B4)"},hint:"Leave the total out: B2:B4."},
 explain:"$1.1M. Totals inside a range are the top cause of numbers that are 'a bit high'. Keep totals visually and structurally separate."},

{id:"d-rule40",type:"Quick calc",name:"Does Cloudberry pass the Rule of 40?",
 sum:"FY2026 revenue growth was 25% and the EBITDA margin was 4.4%.",
 data:[["Rule of 40",""],["Revenue growth","25%"],["EBITDA margin","4.4%"],["Score"]],fmt:{B2:"pct",B3:"pct",B4:"pct"},
 task:{text:"In B4, work out the Rule of 40 score.",ans:{B4:"=B2+B3"},hint:"Growth % + profit margin %."},
 explain:"29.4%, short of 40%. Cloudberry needs faster growth or better margins; the board will ask which."},

{id:"d-fav-flag",type:"Fix it",name:"Good news labelled bad",
 sum:"Subscription revenue beat budget by $22,000, but the flag says Unfav.",
 data:[["December 2026","Budget","Actual","Variance","Flag"],["Subscription revenue",850000,872000]],ex:{D2:"=C2-B2"},put:{E2:"=IF(D2>0,\"Unfav\",\"Fav\")"},fmt:{B:"usd",C:"usd",D:"usd"},
 task:{text:"Fix E2 so a positive revenue variance shows \"Fav\" and a negative one \"Unfav\".",ans:{E2:"=IF(D2>=0,\"Fav\",\"Unfav\")"},hint:"Swap the two results: IF(D2>=0, \"Fav\", \"Unfav\")."},
 explain:"Fav. Test a flag formula on one obviously good and one obviously bad line before trusting it on the whole pack."},

{id:"d-deferred",type:"Quick calc",name:"Where did the extra billings go?",
 sum:"Cloudberry started FY2026 with $5.4M of deferred revenue, billed $13.9M and recognised $12.5M of revenue.",
 data:[["Deferred revenue",""],["Opening",5400000],["Billings",13900000],["Revenue recognised",12500000],["Closing"]],fmt:{B:"usd"},
 task:{text:"In B5, work out closing deferred revenue.",ans:{B5:"=B2+B3-B4"},hint:"Opening + billed − recognised."},
 explain:"$6.8M. Billing ahead of revenue is why annual-upfront SaaS companies often have more cash than profit."},

{id:"d-dso",type:"Quick calc",name:"How much are customers holding?",
 sum:"FY2026 revenue was $12.5M and customers pay in 45 days on average (DSO).",
 data:[["Receivables",""],["Revenue",12500000],["DSO (days)",45],["Accounts receivable"]],fmt:{B2:"usd",B4:"usd"},
 task:{text:"In B4, estimate accounts receivable.",ans:{B4:"=B2*B3/365"},hint:"Revenue × DSO ÷ 365."},
 explain:"About $1.54M. Every extra day of DSO ties up about $34k of Cloudberry's cash."},

{id:"d-pct-rev",type:"Fix it",name:"A common-size P&L gone wrong",
 sum:"The % of revenue column was filled down without a lock. Only the first line is right.",
 data:[["FY2026","$","% of revenue"],["Revenue",12500000],["Cost of revenue",3000000],["Gross profit",9500000],["Operating expenses",9200000]],put:{C3:"=B3/B2",C4:"=B4/B3",C5:"=B5/B4"},fmt:{B:"usd",C:"pct"},
 task:{text:"Fix C3:C5 so every line is divided by revenue in B2.",ans:fill("C3","=B{r}/$B$2",3,5),hint:"=B3/$B$2, then Fill down."},
 explain:"24%, 76% and 73.6%. If a % of revenue column suddenly shows numbers over 100%, look for a missing $."},

{id:"d-headcount",type:"Quick calc",name:"What does the new team cost a month?",
 sum:"R&D is hiring 12 engineers at $140,000 a year each. Benefits and taxes add 25%.",
 data:[["Hiring plan",""],["Engineers",12],["Salary",140000],["Burden","25%"],["Monthly cost"]],fmt:{B3:"usd",B4:"pct",B5:"usd"},
 task:{text:"In B5, work out the team's fully loaded monthly cost.",ans:{B5:"=B2*B3*(1+B4)/12"},hint:"Heads × salary × (1 + burden) ÷ 12."},
 explain:"$175,000 a month. Forgetting the burden understates people costs by a quarter, which is the most common budget miss."},

{id:"d-volume",type:"Quick calc",name:"How much came from more customers?",
 sum:"Budget assumed 600 customers at $1,400 a month. Cloudberry ended with 620.",
 data:[["Volume variance",""],["Budget customers",600],["Actual customers",620],["Budget revenue per customer",1400],["Volume variance"]],fmt:{B4:"usd",B5:"usd"},
 task:{text:"In B5, work out the volume variance: the extra customers valued at the budget price.",ans:{B5:"=(B3-B2)*B4"},hint:"(Actual − budget customers) × budget price."},
 explain:"+$28,000 a month. Valuing volume at the budget price keeps the price effect separate."},

{id:"d-churn-sign",type:"Fix it",name:"Churn that adds ARR",
 sum:"The ARR bridge closes at $11.2M, higher than opening plus new. Churn is being added, not subtracted.",
 data:[["ARR bridge",""],["Opening ARR",10000000],["New ARR",700000],["Churn rate","5%"],["Churned ARR"],["Closing ARR"]],ex:{B6:"=B2+B3+B5"},put:{B5:"=B2*B4"},fmt:{B2:"usd",B3:"usd",B4:"pct",B5:"usd",B6:"usd"},
 task:{text:"Fix B5 so churned ARR is negative and the bridge closes correctly.",ans:{B5:"=-B2*B4"},hint:"Put a minus in front: =-B2*B4."},
 explain:"Closing ARR is $10.2M. Show reductions as negatives so the bridge is a straight SUM, with no special cases."},

{id:"d-ebitda",type:"Quick calc",name:"From operating income to EBITDA",
 sum:"FY2026 operating income was $300,000, after $250,000 of depreciation and amortisation (D&A).",
 data:[["FY2026",""],["Operating income",300000],["D&A",250000],["EBITDA"]],fmt:{B:"usd"},
 task:{text:"In B4, work out EBITDA.",ans:{B4:"=B2+B3"},hint:"Add the D&A back to operating income."},
 explain:"$550,000, the number on the board pack. EBITDA strips out non-cash charges so years with different capex compare fairly."},

{id:"d-q4-share",type:"Quick calc",name:"How back-loaded is the year?",
 sum:"Q4 revenue was $3.3M of a $12.5M year.",
 data:[["FY2026",""],["Q4 revenue",3300000],["Full-year revenue",12500000],["Q4 share"]],fmt:{B2:"usd",B3:"usd",B4:"pct"},
 task:{text:"In B4, work out Q4's share of the year.",ans:{B4:"=B2/B3"},hint:"Part ÷ whole."},
 explain:"26.4%, above an even 25%. A growing company's year is naturally back-loaded, so seasonality weights should be too."}
];
