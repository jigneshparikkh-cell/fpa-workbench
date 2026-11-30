/* Entry point: loads styles, starts the formula engine, then hands over to the router. */
import "./styles/app.css";
import {$, setEngine, textFormat, renderProgress} from "./ui/core.js";
import {route} from "./ui/router.js";
import {loadEngine} from "./engine/index.js";

async function boot(){
  document.documentElement.lang="en";
  try{
    setEngine(await loadEngine({textFormat}));
  }catch(err){
    $("#main").innerHTML=`<div class="page loading">The formula engine didn't load. Check your connection and reload the page.</div>`;
    console.error(err);
    return;
  }
  renderProgress();
  window.addEventListener("hashchange",route);
  route();
}
boot();
