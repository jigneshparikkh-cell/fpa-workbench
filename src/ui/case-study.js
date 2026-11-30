import {tplLinks} from "../builder/builder.js";
import {CATS, LESSONS} from "../content/index.js";
import {$, S, answerText, checkTask, endEdit, esc, feedback, lessonCells, markDone, mountSheet, pk, refresh, showSheet, syncSheetSets} from "./core.js";
import {jumpBtn, pathBar, verBadge, wireJump, wirePathLinks} from "./paths-tour.js";
import {chartSVG, rangeCells} from "./tools-pivot-chart-cf.js";
import {lsGet, lsSet} from "./tools-practice.js";

/* ---------- case studies: multi-step projects on one workbook ---------- */
const CASE_KEY="fp.case.v1";
function caseProg(id){return (lsGet(CASE_KEY,{})||{})[id]||0}
function setCaseProg(id,n){const all=lsGet(CASE_KEY,{})||{};all[id]=n;lsSet(CASE_KEY,all)}
/* Optional close clock for timed cases (l.timer = target minutes). It never stops the learner:
   it just records how long each day took, so they can try to beat it next time. */
const CLOCK_KEY="fp.clock.v1";let clockTick=null;
const clockAll=()=>lsGet(CLOCK_KEY,{})||{};
function clockGet(id){return clockAll()[id]||{ms:0,done:false}}
function clockSet(id,v){const all=clockAll();all[id]=v;lsSet(CLOCK_KEY,all)}
const mmss=ms=>{const t=Math.floor(ms/1000);return `${String(Math.floor(t/60)).padStart(2,"0")}:${String(t%60).padStart(2,"0")}`};
function clockHTML(l){return l.timer?`<div class="clock" id="clock" role="timer" aria-live="off"><b>${l.cat==="interview"?"Interview clock":"Close clock"}</b><span class="meta">Target ${l.timer}:00</span><span class="t" id="clkT">00:00</span><button class="btn" id="clkBtn" type="button">Start the clock</button></div>`:""}
function mountClock(l){
  if(clockTick){clearInterval(clockTick.id);clockTick.save();clockTick=null}
  if(!l.timer||!$("#clock"))return {stop:()=>null};
  let st=clockGet(l.id),runFrom=0;
  const now=()=>st.ms+(runFrom?Date.now()-runFrom:0);
  const save=()=>{if(runFrom){st.ms=now();runFrom=0}clockSet(l.id,st)};
  function paint(){const t=$("#clkT"),b=$("#clkBtn");if(!t)return;const ms=now();t.textContent=mmss(ms);
    $("#clock").classList.toggle("over",ms>l.timer*60000);$("#clock").classList.toggle("done",st.done);
    b.textContent=st.done?"Reset clock":runFrom?"Pause":st.ms?"Resume":"Start the clock"}
  $("#clkBtn").addEventListener("click",()=>{
    if(st.done){st={ms:0,done:false};clockSet(l.id,st)}
    else if(runFrom)save();else runFrom=Date.now();
    paint()});
  const id=setInterval(()=>{if(!$("#clock")){clearInterval(id);save();clockTick=null;return}paint()},500);
  clockTick={id,save};paint();
  return {stop(){const used=runFrom||st.ms>0;if(!used||st.done)return st.done?st.ms:null;st.ms=now();runFrom=0;st.done=true;clockSet(l.id,st);paint();return st.ms},
    reset(){runFrom=0;st={ms:0,done:false};clockSet(l.id,st);paint()}};
}
function clockNote(l,ms){
  if(ms===null||!l.timer)return "";
  let t=` ${l.cat==="interview"?"Finished":"Closed"} in <b>${mmss(ms)}</b> against a ${l.timer}:00 target${ms<=l.timer*60000?". Nicely inside it.":". Try it again to beat the target."}`;
  const days=LESSONS.filter(x=>x.cat===l.cat&&x.timer);
  if(days[days.length-1]===l){const c=days.map(x=>clockGet(x.id));
    if(c.every(x=>x.done))t+=` Whole close: <b>${mmss(c.reduce((a,x)=>a+x.ms,0))}</b> against ${days.reduce((a,x)=>a+x.timer,0)} minutes.`}
  return t;
}

