import {tplById, viewBuildHome, viewBuilder} from "../builder/builder.js";
import {LESSONS, QUIZZES} from "../content/index.js";
import {viewCase} from "./case-study.js";
import {viewCompany} from "./company.js";
import {$, byId, releaseSheet, renderNav, viewErrors, viewHome, viewLesson, viewSandbox} from "./core.js";
import {pathById, viewPath} from "./paths-tour.js";
import {viewCF, viewChart, viewPivot} from "./tools-pivot-chart-cf.js";
import {viewCoach, viewCoachHome} from "./coach.js";
import {viewDaily} from "./daily.js";
import {viewDV, viewGoalSeek, viewProgress, viewQuiz, viewScenario} from "./tools-practice.js";

const current=id=>{const a=$("#"+id);if(a)a.setAttribute("aria-current","page")};

function route(){
  const h=decodeURIComponent(location.hash.slice(1));
  document.querySelectorAll(".topnav a").forEach(a=>a.removeAttribute("aria-current"));
  releaseSheet()
  if(byId[h]){const l=byId[h];({pivot:viewPivot,chart:viewChart,cf:viewCF,dv:viewDV,goalseek:viewGoalSeek,scenario:viewScenario,case:viewCase}[l.kind]||viewLesson)(l)}
  else if(h==="build"){viewBuildHome();current("nav-build")}
  else if(h.startsWith("build-")&&tplById(h.slice(6))){viewBuilder(tplById(h.slice(6)));current("nav-build")}
  else if(h==="daily"){viewDaily();current("nav-daily")}
  else if(h.startsWith("daily-")){viewDaily(h.slice(6));current("nav-daily")}
  else if(h==="coach")viewCoachHome();
  else if(h.startsWith("coach-"))viewCoach(h.slice(6));
  else if(h==="company"){viewCompany();current("nav-company")}
  else if(h==="sandbox"){viewSandbox();current("nav-sandbox")}
  else if(h==="errors"){viewErrors();current("nav-errors")}
  else if(h==="progress"){viewProgress();current("nav-progress")}
  else if(h.startsWith("quiz-")&&QUIZZES[h.slice(5)])viewQuiz(h.slice(5));
  else if(h.startsWith("path-")&&pathById(h.slice(5)))viewPath(pathById(h.slice(5)));
  else if(h.startsWith("cat-")){const l=LESSONS.find(x=>x.cat===h.slice(4));if(l){location.replace("#"+l.id);return}viewHome()}
  else viewHome();
  renderNav();
  window.scrollTo(0,0);
  const h1=document.querySelector("#main h1");
  document.title=(h1&&h&&h1.textContent?h1.textContent+" · ":"")+"FP&A Workbench";
  if(routed&&h1){h1.tabIndex=-1;h1.focus({preventScroll:true})}
  routed=true;
}
let routed=false;

export {route};
