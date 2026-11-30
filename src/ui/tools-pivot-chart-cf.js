import {tplLinks} from "../builder/builder.js";
import {CATS, LESSONS, QUIZZES} from "../content/index.js";
import {$, A, S, a2rc, colName, done, esc, feedback, fmtNum, lessonCells, markDone, mountSheet, pctFmt, refresh, usd} from "./core.js";
import {TOOL_HELP, jumpBtn, pathBar, verBadge, wireJump, wirePathLinks} from "./paths-tour.js";

/* ---------- shared shell for tool lessons ---------- */
function toolShell(l,practice){
  const cat=CATS.find(c=>c.id===l.cat);const i=LESSONS.indexOf(l);const prev=LESSONS[i-1],next=LESSONS[i+1];
  $("#main").innerHTML=`<article class="page">
    ${pathBar(l)}<div class="headrow"><a class="eyebrow" href="#cat-${cat.id}">${esc(cat.name)}</a>${verBadge(l)}</div>
    <h1 style="margin-top:6px">${esc(l.name)}</h1>
    <p class="lede">${esc(l.sum)}</p>
    <div class="syntax">${esc(l.syntax)}</div>${jumpBtn()}
    <section class="why"><h2>Where you'll use it</h2><p>${esc(l.why)}</p></section>
    <section><h2>Key ideas</h2><div class="tblwrap"><table class="argtable"><tbody>${l.args.map(a=>`<tr><td>${esc(a[0])}</td><td>${esc(a[1])}</td></tr>`).join("")}</tbody></table></div></section>
    <section><h2 id="practice" tabindex="-1">Practice</h2>
      <div class="taskcard"><div class="lbl">Your task</div><p>${esc(l.task.text)}</p>
        <div class="actions"><button class="btn task" id="checkBtn" type="button">Check answer</button><button class="btn" id="hintBtn" type="button">Hint</button>${(l.help||TOOL_HELP[l.id])?`<button class="btn ghost" id="ansBtn" type="button">Show answer</button>`:""}${done.has(l.id)?`<span class="meta" style="align-self:center">Completed before ✓</span>`:""}</div>
        <div id="fb" class="fb" hidden></div></div>
      ${practice}
    </section>
    <section class="why"><h2>Common mistakes</h2><ul class="tips">${l.tips.map(t=>`<li>${esc(t)}</li>`).join("")}</ul></section>
    ${tplLinks(l)}
    <nav class="pager">${prev?`<a href="#${prev.id}"><small>Previous</small>${esc(prev.name)}</a>`:"<span></span>"}${next&&next.cat===l.cat?`<a class="next" href="#${next.id}"><small>Next</small>${esc(next.name)}</a>`:QUIZZES[l.cat]?`<a class="next" href="#quiz-${l.cat}"><small>End of ${esc(cat.name)}</small>Take the quiz</a>`:`<a class="next" href="#sandbox"><small>All lessons done?</small>Open the Sandbox</a>`}</nav>
  </article>`;
  wireJump();wirePathLinks($("#main"));
  const th=(l.help||TOOL_HELP[l.id]);
  $("#hintBtn").addEventListener("click",()=>feedback("info","<b>Hint.</b> "+(th?esc(th[0]):esc(l.task.hint))));
  if(th)$("#ansBtn").addEventListener("click",()=>feedback("info","<b>Answer.</b> "+th[1]));
}
const opt=(v,label,sel)=>`<option value="${esc(v)}"${v===sel?" selected":""}>${esc(label)}</option>`;
const isNumCol=(data,i)=>data.slice(1).every(r=>typeof r[i]==="number");

