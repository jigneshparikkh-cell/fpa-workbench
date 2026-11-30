/* Budgeting & forecasting + Scenario planning. */
import {fill, fmtRange} from "./helpers.js";

const MON=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const SEASON=[6,7,10,7,8,10,6,6,10,8,9,13].map(x=>x+"%");
const BUD=[800,810,820,830,840,850,860,870,880,890,900,910].map(x=>x*1000);
const ACT=[805,812,818,834,842,851,866,872].map(x=>x*1000);
const FC=[885,898,910,925].map(x=>x*1000);

export const LESSONS_C=[
/* ---------------- BUDGETING & FORECASTING ---------------- */
{id:"growth-forecast", cat:"forecast", level:"Beginner", name:"Forecast with a growth rate", fns:["SUM"], xl:["references","sum-avg-count"],
 sum:"Project revenue forward by compounding a monthly growth rate from the last actual month.",
 syntax:"Next month = This month × (1 + Growth)   →   =B5*(1+$B$1)",
 why:"The quickest credible forecast: take where you are and grow it at a rate you can defend. It's the first draft of most budgets, and the sanity check for detailed ones.",
 args:[["Starting point","The latest actual: January MRR of $800,000"],["Growth rate","One assumption cell, locked with $"],["Compounding","Each month grows from the month before, not from January"],["Full year","SUM of the twelve months"]],
 data:[["Monthly growth","3%"],[],["Month","MRR"],...MON.map((m,i)=>i?[m]:[m,800000]),["FY2026 revenue"]],
 ex:{B5:"=B4*(1+$B$1)"},
 fmt:{B:"usd",B1:"pct"}, size:[18,3],
 task:{text:"Forecast March to December in B6:B15, then total the year in B16.", ans:Object.assign(fill("B6","=B{p}*(1+$B$1)",6,15),{B16:"=SUM(B4:B15)"}), hint:"In B6, grow February by the rate: =B5*(1+$B$1). Fill down to B15. Then =SUM(B4:B15)."},
 tips:["3% a month is about 43% a year, because growth compounds: (1.03)^12 − 1.","Without $ on B1, the rate reference slides down into empty cells and the forecast goes flat.","A single growth rate is a starting point. Driver-based forecasts explain where the growth comes from."]},

{id:"seasonality", cat:"forecast", level:"Intermediate", name:"Spreading a budget with seasonality", fns:["SUM"], xl:["references"],
 sum:"Split an annual target into months using seasonality weights, so monthly variances compare against a realistic plan.",
 syntax:"Month budget = Annual target × Month weight   →   =$B$1*B4",
 why:"Cloudberry sells more in March, June, September and December, when retailers close their quarters. Dividing the annual new-ARR target by 12 would make Q4 look great and January look terrible, for no real reason.",
 args:[["Annual target","The number the board approved: $2.8M of new ARR"],["Weights","Each month's share of the year, usually from last year's actuals. They must add up to 100%"],["Phasing","The finance word for spreading an annual number over months"],["Check total","The months must add back to the annual target"]],
 data:[["Annual new ARR target",2800000],[],["Month","Weight","Budget"],...MON.map((m,i)=>[m,SEASON[i]]),["Total"]],
 put:{B16:"=SUM(B4:B15)"},
 ex:{C4:"=$B$1*B4"},
 fmt:{B1:"usd",B:"pct",C:"usd"}, size:[18,3],
 task:{text:"Phase the target into C5:C15, then add a check total in C16.", ans:Object.assign(fill("C5","=$B$1*B{r}",5,15),{C16:"=SUM(C4:C15)"}), hint:"Lock the target: =$B$1*B5, then Fill down. C16 should come back to $2,800,000."},
 tips:["If the check total isn't the annual target, your weights don't add up to 100%.","Weights from last year: each month's actual ÷ the year's actual.","Phase costs too: bonuses, conferences and annual software renewals all land in specific months."]},

{id:"rolling-forecast", cat:"forecast", level:"Intermediate", name:"Rolling forecast: actuals + forecast", fns:["IF","SUM"], xl:["if","sum-avg-count"],
 sum:"Build a full-year outlook that uses actuals for closed months and the forecast for the rest, and updates when you close a new month.",
 syntax:"=IF(Month# <= Last closed month, Actual, Forecast)",
 why:"By August, nobody cares about the January budget. The CFO wants the latest view of the full year: eight months of actuals plus four months of forecast. Changing one cell when a month closes keeps it current.",
 args:[["Last closed month","One input cell (B1). Change it to 9 when September closes"],["Month #","1 to 12, so the test can compare numbers"],["Outlook","Actual for closed months, forecast for open ones"],["Full-year outlook","SUM of the outlook, compared with the full-year budget"]],
 data:[["Last closed month",8],[],["#","Month","Budget","Actual","Forecast","Outlook"],...MON.map((m,i)=>[i+1,m,BUD[i],i<8?ACT[i]:null,i>=8?FC[i-8]:null]),[null,"Full year"]],
 put:{C16:"=SUM(C4:C15)"},
 ex:{F4:"=IF(A4<=$B$1,D4,E4)"},
 fmt:{C:"usd",D:"usd",E:"usd",F:"usd"}, size:[18,6],
 task:{text:"Fill F5:F15 with the outlook for each month, then the full-year outlook in F16.", ans:Object.assign(fill("F5","=IF(A{r}<=$B$1,D{r},E{r})",5,15),{F16:"=SUM(F4:F15)"}), uses:["IF"], hint:"Copy F4's IF down to F15 (lock $B$1). Then =SUM(F4:F15)."},
 tips:["The outlook is $10.32M against a $10.26M budget: ahead by $58,000.","A true rolling forecast also extends 12 months past today, into next year. This one-cell switch is the building block.","Try it: type 890000 in D12 (September), set B1 to 9, and watch the outlook update."]},

/* ---------------- SCENARIO PLANNING ---------------- */
{id:"scenario-switch", cat:"scenarios", level:"Intermediate", name:"A scenario switch", fns:["CHOOSE"], xl:["index-match"],
 sum:"Keep Base, Upside and Downside assumptions side by side, and pick which one drives the model with a single cell.",
 syntax:"=CHOOSE($B$1, Base, Upside, Downside)",
 why:"The CEO asks 'what happens in a bad year?' in the middle of a meeting. With a switch cell, you change 1 to 3 and the whole model answers, instead of retyping assumptions.",
 args:[["Switch cell","1 = Base, 2 = Upside, 3 = Downside"],["Live column","What the model actually reads. Every formula below points here"],["CHOOSE","Returns the 1st, 2nd or 3rd value depending on the switch"],["INDEX alternative","=INDEX(C4:E4,$B$1) does the same job"]],
 data:[["Scenario (1 Base, 2 Up, 3 Down)",1],[],["Driver","Live","Base","Upside","Downside"],["New customers / month",null,30,38,22],["Average new ACV",null,18000,19500,16500],["Monthly churn",null,"1.0%","0.8%","1.4%"],[],["Next 12 months"],["Opening ARR",9600000],["New ARR"],["Churned ARR (approx.)"],["Closing ARR"]],
 put:{B10:"=B4*B5*12",B11:"=-B9*B6*12",B12:"=SUM(B9:B11)"},
 ex:{B4:"=CHOOSE($B$1,C4,D4,E4)"},
 fmt:Object.assign(fmtRange("B5:E5","usd"),fmtRange("B6:E6","pct"),fmtRange("B9:B12","usd")), size:[14,5],
 task:{text:"Make B5 and B6 follow the switch too. Then try setting B1 to 3 and watch closing ARR change.", ans:{B5:"=CHOOSE($B$1,C5,D5,E5)",B6:"=CHOOSE($B$1,C6,D6,E6)"}, uses:["CHOOSE","INDEX"], hint:"Copy B4 down: =CHOOSE($B$1,C5,D5,E5). Fill down works."},
 tips:["Downside closing ARR is about $2.6M lower than base: that's the number the board wants to see.","In real Excel, a dropdown with the names Base, Upside, Downside plus MATCH is friendlier than 1, 2, 3.","Every downstream formula should read the Live column only. Never point a formula at the Base column directly."]},

{id:"breakeven", cat:"scenarios", level:"Intermediate", kind:"goalseek", name:"Break-even with Goal Seek", fns:[],
 sum:"Find how many customers Cloudberry needs to break even, by asking Goal Seek to set operating income to zero.",
 syntax:"Data > What-If Analysis > Goal Seek",
 why:"'How many customers until we stop losing money?' is a question every startup CFO gets. Goal Seek answers it in seconds from the model you already have.",
 args:[["Set cell","Operating income (B7), the result you want to hit"],["To value","0, for break-even"],["By changing cell","Customers (B2), an input, not a formula"]],
 data:[["","Monthly"],["Customers",620],["Monthly revenue per customer",1350],["Revenue"],["Variable costs (25%)"],["Fixed costs",690000],["Operating income"]],
 put:{B4:"=B2*B3",B5:"=B4*25%",B7:"=B4-B5-B6"}, fmt:{B3:"usd",B4:"usd",B5:"usd",B6:"usd",B7:"usd"},
 task:{text:"Find the number of customers that makes operating income exactly $0.", want:{set:"B7",target:0,change:"B2"}, ok:x=>`Correct. Cloudberry breaks even at about ${Math.round(x)} customers, roughly ${Math.round(x)-620} more than today.`, hint:"Set cell: B7. To value: 0. By changing cell: B2."},
 help:["Set cell is the profit line. By changing cell is the number of customers.","Set cell: <b>B7</b>. To value: <b>0</b>. By changing cell: <b>B2</b>. The answer is about 681 customers."],
 tips:["Break-even customers = Fixed costs ÷ (Revenue per customer × (1 − variable cost %)). Goal Seek saves you the algebra.","Goal Seek changes one input. To break even by mixing price and customers, use scenarios or Solver."]},

{id:"scenario-cases", cat:"scenarios", level:"Intermediate", kind:"scenario", name:"Base, upside and downside cases", fns:[],
 sum:"Save three named sets of assumptions and compare their results side by side for the board.",
 syntax:"Data > What-If Analysis > Scenario Manager",
 why:"The FY2027 plan goes to the board with three cases. Scenario Manager stores each case's inputs and builds a summary table, so the comparison can't drift out of sync with the model.",
 args:[["Changing cells","ARR growth (B3) and EBITDA margin (B4)"],["Scenario","A name plus a value for each changing cell"],["Show","Puts a scenario's values into the model"],["Summary","Every scenario's inputs and results in one table"]],
 data:[["","Value"],["Opening ARR",12000000],["ARR growth","25%"],["EBITDA margin","-2%"],[],["Closing ARR"],["EBITDA"]],
 put:{B6:"=B2*(1+B3)",B7:"=B6*B4"}, fmt:{B2:"usd",B6:"usd",B7:"usd"},
 changing:["B3","B4"], results:["B6","B7"],
 task:{text:"Add three scenarios: Base (growth 25%, margin −2%), Upside (growth 32%, margin 3%) and Downside (growth 15%, margin −8%). Then open the summary.",
   okText:"Correct. Closing ARR ranges from $13.8M (downside) to $15.8M (upside), and EBITDA from a $1.1M loss to a $475,000 profit.", want:[["Base",0.25,-0.02],["Upside",0.32,0.03],["Downside",0.15,-0.08]], hint:"Type percentages as 25% or 0.25, and negatives as -2%. Add each scenario, then click Show summary."},
 help:["Each scenario sets both changing cells. Negative margins need a minus sign.","Add <b>Base</b> (25%, −2%), <b>Upside</b> (32%, 3%) and <b>Downside</b> (15%, −8%), then click <b>Show summary</b>."],
 tips:["Make the downside genuinely bad. Boards distrust a 'downside' that's 2% below base.","Scenario Manager only changes value cells. Keep assumptions as typed numbers, with formulas below them."]}
];
