import {esc} from "../ui/core.js";
import {lsGet, lsSet} from "../ui/tools-practice.js";

/* ==========================================================================
   PRO GATE
   The only place that decides whether a visitor has Pro (today: the .xlsx
   download in the Template Builder). Settings come from environment variables
   (see .env.example) so going live is a config change, not a code change.

   TODAY (testing): Pro is a flag in this browser's localStorage, set by the
   "Unlock for testing" button. Anyone can set it, so it is NOT a real paywall.

   STEP 2 (payments): replace isPro() with a check against the server
   (e.g. GET /api/me after login, set by a Stripe / Lemon Squeezy webhook),
   set VITE_PRO_TEST_UNLOCK=false and VITE_CHECKOUT_URL. Nothing outside this
   file needs to change.
   ========================================================================== */
const env=import.meta.env||{};
const PRO={
  enabled:env.VITE_PRO_ENABLED!=="false",
  checkoutUrl:env.VITE_CHECKOUT_URL||"",
  priceLabel:env.VITE_PRO_PRICE_LABEL||"$24 one-time",
  testUnlock:env.VITE_PRO_TEST_UNLOCK!=="false",
  // Bundle: Pro for all three products (Excel, FP&A, Valuation), $49 one-time.
  // Upgrades cost $49 minus what the buyer has already paid (docs/LAUNCH.md).
  bundleEnabled:env.VITE_BUNDLE_ENABLED!=="false",
  bundleUrl:env.VITE_BUNDLE_CHECKOUT_URL||"",
  bundleLabel:env.VITE_BUNDLE_PRICE_LABEL||"$49 one-time",
  upgradeNote:env.VITE_BUNDLE_UPGRADE_NOTE||"Already have Pro on one or more of them? You only pay the difference up to $49.",
  key:"fp.pro.v1"
};
function isPro(){return lsGet(PRO.key,false)===true}
/* ctx lets a feature describe itself in the dialog; the default is the workbook download. */
const DOWNLOAD={title:"Download your workbook",intro:"Building on the site is free. Pro lets you download a real Excel file to keep and share:",
  perks:["Working formulas that recalculate when you change the data","Formatting, frozen headers and filters","Dropdown lists and red highlights","Native Excel charts"]};
function requirePro(then,ctx){if(!PRO.enabled||isPro())return then();openProDialog(then,ctx||DOWNLOAD)}
function openProDialog(then,ctx){
  const back=document.activeElement;const ov=document.createElement("div");ov.className="modal-ov";
  ov.innerHTML=`<div class="modal" role="dialog" aria-modal="true" aria-labelledby="proT">
    <div class="eyebrow">Pro</div><h2 id="proT" style="margin-top:4px">${esc(ctx.title)}</h2>
    <p>${esc(ctx.intro)}</p>
    <ul class="tips">${ctx.perks.map(x=>`<li>${esc(x)}</li>`).join("")}</ul>
    <div class="actions" style="margin-top:14px">${PRO.checkoutUrl?`<a class="btn primary" href="${esc(PRO.checkoutUrl)}" target="_blank" rel="noopener">Upgrade to Pro${PRO.priceLabel?" · "+esc(PRO.priceLabel):""}</a>`:`<button class="btn primary" type="button" disabled>Upgrade to Pro${PRO.priceLabel?" · "+esc(PRO.priceLabel):""} (coming soon)</button>`}<button class="btn" type="button" data-close>Not now</button></div>
    ${PRO.bundleEnabled?`<div class="bundlebox"><b>Learning Excel or valuation too?</b> Get Pro for Formula Workbench, FP&amp;A Workbench and Valuation Workbench in one purchase.${PRO.upgradeNote?` <span class="meta">${esc(PRO.upgradeNote)}</span>`:""}<br>${PRO.bundleUrl?`<a class="btn" href="${esc(PRO.bundleUrl)}" target="_blank" rel="noopener" style="margin-top:8px">Get all three${PRO.bundleLabel?" · "+esc(PRO.bundleLabel):""}</a>`:`<button class="btn" type="button" disabled style="margin-top:8px">Get all three${PRO.bundleLabel?" · "+esc(PRO.bundleLabel):""} (coming soon)</button>`}</div>`:""}
    ${PRO.testUnlock?`<div class="testbox"><b>Testing only.</b> Payments aren't connected yet. This unlocks Pro features in this browser so they can be tested. Remove it before launch.<br><button class="btn" type="button" id="proTest" style="margin-top:8px">Unlock Pro for testing</button></div>`:""}
  </div>`;
  document.body.appendChild(ov);
  const close=()=>{ov.remove();back&&back.focus&&back.focus()};
  ov.addEventListener("click",e=>{if(e.target===ov||e.target.closest("[data-close]"))close()});
  ov.addEventListener("keydown",e=>{if(e.key==="Escape"){e.preventDefault();close()}if(e.key==="Tab"){const f=[...ov.querySelectorAll("button:not([disabled]),a[href]")];const i=f.indexOf(document.activeElement);if(e.shiftKey&&i<=0){e.preventDefault();f[f.length-1].focus()}else if(!e.shiftKey&&i===f.length-1){e.preventDefault();f[0].focus()}}});
  const t=ov.querySelector("#proTest");if(t)t.addEventListener("click",()=>{lsSet(PRO.key,true);close();then()});
  (ov.querySelector("button:not([disabled]),a[href]")).focus();
}


export {isPro, requirePro};
