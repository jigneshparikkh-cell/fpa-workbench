/* ---------- builder templates: form spec + model generator ---------- */
const tplRows=list=>(list||[]).filter(r=>Object.values(r).some(v=>String(v===undefined||v===null?"":v).trim()!==""));
const tplNum=v=>{if(typeof v==="number")return v;const s=String(v===undefined||v===null?"":v).replace(/[$,%\s]/g,"");if(s==="")return null;const n=Number(s);return isNaN(n)?null:n};
const tplDate=v=>{const s=String(v||"").trim();if(/^\d{4}-\d{2}-\d{2}$/.test(s))return s;const m=/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(s);if(m)return `${m[3]}-${m[1].padStart(2,"0")}-${m[2].padStart(2,"0")}`;return null};
const XC=c=>{let s="",x=c+1;while(x>0){const m=(x-1)%26;s=String.fromCharCode(65+m)+s;x=Math.floor((x-1)/26)}return s};
function newSheet(name,o){return Object.assign({name,cells:[],fmt:{},styles:{},cf:[],dv:[],charts:[],headers:[]},o||{})}
function put(sh,r,c,v){if(v===null||v===undefined||v==="")return;sh.cells.push([r,c,v])}

const TEMPLATES=[
{id:"bva-pack",name:"Budget vs actual pack",icon:"📋",who:"Month-end",blurb:"Your P&L lines with budget and actual: favourable variances, variance %, materiality flags, operating income and a chart.",
 lessons:["bva","fav-unfav","materiality","case-month-end"],
 explain:[["Fav / (Unfav)","IF flips the sign for cost lines, so positive always means good news","fav-unfav"],["Variance %","Variance ÷ budget","bva"],["Comment?","AND + ABS flag lines over both thresholds","materiality"],["Operating income","SUMIFS adds revenue lines and subtracts cost lines","case-month-end"],["Red highlights","Conditional formatting colours unfavourable variances","fav-unfav"]],
 steps:[
  {title:"Basics",fields:[{k:"title",label:"Company",def:"Cloudberry Software"},{k:"period",label:"Period",def:"November 2026"},{k:"tdol",label:"$ threshold for comments",type:"money",def:10000},{k:"tpct",label:"% threshold for comments",type:"pct",def:5}]},
  {title:"P&L lines",note:"One row per line. Type is Revenue or Cost. You can paste rows from Excel: line, type, budget, actual.",rows:{k:"lines",paste:true,cols:[{k:"line",label:"Line"},{k:"type",label:"Type (Revenue or Cost)"},{k:"bud",label:"Budget",type:"money"},{k:"act",label:"Actual",type:"money"}],
   def:[{line:"Subscription revenue",type:"Revenue",bud:780000,act:820000},{line:"Services revenue",type:"Revenue",bud:70000,act:61000},{line:"Cost of revenue",type:"Cost",bud:215000,act:228000},{line:"Sales & marketing",type:"Cost",bud:330000,act:318000},{line:"Research & development",type:"Cost",bud:225000,act:231000},{line:"General & admin",type:"Cost",bud:110000,act:98000}],max:60}}],
 build(d){
  const lines=tplRows(d.lines).filter(x=>String(x.line||"").trim());const n=Math.max(lines.length,1);const f=5,last=f+n-1,oi=last+2;
  const P=newSheet("Pack",{widths:[28,10,15,15,16,10,11],headers:[3],headerCols:7,freeze:4,fmt:{C:"usd",D:"usd",E:"usd",F:"pct",I1:"usd",I2:"pct"},styles:{A1:{bold:true,size:16},I1:{input:true},I2:{input:true}}});
  put(P,0,0,d.title||"Budget vs actual");put(P,1,0,d.period||"");
  put(P,0,7,"$ threshold");put(P,0,8,tplNum(d.tdol)??10000);put(P,1,7,"% threshold");put(P,1,8,(tplNum(d.tpct)??5)/100);
  ["Line","Type","Budget","Actual","Fav / (Unfav)","Var %","Comment?"].forEach((h,c)=>put(P,3,c,h));
  lines.forEach((x,i)=>{const r=f-1+i,R=r+1;put(P,r,0,String(x.line).trim());put(P,r,1,/^c/i.test(String(x.type||""))?"Cost":"Revenue");put(P,r,2,tplNum(x.bud)||0);put(P,r,3,tplNum(x.act)||0);
   put(P,r,4,`=IF(B${R}="Revenue",D${R}-C${R},C${R}-D${R})`);put(P,r,5,`=IF(C${R}=0,0,E${R}/C${R})`);put(P,r,6,`=IF(AND(ABS(E${R})>=$I$1,ABS(F${R})>=$I$2),"Explain","")`)});
  put(P,oi-1,0,"Operating income");
  ["C","D"].forEach((L,k)=>put(P,oi-1,2+k,`=SUMIFS(${L}${f}:${L}${last},$B$${f}:$B$${last},"Revenue")-SUMIFS(${L}${f}:${L}${last},$B$${f}:$B$${last},"Cost")`));
  put(P,oi-1,4,`=D${oi}-C${oi}`);
  ["A","B","C","D","E","F","G"].forEach(L=>P.styles[L+oi]={bold:true,top:true});
  P.cf.push({range:`E${f}:E${oi}`,op:"lt",value:0},{range:`G${f}:G${last}`,op:"eq",value:"Explain"});
  P.dv.push({range:`B${f}:B${last+20}`,list:'"Revenue,Cost"'});
  P.charts.push({type:"col",title:"Budget vs actual",cats:`A${f}:A${last}`,series:[{nameRef:"C4",ref:`C${f}:C${last}`},{nameRef:"D4",ref:`D${f}:D${last}`}],at:{c:9,r:3,w:8,h:16},money:true});
  return {sheets:[P],filename:(d.title||"BvA")+" BvA "+(d.period||"")};
 }},

{id:"saas-plan",name:"SaaS ARR plan",icon:"📈",who:"Planning",blurb:"A 12-month driver-based plan: ARR bridge, revenue, gross profit, CAC and payback, all from one assumptions sheet.",
 lessons:["arr-bridge","revenue-drivers","cac-payback","churn-nrr","case-saas-plan"],
 explain:[["ARR bridge","Opening + new + expansion − churn, each month opening with last month's closing","arr-bridge"],["New ARR","New customers × average ACV, from the assumptions","revenue-drivers"],["Expansion and churn","Opening ARR × a monthly rate","churn-nrr"],["Revenue","Average of opening and closing ARR ÷ 12","case-saas-plan"],["CAC and payback","S&M ÷ new customers; CAC ÷ monthly gross profit per customer","cac-payback"]],
 steps:[
  {title:"Basics",fields:[{k:"title",label:"Plan name",def:"Cloudberry FY2027 plan"},{k:"start",label:"First month",type:"date",def:"2027-01-01"}]},
  {title:"Drivers",note:"Monthly figures. Percentages are per month, of opening ARR.",fields:[{k:"open",label:"Opening ARR",type:"money",def:12000000},{k:"cust",label:"New customers per month",type:"int",def:25},{k:"acv",label:"Average new ACV",type:"money",def:19000},{k:"exp",label:"Expansion per month (%)",type:"pct",def:0.8},{k:"churn",label:"Churn per month (%)",type:"pct",def:0.7},{k:"gm",label:"Gross margin (%)",type:"pct",def:77},{k:"sm",label:"S&M spend per month",type:"money",def:400000}]}],
 build(d){
  const A=newSheet("Assumptions",{widths:[38,16],headers:[2],headerCols:2,fmt:{B4:"usd",B6:"usd",B7:"pct",B8:"pct",B9:"pct",B10:"usd",B11:"date"},styles:{A1:{bold:true,size:16}}});
  put(A,0,0,d.title||"SaaS ARR plan");put(A,1,0,"Change the yellow inputs and the plan recalculates.");put(A,2,0,"Assumption");put(A,2,1,"Value");
  const rows=[["Opening ARR",tplNum(d.open)??12000000],["New customers per month",tplNum(d.cust)??25],["Average new ACV",tplNum(d.acv)??19000],["Expansion per month (% of opening ARR)",(tplNum(d.exp)??0.8)/100],["Churn per month (% of opening ARR)",(tplNum(d.churn)??0.7)/100],["Gross margin",(tplNum(d.gm)??77)/100],["S&M spend per month",tplNum(d.sm)??400000],["First month",tplDate(d.start)||"2027-01-01"]];
  rows.forEach((x,i)=>{put(A,3+i,0,x[0]);put(A,3+i,1,x[1]);A.styles["B"+(4+i)]={input:true}});
  const P=newSheet("Plan",{widths:[24,...Array(12).fill(13),15],headers:[0],headerCols:14,freeze:1,fmt:{},styles:{}});
  const labels=["Month","Opening ARR","New ARR","Expansion ARR","Churned ARR","Closing ARR","","Revenue","Gross profit","S&M spend","CAC","CAC payback (months)"];
  labels.forEach((t,r)=>put(P,r,0,t));put(P,0,13,"Total");
  for(let m=0;m<12;m++){const c=1+m,L=XC(c),Lp=XC(c-1);
   put(P,0,c,m===0?"=Assumptions!$B$11":`=EDATE(${Lp}1,1)`);P.fmt[L+"1"]="month";
   put(P,1,c,m===0?"=Assumptions!$B$4":`=${Lp}6`);put(P,2,c,"=Assumptions!$B$5*Assumptions!$B$6");put(P,3,c,`=${L}2*Assumptions!$B$7`);put(P,4,c,`=-${L}2*Assumptions!$B$8`);put(P,5,c,`=SUM(${L}2:${L}5)`);
   put(P,7,c,`=(${L}2+${L}6)/2/12`);put(P,8,c,`=${L}8*Assumptions!$B$9`);put(P,9,c,"=Assumptions!$B$10");put(P,10,c,`=IF(Assumptions!$B$5=0,0,${L}10/Assumptions!$B$5)`);put(P,11,c,`=IF(Assumptions!$B$6=0,0,${L}11/(Assumptions!$B$6/12*Assumptions!$B$9))`);
   [2,3,4,5,6,8,9,10,11].forEach(r=>P.fmt[L+r]="usd");P.fmt[L+12]="num"}
  [3,4,5,8,9,10].forEach(r=>{put(P,r-1,13,`=SUM(B${r}:M${r})`);P.fmt["N"+r]="usd"});
  ["A6","A8","A9"].forEach(a=>P.styles[a]={bold:true});
  P.charts.push({type:"line",title:"Closing ARR",cats:"B1:M1",series:[{name:"Closing ARR",ref:"B6:M6"}],at:{c:1,r:13,w:10,h:16},money:true});
  return {sheets:[P,A],filename:d.title||"SaaS ARR plan"};
 }}
];

export {TEMPLATES, XC, tplDate, tplNum, tplRows};
