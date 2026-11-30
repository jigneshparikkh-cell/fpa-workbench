/* Five questions per category. a = index of the right option. */
export const QUIZZES={
foundations:[
 {q:"Cloudberry has revenue of $10M and cost of revenue of $2.6M. What is its gross margin?",o:["26%","74%","$7.4M","35%"],a:1,why:"Gross profit is $7.4M; divided by $10M revenue that's 74%."},
 {q:"Which of these sits below gross profit on a SaaS P&L?",o:["Hosting costs","Support team salaries","Sales & marketing","Payment processing fees"],a:2,why:"S&M is an operating expense. Hosting, support and payment fees are usually cost of revenue."},
 {q:"Revenue grew from $8M to $10M. What is the YoY growth?",o:["20%","25%","2%","80%"],a:1,why:"10 ÷ 8 − 1 = 0.25, so 25%."},
 {q:"You have revenue for 2021, 2022, 2023, 2024 and 2025. How many years go into the CAGR?",o:["5","4","3","It depends on the growth"],a:1,why:"CAGR counts the gaps between values: 2021 to 2025 is 4 years."},
 {q:"Why show P&L lines as a % of revenue?",o:["It makes the numbers smaller","Auditors require it","To compare periods and companies of different sizes","Excel calculates faster"],a:2,why:"A common-size P&L puts every period on the same scale."}],
variance:[
 {q:"Budgeted marketing spend was $330,000; actual was $318,000. Is that favourable or unfavourable?",o:["Favourable","Unfavourable","Neither","Depends on revenue"],a:0,why:"Spending less than budget on a cost line is favourable."},
 {q:"Revenue came in at $61,000 against a $70,000 budget. What is the variance %?",o:["−12.9%","−14.8%","12.9%","−9%"],a:0,why:"(61,000 − 70,000) ÷ 70,000 = −12.9%."},
 {q:"Why use ABS in a materiality flag?",o:["To round the number","So large under-spends are flagged as well as overspends","To ignore revenue lines","To convert % to $"],a:1,why:"ABS drops the sign, so a big miss in either direction counts."},
 {q:"Customers rose but ARPA fell. Which variance captures the extra customers?",o:["Price variance","Volume variance","Mix variance","Spending variance"],a:1,why:"Volume variance is the change in quantity, valued at the budget price."},
 {q:"Volume variance is +$10,000 and price variance is −$4,000. What is the total revenue variance?",o:["+$14,000","−$6,000","+$6,000","+$10,000"],a:2,why:"Volume and price add up to the total: 10,000 − 4,000 = 6,000."}],
drivers:[
 {q:"Opening ARR $9.6M, new $210K, expansion $80K, contraction −$20K, churn −$60K. What is closing ARR?",o:["$9.81M","$9.89M","$9.97M","$9.73M"],a:0,why:"9,600 + 210 + 80 − 20 − 60 = 9,810 thousand."},
 {q:"What makes a model 'driver-based'?",o:["It uses macros","Results are calculated from operational inputs like leads and price","It has many sheets","It only uses actuals"],a:1,why:"Drivers are the causes; the model calculates results from them."},
 {q:"2,000 leads convert at 1.5% and each new customer pays $18,000 a year. What is the new ARR?",o:["$36,000","$540,000","$270,000","$30,000"],a:1,why:"2,000 × 1.5% = 30 customers; 30 × $18,000 = $540,000."},
 {q:"Where should the conversion rate live in a model?",o:["Typed inside each formula","In one labelled assumption cell","In a comment","In the chart title"],a:1,why:"One cell, referenced with $, so changing it updates everything."},
 {q:"10 engineers at $140,000 with 25% burden. What is the monthly cost?",o:["$116,667","$145,833","$1,750,000","$175,000"],a:1,why:"10 × 140,000 × 1.25 ÷ 12 = $145,833."}],
kpis:[
 {q:"Which metric can be above 100%?",o:["Gross revenue retention","Net revenue retention","Logo churn","Gross margin"],a:1,why:"NRR includes expansion, so existing customers can grow past 100%. GRR can't."},
 {q:"S&M spend $1M won 50 customers. What is CAC?",o:["$50,000","$20,000","$2,000","$200,000"],a:1,why:"1,000,000 ÷ 50 = $20,000."},
 {q:"ACV $18,000, gross margin 75%, annual churn 12%. What is LTV?",o:["$150,000","$112,500","$13,500","$2,160"],a:1,why:"18,000 × 0.75 ÷ 0.12 = $112,500."},
 {q:"Revenue growth 30% and EBITDA margin −5%. What is the Rule of 40 score, and does it pass?",o:["35%, it passes","25%, it fails","40%, it passes","35%, it fails"],a:1,why:"30% + (−5%) = 25%, well short of 40%."},
 {q:"Which burn multiple is best?",o:["0.5","1.5","2.5","4.0"],a:0,why:"Lower is better: $0.50 of burn for every $1 of net new ARR."}],
forecast:[
 {q:"MRR is $800,000 and grows 3% a month. What is next month's MRR?",o:["$803,000","$824,000","$830,000","$24,000"],a:1,why:"800,000 × 1.03 = $824,000."},
 {q:"What does 'phasing' a budget mean?",o:["Cutting it in phases","Spreading an annual number across months","Approving it in stages","Converting it to another currency"],a:1,why:"Phasing splits the annual figure into monthly amounts, often with seasonality."},
 {q:"Seasonality weights should add up to…",o:["12","100%","The annual target","Whatever last year's did"],a:1,why:"They're shares of the year, so they total 100%."},
 {q:"In a rolling forecast after August closes, what does the outlook use for September?",o:["The budget","The actual","The forecast","Zero"],a:2,why:"September is still open, so it uses the forecast."},
 {q:"Why keep 'last closed month' in one cell?",o:["It looks tidy","One change moves every month from forecast to actual","Excel needs it","It hides the budget"],a:1,why:"Every IF reads that cell, so closing a month is a one-cell update."}],
scenarios:[
 {q:"B1 holds 2. What does =CHOOSE(B1, 30, 38, 22) return?",o:["30","38","22","2"],a:1,why:"CHOOSE returns the 2nd value."},
 {q:"Which INDEX formula behaves like =CHOOSE($B$1,C4,D4,E4)?",o:["=INDEX(C4:E4,$B$1)","=INDEX($B$1,C4:E4)","=INDEX(C4:E4,1)","=MATCH($B$1,C4:E4)"],a:0,why:"INDEX(range, n) returns the nth item of the range."},
 {q:"Goal Seek's 'By changing cell' must be…",o:["A formula","A value (input) cell","The result cell","A blank cell"],a:1,why:"Goal Seek changes an input until the formula cell hits the target."},
 {q:"Fixed costs $690,000, revenue per customer $1,350, variable costs 25%. Roughly how many customers to break even?",o:["511","681","920","2,044"],a:1,why:"690,000 ÷ (1,350 × 0.75) ≈ 681."},
 {q:"What's a sign of a weak downside case?",o:["It's only slightly below base","It changes several drivers","It shows lower cash","It's shown next to base"],a:0,why:"A downside a whisker below base doesn't help the board plan for a bad year."}],
threestatement:[
 {q:"Where does net income go on the balance sheet?",o:["Cash","Retained earnings","Deferred revenue","Paid-in capital"],a:1,why:"Closing retained earnings = opening + net income."},
 {q:"Cloudberry bills $16M and recognises $14.6M of revenue. What happens to deferred revenue?",o:["Falls by $1.4M","Rises by $1.4M","Rises by $16M","No change"],a:1,why:"Closing = opening + billings − revenue, so it grows by $1.4M."},
 {q:"Revenue is $14.6M and DSO is 50 days. What is accounts receivable?",o:["$1.46M","$2.0M","$2.92M","$730,000"],a:1,why:"14.6M × 50 ÷ 365 = $2.0M."},
 {q:"Accounts receivable grows by $288,000. On the indirect cash flow, that line is…",o:["+$288,000","−$288,000","Zero, it isn't cash","Shown under capex"],a:1,why:"More receivables means cash not yet collected, so it reduces operating cash."},
 {q:"Cash $7.2M, monthly burn $300,000. What is the runway?",o:["24 months","12 months","30 months","36 months"],a:0,why:"7.2M ÷ 0.3M = 24 months."}],
board:[
 {q:"Logo churn target is 10% and actual is 11.5%. Lower is better, amber band 5%. What status?",o:["Green","Amber","Red","It depends on revenue"],a:2,why:"Amber would need churn at or below 10.5%. 11.5% is worse, so it's red."},
 {q:"In a revenue bridge, budget is $3.33M and the steps add up to −$30,000. Where does the bridge end?",o:["$3.36M","$3.30M","$3.33M","$30,000"],a:1,why:"Budget plus the steps: 3,330,000 − 30,000 = $3.30M, which must equal actual."},
 {q:"Sales & marketing rose from $3.88M to $4.5M. Its impact in an EBITDA bridge is…",o:["+$620,000","−$620,000","−$4.5M","Zero, it's below EBITDA"],a:1,why:"Higher cost lowers EBITDA: last year minus this year = −$620,000."},
 {q:"What should variance commentary add that a formula can't?",o:["The variance amount","Whether it's favourable","The reason and what happens next","The percentage"],a:2,why:"Formulas write the 'what'. Only the analyst knows the 'why' and the outlook."},
 {q:"Which chart best shows ARR against plan over eight quarters?",o:["Pie","Line","Stacked area of every plan","Scatter"],a:1,why:"A trend over time against a target is a line chart with two series."}],
monthend:[
 {q:"The GL export totals $1,877,000 and the trial balance says $1,851,000. What do you do first?",o:["Load the GL anyway","Find the $26,000 difference before loading","Change the trial balance","Spread the difference across lines"],a:1,why:"Actuals that don't tie produce wrong variances. Find the cause, here a journal posted twice, before anything else."},
 {q:"E2 holds =COUNTIF($A$2:A2,A2) and is filled down. What does it count?",o:["Every copy of the Ref in the whole column","How many times the Ref has appeared so far","The number of rows","Blank cells"],a:1,why:"Only the start of the range is locked, so it grows row by row. The first copy shows 1 and repeats show 2 or more."},
 {q:"Which criterion makes SUMIFS skip rows flagged \"Duplicate\"?",o:["\"=Duplicate\"","\"<>Duplicate\"","\"Duplicate*\"","\">Duplicate\""],a:1,why:"\"<>\" means not equal to, so every row except the flagged ones is added."},
 {q:"December closed. Where should January's forecast start?",o:["The January budget","December's actual","Last January's actual","The average of the year"],a:1,why:"A reforecast starts from what actually happened, then applies the drivers."},
 {q:"Services revenue is $17k (22.7%) under budget. What must the commentary add?",o:["The variance amount","The percentage","Why it happened and what happens next","The budget figure"],a:2,why:"A formula can write the amount and the %. Only the analyst knows the reason and the outlook."}]
};
