import {CATS} from "../content/index.js";
import {$, byId, done, esc} from "./core.js";
import {lsGet, lsSet} from "./tools-practice.js";

/* ---------- level badges (Beginner / Intermediate / Advanced) ---------- */
const LEVEL_TIP={Beginner:"No FP&A experience needed.",Intermediate:"Assumes the beginner lessons in this track, or some FP&A experience.",Advanced:"For working analysts. Builds on several earlier ideas."};
function verBadge(l){
  const lv=l.level||"Beginner";
  return `<span class="ver lvl-${lv.toLowerCase()}" title="${esc(LEVEL_TIP[lv]||"")}">${esc(lv)}</span>`;
}

/* ---------- learning paths ---------- */
const PATHS=[
  {id:"new",name:"New to FP&A",who:"Starting out, or moving into FP&A from accounting or another role. From the P&L to your first variance pack.",
   ids:["pnl","margins","growth","bva","fav-unfav","materiality","arr-bridge","revenue-drivers","growth-forecast","seasonality","churn-nrr","cac-payback","scenario-switch","ts-connect","runway","board-charts","commentary","case-month-end"]},
  {id:"analyst",name:"Working analyst fast track",who:"Already in finance and good with Excel. Skips the basics and goes straight to the techniques interviews and CFOs ask about.",
   ids:["materiality","price-volume","headcount-cost","churn-nrr","cac-payback","ltv","rule-of-40","rolling-forecast","scenario-switch","breakeven","scenario-cases","deferred-revenue","working-capital","indirect-cash-flow","kpi-scorecard","revenue-bridge","ebitda-bridge","commentary","board-summary","case-month-end","case-saas-plan","case-3-statement","case-board-pack","close-day-1","close-day-2","close-day-3","close-day-4","iv-variance","iv-three-statement","iv-saas-screen","iv-business-case"]},
  {id:"saas",name:"SaaS metrics",who:"The numbers SaaS boards and investors watch: ARR, retention, CAC, LTV and efficiency.",
   ids:["arr-bridge","revenue-drivers","churn-nrr","cac-payback","ltv","rule-of-40","case-saas-plan"]}];
const PATH_KEY="fp.path.v1";
function pathById(id){return PATHS.find(p=>p.id===id)}
function pathStats(p){const ls=p.ids.filter(id=>byId[id]);const d=ls.filter(id=>done.has(id)).length;return {ls,d,next:ls.find(id=>!done.has(id))||ls[0]}}
function pathCard(p){
  const st=pathStats(p);const mine=lsGet(PATH_KEY,"")===p.id;
  return `<div class="pathcard${mine?" mine":""}"><div class="lbl">${mine?"Your path":"Path"} · ${st.ls.length} lessons</div><h3>${esc(p.name)}</h3><p>${esc(p.who)}</p>
    <div class="bar"><i style="width:${Math.round(st.d/st.ls.length*100)}%"></i></div><div class="meta">${st.d} of ${st.ls.length} done</div>
    <div class="actions"><a class="btn ${mine?"primary":""}" href="#${st.next}" data-path="${p.id}">${st.d?"Continue":"Start"}<span class="sr-only"> ${esc(p.name)}</span></a><a class="btn ghost" href="#path-${p.id}">See lessons<span class="sr-only"> in ${esc(p.name)}</span></a></div></div>`;
}
function pathsSection(){return `<section><h2>Pick a learning path</h2><p class="meta" style="margin:-6px 0 12px">Short routes through the lessons for where you are now. Or browse every track below.</p><div class="paths">${PATHS.map(pathCard).join("")}</div></section>`}
function wirePathLinks(root){root.addEventListener("click",e=>{const a=e.target.closest("[data-path]");if(a)lsSet(PATH_KEY,a.dataset.path)})}
function viewPath(p){
  const st=pathStats(p);
  $("#main").innerHTML=`<div class="page narrow" style="max-width:820px">
    <a class="eyebrow" href="#">Learning path</a><h1 style="margin-top:6px">${esc(p.name)}</h1>
    <p class="lede">${esc(p.who)} ${st.ls.length} lessons, in a sensible order. You've done ${st.d}.</p>
    <div class="cta" style="margin-top:16px"><a class="btn primary" href="#${st.next}" data-path="${p.id}">${st.d?"Continue":"Start"}: ${esc(byId[st.next].name)}</a></div>
    <ol class="pathlist">${st.ls.map(id=>{const l=byId[id];const cat=CATS.find(c=>c.id===l.cat);return `<li class="${done.has(id)?"done":""}"><a href="#${id}" data-path="${p.id}"><span>${esc(l.name)}</span><span class="meta">${esc(cat.name)}${done.has(id)?" · done ✓":""}</span></a></li>`}).join("")}</ol>
  </div>`;
  wirePathLinks($("#main"));
}
function pathBar(l){
  const p=pathById(lsGet(PATH_KEY,""));if(!p)return "";
  const ls=p.ids.filter(id=>byId[id]);const i=ls.indexOf(l.id);if(i<0)return "";
  const nx=ls.slice(i+1).find(id=>!done.has(id))||ls[i+1];
  return `<div class="pathbar"><a href="#path-${p.id}">${esc(p.name)}</a><span class="meta">Lesson ${i+1} of ${ls.length}</span>${nx?`<a class="btn ghost" href="#${nx}">Next in path: ${esc(byId[nx].name)} →</a>`:`<span class="meta">Last lesson in this path</span>`}</div>`;
}

