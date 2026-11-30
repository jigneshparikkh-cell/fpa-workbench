/* Case studies: multi-step projects on one Cloudberry workbook. */
import {fill, fillRight, fmtRange} from "./helpers.js";

const Q4=["B","C","D","E"];
const GL=[["2026-11-01","Subscription revenue",410000],["2026-11-15","Subscription revenue",395000],["2026-11-30","Subscription revenue",15000],
  ["2026-11-10","Services revenue",38000],["2026-11-24","Services revenue",23000],["2026-11-05","Cost of revenue",150000],["2026-11-30","Cost of revenue",78000],
  ["2026-11-03","Sales & marketing",200000],["2026-11-18","Sales & marketing",118000],["2026-11-30","Research & development",231000],
  ["2026-11-12","General & admin",60000],["2026-11-28","General & admin",38000]];

export const LESSONS_D=[
{id:"case-month-end",cat:"cases",kind:"case",level:"Intermediate",name:"Month-end variance pack",fns:["SUMIFS","IF","AND","ABS"],xl:["sumifs","tables-sumifs"],
 sum:"Close November at Cloudberry: pull actuals from the general ledger, calculate favourable variances, flag what needs a comment, and handle a late accrual.",
 syntax:"Pack sheet + a GL Table on the GL sheet",
 why:"It's working day 3 of the close. The CFO wants the November variance pack by lunch: actuals by P&L line, the variance against budget, which lines need commentary, and the operating income result. Then accounting books one more accrual.",
 args:[["SUMIFS on a Table","Actuals by P&L line from the GL"],["IF","Favourable variance for revenue and cost lines"],["AND + ABS","Materiality flags"],["SUMIFS with a type","Operating income from revenue and cost lines"],["Tables grow","A late journal flows through"]],
 sheets:[{name:"Pack",data:[["November 2026","Type","Budget","Actual","Fav / (Unfav)","Var %","Comment?",null,"$ threshold",10000],
    ["Subscription revenue","Revenue",780000,null,null,null,null,null,"% threshold","5%"],["Services revenue","Revenue",70000],["Cost of revenue","Cost",215000],["Sales & marketing","Cost",330000],["Research & development","Cost",225000],["General & admin","Cost",110000],[],["Operating income"]]},
  {name:"GL",data:[["Date","Line","Amount"],...GL]}],
 tables:[{name:"GL",sheet:"GL",ref:"A1:C13"}],
 fmt:{"Pack!C":"usd","Pack!D":"usd","Pack!E":"usd","Pack!F":"pct","Pack!J1":"usd","Pack!J2":"pct","GL!C":"usd"},size:[12,10],
 steps:[
  {title:"Actuals from the GL",text:"On Pack, total each line's actuals in D2:D7. The GL sheet holds a Table called GL with Date, Line and Amount.",ans:fill("D2","=SUMIFS(GL[Amount],GL[Line],A{r})",2,7),uses:["GL["],hint:"SUMIFS adds GL[Amount] where GL[Line] matches the line name in column A.",answer:"=SUMIFS(GL[Amount], GL[Line], A2), then Fill down to D7."},
  {title:"Favourable variance",text:"In E2:E7, show the variance so that positive always means favourable: actual minus budget for revenue, budget minus actual for costs.",ans:fill("E2","=IF(B{r}=\"Revenue\",D{r}-C{r},C{r}-D{r})",2,7),uses:["IF"],hint:"IF(B2=\"Revenue\", D2-C2, C2-D2)."},
  {title:"Variance %",text:"In F2:F7, show each variance as a % of budget.",ans:fill("F2","=E{r}/C{r}",2,7),hint:"Variance ÷ budget, then Fill down."},
  {title:"Flag for commentary",text:"In G2:G7, show \"Explain\" when a line breaks both thresholds in J1 and J2. Otherwise leave it blank (\"\").",ans:fill("G2","=IF(AND(ABS(E{r})>=$J$1,ABS(F{r})>=$J$2),\"Explain\",\"\")",2,7),uses:["AND"],hint:"AND(ABS(E2)>=$J$1, ABS(F2)>=$J$2) inside an IF. Lock the thresholds."},
  {title:"Operating income",text:"In C9 and D9, work out budget and actual operating income: revenue lines minus cost lines. Then the favourable variance in E9.",ans:{C9:"=SUMIFS(C2:C7,$B$2:$B$7,\"Revenue\")-SUMIFS(C2:C7,$B$2:$B$7,\"Cost\")",D9:"=SUMIFS(D2:D7,$B$2:$B$7,\"Revenue\")-SUMIFS(D2:D7,$B$2:$B$7,\"Cost\")",E9:"=D9-C9"},uses:["SUMIFS"],hint:"SUMIFS the column where Type is \"Revenue\", minus SUMIFS where Type is \"Cost\". Lock the Type range so you can Fill right. E9 is simply actual minus budget.",answer:"C9: =SUMIFS(C2:C7,$B$2:$B$7,\"Revenue\")-SUMIFS(C2:C7,$B$2:$B$7,\"Cost\"), Fill right to D9. E9: =D9-C9."},
  {title:"A late accrual",text:"Accounting booked a $12,000 marketing accrual after you started. On GL, add it in row 14 under the table: 2026-11-30, Sales & marketing, 12000. Check that the pack updates.",ans:{D5:"=SUMIFS(GL[Amount],GL[Line],A5)"},
   check:sh=>{const t=sh.tables()[0];if(t.r1<13)return "Add the accrual in row 14 of the GL sheet, right under the table.";const line=String(sh.valueIn(1,13,1)||"").toLowerCase(),amt=sh.valueIn(1,13,2);if(line!=="sales & marketing"||Math.abs(+amt-12000)>0.001)return "Row 14 is in the table. Check it says Sales & marketing in B14 and 12000 in C14.";return ""},
   hint:"Click the GL tab and type the three values into A14:C14.",answer:"On GL, type 2026-11-30 in A14, Sales & marketing in B14 and 12000 in C14. Sales & marketing lands exactly on budget."}],
 finish:"Pack done. November operating income is $24,000 better than budget. Subscription revenue (+$40,000) and lower G&A (+$12,000) more than cover the cost of revenue overspend (−$13,000). Those three lines get a comment; after the accrual, marketing is exactly on budget."},

{id:"case-saas-plan",cat:"cases",kind:"case",level:"Advanced",name:"Build the FY2027 SaaS plan",fns:["SUM"],xl:["references","sheets-refs"],
 sum:"Build Cloudberry's quarterly plan from a sheet of assumptions: the ARR bridge, revenue, gross profit, CAC and payback.",
 syntax:"Plan sheet + an Assumptions sheet",
 why:"Budget season. The CFO wants a first draft of the FY2027 plan that's fully driven by assumptions, so the leadership team can debate the inputs instead of the arithmetic.",
 args:[["Cross-sheet references","Every driver comes from Assumptions"],["$ locking","Assumptions stay fixed as you Fill right"],["ARR bridge","Opening + new + expansion + churn"],["Revenue from ARR","Average ARR in the quarter ÷ 4"],["Unit economics","CAC and payback for each quarter"]],
 sheets:[{name:"Plan",data:[["FY2027 plan","Q1","Q2","Q3","Q4","FY"],["Opening ARR"],["New ARR"],["Expansion ARR"],["Churned ARR"],["Closing ARR"],[],["Revenue"],["Gross profit"],["S&M spend","=Assumptions!$B$8","=Assumptions!$B$8","=Assumptions!$B$8","=Assumptions!$B$8"],["CAC"],["CAC payback (months)"]]},
  {name:"Assumptions",data:[["Assumption","Value"],["Opening ARR",12000000],["New customers per quarter",75],["Average new ACV",19000],["Expansion (% of opening ARR, per quarter)","2.5%"],["Churn (% of opening ARR, per quarter)","2%"],["Gross margin","77%"],["S&M spend per quarter",1200000]]}],
 fmt:Object.assign(fmtRange("B2:F11","usd","Plan!"),{"Assumptions!B2":"usd","Assumptions!B4":"usd","Assumptions!B5":"pct","Assumptions!B6":"pct","Assumptions!B7":"pct","Assumptions!B8":"usd"}),size:[14,6],
 steps:[
  {title:"Opening ARR",text:"On Plan, Q1 opens with the opening ARR from Assumptions. Put it in B2.",ans:{B2:"=Assumptions!B2"},uses:["Assumptions!"],hint:"Type = then click the Assumptions tab and the opening ARR, then press Enter."},
  {title:"New ARR",text:"In B3:E3, new ARR each quarter is new customers × average new ACV, both from Assumptions.",ans:fillRight(3,"=Assumptions!$B$3*Assumptions!$B$4",Q4),uses:["Assumptions!"],hint:"=Assumptions!$B$3*Assumptions!$B$4 in B3. Lock both with $, then Fill right to E3."},
  {title:"Expansion",text:"In B4:E4, expansion ARR is the quarter's opening ARR × the expansion rate.",ans:fillRight(4,"={c}2*Assumptions!$B$5",Q4),hint:"=B2*Assumptions!$B$5. Only the opening ARR should move as you fill. Q2 to Q4 show $0 until step 5 fills their opening ARR."},
  {title:"Churn",text:"In B5:E5, churned ARR is the opening ARR × the churn rate, as a negative number.",ans:fillRight(5,"=-{c}2*Assumptions!$B$6",Q4),hint:"=-B2*Assumptions!$B$6, then Fill right."},
  {title:"Close and roll forward",text:"In B6:E6, closing ARR is the sum of the bridge. Then make Q2 to Q4 open with the previous quarter's closing ARR (C2:E2).",ans:Object.assign(fillRight(6,"=SUM({c}2:{c}5)",Q4),fillRight(2,"={b}6",["C","D","E"])),hint:"B6: =SUM(B2:B5), Fill right. C2: =B6, Fill right to E2.",answer:"B6: =SUM(B2:B5), Fill right to E6. C2: =B6, Fill right to E2."},
  {title:"Revenue",text:"Revenue in a quarter is roughly the average of opening and closing ARR, divided by 4. Fill B8:E8, then total the year in F8.",ans:Object.assign(fillRight(8,"=({c}2+{c}6)/2/4",Q4),{F8:"=SUM(B8:E8)"}),hint:"=(B2+B6)/2/4 in B8, Fill right to E8. F8: =SUM(B8:E8)."},
  {title:"Gross profit",text:"In B9:E9, gross profit is revenue × the gross margin. Total the year in F9.",ans:Object.assign(fillRight(9,"={c}8*Assumptions!$B$7",Q4),{F9:"=SUM(B9:E9)"}),hint:"=B8*Assumptions!$B$7, Fill right. F9: =SUM(B9:E9)."},
  {title:"CAC",text:"In B11:E11, CAC is S&M spend ÷ new customers per quarter.",ans:fillRight(11,"={c}10/Assumptions!$B$3",Q4),hint:"=B10/Assumptions!$B$3, then Fill right."},
  {title:"CAC payback",text:"In B12:E12, payback months = CAC ÷ (ACV ÷ 12 × gross margin).",ans:fillRight(12,"={c}11/(Assumptions!$B$4/12*Assumptions!$B$7)",Q4),hint:"=B11/(Assumptions!$B$4/12*Assumptions!$B$7). Keep the brackets."}],
 finish:"Plan done. ARR grows from $12.0M to about $18.0M, FY2027 revenue comes to about $15.0M, and CAC payback holds at 13.1 months. Now change an assumption, such as churn to 3%, and the whole plan updates."}
];
