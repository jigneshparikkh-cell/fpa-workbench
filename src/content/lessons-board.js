/* Board reporting track. FY2026 numbers follow the other tracks:
   revenue $12.5M (Q4 $3.3M), EBITDA $550,000 (FY2025: −$200,000), cash $7.169M. */
import {fill} from "./helpers.js";

const RAG=r=>`=IF(D${r}="Higher",IF(C${r}>=B${r},"Green",IF(C${r}>=B${r}*0.95,"Amber","Red")),IF(C${r}<=B${r},"Green",IF(C${r}<=B${r}*1.05,"Amber","Red")))`;
const SAY=r=>`=A${r}&" was "&IF(D${r}>=0,"favourable","unfavourable")&" by $"&ROUND(ABS(D${r})/1000,0)&"k ("&ROUND(ABS(E${r})*100,1)&"%)."`;

export const LESSONS_F=[
{id:"kpi-scorecard", cat:"board", level:"Intermediate", name:"KPI scorecard with RAG status", fns:["IF"], xl:["if","and-or"],
 sum:"Give every board KPI a red, amber or green status against its target, remembering that for some metrics lower is better.",
 syntax:"Green = on or better than target · Amber = within 5% · Red = worse than that",
 why:"Board members read the first page of the pack and decide where to spend the meeting. A RAG (red, amber, green) column tells them in two seconds which numbers need a conversation.",
 args:[["Target","The number agreed in the budget or plan"],["Better","Higher for growth and cash; Lower for churn and payback"],["Amber band","Close enough to discuss, not alarm. Here 5% of target"],["Nested IF","One IF picks the direction, the inner IFs pick the colour"]],
 data:[["FY2026 KPI","Target","Actual","Better","Status"],["ARR",12400000,12180000,"Higher"],["CAC payback (months)",14,12.1,"Lower"],["Net new ARR in Q4",650000,700000,"Higher"],["Net revenue retention","105%","103%","Higher"],["Gross margin","75%","76%","Higher"],["Annual logo churn","10%","11.5%","Lower"],["Cash",7000000,7169000,"Higher"]],
 ex:{E2:RAG(2),E3:RAG(3)},
 fmt:{B2:"usd",C2:"usd",B4:"usd",C4:"usd",B5:"pct",C5:"pct",B6:"pct",C6:"pct",B7:"pct",C7:"pct",B8:"usd",C8:"usd"}, size:[10,5],
 task:{text:"Fill E4:E8 with Green, Amber or Red. Rows 2 and 3 show the formula for a higher-is-better and a lower-is-better KPI.", ans:fill("E4",RAG("{r}").replace(/\$\{r\}/g,"{r}"),4,8), uses:["IF"], hint:"Copy E2 (or E3) down: the formula reads column D to decide which way is good, so the same formula works on every row."},
 tips:["Logo churn is red at 11.5% against 10%: that's where the board will spend its time.","Agree the amber band with the CFO before the meeting. 5% and 10% are both common.","Keep the status a formula. A hand-coloured cell stays green after the number changes."]},

{id:"revenue-bridge", cat:"board", level:"Intermediate", name:"Revenue bridge", fns:["SUM"], xl:["sum-avg-count"],
 sum:"Walk from budget revenue to actual revenue one driver at a time, so the board sees what caused the gap.",
 syntax:"Budget + driver variances = Actual      Check: bridge end − actual = 0",
 why:"Cloudberry missed Q4 revenue by $30,000. That small miss hides a bigger story: new business was $40,000 short, rescued partly by services. A bridge (often drawn as a waterfall chart) shows that in one picture.",
 args:[["Starting bar","Budget revenue"],["Steps","Each driver's actual minus budget. Up for good news, down for bad"],["End bar","Actual revenue"],["Check","The steps must land exactly on actual. If not, a driver is missing"]],
 data:[["Q4 FY2026 driver","Budget","Actual","Variance"],["Base recurring revenue",2700000,2700000],["New business",420000,380000],["Expansion",140000,150000],["Churned revenue",-110000,-130000],["Services",180000,200000],[],["Revenue bridge","$"],["Budget revenue"],["New business"],["Expansion"],["Churned revenue"],["Services"],["Actual revenue"],["Check (should be 0)"]],
 put:fill("D2","=C{r}-B{r}",2,6),
 ex:{B9:"=SUM(B2:B6)",B10:"=D3"},
 fmt:{B:"usd",C:"usd",D:"usd"}, size:[17,4],
 task:{text:"Finish the bridge: the remaining driver steps in B11:B13, actual revenue in B14 (budget plus the steps), and the check in B15.", ans:{B11:"=D4",B12:"=D5",B13:"=D6",B14:"=B9+SUM(B10:B13)",B15:"=B14-SUM(C2:C6)"}, hint:"Each step points at its variance in column D. B14 adds the steps to budget revenue. B15 subtracts total actual revenue: it should show $0."},
 tips:["Base recurring revenue has no variance, so it isn't a step. Leave out zero steps to keep the chart clean.","In Excel 2016 and later, Insert > Waterfall turns this table into a bridge chart.","Order the steps by size, or by the story you're telling, not alphabetically."]},

{id:"ebitda-bridge", cat:"board", level:"Intermediate", name:"EBITDA bridge, year over year", fns:["SUM"], xl:["formulas"],
 sum:"Explain how EBITDA moved from last year to this year: how much revenue added, and how much each cost line took away.",
 syntax:"Revenue impact = This year − Last year      Cost impact = Last year − This year",
 why:"Cloudberry swung from a $200,000 EBITDA loss to a $550,000 profit. The board wants to know whether that came from growth or from cost cuts. An EBITDA bridge answers it line by line.",
 args:[["EBITDA","Earnings before interest, tax, depreciation and amortisation. Costs here exclude D&A"],["Revenue impact","More revenue raises EBITDA: this year minus last year"],["Cost impact","More cost lowers EBITDA: last year minus this year"],["Check","Last year's EBITDA plus all impacts equals this year's"]],
 data:[["Line (excl. D&A)","FY2025","FY2026","Impact on EBITDA"],["Revenue",10000000,12500000],["Cost of revenue",2550000,3100000],["Sales & marketing",3880000,4500000],["Research & development",2500000,3050000],["General & admin",1270000,1300000],["EBITDA"]],
 put:{B7:"=B2-SUM(B3:B6)",C7:"=C2-SUM(C3:C6)"},
 ex:{D2:"=C2-B2"},
 fmt:{B:"usd",C:"usd",D:"usd"}, size:[9,4],
 task:{text:"Fill the cost impacts in D3:D6, then in D7 rebuild FY2026 EBITDA from FY2025 EBITDA plus all the impacts.", ans:Object.assign(fill("D3","=B{r}-C{r}",3,6),{D7:"=B7+SUM(D2:D6)"}), hint:"For costs, last year minus this year (=B3-C3), so higher costs show as negative. D7: =B7+SUM(D2:D6). It should match C7."},
 tips:["Revenue added $2.5M; costs took $1.75M of it. EBITDA improved by $750,000 through growth, not cuts.","G&A barely moved ($30,000) while revenue grew 25%. That's operating leverage, and boards love to see it.","Show the bridge in the same order every quarter so the board learns to read it."]},

{id:"commentary", cat:"board", level:"Intermediate", name:"Writing variance commentary", fns:["IF","ROUND","ABS"], xl:["if"],
 sum:"Let a formula write the 'what' of each variance as a sentence, so your time goes into the 'why'.",
 syntax:"=A2&\" was \"&IF(D2>=0,\"favourable\",\"unfavourable\")&\" by $\"&ROUND(ABS(D2)/1000,0)&\"k\"",
 why:"Every month the pack needs the same sentences: 'Subscription revenue was favourable by $40k'. Building them with a formula removes typos and keeps the words in step with the numbers. Then you add the reason, which only you know.",
 args:[["&","Joins text and numbers into one sentence"],["IF","Picks favourable or unfavourable from the sign"],["ROUND(ABS(x)/1000,0)","Turns −13,000 into 13 for '$13k'"],["The why","The formula can't know the cause. Add it after: 'two Enterprise renewals closed early'"]],
 data:[["November 2026","Budget","Actual","Fav / (Unfav)","Var %","Commentary"],["Subscription revenue",780000,820000],["Services revenue",70000,61000],["Cost of revenue",215000,228000],["Sales & marketing",330000,318000]],
 put:{D2:"=C2-B2",D3:"=C3-B3",D4:"=B4-C4",D5:"=B5-C5",E2:"=D2/B2",E3:"=D3/B3",E4:"=D4/B4",E5:"=D5/B5"},
 ex:{F2:SAY(2)},
 fmt:{B:"usd",C:"usd",D:"usd",E:"pct"}, size:[8,6],
 task:{text:"Fill F3:F5 with the same sentence for the other lines.", ans:fill("F3",SAY("{r}").replace(/\$\{r\}/g,"{r}"),3,5), uses:["IF"], hint:"Copy F2 down. Every reference in it is relative, so it adapts to each row."},
 tips:["Good commentary is what + why + what next: 'Cost of revenue was unfavourable by $13k: hosting migration ran a month long; ends in December.'","Use the same rounding as the rest of the pack. $13k in the text and $13,000 in the table is fine; $12.8k is not.","Keep sentences short. Board members skim."]},

{id:"board-charts", cat:"board", level:"Beginner", kind:"chart", name:"Charts for the board", fns:[],
 sum:"Pick the chart that answers the board's question: here, is ARR on track against plan?",
 syntax:"Select the quarters and series > Insert > Line",
 why:"Board members see dozens of charts a quarter. A line of actual ARR against the plan line answers 'are we on track?' at a glance, and shows the trend that a single number hides.",
 args:[["Line","Trends over time, such as ARR by quarter"],["Two series","Actual against plan, on one value axis"],["Columns","Compare categories, such as revenue by plan"],["Waterfall","Bridges, such as budget to actual"]],
 data:[["Quarter","ARR","Plan"],["Q1 FY25",7950000,8000000],["Q2 FY25",8500000,8500000],["Q3 FY25",9050000,9000000],["Q4 FY25",9600000,9500000],["Q1 FY26",10200000,10100000],["Q2 FY26",10850000,10800000],["Q3 FY26",11500000,11600000],["Q4 FY26",12180000,12400000]],
 fmt:{B:"usd",C:"usd"},
 task:{text:"Chart ARR against plan over the eight quarters.", want:{types:["line"],series:["ARR","Plan"]}, hint:"A trend over time against a target: choose Line and tick both series."},
 help:["It's a trend over time, compared with a target. Which chart type shows trends?","Chart type: <b>Line</b>. Tick <b>ARR</b> and <b>Plan</b>."],
 tips:["ARR ran ahead of plan for a year, then fell behind in the second half of FY2026. The chart shows it; a table would bury it.","Label the last point directly ('$12.2M vs $12.4M plan') so nobody has to read the axis."]},

{id:"case-board-pack",cat:"cases",kind:"case",level:"Advanced",name:"Build the FY2026 board pack",fns:["SUM","IF"],xl:["sheets-refs","if"],
 sum:"Put together the first page of Cloudberry's year-end board pack: headline variances, a revenue bridge that balances, and a status line.",
 syntax:"Pack sheet + a Data sheet",
 why:"The board meets next week. The CFO wants page one of the pack: revenue and EBITDA against budget, a bridge explaining the revenue variance, and a one-word status the chair can read out.",
 args:[["Cross-sheet sums","Headline revenue from the Data sheet"],["Variance and %","Actual minus budget, and against budget"],["Revenue bridge","Driver variances that land on actual"],["Check","Bridge end minus actual = 0"],["IF","A status line for the headline"]],
 sheets:[{name:"Pack",data:[["FY2026 board pack"],[],["Headline","Budget","Actual","Variance","Var %"],["Revenue"],["EBITDA",400000,550000],[],["Revenue bridge","$"],["Budget revenue"],["New business"],["Expansion"],["Churned revenue"],["Services"],["Actual revenue"],["Check (should be 0)"],[],["Status"]]},
  {name:"Data",data:[["FY2026 driver","Budget","Actual"],["Base recurring revenue",9800000,9800000],["New business",1500000,1620000],["Expansion",600000,640000],["Churned revenue",-380000,-420000],["Services",740000,860000]]}],
 fmt:{"Pack!B":"usd","Pack!C":"usd","Pack!D":"usd","Pack!E":"pct","Data!B":"usd","Data!C":"usd"},size:[18,5],
 chart:{sheet:0,labels:"A9:A12",values:"B9:B12",name:"Variance",type:"column"},
 steps:[
  {title:"Headline revenue",text:"On Pack, total budget and actual revenue from the Data sheet in B4 and C4.",ans:{B4:"=SUM(Data!B2:B6)",C4:"=SUM(Data!C2:C6)"},uses:["Data!"],hint:"=SUM(Data!B2:B6) in B4, then Fill right to C4."},
  {title:"Variances",text:"Fill the variance and variance % for revenue and EBITDA in D4:E5.",ans:Object.assign(fill("D4","=C{r}-B{r}",4,5),fill("E4","=D{r}/B{r}",4,5)),hint:"Variance = actual − budget. Var % = variance ÷ budget."},
  {title:"Bridge steps",text:"Start the bridge with budget revenue in B8, then each driver's variance (actual − budget, from Data) in B9:B12.",ans:{B8:"=B4",B9:"=Data!C3-Data!B3",B10:"=Data!C4-Data!B4",B11:"=Data!C5-Data!B5",B12:"=Data!C6-Data!B6"},hint:"B8 points at budget revenue. B9: =Data!C3-Data!B3, then Fill down to B12. The chart below fills in as you go."},
  {title:"Close the bridge",text:"In B13, actual revenue is budget plus the steps. In B14, check it against C4: it should be $0.",ans:{B13:"=B8+SUM(B9:B12)",B14:"=B13-C4"},hint:"B13: =B8+SUM(B9:B12). B14: =B13-C4."},
  {title:"Status line",text:"In B16, show \"Ahead of budget\" when revenue variance (D4) is zero or more, and \"Behind budget\" otherwise.",ans:{B16:"=IF(D4>=0,\"Ahead of budget\",\"Behind budget\")"},uses:["IF"],hint:"IF(D4>=0, \"Ahead of budget\", \"Behind budget\")."}],
 finish:"Page one done. FY2026 revenue beat budget by $240,000 (2.0%) and EBITDA by $150,000. New business and services each added $120,000; higher churn took $40,000 away. Bring the churn story: it's the red KPI on the scorecard too."}
];