/* ---------- PivotTable ---------- */
function computePivot(data,cfg){
  const H=data[0],rows=data.slice(1);const ix=f=>H.indexOf(f);
  let src=rows;if(cfg.filterField&&cfg.filterValue)src=src.filter(r=>String(r[ix(cfg.filterField)])===cfg.filterValue);
  const keys=f=>f?[...new Set(src.map(r=>String(r[ix(f)])))]:["Total"];
  const rk=keys(cfg.rows),ck=cfg.cols?keys(cfg.cols):[null];
  const cell=(R,C)=>{const sel=src.filter(r=>(!cfg.rows||String(r[ix(cfg.rows)])===R)&&(C===null||String(r[ix(cfg.cols)])===C));
    if(cfg.agg==="count")return sel.length;const v=sel.map(r=>r[ix(cfg.val)]).filter(x=>typeof x==="number");
    if(!v.length)return null;const s=v.reduce((a,b)=>a+b,0);return cfg.agg==="avg"?s/v.length:s};
  const grid=rk.map(R=>ck.map(C=>cell(R,C)));
  const rowTot=rk.map(R=>cell(R,null));const colTot=ck.map(C=>cfg.cols?cellAll(C):null);
  function cellAll(C){const save=cfg.rows;cfg.rows="";const v=cell("Total",C);cfg.rows=save;return v}
  const save=cfg.rows;cfg.rows="";const grand=cell("Total",null);cfg.rows=save;
  return {rk,ck,grid,rowTot,colTot,grand,n:src.length};
}
function pivotHTML(data,cfg){
  if(!cfg.rows&&!cfg.cols)return `<div class="empty-pv">Choose a field for Rows to start the PivotTable.</div>`;
  if(cfg.agg!=="count"&&!cfg.val)return `<div class="empty-pv">Choose a field for Values.</div>`;
  const p=computePivot(data,cfg);const money=cfg.val==="Revenue"&&cfg.agg!=="count";
  const f=v=>{if(v===null)return "";if(cfg.show==="pct")return pctFmt(p.grand?v/p.grand:0);return money?usd(Math.round(v*100)/100):fmtNum(Math.round(v*100)/100)};
  const aggName={sum:"Sum",count:"Count",avg:"Average"}[cfg.agg]+" of "+(cfg.agg==="count"?"rows":cfg.val);
  let h=`<table class="pv"><thead><tr><th>${esc(aggName)}</th>${cfg.cols?p.ck.map(c=>`<th>${esc(c)}</th>`).join("")+"<th>Grand Total</th>":"<th><span class=\"sr-only\">Value</span></th>"}</tr><tr class="pvsub"><th>${esc(cfg.rows||"")}</th>${cfg.cols?`<th colspan="${p.ck.length+1}">${esc(cfg.cols)}</th>`:"<th><span class=\"sr-only\">Value</span></th>"}</tr></thead><tbody>`;
  p.rk.forEach((R,i)=>{h+=`<tr><th>${esc(R)}</th>${cfg.cols?p.grid[i].map(v=>`<td>${f(v)}</td>`).join("")+`<td class="tot">${f(p.rowTot[i])}</td>`:`<td>${f(p.rowTot[i])}</td>`}</tr>`});
  h+=`<tr class="gt"><th>Grand Total</th>${cfg.cols?p.colTot.map(v=>`<td>${f(v)}</td>`).join("")+`<td>${f(p.grand)}</td>`:`<td>${f(p.grand)}</td>`}</tr></tbody></table>`;
  return h+`<div class="meta" style="margin-top:6px">${p.n} source rows${cfg.filterField&&cfg.filterValue?` where ${esc(cfg.filterField)} = ${esc(cfg.filterValue)}`:""}</div>`;
}
function viewPivot(l){
  const data=l.data,H=data[0];
  const cfg={rows:"",cols:"",val:"",agg:"sum",filterField:"",filterValue:"",show:"value"};
  toolShell(l,`<div class="pvwrap">
    <div class="pvfields" id="pvf"></div>
    <div class="pvout"><div class="tblwrap" id="pvo"></div></div>
  </div>
  <details class="src"><summary>Source data (${data.length-1} rows)</summary><div class="tblwrap"><table class="argtable srct"><thead><tr>${H.map(h=>`<th>${esc(h)}</th>`).join("")}</tr></thead><tbody>${data.slice(1).map(r=>`<tr>${r.map((v,i)=>`<td${typeof v==="number"?' class="n"':""}>${H[i]==="Revenue"?usd(v):esc(v)}</td>`).join("")}</tr>`).join("")}</tbody></table></div></details>`);
  const numF=H.filter((h,i)=>isNumCol(data,i)),catF=H.filter((h,i)=>!isNumCol(data,i));
  function drawFields(){
    const fv=cfg.filterField?[...new Set(data.slice(1).map(r=>String(r[H.indexOf(cfg.filterField)])))]:[];
    $("#pvf").innerHTML=`
      <label>Filter<select id="pv-ff">${opt("","(none)",cfg.filterField)}${catF.map(f=>opt(f,f,cfg.filterField)).join("")}</select></label>
      ${cfg.filterField?`<label>${esc(cfg.filterField)} =<select id="pv-fv">${opt("","(all)",cfg.filterValue)}${fv.map(v=>opt(v,v,cfg.filterValue)).join("")}</select></label>`:""}
      <label>Rows<select id="pv-rows">${opt("","(none)",cfg.rows)}${catF.map(f=>opt(f,f,cfg.rows)).join("")}</select></label>
      <label>Columns<select id="pv-cols">${opt("","(none)",cfg.cols)}${catF.filter(f=>f!==cfg.rows).map(f=>opt(f,f,cfg.cols)).join("")}</select></label>
      <label>Values<select id="pv-val">${opt("","(none)",cfg.val)}${numF.map(f=>opt(f,f,cfg.val)).join("")}</select></label>
      <label>Summarise by<select id="pv-agg">${opt("sum","Sum",cfg.agg)}${opt("count","Count",cfg.agg)}${opt("avg","Average",cfg.agg)}</select></label>
      <label>Show values as<select id="pv-show">${opt("value","Values",cfg.show)}${opt("pct","% of grand total",cfg.show)}</select></label>`;
    const bind=(id,key,redrawFields)=>$(id)&&$(id).addEventListener("change",e=>{cfg[key]=e.target.value;if(key==="filterField")cfg.filterValue="";if(key==="rows"&&cfg.cols===cfg.rows)cfg.cols="";if(redrawFields)drawFields();draw()});
    bind("#pv-ff","filterField",true);bind("#pv-fv","filterValue");bind("#pv-rows","rows",true);bind("#pv-cols","cols");bind("#pv-val","val");bind("#pv-agg","agg");bind("#pv-show","show");
  }
  function draw(){$("#pvo").innerHTML=pivotHTML(data,cfg)}
  drawFields();draw();
  $("#checkBtn").addEventListener("click",()=>{
    const w=l.task.want;const miss=[];
    if(cfg.rows!==w.rows)miss.push(`Rows should be <b>${esc(w.rows||"empty")}</b>`);
    if((cfg.cols||"")!==(w.cols||""))miss.push(w.cols?`Columns should be <b>${esc(w.cols)}</b>`:"Columns should be empty");
    if(cfg.agg!==w.agg)miss.push(`summarise by <b>${{sum:"Sum",count:"Count",avg:"Average"}[w.agg]}</b>`);
    if(w.agg!=="count"&&cfg.val!==w.val)miss.push(`Values should be <b>${esc(w.val)}</b>`);
    if((cfg.filterField&&cfg.filterValue?cfg.filterField+"="+cfg.filterValue:"")!==(w.filterField?w.filterField+"="+w.filterValue:""))miss.push(w.filterField?`filter <b>${esc(w.filterField)} = ${esc(w.filterValue)}</b>`:"remove the filter");
    if(cfg.show!==w.show)miss.push(w.show==="pct"?"show values as % of grand total":"show plain values");
    if(miss.length)return feedback("bad","Not yet: "+miss[0]+(miss.length>1?`, and ${miss.length-1} more setting${miss.length>2?"s":""} to change.`:"."));
    markDone(l.id);feedback("ok","Correct. That's the PivotTable the task asked for. Try switching Summarise by to Count, or Show values as % of grand total, to see how the same layout answers other questions.");
  });
}

