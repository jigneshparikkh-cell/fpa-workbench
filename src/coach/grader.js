/* Commentary grading, behind one swappable interface.

   gradeRubric(scenario, text)  free, instant, runs in the browser. Checks for the six
                                things every good variance comment has (CRITERIA below).
   gradeAI(scenario, text)      sends the same rubric to a grading service you host, which
                                asks an AI model to judge it. Off until VITE_COACH_API_URL is
                                set. The request and response shapes are in docs/AI-GRADING.md.

   Both return {criteria:[{id,label,met,feedback}], summary, source}. */

const env=import.meta.env||{};
export const COACH_API_URL=(env.VITE_COACH_API_URL||"").trim();
export const aiAvailable=()=>!!COACH_API_URL;

export const CRITERIA=[
  {id:"number",label:"States the size",description:"Gives the variance amount or percentage, matching the numbers."},
  {id:"direction",label:"Says which way",description:"Makes clear whether it is favourable or unfavourable (above or below budget)."},
  {id:"cause",label:"Explains why",description:"Names the real driver from the budget owner's notes, not just 'higher than expected'."},
  {id:"timing",label:"Timing or permanent",description:"Says whether the variance will reverse (timing, one-off) or is permanent."},
  {id:"next",label:"What happens next",description:"Gives the outlook or action: what it means for next month, the forecast or the plan."},
  {id:"concise",label:"Short and plain",description:"Between 12 and 70 words, in plain sentences a CFO can read aloud."}
];

const words=t=>(t.trim().match(/[\w$%.,'-]+/g)||[]).length;
function numberPatterns(sc){
  const v=Math.abs(sc.actual-sc.budget),k=Math.round(v/1000),pct=Math.abs((sc.actual-sc.budget)/sc.budget*100);
  const kStr=String(k),full=v.toLocaleString("en-US");
  return [new RegExp(`\\$?\\s?${kStr}\\s?(k|thousand)\\b`,"i"),new RegExp(`\\$?${full.replace(/,/g,",?")}\\b`),
    new RegExp(`${pct.toFixed(1).replace(".","\\.")}\\s?%`),new RegExp(`\\b${Math.round(pct)}\\s?%`)];
}
const DIRECTION=/\b(favourabl|favorabl|unfavourabl|unfavorabl|above|below|over|under|ahead|behind|beat|missed|short|higher|lower|overspen|underspen|saving)/i;
const TIMING=/\b(timing|one[- ]off|phasing|slip|moved|delay|temporar|permanent|recurr|ongoing|structural|revers|catch(es)? up|catch-up|won't repeat|will not repeat|one time|one-time|real saving|lost for good)/i;
const NEXT=/\b(will|expect(s|ing)?\b|expected to|forecast|next (month|quarter)|january|february|q[1-4]|plan|action|recover|monitor|follow[- ]up|review|reforecast|outlook|going forward)/i;

export function gradeRubric(sc,text){
  const t=text||"";const lower=t.toLowerCase();const n=words(t);
  const has={
    number:numberPatterns(sc).some(re=>re.test(t)),
    direction:DIRECTION.test(t),
    cause:sc.causes.some(c=>lower.includes(c)),
    timing:TIMING.test(t),
    next:NEXT.test(t),
    concise:n>=12&&n<=70
  };
  const tip={
    number:`Give the size: about $${Math.round(Math.abs(sc.actual-sc.budget)/1000)}k or ${(Math.abs((sc.actual-sc.budget)/sc.budget)*100).toFixed(1)}%.`,
    direction:"Say plainly whether it's favourable or unfavourable, above or below budget.",
    cause:"Use the budget owner's notes: name what actually caused it.",
    timing:"Say whether it reverses (timing, one-off) or is permanent. The CFO always asks.",
    next:"Finish with what happens next: the effect on next month, the forecast or an action.",
    concise:n<12?"Too short to tell the story. Aim for two or three sentences.":"Too long. Cut to two or three sentences: a CFO reads dozens of these."
  };
  const good={number:"You quantified it.",direction:"Direction is clear.",cause:"You named the real driver.",timing:"You said whether it reverses.",next:"You gave the outlook.",concise:`${n} words: easy to read aloud.`};
  const criteria=CRITERIA.map(c=>({id:c.id,label:c.label,met:has[c.id],feedback:has[c.id]?good[c.id]:tip[c.id]}));
  const score=criteria.filter(c=>c.met).length;
  const summary=score===6?"Board-ready. Compare with the model answer for wording ideas.":score>=4?"Close. Fix the missing pieces and check again.":"Start with the size, the cause and whether it reverses.";
  return {criteria,score,summary,source:"rubric"};
}

/* AI grading. The service receives the scenario, the learner's text and the rubric, and
   returns one verdict per criterion. Anything malformed is treated as an error. */
export async function gradeAI(sc,text){
  if(!COACH_API_URL)throw new Error("AI grading isn't connected on this site yet.");
  const res=await fetch(COACH_API_URL,{method:"POST",headers:{"Content-Type":"application/json"},
    body:JSON.stringify({scenario:{line:sc.line,period:sc.period,kind:sc.kind,budget:sc.budget,actual:sc.actual,facts:sc.facts},answer:text,rubric:CRITERIA})});
  if(!res.ok)throw new Error(`The grading service answered ${res.status}.`);
  const data=await res.json();
  if(!data||!Array.isArray(data.criteria))throw new Error("The grading service sent an answer this page can't read.");
  const criteria=CRITERIA.map(c=>{const r=data.criteria.find(x=>x&&x.id===c.id)||{};return {id:c.id,label:c.label,met:r.met===true,feedback:String(r.feedback||"")}});
  return {criteria,score:criteria.filter(c=>c.met).length,summary:String(data.summary||""),source:"ai"};
}
