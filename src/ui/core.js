import {tplLinks, tplSection} from "../builder/builder.js";
import {CATS, DEMO, LESSONS, QUIZZES, ROADMAP} from "../content/index.js";
import {dailyCard} from "./daily.js";
import {xlRefresh} from "./universe.js";
import {jumpBtn, pathBar, pathsSection, tourHTML, verBadge, wireJump, wirePathLinks, wireTour} from "./paths-tour.js";
import {WKEY, lsDel, lsGet, lsSet, quizBest} from "./tools-practice.js";


const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;"}[c]));

/* ---------- storage (per-viewer convenience only) ---------- */
const KEY="fp.done.v1";
let done=new Set();
try{done=new Set(JSON.parse(localStorage.getItem(KEY)||"[]"))}catch(e){}
function markDone(id){done.add(id);try{localStorage.setItem(KEY,JSON.stringify([...done]))}catch(e){};renderNav();renderProgress()}

/* ---------- addresses ---------- */
function colName(c){let s="";c++;while(c>0){const m=(c-1)%26;s=String.fromCharCode(65+m)+s;c=Math.floor((c-1)/26)}return s}
function a2rc(a){const m=/^([A-Z]+)(\d+)$/.exec(a);let c=0;for(const ch of m[1])c=c*26+ch.charCodeAt(0)-64;return {r:+m[2]-1,c:c-1}}
const A=(r,c)=>colName(c)+(r+1);
/* "Sheet!B2" or "B2" -> {si,r,c,a}; plain addresses belong to the first sheet */
function pk(k,names){const i=k.lastIndexOf("!");if(i<0)return Object.assign({si:0,a:k},a2rc(k));const n=k.slice(0,i).replace(/^'|'$/g,"");const si=Math.max(0,(names||[]).findIndex(x=>x.toLowerCase()===n.toLowerCase()));const a=k.slice(i+1);return Object.assign({si,a},a2rc(a))}
const qsn=n=>/^[A-Za-z_][A-Za-z0-9_.]*$/.test(n)&&!/^[A-Za-z]{1,3}\d+$/.test(n)?n:"'"+n.replace(/'/g,"''")+"'";
function fullKey(a,si){if(!S||!S.multi)return a;return S.names[si===undefined?S.si:si]+"!"+a}

/* ---------- number / date formatting ---------- */
const EPOCH=Date.UTC(1899,11,30);
const MON=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const MONL=["January","February","March","April","May","June","July","August","September","October","November","December"];
const DAYS=["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
function serialToDate(v){return new Date(EPOCH+Math.round(v*864e5))}
function fmtDate(v){const d=serialToDate(v);return d.getUTCDate()+" "+MON[d.getUTCMonth()]+" "+d.getUTCFullYear()}
function fmtNum(v){if(Number.isInteger(v))return v.toLocaleString("en-US");const a=Math.abs(v);return v.toLocaleString("en-US",{maximumFractionDigits:a>=100?2:a>=1?4:6})}
function pad(n,l){return String(n).padStart(l,"0")}
function fmtDateCode(serial,fmt){
  const d=serialToDate(serial);const Y=d.getUTCFullYear(),M=d.getUTCMonth(),D=d.getUTCDate(),W=d.getUTCDay(),h=d.getUTCHours(),mi=d.getUTCMinutes(),s=d.getUTCSeconds();
  const ampm=/am\/pm/i.test(fmt);
  return fmt.replace(/"([^"]*)"|yyyy|yy|mmmm|mmm|mm|m|dddd|ddd|dd|d|hh|h|ss|s|am\/pm/gi,(t,q,off,str)=>{
    if(q!==undefined)return q;const k=t.toLowerCase();
    const prev=str.slice(0,off).toLowerCase();const isMin=/h[^dmy]*$/.test(prev)||/^m+[^dmy]*s/.test(str.slice(off).toLowerCase());
    switch(k){
      case"yyyy":return Y;case"yy":return pad(Y%100,2);
      case"mmmm":return MONL[M];case"mmm":return MON[M];
      case"mm":return isMin?pad(mi,2):pad(M+1,2);case"m":return isMin?mi:M+1;
      case"dddd":return DAYS[W];case"ddd":return DAYS[W].slice(0,3);case"dd":return pad(D,2);case"d":return D;
      case"hh":return pad(ampm?(h%12||12):h,2);case"h":return ampm?(h%12||12):h;
      case"ss":return pad(s,2);case"s":return s;case"am/pm":return h<12?"AM":"PM";
    }return t});
}
function fmtNumCode(v,fmt){
  const pct=fmt.includes("%");if(pct)v*=100;
  const core=(fmt.match(/[0#][0#,]*(\.[0#]+)?|\.[0#]+/)||[""])[0];
  const dec=(core.split(".")[1]||"");const minD=(dec.match(/0/g)||[]).length,maxD=dec.length;
  const s=Math.abs(v).toLocaleString("en-US",{minimumFractionDigits:minD,maximumFractionDigits:maxD,useGrouping:core.includes(",")});
  const i=fmt.indexOf(core);const pre=i>=0?fmt.slice(0,i):"",post=i>=0?fmt.slice(i+core.length):"";
  return (v<0?"-":"")+pre.replace(/"/g,"")+s+post.replace(/"/g,"");
}
function textFormat(serial,fmt){
  const bare=fmt.replace(/"[^"]*"/g,"");
  if(/[0#]/.test(bare))return fmtNumCode(serial,fmt);
  if(/[dmyhs]/i.test(bare))return fmtDateCode(serial,fmt);
  return fmt;
}
/* All formula work goes through the engine adapter (createEngine). */
let ENGINE=null; // created at startup, once the library has loaded
const makeSheet=(cells,names)=>ENGINE.create(cells,names||{});
function flatCells(l){
  const out=[];(l.data||[]).forEach((row,r)=>row.forEach((v,c)=>{if(v!==null&&v!==undefined)out.push([r,c,v])}));
  for(const o of [l.put||{},l.ex||{}])for(const k in o){const p=a2rc(k);out.push([p.r,p.c,o[k]])}
  return out;
}
function lessonCells(l){
  if(l.sheets){const names=l.sheets.map(x=>x.name);const sheets=l.sheets.map(x=>({name:x.name,cells:flatCells(x)}));
    for(const k in l.ex||{}){const p=pk(k,names);sheets[p.si].cells.push([p.r,p.c,l.ex[k]])}
    return {sheets,tables:l.tables||[]}}
  const cells=flatCells(l);
  return l.tables?{sheets:[{name:l.sheetName||"Sheet1",cells}],tables:l.tables}:cells;
}
function usd(v){const neg=v<0;v=Math.abs(v);const s=Number.isInteger(+v.toFixed(6))?Math.round(v).toLocaleString("en-US"):v.toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:2});return (neg?"-$":"$")+s}
function pctFmt(v){return fmtNum(+(v*100).toFixed(Math.abs(v)<0.1?2:1))+"%"}
function fmtFor(r,c){const f=S&&S.opts.fmt;if(!f)return null;if(S.multi){const n=S.names[S.si]+"!";return f[n+A(r,c)]||f[n+colName(c)]||null}return f[A(r,c)]||f[colName(c)]||null}
function display(sh,r,c,force){
  const v=sh.value(r,c);
  if(v===null||v===undefined||v==="")return {t:"",k:""};
  if(typeof v==="object"&&v.error)return {t:v.error,k:"e",title:v.message||(ERR_INFO[v.error]||{})[0]||""};
  if(typeof v==="boolean")return {t:v?"TRUE":"FALSE",k:"b"};
  if(Array.isArray(v))return {t:"{array}",k:""};
  if(typeof v==="number"){
    const kind=sh.kind(r,c);const f=force===undefined?fmtFor(r,c):force;
    if(f==="usd")return {t:usd(v),k:"n"};
    if(f==="pct")return {t:pctFmt(v),k:"n"};
    if(f==="num")return {t:fmtNum(+v.toFixed(6)),k:"n"};
    if(kind==="date")return {t:fmtDate(v),k:"n"};
    if(kind==="datetime")return {t:fmtDate(v)+" "+fmtDateCode(v,"hh:mm"),k:"n"};
    if(kind==="time")return {t:fmtDateCode(v,"hh:mm"),k:"n"};
    if(kind==="pct")return {t:pctFmt(v),k:"n"};
    if(kind==="money")return {t:usd(Math.round(v*100)/100),k:"n"};
    return {t:fmtNum(v),k:"n"};
  }
  return {t:String(v),k:""};
}
function sameVal(a,b){
  const ea=a===null||a===undefined||a==="",eb=b===null||b===undefined||b==="";
  if(ea||eb)return ea&&eb;
  if(typeof a==="object"&&typeof b==="object")return a.error===b.error;
  if(typeof a==="number"&&typeof b==="number")return Math.abs(a-b)<=1e-9*Math.max(1,Math.abs(a),Math.abs(b));
  return a===b;
}

/* ---------- error guide ---------- */
const ERR_INFO={
 "#N/A":["The value you looked for wasn't found.","A lookup can't find the ID or name, often because of extra spaces or a typo, or a number stored as text.","Check the lookup value with TRIM and LEN. Wrap the lookup in IFNA or use XLOOKUP's if_not_found."],
 "#DIV/0!":["The formula divides by zero or an empty cell.","An average or ratio where the count or denominator is 0 or blank.","Wrap in IFERROR(…, 0), or test first: =IF(C2=0, 0, B2/C2)."],
 "#VALUE!":["A value has the wrong type, such as text where a number is needed.","Adding text to a number, or FIND not finding its text.","Check for numbers stored as text and stray characters. Use VALUE() or clean the data."],
 "#REF!":["The formula points at a cell that no longer exists.","Rows or columns were deleted, or a VLOOKUP column number is bigger than the table.","Undo the delete, or fix the reference. INDEX/MATCH and XLOOKUP are less fragile."],
 "#NAME?":["Excel doesn't recognise a name in the formula.","A misspelled function (SUMIFF), text without quotes, or a function your Excel version lacks.","Check the spelling and put text inside \"quotes\"."],
 "#NUM!":["A number is invalid for this calculation.","IRR or RATE can't find an answer, or DATEDIF has a start date after the end date.","Check the inputs and signs. Give IRR or RATE a guess as the last argument."],
 "#SPILL!":["A formula that returns several cells can't spill because cells are in the way.","Something is typed in the range where FILTER, UNIQUE or SORT wants to write.","Clear the cells below or beside the formula."],
 "#ERROR!":["The formula can't be read.","Unbalanced brackets, a missing comma, or a stray character.","Check the brackets and separators. Use commas between arguments here."],
 "#CYCLE!":["The formula refers to itself (a circular reference).","For example =SUM(A1:A5) typed in A5.","Point the formula at a range that doesn't include its own cell."]
};

/* ---------- nav ---------- */
const byId=Object.fromEntries(LESSONS.map(l=>[l.id,l]));
let query="";
function renderNav(){
  const q=query.trim().toLowerCase();
  const cur=location.hash.slice(1);
  let html="",any=false;
  for(const cat of CATS){
    const ls=LESSONS.filter(l=>l.cat===cat.id);
    const shown=q?ls.filter(l=>(l.name+" "+l.fns.join(" ")+" "+l.sum).toLowerCase().includes(q)):ls;
    if(!shown.length)continue;any=true;
    const d=ls.filter(l=>done.has(l.id)).length;
    html+=`<div class="navcat"><h3>${esc(cat.name)}<span>${d}/${ls.length}</span></h3>`+
      shown.map(l=>`<a class="navlink${l.id===cur?" on":""}" href="#${l.id}"><span class="tick${done.has(l.id)?" done":""}" aria-label="${done.has(l.id)?"Completed":"Not done"}"></span>${esc(l.name)}</a>`).join("")+
      (!q&&QUIZZES[cat.id]?`<a class="navlink quizlink${cur==="quiz-"+cat.id?" on":""}" href="#quiz-${cat.id}"><span class="qmark">?</span>Quiz${quizBest[cat.id]!==undefined?` <span class="meta">${quizBest[cat.id]}/${QUIZZES[cat.id].length}</span>`:""}</a>`:"")+`</div>`;
  }
  $("#nav").innerHTML=any?html:`<div class="empty-nav">No lesson matches “${esc(query)}”. Try a broader word, such as revenue, cost or churn.</div>`;
}
function renderProgress(){$("#progress").innerHTML=`<b>${[...done].filter(id=>byId[id]).length}</b> / ${LESSONS.length} done`}
$("#search").addEventListener("input",e=>{query=e.target.value;renderNav()});
function setSide(open){$("#side").classList.toggle("open",open);$("#menuBtn").setAttribute("aria-expanded",open);if(open)$("#search").focus();else if(getComputedStyle($("#menuBtn")).display!=="none")$("#menuBtn").focus()}
$("#menuBtn").addEventListener("click",()=>setSide(true));
$("#closeSide").addEventListener("click",()=>setSide(false));
$("#side").addEventListener("keydown",e=>{if(e.key==="Escape"&&$("#side").classList.contains("open"))setSide(false)});
$("#nav").addEventListener("click",e=>{if(e.target.closest("a")){$("#side").classList.remove("open");$("#menuBtn").setAttribute("aria-expanded",false)}});

/* ---------- sheet widget ---------- */
let S=null; // current sheet state
function mountSheet(host,opts){
  if(S&&S.sh)S.sh.destroy();
  let cells=opts.cells,names=opts.names;
  const sig=opts.saveKey?JSON.stringify(opts.cells).length+":"+JSON.stringify(opts.names||{}).length:"";
  if(opts.saveKey){const w=lsGet(WKEY+opts.saveKey,null);if(w&&w.sig===sig&&(Array.isArray(w.cells)||(w.cells&&w.cells.sheets))){cells=w.cells;names=w.names||names;opts.restored=true}else opts.restored=false}
  const sh=makeSheet(cells,names);
  const SNs=sh.sheetNames();const dims=SNs.map(()=>[opts.rows,opts.cols]);
  SNs.forEach((_,si)=>{for(const [r,c] of sh.cells(si)){dims[si][0]=Math.max(dims[si][0],r+3);dims[si][1]=Math.max(dims[si][1],c+2)}});
  for(const k of opts.taskCells||[]){const p=pk(k,SNs);dims[p.si][0]=Math.max(dims[p.si][0],p.r+3);dims[p.si][1]=Math.max(dims[p.si][1],p.c+2)}
  const st=opts.start?pk(opts.start,SNs):{si:0,r:1,c:0};
  sh.use(st.si);
  S={sh,rows:dims[st.si][0],cols:dims[st.si][1],dims,names:SNs,multi:SNs.length>1,si:st.si,host,opts,sel:{r:st.r,c:st.c},editing:null,ref:null,
     taskAll:opts.taskCells||[],exAll:opts.exCells||[],task:new Set(),ex:new Set(),marks:{},sig};
  syncSheetSets();
  host.innerHTML=`<div class="wb">
    <div class="fbar"><div class="namebox" id="nb">A1</div><div class="fxl">fx</div><input id="fx" spellcheck="false" autocomplete="off" aria-label="Formula bar"${opts.readOnly?" readonly":""}></div>
    <div class="errline" id="errline" hidden></div>
    <div class="gridwrap" id="gw" tabindex="0" aria-label="Spreadsheet. Use arrow keys to move, type to edit."><table class="grid" id="grid"></table><input id="ce" hidden spellcheck="false" autocomplete="off" aria-label="Cell editor"></div>
    ${S.multi?`<div class="tabs" role="tablist" aria-label="Sheets">${S.names.map((n,i)=>`<button type="button" role="tab" class="tab" data-si="${i}" aria-selected="${i===S.si}">${esc(n)}</button>`).join("")}</div>`:""}
    <div class="wbtools"${opts.readOnly?' style="display:none"':''}>
      <button class="btn" id="fillBtn" type="button" title="Copy the selected cell's formula down the column">Fill down <span class="kbd">Ctrl D</span></button>
      <button class="btn" id="fillRBtn" type="button" title="Copy the selected formula (and the formulas below it) to the right">Fill right <span class="kbd">Ctrl R</span></button>
      <button class="btn" id="undoBtn" type="button">Undo</button>
      <button class="btn" id="resetBtn" type="button">${opts.resetLabel||"Reset sheet"}</button>
      <div class="legend">${opts.exCells&&opts.exCells.length?`<span><i class="sw ex"></i>Example formula</span>`:""}${opts.taskCells&&opts.taskCells.length?`<span><i class="sw task"></i>Your cells</span>`:""}<span><i class="sw sp"></i>Spilled result</span></div>
    </div></div>
    ${opts.restored?`<div class="restored">Your saved work on this sheet is back. Reset sheet starts it fresh.</div>`:""}<div class="hintline"${opts.readOnly?' style="display:none"':''}>Click a cell and type. Formulas start with <span class="kbd">=</span>. While typing a formula, click or drag over cells to insert their address. <span class="kbd">Enter</span> saves, <span class="kbd">Esc</span> cancels, <span class="kbd">F2</span> or double-click edits.</div>
    ${opts.nameManager?`<div class="nm" id="nm"><div class="nmhead"><h2>Name Manager</h2><span class="meta">Save a LAMBDA under a name, then call it like any function.</span></div>
      <div id="nmlist"></div>
      <div class="nmform"><label>Name<input id="nm-name" spellcheck="false" autocomplete="off" placeholder="MARGIN"></label><label class="wide">Refers to<input id="nm-f" class="mono" spellcheck="false" autocomplete="off" placeholder="=LAMBDA(price, cost, (price-cost)/price)"></label><button class="btn primary" id="nm-add" type="button">Save name</button></div>
      <div id="nm-msg" class="meta" hidden></div></div>`:""}`;
  widthColumns();buildGrid();S.dirty=false;refresh();wire();if(opts.nameManager)wireNames();
  if(S.multi)wireTabs();
}
function syncSheetSets(){
  const here=k=>{const p=pk(k,S.names);return p.si===S.si?p.a:null};
  S.task=new Set(S.taskAll.map(here).filter(Boolean));S.ex=new Set(S.exAll.map(here).filter(Boolean));
}
function showSheet(i){
  S.si=i;S.sh.use(i);S.rows=S.dims[i][0];S.cols=S.dims[i][1];syncSheetSets();
  widthColumns();buildGrid();S.sel={r:Math.min(S.sel.r,S.rows-1),c:Math.min(S.sel.c,S.cols-1)};
  document.querySelectorAll(".tabs .tab").forEach(b=>b.setAttribute("aria-selected",+b.dataset.si===i));
  const d=S.dirty;S.dirty=false;refresh();S.dirty=d;
}
function switchSheet(i){
  if(i===S.si)return;
  if(S.editing){const ed=editor();
    if(ed.value.startsWith("=")){ // keep editing in the formula bar so cells on the other sheet can be clicked
      if(S.editing==="cell"){$("#fx").value=ed.value;$("#ce").hidden=true;S.editing="bar"}
      S.ref=null;showSheet(i);const fx=$("#fx");fx.focus();fx.setSelectionRange(fx.value.length,fx.value.length);
      flash("Click a cell on this sheet to add it to your formula, then press Enter.");return}
    endEdit(true)}
  showSheet(i);S.sel={r:0,c:0};
  const first=S.task.size?[...S.task][0]:null;if(first){const p=a2rc(first);S.sel={r:p.r,c:p.c}}
  showSel();$("#gw").focus({preventScroll:true});
}
function wireTabs(){
  const tabs=document.querySelector(".tabs");
  tabs.addEventListener("pointerdown",e=>{const b=e.target.closest(".tab");if(!b)return;e.preventDefault();switchSheet(+b.dataset.si)});
  tabs.addEventListener("click",e=>{const b=e.target.closest(".tab");if(b&&e.detail===0)switchSheet(+b.dataset.si)});
  tabs.addEventListener("keydown",e=>{const b=e.target.closest(".tab");if(!b)return;const i=+b.dataset.si;let n=null;if(e.key==="ArrowRight")n=(i+1)%S.names.length;if(e.key==="ArrowLeft")n=(i-1+S.names.length)%S.names.length;if(n!==null){e.preventDefault();switchSheet(n);document.querySelector(`.tab[data-si="${n}"]`).focus()}});
}
function widthColumns(){
  const {sh,cols,rows}=S;S.widths=[];
  let probe=sh;
  if(S.opts.answers){probe=makeSheet(sh.multi()?sh.workbook():sh.cells(),Object.assign({},sh.names(),S.opts.answerNames||{}));for(const k in S.opts.answers){const p=pk(k,S.names);probe.setIn(p.si,p.r,p.c,S.opts.answers[k])}probe.use(S.si)}
  for(let c=0;c<cols;c++){let w=0;for(let r=0;r<rows;r++){w=Math.max(w,display(probe,r,c).t.length)}S.widths.push(Math.max(76,Math.min(230,w*8+24)))}
  if(probe!==sh)probe.destroy();
}
function buildGrid(){
  const {rows,cols,widths}=S;
  let h="<colgroup><col style=\"width:40px\">"+widths.map(w=>`<col style="width:${w}px">`).join("")+"</colgroup><thead><tr><th><span class=\"sr-only\">Row</span></th>";
  for(let c=0;c<cols;c++)h+=`<th id="ch${c}">${colName(c)}</th>`;
  h+="</tr></thead><tbody>";
  for(let r=0;r<rows;r++){h+=`<tr><th id="rh${r}">${r+1}</th>`;for(let c=0;c<cols;c++)h+=`<td data-r="${r}" data-c="${c}"></td>`;h+="</tr>"}
  const g=$("#grid");g.innerHTML=h+"</tbody>";g.style.tableLayout="fixed";g.style.width=(40+widths.reduce((a,b)=>a+b,0))+"px";
}
function td(r,c){return $("#grid").rows[r+1]&&$("#grid").rows[r+1].cells[c+1]}
function refresh(){
  const {sh,rows,cols}=S;const header=S.opts.header!==false;
  const cf=S.opts.cf?S.opts.cf(sh):{};
  const tb=sh.tables().filter(t=>t.s===S.si);
  const tcls=(r,c)=>{for(const t of tb){if(r>=t.r0&&r<=t.r1&&c>=t.c0&&c<=t.c1)return r===t.r0?"tbh":((r-t.r0)%2?"tbd":"tbd tbz")}return ""};
  for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){
    const el=td(r,c);const d=display(sh,r,c);const a=A(r,c);
    const hasF=sh.hasFormula(r,c);
    const spill=d.t!==""&&sh.inSpill(r,c);
    el.textContent=d.t;
    const x=cf[a]||{};
    el.className=[d.k,header&&r===0&&!hasF&&d.t!==""&&d.k===""?"h":"",S.ex.has(a)?"ex":"",S.task.has(a)?"task":"",S.task.has(a)&&d.t===""?"empty":"",spill?"sp":"",x.cls||"",S.opts.dvList&&S.opts.dvList(r,c)?"dvl":"",tcls(r,c),S.opts.cellClass?S.opts.cellClass(r,c):"",S.marks[fullKey(a)]||""].filter(Boolean).join(" ");
    el.style.background=x.bg||"";
    if(d.title)el.title=d.t+": "+d.title;else el.removeAttribute("title");
  }
  showSel();
  if(S.opts.saveKey&&S.dirty){try{lsSet(WKEY+S.opts.saveKey,{sig:S.sig,cells:S.sh.multi()?S.sh.workbook():S.sh.cells(),names:S.sh.names(),at:Date.now()})}catch(e){}}
  S.dirty=true;
  if(S.opts.onChange)S.opts.onChange(sh);
}
function serialized(r,c){return S.sh.raw(r,c)}
function showSel(){
  document.querySelectorAll("#grid .sel,#grid th.hl").forEach(e=>e.classList.remove("sel","hl"));
  const {r,c}=S.sel;const el=td(r,c);if(!el)return;
  el.classList.add("sel");$("#ch"+c).classList.add("hl");$("#rh"+r).classList.add("hl");
  $("#nb").textContent=A(r,c);
  if(!S.editing)$("#fx").value=serialized(r,c);
  const v=S.sh.value(r,c),el2=$("#errline");
  if(v&&typeof v==="object"&&v.error){el2.hidden=false;el2.innerHTML=`<b>${esc(v.error)}</b> ${esc(v.message||(ERR_INFO[v.error]||[""])[0])} <a href="#errors">Error guide</a>`}else el2.hidden=true;
}
function select(r,c,scroll){
  S.sel={r:Math.max(0,Math.min(S.rows-1,r)),c:Math.max(0,Math.min(S.cols-1,c))};showSel();
  if(scroll!==false){const el=td(S.sel.r,S.sel.c),gw=$("#gw");const er=el.getBoundingClientRect(),gr=gw.getBoundingClientRect();
    if(er.bottom>gr.bottom)gw.scrollTop+=er.bottom-gr.bottom+4;if(er.top<gr.top+26)gw.scrollTop-=gr.top+26-er.top;
    if(er.right>gr.right)gw.scrollLeft+=er.right-gr.right+4;if(er.left<gr.left+40)gw.scrollLeft-=gr.left+40-er.left;}
}
function startEdit(text,where){
  if(S.opts.readOnly){flash("This is a preview. Change your data in the steps above.");if(where==="bar")$("#fx").blur();return}
  const ce=$("#ce");S.editOrigin={si:S.si,r:S.sel.r,c:S.sel.c};
  if(where==="bar"){S.editing="bar";return}
  const el=td(S.sel.r,S.sel.c);S.editing="cell";
  ce.hidden=false;ce.style.left=el.offsetLeft+"px";ce.style.top=el.offsetTop+"px";
  ce.style.minWidth=el.offsetWidth+"px";ce.style.width=Math.max(el.offsetWidth,Math.min(420,(text.length+4)*8.2))+"px";ce.style.height=el.offsetHeight+"px";
  ce.value=text;$("#fx").value=text;ce.focus();ce.setSelectionRange(text.length,text.length);
}
function editor(){return S.editing==="cell"?$("#ce"):S.editing==="bar"?$("#fx"):null}
function endEdit(save,move){
  const ed=editor();if(!ed)return;
  const text=ed.value;const ce=$("#ce");
  S.editing=null;S.ref=null;ce.hidden=true;clearRefMarks();
  const o=S.editOrigin;S.editOrigin=null;
  if(o&&S.multi&&o.si!==S.si){showSheet(o.si);S.sel={r:o.r,c:o.c}}
  if(save){
    const clean=text.replace(/[“”]/g,"\"").replace(/[‘’]/g,"'");
    const old=serialized(S.sel.r,S.sel.c);
    if(clean!==old){
      const bad=S.opts.validate?S.opts.validate(S.sel.r,S.sel.c,clean):"";
      if(bad){refresh();const el=$("#errline");el.hidden=false;el.innerHTML=`<b>Entry rejected.</b> ${esc(bad)} (you typed “${esc(clean)}”)`;$("#gw").focus({preventScroll:true});return}
      S.marks={};try{S.sh.set(S.sel.r,S.sel.c,clean.trim()===""?null:clean)}catch(e){}}
  }
  refresh();
  if(move)select(S.sel.r+move[0],S.sel.c+move[1]);
  $("#gw").focus({preventScroll:true});
}
function clearRefMarks(){document.querySelectorAll("#grid td.ref").forEach(e=>e.classList.remove("ref"))}
function canInsertRef(){
  const ed=editor();if(!ed||!ed.value.startsWith("="))return false;
  if(S.ref)return true;
  const before=ed.value.slice(0,ed.selectionStart).replace(/\s+$/,"");
  return /[=(,+\-*/^&<>:;]$/.test(before);
}
function putRef(r1,c1,r2,c2){
  const ed=editor();let t=r1===r2&&c1===c2?A(r1,c1):A(Math.min(r1,r2),Math.min(c1,c2))+":"+A(Math.max(r1,r2),Math.max(c1,c2));
  if(S.editOrigin&&S.multi&&S.editOrigin.si!==S.si)t=qsn(S.names[S.si])+"!"+t;
  if(!S.ref){S.ref={start:ed.selectionStart,end:ed.selectionStart,r:r1,c:c1,drag:true}}
  ed.value=ed.value.slice(0,S.ref.start)+t+ed.value.slice(S.ref.end);
  S.ref.end=S.ref.start+t.length;ed.setSelectionRange(S.ref.end,S.ref.end);
  if(ed.id==="ce"){$("#fx").value=ed.value;ed.style.width=Math.max(parseFloat(ed.style.minWidth),Math.min(420,(ed.value.length+4)*8.2))+"px"}
  clearRefMarks();
  for(let r=Math.min(r1,r2);r<=Math.max(r1,r2);r++)for(let c=Math.min(c1,c2);c<=Math.max(c1,c2);c++){const e=td(r,c);if(e)e.classList.add("ref")}
}
function fillDown(){
  const {r,c}=S.sel;
  if(!S.sh.hasFormula(r,c)){flash("Select a cell with a formula, then Fill down.");return}
  let end=-1;
  for(const k of S.task){const p=a2rc(k);if(p.c===c&&p.r>r)end=Math.max(end,p.r)}
  if(end<0){for(let rr=r+1;rr<S.rows;rr++){let rowHas=false;for(let cc=0;cc<S.cols;cc++){if(cc!==c&&serialized(rr,cc)!==""){rowHas=true;break}}if(rowHas)end=rr;else break}}
  if(end<=r){flash("Nothing below to fill. Fill down copies to the end of the data.");return}
  S.marks={};
  const targets=[];for(let rr=r+1;rr<=end;rr++){if(serialized(rr,c)===""||S.task.has(A(rr,c))||S.sh.hasFormula(rr,c))targets.push([rr,c])}
  S.sh.copyTo(r,c,targets);
  refresh();flash(`Filled ${A(r+1,c)}:${A(end,c)}. Click a cell to see how its references shifted.`);
}
function fillRight(){
  const {r,c}=S.sel;
  if(!S.sh.hasFormula(r,c)){flash("Select a cell with a formula, then Fill right.");return}
  const rows=[r];for(let rr=r+1;rr<S.rows&&S.sh.hasFormula(rr,c)&&(S.task.size===0||S.task.has(A(rr,c)));rr++)rows.push(rr);
  let end=-1;
  for(const k of S.task){const p=a2rc(k);if(p.r===r&&p.c>c)end=Math.max(end,p.c)}
  if(end<0){const hdr=0;for(let cc=c+1;cc<S.cols;cc++){if(serialized(hdr,cc)!==""||serialized(r>0?r-1:0,cc)!=="")end=cc;else break}}
  if(end<=c){flash("Nothing to the right to fill.");return}
  S.marks={};
  for(const rr of rows){const t=[];for(let cc=c+1;cc<=end;cc++){if(serialized(rr,cc)===""||S.task.has(A(rr,cc))||S.sh.hasFormula(rr,cc))t.push([rr,cc])}S.sh.copyTo(rr,c,t)}
  refresh();flash(`Filled ${A(r,c+1)}:${A(rows[rows.length-1],end)}.`);
}
function openDvList(){
  const {r,c}=S.sel;const items=S.opts.dvList&&S.opts.dvList(r,c);if(!items||!items.length)return;
  const el=td(r,c);let sel=$("#dvsel");if(sel)sel.remove();
  sel=document.createElement("select");sel.id="dvsel";sel.size=Math.min(8,items.length+1);
  sel.innerHTML=`<option value="">(clear)</option>`+items.map(v=>`<option>${esc(v)}</option>`).join("");
  sel.style.cssText=`position:absolute;z-index:6;left:${el.offsetLeft}px;top:${el.offsetTop+el.offsetHeight}px;min-width:${el.offsetWidth}px`;
  $("#gw").appendChild(sel);sel.focus();
  const done2=v=>{sel.remove();if(v!==null){S.marks={};S.sh.set(r,c,v===""?null:v);refresh()}$("#gw").focus({preventScroll:true})};
  sel.addEventListener("change",()=>done2(sel.value));
  sel.addEventListener("keydown",e=>{if(e.key==="Escape"){e.preventDefault();done2(null)}if(e.key==="Enter"){e.preventDefault();done2(sel.value)}});
  sel.addEventListener("blur",()=>setTimeout(()=>{if(document.body.contains(sel))sel.remove()},150));
}
let flashT;
function flash(msg){const el=$(".hintline");if(!el)return;el.dataset.orig=el.dataset.orig||el.innerHTML;el.textContent=msg;el.style.color="var(--accent)";clearTimeout(flashT);flashT=setTimeout(()=>{el.innerHTML=el.dataset.orig;el.style.color=""},4200)}
function wire(){
  const gw=$("#gw"),ce=$("#ce"),fx=$("#fx");let down=false;
  gw.addEventListener("pointerdown",e=>{
    const t=e.target.closest("td");if(!t)return;const r=+t.dataset.r,c=+t.dataset.c;
    if(S.editing&&canInsertRef()){e.preventDefault();down=true;S.ref&&!S.ref.drag?(S.ref=null):0;putRef(r,c,r,c);S.ref.r=r;S.ref.c=c;S.ref.drag=true;return}
    if(S.editing)endEdit(true);
    const again=S.sel.r===r&&S.sel.c===c;
    select(r,c,false);e.preventDefault();gw.focus({preventScroll:true});
    if(again&&S.opts.dvList&&S.opts.dvList(r,c)){openDvList();return}
    if(again&&e.pointerType==="touch")startEdit(serialized(r,c),"cell");
  });
  gw.addEventListener("pointerover",e=>{if(!down||!S.ref)return;const t=e.target.closest("td");if(!t)return;putRef(S.ref.r,S.ref.c,+t.dataset.r,+t.dataset.c)});
  window.addEventListener("pointerup",()=>{if(down){down=false;if(S.ref)S.ref.drag=false;const ed=editor();ed&&ed.focus()}});
  gw.addEventListener("dblclick",e=>{const t=e.target.closest("td");if(!t||S.editing)return;startEdit(serialized(+t.dataset.r,+t.dataset.c),"cell")});
  gw.addEventListener("keydown",e=>{
    if(S.editing)return;const {r,c}=S.sel;const k=e.key;const mod=e.ctrlKey||e.metaKey;
    if(mod&&k.toLowerCase()==="d"){e.preventDefault();fillDown();return}
    if(mod&&k.toLowerCase()==="r"){e.preventDefault();fillRight();return}
    if(e.altKey&&k==="ArrowDown"&&S.opts.dvList){e.preventDefault();openDvList();return}
    if(mod&&k.toLowerCase()==="z"){e.preventDefault();undo();return}
    if(mod&&k.toLowerCase()==="y"){e.preventDefault();if(S.sh.redo())refresh();return}
    if(mod||e.altKey)return;
    const mv={ArrowUp:[-1,0],ArrowDown:[1,0],ArrowLeft:[0,-1],ArrowRight:[0,1],Enter:[e.shiftKey?-1:1,0],Tab:[0,e.shiftKey?-1:1]}[k];
    if(mv){e.preventDefault();select(r+mv[0],c+mv[1]);return}
    if(k==="F2"){e.preventDefault();startEdit(serialized(r,c),"cell");return}
    if((k==="Delete"||k==="Backspace")&&S.opts.readOnly){e.preventDefault();return}
    if(k==="Delete"||k==="Backspace"){e.preventDefault();S.marks={};S.sh.set(r,c,null);refresh();return}
    if(k.length===1){e.preventDefault();startEdit(k,"cell")}
  });
  ce.addEventListener("input",()=>{fx.value=ce.value;S.ref=null;clearRefMarks();ce.style.width=Math.max(parseFloat(ce.style.minWidth),Math.min(420,(ce.value.length+4)*8.2))+"px"});
  fx.addEventListener("focus",()=>{if(S.editing==="cell"||S.editing==="bar"){return}S.editing="bar";S.editOrigin={si:S.si,r:S.sel.r,c:S.sel.c}});
  fx.addEventListener("input",()=>{S.ref=null;clearRefMarks();if(S.editing==="cell")ce.value=fx.value});
  const edKeys=e=>{
    if(e.key==="Enter"){e.preventDefault();endEdit(true,[e.shiftKey?-1:1,0])}
    else if(e.key==="Tab"){e.preventDefault();endEdit(true,[0,e.shiftKey?-1:1])}
    else if(e.key==="Escape"){e.preventDefault();endEdit(false)}
    else if(e.key==="F4"){e.preventDefault();cycleAbs(e.target)}
    else if(e.key.startsWith("Arrow")&&e.target.id==="ce"&&!e.target.value.startsWith("=")){e.preventDefault();const m={ArrowUp:[-1,0],ArrowDown:[1,0],ArrowLeft:[0,-1],ArrowRight:[0,1]}[e.key];endEdit(true,m)}
  };
  ce.addEventListener("keydown",edKeys);fx.addEventListener("keydown",edKeys);
  ce.addEventListener("blur",()=>{setTimeout(()=>{if(S.editing==="cell"&&document.activeElement!==ce&&document.activeElement!==fx&&!down)endEdit(true)},0)});
  fx.addEventListener("blur",()=>{setTimeout(()=>{if(S.editing==="bar"&&document.activeElement!==fx&&!down)endEdit(true)},0)});
  $("#fillBtn").addEventListener("click",fillDown);
  $("#undoBtn").addEventListener("click",undo);
  $("#resetBtn").addEventListener("click",()=>{if(S.opts.saveKey)lsDel(WKEY+S.opts.saveKey);S.opts.onReset?S.opts.onReset():mountSheet(S.host,S.opts)});
  $("#fillRBtn").addEventListener("click",fillRight);
}
function wireNames(){
  const draw=()=>{const n=S.sh.names();const ks=Object.keys(n);
    $("#nmlist").innerHTML=ks.length?ks.map(k=>`<div class="nmrow"><b class="mono">${esc(k)}</b><code>${esc(n[k])}</code><button class="btn ghost" type="button" data-n="${esc(k)}">Delete</button></div>`).join(""):`<div class="meta">No names yet.</div>`};
  const msg=(t,bad)=>{const m=$("#nm-msg");m.hidden=!t;m.textContent=t;m.style.color=bad?"var(--err)":"var(--ok)"};
  $("#nm-add").addEventListener("click",()=>{const name=$("#nm-name").value,f=$("#nm-f").value.replace(/[“”]/g,"\"");
    const err=S.sh.setName(name,f);if(err)return msg(err,true);msg(`Saved ${name.trim().toUpperCase()}. Use it in a cell like =${name.trim().toUpperCase()}(...)`);$("#nm-name").value="";$("#nm-f").value="";S.marks={};draw();refresh()});
  $("#nmlist").addEventListener("click",e=>{const b=e.target.closest("button[data-n]");if(!b)return;S.sh.removeName(b.dataset.n);draw();refresh();msg("")});
  draw();
}
function cycleAbs(ed){
  const v=ed.value,pos=ed.selectionStart;const re=/\$?[A-Z]{1,3}\$?\d+/g;let m;
  while((m=re.exec(v))){if(pos>=m.index&&pos<=m.index+m[0].length){
    const p=/(\$?)([A-Z]+)(\$?)(\d+)/.exec(m[0]);const st=(p[1]?2:0)+(p[3]?1:0);const nx=[3,1,2,0][[0,1,2,3].indexOf(st)];
    const rep={3:"$"+p[2]+"$"+p[4],1:p[2]+"$"+p[4],2:"$"+p[2]+p[4],0:p[2]+p[4]}[nx];
    ed.value=v.slice(0,m.index)+rep+v.slice(m.index+m[0].length);const np=m.index+rep.length;ed.setSelectionRange(np,np);
    if(ed.id==="ce")$("#fx").value=ed.value;else $("#ce").value=ed.value;return}}
}
function undo(){S.marks={};if(S.sh.undo())refresh();else flash("Nothing to undo.")}

/* ---------- checking ---------- */
function rangeLabel(keys){if(keys.length===1)return keys[0];return keys[0]+":"+keys[keys.length-1]}
function shortVal(v){if(v===null||v===undefined||v==="")return "empty";if(typeof v==="object")return v.error;if(typeof v==="number")return fmtNum(+v.toFixed(6));if(typeof v==="boolean")return v?"TRUE":"FALSE";return "“"+v+"”"}
function checkTask(l,o){
  o=o||{};const task=o.task||l.task;
  const sh=S.sh;const keys=Object.keys(task.ans);const N=S.names;
  const pos=keys.map(k=>pk(k,N));const lab=(i)=>S.multi?keys[i]:pos[i].a;
  const rawAt=p=>sh.rawIn(p.si,p.r,p.c);
  const hasF=p=>{const t=rawAt(p);return typeof t==="string"&&t.trim().startsWith("=")};
  S.marks={};const mark=(i,v)=>{S.marks[S.multi?N[pos[i].si]+"!"+pos[i].a:pos[i].a]=v};
  const noF=pos.map((p,i)=>i).filter(i=>!hasF(pos[i]));
  if(noF.length===keys.length&&pos.every(p=>rawAt(p)==="")){return feedback("bad",`Type your formula in <b>${lab(0)}</b> first${keys.length>1?`, then fill it to ${lab(keys.length-1)}`:""}.`)}
  const typed=noF.filter(i=>rawAt(pos[i])!=="");
  if(typed.length){typed.forEach(i=>mark(i,"wrong"));refresh();return feedback("bad",`<b>${lab(typed[0])}</b> holds a typed value, not a formula. Use a formula so the answer updates when the data changes.`)}
  if(noF.length){noF.forEach(i=>mark(i,"wrong"));refresh();return feedback("bad",`Almost there. <b>${noF.map(lab).join(", ")}</b> ${noF.length>1?"are":"is"} still empty. Select ${lab(0)} and fill it ${pos.every(p=>p.c===pos[0].c)?"down":"across"}.`)}
  const mine=sh.valuesAll();
  const ref=makeSheet(sh.multi()?sh.workbook():sh.cells(),Object.assign({},sh.names(),task.names||{}));
  keys.forEach((k,i)=>ref.setIn(pos[i].si,pos[i].r,pos[i].c,task.ans[k]));
  const want=ref.valuesAll();ref.destroy();
  let wrong=[];
  want.forEach((ws,si)=>{const ms=mine[si]||[];const R=Math.max(ms.length,ws.length);for(let r=0;r<R;r++){const C=Math.max((ms[r]||[]).length,(ws[r]||[]).length);for(let c=0;c<C;c++){
    const a=(ms[r]||[])[c],b2=(ws[r]||[])[c];if(!sameVal(a,b2))wrong.push([si,A(r,c),a,b2])}}});
  if(wrong.length){
    wrong.forEach(w=>S.marks[S.multi?N[w[0]]+"!"+w[1]:w[1]]="wrong");refresh();
    const w=wrong[0];const where=S.multi?N[w[0]]+"!"+w[1]:w[1];
    return feedback("bad",`Not yet. <b>${esc(where)}</b> shows ${esc(shortVal(w[2]))}, but it should be ${esc(shortVal(w[3]))}.${wrong.length>1?` ${wrong.length-1} more cell${wrong.length>2?"s are":" is"} off too.`:""} Click the cell to inspect your formula.`);
  }
  if(task.check){const bad=task.check(sh);if(bad)return feedback("bad",bad)}
  keys.forEach((k,i)=>mark(i,"right"));refresh();
  const f=pos.map(p=>rawAt(p)).join(" ");
  const uses=task.uses||[];
  const missing=uses.length&&!uses.some(fn=>/[\[!]/.test(fn)?f.replace(/\s/g,"").toLowerCase().includes(fn.replace(/\s/g,"").toLowerCase()):new RegExp("\\b"+fn.replace(".","\\.")+"\\s*\\(","i").test(f));
  const model=task.ans[keys[0]];
  const note=`${missing?`You got the right result without ${uses.join(" or ")}. Try it that way too, since that's the skill this lesson is about. `:""}${f.split(" ")[0].replace(/\s/g,"")!==model.replace(/\s/g,"")?`A model answer for ${lab(0)}: <code>${esc(model)}</code>`:""}`;
  if(o.onPass)return o.onPass(note);
  markDone(l.id);
  feedback("ok",`Correct. ${note}`);
}
function feedback(kind,html){const fb=$("#fb");fb.hidden=false;fb.className="fb "+kind;fb.innerHTML=html;const lv=$("#live");lv.textContent="";setTimeout(()=>{lv.textContent=fb.textContent},60)}

/* ---------- views ---------- */
function lessonSheetOpts(l){
  const keys=Object.keys(l.task.ans);
  return {cells:lessonCells(l),rows:(l.size||[])[0]||Math.max(8,(l.data||[]).length+3),cols:(l.size||[])[1]||6,
    taskCells:keys,exCells:Object.keys(l.ex||{}),answers:l.task.ans,start:keys[0],fmt:l.fmt,names:l.names,answerNames:l.task.names,nameManager:l.cat==="lambda",saveKey:l.id};
}
function viewLesson(l){
  const cat=CATS.find(c=>c.id===l.cat);const i=LESSONS.indexOf(l);const prev=LESSONS[i-1],next=LESSONS[i+1];
  const keys=Object.keys(l.task.ans);
  $("#main").innerHTML=`<article class="page">
    ${pathBar(l)}<div class="headrow"><a class="eyebrow" href="#cat-${cat.id}">${esc(cat.name)}</a>${verBadge(l)}</div>
    <h1 style="margin-top:6px">${esc(l.name)}</h1>
    <p class="lede">${esc(l.sum)}</p>
    <div class="syntax">${esc(l.syntax)}</div>${jumpBtn()}
    <section class="why"><h2>Where you'll use it</h2><p>${esc(l.why)}</p></section>
    <section><h2>Key ideas</h2><div class="tblwrap"><table class="argtable"><tbody>${l.args.map(a=>`<tr><td>${esc(a[0])}</td><td>${esc(a[1])}</td></tr>`).join("")}</tbody></table></div></section>
    <section><h2 id="practice" tabindex="-1">Practice</h2>
      ${tourHTML()}<div class="taskcard"><div class="lbl">Your task · ${esc(rangeLabel(keys))}</div><p>${esc(l.task.text)}</p>
        <div class="actions"><button class="btn task" id="checkBtn" type="button">Check answer</button><button class="btn" id="hintBtn" type="button">Hint</button><button class="btn ghost" id="ansBtn" type="button">Show answer</button>${done.has(l.id)?`<span class="meta" style="align-self:center">Completed before ✓</span>`:""}</div>
        <div id="fb" class="fb" hidden></div></div>
      <div id="sheet"></div>
    </section>
    <section class="why"><h2>Common mistakes</h2><ul class="tips">${l.tips.map(t=>`<li>${esc(t)}</li>`).join("")}</ul></section>
    ${xlRefresh(l)}${tplLinks(l)}
    <nav class="pager">${prev?`<a href="#${prev.id}"><small>Previous</small>${esc(prev.name)}</a>`:"<span></span>"}${next&&next.cat===l.cat?`<a class="next" href="#${next.id}"><small>Next</small>${esc(next.name)}</a>`:`<a class="next" href="#quiz-${l.cat}"><small>End of ${esc(cat.name)}</small>Take the quiz</a>`}</nav>
  </article>`;
  mountSheet($("#sheet"),lessonSheetOpts(l));
  wireTour();wireJump();wirePathLinks($("#main"));
  $("#checkBtn").addEventListener("click",()=>{if(S.editing)endEdit(true);checkTask(l)});
  $("#hintBtn").addEventListener("click",()=>feedback("info","<b>Hint.</b> "+esc(l.task.hint)));
  $("#ansBtn").addEventListener("click",()=>feedback("info",answerText(l.task)));
}
function answerText(task){
  const keys=Object.keys(task.ans);const first=task.ans[keys[0]];
  const same=keys.every(k=>{const a=pk(k),b=pk(keys[0]);return task.ans[k].replace(/\$?[A-Z]{1,3}\$?\d+/g,"#")===first.replace(/\$?[A-Z]{1,3}\$?\d+/g,"#")&&(a.c===b.c||a.r===b.r)});
  const calc=/\[@/.test(first)&&keys.every(k=>task.ans[k]===first);
  if(keys.length===1||same||calc){const dir=keys.length>1&&pk(keys[1]).r===pk(keys[0]).r?"right":"down";
    return `Type this in <b>${esc(keys[0])}</b>: <code>${esc(first)}</code>${keys.length>1?(calc?` In a table, the formula fills the whole column by itself.`:` then select ${esc(keys[0])} and Fill ${dir} to ${esc(keys[keys.length-1])}.`):""}${task.answerNote?" "+task.answerNote:""}`}
  return keys.map(k=>`<b>${esc(k)}</b>: <code>${esc(task.ans[k])}</code>`).join("<br>");
}
function catCard(cat){
  const ls=LESSONS.filter(l=>l.cat===cat.id);const d=ls.filter(l=>done.has(l.id)).length;
  const fns=ls.filter(l=>l.kind!=="case").map(l=>l.name).slice(0,4);
  return `<a class="cat" href="#${ls[0].id}" id="cat-${cat.id}"><h3>${esc(cat.name)}</h3><p>${esc(cat.blurb)}</p>
    ${fns.length?`<div class="chips">${fns.map(f=>`<span class="chip topic">${esc(f)}</span>`).join("")}</div>`:""}
    <div class="bar"><i style="width:${Math.round(d/ls.length*100)}%"></i></div><div class="meta">${d} of ${ls.length} lessons done${quizBest[cat.id]!==undefined?` · quiz ${quizBest[cat.id]}/${(QUIZZES[cat.id]||[]).length}`:""}</div></a>`;
}
function viewHome(){
  const nextUp=LESSONS.find(l=>!done.has(l.id))||LESSONS[0];
  const lv=k=>LESSONS.filter(l=>l.level===k).length;
  $("#main").innerHTML=`<div class="page">
    <div class="hero"><div>
      <div class="eyebrow">FP&amp;A learning hub</div>
      <h1 style="margin-top:8px">Learn FP&amp;A by doing the job.</h1>
      <p class="lede">Budgets, forecasts, variance analysis, SaaS metrics and scenarios, practised on live spreadsheets at one company: Cloudberry Software. Each task is checked by recalculating your sheet. You don't need to finish an Excel course first.</p>
      <div class="cta"><a class="btn primary" href="#${nextUp.id}">${done.size?"Continue: ":"Start: "}${esc(nextUp.name)}</a><a class="btn" href="#company">Meet Cloudberry</a></div>
      <div class="stats"><div><b>${LESSONS.length}</b>lessons and cases</div><div><b>${lv("Beginner")}</b>beginner</div><div><b>${lv("Intermediate")+lv("Advanced")}</b>intermediate &amp; advanced</div></div>
    </div><div class="demo"><div id="sheet"></div><div class="cap">This sheet is live. Change an Actual and the variance updates. Positive means favourable.</div></div></div>
    ${dailyCard()}
    <section><h2>Practise like the job</h2><div class="cats">
      <a class="cat" href="#iv-variance"><div class="lbl">Interview prep</div><h3>Timed interview cases</h3><p>Walk through a variance, link the statements, screen a SaaS company, make a hiring call. Then answer the follow-ups.</p></a>
      <a class="cat" href="#coach"><div class="lbl">Commentary coach</div><h3>Write the "why"</h3><p>Turn a variance and the budget owner's notes into CFO-ready commentary, and get it graded.</p></a>
      <a class="cat" href="#close-day-1"><div class="lbl">Month-end simulation</div><h3>Close December in four days</h3><p>Check actuals, explain variances, reforecast and brief the CFO, against the clock.</p></a>
    </div></section>
    ${pathsSection()}
    <section><h2>Tracks</h2><div class="cats">${CATS.map(catCard).join("")}</div></section>
    ${ROADMAP.length?`<section><h2>Coming next</h2><p class="meta" style="margin:-6px 0 12px">Planned tracks. The order may change based on what learners ask for.</p><div class="cats">${ROADMAP.map(r=>`<div class="cat soon"><div class="lbl">Coming soon</div><h3>${esc(r.name)}</h3><p>${esc(r.blurb)}</p><div class="chips">${r.items.map(x=>`<span class="chip topic">${esc(x)}</span>`).join("")}</div></div>`).join("")}</div></section>`:""}
    ${tplSection()}
    <section><h2>How each lesson works</h2><div class="steps">
      <div><h3>Learn the idea</h3><p>The concept in plain words, why the CFO cares, and the formula behind it.</p></div>
      <div><h3>See it on real numbers</h3><p>A worked example (green corner) runs on Cloudberry's data. Click it to read the formula.</p></div>
      <div><h3>Do the task</h3><p>Fill the amber cells and press Check. You'll see which cell is off and why.</p></div>
    </div></section></div>`;
  mountSheet($("#sheet"),{cells:lessonCells(DEMO),rows:6,cols:4,exCells:Object.keys(DEMO.ex),start:"C2",fmt:{B:"usd",C:"usd",D:"usd"}});
  document.querySelector(".hintline").remove();
  wirePathLinks($("#main"));
}
function viewSandbox(){
  const fns=ENGINE.functionNames();
  const sample=()=>lessonCells({data:[["November 2026","Type","Budget","Actual"],["Subscription revenue","Revenue",780000,820000],["Services revenue","Revenue",70000,61000],["Cost of revenue","Cost",215000,228000],["Sales & marketing","Cost",330000,318000],["Research & development","Cost",225000,231000],["General & admin","Cost",110000,98000]],put:{F1:"Try a formula",F2:"=SUMIFS(D2:D7,B2:B7,\"Revenue\")",F3:"=F2/SUMIFS(C2:C7,B2:B7,\"Revenue\")-1"}});
  $("#main").innerHTML=`<div class="page">
    <div class="eyebrow">Free practice</div><h1 style="margin-top:6px">Sandbox</h1>
    <p class="lede">A free sheet with Cloudberry’s November budget and actuals. Build your own analysis, or try any of the ${fns.length} supported functions below. Stuck on an error value? See the <a href="#errors">error guide</a>.</p>
    <section style="margin-top:20px"><div id="sheet"></div>
      <div class="actions" style="margin-top:10px"><button class="btn" id="clearBtn" type="button">Clear everything</button></div></section>
    <section><h2>Function list</h2><input class="search" id="fnq" type="search" placeholder="Filter functions" style="max-width:320px" autocomplete="off">
      <div class="fnlist" id="fnlist"></div><p class="meta" style="margin-top:8px">Click a function to start it in the selected cell.</p></section></div>`;
  const opts={cells:sample(),rows:30,cols:12,resetLabel:"Reload sample data",start:"F4",fmt:{C:"usd",D:"usd",F2:"usd",F3:"pct"},nameManager:true,saveKey:"sandbox"};
  mountSheet($("#sheet"),opts);
  $("#clearBtn").addEventListener("click",()=>{lsDel(WKEY+"sandbox");mountSheet($("#sheet"),Object.assign({},opts,{cells:[],start:"A1",saveKey:null}))});
  const draw=q=>{$("#fnlist").innerHTML=fns.filter(f=>f.toLowerCase().includes(q.toLowerCase())).map(f=>`<button type="button" data-f="${f}">${f}</button>`).join("")||`<span class="meta">No function matches.</span>`};
  draw("");$("#fnq").addEventListener("input",e=>draw(e.target.value));
  $("#fnlist").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;if(S.editing)endEdit(true);$("#gw").scrollIntoView({block:"nearest"});startEdit("="+b.dataset.f+"(","cell")});
}
function viewErrors(){
  $("#main").innerHTML=`<div class="page narrow" style="max-width:900px">
    <div class="eyebrow">Reference</div><h1 style="margin-top:6px">Error guide</h1>
    <p class="lede">What each error value means, what usually causes it, and how to fix it. In the practice sheets, hover over an error cell to see the short version.</p>
    <section style="margin-top:22px"><div class="tblwrap"><table class="errtable"><thead><tr><th>Error</th><th>Meaning</th><th>Usual cause</th><th>Fix</th></tr></thead><tbody>
    ${Object.entries(ERR_INFO).map(([k,v])=>`<tr><td>${k}</td><td>${esc(v[0])}</td><td>${esc(v[1])}</td><td>${esc(v[2])}</td></tr>`).join("")}
    </tbody></table></div></section>
    <p class="meta" style="margin-top:14px">#ERROR! and #CYCLE! are how this practice sheet reports a formula it can't read and a circular reference. Desktop Excel shows a warning dialog for these instead.</p></div>`;
}


/* hooks for the router and boot code, which live in their own modules */
function releaseSheet(){if(S&&S.sh){S.sh.destroy();S=null}}
function setEngine(e){ENGINE=e}

export {$, A, setEngine, textFormat, KEY, S, a2rc, answerText, byId, checkTask, colName, display, done, endEdit, esc, feedback, fmtNum, lessonCells, makeSheet, markDone, mountSheet, pctFmt, pk, refresh, releaseSheet, renderNav, renderProgress, showSheet, syncSheetSets, usd, viewErrors, viewHome, viewLesson, viewSandbox};