/* ---------- Charts ---------- */
function chartSVG(data,type,series,fmt){
  const H=data[0],cats=data.slice(1).map(r=>String(r[0]));const idx=series.map(s=>H.indexOf(s));
  const vals=idx.map(i=>data.slice(1).map(r=>r[i]));
  if(!series.length)return `<div class="empty-pv">Tick at least one series.</div>`;
  const money=fmt&&series.every(s=>fmt[colName(H.indexOf(s))]==="usd");
  const lab=v=>money?(Math.abs(v)>=1000?"$"+fmtNum(+(v/1000).toFixed(1))+"k":usd(v)):fmtNum(v);
  const W=640,Ht=320,col=i=>`var(--s${i+1})`;
  let legend=series.length>1?`<div class="legend2">${series.map((s,i)=>`<span><i style="background:${col(i)}"></i>${esc(s)}</span>`).join("")}</div>`:"";
  if(type==="pie"){
    const v=vals[0],tot=v.reduce((a,b)=>a+b,0);let a0=-Math.PI/2;const cx=W/2,cy=Ht/2,R=120;
    let g="";v.forEach((x,i)=>{const a1=a0+x/tot*2*Math.PI;const big=a1-a0>Math.PI?1:0;
      const p=`M${cx},${cy} L${cx+R*Math.cos(a0)},${cy+R*Math.sin(a0)} A${R},${R} 0 ${big} 1 ${cx+R*Math.cos(a1)},${cy+R*Math.sin(a1)} Z`;
      const am=(a0+a1)/2,lx=cx+(R+14)*Math.cos(am),ly=cy+(R+14)*Math.sin(am);
      g+=`<path d="${p}" fill="${col(i)}" stroke="var(--surface)" stroke-width="2"><title>${esc(cats[i])}: ${lab(x)} (${pctFmt(x/tot)})</title></path>
        <text x="${lx}" y="${ly}" text-anchor="${Math.cos(am)>0.1?"start":Math.cos(am)<-0.1?"end":"middle"}" dominant-baseline="middle" class="cl">${esc(cats[i])} ${pctFmt(x/tot)}</text>`;a0=a1});
    return `<svg viewBox="0 0 ${W} ${Ht}" class="chart" role="img" aria-label="Pie chart of ${esc(series[0])}">${g}</svg>`+(series.length>1?`<p class="meta">A pie can only show one series, so only ${esc(series[0])} is drawn.</p>`:"");
  }
  const all=vals.flat();const max=Math.max(0,...all),min=Math.min(0,...all);
  const step=(()=>{const raw=(max-min)/4;const m=Math.pow(10,Math.floor(Math.log10(raw||1)));return [1,2,2.5,5,10].map(k=>k*m).find(k=>k>=raw)})();
  const top=Math.ceil(max/step)*step,bot=Math.floor(min/step)*step;
  const L=type==="bar"?92:64,Rm=16,T=14,B=type==="bar"?36:40;const pw=W-L-Rm,ph=Ht-T-B;
  let g="";
  /* One series with negative values: draw the negative bars in the error colour so a fall reads as a fall. */
  const fill=(si,v)=>series.length===1&&v<0?"var(--err)":col(si);
  if(type==="bar"){
    const x=v=>L+(v-bot)/(top-bot)*pw;const band=ph/cats.length,bw=Math.min(22,(band-10)/series.length);
    for(let t=bot;t<=top+1e-9;t+=step)g+=`<line x1="${x(t)}" x2="${x(t)}" y1="${T}" y2="${T+ph}" class="gl"/><text x="${x(t)}" y="${Ht-B+18}" text-anchor="middle" class="tl">${lab(t)}</text>`;
    cats.forEach((c,ci)=>{const y0=T+ci*band+(band-bw*series.length-2*(series.length-1))/2;
      g+=`<text x="${L-8}" y="${T+ci*band+band/2}" text-anchor="end" dominant-baseline="middle" class="tl">${esc(c)}</text>`;
      vals.forEach((v,si)=>{const y=y0+si*(bw+2);const neg=v[ci]<0,w=Math.abs(x(v[ci])-x(0)),d=neg?-1:1,r=Math.min(4,w);g+=`<path d="M${x(0)},${y} h${d*(w-r)} q${d*r},0 ${d*r},${r} v${bw-2*r} q0,${r} ${-d*r},${r} h${-d*(w-r)} Z" fill="${fill(si,v[ci])}"><title>${esc(c)} · ${esc(series[si])}: ${lab(v[ci])}</title></path>`})});
  }else{
    const y=v=>T+(top-v)/(top-bot)*ph;const band=pw/cats.length;
    for(let t=bot;t<=top+1e-9;t+=step)g+=`<line x1="${L}" x2="${W-Rm}" y1="${y(t)}" y2="${y(t)}" class="gl"/><text x="${L-8}" y="${y(t)}" text-anchor="end" dominant-baseline="middle" class="tl">${lab(t)}</text>`;
    cats.forEach((c,ci)=>g+=`<text x="${L+band*ci+band/2}" y="${Ht-B+20}" text-anchor="middle" class="tl">${esc(c)}</text>`);
    if(type==="column"){const bw=Math.min(28,(band-14)/series.length);
      cats.forEach((c,ci)=>{const x0=L+ci*band+(band-bw*series.length-2*(series.length-1))/2;
        vals.forEach((v,si)=>{const x=x0+si*(bw+2),neg=v[ci]<0,h=Math.abs(y(0)-y(v[ci])),d=neg?1:-1,r=Math.min(4,h);g+=`<path d="M${x},${y(0)} v${d*(h-r)} q0,${d*r} ${r},${d*r} h${bw-2*r} q${r},0 ${r},${-d*r} v${-d*(h-r)} Z" fill="${fill(si,v[ci])}"><title>${esc(c)} · ${esc(series[si])}: ${lab(v[ci])}</title></path>`})});
    }else{
      vals.forEach((v,si)=>{const pts=v.map((x,ci)=>[L+band*ci+band/2,y(x)]);
        g+=`<polyline points="${pts.map(p=>p.join(",")).join(" ")}" fill="none" stroke="${col(si)}" stroke-width="2" stroke-linejoin="round"/>`;
        pts.forEach((p,ci)=>g+=`<circle cx="${p[0]}" cy="${p[1]}" r="4.5" fill="${col(si)}" stroke="var(--surface)" stroke-width="2"><title>${esc(cats[ci])} · ${esc(series[si])}: ${lab(v[ci])}</title></circle>`);
        const last=pts[pts.length-1];if(series.length<=4)g+=`<text x="${last[0]+8}" y="${last[1]}" dominant-baseline="middle" class="cl" style="display:none">${esc(series[si])}</text>`;});
    }
    g+=`<line x1="${L}" x2="${W-Rm}" y1="${y(0)}" y2="${y(0)}" class="axis"/>`;
  }
  return legend+`<svg viewBox="0 0 ${W} ${Ht}" class="chart" role="img" aria-label="${type} chart of ${esc(series.join(", "))}">${g}</svg>`;
}
function viewChart(l){
  const data=l.data,H=data[0];const numF=H.filter((h,i)=>isNumCol(data,i));
  const st={type:"column",series:[numF[0]]};
  toolShell(l,`<div class="chartwrap">
    <div class="chartctl">
      <div class="seg" role="group" aria-label="Chart type">${["column","bar","line","pie"].map(t=>`<button type="button" class="btn" data-t="${t}">${t[0].toUpperCase()+t.slice(1)}</button>`).join("")}</div>
      <div class="series"><span class="meta">Series:</span>${numF.map(f=>`<label><input type="checkbox" value="${esc(f)}" id="ser-${esc(f)}"> ${esc(f)}</label>`).join("")}</div>
    </div>
    <div class="chartbox" id="chartbox"></div>
    <div class="meta">Hover a bar, point or slice to see its value. Category labels come from column A (${esc(H[0])}).</div>
  </div><div id="sheet" style="margin-top:14px"></div>`);
  const live=()=>{if(!S||!S.sh)return data;return data.map((row,r)=>row.map((v,c)=>{if(r===0)return v;const x=S.sh.value(r,c);if(c===0)return x===null||x===undefined?"":(typeof x==="object"?"?":x);return typeof x==="number"?x:0}))};
  mountSheet($("#sheet"),{cells:lessonCells({data}),rows:data.length+1,cols:H.length+1,fmt:l.fmt,start:"A1",onChange:()=>{if($("#chartbox"))draw()}});
  $(".hintline").outerHTML=`<div class="hintline">This sheet feeds the chart. Change a number and the chart redraws.</div>`;
  function draw(){
    document.querySelectorAll(".seg .btn").forEach(b=>b.setAttribute("aria-pressed",b.dataset.t===st.type));
    numF.forEach(f=>$("#ser-"+CSS.escape(f)).checked=st.series.includes(f));
    $("#chartbox").innerHTML=chartSVG(live(),st.type,st.series,l.fmt);
  }
  $(".seg").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;st.type=b.dataset.t;draw()});
  $(".series").addEventListener("change",e=>{const f=e.target.value;st.series=e.target.checked?numF.filter(x=>x===f||st.series.includes(x)):st.series.filter(x=>x!==f);draw()});
  draw();
  $("#checkBtn").addEventListener("click",()=>{
    const w=l.task.want;const okT=w.types.includes(st.type);const okS=st.series.length===w.series.length&&w.series.every(s=>st.series.includes(s));
    if(!okT)return feedback("bad",`The data is right${okS?"":" to start with"}, but a <b>${st.type}</b> chart isn't the best fit here. Re-read the question the chart has to answer.`);
    if(!okS)return feedback("bad",`Good chart type. Now the series: the task needs <b>${w.series.join(", ")}</b>${w.series.length===1?"":" together"}.`);
    markDone(l.id);feedback("ok","Correct. In Excel: select the range, then Insert > "+({pie:"Pie",line:"Line",column:"Column",bar:"Bar"}[st.type])+". Add a clear title that states the takeaway.");
  });
}

