import {TEMPLATES, XC, tplDate, tplNum, tplRows} from "./templates.js";
import {buildXlsx, xlRange, xlsxLibs} from "./xlsx-export.js";
import {isPro, requirePro} from "../pro/pro-gate.js";
import {$, S, a2rc, byId, esc, makeSheet, mountSheet} from "../ui/core.js";
import {chartSVG} from "../ui/tools-pivot-chart-cf.js";
import {lsDel, lsGet, lsSet} from "../ui/tools-practice.js";

const BKEY="fp.build.v1.";
const tplById=id=>TEMPLATES.find(t=>t.id===id);
function tplDefaults(t){const d={};for(const st of t.steps){for(const f of st.fields||[])d[f.k]=f.def;if(st.rows)d[st.rows.k]=JSON.parse(JSON.stringify(st.rows.def))}return d}
function tplState(t){const s=lsGet(BKEY+t.id,null);const d=tplDefaults(t);if(s&&typeof s==="object")for(const k in d)if(s[k]!==undefined)d[k]=s[k];return d}
function tplFns(t){const m=t.build(tplDefaults(t));const s=new Set();m.sheets.forEach(sh=>sh.cells.forEach(([,,v])=>{if(typeof v==="string"&&v[0]==="=")(v.match(/[A-Z][A-Z.]+(?=\()/g)||[]).forEach(f=>s.add(f))}));return [...s]}
function tplCard(t){
  const has=lsGet(BKEY+t.id,null);
  return `<a class="cat tplcard" href="#build-${t.id}"><div class="lbl">${esc(t.who)}</div><h3>${esc(t.name)}</h3><p>${esc(t.blurb)}</p><div class="chips">${tplFns(t).slice(0,6).map(f=>`<span class="chip">${f}</span>`).join("")}</div><div class="meta">${has?"Continue building →":"Start building →"}</div></a>`;
}
function tplSection(){return `<section><h2>Build your own workbook</h2><p class="meta" style="margin:-6px 0 12px">Put your skills to work: pick a template, add your own data step by step, and see it built live.</p><div class="cats">${TEMPLATES.map(tplCard).join("")}</div></section>`}
function tplLinks(l){const ts=TEMPLATES.filter(t=>t.lessons.includes(l.id));if(!ts.length)return "";
  return `<div class="tpllink" role="note"><b>Use it for real.</b> ${ts.map(t=>`<a href="#build-${t.id}">Build a ${esc(t.name.toLowerCase())}</a>`).join(" · ")} with your own data.</div>`}
function viewBuildHome(){
  $("#main").innerHTML=`<div class="page">
    <div class="eyebrow">Template builder</div><h1 style="margin-top:6px">Build your own workbook</h1>
    <p class="lede">Choose a template, enter your own numbers step by step, and watch the workbook build itself with the formulas you've learned. Building and previewing are free. Downloading the Excel file is a Pro feature.</p>
    <section><h2 class="sr-only">Templates</h2><div class="cats">${TEMPLATES.map(tplCard).join("")}</div></section>
    <section class="why"><h2>How it works</h2><div class="steps"><div><h3>Pick a template</h3><p>A month-end budget vs actual pack, or a 12-month SaaS ARR plan.</p></div><div><h3>Add your data</h3><p>Type it in or paste rows from Excel. Sample data shows you the shape.</p></div><div><h3>Preview and download</h3><p>Click any cell in the preview to see its formula, with links to the lesson that teaches it.</p></div></div></section></div>`;
}
function previewFmt(model){
  const multi=model.sheets.length>1;const out={};const map={usd:"usd",usd0:"usd",pct:"pct",num:"num"};
  model.sheets.forEach(sh=>{for(const k in sh.fmt){const v=map[sh.fmt[k]];if(v)out[(multi?sh.name+"!":"")+k]=v}});return out;
}
function viewBuilder(t){
  const d=tplState(t);const N=t.steps.length;let cur=0;let timer=null;
  const save=()=>lsSet(BKEY+t.id,d);
  $("#main").innerHTML=`<article class="page">
    <div class="headrow"><a class="eyebrow" href="#build">Template builder</a><span class="ver">${esc(t.who)}</span></div>
    <h1 style="margin-top:6px">${esc(t.name)}</h1><p class="lede">${esc(t.blurb)}</p>
    <ol class="csteps" id="bsteps" aria-label="Steps" style="margin-top:20px"></ol>
    <div class="bcard" id="bcard"></div>
    <section><h2 id="practice" tabindex="-1">Live preview</h2><p class="meta" style="margin:-6px 0 10px">Click a cell to see its formula. To change the data, use the steps above.</p>
      <div id="sheet"></div><div class="bcharts" id="bcharts"></div></section>
    <section class="why"><h2>How it works</h2><div class="tblwrap"><table class="argtable"><tbody>${t.explain.map(x=>`<tr><td>${esc(x[0])}</td><td>${esc(x[1])}${byId[x[2]]?` <a href="#${x[2]}">Lesson: ${esc(byId[x[2]].name)}</a>`:""}</td></tr>`).join("")}</tbody></table></div></section>
  </article>`;
  function preview(){
    const model=t.build(d);const prevName=S&&S.names?S.names[S.si]:null;
    const names=model.sheets.map(s=>s.name);const startSheet=prevName&&names.includes(prevName)?prevName:names[0];
    mountSheet($("#sheet"),{cells:{sheets:model.sheets.map(s=>({name:s.name,cells:s.cells}))},rows:8,cols:Math.max(...model.sheets.map(s=>(s.widths||[]).length))+1,
      fmt:previewFmt(model),readOnly:true,start:(names.length>1?startSheet+"!":"")+"A1",
      cellClass:(r,c)=>{const sh=model.sheets[S.si];const a=XC(c)+(r+1);const cl=[];if((sh.headers||[]).includes(r)&&c<(sh.headerCols||99)&&S.sh.raw(r,c)!=="")cl.push("tbh");const st=(sh.styles||{})[a];if(st&&st.bold)cl.push("bld");if(st&&st.input)cl.push("inp");if(st&&st.size>=16)cl.push("ttl");return cl.join(" ")},
      cf:sh2=>{const sh=model.sheets[S.si];const out={};for(const rule of sh.cf||[]){for(const [r,c] of xlRange(rule.range)){const v=sh2.value(r,c);let hit=false;if(rule.op==="lt")hit=typeof v==="number"&&v<rule.value;else if(rule.op==="gt")hit=typeof v==="number"&&v>rule.value;else if(rule.op==="eq")hit=String(v)===String(rule.value);if(hit)out[XC(c)+(r+1)]={cls:"cf-red"}}}return out},
      onChange:()=>drawCharts(model)});
    S.model=model;drawCharts(model);
  }
  function drawCharts(model){
    const box=$("#bcharts");if(!box||!S||!S.sh)return;const MON=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
    box.innerHTML=model.sheets.flatMap((sh,si)=>(sh.charts||[]).map(ch=>{
      const src=ch.src!==undefined?ch.src:si;const ssh=model.sheets[src];const cats=xlRange(ch.cats);
      const lab=([r,c])=>{let v=S.sh.valueIn(src,r,c);const f=(ssh.fmt||{})[XC(c)+(r+1)];if(typeof v==="number"&&(f==="month"||f==="date")){const dt=new Date(Date.UTC(1899,11,30)+v*864e5);v=MON[dt.getUTCMonth()]+" "+dt.getUTCFullYear()}return v===null?"":String(v)};
      const names=ch.series.map(s=>s.nameRef?String(S.sh.valueIn(src,...Object.values(a2rc(s.nameRef)))||s.name||"Series"):s.name);
      const vals=ch.series.map(s=>xlRange(s.ref).map(([r,c])=>{const v=S.sh.valueIn(src,r,c);return typeof v==="number"?v:0}));
      let rows=cats.map((p,k)=>[lab(p),...vals.map(v=>v[k])]);
      if(ch.every)rows=rows.filter((_,k)=>(k+1)%ch.every===0).map(r=>["Year "+Math.round(+r[0]/12),...r.slice(1)]);
      const data=[["Label",...names],...rows];const fmt={};if(ch.money)names.forEach((_,k)=>fmt[XC(k+1)]="usd");
      const type={col:"column",bar:"bar",line:"line",pie:"pie"}[ch.type];
      return `<figure class="bchart"><figcaption>${esc(ch.title)}</figcaption>${rows.length?chartSVG(data,type,names,fmt):`<div class="empty-pv">No data yet.</div>`}</figure>`})).join("");
  }
  const schedule=()=>{clearTimeout(timer);timer=setTimeout(preview,300)};
  function rowsOf(k){return d[k]=Array.isArray(d[k])?d[k]:[]}
  function optionsFor(col){if(col.options)return col.options;const src=rowsOf(col.from);return src.map(x=>String(x.name||"").trim()).filter(Boolean)}
  function inputHTML(col,val,attrs){
    const v=val===undefined||val===null?"":val;
    if(col.type==="select"){const opts=optionsFor(col);const all=opts.includes(v)||v===""?opts:[v,...opts];return `<select ${attrs}><option value=""></option>${all.map(o=>`<option${o===v?" selected":""}>${esc(o)}</option>`).join("")}</select>`}
    if(col.type==="date")return `<input type="date" value="${esc(tplDate(v)||"")}" ${attrs}>`;
    const num=["money","num","int","pct"].includes(col.type);
    return `<input type="text" ${num?'inputmode="decimal" class="numin"':""} value="${esc(v)}" ${attrs} autocomplete="off">`;
  }
  function problems(){const out=[];for(const st of t.steps){if(st.rows){const rows=tplRows(d[st.rows.k]);
      st.rows.cols.forEach(col=>{if(["money","num","int"].includes(col.type)){const bad=rows.filter(r=>String(r[col.k]??"").trim()!==""&&tplNum(r[col.k])===null).length;if(bad)out.push(`${bad} row${bad>1?"s have":" has"} a ${col.label.toLowerCase()} that isn't a number.`)}
        if(col.type==="date"){const bad=rows.filter(r=>String(r[col.k]??"").trim()!==""&&!tplDate(r[col.k])).length;if(bad)out.push(`${bad} row${bad>1?"s have":" has"} a date Excel won't read. Use YYYY-MM-DD or MM/DD/YYYY.`)}
        if(col.type==="select"&&col.from){const ok=optionsFor(col);const bad=rows.filter(r=>r[col.k]&&!ok.includes(r[col.k])).length;if(bad)out.push(`${bad} row${bad>1?"s use":" uses"} a ${col.label.toLowerCase()} that isn't in your list.`)}});
      if(!rows.length)out.push(`Add at least one row in ${st.title}.`)}
      for(const f of st.fields||[]){if(["money","int","pct"].includes(f.type)&&tplNum(d[f.k])===null)out.push(`${f.label} needs a number.`)}}
    return out}
  function renderSteps(){$("#bsteps").innerHTML=[...t.steps.map(s=>s.title),"Download"].map((s,k)=>`<li class="${k<cur?"done":""}${k===cur?" on":""}"><button type="button" data-k="${k}" aria-current="${k===cur?"step":"false"}"><span class="n">${k+1}</span>${esc(s)}</button></li>`).join("")}
  function renderCard(){
    renderSteps();const card=$("#bcard");
    if(cur===N){const pr=problems();
      card.innerHTML=`<div class="lbl">Step ${N+1} of ${N+1} · Download</div><h3>Your ${esc(t.name.toLowerCase())} is ready</h3>
        <p>The preview below is your workbook. The download is a real Excel file: ${t.build(d).sheets.length>1?"its sheets,":"the sheet,"} working formulas, formatting${t.id!=="invoice"?", dropdowns and charts":""}. Open it in Excel, Google Sheets or Numbers.</p>
        ${pr.length?`<div class="fb bad"><b>Check these first:</b><ul>${pr.map(x=>`<li>${esc(x)}</li>`).join("")}</ul></div>`:""}
        <div class="actions" style="margin-top:12px"><button class="btn primary" type="button" id="dlBtn">Download .xlsx${isPro()?"":` <span class="pro">Pro</span>`}</button><button class="btn" type="button" id="bBack">Back</button><button class="btn ghost" type="button" id="bReset">Start over with sample data</button></div>
        <div id="dlmsg" class="meta" role="status" style="margin-top:8px"></div>`;
      $("#dlBtn").addEventListener("click",()=>requirePro(download));
    }else{
      const st=t.steps[cur];
      let body=`<div class="lbl">Step ${cur+1} of ${N+1} · ${esc(st.title)}</div>${st.note?`<p>${esc(st.note)}</p>`:""}`;
      if(st.fields)body+=`<div class="bform">${st.fields.map(f=>`<label><span>${esc(f.label)}</span>${inputHTML(f,d[f.k],`data-f="${f.k}"`)}</label>`).join("")}</div>`;
      if(st.rows){const R=st.rows;const rows=rowsOf(R.k);
        body+=`<div class="tblwrap"><table class="rowed"><thead><tr>${R.cols.map(c=>`<th scope="col">${esc(c.label)}</th>`).join("")}<th><span class="sr-only">Remove</span></th></tr></thead><tbody>${rows.map((row,i)=>`<tr>${R.cols.map(c=>`<td>${inputHTML(c,row[c.k],`data-r="${i}" data-c="${c.k}" aria-label="${esc(c.label)}, row ${i+1}"`)}</td>`).join("")}<td><button class="btn ghost" type="button" data-del="${i}" aria-label="Remove row ${i+1}">×</button></td></tr>`).join("")}</tbody></table></div>
          <div class="actions" style="margin-top:8px"><button class="btn" type="button" id="addRow">Add row</button>${rows.length?`<button class="btn ghost" type="button" id="clearRows">Clear all rows</button>`:""}<span class="meta" style="align-self:center">${tplRows(rows).length} row${tplRows(rows).length===1?"":"s"}${R.max?` · up to ${R.max}`:""}</span></div>
          ${R.paste?`<details class="paste"><summary>Paste rows from Excel or CSV</summary><p class="meta">Columns in this order: ${R.cols.map(c=>c.label).join(", ")}. A header row is skipped.</p><textarea id="pasteBox" rows="5" spellcheck="false" aria-label="Rows to paste"></textarea><div class="actions"><button class="btn" type="button" id="pasteAdd">Add these rows</button><button class="btn ghost" type="button" id="pasteReplace">Replace all rows</button></div><div id="pasteMsg" class="meta"></div></details>`:""}`}
      const pr=problems();
      body+=`${pr.length?`<div class="fb info" style="margin-top:10px">${pr.map(esc).join("<br>")}</div>`:""}<div class="actions" style="margin-top:14px">${cur>0?`<button class="btn" type="button" id="bBack">Back</button>`:""}<button class="btn task" type="button" id="bNext">Next: ${esc(cur+1<N?t.steps[cur+1].title:"Download")}</button><button class="btn ghost" type="button" id="bReset">Start over with sample data</button></div>`;
      card.innerHTML=body;
      card.querySelectorAll("[data-f]").forEach(el=>el.addEventListener("input",()=>{d[el.dataset.f]=el.value;save();schedule()}));
      card.querySelectorAll("[data-r]").forEach(el=>el.addEventListener(el.tagName==="SELECT"?"change":"input",()=>{const R=st.rows;rowsOf(R.k)[+el.dataset.r][el.dataset.c]=el.value;save();schedule()}));
      card.querySelectorAll("[data-del]").forEach(b=>b.addEventListener("click",()=>{rowsOf(st.rows.k).splice(+b.dataset.del,1);save();renderCard();schedule()}));
      const add=$("#addRow");if(add)add.addEventListener("click",()=>{const R=st.rows;const rows=rowsOf(R.k);if(R.max&&rows.length>=R.max)return;rows.push({});save();renderCard();const last=card.querySelector(`[data-r="${rows.length-1}"]`);last&&last.focus()});
      const clr=$("#clearRows");if(clr)clr.addEventListener("click",()=>{d[st.rows.k]=[{}];save();renderCard();schedule()});
      const pa=$("#pasteAdd"),pr2=$("#pasteReplace");
      const doPaste=replace=>{const R=st.rows;const got=parsePaste($("#pasteBox").value,R.cols);if(!got.length){$("#pasteMsg").textContent="Nothing to add. Paste rows with the columns in the order shown.";return}
        let rows=replace?[]:tplRows(rowsOf(R.k));rows=rows.concat(got);if(R.max)rows=rows.slice(0,R.max);d[R.k]=rows;save();renderCard();schedule();const m=$("#pasteMsg");if(m)m.textContent=`Added ${got.length} row${got.length===1?"":"s"}.`};
      if(pa)pa.addEventListener("click",()=>doPaste(false));if(pr2)pr2.addEventListener("click",()=>doPaste(true));
      $("#bNext").addEventListener("click",()=>{cur++;renderCard();$("#bcard").scrollIntoView({block:"nearest"})});
    }
    const bk=$("#bBack");if(bk)bk.addEventListener("click",()=>{cur--;renderCard()});
    $("#bReset").addEventListener("click",()=>{const def=tplDefaults(t);for(const k in d)delete d[k];Object.assign(d,def);lsDel(BKEY+t.id);renderCard();preview()});
  }
  async function download(){
    const msg=$("#dlmsg");if(msg)msg.textContent="Building your file…";
    try{
      const model=t.build(d);const vs=makeSheet({sheets:model.sheets.map(s=>({name:s.name,cells:s.cells}))},{});
      const libs=await xlsxLibs();const buf=await buildXlsx(model,libs,(si,r,c)=>vs.valueIn(si,r,c));vs.destroy();
      const name=(model.filename||t.name).replace(/[\\/:*?"<>|]+/g,"").replace(/\s+/g," ").trim()+".xlsx";
      const st=await saveFile(new Blob([buf],{type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"}),name);
      if(msg)msg.textContent=st==="declined"?"Download cancelled.":`Saved ${name}.`;
      const b=$("#dlBtn");if(b)b.innerHTML="Download .xlsx";
    }catch(e){if(msg)msg.textContent="The download didn't work: "+e.message}
  }
  $("#bsteps").addEventListener("click",e=>{const b=e.target.closest("button[data-k]");if(!b)return;cur=+b.dataset.k;renderCard()});
  renderCard();preview();
}
async function saveFile(blob,name){
  const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1500);return "saved";
}
function parsePaste(text,cols){
  const lines=String(text||"").split(/\r?\n/).filter(l=>l.trim());if(!lines.length)return [];
  const tab=lines.some(l=>l.includes("\t"));
  const split=l=>{if(tab)return l.split("\t");const out=[];let cur="",q=false;for(let i=0;i<l.length;i++){const ch=l[i];if(ch==='"'){if(q&&l[i+1]==='"'){cur+='"';i++}else q=!q}else if(ch===","&&!q){out.push(cur);cur=""}else cur+=ch}out.push(cur);return out};
  let rows=lines.map(l=>split(l).map(x=>x.trim()));
  const numIdx=cols.findIndex(c=>["money","num","int"].includes(c.type));const dateIdx=cols.findIndex(c=>c.type==="date");
  const looksHeader=r=>(numIdx>=0&&r[numIdx]!==undefined&&r[numIdx]!==""&&tplNum(r[numIdx])===null)||(dateIdx>=0&&r[dateIdx]&&!tplDate(r[dateIdx])&&isNaN(Date.parse(r[dateIdx])));
  if(rows.length&&looksHeader(rows[0]))rows=rows.slice(1);
  return rows.map(r=>{const o={};cols.forEach((c,i)=>{let v=r[i]===undefined?"":r[i];if(c.type==="date")v=tplDate(v)||v;if(["money","num","int"].includes(c.type)){const n=tplNum(v);if(n!==null)v=n}o[c.k]=v});return o}).filter(o=>Object.values(o).some(v=>String(v).trim()!==""));
}

export {tplById, tplLinks, tplSection, viewBuildHome, viewBuilder};
