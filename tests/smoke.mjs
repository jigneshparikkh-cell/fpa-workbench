/* Smoke test: builds nothing, serves dist/ with `vite preview`, then clicks
   through the real site in a headless browser.
   Run:  npm run build && npm test
   Set CHROMIUM_PATH if Playwright's own browser isn't installed. */
import {preview} from "vite";
import {chromium} from "playwright";
import JSZip from "jszip";
import fs from "node:fs";

const server=await preview({preview:{port:4199,strictPort:true}});
const base="http://localhost:4199/";
const browser=await chromium.launch(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{});
const page=await browser.newPage({acceptDownloads:true});
const errors=[];
page.on("pageerror",e=>errors.push(String(e)));
await page.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort()); // keep the test offline-friendly

let failed=0;
async function check(name,fn){
  try{await fn();console.log("  ok  ",name)}
  catch(e){failed++;console.log("  FAIL",name,"\n       ",e.message.split("\n")[0])}
}
const go=async h=>{await page.evaluate(x=>{location.hash=x},h);await page.waitForTimeout(80)};
const cell=(r,c)=>page.locator(`#gw td[data-r="${r}"][data-c="${c}"]`);
async function typeIn(r,c,text){await cell(r,c).click();await page.keyboard.type(text);await page.keyboard.press("Enter")}

await check("home page loads with all lessons",async()=>{
  await page.goto(base);await page.waitForSelector("#main h1");
  const n=await page.locator("#nav a.navlink").count();
  if(n<22)throw new Error(`only ${n} lessons in the menu`);
});

await check("every lesson, quiz and path opens",async()=>{
  const hrefs=await page.$$eval("#nav a, #main a[href^='#']",as=>[...new Set(as.map(a=>a.getAttribute("href")))]);
  for(const h of hrefs){await go(h);if(!(await page.locator("#main h1").count()))throw new Error(`no heading on ${h}`)}
});

await check("a lesson task can be solved and checked",async()=>{
  await go("#margins");
  for(let r=2;r<=7;r++)await typeIn(r,2,`=B${r+1}/$B$2`);
  await page.click("#checkBtn");
  await page.waitForSelector("#fb.ok",{timeout:3000});
});

await check("sandbox calculates a formula",async()=>{
  await go("#sandbox");
  await typeIn(0,0,"=SUM(2,3)*2");
  const t=(await cell(0,0).innerText()).trim();
  if(t!=="10")throw new Error(`A1 shows "${t}", expected 10`);
});

await check("a quiz can be answered",async()=>{
  await go("#quiz-foundations");
  const opts=page.locator(".qopt");
  if(!(await opts.count()))throw new Error("no quiz options");
  await opts.first().click();
  if(!(await page.locator(".qopt:disabled").count()))throw new Error("answer didn't lock in");
});

await check("template builder downloads a real .xlsx (testing unlock)",async()=>{
  await go("#build-bva-pack");
  await page.locator("#bsteps button").last().click(); // jump to the Download step
  await page.click("#dlBtn");
  const [dl]=await Promise.all([page.waitForEvent("download",{timeout:30000}),page.click("#proTest")]);
  const file=await dl.path();
  const zip=await JSZip.loadAsync(fs.readFileSync(file));
  for(const f of ["[Content_Types].xml","xl/workbook.xml"])if(!zip.file(f))throw new Error(`missing ${f} in ${dl.suggestedFilename()}`);
  const sheet=await zip.file("xl/worksheets/sheet1.xml").async("string");
  if(!sheet.includes("<f>"))throw new Error("no formulas in the downloaded sheet");
});

await check("break-even Goal Seek lesson can be solved",async()=>{
  await go("#breakeven");
  await page.fill("#gs-set","B7");await page.fill("#gs-to","0");await page.fill("#gs-ch","B2");
  await page.click("#gs-run");await page.click("#checkBtn");
  await page.waitForSelector("#fb.ok",{timeout:3000});
});

