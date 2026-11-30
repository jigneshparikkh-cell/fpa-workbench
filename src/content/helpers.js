/* Small helpers for writing lessons. */

/* fill("C2","=B{r}*2",2,7) -> {C2:"=B2*2", ..., C7:"=B7*2"}. {p} is the row above. */
export const fill=(cell,f,from,to)=>{const m=/^((?:.+!)?[A-Z]+)(\d+)$/.exec(cell);const o={};for(let r=from;r<=to;r++)o[m[1]+r]=f.replace(/\{r\}/g,r).replace(/\{p\}/g,r-1);return o};

/* fillRight("C2","={c}6",["C","D","E"]) -> {C2:"=C6",...}. {c} is this column, {b} the column before. */
export const fillRight=(row,f,cols,prefix="")=>{const o={};cols.forEach(c=>{const b=String.fromCharCode(c.charCodeAt(0)-1);o[prefix+c+row]=f.replace(/\{c\}/g,c).replace(/\{b\}/g,b)});return o};

/* fmtRange("B2:E3","usd") -> {B2:"usd",...,E3:"usd"}, for one sheet (or prefix "Plan!"). */
export function fmtRange(ref,kind,prefix=""){
  const m=/^([A-Z])(\d+):([A-Z])(\d+)$/.exec(ref);const o={};
  for(let c=m[1].charCodeAt(0);c<=m[3].charCodeAt(0);c++)for(let r=+m[2];r<=+m[4];r++)o[prefix+String.fromCharCode(c)+r]=kind;
  return o;
}
