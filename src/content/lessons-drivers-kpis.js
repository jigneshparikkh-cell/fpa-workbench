/* Driver-based planning + KPIs & unit economics. */
import {fill, fillRight, fmtRange} from "./helpers.js";

const MONTHS6=["C","D","E","F","G"];
const Q=["C","D","E"];

export const LESSONS_B=[
/* ---------------- DRIVER-BASED PLANNING ---------------- */
{id:"arr-bridge", cat:"drivers", level:"Beginner", name:"The ARR bridge", fns:["SUM"], xl:["sum-avg-count","references"],
 sum:"Track annual recurring revenue month by month: what you started with, what you won, what you lost, and where you ended.",
 syntax:"Opening ARR + New + Expansion − Contraction − Churn = Closing ARR",
 why:"ARR (annual recurring revenue) is the heartbeat of a SaaS business. The ARR bridge, also called an ARR waterfall, is on almost every board slide because it shows why ARR moved, not just where it landed.",
 args:[["Opening ARR","Last month's closing ARR"],["New ARR","Subscriptions from brand-new customers"],["Expansion","Existing customers upgrading or adding seats"],["Contraction","Existing customers downgrading (entered as a negative)"],["Churn","Customers who cancelled (entered as a negative)"]],
 data:[["Cloudberry ARR","Jan","Feb","Mar","Apr","May","Jun"],["Opening ARR",9600000],["New ARR",210000,190000,240000,220000,260000,250000],["Expansion ARR",80000,75000,90000,85000,95000,100000],["Contraction ARR",-20000,-25000,-15000,-20000,-30000,-25000],["Churned ARR",-60000,-70000,-55000,-65000,-60000,-75000],["Closing ARR"]],
 ex:{B7:"=SUM(B2:B6)"},
 fmt:Object.assign(fmtRange("B2:G7","usd")), size:[9,7],
 task:{text:"Complete the bridge for Feb to Jun. Each month opens with last month's closing ARR (C2:G2), and closes with the sum of its column (C7:G7).", ans:Object.assign(fillRight(2,"={b}7",MONTHS6),fillRight(7,"=SUM({c}2:{c}6)",MONTHS6)), hint:"In C2, type =B7 (January's closing). In C7, type =SUM(C2:C6). Select both and Fill right to column G."},
 tips:["Linking opening to the prior closing keeps the bridge honest: one typo can't silently break the chain.","Because contraction and churn are negative, a simple SUM gives the closing ARR.","Net new ARR = New + Expansion + Contraction + Churn. Cloudberry adds about $210,000 a month."]},

{id:"revenue-drivers", cat:"drivers", level:"Beginner", name:"Revenue from drivers", fns:[], xl:["references"],
 sum:"Build revenue from the things that cause it, such as leads, conversion and price, instead of typing a revenue number.",
 syntax:"New customers = Leads × Conversion      New ARR = New customers × ACV      MRR = ARR ÷ 12",
 why:"When the CEO asks 'what if conversion drops to 1.2%?', a typed revenue number can't answer. A driver-based model can: change one assumption and every month updates. This is the core idea of modern FP&A.",
 args:[["Driver","An operational number that causes the result: leads, conversion, price, headcount"],["Assumption cell","Each driver lives in one labelled cell at the top"],["ACV","Annual contract value: what a new customer pays per year"],["MRR","Monthly recurring revenue, ARR ÷ 12"]],
 data:[["Assumptions"],["Lead-to-customer conversion","1.5%"],["Average new ACV",18000],[],["Month","Leads","New customers","New ARR","New MRR"],["Jul",1800],["Aug",2000],["Sep",2100],["Oct",1900],["Nov",2300],["Dec",2500]],
 ex:{C6:"=B6*$B$2",D6:"=C6*$B$3",E6:"=D6/12"},
 fmt:{B2:"pct",B3:"usd",D:"usd",E:"usd"}, size:[13,5],
 task:{text:"Fill C7:E11 for August to December, using the assumptions in B2 and B3.", ans:Object.assign(fill("C7","=B{r}*$B$2",7,11),fill("D7","=C{r}*$B$3",7,11),fill("E7","=D{r}/12",7,11)), hint:"Copy the July pattern: leads × $B$2, customers × $B$3, ARR ÷ 12. Lock the assumption cells with $."},
 tips:["31.5 customers looks odd, but in a plan it's an expected value. Round only in reports.","Never type a driver inside a formula, like =B7*1.5%. Nobody will find it when the assumption changes.","Try it: change B2 to 1.2% and watch new ARR fall in every month."]},

{id:"headcount-cost", cat:"drivers", level:"Intermediate", name:"Headcount-driven costs", fns:["XLOOKUP","SUM"], xl:["xlookup","vlookup"],
 sum:"Cost the team from a headcount plan: look up each role's salary, add benefits and taxes, and turn it into a monthly cost.",
 syntax:"Monthly cost = Heads × Salary × (1 + Burden) ÷ 12",
 why:"People are 60–70% of a SaaS company's costs. Department heads plan in heads ('I need 4 more engineers'), so FP&A converts heads into dollars using a rate card.",
 args:[["Rate card","One salary per role, kept in one place (G1:H7)"],["XLOOKUP","Pulls the right salary for each role"],["Burden","Benefits, payroll taxes and perks on top of salary, as a %"],["÷ 12","Annual cost to monthly cost"]],
 data:[["Department","Role","Heads","Annual salary","Monthly cost",null,"Role","Salary"],["Engineering","Engineer",32,null,null,null,"Engineer",140000],["Engineering","Eng manager",4,null,null,null,"Eng manager",175000],["Sales","Account exec",14,null,null,null,"Account exec",95000],["Sales","SDR",10,null,null,null,"SDR",65000],["Customer success","CSM",9,null,null,null,"CSM",80000],["G&A","Finance",5,null,null,null,"Finance",105000],["Total"]],
 put:{J1:"Burden",K1:"25%"},
 ex:{D2:"=XLOOKUP(B2,$G$2:$G$7,$H$2:$H$7)",E2:"=C2*D2*(1+$K$1)/12"},
 fmt:{D:"usd",E:"usd",H:"usd",K1:"pct"}, size:[10,11],
 task:{text:"Fill D3:E7 with each role's salary and monthly cost, then total the monthly cost in E8.", ans:Object.assign(fill("D3","=XLOOKUP(B{r},$G$2:$G$7,$H$2:$H$7)",3,7),fill("E3","=C{r}*D{r}*(1+$K$1)/12",3,7),{E8:"=SUM(E2:E7)"}), uses:["XLOOKUP","VLOOKUP","INDEX"], hint:"Lock the rate card with $ in the lookup. Monthly cost multiplies heads, salary and (1 + burden), then divides by 12."},
 tips:["A new hire rarely starts on the 1st of the month. Real plans add a start-month column and count only active months.","Burden of 20–30% is typical in the US. Get the real figure from payroll.","Salary changes once in the rate card and every department updates."]},

/* ---------------- KPIs & UNIT ECONOMICS ---------------- */
{id:"churn-nrr", cat:"kpis", level:"Intermediate", name:"Churn, GRR and NRR", fns:["SUM"], xl:["sum-avg-count"],
 sum:"Measure how much revenue you keep from existing customers, with and without upgrades.",
 syntax:"GRR = (Opening + Contraction + Churn) ÷ Opening      NRR = (Opening + Expansion + Contraction + Churn) ÷ Opening",
 why:"Investors love net revenue retention (NRR): above 100% means existing customers grow on their own, before you win a single new logo. Gross revenue retention (GRR) shows the leak: how much you'd keep with no upsells at all.",
 args:[["Opening ARR","ARR from customers at the start of the year"],["Expansion","Upgrades from those same customers"],["Contraction, Churn","Downgrades and cancellations, entered as negatives"],["GRR","Can never be above 100%"],["NRR","Above 100% is good, above 120% is excellent"]],
 data:[["FY2025 cohort","Opening ARR","Expansion","Contraction","Churn","GRR","NRR"],["Starter",1800000,90000,-60000,-270000],["Growth",3900000,420000,-110000,-310000],["Enterprise",3900000,650000,-90000,-120000],["Total"]],
 put:{B5:"=SUM(B2:B4)",C5:"=SUM(C2:C4)",D5:"=SUM(D2:D4)",E5:"=SUM(E2:E4)"},
 ex:{F2:"=(B2+D2+E2)/B2",G2:"=(B2+C2+D2+E2)/B2"},
 fmt:{B:"usd",C:"usd",D:"usd",E:"usd",F:"pct",G:"pct"}, size:[8,7],
 task:{text:"Fill F3:G5 with GRR and NRR for Growth, Enterprise and the company total.", ans:Object.assign(fill("F3","=(B{r}+D{r}+E{r})/B{r}",3,5),fill("G3","=(B{r}+C{r}+D{r}+E{r})/B{r}",3,5)), hint:"Copy row 2's pattern. Contraction and churn are already negative, so you add them."},
 tips:["Starter keeps only 82% (GRR): small customers churn more. That's normal, but it's why Cloudberry pushes Growth plans.","Enterprise NRR of 111% means those customers grow 11% a year with no new sales.","Logo churn counts customers lost; revenue churn counts dollars. Always say which one you mean."]},

{id:"cac-payback", cat:"kpis", level:"Intermediate", name:"CAC and payback period", fns:[], xl:["formulas"],
 sum:"Work out what it costs to win a customer, and how many months of gross profit it takes to earn that cost back.",
 syntax:"CAC = S&M spend ÷ New customers      Payback (months) = CAC ÷ (ACV ÷ 12 × Gross margin)",
 why:"Growth that costs too much isn't worth having. CAC payback is how SaaS CFOs judge whether sales and marketing spend is efficient. Under 12 months is excellent; over 24 is a warning sign.",
 args:[["CAC","Customer acquisition cost: all S&M spend divided by new customers won"],["ACV","New ARR ÷ new customers"],["Monthly gross profit per customer","ACV ÷ 12 × gross margin"],["Payback","Months of gross profit needed to repay CAC"]],
 data:[["FY2026","Q1","Q2","Q3","Q4"],["Sales & marketing spend",950000,980000,1010000,1060000],["New customers",62,66,70,74],["New ARR",1120000,1190000,1290000,1380000],["Gross margin","75%","75%","76%","76%"],["CAC"],["ACV (new ARR per customer)"],["CAC payback (months)"]],
 ex:{B6:"=B2/B3",B7:"=B4/B3",B8:"=B6/(B7/12*B5)"},
 fmt:Object.assign(fmtRange("B2:E2","usd"),fmtRange("B4:E4","usd"),fmtRange("B5:E5","pct"),fmtRange("B6:E7","usd")), size:[10,5],
 task:{text:"Fill C6:E8 for Q2 to Q4. Write Q2 in column C, then Fill right.", ans:Object.assign(fillRight(6,"={c}2/{c}3",Q),fillRight(7,"={c}4/{c}3",Q),fillRight(8,"={c}6/({c}7/12*{c}5)",Q)), hint:"CAC = spend ÷ new customers. ACV = new ARR ÷ new customers. Payback = CAC ÷ (ACV ÷ 12 × gross margin). Keep the brackets."},
 tips:["Payback improves from 13.6 months in Q1 to 12.1 in Q4: S&M is getting more efficient.","Leaving out gross margin flatters payback. Revenue isn't profit.","Some teams lag spend by a quarter, because this quarter's marketing wins next quarter's deals. Say which method you use."]},

{id:"ltv", cat:"kpis", level:"Intermediate", name:"LTV and LTV:CAC", fns:[], xl:["formulas"],
 sum:"Estimate the gross profit a customer brings over their whole life, and compare it with what it cost to win them.",
 syntax:"Lifetime = 1 ÷ Churn      LTV = ACV × Gross margin × Lifetime      LTV:CAC = LTV ÷ CAC",
 why:"LTV:CAC answers 'is each new customer worth what we pay for them?'. A ratio of 3 or more is the usual benchmark. Below 1, every sale loses money.",
 args:[["Annual churn","Share of customers lost per year. 12% means the average customer stays about 8.3 years"],["Lifetime","1 ÷ annual churn, in years"],["LTV","Lifetime value: yearly gross profit per customer × lifetime"],["LTV:CAC","How many dollars of gross profit each acquisition dollar returns"]],
 data:[["Unit economics: Growth plan"],["Average ACV",18000],["Gross margin","75%"],["Annual logo churn","12%"],["CAC",28000],[],["Customer lifetime (years)"],["LTV"],["LTV : CAC"]],
 ex:{B7:"=1/B4"},
 fmt:{B2:"usd",B3:"pct",B4:"pct",B5:"usd",B8:"usd"}, size:[11,3],
 task:{text:"Calculate LTV in B8 and the LTV:CAC ratio in B9.", ans:{B8:"=B2*B3*B7",B9:"=B8/B5"}, hint:"LTV multiplies ACV, gross margin and lifetime. LTV:CAC divides LTV by CAC."},
 tips:["A 4.0 ratio is healthy. Above 5 can mean you're under-investing in growth.","Lifetime of 8+ years is a big assumption. Many CFOs cap it at 5 years to stay conservative.","LTV on revenue instead of gross profit overstates value by a quarter here. Use gross margin."]},

{id:"rule-of-40", cat:"kpis", level:"Advanced", name:"Rule of 40 and burn multiple", fns:[], xl:["formulas"],
 sum:"Two board-level efficiency checks: growth plus profit margin, and cash burned for each dollar of new ARR.",
 syntax:"Rule of 40 = Revenue growth % + EBITDA margin %      Burn multiple = Net burn ÷ Net new ARR",
 why:"Boards balance growth against losses. The Rule of 40 says a healthy SaaS company's growth rate plus profit margin should reach 40%. The burn multiple says how much cash each dollar of new ARR costs; under 1.5 is good.",
 args:[["Revenue growth","This year ÷ last year − 1"],["EBITDA margin","EBITDA ÷ revenue. Negative while investing"],["Rule of 40 score","Growth % + margin %. 40% or more passes"],["Burn multiple","Net cash burned ÷ net new ARR. Lower is better"]],
 data:[["Metric","FY2023","FY2024","FY2025"],["Revenue",6200000,8000000,10000000],["EBITDA",-1500000,-900000,-200000],["Net new ARR",1800000,2100000,2400000],["Net burn (cash out)",2100000,1400000,800000],[],["Revenue growth"],["EBITDA margin"],["Rule of 40 score"],["Burn multiple"]],
 ex:{C7:"=C2/B2-1",C8:"=C3/C2",C9:"=C7+C8",C10:"=C5/C4"},
 fmt:Object.assign(fmtRange("B2:D5","usd"),fmtRange("B7:D9","pct")), size:[12,4],
 task:{text:"Fill D7:D10 for FY2025.", ans:{D7:"=D2/C2-1",D8:"=D3/D2",D9:"=D7+D8",D10:"=D5/D4"}, hint:"Same formulas as FY2024 in column C, one column to the right. Fill right works."},
 tips:["Cloudberry scores 23% in FY2025: improving, but below 40%. The story for the board is margin, not growth.","A burn multiple of 0.33 is excellent: each $1 of burn bought $3 of new ARR.","Some companies use free cash flow margin instead of EBITDA margin. Both are accepted; be consistent."]}
];