function viewCase(l){
  const cat=CATS.find(c=>c.id===l.cat);const i=LESSONS.indexOf(l);const prev=LESSONS[i-1],next=LESSONS[i+1];
  let prog=Math.min(caseProg(l.id),l.steps.length);let cur=Math.min(prog,l.steps.length-1);
  const allAns=Object.assign({},...l.steps.map(s=>s.ans));
  $("#main").innerHTML=`<article class="page">
    ${pathBar(l)}<div class="headrow"><a class="eyebrow" href="#cat-${cat.id}">${esc(cat.name)}</a>${verBadge(l)}<span class="ver">${l.steps.length} steps</span></div>
    <h1 style="margin-top:6px">${esc(l.name)}</h1>
    <p class="lede">${esc(l.sum)}</p>${jumpBtn()}${clockHTML(l)}
    <section class="why"><h2>The brief</h2><p>${esc(l.why)}</p></section>
    <section><h2>Skills you'll combine</h2><div class="tblwrap"><table class="argtable"><tbody>${l.args.map(a=>`<tr><td>${esc(a[0])}</td><td>${esc(a[1])}</td></tr>`).join("")}</tbody></table></div></section>
    <section><h2 id="practice" tabindex="-1">Project</h2>
      <ol class="csteps" id="csteps" aria-label="Steps"></ol>
      <div class="taskcard" id="ccard"></div>
      <div id="sheet"></div>
      ${l.chart?`<div class="chartwrap" style="margin-top:14px"><div class="meta" style="margin-bottom:6px">Live chart of ${esc(l.chart.labels)} and ${esc(l.chart.values)} on the ${esc(l.sheets[l.chart.sheet].name)} sheet</div><div class="chartbox" id="chartbox"></div></div>`:""}
    </section>
    ${l.followups?`<section><h2>What the interviewer asks next</h2><p class="meta" style="margin:-6px 0 12px">Say your answer out loud first, as you would in the room. Then open the model answer and compare.</p>
      <div class="followups">${l.followups.map((f,k)=>`<details><summary><span class="n">Q${k+1}</span>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join("")}</div></section>`:""}
    ${tplLinks(l)}
    <nav class="pager">${prev?`<a href="#${prev.id}"><small>Previous</small>${esc(prev.name)}</a>`:"<span></span>"}${next?`<a class="next" href="#${next.id}"><small>Next</small>${esc(next.name)}</a>`:`<a class="next" href="#sandbox"><small>All done?</small>Open the Sandbox</a>`}</nav>
  </article>`;
  wireJump();wirePathLinks($("#main"));
  const clock=mountClock(l);
  function drawChart(){
    if(!l.chart||!$("#chartbox")||!S)return;const ch=l.chart;
    const L=rangeCells(ch.labels),V=rangeCells(ch.values);const rows=[["Label",ch.name]];
    L.forEach((p,k)=>{const q=V[k];const lab=S.sh.valueIn(ch.sheet,p[0],p[1]),v=S.sh.valueIn(ch.sheet,q[0],q[1]);if(lab!==null&&lab!==""&&typeof lab!=="object"&&typeof v==="number")rows.push([String(lab),v])});
    $("#chartbox").innerHTML=rows.length>1?chartSVG(rows,ch.type||"column",[ch.name],{B:"usd"}):`<div class="empty-pv">The chart fills in once the summary has numbers.</div>`;
  }
  const first=Object.keys(l.steps[cur].ans)[0];
  mountSheet($("#sheet"),{cells:lessonCells(l),rows:(l.size||[])[0]||12,cols:(l.size||[])[1]||6,taskCells:Object.keys(l.steps[cur].ans),answers:allAns,start:first,fmt:l.fmt,saveKey:l.id,
    onReset:()=>{setCaseProg(l.id,0);if(clock.reset)clock.reset();viewCase(l)},onChange:drawChart});
  function renderSteps(){
    $("#csteps").innerHTML=l.steps.map((s,k)=>{const st=k<prog?"done":k===cur?"cur":"todo";
      return `<li class="${st}${k===cur?" on":""}"><button type="button" data-k="${k}" ${k>prog?"disabled":""} aria-current="${k===cur?"step":"false"}"><span class="n">${k<prog?"✓":k+1}</span>${esc(s.title)}</button></li>`}).join("");
  }
  function renderStep(){
    const s=l.steps[cur];const keys=Object.keys(s.ans);
    renderSteps();
    $("#ccard").innerHTML=`<div class="lbl">Step ${cur+1} of ${l.steps.length} · ${esc(s.title)}${cur<prog?" · done ✓":""}</div><p>${esc(s.text)}</p>
      <div class="actions"><button class="btn task" id="checkBtn" type="button">Check step</button><button class="btn" id="hintBtn" type="button">Hint</button><button class="btn ghost" id="ansBtn" type="button">Show answer</button></div>
      <div id="fb" class="fb" hidden></div>`;
    S.taskAll=keys;S.marks={};const p=pk(keys[0],S.names);
    if(p.si!==S.si)showSheet(p.si);syncSheetSets();S.sel={r:p.r,c:p.c};const d=S.dirty;S.dirty=false;refresh();S.dirty=d;
    $("#hintBtn").addEventListener("click",()=>feedback("info","<b>Hint.</b> "+esc(s.hint)));
    $("#ansBtn").addEventListener("click",()=>feedback("info",s.answer?(s.answer.startsWith("=")?`In <b>${esc(keys[0])}</b>: <code>${esc(s.answer)}</code>`:`<b>Answer.</b> ${esc(s.answer)}`):answerText(s)));
    $("#checkBtn").addEventListener("click",()=>{if(S.editing)endEdit(true);checkTask(l,{task:s,onPass:note=>{
      if(cur>=prog){prog=cur+1;setCaseProg(l.id,prog)}
      renderSteps();
      if(prog>=l.steps.length&&cur===l.steps.length-1){markDone(l.id);feedback("ok",`<b>Project complete.</b> ${esc(l.finish)}${clockNote(l,clock.stop())}`);return}
      feedback("ok",`Step ${cur+1} done. ${note} <button class="btn" id="nextStep" type="button">Next step →</button>`);
      $("#nextStep").addEventListener("click",()=>{cur=Math.min(prog,l.steps.length-1);renderStep();$("#ccard").scrollIntoView({block:"nearest"})});
    }})});
  }
  $("#csteps").addEventListener("click",e=>{const b=e.target.closest("button[data-k]");if(!b||b.disabled)return;cur=+b.dataset.k;renderStep()});
  renderStep();drawChart();
  if(prog>=l.steps.length)feedback("ok",`<b>Project complete.</b> ${esc(l.finish)} Pick any step above to review it.`);
}

export {viewCase};
