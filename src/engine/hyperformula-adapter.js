/* ==========================================================================
   ENGINE ADAPTER
   The only code in the hub that talks to the formula library (HyperFormula,
   GPL-3 / commercial). To swap engines, re-implement createEngine() with the
   same Sheet interface below; nothing else in the app needs to change.

   Sheet interface:
     set(r,c,content)      raw(r,c) -> string   value(r,c) -> number|string|boolean|{error,message}|null
     kind(r,c) -> "date"|"datetime"|"time"|"pct"|"money"|"num"|"text"|"bool"|"error"|""
     hasFormula(r,c)       inSpill(r,c)          formula(r,c)
     copyTo(fromR,fromC,[[r,c],...])   undo() redo() canUndo() canRedo()
     values() -> 2D array of value()   cells() -> [[r,c,raw],...] (spill cells excluded)
     evaluate(formulaText) -> value     destroy()
   Engine: create(cells) -> Sheet, functionNames() -> [names]
   ========================================================================== */
function createEngine(HFlib, opts){
  const {HyperFormula,FunctionPlugin,FunctionArgumentType:T,SimpleRangeValue,ArraySize,CellError}=HFlib;
  const EPOCH=Date.UTC(1899,11,30);

  /* ---- criteria matching shared by our *IFS functions (Excel rules) ---- */
  function matcher(crit){
    if(typeof crit==="number"||typeof crit==="boolean")return v=>v===crit;
    const s=String(crit);const m=/^(<=|>=|<>|=|<|>)?(.*)$/.exec(s);const op=m[1]||"=";const rhs=m[2];
    const num=rhs!==""&&!isNaN(+rhs)?+rhs:null;
    const wild=/[*?]/.test(rhs)?new RegExp("^"+rhs.replace(/[.+^${}()|[\]\\]/g,"\\$&").replace(/\*/g,".*").replace(/\?/g,".")+"$","i"):null;
    return v=>{
      if(num!==null&&typeof v==="number"){switch(op){case"=":return v===num;case"<>":return v!==num;case"<":return v<num;case">":return v>num;case"<=":return v<=num;case">=":return v>=num}}
      if(num!==null&&op!=="="&&op!=="<>")return false;
      const sv=v===null||v===undefined?"":String(v);
      const eq=wild?wild.test(sv):sv.toLowerCase()===rhs.toLowerCase();
      return op==="<>"?!eq:op==="="?eq:false;
    };
  }
  const un=v=>v&&typeof v==="object"&&typeof v.val==="number"?v.val:v; // unwrap HF rich numbers (dates, %, $)
  const flat=r=>r&&r.data?r.data.flat().map(un):[un(r)];
  const nums=a=>a.filter(x=>typeof x==="number");
  const lit=ast=>ast&&typeof ast.value==="number"?ast.value:(ast&&ast.type==="MINUS_UNARY_OP"&&ast.value&&typeof ast.value.value==="number"?-ast.value.value:null);

  class Extra extends FunctionPlugin{
    concat(ast,s){return this.runFunction(ast.args,s,this.metadata("CONCAT"),(...a)=>a.map(x=>flat(x).map(v=>v===null||v===undefined?"":typeof v==="boolean"?(v?"TRUE":"FALSE"):v).join("")).join(""))}
    xmatch(ast,s){return this.runFunction(ast.args,s,this.metadata("XMATCH"),(v,rng,mode=0)=>{
      const arr=flat(rng);const eq=x=>typeof x==="string"&&typeof v==="string"?x.toLowerCase()===v.toLowerCase():x===v;
      let i=arr.findIndex(eq);
      if(i<0&&mode!==0&&typeof v==="number"){let best=-1;arr.forEach((x,j)=>{if(typeof x!=="number")return;if(mode===-1&&x<=v&&(best<0||x>arr[best]))best=j;if(mode===1&&x>=v&&(best<0||x<arr[best]))best=j});i=best}
      return i<0?new CellError("NA","Value not found"):i+1})}
    averageifs(ast,s){return this.runFunction(ast.args,s,this.metadata("AVERAGEIFS"),(avg,...pairs)=>{
      const vals=flat(avg);const tests=[];for(let i=0;i<pairs.length;i+=2)tests.push([flat(pairs[i]),matcher(pairs[i+1])]);
      if(tests.some(t=>t[0].length!==vals.length))return new CellError("VALUE","Ranges must be the same size");
      const pick=vals.filter((v,j)=>typeof v==="number"&&tests.every(t=>t[1](t[0][j])));
      return pick.length?pick.reduce((a,b)=>a+b,0)/pick.length:new CellError("DIV_BY_ZERO","No matching values")})}
    rank(ast,s){return this.runFunction(ast.args,s,this.metadata("RANK.EQ"),(n,ref,order=0)=>{
      const a=nums(flat(ref));if(!a.includes(n))return new CellError("NA","Number not in list");
      return 1+a.filter(x=>order?x<n:x>n).length})}
    textbefore(ast,s){return this.runFunction(ast.args,s,this.metadata("TEXTBEFORE"),(t,d,inst=1)=>{
      t=String(t);d=String(d);const parts=t.split(d);if(parts.length<2||Math.abs(inst)>=parts.length)return new CellError("NA","Delimiter not found");
      return inst>0?parts.slice(0,inst).join(d):parts.slice(0,parts.length+inst).join(d)})}
    textafter(ast,s){return this.runFunction(ast.args,s,this.metadata("TEXTAFTER"),(t,d,inst=1)=>{
      t=String(t);d=String(d);const parts=t.split(d);if(parts.length<2||Math.abs(inst)>=parts.length)return new CellError("NA","Delimiter not found");
      return inst>0?parts.slice(inst).join(d):parts.slice(parts.length+inst).join(d)})}
    mode(ast,s){return this.runFunction(ast.args,s,this.metadata("MODE.SNGL"),(...a)=>{
      const v=nums(a.flatMap(flat));const cnt=new Map();let best=null,bc=1;for(const x of v){const c=(cnt.get(x)||0)+1;cnt.set(x,c);if(c>bc){bc=c;best=x}}
      return best===null?new CellError("NA","No repeated value"):best})}
    forecast(ast,s){return this.runFunction(ast.args,s,this.metadata("FORECAST.LINEAR"),(x,ky,kx)=>{
      const fit=lin(flat(ky),flat(kx));return fit.err||fit.a+fit.b*x})}
    intercept(ast,s){return this.runFunction(ast.args,s,this.metadata("INTERCEPT"),(ky,kx)=>{const fit=lin(flat(ky),flat(kx));return fit.err||fit.a})}
    filter(ast,s){return this.runFunction(ast.args,s,this.metadata("FILTER"),(arr,inc,ifEmpty)=>{
      const a=arr.data.map(r=>r.map(un));const f=flat(inc);
      if(f.length!==a.length)return new CellError("VALUE","The include test must have one value per row");
      const rows=a.filter((r,i)=>f[i]===true||(typeof f[i]==="number"&&f[i]!==0));
      if(!rows.length)return ifEmpty===undefined?new CellError("NA","No rows match"):ifEmpty;
      return SimpleRangeValue.onlyValues(rows)})}
    sortby(ast,s){return this.runFunction(ast.args,s,this.metadata("SORTBY"),(arr,by,order=1)=>{
      const a=arr.data;const k=flat(by);if(k.length!==a.length)return new CellError("VALUE","by_array must have one value per row");
      const idx=a.map((r,i)=>i).sort((i,j)=>{const x=k[i],y=k[j];const c=typeof x==="number"&&typeof y==="number"?x-y:String(x).localeCompare(String(y));return order<0?-c:c});
      return SimpleRangeValue.onlyValues(idx.map(i=>a[i]))})}
    take(ast,s){return this.runFunction(ast.args,s,this.metadata("TAKE"),(arr,rows,cols)=>{
      let a=arr.data;a=rows>=0?a.slice(0,rows):a.slice(rows);if(cols!==undefined)a=a.map(r=>cols>=0?r.slice(0,cols):r.slice(cols));
      return a.length&&a[0].length?SimpleRangeValue.onlyValues(a):new CellError("VALUE","Nothing to return")})}
    choosecols(ast,s){return this.runFunction(ast.args,s,this.metadata("CHOOSECOLS"),(arr,...cols)=>{
      const a=arr.data;const w=a[0].length;if(cols.some(c=>!c||Math.abs(c)>w))return new CellError("VALUE","Column number out of range");
      return SimpleRangeValue.onlyValues(a.map(r=>cols.map(c=>r[c>0?c-1:w+c])))})}
    xnpv(ast,s){return this.runFunction(ast.args,s,this.metadata("XNPV"),(rate,vals,dates)=>{
      const v=flat(vals),d=flat(dates);if(v.length!==d.length||!v.length)return new CellError("NUM","values and dates must be the same size");
      if(v.some(x=>typeof x!=="number")||d.some(x=>typeof x!=="number"))return new CellError("VALUE","values and dates must be numbers");
      return v.reduce((a,x,i)=>a+x/Math.pow(1+rate,(d[i]-d[0])/365),0)})}
    fwerror(ast,s){return this.runFunction(ast.args,s,this.metadata("FW.ERROR"),m=>new CellError("VALUE",m))}
    sizeSame(ast,s){if(!ast.args.length)return ArraySize.error();const z=this.arraySizeForAst(ast.args[0],s);return new ArraySize(z.width,z.height)}
    sizeTake(ast,s){if(ast.args.length<2)return ArraySize.error();const z=this.arraySizeForAst(ast.args[0],s);const r=lit(ast.args[1]),c=lit(ast.args[2]);
      return new ArraySize(c===null?z.width:Math.min(Math.abs(c),z.width),r===null?z.height:Math.min(Math.abs(r),z.height))}
    sizeCols(ast,s){if(ast.args.length<2)return ArraySize.error();const z=this.arraySizeForAst(ast.args[0],s);return new ArraySize(ast.args.length-1,z.height)}
  }
  function lin(ys,xs){
    const p=ys.map((y,i)=>[xs[i],y]).filter(([x,y])=>typeof x==="number"&&typeof y==="number");
    if(ys.length!==xs.length||p.length<2)return {err:new CellError("NA","Need matching number ranges")};
    const n=p.length,mx=p.reduce((a,q)=>a+q[0],0)/n,my=p.reduce((a,q)=>a+q[1],0)/n;
    const sxx=p.reduce((a,q)=>a+(q[0]-mx)**2,0);if(!sxx)return {err:new CellError("DIV_BY_ZERO","x values are all equal")};
    const b=p.reduce((a,q)=>a+(q[0]-mx)*(q[1]-my),0)/sxx;return {a:my-b*mx,b};
  }
  const R={argumentType:T.RANGE},N={argumentType:T.NUMBER},S={argumentType:T.STRING},A={argumentType:T.ANY},NE={argumentType:T.NOERROR};
  const opt=x=>Object.assign({},x,{optionalArg:true});
  const arr={vectorizationForbidden:true};
  Extra.implementedFunctions={
    CONCAT:{method:"concat",parameters:[A],repeatLastArgs:1},
    XMATCH:{method:"xmatch",parameters:[NE,R,opt(N)]},
    AVERAGEIFS:{method:"averageifs",parameters:[R,R,A],repeatLastArgs:2},
    "RANK.EQ":{method:"rank",parameters:[N,R,opt(N)]},
    RANK:{method:"rank",parameters:[N,R,opt(N)]},
    TEXTBEFORE:{method:"textbefore",parameters:[S,S,opt(N)]},
    TEXTAFTER:{method:"textafter",parameters:[S,S,opt(N)]},
    "MODE.SNGL":{method:"mode",parameters:[A],repeatLastArgs:1},
    MODE:{method:"mode",parameters:[A],repeatLastArgs:1},
    "FORECAST.LINEAR":{method:"forecast",parameters:[N,R,R]},
    FORECAST:{method:"forecast",parameters:[N,R,R]},
    INTERCEPT:{method:"intercept",parameters:[R,R]},
    XNPV:{method:"xnpv",parameters:[N,R,R]},
    "FW.ERROR":{method:"fwerror",parameters:[S]},
    FILTER:Object.assign({method:"filter",sizeOfResultArrayMethod:"sizeSame",parameters:[R,R,opt(A)]},arr),
    SORTBY:Object.assign({method:"sortby",sizeOfResultArrayMethod:"sizeSame",parameters:[R,R,opt(N)]},arr),
    TAKE:Object.assign({method:"take",sizeOfResultArrayMethod:"sizeTake",parameters:[R,N,opt(N)]},arr),
    CHOOSECOLS:Object.assign({method:"choosecols",sizeOfResultArrayMethod:"sizeCols",parameters:[R,N],repeatLastArgs:1},arr)
  };
  const names=Object.keys(Extra.implementedFunctions);
  for(const n of names){try{HyperFormula.unregisterFunction(n)}catch(e){}}
  HyperFormula.registerFunctionPlugin(Extra,{enGB:Object.fromEntries(names.map(n=>[n,n]))});

  const CFG={licenseKey:(import.meta.env&&import.meta.env.VITE_HF_LICENSE_KEY)||"gpl-v3",dateFormats:["YYYY-MM-DD","MM/DD/YYYY"],currencySymbol:["$"],useArrayArithmetic:true,
    stringifyDateTime:(dt,fmt)=>opts.textFormat((Date.UTC(dt.year,dt.month-1,dt.day)-EPOCH)/864e5+((dt.hours||0)*3600+(dt.minutes||0)*60+(dt.seconds||0))/86400,fmt)};
  const KIND={NUMBER_DATE:"date",NUMBER_DATETIME:"datetime",NUMBER_TIME:"time",NUMBER_PERCENT:"pct",NUMBER_CURRENCY:"money",NUMBER_RAW:"num",STRING:"text",BOOLEAN:"bool",ERROR:"error"};

  /* ---- LET and LAMBDA ------------------------------------------------------
     The engine has no LET/LAMBDA, so formulas that use them are rewritten into
     plain formulas before they reach it: LET names and LAMBDA parameters are
     replaced by their (bracketed) values. The cell keeps showing what the user
     typed. A swapped-in engine with native LET/LAMBDA can drop this layer. */
  function tokenize(f){
    const t=[];let i=0;
    while(i<f.length){const ch=f[i];
      if(ch==='"'){let j=i+1;while(j<f.length){if(f[j]==='"'){if(f[j+1]==='"'){j+=2;continue}break}j++}t.push({k:"s",v:f.slice(i,j+1)});i=j+1;continue}
      if(ch==="{"){const j=f.indexOf("}",i);const e=j<0?f.length:j+1;t.push({k:"s",v:f.slice(i,e)});i=e;continue}
      if(/[A-Za-z_$\\]/.test(ch)){let j=i+1;while(j<f.length&&/[A-Za-z0-9_.$]/.test(f[j]))j++;t.push({k:"id",v:f.slice(i,j)});i=j;continue}
      if(ch==="("||ch===")"||ch===","){t.push({k:"p",v:ch});i++;continue}
      t.push({k:"o",v:ch});i++;
    }
    return t;
  }
  function group(t,open){const args=[[]];let d=0;
    for(let i=open;i<t.length;i++){const v=t[i].k==="p"?t[i].v:null;
      if(v==="("){if(d++>0)args[args.length-1].push(t[i]);continue}
      if(v===")"){if(--d===0)return [args,i];args[args.length-1].push(t[i]);continue}
      if(v===","&&d===1){args.push([]);continue}
      args[args.length-1].push(t[i]);}
    throw new Error("A bracket is missing");}
  const nameOf=toks=>{const v=toks.map(x=>x.v).join("").trim();if(!/^[A-Za-z_][A-Za-z0-9_.]*$/.test(v)||/^[A-Za-z]{1,3}\d+$/.test(v))throw new Error(`"${v}" can't be used as a name. Use letters, like rate or total`);return v.toUpperCase()};
  const usesLambdaLayer=(f,lams)=>/\b(LET|LAMBDA)\s*\(/i.test(f)||Object.keys(lams).some(n=>new RegExp("(^|[^A-Za-z0-9_.])"+n.replace(/\./g,"\\.")+"\\s*\\(","i").test(f));
  function expand(formula,lams){
    const t=tokenize(formula.slice(1));
    function apply(defArgs,callArgs,env,depth,base){
      const params=defArgs.slice(0,-1).map(nameOf);
      if(callArgs.length!==params.length||(params.length===0&&callArgs.length===1&&!callArgs[0].length))
        if(!(params.length===0&&callArgs.length===1&&!callArgs[0].length))throw new Error(`This function needs ${params.length} argument${params.length===1?"":"s"}, but got ${callArgs.length}`);
      const e2=Object.assign({},base);params.forEach((p,i)=>e2[p]="("+exp(callArgs[i],env,depth+1)+")");
      return "("+exp(defArgs[defArgs.length-1],e2,depth+1)+")";
    }
    function exp(toks,env,depth){
      if(depth>40)throw new Error("Too many nested LET/LAMBDA calls (is a function calling itself?)");
      let out="";
      for(let i=0;i<toks.length;i++){const tk=toks[i];
        if(tk.k!=="id"){out+=tk.v;continue}
        const up=tk.v.toUpperCase();let j=i+1;while(toks[j]&&toks[j].k==="o"&&toks[j].v===" ")j++;
        if(toks[j]&&toks[j].v==="("){
          const [args,end]=group(toks,j);
          if(up==="LET"){
            if(args.length<3||args.length%2===0)throw new Error("LET needs name, value pairs and then a final calculation");
            const e2=Object.assign({},env);for(let a=0;a<args.length-1;a+=2){const n=nameOf(args[a]);e2[n]="("+exp(args[a+1],e2,depth+1)+")"}
            out+="("+exp(args[args.length-1],e2,depth+1)+")";i=end;continue;
          }
          if(up==="LAMBDA"){
            let k=end+1;while(toks[k]&&toks[k].k==="o"&&toks[k].v===" ")k++;
            if(toks[k]&&toks[k].v==="("){const [cargs,end2]=group(toks,k);out+=apply(args,cargs,env,depth,env);i=end2;continue}
            throw new Error("A LAMBDA has to be called, e.g. =LAMBDA(x, x*2)(A2), or saved in the Name Manager");
          }
          if(lams[up]){out+=apply(lams[up],args,env,depth,{});i=end;continue}
          out+=tk.v+"("+args.map(a=>exp(a,env,depth+1)).join(",")+")";i=end;continue;
        }
        out+=env[up]!==undefined?env[up]:tk.v;
      }
      return out;
    }
    return "="+exp(t,{},0);
  }
  function parseLambda(text){
    const t=tokenize(String(text).replace(/^\s*=\s*/,""));const k=t.findIndex(x=>x.k!=="o");
    if(k<0||t[k].k!=="id"||t[k].v.toUpperCase()!=="LAMBDA"||!t[k+1]||t[k+1].v!=="(")throw new Error("A name's formula must start with =LAMBDA(");
    const [args,end]=group(t,k+1);if(t.slice(end+1).some(x=>x.v.trim()))throw new Error("Nothing can follow the LAMBDA's closing bracket");
    if(args.length<1||!args[args.length-1].length)throw new Error("The LAMBDA needs a calculation as its last argument");
    args.slice(0,-1).forEach(nameOf);return args;
  }
  function shift(f,dr,dc){
    return f.replace(/"(?:[^"]|"")*"|'(?:[^']|'')*'|\[(?:[^\[\]]|\[[^\]]*\])*\]|(?<![A-Za-z0-9_$.])(\$?)([A-Za-z]{1,3})(\$?)(\d+)(?![\d(A-Za-z_.\[])/g,(m,d1,col,d2,row)=>{
      if(m[0]==='"'||m[0]==="'"||m[0]==="[")return m;let c=0;for(const ch of col.toUpperCase())c=c*26+ch.charCodeAt(0)-64;
      const nc=d1?c:c+dc,nr=d2?+row:+row+dr;if(nc<1||nr<1)return "#REF!";
      let s="",x=nc;while(x>0){const m2=(x-1)%26;s=String.fromCharCode(65+m2)+s;x=Math.floor((x-1)/26)}
      return d1+(d1?col.toUpperCase():s)+d2+nr});
  }
  const colL=c=>{let s="",x=c+1;while(x>0){const m=(x-1)%26;s=String.fromCharCode(65+m)+s;x=Math.floor((x-1)/26)}return s};
  const a2=a=>{const m=/^\$?([A-Za-z]{1,3})\$?(\d+)$/.exec(a.trim());if(!m)return null;let c=0;for(const ch of m[1].toUpperCase())c=c*26+ch.charCodeAt(0)-64;return {r:+m[2]-1,c:c-1}};
  const qs=n=>/^[A-Za-z_][A-Za-z0-9_.]*$/.test(n)&&!/^[A-Za-z]{1,3}\d+$/.test(n)?n:"'"+n.replace(/'/g,"''")+"'";

  function create(cells,names,o){
    o=o||{};
    const book=Array.isArray(cells)?{sheets:[{name:"Sheet1",cells}],tables:o.tables||[]}:{sheets:cells.sheets,tables:cells.tables||o.tables||[]};
    const hf=HyperFormula.buildEmpty(CFG);
    const SN=book.sheets.map(s=>s.name);SN.forEach(n=>hf.addSheet(n));
    hf.addNamedExpression("TRUE","=TRUE()");hf.addNamedExpression("FALSE","=FALSE()");
    let act=0;
    const sIdx=n=>{if(n===undefined||n===null)return 0;if(typeof n==="number")return n;const i=SN.findIndex(x=>x.toLowerCase()===String(n).toLowerCase());return i<0?0:i};
    const at=(r,c,s)=>({sheet:s===undefined?act:s,row:r,col:c});
    const conv=v=>v&&typeof v==="object"&&"value" in v?{error:v.value,message:v.message||""}:(v===undefined?null:v);
    const lams={},lamText={},orig=new Map();
    const key=(s,r,c)=>s+","+r+","+c;
    const TB=book.tables.map(t=>{const [p,q]=t.ref.split(":");const A=a2(p),B=a2(q);return {name:t.name,s:sIdx(t.sheet),r0:A.r,c0:A.c,r1:B.r,c1:B.c,calc:Object.assign({},t.calc||{})}});
    const tbl=n=>TB.find(t=>t.name.toLowerCase()===String(n).toLowerCase());
    const cellText=(s,r,c)=>{const v=hf.getCellSerialized(at(r,c,s));return v===null||v===undefined?"":String(v)};
    const hdrsLive=t=>{const h=[];for(let c=t.c0;c<=t.c1;c++)h.push(cellText(t.s,t.r0,c).trim());return h};
    const refreshHeaders=()=>{for(const t of TB)t.h=hdrsLive(t)};
    const hdrs=t=>t.h||[];
    /* structured references, 3D references -> plain A1 references */
    function structured(text,s,r,c){
      const f=text;let out="",i=0;const n=f.length;
      const colOf=(t,name)=>{const nm=name.replace(/'(.)/g,"$1").trim().toLowerCase();const i2=hdrs(t).findIndex(h=>h.toLowerCase()===nm);if(i2<0)throw new Error(`Table ${t.name} has no column called "${name.trim()}"`);return t.c0+i2};
      const rng=(t,cA,cB,rA,rB)=>{const p=t.s!==s?qs(SN[t.s])+"!":"";const a="$"+colL(cA)+"$"+(rA+1);return p+a+(cA===cB&&rA===rB?"":":$"+colL(cB)+"$"+(rB+1))};
      function bracket(j){let d=0;for(let k=j;k<n;k++){if(f[k]==="[")d++;else if(f[k]==="]"){d--;if(!d)return k}}throw new Error("A [ bracket is missing its ]")}
      function resolve(t,spec){
        let rows="data",cA=t.c0,cB=t.c1;
        const special=x=>{const v=x.trim().toLowerCase();if(v==="#all")rows="all";else if(v==="#headers")rows="headers";else if(v==="#data")rows="data";else if(v==="#this row")rows="this";else if(v==="#totals")throw new Error("This practice sheet has no totals row");else return false;return true};
        const strip=x=>{x=x.trim();return x[0]==="["?x.slice(1,-1):x};
        spec=spec.trim();
        if(spec==="")return rng(t,cA,cB,t.r0+1,t.r1);
        if(spec[0]==="@"){rows="this";spec=spec.slice(1).trim();if(spec){const cc=colOf(t,strip(spec));cA=cB=cc}}
        else if(spec[0]==="["){
          const items=[];let d=0,st=0;for(let k=0;k<spec.length;k++){if(spec[k]==="[")d++;else if(spec[k]==="]")d--;else if(spec[k]===","&&!d){items.push(spec.slice(st,k));st=k+1}}items.push(spec.slice(st));
          for(const it of items){const parts=it.split("]:[");if(parts.length===2){cA=colOf(t,parts[0].replace(/^\s*\[/,""));cB=colOf(t,parts[1].replace(/\]\s*$/,""))}else{const x=strip(it);if(!special(x)){cA=cB=colOf(t,x)}}}
        }
        else if(!special(spec)){cA=cB=colOf(t,spec)}
        if(rows==="this"){if(s!==t.s||r<=t.r0||r>t.r1)throw new Error(`@ means "this row", so it only works in a row of table ${t.name}`);return rng(t,cA,cB,r,r)}
        if(rows==="headers")return rng(t,cA,cB,t.r0,t.r0);
        if(rows==="all")return rng(t,cA,cB,t.r0,t.r1);
        return rng(t,cA,cB,t.r0+1,t.r1);
      }
      while(i<n){const ch=f[i];
        if(ch==='"'){let j=i+1;while(j<n){if(f[j]==='"'){if(f[j+1]==='"'){j+=2;continue}break}j++}out+=f.slice(i,j+1);i=j+1;continue}
        if(ch==="'"){let j=i+1;while(j<n){if(f[j]==="'"){if(f[j+1]==="'"){j+=2;continue}break}j++}out+=f.slice(i,j+1);i=j+1;continue}
        if(/[A-Za-z_\\]/.test(ch)&&!/[A-Za-z0-9_.$]/.test(f[i-1]||"")){
          let j=i+1;while(j<n&&/[A-Za-z0-9_.]/.test(f[j]))j++;const id=f.slice(i,j);
          if(f[j]==="["){const t=tbl(id);if(!t)throw new Error(`There's no table called ${id}`);const e=bracket(j);out+=resolve(t,f.slice(j+1,e));i=e+1;continue}
          if(f[j]===":"){const m=/^:([A-Za-z_][A-Za-z0-9_.]*)!(\$?[A-Za-z]{1,3}\$?\d+(?::\$?[A-Za-z]{1,3}\$?\d+)?)/.exec(f.slice(j));
            if(m&&SN.some(x=>x.toLowerCase()===id.toLowerCase())&&SN.some(x=>x.toLowerCase()===m[1].toLowerCase())){
              let a=sIdx(id),b=sIdx(m[1]);if(a>b)[a,b]=[b,a];const list=[];for(let k=a;k<=b;k++)list.push(qs(SN[k])+"!"+m[2]);out+=list.join(",");i=j+m[0].length;continue}}
          const t=tbl(id);let k=j;while(f[k]===" ")k++;
          if(t&&f[k]!=="("&&f[i-1]!=="!"){out+=resolve(t,"");i=j;continue}
          out+=id;i=j;continue;
        }
        if(ch==="["){const t=TB.find(t=>t.s===s&&r>=t.r0&&r<=t.r1&&c>=t.c0&&c<=t.c1);if(!t)throw new Error("[@Column] only works inside a table. Outside one, add the table name: Sales[@Column] or Sales[Column]");const e=bracket(i);out+=resolve(t,f.slice(i+1,e));i=e+1;continue}
        out+=ch;i++;
      }
      return out;
    }
    function put(s,r,c,v){
      orig.delete(key(s,r,c));
      if(typeof v==="string"&&v.trim().startsWith("=")){
        const txt=v.trim();let e=txt;
        try{e="="+structured(txt.slice(1),s,r,c);if(usesLambdaLayer(e,lams))e=expand(e,lams)}catch(err){e="=FW.ERROR(\""+String(err.message).replace(/"/g,"'")+"\")"}
        if(e!==txt){hf.setCellContents(at(r,c,s),e);orig.set(key(s,r,c),{text:txt,eng:hf.getCellFormula(at(r,c,s))});return}
      }
      hf.setCellContents(at(r,c,s),v===""||v===undefined?null:v);
    }
    const mapped=(r,c,s)=>{s=s===undefined?act:s;const o2=orig.get(key(s,r,c));return o2&&hf.getCellFormula(at(r,c,s))===o2.eng?o2.text:null};
    const rawIn=(s,r,c)=>{const m=mapped(r,c,s);if(m!==null)return m;return cellText(s,r,c)};
    const raw=(r,c)=>rawIn(act,r,c);
    function formulaList(){const list=[];SN.forEach((_,s)=>hf.getSheetSerialized(s).forEach((row,r)=>row.forEach((v,c)=>{if(hf.doesCellHaveFormula(at(r,c,s)))list.push([s,r,c,rawIn(s,r,c)])})));return list}
    /* a user edit: grows tables, fills calculated columns. Reads first, then one batch of writes (one undo step). */
    function userSet(s,r,c,v){
      refreshHeaders();
      const filled=v!==null&&v!==undefined&&String(v).trim()!=="";let grown=false;const ops=[];
      if(filled)for(const t of TB){if(t.s!==s)continue;
        if(r===t.r1+1&&c>=t.c0&&c<=t.c1){t.r1++;grown=true;for(const cc in t.calc){if(+cc!==c){const k=t.calc[cc];ops.push([s,r,+cc,shift(k.text,r-k.r,0)])}}}
        else if(c===t.c1+1&&r>=t.r0&&r<=t.r1){t.c1++;grown=true;let h=r===t.r0?String(v).trim():cellText(s,t.r0,c).trim();if(!h){h="Column"+(t.c1-t.c0+1);ops.push([s,t.r0,c,h])}t.h.push(h)}}
      for(const t of TB){if(t.s===s&&r===t.r0&&c>=t.c0&&c<=t.c1){t.h[c-t.c0]=filled?String(v).trim():"";grown=true}}
      ops.push([s,r,c,v]);
      const t=TB.find(t=>t.s===s&&r>t.r0&&r<=t.r1&&c>=t.c0&&c<=t.c1);
      if(t&&typeof v==="string"&&v.trim().startsWith("=")){
        let others=true;for(let rr=t.r0+1;rr<=t.r1;rr++){if(rr===r)continue;if(cellText(s,rr,c)!==""&&!hf.doesCellHaveFormula(at(rr,c,s))){others=false;break}}
        if(others){for(let rr=t.r0+1;rr<=t.r1;rr++)if(rr!==r)ops.push([s,rr,c,shift(v.trim(),rr-r,0)]);t.calc[c]={text:v.trim(),r}}
      }
      const re=grown?formulaList().filter(x=>!ops.some(o=>o[0]===x[0]&&o[1]===x[1]&&o[2]===x[2])):[];
      hf.batch(()=>{for(const o of ops)put(...o);for(const x of re)put(...x)});
    }
    for(const nm in names||{}){try{lams[nm.toUpperCase()]=parseLambda(names[nm]);lamText[nm.toUpperCase()]=names[nm]}catch(e){}}
    const isF=v=>typeof v==="string"&&v.trim().startsWith("=");
    hf.batch(()=>{book.sheets.forEach((sh,s)=>{for(const [r,c,v] of sh.cells)if(!isF(v))put(s,r,c,v)})});
    refreshHeaders();
    hf.batch(()=>{book.sheets.forEach((sh,s)=>{for(const [r,c,v] of sh.cells)if(isF(v))put(s,r,c,v)})});
    hf.clearUndoStack();
    const sheet={
      set(r,c,v){userSet(act,r,c,v)},
      setIn(s,r,c,v){userSet(sIdx(s),r,c,v)},
      raw,rawIn:(s,r,c)=>rawIn(sIdx(s),r,c),
      value(r,c){return conv(hf.getCellValue(at(r,c)))},
      valueIn(s,r,c){return conv(hf.getCellValue(at(r,c,sIdx(s))))},
      kind(r,c){const v=hf.getCellValue(at(r,c));if(v===null||v===undefined||v==="")return "";return KIND[hf.getCellValueDetailedType(at(r,c))]||"text"},
      hasFormula(r,c){return hf.doesCellHaveFormula(at(r,c))},
      formula(r,c){const m=mapped(r,c);return m!==null?m:(hf.getCellFormula(at(r,c))||"")},
      inSpill(r,c){return !hf.doesCellHaveFormula(at(r,c))&&hf.isCellPartOfArray(at(r,c))},
      copyTo(r,c,targets){
        const m=mapped(r,c);
        if(m!==null){hf.batch(()=>{for(const [rr,cc] of targets)put(act,rr,cc,shift(m,rr-r,cc-c))});return}
        hf.copy({start:at(r,c),end:at(r,c)});for(const [rr,cc] of targets){orig.delete(key(act,rr,cc));hf.paste(at(rr,cc))}},
      undo(){if(hf.isThereSomethingToUndo()){hf.undo();return true}return false},
      redo(){if(hf.isThereSomethingToRedo()){hf.redo();return true}return false},
      values(){return hf.getSheetValues(act).map(row=>row.map(conv))},
      valuesAll(){return SN.map((_,s)=>hf.getSheetValues(s).map(row=>row.map(conv)))},
      cells(s){s=s===undefined?act:s;const out=[];hf.getSheetSerialized(s).forEach((row,r)=>row.forEach((v,c)=>{if(v===null||v===undefined||v==="")return;if(!hf.doesCellHaveFormula(at(r,c,s))&&hf.isCellPartOfArray(at(r,c,s)))return;out.push([r,c,rawIn(s,r,c)])}));return out},
      sheetNames(){return SN.slice()},
      use(s){act=sIdx(s)},
      active(){return act},
      tables(){return TB.map(t=>({name:t.name,s:t.s,r0:t.r0,c0:t.c0,r1:t.r1,c1:t.c1}))},
      multi(){return SN.length>1||TB.length>0},
      workbook(){return {sheets:SN.map((name,s)=>({name,cells:this.cells(s)})),tables:TB.map(t=>({name:t.name,sheet:SN[t.s],ref:colL(t.c0)+(t.r0+1)+":"+colL(t.c1)+(t.r1+1),calc:JSON.parse(JSON.stringify(t.calc))}))}},
      evaluate(f){try{refreshHeaders();f="="+structured(f.replace(/^=/,""),act,-1,-1);if(usesLambdaLayer(f,lams))f=expand(f,lams);return conv(hf.calculateFormula(f,act))}catch(e){return {error:"#ERROR!",message:e.message}}},
      names(){return Object.assign({},lamText)},
      setName(name,text){
        const nn=String(name||"").trim().toUpperCase();
        if(!/^[A-Z_][A-Z0-9_.]*$/.test(nn)||/^[A-Z]{1,3}\d+$/.test(nn))return "Names use letters, digits, _ or . and can't look like a cell address.";
        if(HyperFormula.getRegisteredFunctionNames("enGB").includes(nn)||nn==="LET"||nn==="LAMBDA")return nn+" is already a built-in function. Pick another name.";
        if(tbl(nn))return nn+" is already a table name.";
        try{lams[nn]=parseLambda(text)}catch(e){return e.message}
        lamText[nn]=String(text).trim();this.reexpand();return "";
      },
      removeName(nm){delete lams[nm];delete lamText[nm];this.reexpand()},
      reexpand(){refreshHeaders();const l=formulaList();hf.batch(()=>{for(const x of l)put(...x)})},
      destroy(){hf.destroy()}
    };
    return sheet;
  }
  return {create,functionNames:()=>HyperFormula.getRegisteredFunctionNames("enGB").filter(n=>!n.startsWith("HF.")&&!n.startsWith("FW.")).concat(["LET","LAMBDA"]).sort()};
}

export {createEngine};
