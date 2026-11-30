/* ---------- .xlsx export (ExcelJS, MIT; charts injected with JSZip, MIT) ---------- */
/* The export libraries are big, so they are split into their own files and only
   downloaded the first time someone builds a workbook. */
async function xlsxLibs(){
  const [ex,jz]=await Promise.all([import("exceljs"),import("jszip")]);
  return {ExcelJS:ex.default||ex,JSZip:jz.default||jz};
}
const XL_FMT={usd:'"$"#,##0.00;[Red]-"$"#,##0.00',usd0:'"$"#,##0;[Red]-"$"#,##0',pct:"0.0%",date:"mmm d, yyyy",month:"mmm yyyy",num:"#,##0.00",int:"#,##0"};
const XL_ACCENT="1F6F4A",XL_SERIES=["257DE0","F47230","00B894","F2A600","8E6CD8","E05A7A"];
function xlCol(c){let s="",x=c+1;while(x>0){const m=(x-1)%26;s=String.fromCharCode(65+m)+s;x=Math.floor((x-1)/26)}return s}
function xlA2(a){const m=/^\$?([A-Z]+)\$?(\d+)$/.exec(a);let c=0;for(const ch of m[1])c=c*26+ch.charCodeAt(0)-64;return {r:+m[2]-1,c:c-1}}
function xlRange(rg){const [a,b]=rg.split(":");const A=xlA2(a),B=xlA2(b||a);const out=[];for(let r=A.r;r<=B.r;r++)for(let c=A.c;c<=B.c;c++)out.push([r,c]);return out}
const xlEsc=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
const xlQ=n=>/^[A-Za-z_][A-Za-z0-9_.]*$/.test(n)?n:"'"+n.replace(/'/g,"''")+"'";
function fmtOf(sheet,r,c){const f=sheet.fmt||{};return f[xlCol(c)+(r+1)]||f[xlCol(c)]||null}

/* model -> ArrayBuffer of a .xlsx file. values(si,r,c) gives each formula's current result for viewers that don't recalculate. */
async function buildXlsx(model,libs,values){
  const {ExcelJS,JSZip}=libs;
  const wb=new ExcelJS.Workbook();wb.creator="FP&A Workbench";wb.created=new Date();wb.calcProperties.fullCalcOnLoad=true;
  model.sheets.forEach((sh,si)=>{
    const ws=wb.addWorksheet(sh.name,{views:[sh.freeze?{state:"frozen",ySplit:sh.freeze,showGridLines:sh.grid!==false}:{showGridLines:sh.grid!==false}],properties:{defaultRowHeight:18}});
    (sh.widths||[]).forEach((w,c)=>{ws.getColumn(c+1).width=w});
    for(const [r,c,v] of sh.cells){
      const cell=ws.getCell(r+1,c+1);const f=fmtOf(sh,r,c);
      if(typeof v==="string"&&v.startsWith("=")){let res=values?values(si,r,c):undefined;if(res&&typeof res==="object")res={error:res.error};cell.value=res===undefined||res===null?{formula:v.slice(1)}:{formula:v.slice(1),result:res}}
      else if((f==="date"||f==="month")&&typeof v==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(v)){const [y,m,d]=v.split("-").map(Number);cell.value=new Date(Date.UTC(y,m-1,d))}
      else cell.value=v;
      if(f&&XL_FMT[f])cell.numFmt=XL_FMT[f];
    }
    for(const r of sh.headers||[]){const n=sh.headerCols||(sh.widths||[]).length;for(let c=0;c<n;c++){const cell=ws.getCell(r+1,c+1);if(cell.value===null||cell.value===undefined)continue;cell.font={bold:true,color:{argb:"FFFFFFFF"}};cell.fill={type:"pattern",pattern:"solid",fgColor:{argb:"FF"+XL_ACCENT}};cell.alignment={vertical:"middle"}}}
    for(const a in sh.styles||{}){const st=sh.styles[a];const cell=ws.getCell(a);if(st.bold||st.size||st.color)cell.font={bold:!!st.bold,size:st.size||11,color:st.color?{argb:"FF"+st.color}:undefined};if(st.fill)cell.fill={type:"pattern",pattern:"solid",fgColor:{argb:"FF"+st.fill}};if(st.top)cell.border={top:{style:"thin"}};if(st.input)cell.fill={type:"pattern",pattern:"solid",fgColor:{argb:"FFFFF4DE"}}}
    for(const rule of sh.cf||[]){
      const style=rule.style==="good"?{font:{color:{argb:"FF006100"}},fill:{type:"pattern",pattern:"solid",bgColor:{argb:"FFC6EFCE"}}}:{font:{color:{argb:"FF9C0006"}},fill:{type:"pattern",pattern:"solid",bgColor:{argb:"FFFFC7CE"}}};
      const op={lt:"lessThan",gt:"greaterThan",eq:"equal"}[rule.op];
      ws.addConditionalFormatting({ref:rule.range,rules:[rule.formula?{type:"expression",priority:1,formulae:[rule.formula.replace(/^=/,"")],style}:{type:"cellIs",operator:op,priority:1,formulae:[typeof rule.value==="string"?'"'+rule.value+'"':rule.value],style}]});
    }
    for(const dv of sh.dv||[]){for(const [r,c] of xlRange(dv.range))ws.getCell(r+1,c+1).dataValidation=dv.list?{type:"list",allowBlank:true,formulae:[dv.list.replace(/^=/,"")],showErrorMessage:true,errorTitle:"Pick from the list",error:dv.error||"Choose a value from the dropdown."}:{type:dv.type||"decimal",operator:"greaterThanOrEqual",allowBlank:true,formulae:[dv.min||0],showErrorMessage:true,error:dv.error||"Enter a number of 0 or more."}}
    if(sh.filter)ws.autoFilter=sh.filter;
    if(sh.print)ws.pageSetup={fitToPage:true,fitToWidth:1,fitToHeight:0,orientation:"portrait"};
  });
  let buf=await wb.xlsx.writeBuffer();
  const charts=[];model.sheets.forEach((sh,si)=>(sh.charts||[]).forEach(ch=>charts.push({si,ch})));
  if(!charts.length)return buf;
  const zip=await JSZip.loadAsync(buf);
  let ct=await zip.file("[Content_Types].xml").async("string");
  const bySheet={};charts.forEach((x,i)=>{(bySheet[x.si]=bySheet[x.si]||[]).push(Object.assign({n:i+1},x))});
  let drawN=0;
  for(const si in bySheet){
    drawN++;const list=bySheet[si];const sheetPath=`xl/worksheets/sheet${+si+1}.xml`,relPath=`xl/worksheets/_rels/sheet${+si+1}.xml.rels`;
    let anchors="";const drels=[];
    list.forEach((x,k)=>{const a=x.ch.at;anchors+=`<xdr:twoCellAnchor editAs="oneCell"><xdr:from><xdr:col>${a.c}</xdr:col><xdr:colOff>0</xdr:colOff><xdr:row>${a.r}</xdr:row><xdr:rowOff>0</xdr:rowOff></xdr:from><xdr:to><xdr:col>${a.c+a.w}</xdr:col><xdr:colOff>0</xdr:colOff><xdr:row>${a.r+a.h}</xdr:row><xdr:rowOff>0</xdr:rowOff></xdr:to><xdr:graphicFrame macro=""><xdr:nvGraphicFramePr><xdr:cNvPr id="${k+2}" name="Chart ${x.n}"/><xdr:cNvGraphicFramePr/></xdr:nvGraphicFramePr><xdr:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/></xdr:xfrm><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/chart"><c:chart xmlns:c="http://schemas.openxmlformats.org/drawingml/2006/chart" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" r:id="rId${k+1}"/></a:graphicData></a:graphic></xdr:graphicFrame><xdr:clientData/></xdr:twoCellAnchor>`;
      drels.push(`<Relationship Id="rId${k+1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/chart" Target="../charts/chart${x.n}.xml"/>`);
      zip.file(`xl/charts/chart${x.n}.xml`,chartXml(model,x.si,x.ch,values));
      ct=ct.replace("</Types>",`<Override PartName="/xl/charts/chart${x.n}.xml" ContentType="application/vnd.openxmlformats-officedocument.drawingml.chart+xml"/></Types>`);
    });
    zip.file(`xl/drawings/drawing${drawN}.xml`,`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><xdr:wsDr xmlns:xdr="http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main">${anchors}</xdr:wsDr>`);
    zip.file(`xl/drawings/_rels/drawing${drawN}.xml.rels`,`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${drels.join("")}</Relationships>`);
    ct=ct.replace("</Types>",`<Override PartName="/xl/drawings/drawing${drawN}.xml" ContentType="application/vnd.openxmlformats-officedocument.drawing+xml"/></Types>`);
    let rels=zip.file(relPath)?await zip.file(relPath).async("string"):`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"></Relationships>`;
    rels=rels.replace("</Relationships>",`<Relationship Id="rIdFwDrawing" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/drawing" Target="../drawings/drawing${drawN}.xml"/></Relationships>`);
    zip.file(relPath,rels);
    let sx=await zip.file(sheetPath).async("string");
    if(!/xmlns:r=/.test(sx.slice(0,600)))sx=sx.replace("<worksheet ",'<worksheet xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" ');
    const tag='<drawing r:id="rIdFwDrawing"/>';const at=["<legacyDrawing","<legacyDrawingHF","<picture","<oleObjects","<controls","<webPublishItems","<tableParts","<extLst","</worksheet>"].map(t=>sx.indexOf(t)).filter(i=>i>=0).sort((a,b)=>a-b)[0];
    sx=sx.slice(0,at)+tag+sx.slice(at);zip.file(sheetPath,sx);
  }
  zip.file("[Content_Types].xml",ct);
  return zip.generateAsync({type:"arraybuffer",compression:"DEFLATE"});
}
function chartXml(model,si,ch,values){
  const src=ch.src!==undefined?ch.src:si;const sh=model.sheets[src];const pre=xlQ(sh.name)+"!";
  const MON=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  const asText=(x,r,c)=>{const f=fmtOf(sh,r,c);if(f!=="month"&&f!=="date")return x;let dt;if(typeof x==="number")dt=new Date(Date.UTC(1899,11,30)+x*864e5);else if(/^\d{4}-\d{2}-\d{2}$/.test(String(x)))dt=new Date(String(x)+"T00:00:00Z");else return x;return f==="month"?MON[dt.getUTCMonth()]+" "+dt.getUTCFullYear():MON[dt.getUTCMonth()]+" "+dt.getUTCDate()+", "+dt.getUTCFullYear()};
  const pts=rg=>xlRange(rg.replace(/\$/g,""));
  const cache=(rg,num)=>{const p=pts(rg);const v=p.map(([r,c])=>{let x=values?values(src,r,c):null;if(x===undefined||x===null){const cell=sh.cells.find(q=>q[0]===r&&q[1]===c);x=cell?cell[2]:""}return num?x:asText(x,r,c)});
    return num?`<c:numCache><c:formatCode>General</c:formatCode><c:ptCount val="${p.length}"/>${v.map((x,i)=>typeof x==="number"?`<c:pt idx="${i}"><c:v>${x}</c:v></c:pt>`:"").join("")}</c:numCache>`:`<c:strCache><c:ptCount val="${p.length}"/>${v.map((x,i)=>`<c:pt idx="${i}"><c:v>${xlEsc(x===null?"":x)}</c:v></c:pt>`).join("")}</c:strCache>`};
  const abs=rg=>rg.split(":").map(a=>{const p=xlA2(a);return "$"+xlCol(p.c)+"$"+(p.r+1)}).join(":");
  const fill=hex=>`<c:spPr><a:solidFill><a:srgbClr val="${hex}"/></a:solidFill>${ch.type==="line"?`<a:ln w="28575"><a:solidFill><a:srgbClr val="${hex}"/></a:solidFill></a:ln>`:""}</c:spPr>`;
  const sers=ch.series.map((s,i)=>{const color=XL_SERIES[i%XL_SERIES.length];
    const dpts=ch.type==="pie"?pts(ch.cats).map((_,k)=>`<c:dPt><c:idx val="${k}"/><c:bubble3D val="0"/>${fill(XL_SERIES[k%XL_SERIES.length])}</c:dPt>`).join(""):"";
    return `<c:ser><c:idx val="${i}"/><c:order val="${i}"/><c:tx>${s.nameRef?`<c:strRef><c:f>${pre}${abs(s.nameRef)}</c:f>${cache(s.nameRef,false)}</c:strRef>`:`<c:v>${xlEsc(s.name)}</c:v>`}</c:tx>${ch.type==="pie"?"":fill(color)}${ch.type==="bar"||ch.type==="col"?'<c:invertIfNegative val="0"/>':""}${ch.type==="line"?'<c:marker><c:symbol val="none"/></c:marker>':""}${dpts}<c:cat><c:strRef><c:f>${pre}${abs(ch.cats)}</c:f>${cache(ch.cats,false)}</c:strRef></c:cat><c:val><c:numRef><c:f>${pre}${abs(s.ref)}</c:f>${cache(s.ref,true)}</c:numRef></c:val>${ch.type==="line"?'<c:smooth val="0"/>':""}</c:ser>`}).join("");
  const money=ch.money?'"$"#,##0':"#,##0";
  const c0=pts(ch.cats)[0];const cf0=fmtOf(sh,c0[0],c0[1]);const catFmt=cf0==="month"?"mmm yyyy":cf0==="date"?"mmm d":"General";
  const axes=`<c:catAx><c:axId val="5001"/><c:scaling><c:orientation val="minMax"/></c:scaling><c:delete val="0"/><c:axPos val="${ch.type==="bar"?"l":"b"}"/><c:numFmt formatCode="${catFmt}" sourceLinked="0"/><c:majorTickMark val="none"/><c:minorTickMark val="none"/><c:tickLblPos val="nextTo"/><c:crossAx val="5002"/><c:crosses val="autoZero"/><c:auto val="1"/><c:lblAlgn val="ctr"/><c:lblOffset val="100"/><c:noMultiLvlLbl val="0"/></c:catAx><c:valAx><c:axId val="5002"/><c:scaling><c:orientation val="minMax"/></c:scaling><c:delete val="0"/><c:axPos val="${ch.type==="bar"?"b":"l"}"/><c:majorGridlines><c:spPr><a:ln w="6350"><a:solidFill><a:srgbClr val="D9D9D9"/></a:solidFill></a:ln></c:spPr></c:majorGridlines><c:numFmt formatCode="${xlEsc(money)}" sourceLinked="0"/><c:majorTickMark val="none"/><c:minorTickMark val="none"/><c:tickLblPos val="nextTo"/><c:crossAx val="5001"/><c:crosses val="autoZero"/><c:crossBetween val="between"/></c:valAx>`;
  let plot;
  if(ch.type==="pie")plot=`<c:pieChart><c:varyColors val="1"/>${sers}<c:dLbls><c:showLegendKey val="0"/><c:showVal val="0"/><c:showCatName val="0"/><c:showSerName val="0"/><c:showPercent val="1"/><c:showBubbleSize val="0"/><c:showLeaderLines val="1"/></c:dLbls><c:firstSliceAng val="0"/></c:pieChart>`;
  else if(ch.type==="line")plot=`<c:lineChart><c:grouping val="standard"/><c:varyColors val="0"/>${sers}<c:marker val="1"/><c:axId val="5001"/><c:axId val="5002"/></c:lineChart>${axes}`;
  else plot=`<c:barChart><c:barDir val="${ch.type==="bar"?"bar":"col"}"/><c:grouping val="clustered"/><c:varyColors val="0"/>${sers}<c:gapWidth val="80"/><c:axId val="5001"/><c:axId val="5002"/></c:barChart>${axes}`;
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><c:chartSpace xmlns:c="http://schemas.openxmlformats.org/drawingml/2006/chart" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><c:roundedCorners val="0"/><c:chart><c:title><c:tx><c:rich><a:bodyPr/><a:lstStyle/><a:p><a:pPr><a:defRPr sz="1400" b="1"/></a:pPr><a:r><a:rPr lang="en-US" sz="1400" b="1"/><a:t>${xlEsc(ch.title)}</a:t></a:r></a:p></c:rich></c:tx><c:overlay val="0"/></c:title><c:autoTitleDeleted val="0"/><c:plotArea><c:layout/>${plot}</c:plotArea>${ch.series.length>1||ch.type==="pie"?'<c:legend><c:legendPos val="b"/><c:overlay val="0"/></c:legend>':""}<c:plotVisOnly val="1"/><c:dispBlanksAs val="gap"/></c:chart><c:spPr><a:solidFill><a:srgbClr val="FFFFFF"/></a:solidFill><a:ln><a:noFill/></a:ln></c:spPr></c:chartSpace>`;
}

export {buildXlsx, xlRange, xlsxLibs};
