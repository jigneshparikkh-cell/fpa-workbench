/* FP&A foundations + Variance analysis. Every lesson uses Cloudberry Software (see company.js). */
import {fill, fmtRange} from "./helpers.js";

/* November 2026 budget vs actual, shared by the variance lessons. */
const NOV=[
  ["Subscription revenue","Revenue",780000,820000],
  ["Services revenue","Revenue",70000,61000],
  ["Cost of revenue","Cost",215000,228000],
  ["Sales & marketing","Cost",330000,318000],
  ["Research & development","Cost",225000,231000],
  ["General & admin","Cost",110000,98000]
];

export const LESSONS_A=[
/* ---------------- FOUNDATIONS ---------------- */
{id:"pnl", cat:"foundations", level:"Beginner", name:"The SaaS P&L", fns:["SUM"], xl:["formulas","sum-avg-count"],
 sum:"How a software company's profit and loss statement is built, from revenue down to operating income.",
 syntax:"Revenue − Cost of revenue = Gross profit − Operating expenses = Operating income",
 why:"The P&L is the first thing you'll open in any FP&A job. Budgets, forecasts and variances are all versions of it. At Cloudberry, revenue is mostly subscriptions, and the big costs are people: engineers, sales reps and support.",
 args:[["Revenue","Subscription revenue (recurring) plus services revenue (onboarding, one-off)"],["Cost of revenue","What it costs to deliver the product: hosting, support staff, payment fees"],["Gross profit","Revenue minus cost of revenue. Pays for everything below it"],["Operating expenses","Sales & marketing, research & development (R&D), and general & admin (G&A)"],["Operating income","Gross profit minus operating expenses. Negative means an operating loss"]],
 data:[["Cloudberry P&L","FY2025"],["Subscription revenue",9200000],["Services revenue",800000],["Total revenue"],["Cost of revenue",2600000],["Gross profit"],["Sales & marketing",3900000],["Research & development",2700000],["General & admin",1300000],["Total operating expenses"],["Operating income"]],
 ex:{B4:"=B2+B3",B10:"=SUM(B7:B9)"},
 fmt:{B:"usd"}, size:[13,3],
 task:{text:"Finish Cloudberry's FY2025 P&L: work out Gross profit in B6 and Operating income in B11.", ans:{B6:"=B4-B5",B11:"=B6-B10"}, hint:"Gross profit is Total revenue minus Cost of revenue. Operating income is Gross profit minus Total operating expenses."},
 tips:["Keep costs as positive numbers on a P&L and subtract them. Mixing signs is the most common source of wrong totals.","A growing SaaS company often runs an operating loss on purpose: it spends ahead of revenue to win customers.","Never type a subtotal as a number. If an input changes, a typed subtotal stays wrong."]},

{id:"margins", cat:"foundations", level:"Beginner", name:"Margins and % of revenue", fns:[], xl:["references"],
 sum:"Show every P&L line as a percentage of revenue, so you can compare months, years and companies of any size.",
 syntax:"Line ÷ Total revenue   →   =B3/$B$2",
 why:"Saying 'S&M is $3.9M' means little on its own. Saying 'S&M is 39% of revenue' lets the CFO compare it with last year, with the budget and with other SaaS companies. This is called a common-size P&L.",
 args:[["Gross margin","Gross profit ÷ revenue. SaaS companies usually land between 70% and 80%"],["Opex ratios","S&M, R&D and G&A each ÷ revenue"],["Operating margin","Operating income ÷ revenue"],["$B$2","Lock the revenue cell so every row divides by the same number"]],
 data:[["Line","FY2025","% of revenue"],["Total revenue",10000000],["Cost of revenue",2600000],["Gross profit"],["Sales & marketing",3900000],["Research & development",2700000],["General & admin",1300000],["Operating income"]],
 put:{B4:"=B2-B3",B8:"=B4-SUM(B5:B7)"},
 ex:{C2:"=B2/$B$2"},
 fmt:{B:"usd",C:"pct"}, size:[10,3],
 task:{text:"Fill C3:C8 with each line as a % of total revenue. Write it once in C3 and Fill down.", ans:fill("C3","=B{r}/$B$2",3,8), hint:"Divide by revenue and lock it: =B3/$B$2. Without the $, the revenue cell moves down as you fill."},
 tips:["Cloudberry's gross margin is 74%: healthy for SaaS. Below 65% usually means hosting or support costs need a look.","Operating margin here is −5%. Investors will accept that only while growth is strong.","If every % after the first row is #DIV/0! or odd, the revenue reference moved. Add $."]},

{id:"growth", cat:"foundations", level:"Beginner", name:"Growth rates: YoY and CAGR", fns:[], xl:["formulas"],
 sum:"Measure how fast revenue grows year over year, and the average yearly growth across several years.",
 syntax:"YoY = This year ÷ Last year − 1      CAGR = (End ÷ Start)^(1 ÷ years) − 1",
 why:"Growth is the number SaaS boards ask about first. YoY shows each year's jump; CAGR (compound annual growth rate) smooths a lumpy history into one comparable figure.",
 args:[["YoY growth","=B3/B2-1. 0.25 means 25% growth"],["CAGR","The steady yearly rate that gets you from the start value to the end value"],["Years in CAGR","The number of gaps, not the number of values. 2021 to 2025 is 4 years"],["^","Raises to a power. ^(1/4) is the fourth root"]],
 data:[["Year","Revenue","YoY growth"],[2021,3100000],[2022,4600000],[2023,6200000],[2024,8000000],[2025,10000000]],
 put:{E1:"CAGR 2021–2025"},
 ex:{C3:"=B3/B2-1"},
 fmt:{B:"usd",C:"pct",F1:"pct"}, size:[8,6],
 task:{text:"Fill C4:C6 with YoY growth, then put the 2021–2025 CAGR in F1.", ans:Object.assign(fill("C4","=B{r}/B{p}-1",4,6),{F1:"=(B6/B2)^(1/4)-1"}), hint:"YoY: =B4/B3-1, then Fill down. CAGR: =(B6/B2)^(1/4)-1, because there are 4 years between 2021 and 2025.", answerNote:"Excel's =RRI(4,B2,B6) gives the same CAGR."},
 tips:["Growth slows as a company gets bigger: 48% then 35% then 29% then 25% is a normal SaaS pattern.","A common mistake is ^(1/5) for five data points. Count the gaps.","CAGR hides volatility. Show YoY next to it so a bad year isn't buried."]},

/* ---------------- VARIANCE ANALYSIS ---------------- */
{id:"bva", cat:"variance", level:"Beginner", name:"Budget vs actual", fns:[], xl:["formulas","references"],
 sum:"Compare what happened with what was planned, in dollars and as a percentage.",
 syntax:"Variance $ = Actual − Budget      Variance % = Variance $ ÷ Budget",
 why:"Every month-end, FP&A produces a budget vs actual (BvA) report. It's the start of every conversation with department heads: where did we land, and why?",
 args:[["Budget","The plan agreed before the year started"],["Actual","What the books show after month-end close"],["Variance $","Actual minus budget. The size of the gap"],["Variance %","The gap relative to budget, so small lines and big lines can be compared"]],
 data:[["November 2026","Budget","Actual","Variance $","Variance %"],...NOV.map(r=>[r[0],r[2],r[3]])],
 ex:{D2:"=C2-B2",E2:"=D2/B2"},
 fmt:{B:"usd",C:"usd",D:"usd",E:"pct"}, size:[9,5],
 task:{text:"Fill D3:E7 with the variance in dollars and percent for every line. The first row is done for you.", ans:Object.assign(fill("D3","=C{r}-B{r}",3,7),fill("E3","=D{r}/B{r}",3,7)), hint:"Variance $ is Actual − Budget (=C3-B3). Variance % divides it by the budget (=D3/B3). Fill each column down.", answerNote:"Then select E3 and Fill down to E7."},
 tips:["Pick one sign rule and stick to it. Actual − Budget is the most common.","With this rule, a positive cost variance means you spent more than planned. That's bad news: see the next lesson.","Variance % on a tiny budget line can look huge. Always read it with the $ amount."]},

{id:"fav-unfav", cat:"variance", level:"Beginner", name:"Favourable or unfavourable?", fns:["IF"], xl:["if"],
 sum:"Flip the sign for cost lines so a positive variance always means good news, then label each line F or U.",
 syntax:"=IF(B2=\"Revenue\", D2−C2, C2−D2)",
 why:"Readers of a variance report shouldn't have to think about signs. More revenue is good; more cost is bad. A single 'favourable' variance column makes the story obvious at a glance.",
 args:[["Favourable (F)","Revenue above budget, or costs below budget"],["Unfavourable (U)","Revenue below budget, or costs above budget"],["Type column","Tells the formula whether the line is revenue or cost"],["IF","Picks the right subtraction for each type"]],
 data:[["November 2026","Type","Budget","Actual","Variance","F / U"],...NOV],
 ex:{E2:"=IF(B2=\"Revenue\",D2-C2,C2-D2)",F2:"=IF(E2>=0,\"F\",\"U\")"},
 fmt:{C:"usd",D:"usd",E:"usd"}, size:[9,6],
 task:{text:"Fill E3:F7: a signed variance where positive means favourable, and an F or U label.", ans:Object.assign(fill("E3","=IF(B{r}=\"Revenue\",D{r}-C{r},C{r}-D{r})",3,7),fill("F3","=IF(E{r}>=0,\"F\",\"U\")",3,7)), uses:["IF"], hint:"For revenue, Actual − Budget. For costs, Budget − Actual. Then IF(E3>=0,\"F\",\"U\").", answerNote:"Then Fill down F3 to F7: =IF(E3>=0,\"F\",\"U\")."},
 tips:["Cost of revenue came in $13,000 over budget: unfavourable, even though the raw Actual − Budget is positive.","Some teams show costs as negative numbers so one formula works everywhere. Pick one convention per workbook.","Label the column 'Fav / (Unfav)' in reports so readers know the sign rule."]},

{id:"materiality", cat:"variance", level:"Intermediate", name:"Which variances need a comment?", fns:["IF","AND","ABS"], xl:["and-or","if"],
 sum:"Flag only the variances big enough to explain, using a dollar threshold and a percentage threshold together.",
 syntax:"=IF(AND(ABS(D2)>=$I$1, ABS(E2)>=$I$2), \"Yes\", \"No\")",
 why:"A full P&L has hundreds of lines. Nobody wants commentary on a $400 miss. Most finance teams set materiality thresholds, such as 'explain anything over $10,000 and over 5%', so the review focuses on what matters.",
 args:[["$ threshold","Ignores lines where the money involved is small"],["% threshold","Ignores big lines that landed close to plan"],["AND","Both tests must be true"],["ABS","Removes the sign, so a $12,000 under-spend counts as much as a $12,000 overspend"]],
 data:[["November 2026","Budget","Actual","Var $","Var %","Comment?"],...NOV.map(r=>[r[0],r[2],r[3]])],
 put:Object.assign({H1:"$ threshold",I1:10000,H2:"% threshold",I2:"5%"},fill("D2","=C{r}-B{r}",2,7),fill("E2","=D{r}/B{r}",2,7)),
 ex:{F2:"=IF(AND(ABS(D2)>=$I$1,ABS(E2)>=$I$2),\"Yes\",\"No\")"},
 fmt:{B:"usd",C:"usd",D:"usd",E:"pct",I1:"usd",I2:"pct"}, size:[9,9],
 task:{text:"Fill F3:F7 with Yes when a line breaks both thresholds in I1 and I2, and No otherwise.", ans:fill("F3","=IF(AND(ABS(D{r})>=$I$1,ABS(E{r})>=$I$2),\"Yes\",\"No\")",3,7), uses:["AND"], hint:"Wrap each variance in ABS, compare with the locked thresholds, and combine the two tests with AND."},
 tips:["Services missed by 12.9%, but only $9,000: below the $ threshold, so no comment needed this month.","Without ABS, under-spends never get flagged. Under-spends often mean a hire slipped, which matters for the forecast.","Keep the thresholds in cells, not inside the formula, so the CFO can change them."]},

{id:"price-volume", cat:"variance", level:"Advanced", name:"Price and volume variance", fns:[], xl:["formulas","references"],
 sum:"Split a revenue variance into the part caused by selling more or fewer units (volume) and the part caused by a different price (price).",
 syntax:"Volume = (Actual qty − Budget qty) × Budget price      Price = (Actual price − Budget price) × Actual qty",
 why:"Subscription revenue beat budget. Was it more customers, or did each customer pay more? The answer changes the forecast: extra customers keep paying, a one-off price bump might not.",
 args:[["Qty","Customers on each plan this month"],["ARPA","Average revenue per account per month: the 'price'"],["Volume variance","Revenue gained or lost from the change in customers, at budget prices"],["Price variance","Revenue gained or lost from the change in ARPA, on actual customers"],["Check","Volume + price = actual revenue − budget revenue"]],
 data:[["Plan","Budget qty","Budget ARPA","Actual qty","Actual ARPA","Volume var","Price var","Total var"],["Starter",300,500,320,480],["Growth",180,1500,176,1560],["Enterprise",25,5000,27,5100]],
 ex:{F2:"=(D2-B2)*C2",G2:"=(E2-C2)*D2",H2:"=F2+G2"},
 fmt:{C:"usd",E:"usd",F:"usd",G:"usd",H:"usd"}, size:[7,8],
 task:{text:"Fill F3:H4 with the volume, price and total variance for Growth and Enterprise.", ans:Object.assign(fill("F3","=(D{r}-B{r})*C{r}",3,4),fill("G3","=(E{r}-C{r})*D{r}",3,4),fill("H3","=F{r}+G{r}",3,4)), hint:"Volume uses the budget price: =(D3-B3)*C3. Price uses the actual quantity: =(E3-C3)*D3. Total is the sum.", answerNote:"Fill each column down one row."},
 tips:["Growth lost 4 customers (−$6,000) but raised ARPA (+$10,560): net favourable.","Check your work: the total variance should equal Actual qty × Actual price − Budget qty × Budget price.","Some teams add a third 'mix' variance when products have very different margins. Price and volume cover most month-end questions."]}
];
