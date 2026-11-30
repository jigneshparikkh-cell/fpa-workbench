/* Interview prep: timed cases modelled on real FP&A interview exercises.
   Each has a target time (the close clock) and `followups`: the questions an interviewer
   asks once the numbers are done, with model answers the learner reveals after answering aloud. */
import {fill, fillRight} from "./helpers.js";

const Q=["B","C","D","E"];

export const LESSONS_H=[
{id:"iv-variance",cat:"interview",kind:"case",level:"Intermediate",timer:12,name:"Walk me through this variance",fns:["IF","SUMIFS","INDEX","MATCH","MIN"],xl:["if","index-match"],
 sum:"The classic first-round exercise: a quarter's budget vs actual. Find what moved, split revenue into price and volume, and lead with the line that matters.",
 syntax:"P&L sheet: budget, actual and revenue drivers",
 why:"The interviewer says: \"Here's Q3. Take ten minutes, then walk me through it.\" They're testing three things: do your variances have the right signs, can you explain why revenue moved, and do you lead with what matters rather than reading every line.",
 args:[["Favourable variance","Positive always good, for revenue and costs"],["Operating income","The bottom line of the walk"],["Price vs volume","Was it more customers or more per customer?"],["Lead with the miss","Name the biggest unfavourable line"]],
 sheets:[{name:"P&L",data:[["Q3 FY2026","Type","Budget","Actual","Fav / (Unfav)","Var %"],["Subscription revenue","Revenue",2880000,2928000],["Services revenue","Revenue",200000,172000],["Cost of revenue","Cost",720000,745000],["Sales & marketing","Cost",1050000,1010000],["Research & development","Cost",700000,712000],["General & admin","Cost",330000,318000],[],
   ["Operating income"],[],["Revenue drivers",null,"Budget","Actual"],["Customers",null,640,610],["Quarterly revenue per customer",null,4500,4800],[],["Volume variance"],["Price variance"],["Check (should be 0)"],[],["Biggest miss"]]}],
 fmt:{"P&L!C":"usd","P&L!D":"usd","P&L!E":"usd","P&L!F":"pct","P&L!C12":"num","P&L!D12":"num"},size:[19,6],
 steps:[
  {title:"Variances",text:"Fill E2:E7 so positive is always favourable: actual − budget for revenue, budget − actual for costs.",ans:fill("E2","=IF(B{r}=\"Revenue\",D{r}-C{r},C{r}-D{r})",2,7),uses:["IF"],hint:"IF(B2=\"Revenue\", D2-C2, C2-D2), then Fill down."},
  {title:"Variance %",text:"Fill F2:F7 with each variance as a % of budget.",ans:fill("F2","=E{r}/C{r}",2,7),hint:"=E2/C2, then Fill down."},
  {title:"Operating income",text:"In C9 and D9, work out budget and actual operating income (revenue lines minus cost lines). In E9, the variance.",ans:{C9:"=SUMIFS(C2:C7,$B$2:$B$7,\"Revenue\")-SUMIFS(C2:C7,$B$2:$B$7,\"Cost\")",D9:"=SUMIFS(D2:D7,$B$2:$B$7,\"Revenue\")-SUMIFS(D2:D7,$B$2:$B$7,\"Cost\")",E9:"=D9-C9"},uses:["SUMIFS"],hint:"SUMIFS for \"Revenue\" minus SUMIFS for \"Cost\". Lock the Type range, then Fill right. E9: =D9-C9."},
  {title:"Price and volume",text:"Split the subscription variance. C15: volume variance (customer change × budget price). C16: price variance (price change × actual customers). C17: check that they add up to E2.",ans:{C15:"=(D12-C12)*C13",C16:"=(D13-C13)*D12",C17:"=C15+C16-E2"},hint:"C15: =(D12-C12)*C13. C16: =(D13-C13)*D12. C17: =C15+C16-E2 should be $0."},
  {title:"Lead with the miss",text:"In C19, name the line with the most unfavourable variance.",ans:{C19:"=INDEX(A2:A7,MATCH(MIN(E2:E7),E2:E7,0))"},uses:["INDEX","MATCH"],hint:"MIN finds the worst variance, MATCH finds its row, INDEX returns its name from A2:A7."}],
 finish:"Operating income beat budget by $35,000. But lead with the story underneath: subscription revenue beat by $48k only because price rose (+$183k) while Cloudberry had 30 fewer customers than planned (−$135k). Services missed by $28k, the biggest miss. Then answer the follow-ups below out loud before you open them.",
 followups:[
  {q:"Revenue beat budget. Is that good news?",a:"Only partly. The beat came from price: revenue per customer was 6.7% above plan. Customer count was 30 below plan (−4.7%), which is the leading indicator for next year's revenue. I'd want to know whether the price rise is causing the shortfall in new customers or extra churn."},
  {q:"What would you look at next?",a:"New customers vs churned customers, to see whether we sold less or lost more. Then the services miss: is it fewer onboarding projects (which would link to fewer new customers) or lower utilisation of the team. And whether the S&M underspend is timing or a hiring delay that also explains the weaker new business."},
  {q:"Which variances would you leave out of a CFO summary?",a:"R&D (−$12k, 1.7%) and G&A (+$12k, 3.6%) are small and probably timing. I'd mention them in one line and spend the time on customers, price and services."}]},

{id:"iv-three-statement",cat:"interview",kind:"case",level:"Advanced",timer:15,name:"Link the three statements, fast",fns:["SUM"],xl:["references"],
 sum:"A whiteboard favourite on a spreadsheet: build net income, cash flow and the balance sheet links in minutes, then answer \"what if depreciation goes up by $10?\"",
 syntax:"One sheet: income statement, cash flow, balance sheet links",
 why:"Almost every FP&A interview asks some version of \"walk me through how the statements connect\". Doing it with live numbers makes the links stick: net income feeds cash flow and retained earnings, and the cash flow lands on the balance sheet.",
 args:[["Net income","Revenue − costs − depreciation − tax"],["Cash from operations","Net income + depreciation − working capital build"],["Free cash flow","Cash from operations − capex"],["Balance sheet","Cash and retained earnings roll forward"],["The $10 question","Depreciation is non-cash but tax-deductible"]],
 sheets:[{name:"Model",data:[["FY2027 quick model","$"],["Revenue",15000000],["Operating costs",13800000],["Depreciation",400000],["Tax rate","25%"],["EBIT"],["Tax"],["Net income"],[],
   ["Cash flow"],["Increase in receivables",150000],["Increase in deferred revenue",900000],["Capex",500000],["Cash from operations"],["Free cash flow"],[],
   ["Balance sheet"],["Opening cash",7169000],["Closing cash"],["Opening retained earnings",2000000],["Closing retained earnings"],[],
   ["Interview test: depreciation up $10"],["Net income impact"],["Cash impact"]]}],
 fmt:{"Model!B":"usd","Model!B5":"pct"},size:[26,3],
 steps:[
  {title:"Net income",text:"Fill B6 (EBIT: revenue − operating costs − depreciation), B7 (tax at the rate in B5) and B8 (net income).",ans:{B6:"=B2-B3-B4",B7:"=B6*B5",B8:"=B6-B7"},hint:"B6: =B2-B3-B4. B7: =B6*B5. B8: =B6-B7."},
  {title:"Cash flow",text:"In B14, cash from operations: net income, plus depreciation, minus the increase in receivables, plus the increase in deferred revenue. In B15, free cash flow after capex.",ans:{B14:"=B8+B4-B11+B12",B15:"=B14-B13"},hint:"B14: =B8+B4-B11+B12. B15: =B14-B13."},
  {title:"Balance sheet",text:"Roll the balance sheet forward. B19: closing cash. B21: closing retained earnings.",ans:{B19:"=B18+B15",B21:"=B20+B8"},hint:"Closing cash = opening + free cash flow. Retained earnings = opening + net income."},
  {title:"The $10 question",text:"If depreciation rises by $10, what happens to net income (B24) and to cash (B25)? Use the tax rate in B5.",ans:{B24:"=-10*(1-B5)",B25:"=10*B5"},hint:"Net income falls by the after-tax amount: −10 × (1 − tax rate). Cash rises by the tax saved: 10 × tax rate."}],
 finish:"Net income $600k, cash from operations $1.75M, free cash flow $1.25M, closing cash $8.419M. And the classic: $10 more depreciation lowers net income by $7.50 but raises cash by $2.50, because depreciation isn't cash and it cuts the tax bill.",
 followups:[
  {q:"Walk me through the $10 depreciation change on all three statements.",a:"Income statement: EBIT down $10, tax down $2.50, net income down $7.50. Cash flow: start from net income (−$7.50), add back depreciation (+$10), so cash is up $2.50. Balance sheet: cash +$2.50, PP&E −$10 (assets −$7.50), retained earnings −$7.50. It balances."},
  {q:"Why is cash from operations so much higher than net income here?",a:"Two reasons: depreciation ($400k) is a non-cash expense, and customers pay annually up front, so deferred revenue grew by $900k. That's cash in the bank for revenue we haven't recognised yet. Receivables growing by $150k pulls a little back."},
  {q:"What's the risk in that deferred revenue cash?",a:"It's an obligation, not a gift: we owe the service. If growth slows, billings slow and that cash boost shrinks or reverses, so runway can drop faster than the P&L suggests."}]},

{id:"iv-saas-screen",cat:"interview",kind:"case",level:"Intermediate",timer:15,name:"Screen a SaaS company's metrics",fns:["SUM","IF","AND"],xl:["if","and-or"],
 sum:"The interviewer hands you two years of data for Fernway, a SaaS company the CFO is looking at, and asks: \"Is this an efficient business?\"",
 syntax:"Data block for FY2025 and FY2026, metrics below",
 why:"Analyst and investor-facing FP&A interviews love this one. It tests whether you know the standard SaaS metrics cold and whether you can turn six numbers into a verdict.",
 args:[["ARR bridge","Opening + new + expansion + churn"],["NRR","How existing customers grew"],["CAC and payback","Cost to win a customer and months to earn it back"],["LTV:CAC","Lifetime gross profit vs acquisition cost; 3× is the usual bar"],["Verdict","Combine two tests in one IF"]],
 sheets:[{name:"Fernway",data:[["Fernway","FY2025","FY2026"],["Opening ARR",8000000,9600000],["New ARR",2000000,2600000],["Expansion ARR",600000,900000],["Churned ARR",-1000000,-920000],["Closing ARR"],["S&M spend",3880000,4500000],["New customers",120,135],["Gross margin","74%","76%"],["Annual logo churn","11%","11.5%"],[],
   ["FY2026 metric",null,"Value"],["ARR growth"],["Net revenue retention"],["CAC"],["Average new ACV"],["CAC payback (months)"],["LTV"],["LTV : CAC"],["Verdict"]]}],
 fmt:{"Fernway!B2":"usd","Fernway!C2":"usd","Fernway!B3":"usd","Fernway!C3":"usd","Fernway!B4":"usd","Fernway!C4":"usd","Fernway!B5":"usd","Fernway!C5":"usd","Fernway!B6":"usd","Fernway!C6":"usd","Fernway!B7":"usd","Fernway!C7":"usd","Fernway!B9":"pct","Fernway!C9":"pct","Fernway!B10":"pct","Fernway!C10":"pct","Fernway!C13":"pct","Fernway!C14":"pct","Fernway!C15":"usd","Fernway!C16":"usd","Fernway!C18":"usd"},size:[21,3],
 steps:[
  {title:"Close the bridge",text:"Fill closing ARR for both years in B6:C6.",ans:fillRight(6,"=SUM({c}2:{c}5)",["B","C"]),hint:"=SUM(B2:B5), then Fill right. Churn is already negative."},
  {title:"Growth and retention",text:"For FY2026: C13, ARR growth. C14, net revenue retention (opening + expansion + churn, ÷ opening).",ans:{C13:"=C6/C2-1",C14:"=(C2+C4+C5)/C2"},hint:"Growth: =C6/C2-1. NRR leaves out new ARR: =(C2+C4+C5)/C2."},
  {title:"CAC and payback",text:"C15: CAC (S&M ÷ new customers). C16: average new ACV (new ARR ÷ new customers). C17: payback in months (CAC ÷ monthly gross profit per customer).",ans:{C15:"=C7/C8",C16:"=C3/C8",C17:"=C15/(C16/12*C9)"},hint:"C17: =C15/(C16/12*C9)."},
  {title:"LTV and LTV:CAC",text:"C18: LTV (ACV × gross margin ÷ logo churn). C19: LTV ÷ CAC.",ans:{C18:"=C16*C9/C10",C19:"=C18/C15"},hint:"C18: =C16*C9/C10. C19: =C18/C15."},
  {title:"Verdict",text:"In C20, show \"Efficient\" when LTV:CAC is at least 3 and payback is 24 months or less. Otherwise \"Fix efficiency\".",ans:{C20:"=IF(AND(C19>=3,C17<=24),\"Efficient\",\"Fix efficiency\")"},uses:["AND"],hint:"IF(AND(C19>=3, C17<=24), \"Efficient\", \"Fix efficiency\")."}],
 finish:"Fernway grew ARR 26.9% with NRR just under 100%. LTV:CAC is a healthy 3.8×, but payback is about 27 months, so the verdict is \"Fix efficiency\": it earns back its acquisition cost, just slowly. Now the follow-ups.",
 followups:[
  {q:"LTV:CAC is 3.8×. Why isn't that enough?",a:"LTV assumes customers stay about 8.7 years (1 ÷ 11.5% churn). That's a long time to wait, and the estimate is fragile. Payback of 27 months means each new customer is cash-negative for over two years, so fast growth burns cash. Investors look at both."},
  {q:"Which single lever would you pull first?",a:"Expansion. NRR of 99.8% means existing customers are flat. Getting NRR to 105% would add about $500k of ARR a year with no acquisition cost, and it improves LTV too. Second lever: CAC, by checking which channels drive the $33k per customer."},
  {q:"What else would you ask for?",a:"Cohort retention (is churn improving for newer customers?), CAC by channel and segment, gross margin trend (the 2-point improvement is good: why?), and cash burn, to see how long they can afford a 27-month payback."}]},

{id:"iv-business-case",cat:"interview",kind:"case",level:"Advanced",timer:15,name:"Should we hire 10 more sales reps?",fns:["SUM","IF"],xl:["references"],
 sum:"A case-style question: the VP of Sales wants 10 reps. Build the first-year business case with ramp and quota attainment, then give a recommendation.",
 syntax:"Assumptions on top, quarterly plan below",
 why:"Business-case questions test judgement as much as Excel. The interviewer wants a simple, assumption-driven model, a clear answer, and to hear which assumption could change it.",
 args:[["Assumptions block","Every driver in one place, locked with $"],["Ramp","New reps aren't productive on day one"],["Attainment","Most reps don't hit 100% of quota"],["Efficiency","New ARR per $1 of cost"],["Recommendation","A clear Hire or Wait"]],
 sheets:[{name:"Case",data:[["Assumption","Value"],["New reps",10],["Cost per rep per year",150000],["New ARR quota per productive rep per quarter",150000],["Quota attainment","70%"],[],
   ["Plan","Q1","Q2","Q3","Q4","Year"],["Ramp (% productive)","0%","50%","100%","100%"],["Cost"],["Productive reps"],["New ARR"],[],["New ARR per $1 of cost"],["Decision"]]}],
 fmt:{"Case!B3":"usd","Case!B4":"usd","Case!B5":"pct","Case!B8":"pct","Case!C8":"pct","Case!D8":"pct","Case!E8":"pct","Case!B9":"usd","Case!C9":"usd","Case!D9":"usd","Case!E9":"usd","Case!F9":"usd","Case!B11":"usd","Case!C11":"usd","Case!D11":"usd","Case!E11":"usd","Case!F11":"usd"},size:[15,6],
 steps:[
  {title:"Cost",text:"In B9:E9, the quarterly cost of the new reps. Total the year in F9.",ans:Object.assign(fillRight(9,"=$B$2*$B$3/4",Q),{F9:"=SUM(B9:E9)"}),hint:"=$B$2*$B$3/4 in B9, Fill right to E9. F9: =SUM(B9:E9)."},
  {title:"Ramp",text:"In B10:E10, productive reps: new reps × that quarter's ramp %.",ans:fillRight(10,"=$B$2*{c}8",Q),hint:"=$B$2*B8, then Fill right."},
  {title:"New ARR",text:"In B11:E11, new ARR: productive reps × quota × attainment. Total the year in F11.",ans:Object.assign(fillRight(11,"={c}10*$B$4*$B$5",Q),{F11:"=SUM(B11:E11)"}),hint:"=B10*$B$4*$B$5, Fill right. F11: =SUM(B11:E11)."},
  {title:"Recommend",text:"In B13, new ARR per $1 of cost for the year. In B14, show \"Hire\" if it's at least 1, otherwise \"Wait\".",ans:{B13:"=F11/F9",B14:"=IF(B13>=1,\"Hire\",\"Wait\")"},uses:["IF"],hint:"B13: =F11/F9. B14: =IF(B13>=1, \"Hire\", \"Wait\")."}],
 finish:"Ten reps cost $1.5M in year one and add about $2.63M of new ARR at 70% attainment: $1.75 of ARR per $1 of cost, so hire. Now try attainment at 40% in B5: it falls to exactly $1.00. That's the assumption to pressure-test with the VP.",
 followups:[
  {q:"What's the biggest risk in this case?",a:"Attainment and ramp. At 40% attainment the case breaks even on year-one ARR. I'd check what last year's new hires actually achieved, and whether marketing can generate enough pipeline to keep 10 more reps busy."},
  {q:"ARR isn't cash. How does that change the answer?",a:"The $2.63M is annual recurring revenue added during the year, so recognised revenue in year one is much lower, roughly half, because deals land through the year. With $1.5M of cost, year one is cash-negative; payback comes in year two, as long as those customers renew."},
  {q:"Would you hire all 10 at once?",a:"I'd suggest hiring in two waves of five, a quarter apart. It halves the risk if attainment disappoints, gives sales leadership time to onboard properly, and the second wave can be stopped if the first misses its ramp targets."}]}
];

/* Each interview case is a single sheet: use plain data and unprefixed formats. */
for(const l of LESSONS_H){l.data=l.sheets[0].data;delete l.sheets;
  l.fmt=Object.fromEntries(Object.entries(l.fmt).map(([k,v])=>[k.slice(k.indexOf("!")+1),v]))}
