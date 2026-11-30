/* Links to sister products in the learning universe.
   The Excel hub (Formula Workbench) is optional: FP&A Workbench works on its own.
   Set VITE_EXCEL_HUB_URL to the hub's address to turn refresher names into links. */
import {esc} from "./core.js";

const env=import.meta.env||{};
export const EXCEL_HUB_URL=(env.VITE_EXCEL_HUB_URL||"").replace(/\/$/,"");

/* Excel hub lesson ids -> display names, for lessons' xl:[...] lists. */
const XL_NAMES={"formulas":"Formulas & operators","references":"$ references","sum-avg-count":"SUM, AVERAGE, COUNT","if":"IF","and-or":"AND & OR",
  "xlookup":"XLOOKUP","vlookup":"VLOOKUP","index-match":"INDEX & MATCH","sumifs":"SUMIFS","tables-sumifs":"SUMIFS on Tables","sheets-refs":"Cross-sheet references"};

export function xlRefresh(l){
  const ids=(l.xl||[]).filter(id=>XL_NAMES[id]);if(!ids.length)return "";
  const items=ids.map(id=>EXCEL_HUB_URL?`<a href="${esc(EXCEL_HUB_URL)}/#${esc(id)}" target="_blank" rel="noopener">${esc(XL_NAMES[id])}</a>`:`<b>${esc(XL_NAMES[id])}</b>`).join(" · ");
  return `<div class="tpllink xlref" role="note"><b>Rusty on the Excel side?</b> ${items}${EXCEL_HUB_URL?" in the Formula Workbench Excel hub.":" are covered step by step in Formula Workbench, our Excel hub."}</div>`;
}
