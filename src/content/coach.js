/* Commentary coach: real-looking variances with notes from the budget owner.
   The learner writes the commentary a CFO would read; src/coach/grader.js scores it.
   `causes` are words that show the learner used the notes (any one counts).
   Numbers match the lessons (December close, Q3 interview case). */
export const COACH=[
{id:"services-dec",line:"Services revenue",period:"December 2026",kind:"Revenue",budget:75000,actual:58000,
 facts:["Two onboarding projects worth $14k moved to January at the customers' request. Both are signed.","One small project ($3k) was cancelled when that customer churned.","Services team headcount is unchanged."],
 causes:["onboard","project","slip","moved","delay","january","cancel","churn"],
 model:"Services revenue was $17k (22.7%) below budget. $14k is timing: two signed onboarding projects moved to January at the customers' request. The other $3k is a permanent loss from a project cancelled when the customer churned. We expect January services to be about $14k above budget."},

{id:"ga-dec",line:"General & admin",period:"December 2026",kind:"Cost",budget:115000,actual:104000,
 facts:["The annual audit fee invoice ($8k) hasn't arrived and wasn't accrued.","Recruiting fees were $3k lower: two hires came through referrals.","An office move is planned for March."],
 causes:["audit","accru","invoice","recruit","referral"],
 model:"G&A was $11k (9.6%) favourable. $8k is timing: the audit fee wasn't accrued and will be booked in January, so it reverses. $3k is a real saving on recruiting fees from two referral hires. Excluding the audit timing, G&A is $3k under budget."},

{id:"subs-q3",line:"Subscription revenue",period:"Q3 FY2026",kind:"Revenue",budget:2880000,actual:2928000,
 facts:["Renewal prices rose 6.7% from July, worth $183k in the quarter.","Cloudberry ended the quarter with 30 fewer customers than plan (−$135k). New sales slowed after the price rise; churn was in line with plan."],
 causes:["price","customer","fewer","volume","new sales","new business","pipeline"],
 model:"Subscription revenue beat budget by $48k (1.7%), but the mix matters: the July price rise added $183k while we ended with 30 fewer customers than plan (−$135k), as new sales slowed after the increase. The price gain is permanent; the customer shortfall is the risk. We're reviewing the new-business pipeline and will update the Q4 forecast."},

{id:"sm-q3",line:"Sales & marketing",period:"Q3 FY2026",kind:"Cost",budget:1050000,actual:1010000,
 facts:["Two sales hires started in October instead of August (saving $30k in Q3).","A $10k trade show deposit was paid in October instead of September.","The digital ad budget was spent in full."],
 causes:["hire","hiring","start","october","trade show","event","deposit"],
 model:"Sales & marketing was $40k (3.8%) under budget, all timing: two sales hires started in October rather than August ($30k) and a $10k trade show deposit moved to Q4. Q4 spend will run about $40k over budget as these catch up, and the late hires partly explain this quarter's weaker new business."},

{id:"cor-dec",line:"Cost of revenue",period:"December 2026",kind:"Cost",budget:228000,actual:236000,
 facts:["Hosting cost $6k more because a data migration ran two systems in parallel for the month. The migration finished on 20 December.","A support contractor covered the holidays for $2k."],
 causes:["hosting","migration","parallel","support","contractor","holiday"],
 model:"Cost of revenue was $8k (3.5%) over budget. $6k is one-off: hosting ran two systems in parallel during the data migration, which finished in December. $2k was holiday support cover. Both are temporary, so we expect January to be back on budget."}
];
