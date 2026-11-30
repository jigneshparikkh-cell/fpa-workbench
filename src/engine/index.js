/* ==========================================================================
   FORMULA ENGINE — the one door to the spreadsheet calculator.

   The rest of the app only ever calls loadEngine() and then uses the Sheet
   interface documented at the top of hyperformula-adapter.js.

   LICENCE WARNING: HyperFormula is GPL-3.0 (or a paid commercial licence).
   Before selling Pro, either buy a HyperFormula commercial licence and set
   the key below (VITE_HF_LICENSE_KEY), or write another adapter with the
   same interface and point loadEngine() at it. See docs/LICENSING.md.
   ========================================================================== */
import {createEngine} from "./hyperformula-adapter.js";

export async function loadEngine(opts){
  // Loaded on demand so the page shell paints before the ~1 MB engine arrives.
  const mod=await import("hyperformula");
  const lib=mod.HyperFormula?mod:mod.default;
  return createEngine(lib,opts);
}
