import {CATS, LESSONS, QUIZZES} from "../content/index.js";
import {$, A, KEY, S, a2rc, display, done, esc, feedback, fmtNum, lessonCells, makeSheet, markDone, mountSheet, pctFmt, refresh, renderNav, renderProgress, usd} from "./core.js";
import {opt, rangeCells, shiftRefs, toolShell} from "./tools-pivot-chart-cf.js";

/* ---------- local storage: quiz scores and saved sheet work ---------- */
const QKEY="fp.quiz.v1",WKEY="fp.work.v1.";
function lsGet(k,def){try{const v=localStorage.getItem(k);return v===null?def:JSON.parse(v)}catch(e){return def}}
function lsSet(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}}
function lsDel(k){try{localStorage.removeItem(k)}catch(e){}}
let quizBest=lsGet(QKEY,{});
function workKeys(){const out=[];try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.startsWith(WKEY))out.push(k)}}catch(e){}return out}

/* ---------- Data validation ---------- */
const DV_ALLOW={any:"Any value",whole:"Whole number",decimal:"Decimal",list:"List",date:"Date",textlen:"Text length",custom:"Custom"};
const DV_OPS={between:"between",gte:"greater than or equal to",lte:"less than or equal to"};
function dvItems(sh,src){
  src=String(src||"").trim().replace(/^=/,"");
  const cells=rangeCells(src);
  if(cells&&/^\$?[A-Z]+\$?\d+(:\$?[A-Z]+\$?\d+)?$/i.test(src))return cells.map(([r,c])=>sh.value(r,c)).filter(v=>v!==null&&v!=="").map(String);
  return src.split(",").map(x=>x.trim()).filter(Boolean);
}
/* returns "" if ok, or the error message */
function dvCheck(sh,rule,r,c,text){
  if(!rule||rule.type==="any")return "";
  const t=String(text).trim();if(t==="")return "";
  const msg=rule.msg||"This value doesn't match the validation rule for this cell.";
  const inRange=v=>{const a=+rule.min,b=+rule.max;if(rule.op==="gte")return v>=a;if(rule.op==="lte")return v<=b;return v>=Math.min(a,b)&&v<=Math.max(a,b)};
  if(rule.type==="whole"||rule.type==="decimal"){const v=+t.replace(/,/g,"");if(t.startsWith("=")||isNaN(v))return msg;if(rule.type==="whole"&&!Number.isInteger(v))return msg;return inRange(v)?"":msg}
  if(rule.type==="textlen")return inRange(t.length)?"":msg;
  if(rule.type==="date"){const d=sh.evaluate("=DATEVALUE(\""+t.replace(/"/g,"")+"\")");if(typeof d!=="number")return msg;
    const lim=x=>typeof x==="number"?x:(typeof sh.evaluate("=DATEVALUE(\""+x+"\")")==="number"?sh.evaluate("=DATEVALUE(\""+x+"\")"):+x);
    const a=lim(rule.min),b=lim(rule.max);if(rule.op==="gte")return d>=a?"":msg;if(rule.op==="lte")return d<=b?"":msg;return d>=a&&d<=b?"":msg}
  if(rule.type==="list"){const items=dvItems(sh,rule.src).map(x=>x.toLowerCase());return items.includes(t.toLowerCase())?"":msg}
  if(rule.type==="custom"){
    const f=String(rule.formula||"").trim();if(!f.startsWith("="))return "";const cells=rangeCells(rule.range);if(!cells)return "";
    const [r0,c0]=cells[0];const probe=makeSheet(sh.cells(),sh.names());probe.set(r,c,t);
    const res=probe.evaluate(shiftRefs(f,r-r0,c-c0));probe.destroy();
    return res===true||(typeof res==="number"&&res!==0)?"":msg;
  }
  return "";
}
function dvRuleAt(rule,r,c){if(!rule)return false;const cells=rangeCells(rule.range);return !!cells&&cells.some(([a,b])=>a===r&&b===c)}
function viewDV(l){
  let rule=null;
  toolShell(l,`<div class="cfpanel">
    <div class="cfform">
      <label>Apply to<input id="dv-range" value="${esc(l.range)}" spellcheck="false" autocomplete="off"></label>
      <label>Allow<select id="dv-type">${Object.entries(DV_ALLOW).map(([k,v])=>opt(k,v,"any")).join("")}</select></label>
      <label id="dv-opw">Data<select id="dv-op">${Object.entries(DV_OPS).map(([k,v])=>opt(k,v,"between")).join("")}</select></label>
      <label id="dv-minw">Minimum<input id="dv-min" autocomplete="off"></label>
      <label id="dv-maxw">Maximum<input id="dv-max" autocomplete="off"></label>
      <label id="dv-srcw" class="wide">Source<input id="dv-src" spellcheck="false" autocomplete="off" placeholder="=$H$2:$H$5 or North,South"></label>
      <label id="dv-fw" class="wide">Formula<input id="dv-f" class="mono" spellcheck="false" autocomplete="off" placeholder="=COUNTIF($A$2:$A$10,A2)=1"></label>
      <label class="wide">Error message (optional)<input id="dv-msg" autocomplete="off" placeholder="Pick a value from the list"></label>
      <button class="btn primary" id="dv-apply" type="button">Apply rule</button>
    </div>
    <div id="dv-now" class="meta" style="margin-top:10px">No rule yet. Every value is allowed.</div>
  </div><div id="sheet" style="margin-top:12px"></div>`);
  const opts={cells:lessonCells({data:l.data,put:l.put}),rows:l.data.length+3,cols:Math.max(l.data[0].length+1,4),fmt:l.fmt,start:"A1",
    validate:(r,c,t)=>dvRuleAt(rule,r,c)?dvCheck(S.sh,rule,r,c,t):"",
    dvList:(r,c)=>rule&&rule.type==="list"&&dvRuleAt(rule,r,c)?dvItems(S.sh,rule.src):null};
  mountSheet($("#sheet"),opts);
  const ty=$("#dv-type");
  const sync=()=>{const t=ty.value;const num=["whole","decimal","date","textlen"].includes(t);
    $("#dv-opw").hidden=$("#dv-minw").hidden=!num;$("#dv-maxw").hidden=!num;
    if(num){const op=$("#dv-op").value;$("#dv-minw").hidden=op==="lte";$("#dv-maxw").hidden=op==="gte"}
    $("#dv-srcw").hidden=t!=="list";$("#dv-fw").hidden=t!=="custom"};
  ty.addEventListener("change",sync);$("#dv-op").addEventListener("change",sync);sync();
  $("#dv-apply").addEventListener("click",()=>{
    const r={range:$("#dv-range").value.trim().toUpperCase(),type:ty.value,op:$("#dv-op").value,min:$("#dv-min").value.trim().replace(/%$/,""),max:$("#dv-max").value.trim().replace(/%$/,""),src:$("#dv-src").value.trim(),formula:$("#dv-f").value.trim().replace(/[“”]/g,"\""),msg:$("#dv-msg").value.trim()};
    if(!rangeCells(r.range))return feedback("bad","Apply to needs a range like C2:C8.");
    if(r.type==="list"&&!dvItems(S.sh,r.src).length)return feedback("bad","The list needs a source: a range like =$H$2:$H$5, or values separated by commas.");
    if(r.type==="custom"&&!r.formula.startsWith("="))return feedback("bad","A custom rule needs a formula starting with =.");
    if(["whole","decimal","textlen"].includes(r.type)&&((r.op!=="lte"&&isNaN(+r.min))||(r.op!=="gte"&&isNaN(+r.max))||(r.op!=="lte"&&r.min==="")||(r.op!=="gte"&&r.max==="")))return feedback("bad","Enter the limits as numbers.");
    rule=r;$("#fb").hidden=true;
    $("#dv-now").innerHTML=r.type==="any"?"No rule. Every value is allowed.":`Rule on <b>${esc(r.range)}</b>: ${esc(DV_ALLOW[r.type])}${r.type==="list"?` from <code>${esc(r.src)}</code>`:r.type==="custom"?` <code>${esc(r.formula)}</code>`:` ${esc(DV_OPS[r.op])} ${r.op==="lte"?esc(r.max):esc(r.min)}${r.op==="between"?" and "+esc(r.max):""}`}. Now type into those cells to test it${r.type==="list"?", or click a selected cell's ▾ to pick":""}.`;
    S.marks={};refresh();
  });
  $("#checkBtn").addEventListener("click",()=>{
    if(!rule||rule.type==="any")return feedback("bad","Apply a rule first, using the form above the sheet.");
    const want=l.task.want;const need=rangeCells(want.range).map(([r,c])=>A(r,c));const have=new Set(rangeCells(rule.range).map(([r,c])=>A(r,c)));
    const miss=need.filter(a=>!have.has(a));
    if(miss.length)return feedback("bad",`The rule doesn't cover all of ${want.range}. ${miss[0]} is outside it.`);
    for(const [cell,val,ok] of l.task.tests){const p=a2rc(cell);const res=dvCheck(S.sh,rule,p.r,p.c,val)==="";
      if(res!==ok)return feedback("bad",`Not yet. Typing <b>${esc(val)}</b> into ${cell} would be ${res?"accepted":"rejected"}, but it should be ${ok?"accepted":"rejected"}.`)}
    markDone(l.id);feedback("ok","Correct. The rule accepts and rejects exactly what the task needs. Try typing a few values to see the error alert.");
  });
}

/* ---------- Goal Seek ---------- */
function goalSeek(sh,setA,target,chA){
  const s=a2rc(setA),c=a2rc(chA);
  if(!sh.hasFormula(s.r,s.c))return {err:"The Set cell must contain a formula."};
  if(sh.hasFormula(c.r,c.c)||typeof sh.value(c.r,c.c)!=="number")return {err:"The changing cell must contain a number, not a formula or text."};
  const f=x=>{sh.set(c.r,c.c,x);const v=sh.value(s.r,s.c);return typeof v==="number"?v-target:NaN};
  const start=sh.value(c.r,c.c);let x0=start,x1=start===0?1:start*1.1,f0=f(x0),f1=f(x1);
  for(let i=0;i<100&&isFinite(f1);i++){
    if(Math.abs(f1)<1e-7){return {x:x1}}
    const d=f1-f0;if(d===0)break;const x2=x1-f1*(x1-x0)/d;x0=x1;f0=f1;x1=x2;f1=f(x1);
  }
  if(isFinite(f1)&&Math.abs(f1)<1e-4)return {x:x1};
  sh.set(c.r,c.c,start);return {err:"Goal Seek couldn't find a solution. Check that the Set cell depends on the changing cell."};
}
function viewGoalSeek(l){
  toolShell(l,`<div class="cfpanel"><div class="cfform">
      <label>Set cell<input id="gs-set" value="" placeholder="B5" autocomplete="off"></label>
      <label>To value<input id="gs-to" value="" placeholder="1500" autocomplete="off"></label>
      <label>By changing cell<input id="gs-ch" value="" placeholder="B2" autocomplete="off"></label>
      <button class="btn primary" id="gs-run" type="button">Run Goal Seek</button></div>
      <div id="gs-out" class="meta" style="margin-top:10px">Tip: click a cell in the sheet, then click a box above, to see its address in the Name Box.</div></div>
    <div id="sheet" style="margin-top:12px"></div>`);
  mountSheet($("#sheet"),{cells:lessonCells({data:l.data,put:l.put}),rows:l.data.length+3,cols:4,fmt:l.fmt,start:l.task.want.set});
  $("#gs-run").addEventListener("click",()=>{
    const set=$("#gs-set").value.trim().toUpperCase().replace(/\$/g,""),ch=$("#gs-ch").value.trim().toUpperCase().replace(/\$/g,""),to=+$("#gs-to").value.replace(/[$,]/g,"");
    if(!/^[A-Z]+\d+$/.test(set)||!/^[A-Z]+\d+$/.test(ch)||isNaN(to)||$("#gs-to").value.trim()==="")return $("#gs-out").textContent="Fill in all three boxes: two cell addresses and a number.";
    const res=goalSeek(S.sh,set,to,ch);S.marks={};refresh();
    $("#gs-out").innerHTML=res.err?`<span style="color:var(--err)">${esc(res.err)}</span>`:`Goal Seek found a solution: <b>${ch}</b> = ${esc(fmtNum(+res.x.toFixed(4)))} makes ${set} = ${esc(fmtNum(to))}. Press Reset sheet to start over.`;
  });
  $("#checkBtn").addEventListener("click",()=>{
    const w=l.task.want;const s=a2rc(w.set),c=a2rc(w.change);const v=S.sh.value(s.r,s.c);
    if(!S.sh.hasFormula(s.r,s.c))return feedback("bad",`${w.set} should still hold its formula. Press Reset sheet and try Goal Seek again.`);
    if(typeof v!=="number"||Math.abs(v-w.target)>0.01)return feedback("bad",`${w.set} shows ${esc(display(S.sh,s.r,s.c).t)}, not ${usd(w.target)} yet. Run Goal Seek with Set cell ${w.set}.`);
    markDone(l.id);feedback("ok",l.task.ok?l.task.ok(S.sh.value(c.r,c.c)):`Correct. ${w.change} = ${esc(fmtNum(+S.sh.value(c.r,c.c).toFixed(2)))} makes ${w.set} = ${usd(w.target)}.`);
  });
}

/* ---------- Scenario Manager ---------- */
function viewScenario(l){
  const scen=[];const ch=l.changing,res=l.results;
  const label=a=>{const p=a2rc(a);return String(S.sh.value(p.r,0)||a)};
  toolShell(l,`<div class="cfpanel"><div class="cfform">
      <label>Scenario name<input id="sc-name" autocomplete="off" placeholder="Base"></label>
      ${ch.map((a,i)=>`<label>${esc(l.data[a2rc(a).r][0])} (${a})<input id="sc-v${i}" autocomplete="off" placeholder="5%"></label>`).join("")}
      <button class="btn primary" id="sc-add" type="button">Add scenario</button>
      <button class="btn" id="sc-sum" type="button">Show summary</button></div>
      <div id="sc-list" class="cflist"></div><div id="sc-summary" class="tblwrap" style="margin-top:12px"></div></div>
    <div id="sheet" style="margin-top:12px"></div>`);
  mountSheet($("#sheet"),{cells:lessonCells({data:l.data,put:l.put}),rows:l.data.length+2,cols:4,fmt:l.fmt,start:"B3"});
  const parse=t=>{t=String(t).trim();if(t==="")return NaN;const p=t.endsWith("%");const v=+t.replace(/[%,$]/g,"");return p?v/100:v};
  const fmtV=(a,v)=>{const p=a2rc(a);return S.sh.kind(p.r,p.c)==="pct"||Math.abs(v)<1?pctFmt(v):fmtNum(v)};
  function apply(s){ch.forEach((a,i)=>{const p=a2rc(a);S.sh.set(p.r,p.c,s.vals[i])});S.marks={};refresh()}
  function draw(){
    $("#sc-list").innerHTML=scen.length?scen.map((s,i)=>`<div class="cfrule"><b>${esc(s.name)}</b><span>${ch.map((a,j)=>`${esc(label(a))} ${esc(fmtV(a,s.vals[j]))}`).join(" · ")}</span><button class="btn" type="button" data-show="${i}">Show</button><button class="btn ghost" type="button" data-del="${i}">Remove</button></div>`).join(""):`<div class="meta">No scenarios yet.</div>`;
  }
  $("#sc-add").addEventListener("click",()=>{
    const name=$("#sc-name").value.trim();const vals=ch.map((a,i)=>parse($("#sc-v"+i).value));
    if(!name)return feedback("bad","Give the scenario a name, like Base.");
    if(vals.some(isNaN))return feedback("bad","Enter a number for each changing cell, e.g. 5% or 0.05.");
    const ex=scen.findIndex(s=>s.name.toLowerCase()===name.toLowerCase());const s={name,vals};if(ex>=0)scen[ex]=s;else scen.push(s);
    $("#fb").hidden=true;$("#sc-name").value="";ch.forEach((a,i)=>$("#sc-v"+i).value="");draw();
  });
  $("#sc-list").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;if(b.dataset.show)apply(scen[+b.dataset.show]);if(b.dataset.del){scen.splice(+b.dataset.del,1);draw()}});
  let summaryShown=false;
  $("#sc-sum").addEventListener("click",()=>{
    if(!scen.length)return feedback("bad","Add at least one scenario first.");
    const cur=ch.map(a=>{const p=a2rc(a);return S.sh.value(p.r,p.c)});
    const rows=scen.map(s=>{apply(s);return res.map(a=>{const p=a2rc(a);return display(S.sh,p.r,p.c).t})});
    apply({vals:cur});summaryShown=true;
    $("#sc-summary").innerHTML=`<table class="pv"><thead><tr><th>Scenario summary</th>${scen.map(s=>`<th>${esc(s.name)}</th>`).join("")}</tr></thead><tbody>
      ${ch.map((a,j)=>`<tr><th>${esc(label(a))}</th>${scen.map(s=>`<td>${esc(fmtV(a,s.vals[j]))}</td>`).join("")}</tr>`).join("")}
      ${res.map((a,j)=>`<tr class="${j===0?"gt":""}"><th>${esc(label(a))}</th>${rows.map(r=>`<td>${esc(r[j])}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
  });
  draw();
  $("#checkBtn").addEventListener("click",()=>{
    for(const [name,...vals] of l.task.want){const s=scen.find(x=>x.name.toLowerCase()===name.toLowerCase());
      if(!s)return feedback("bad",`Add a scenario named <b>${esc(name)}</b>.`);
      if(s.vals.some((v,i)=>Math.abs(v-vals[i])>1e-9))return feedback("bad",`${esc(name)} has different values. It should be ${vals.map((v,i)=>esc(label(ch[i]))+" "+pctFmt(v)).join(", ")}.`)}
    if(!summaryShown)return feedback("bad","All three scenarios are right. Now click Show summary to compare them.");
    markDone(l.id);feedback("ok",l.task.okText||"Correct. The summary shows how the results move between your cases.");
  });
}

/* ---------- Quizzes ---------- */
function viewQuiz(catId){
  const cat=CATS.find(c=>c.id===catId);const qs=QUIZZES[catId]||[];
  const ans=new Array(qs.length).fill(null);
  $("#main").innerHTML=`<div class="page narrow" style="max-width:760px">
    <a class="eyebrow" href="#${(LESSONS.find(l=>l.cat===catId)||{}).id||""}">${esc(cat.name)}</a>
    <h1 style="margin-top:6px">${esc(cat.name)} quiz</h1>
    <p class="lede">${qs.length} questions. Pick an answer to see whether it's right and why.${quizBest[catId]!==undefined?` Your best score so far: ${quizBest[catId]}/${qs.length}.`:""}</p>
    <ol class="quiz">${qs.map((q,i)=>`<li class="qq" id="q${i}"><p>${esc(q.q)}</p><div class="qopts">${q.o.map((o,j)=>`<button type="button" class="qopt" data-q="${i}" data-o="${j}">${esc(o)}</button>`).join("")}</div><div class="qwhy" hidden></div></li>`).join("")}</ol>
    <div id="qscore" class="fb info" hidden></div></div>`;
  $(".quiz").addEventListener("click",e=>{const b=e.target.closest(".qopt");if(!b)return;const i=+b.dataset.q,j=+b.dataset.o;if(ans[i]!==null)return;ans[i]=j;
    const q=qs[i];const li=$("#q"+i);li.querySelectorAll(".qopt").forEach((x,k)=>{x.disabled=true;if(k===q.a)x.classList.add("right");else if(k===j)x.classList.add("wrong")});
    const w=li.querySelector(".qwhy");w.hidden=false;w.innerHTML=`<b>${j===q.a?"Right.":"Not quite."}</b> ${esc(q.why)}`;
    if(ans.every(x=>x!==null)){const sc=ans.filter((x,k)=>x===qs[k].a).length;const prev=quizBest[catId];if(prev===undefined||sc>prev){quizBest[catId]=sc;lsSet(QKEY,quizBest)}
      const el=$("#qscore");el.hidden=false;el.className="fb "+(sc===qs.length?"ok":"info");
      el.innerHTML=`You scored <b>${sc} of ${qs.length}</b>.${sc<qs.length?" Review the lessons for the ones you missed, then try again.":" Full marks."} <a href="#quiz-${catId}" id="qretry">Retake</a> · <a href="#progress">See your progress</a>`;
      $("#qretry").addEventListener("click",e=>{e.preventDefault();viewQuiz(catId);window.scrollTo(0,0)});renderNav();}
  });
}

/* ---------- Progress page ---------- */
function viewProgress(){
  const total=LESSONS.length,d=LESSONS.filter(l=>done.has(l.id)).length;const saved=workKeys().length;
  $("#main").innerHTML=`<div class="page" style="max-width:900px">
    <div class="eyebrow">Your progress</div><h1 style="margin-top:6px">${d} of ${total} lessons done</h1>
    <p class="lede">Progress, quiz scores and your work on each practice sheet are saved in this browser automatically. To continue on another device, copy your progress code and paste it there.</p>
    <section><div class="tblwrap"><table class="errtable prog"><thead><tr><th>Category</th><th>Lessons</th><th>Quiz best</th><th><span class="sr-only">Links</span></th></tr></thead><tbody>
      ${CATS.map(c=>{const ls=LESSONS.filter(l=>l.cat===c.id);const n=ls.filter(l=>done.has(l.id)).length;const q=QUIZZES[c.id]||[];
        return `<tr><td>${esc(c.name)}</td><td><div class="bar" style="width:120px;display:inline-block;vertical-align:middle;margin-right:8px"><i style="width:${Math.round(n/ls.length*100)}%"></i></div>${n}/${ls.length}</td><td>${quizBest[c.id]===undefined?"–":quizBest[c.id]+"/"+q.length}</td><td><a href="#quiz-${c.id}">Quiz</a></td></tr>`}).join("")}
    </tbody></table></div></section>
    <section><h2>Move to another device</h2>
      <p>${saved} practice sheet${saved===1?"":"s"} with your own work saved here.</p>
      <div class="actions"><button class="btn primary" id="expBtn" type="button">Copy my progress code</button></div>
      <textarea id="code" class="codebox" rows="3" readonly hidden></textarea>
      <p class="meta" style="margin-top:14px">On the other device, open this page and paste the code here:</p>
      <textarea id="imp" class="codebox" rows="3" placeholder="Paste a progress code"></textarea>
      <div class="actions" style="margin-top:8px"><button class="btn" id="impBtn" type="button">Load progress code</button></div>
      <div id="pfb" class="fb" hidden></div></section>
    <section><h2>Start over</h2><p class="meta">Clears lessons done, quiz scores and saved sheets in this browser.</p>
      <div class="actions"><button class="btn" id="resetAll" type="button">Clear my progress</button><span id="resetConfirm" hidden><span class="meta">Are you sure?</span> <button class="btn" id="resetYes" type="button" style="color:var(--err)">Yes, clear it</button> <button class="btn ghost" id="resetNo" type="button">Cancel</button></span></div></section></div>`;
  const pfb=(k,t)=>{const e=$("#pfb");e.hidden=false;e.className="fb "+k;e.textContent=t};
  $("#expBtn").addEventListener("click",()=>{
    const work={};workKeys().forEach(k=>work[k.slice(WKEY.length)]=lsGet(k,null));
    const code="FP1:"+btoa(unescape(encodeURIComponent(JSON.stringify({done:[...done],quiz:quizBest,work}))));
    const ta=$("#code");ta.hidden=false;ta.value=code;
    const ok=()=>pfb("ok","Copied. Paste it into the Progress page on your other device.");
    const fallback=()=>{ta.focus();ta.select();pfb("info","Your code is selected below. Copy it with Ctrl+C (or Cmd+C).")};
    try{navigator.clipboard.writeText(code).then(ok,fallback)}catch(e){fallback()}
  });
  $("#impBtn").addEventListener("click",()=>{
    try{const t=$("#imp").value.trim();if(!t.startsWith("FP1:"))throw 0;const data=JSON.parse(decodeURIComponent(escape(atob(t.slice(4)))));
      (data.done||[]).forEach(id=>done.add(id));lsSet(KEY,[...done]);
      for(const k in data.quiz||{})if(quizBest[k]===undefined||data.quiz[k]>quizBest[k])quizBest[k]=data.quiz[k];lsSet(QKEY,quizBest);
      for(const id in data.work||{})if(data.work[id])lsSet(WKEY+id,data.work[id]);
      renderNav();renderProgress();viewProgress();pfb("ok","Progress loaded and merged with what was already here.");
    }catch(e){pfb("bad","That code couldn't be read. Copy the whole code, starting with FP1:, and try again.")}
  });
  $("#resetAll").addEventListener("click",()=>{$("#resetConfirm").hidden=false});
  $("#resetNo").addEventListener("click",()=>{$("#resetConfirm").hidden=true});
  $("#resetYes").addEventListener("click",()=>{done.clear();lsDel(KEY);quizBest={};lsDel(QKEY);workKeys().forEach(lsDel);renderNav();renderProgress();viewProgress()});
}

export {WKEY, lsDel, lsGet, lsSet, quizBest, viewDV, viewGoalSeek, viewProgress, viewQuiz, viewScenario};
