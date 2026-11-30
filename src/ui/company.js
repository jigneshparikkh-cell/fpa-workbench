/* "Meet Cloudberry": the fictional company used in every lesson. */
import {COMPANY, LESSONS} from "../content/index.js";
import {$, esc, lessonCells, mountSheet} from "./core.js";

function viewCompany(){
  const c=COMPANY;const first=LESSONS[0];
  $("#main").innerHTML=`<div class="page narrow" style="max-width:900px">
    <div class="eyebrow">The company you work for</div><h1 style="margin-top:6px">Meet ${esc(c.name)}</h1>
    <p class="lede">${esc(c.pitch)} Every lesson, quiz and case study uses the same company, so the numbers connect as you learn.</p>
    <section><h2>Company facts</h2><div class="tblwrap"><table class="argtable"><tbody>${c.facts.map(f=>`<tr><td>${esc(f[0])}</td><td>${esc(f[1])}</td></tr>`).join("")}</tbody></table></div></section>
    <section><h2>FY2025 P&amp;L</h2><p class="meta" style="margin:-6px 0 10px">The starting point for FY2026. Click a total to see its formula.</p><div id="sheet"></div></section>
    <div class="cta" style="margin-top:22px"><a class="btn primary" href="#${first.id}">Start your first day: ${esc(first.name)}</a></div>
  </div>`;
  const data=[["Cloudberry P&L","FY2025"],...c.pnl2025.map(r=>[r[0],/^(Total revenue|Gross profit|Operating income)$/.test(r[0])?null:r[1]])];
  mountSheet($("#sheet"),{cells:lessonCells({data,ex:{B4:"=B2+B3",B6:"=B4-B5",B10:"=B6-SUM(B7:B9)"}}),rows:11,cols:3,exCells:["B4","B6","B10"],start:"B4",fmt:{B:"usd"},readOnly:true});
}
export {viewCompany};
