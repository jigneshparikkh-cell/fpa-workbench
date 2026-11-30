/* Commentary coach: write the "why" behind a variance and get it graded.
   The rubric check is free and runs in the browser. AI feedback is a Pro feature and needs
   a grading service (see src/coach/grader.js and docs/AI-GRADING.md). */
import {COACH} from "../content/coach.js";
import {aiAvailable, gradeAI, gradeRubric} from "../coach/grader.js";
import {isPro, requirePro} from "../pro/pro-gate.js";
import {$, esc, usd} from "./core.js";
import {lsGet, lsSet} from "./tools-practice.js";

const KEY="fp.coach.v1";
const AI_CTX={title:"AI feedback on your commentary",intro:"The rubric check is free. Pro adds feedback that reads your commentary like a reviewer would:",
  perks:["Catches reasoning errors, like calling a permanent loss timing","One specific suggestion per criterion","Works on every scenario in the coach","Plus .xlsx downloads of every template"]};
const state=()=>lsGet(KEY,{})||{};
function saveState(id,patch){const all=state();all[id]=Object.assign({},all[id],patch);lsSet(KEY,all)}
const varOf=sc=>sc.kind==="Revenue"?sc.actual-sc.budget:sc.budget-sc.actual;

export function viewCoachHome(){
  const st=state();
  $("#main").innerHTML=`<div class="page narrow" style="max-width:860px">
    <a class="eyebrow" href="#">Practise like the job</a><h1 style="margin-top:6px">Commentary coach</h1>
    <p class="lede">Formulas can say what moved. Only you can say why. Read the budget owner's notes, write the comment a CFO would read, and get it checked against the six things every good variance comment has.</p>
    <div class="cats">${COACH.map(sc=>{const v=varOf(sc),b=(st[sc.id]||{}).best;
      return `<a class="cat" href="#coach-${sc.id}"><div class="lbl">${esc(sc.period)}</div><h3>${esc(sc.line)}</h3><p>${v>=0?"Favourable":"Unfavourable"} by ${usd(Math.abs(v))} (${(Math.abs(v/sc.budget)*100).toFixed(1)}%)</p><div class="meta">${b!==undefined?`Best score ${b}/6`:"Not tried yet"}</div></a>`}).join("")}</div>
  </div>`;
}

export function viewCoach(id){
  const sc=COACH.find(x=>x.id===id);if(!sc){location.replace("#coach");return}
  const v=varOf(sc),pct=Math.abs(v/sc.budget)*100;const st=state()[sc.id]||{};
  const i=COACH.indexOf(sc),next=COACH[i+1];
  $("#main").innerHTML=`<article class="page narrow" style="max-width:860px">
    <div class="headrow"><a class="eyebrow" href="#coach">Commentary coach</a><span class="ver">${esc(sc.period)}</span></div>
    <h1 style="margin-top:6px">Explain the ${esc(sc.line.toLowerCase())} variance</h1>
    <div class="tblwrap" style="margin-top:14px"><table class="argtable coachnums"><tbody>
      <tr><td>Budget</td><td>${usd(sc.budget)}</td></tr><tr><td>Actual</td><td>${usd(sc.actual)}</td></tr>
      <tr><td>Fav / (Unfav)</td><td><b>${v<0?"-":"+"}${usd(Math.abs(v))}</b> (${pct.toFixed(1)}%, ${v>=0?"favourable":"unfavourable"})</td></tr></tbody></table></div>
    <section class="why"><h2>Notes from the budget owner</h2><ul class="tips">${sc.facts.map(f=>`<li>${esc(f)}</li>`).join("")}</ul></section>
    <section><h2>Your commentary</h2>
      <p class="meta" style="margin:-6px 0 8px">Two or three sentences for the CFO's pack. Not every note matters: pick what explains the number.</p>
      <textarea id="cm" class="coachbox" rows="5" spellcheck="true" placeholder="${esc(sc.line)} was …">${esc(st.draft||"")}</textarea>
      <div class="actions" style="margin-top:10px"><button class="btn task" id="ckBtn" type="button">Check my commentary</button>
        <button class="btn" id="aiBtn" type="button">AI feedback${isPro()?"":` <span class="pro">Pro</span>`}</button>
        <button class="btn ghost" id="mdBtn" type="button"${st.tried?"":" hidden"}>Show a model answer</button>
        <span class="meta" id="wc" style="align-self:center"></span></div>
      <div id="fb" class="fb" hidden></div>
      <div id="res"></div>
    </section>
    <nav class="pager"><a href="#coach"><small>Back</small>All scenarios</a>${next?`<a class="next" href="#coach-${next.id}"><small>Next</small>${esc(next.line)}, ${esc(next.period)}</a>`:`<a class="next" href="#daily"><small>All done?</small>Today's daily challenge</a>`}</nav>
  </article>`;
  const box=$("#cm");
  const count=()=>{const n=(box.value.trim().match(/\S+/g)||[]).length;$("#wc").textContent=n?`${n} words`:""};
  box.addEventListener("input",()=>{saveState(sc.id,{draft:box.value});count()});count();
  const show=r=>{
    $("#fb").hidden=true;
    $("#res").innerHTML=`<div class="coachres ${r.score===6?"ok":""}"><div class="lbl">${r.source==="ai"?"AI feedback":"Rubric check"} · ${r.score} of 6</div>
      <ul>${r.criteria.map(c=>`<li class="${c.met?"met":"miss"}"><span class="mk" aria-hidden="true">${c.met?"✓":"✗"}</span><div><b>${esc(c.label)}</b><span class="sr-only">${c.met?" met":" missing"}</span>${c.feedback?` <span>${esc(c.feedback)}</span>`:""}</div></li>`).join("")}</ul>
      ${r.summary?`<p>${esc(r.summary)}</p>`:""}${r.source==="rubric"?`<p class="meta">The rubric check looks for the pieces, not the quality of the reasoning. AI feedback reads it like a reviewer would.</p>`:""}</div>`;
    const best=Math.max(r.score,(state()[sc.id]||{}).best||0);saveState(sc.id,{tried:true,best});$("#mdBtn").hidden=false;
  };
  const empty=()=>{if(box.value.trim())return false;$("#fb").hidden=false;$("#fb").className="fb bad";$("#fb").textContent="Write your commentary first.";box.focus();return true};
  $("#ckBtn").addEventListener("click",()=>{if(empty())return;show(gradeRubric(sc,box.value))});
  $("#aiBtn").addEventListener("click",()=>{if(empty())return;requirePro(async()=>{
    if(!aiAvailable()){$("#fb").hidden=false;$("#fb").className="fb info";$("#fb").innerHTML="<b>AI feedback isn't switched on for this site yet.</b> It needs a small grading service with an API key, which comes with hosting. Until then, the rubric check runs instead.";const r=gradeRubric(sc,box.value);show(r);$("#fb").hidden=false;return}
    $("#aiBtn").disabled=true;$("#aiBtn").textContent="Reading your commentary…";
    try{show(await gradeAI(sc,box.value))}
    catch(e){show(gradeRubric(sc,box.value));$("#fb").hidden=false;$("#fb").className="fb bad";$("#fb").textContent=`${e.message} Showing the rubric check instead.`}
    finally{$("#aiBtn").disabled=false;$("#aiBtn").innerHTML="AI feedback"}
  },AI_CTX)});
  $("#mdBtn").addEventListener("click",()=>{$("#fb").hidden=false;$("#fb").className="fb info";$("#fb").innerHTML=`<b>One good answer.</b> ${esc(sc.model)}`});
}
