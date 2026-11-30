/* Content check: loads every lesson and case study into the real formula engine,
   enters the model answers, and fails if any cell shows an error value.
   Prints the key results so lesson text can be checked against them.
   Run:  node tests/answers.mjs */
import * as HF from "hyperformula";
import {createEngine} from "../src/engine/hyperformula-adapter.js";
import {LESSONS} from "../src/content/index.js";
import {DAILY} from "../src/content/daily.js";

const E=createEngine(HF.HyperFormula?HF:HF.default,{textFormat:()=>""});
const a2rc=a=>{const m=/^([A-Z]+)(\d+)$/.exec(a);let c=0;for(const ch of m[1])c=c*26+ch.charCodeAt(0)-64;return {r:+m[2]-1,c:c-1}};
const flat=l=>{const out=[];(l.data||[]).forEach((row,r)=>row.forEach((v,c)=>{if(v!==null&&v!==undefined)out.push([r,c,v])}));
  for(const o of [l.put||{},l.ex||{}])for(const k in o){const p=a2rc(k);out.push([p.r,p.c,o[k]])}return out};
const key=(k,names)=>{const i=k.lastIndexOf("!");if(i<0)return {si:0,...a2rc(k)};return {si:names.indexOf(k.slice(0,i)),...a2rc(k.slice(i+1))}};

let bad=0;
const show=v=>typeof v==="number"?+v.toFixed(4):v&&typeof v==="object"?v.error:v;
for(const l of [...LESSONS,...DAILY]){
  if(l.kind==="goalseek"||l.kind==="scenario"||l.kind==="chart"){console.log(`-- ${l.id} (${l.kind}): checked in the browser test`);continue}
  const wb=l.sheets?{sheets:l.sheets.map(s=>({name:s.name,cells:flat(s)})),tables:l.tables||[]}:flat(l);
  const sh=E.create(wb,l.names||{});const names=sh.sheetNames();
  const tasks=l.steps?l.steps.map(s=>s.ans):[l.task.ans];
  const out=[];
  for(const ans of tasks)for(const k in ans){const p=key(k,names);sh.setIn(p.si,p.r,p.c,ans[k])}
  for(const ans of tasks)for(const k in ans){const p=key(k,names);const v=sh.valueIn(p.si,p.r,p.c);
    if(v&&typeof v==="object"&&v.error){bad++;out.push(`${k}=${v.error} (${ans[k]})`)}else out.push(`${k}=${show(v)}`)}
  console.log(`${l.id}: ${out.join("  ")}`);
  sh.destroy();
}
console.log(bad?`\n${bad} answer cell(s) show an error`:"\nAll answers calculate without errors");
process.exit(bad?1:0);
