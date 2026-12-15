'use strict';
const A=require('node:assert/strict'),{chromium}=require('playwright');
const base=(process.env.BASE_URL||'https://informatika191080-source.github.io/klas').replace(/\/$/,'');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--disable-gpu']});
 try{
 for(const [width,height] of [[390,844],[844,390],[768,1024],[1024,550],[1280,720],[1440,900]]){
  const p=await browser.newPage({viewport:{width,height},hasTouch:width<950,reducedMotion:'reduce'});
  p.setDefaultTimeout(12000);
  await p.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
  const open=mode=>p.goto(base+'/9/game.html?lesson=10#'+mode,{waitUntil:'domcontentloaded'});
  const pr=p.locator('#practice'),pane=pr.locator('.word10-editor-pane'),guide=pr.locator('.word10-step');
  const ctrl=id=>pr.locator('[data-word10="'+id+'"]');
  const waitText=(root,text)=>root.getByText(text,{exact:false}).first().waitFor();
  await open('practice');await ctrl('part-1').waitFor();
  await pr.locator('[data-visual-steps] summary').click();
  await pr.locator('[data-visual-steps] img').first().waitFor();
  A.equal(await pr.locator('.visual-step-word-page:visible').count(),2);
  for(const image of await pr.locator('[data-visual-steps] img').all())A.ok(await image.evaluate(async e=>{await e.decode();return e.naturalWidth>0;}));
  const original=await p.locator('#grade9-live-score').innerText();
  await guide.nth(3).locator('summary').click();
  const jump=guide.nth(3).getByRole('button',{name:'До редактора Word',exact:true});
  await jump.focus();await jump.press('Enter');
  A.equal(await pane.evaluate(e=>document.activeElement===e),true,'keyboard focus enters editor');
  const inView=el=>el.evaluate(e=>{const r=e.getBoundingClientRect();return r.top>=-1&&r.bottom<=innerHeight+1});
  A.ok(await inView(ctrl('break')),'Word command reachable immediately');
  if(width>=950&&height>=580){
   await guide.locator('summary').evaluateAll(els=>els.forEach(el=>el.parentElement.open=true));
   await p.evaluate(()=>{const box=document.querySelector('#practice .word10-workspace').getBoundingClientRect();window.scrollTo(0,scrollY+box.top+165);});
   await p.waitForTimeout(180);
   const placement=await pane.evaluate(e=>({
    offset:parseFloat(e.style.getPropertyValue('--word10-follow')),
    stickyAncestor:[e,...(()=>{let out=[],p=e.parentElement;while(p){out.push(p);p=p.parentElement}return out})()].some(x=>['fixed','sticky'].includes(getComputedStyle(x).position))
   }));
   A.ok(placement.offset>0,'editor follows the guide on scroll');
   A.equal(placement.stickyAncestor,false,'editor is not hidden by full-page capture of sticky layers');
   A.equal(await pane.locator('.word10-editor').isVisible(),true,'editor still painted with visual steps open');
   A.ok(await inView(ctrl('break')),'Word ribbon stays in view beside lower instructions');
  }
  const back=pane.getByRole('button',{name:'До інструкції',exact:true});
  await back.click();
  const current=pr.locator('.word10-step[data-current] summary');
  A.ok(await current.evaluate(e=>e===document.activeElement),'returns to current step');
  A.ok(await inView(current),'step visible after return');
  await ctrl('part-1').click();await ctrl('break').click();await ctrl('split-next').click();
  await waitText(pane,'Сторінка 2 із 2 · Розділ 2');
  await p.reload({waitUntil:'domcontentloaded'});await waitText(pane,'Сторінка 2 із 2 · Розділ 2');
  A.equal(await p.locator('#grade9-live-score').innerText(),original);
  A.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await open('sim');
  const sim=p.locator('#sim'), simPane=sim.locator('.word10-editor-pane');
  await sim.getByRole('button',{name:'До редактора Word',exact:true}).click();
  A.ok(await simPane.evaluate(e=>e===document.activeElement));
  await sim.getByRole('button',{name:'До інструкції',exact:true}).click();
  A.ok(await sim.locator('.word10-task h3').evaluate(e=>e===document.activeElement));
  console.log(width+'×'+height+' · practice: navigation, break, reload, same score; simulator: both directions');
  await p.close();
 }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
