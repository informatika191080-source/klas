/* Navigation only: these controls never submit work or change a draft. */
(()=>{
'use strict';
const root=document.getElementById('root');
if(!root)return;
const grade=document.body.dataset.grade;
const mappings=grade==='5'?[
 // Long, genuine editors and exercises with a distinct instruction and work surface.
 ['.sp-columns','.sp-instructions','.sp-window','До редактора презентацій',true],
 ['.isp-columns','.isp-research','.isp-chrome','До редактора презентацій',true],
 ['[data-cp-workspace] > article',':scope > p',':scope > :is(.cp-app,.cp-specs)','До робочої зони'],
 ['.icp-split:has(> .icp-window + .icp-window)',':scope > .icp-window:first-child',':scope > .icp-window:last-child','До документа',true,null,'До джерела'],
 ['[data-icp-root]:not(:has(> .icp-split > .icp-window + .icp-window))','.icp-brief',':scope > :is(.icp-window,.icp-split)','До робочої зони'],
 ['.academy-mission #workspace','.brief','.workbench','До робочої зони'],
 ['.ss-task','.ss-tip','.ss-work-window','До редактора презентацій'],
 ['.main-practice-grid > [data-practice-card]','.practice-product','.practice-pool','До матеріалів',false,null,'До чернетки'],
 ['.com-task','.com-example','.com-requests','До заявок'],
 ['.com-task','.com-example','.com-compose','До редагування допису'],
 ['.dp-task','.dp-letter','.dp-two','До робочої зони'],
 ['.net-task','.net-example',':scope > .net-browser','До навчального браузера'],
 ['.city-extra-workspace','.m3-chatapp','.m3-flags','До ознак повідомлення',false,null,'До повідомлення'],
]:grade==='9'?[
 ['#sim:has(.rental-board)',':scope > p.note','.rental-panels','До операцій прокату'],
 ['.word07-workspace','.word07-task',':scope > .word07-editor','До редактора Word',true],
 ['.word08-workspace','.word08-task',':scope > .word08-editor','До редактора Word',true],
 ['.sorting-workspace',':scope > section:first-child',':scope > section:last-child','До редактора Python',true,'.sorting-line-guide h4'],
 ['#pr4-workspace','.pr4-task-instructions','#pr4-grid',null,true,'#pr4-step-title'],
 ['.voice-workspace','.voice-steps','.voice-draft','До робочої зони',true],
 ['#practice .practice03-task','.practice03-brief',':scope > :is(.practice03-tools,.practice03-window)','До робочої зони'],
 ['#practice [data-practice-card]:has(.os-job-brief)','.os-job-brief','.os-job-window','До робочої зони'],
 ['#practice [data-practice-card]:has(.access-practice-workspace)',':scope > :is(.practice03-brief,.guided-task-brief,h3)','.access-practice-workspace','До робочої зони'],
 ['.review06-work','.guided-task-brief','.review06-zone','До робочої зони'],
]:[];
if(!mappings.length)return;
const heading='h2,h3,h4';
function available(el){return el&&!el.closest('[hidden]')&&el.getClientRects().length;}
function move(el,block){
 if(!available(el))return;
 if(!el.matches('button,a[href],input,select,textarea,summary,[tabindex]'))el.tabIndex=-1;
 el.focus({preventScroll:true});
 el.scrollIntoView({block,inline:'nearest',behavior:'instant'});
}
function helpTarget(guide,preferred){
 if(guide.matches('details'))return guide.querySelector('summary')||guide;
 for(const sel of [preferred,'[aria-current="step"]','details[open] > summary',heading]){
  if(!sel)continue;
  const el=guide.querySelector(sel);
  if(available(el)&&(!el.closest('details:not([open])')||el.matches('summary')))return el;
 }
 return guide;
}
const controls=new WeakMap();
function add(scope,guide,work,label,side,preferred,returnLabel){
 const current=controls.get(scope);
 if(current&&current.guide===guide&&current.work===work&&current.back.isConnected&&(!label||current.go?.isConnected))return;
 if(current){current.go?.remove();current.back.remove();}
 const btn=(text,to)=>{
  const b=document.createElement('button');
  b.type='button';b.className='navbtn worknav-link';b.textContent=text;
  b.addEventListener('click',to);
  return b;
 };
 const back=btn(returnLabel||'До інструкції',()=>move(helpTarget(guide,preferred),'center'));
 back.dataset.worknav='back';
 const backRow=document.createElement('div');backRow.className='worknav-top';backRow.append(back);
 const barHost=work.id==='pr4-grid'?work.querySelector('.pr4-code-box'):work;
 if(barHost.matches('table'))barHost.before(backRow);
 else barHost.prepend(backRow);
 // If a renderer replaces the contents of an existing pane, the controls are restored.
 let go;
 if(label){
  go=btn(label,()=>move(work,'start'));go.dataset.worknav='go';
  if(guide.matches('p,h2,h3,h4,details'))guide.after(go);
  else if(guide.matches('.practice-product,.icp-window'))(guide.querySelector('h3,.city-work-title')||guide.firstElementChild).after(go);
  else guide.append(go);
 }
 work.classList.add('worknav-destination');
 guide.classList.add('worknav-guide');
 if(side)work.classList.add('worknav-side');
 controls.set(scope,{go,back:backRow,guide,work});
}
function scan(){
 for(const [scopeSelector,g,w,label,side,preferred,returnLabel] of mappings){
  for(const scope of root.querySelectorAll(scopeSelector)){
   if(!available(scope))continue;
   const guide=scope.querySelector(g),work=scope.querySelector(w);
   if(!available(guide)||!available(work)||guide===work||guide.contains(work))continue;
   add(scope,guide,work,label,side,preferred,returnLabel);
  }
 }
}
let frame=0;
function queue(){
 if(frame)return;
 frame=requestAnimationFrame(()=>{frame=0;scan();});
}
new MutationObserver(queue).observe(root,{subtree:true,childList:true,attributes:true,attributeFilter:['hidden','open']});
window.addEventListener('hashchange',queue);
queue();
})();
