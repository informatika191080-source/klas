'use strict';
const A=require('node:assert/strict'),{chromium}=require('playwright');
const base=(process.env.BASE_URL||'https://informatika191080-source.github.io/klas').replace(/\/$/,'');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});
 try{
 for(const [width,height] of [[390,844],[844,390],[1280,720],[1440,900]]){
  const p=await browser.newPage({viewport:{width,height},hasTouch:width<950,reducedMotion:'reduce'});
  p.setDefaultTimeout(12000);
  await p.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
  const visit=path=>p.goto(base+path,{waitUntil:'load'});
  const jump=async section=>{
   const click=p.locator(section).locator('[data-worknav=go]:visible').first();
   await click.focus();await click.press('Enter');
   const target=p.locator('.worknav-destination:focus');
   await target.waitFor();
   A.ok(await target.evaluate(e=>e.getBoundingClientRect().top<innerHeight));
   await target.locator(':scope > .worknav-top [data-worknav=back]').click();
   A.ok(await p.evaluate(()=>document.activeElement.closest('.worknav-guide')));
   A.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  };
  await visit('/5/game.html#slide-studio/practice');await jump('.sp-columns');
  await p.getByRole('button',{name:'Практичне завдання 2',exact:true}).click();await jump('.sp-columns');
  await visit('/5/game.html#media-detective/practice');await jump('.main-practice-grid');
  await visit('/5/game.html#download-rescue/practice');await p.getByRole('button',{name:'Практичне завдання 2',exact:true}).click();await jump('.icp-split');
  await visit('/5/game.html#learning-resources/practice');await jump('.icp-split');
  await visit('/5/game.html#city/3/sim');await p.locator('.city-task-actions button').first().click();await jump('.city-extra-workspace');
  await visit('/9/game.html?lesson=07#sim');await jump('.word07-workspace');
  await visit('/9/game.html?lesson=08#practice');await jump('.word08-workspace');
  await visit('/9/game.html?lesson=21#practice');await jump('.sorting-workspace:visible');
  if(width>=950&&height>=580){
   A.equal(await p.locator('.sorting-workspace:visible .worknav-destination').evaluate(el=>getComputedStyle(el).position),'sticky');
  }
  await visit('/9/practice04.html#pr4-work');
  await p.locator('#pr4-editor-jump').click();await p.locator('#pr4-grid [data-worknav=back]').click();
  A.equal(await p.evaluate(()=>document.activeElement.id),'pr4-step-title');
  await visit('/9/game.html?lesson=07#quiz');A.equal(await p.locator('[data-worknav]:visible').count(),0);
  console.log(width+'×'+height+' · both directions, alternate tasks, city evidence, current Python step, no quiz controls');
  await p.close();
 }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