/* ---------- first-visit tour ---------- */
const TOUR_KEY="fp.tour.v1";
function tourHTML(){
  if(lsGet(TOUR_KEY,false))return "";
  return `<div class="tour" id="tour" role="note" aria-label="How practice works"><div><b>First time here? Here's how practice works.</b>
    <ol><li>Click an amber cell (or use the arrow keys).</li><li>Type a formula starting with <span class="kbd">=</span> and press <span class="kbd">Enter</span>.</li><li>Use <b>Fill down</b> to copy it to the cells below.</li><li>Press <b>Check answer</b>. Stuck? Try <b>Hint</b>, then <b>Show answer</b>.</li></ol>
    <span class="meta">Your work saves in this browser as you go.</span></div><button class="btn" id="tourOk" type="button">Got it</button></div>`;
}
function wireTour(){const b=$("#tourOk");if(b)b.addEventListener("click",()=>{lsSet(TOUR_KEY,true);$("#tour").remove();$("#gw").focus()})}
function jumpBtn(){return `<button class="btn jump" type="button" data-jump>Jump to practice ↓</button>`}
function wireJump(){const b=document.querySelector("[data-jump]");if(b)b.addEventListener("click",()=>{const t=$("#practice");t.scrollIntoView({block:"start"});t.focus({preventScroll:true})})}

/* ---------- tool lessons: nudging hints + full answers ---------- */
const TOOL_HELP={
 "pivot-basics":["Which field holds the labels you want down the side, and which holds the number to add up?","Rows: <b>Region</b>. Values: <b>Revenue</b>, summarised by <b>Sum</b>. Leave Columns and Filter empty."],
 "pivot-advanced":["You need one field down the side, one across the top, and a filter that limits the table to one month.","Rows: <b>Product</b>. Columns: <b>Region</b>. Values: <b>Units</b> (Sum). Filter: <b>Month = Mar</b>."],
 "chart-choose":["The question is about parts of one total. Which chart type is made for that?","Chart type: <b>Pie</b>, with the <b>Revenue</b> series ticked. A pie works here because there's one total split into a few parts."],
 "chart-trend":["A trend over months calls for one chart type in particular. Then show only the two regions asked for.","Chart type: <b>Line</b>. Tick <b>North</b> and <b>South</b>, and untick East."],
 "chart-compare":["You're comparing amounts side by side, for every region.","Chart type: <b>Column</b> (or <b>Bar</b>). Tick all three regions: <b>North, South, East</b>."],
 "cf-highlight":["Use a Highlight Cells rule on the Revenue column only.","Apply to: <b>F2:F8</b>. Rule: <b>Greater than</b>. Value: <b>2000</b>."],
 "cf-top-bars":["This is a rank-based rule, not a fixed threshold.","Apply to: <b>E2:E8</b>. Rule: <b>Top N</b>, with N = <b>3</b>. Then try data bars on F2:F8 as a second rule."],
 "cf-formula":["Apply the rule to the whole table, and write the formula for its top-left cell. Which part of the reference must not move?","Apply to: <b>A2:F8</b>. Rule: <b>Formula</b>, <code>=$C2=\"North\"</code>. The $ keeps every cell checking column C."],
 "dv-list":["Use a List rule, and point its source at the regions already typed in column H.","Apply to: <b>C2:C8</b>. Allow: <b>List</b>. Source: <code>=$H$2:$H$5</code> (or North,South,East,West)."],
 "dv-number":["Decimals must be rejected too, so pick the type that only allows whole numbers.","Apply to: <b>C2:C6</b>. Allow: <b>Whole number</b>. Data: <b>between</b>, Minimum <b>1</b>, Maximum <b>100</b>."],
 "dv-custom":["Count how many times the typed value appears in the whole column. When is that acceptable?","Apply to: <b>A2:A10</b>. Allow: <b>Custom</b>. Formula: <code>=COUNTIF($A$2:$A$10,A2)=1</code>."],
 "goal-seek":["Set cell is the formula you want to hit. By changing cell is the input Goal Seek may change.","Set cell: <b>B5</b>. To value: <b>1500</b>. By changing cell: <b>B2</b>. The answer is a loan of about $222,154."],
 "scenarios":["Each scenario sets both changing cells. Percentages can be typed as 5% or 0.05.","Add <b>Base</b> (growth 5%, cost 60%), <b>Best</b> (growth 8%, cost 55%) and <b>Worst</b> (growth 2%, cost 65%), then click <b>Show summary</b>."]};

export {TOOL_HELP, jumpBtn, pathBar, pathById, pathsSection, tourHTML, verBadge, viewPath, wireJump, wirePathLinks, wireTour};