/* ---------- Conditional formatting ---------- */
function rangeCells(rg){const m=/^([A-Z]+\d+)(?::([A-Z]+\d+))?$/.exec((rg||"").toUpperCase().replace(/\$/g,"").trim());if(!m)return null;
  const a=a2rc(m[1]),b=a2rc(m[2]||m[1]);const out=[];for(let r=Math.min(a.r,b.r);r<=Math.max(a.r,b.r);r++)for(let c=Math.min(a.c,b.c);c<=Math.max(a.c,b.c);c++)out.push([r,c]);return out}
function shiftRefs(f,dr,dc){
  return f.replace(/"[^"]*"|(?<![A-Za-z_$])(\$?)([A-Z]{1,3})(\$?)(\d+)(?![\d(A-Za-z_])/g,(m,d1,col,d2,row)=>{
    if(m[0]==='"')return m;let c=0;for(const ch of col)c=c*26+ch.charCodeAt(0)-64;
    return d1+(d1?col:colName(c-1+dc))+d2+(d2?row:(+row+dr))});
}
const CF_TYPES={gt:"Greater than",lt:"Less than",between:"Between",eq:"Equal to",contains:"Text contains",top:"Top N",bottom:"Bottom N",above:"Above average",dup:"Duplicate values",formula:"Formula",bars:"Data bars",scale:"Color scale"};
function evalRules(sh,rules){
  const out={};
  for(const rule of rules){
    const cells=rangeCells(rule.range);if(!cells)continue;
    const vals=cells.map(([r,c])=>sh.value(r,c));const nums=vals.filter(v=>typeof v==="number");
    const v1=rule.v1===""||rule.v1===undefined?NaN:+rule.v1,v2=+rule.v2;
    let hit;
    switch(rule.type){
      case"gt":hit=v=>typeof v==="number"&&v>v1;break;
      case"lt":hit=v=>typeof v==="number"&&v<v1;break;
      case"between":hit=v=>typeof v==="number"&&v>=Math.min(v1,v2)&&v<=Math.max(v1,v2);break;
      case"eq":hit=v=>typeof v==="number"?v===v1:String(v).toLowerCase()===String(rule.v1).toLowerCase();break;
      case"contains":hit=v=>v!==null&&String(v).toLowerCase().includes(String(rule.v1||"").toLowerCase())&&String(rule.v1||"")!=="";break;
      case"top":{const s=[...nums].sort((a,b)=>b-a);const cut=s[Math.max(0,Math.min(s.length,v1||0)-1)];hit=v=>typeof v==="number"&&v1>0&&v>=cut;break}
      case"bottom":{const s=[...nums].sort((a,b)=>a-b);const cut=s[Math.max(0,Math.min(s.length,v1||0)-1)];hit=v=>typeof v==="number"&&v1>0&&v<=cut;break}
      case"above":{const avg=nums.reduce((a,b)=>a+b,0)/(nums.length||1);hit=v=>typeof v==="number"&&v>avg;break}
      case"dup":{const cnt=new Map();vals.forEach(v=>{if(v!==null&&v!=="")cnt.set(String(v).toLowerCase(),(cnt.get(String(v).toLowerCase())||0)+1)});hit=v=>v!==null&&cnt.get(String(v).toLowerCase())>1;break}
      case"formula":{const f=(rule.f||"").trim();if(!f.startsWith("="))continue;const [r0,c0]=cells[0];
        cells.forEach(([r,c])=>{const res=sh.evaluate(shiftRefs(f,r-r0,c-c0));if(res===true||(typeof res==="number"&&res!==0))out[A(r,c)]=Object.assign(out[A(r,c)]||{},{cls:"cf-"+rule.style})});continue}
      case"bars":case"scale":{const mx=Math.max(...nums,0),mn=Math.min(...nums,0);
        cells.forEach(([r,c],i)=>{const v=vals[i];if(typeof v!=="number")return;const t=mx===mn?1:(v-mn)/(mx-mn);const a=A(r,c);out[a]=out[a]||{};
          if(rule.type==="bars")out[a].bg=`linear-gradient(90deg, color-mix(in srgb, var(--s1) 38%, transparent) ${Math.round(t*100)}%, transparent ${Math.round(t*100)}%)`;
          else out[a].bg=`color-mix(in srgb, var(--accent) ${Math.round(8+t*52)}%, var(--surface))`});continue}
    }
    cells.forEach(([r,c],i)=>{if(hit(vals[i])){const a=A(r,c);out[a]=Object.assign(out[a]||{},{cls:"cf-"+rule.style})}});
  }
  return out;
}
function viewCF(l){
  const rules=[];
  toolShell(l,`<div class="cfpanel">
      <div class="cfform">
        <label>Apply to<input id="cf-range" value="${esc(l.range)}" spellcheck="false" autocomplete="off"></label>
        <label>Rule<select id="cf-type">${Object.entries(CF_TYPES).map(([k,v])=>opt(k,v,"gt")).join("")}</select></label>
        <label id="cf-v1w">Value<input id="cf-v1" spellcheck="false" autocomplete="off" placeholder="e.g. 2000"></label>
        <label id="cf-v2w" hidden>and<input id="cf-v2" spellcheck="false" autocomplete="off"></label>
        <label id="cf-fw" hidden class="wide">Formula (for the top-left cell)<input id="cf-f" class="mono" spellcheck="false" autocomplete="off" placeholder='=$C2="North"'></label>
        <label id="cf-sw">Format<select id="cf-style">${opt("red","Light red fill","red")}${opt("green","Green fill","")}${opt("amber","Amber fill","")}${opt("bold","Bold text","")}</select></label>
        <button class="btn primary" id="cf-add" type="button">Add rule</button>
      </div>
      <div id="cf-list" class="cflist"></div>
    </div><div id="sheet" style="margin-top:12px"></div>`);
  const opts={cells:lessonCells({data:l.data}),rows:l.data.length+2,cols:l.data[0].length+1,fmt:l.fmt,start:"A1",cf:sh=>evalRules(sh,rules)};
  mountSheet($("#sheet"),opts);
  const typeSel=$("#cf-type");
  function syncForm(){const t=typeSel.value;
    $("#cf-v1w").hidden=["above","dup","formula","bars","scale"].includes(t);$("#cf-v2w").hidden=t!=="between";
    $("#cf-fw").hidden=t!=="formula";$("#cf-sw").hidden=["bars","scale"].includes(t);
    $("#cf-v1").placeholder=t==="top"||t==="bottom"?"N, e.g. 3":t==="contains"?"text, e.g. Laptop":"e.g. 2000";}
  typeSel.addEventListener("change",syncForm);syncForm();
  function drawList(){
    $("#cf-list").innerHTML=rules.length?rules.map((r,i)=>`<div class="cfrule"><span class="swatch cf-${r.style}${["bars","scale"].includes(r.type)?" "+r.type:""}"></span><span><b>${esc(r.range)}</b> · ${esc(CF_TYPES[r.type])}${r.type==="formula"?` <code>${esc(r.f)}</code>`:r.v1!==""&&!["above","dup","bars","scale"].includes(r.type)?` ${esc(r.v1)}${r.type==="between"?" and "+esc(r.v2):""}`:""}</span><button class="btn ghost" type="button" data-i="${i}">Remove</button></div>`).join(""):`<div class="meta">No rules yet. Rules apply in the order listed.</div>`;
    S.marks={};refresh();
  }
  $("#cf-list").addEventListener("click",e=>{const b=e.target.closest("button[data-i]");if(!b)return;rules.splice(+b.dataset.i,1);drawList()});
  $("#cf-add").addEventListener("click",()=>{
    const r={range:$("#cf-range").value.trim().toUpperCase(),type:typeSel.value,v1:$("#cf-v1").value.trim(),v2:$("#cf-v2").value.trim(),f:$("#cf-f").value.trim().replace(/[“”]/g,"\""),style:$("#cf-style").value};
    if(!rangeCells(r.range))return feedback("bad","Apply to needs a range like F2:F8.");
    if(r.type==="formula"&&!r.f.startsWith("="))return feedback("bad","A formula rule must start with =.");
    if(["gt","lt","between","eq","top","bottom"].includes(r.type)&&r.v1==="")return feedback("bad","Enter a value for the rule.");
    rules.push(r);$("#fb").hidden=true;drawList();
  });
  drawList();
  $("#checkBtn").addEventListener("click",()=>{
    const want=evalRules(S.sh,[Object.assign({style:"red"},l.task.want)]);const got=evalRules(S.sh,rules.filter(r=>!["bars","scale"].includes(r.type)));
    const W=new Set(Object.keys(want).filter(k=>want[k].cls)),G=new Set(Object.keys(got).filter(k=>got[k].cls));
    if(!rules.length)return feedback("bad","Add a rule first, using the form above the sheet.");
    const extra=[...G].filter(k=>!W.has(k)),missing=[...W].filter(k=>!G.has(k));
    S.marks={};extra.forEach(k=>S.marks[k]="wrong");missing.forEach(k=>S.marks[k]="wrong");refresh();
    if(extra.length||missing.length)return feedback("bad",`Not yet. ${missing.length?`${missing.length} cell${missing.length>1?"s":""} that should be highlighted ${missing.length>1?"aren't":"isn't"} (e.g. <b>${missing[0]}</b>). `:""}${extra.length?`${extra.length} cell${extra.length>1?"s are":" is"} highlighted that shouldn't be (e.g. <b>${extra[0]}</b>). `:""}The red outlines show where.`);
    markDone(l.id);feedback("ok","Correct. Those are exactly the cells the task asked for. Try adding a second rule, such as data bars on another column.");
  });
}

export {chartSVG, opt, rangeCells, shiftRefs, toolShell, viewCF, viewChart, viewPivot};
