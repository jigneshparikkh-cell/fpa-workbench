/* Daily challenge: one short task a day with a streak counter.
   Progress lives in this browser only (fp.daily.v1) until accounts exist. */
import {DAILY} from "../content/daily.js";
import {$, S, answerText, checkTask, endEdit, esc, feedback, lessonCells, mountSheet} from "./core.js";
import {lsGet, lsSet} from "./tools-practice.js";

const KEY="fp.daily.v1";
const DAY=864e5;
const pad=n=>String(n).padStart(2,"0");
const dateKey=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const addDays=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
/* Whole local days since 1 Jan 2026, so everyone in a time zone gets the same challenge on the same date. */
const dayNo=d=>Math.round((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())-Date.UTC(2026,0,1))/DAY);
export const challengeFor=d=>DAILY[((dayNo(d)%DAILY.length)+DAILY.length)%DAILY.length];

function load(){const v=lsGet(KEY,null);return v&&v.days?v:{days:{},best:0}}
function save(v){lsSet(KEY,v)}
export function streakInfo(today=new Date()){
  const v=load();const t=dateKey(today);
  let d=v.days[t]?today:addDays(today,-1);let n=0;
  while(v.days[dateKey(d)]){n++;d=addDays(d,-1)}
  return {streak:n,best:Math.max(v.best||0,n),doneToday:!!v.days[t],total:Object.keys(v.days).length};
}
function record(today,id){
  const v=load();v.days[dateKey(today)]=id;const s=streakInfo(today);v.best=Math.max(v.best||0,s.streak);save(v);
}
const plural=(n,w)=>`${n} ${w}${n===1?"":"s"}`;

/* Card on the home page. */
export function dailyCard(){
  const now=new Date(),c=challengeFor(now),s=streakInfo(now);
  return `<a class="dailycard${s.doneToday?" done":""}" href="#daily"><div><div class="lbl">Daily challenge · ${esc(c.type)} · about 5 minutes</div>
    <h3>${esc(c.name)}</h3><p>${s.doneToday?"Done for today. A new one appears tomorrow.":esc(c.sum)}</p></div>
    ${s.streak?`<div class="streak" aria-label="Current streak ${plural(s.streak,"day")}"><b>${s.streak}</b><span>day streak</span></div>`:`<div class="streak"><span>Start a streak</span></div>`}</a>`;
}

function weekDots(today){
  const v=load();const out=[];
  for(let i=6;i>=0;i--){const d=addDays(today,-i);const k=dateKey(d);const on=!!v.days[k];
    out.push(`<li class="${on?"on":""}${i===0?" today":""}" title="${esc(k)}${on?": done":""}"><span>${"SMTWTFS"[d.getDay()]}</span><i aria-hidden="true">${on?"✓":""}</i><span class="sr-only">${on?"done":"not done"}</span></li>`)}
  return `<ol class="week" aria-label="Last 7 days">${out.join("")}</ol>`;
}

/* #daily is today's challenge (counts for the streak). #daily-<id> replays any challenge for practice. */
export function viewDaily(id){
  const now=new Date();const today=challengeFor(now);
  const c=id?DAILY.find(x=>x.id===id):today;if(!c){location.replace("#daily");return}
  const isToday=c===today;const s=streakInfo(now);
  const keys=Object.keys(c.task.ans);
  $("#main").innerHTML=`<article class="page">
    <div class="headrow"><a class="eyebrow" href="#daily">Daily challenge</a><span class="ver">${esc(c.type)}</span><span class="ver">about 5 minutes</span></div>
    <h1 style="margin-top:6px">${esc(c.name)}</h1>
    <div class="streakbar"><div class="streak big"><b id="stk">${s.streak}</b><span>day streak</span></div>${weekDots(now)}<div class="meta">Best: <b>${s.best}</b> · ${plural(s.total,"challenge")} done</div></div>
    ${isToday?"":`<p class="meta">Practice round: this one doesn't count toward your streak. <a href="#daily">Go to today's challenge</a>.</p>`}
    <p class="lede">${esc(c.sum)}</p>
    <div class="taskcard"><div class="lbl">${c.type==="Fix it"?"Fix it":"Your task"} · ${esc(keys.length>1?keys[0]+":"+keys[keys.length-1]:keys[0])}</div><p>${esc(c.task.text)}</p>
      <div class="actions"><button class="btn task" id="checkBtn" type="button">Check answer</button><button class="btn" id="hintBtn" type="button">Hint</button><button class="btn ghost" id="ansBtn" type="button">Show answer</button></div>
      <div id="fb" class="fb" hidden></div></div>
    <div id="sheet"></div>
    <section><h2>More practice</h2><p class="meta" style="margin:-6px 0 10px">Past challenges, for practice. Only today's counts toward the streak.</p>
      <div class="chips">${DAILY.filter(x=>x!==today).map(x=>`<a class="chip topic" href="#daily-${x.id}">${esc(x.name)}</a>`).join("")}</div></section>
  </article>`;
  mountSheet($("#sheet"),{cells:lessonCells(c),rows:(c.size||[])[0]||Math.max(7,c.data.length+2),cols:(c.size||[])[1]||Math.max(3,...c.data.map(r=>r.length)),
    taskCells:keys,exCells:Object.keys(c.ex||{}),answers:c.task.ans,start:keys[0],fmt:c.fmt,saveKey:"daily-"+c.id});
  let used=false;
  $("#hintBtn").addEventListener("click",()=>feedback("info","<b>Hint.</b> "+esc(c.task.hint)));
  $("#ansBtn").addEventListener("click",()=>{used=true;feedback("info",answerText(c.task)+(isToday&&!s.doneToday?" <br>You can still keep your streak: type it in and press Check.":""))});
  $("#checkBtn").addEventListener("click",()=>{if(S.editing)endEdit(true);checkTask(c,{onPass:note=>{
    let msg=`<b>Correct.</b> ${esc(c.explain)}`;
    if(isToday){const before=streakInfo(new Date()).doneToday;record(new Date(),c.id);const n=streakInfo(new Date());$("#stk").textContent=n.streak;
      const w=$(".week");if(w)w.outerHTML=weekDots(new Date());
      msg+=before?" You'd already done today's challenge.":` <b>Streak: ${plural(n.streak,"day")}${n.streak>1&&n.streak===n.best?", your best yet":""}.</b> Come back tomorrow for the next one.`}
    if(used)msg+=" Next time, try it before opening the answer.";
    if(note)msg+=" "+note;
    feedback("ok",msg);
  }})});
}