await check("scenario cases lesson can be solved",async()=>{
  await go("#scenario-cases");
  for(const [n,g,m] of [["Base","25%","-2%"],["Upside","32%","3%"],["Downside","15%","-8%"]]){
    await page.fill("#sc-name",n);await page.fill("#sc-v0",g);await page.fill("#sc-v1",m);await page.click("#sc-add")}
  await page.click("#sc-sum");await page.click("#checkBtn");
  await page.waitForSelector("#fb.ok",{timeout:3000});
});

await check("SaaS plan template downloads too",async()=>{
  await go("#build-saas-plan");
  await page.locator("#bsteps button").last().click();
  const [dl]=await Promise.all([page.waitForEvent("download",{timeout:30000}),page.click("#dlBtn")]);
  const zip=await JSZip.loadAsync(fs.readFileSync(await dl.path()));
  if(!zip.file("xl/worksheets/sheet2.xml"))throw new Error("expected two sheets");
});

await check("board chart lesson can be solved",async()=>{
  await go("#board-charts");
  await page.click('.seg .btn[data-t="line"]');
  await page.check("#ser-Plan");
  await page.click("#checkBtn");
  await page.waitForSelector("#fb.ok",{timeout:3000});
});

await check("month-end day 1: clock runs and first step checks",async()=>{
  await go("#close-day-1");
  await page.click("#clkBtn");
  await page.waitForFunction(()=>document.querySelector("#clkBtn").textContent==="Pause",null,{timeout:2000});
  await typeIn(2,1,"=SUM(GL!D2:D15)");
  await typeIn(3,1,"=B3-B2");
  await page.click("#checkBtn");
  await page.waitForSelector("#fb.ok",{timeout:3000});
  const t=(await cell(3,1).innerText()).trim();
  if(!t.includes("26,000"))throw new Error(`difference shows "${t}", expected $26,000`);
});

await check("daily challenge: solve today's and the streak starts",async()=>{
  await page.evaluate(()=>localStorage.removeItem("fp.daily.v1"));
  await go("#daily");
  await page.click("#ansBtn");
  const code=await page.locator("#fb code").first().innerText();
  const cellRef=(await page.locator("#fb b").first().innerText()).trim();
  const m=/^([A-Z])(\d+)$/.exec(cellRef);const c=m[1].charCodeAt(0)-65,r=+m[2]-1;
  await typeIn(r,c,code);
  // Fill-down answers: copy to the remaining cells with Fill down
  if(await page.locator("#fb").innerText().then(t=>t.includes("Fill down"))){await cell(r,c).click();await page.keyboard.down("Shift");for(let i=0;i<5;i++)await page.keyboard.press("ArrowDown");await page.keyboard.up("Shift");await page.click("#fillBtn")}
  await page.click("#checkBtn");
  await page.waitForSelector("#fb.ok",{timeout:3000});
  const n=(await page.locator("#stk").innerText()).trim();
  if(n!=="1")throw new Error(`streak shows ${n}, expected 1`);
  await go("#");
  if(!(await page.locator(".dailycard.done").count()))throw new Error("home card doesn't show today as done");
});

await check("commentary coach grades a written comment",async()=>{
  await go("#coach-services-dec");
  await page.fill("#cm","Services revenue was $17k (22.7%) below budget. Two signed onboarding projects moved to January, so most of it is timing; we expect January to be $14k above budget.");
  await page.click("#ckBtn");
  const t=await page.locator(".coachres .lbl").innerText();
  if(!/6 of 6/i.test(t))throw new Error(`score shows "${t}"`);
  await page.click("#aiBtn");
  await page.waitForTimeout(200);
  if(!(await page.locator(".modal, dialog[open], .prodlg, #fb").count()))throw new Error("AI button did nothing");
});

await check("no JavaScript errors",async()=>{if(errors.length)throw new Error(errors.join(" | "))});

await browser.close();
await new Promise(r=>server.httpServer.close(r));
console.log(failed?`\n${failed} check(s) failed`:"\nAll checks passed");
process.exit(failed?1:0);
