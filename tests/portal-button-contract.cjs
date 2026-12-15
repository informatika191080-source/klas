'use strict';
const A=require('node:assert/strict'),{chromium}=require('playwright');
const base=(process.env.BASE_URL||'https://informatika191080-source.github.io/klas').replace(/\/$/,'');
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});
try{for(const [width,height] of [[320,800],[390,844],[844,390],[1440,900]]){
 const p=await browser.newPage({viewport:{width,height},hasTouch:width<950});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
 const enter=path=>p.goto(base+path,{waitUntil:'load'});
 const metrics=async selector=>{
  await p.locator(selector).first().waitFor({state:"visible"});
  const all=await p.locator(selector).evaluateAll(nodes=>nodes.filter(e=>e.getClientRects().length).map(e=>{
   const s=getComputedStyle(e),r=e.getBoundingClientRect();
   return [e.textContent.trim(),s.minBlockSize,s.borderRadius,s.fontSize,r.height,s.backgroundImage,s.backgroundColor];
  }));
  A.ok(all.length,selector+' at '+p.url());
  for(const [name,min,radius,font,actual] of all){
   A.deepEqual([min,radius,font],['48px','13px','16px'],[name,p.url(),width].join(' '));
   A.ok(actual>=48&&actual<=80,[name,actual,width].join(' '));
  }
  A.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),p.url());
  return all;
 };
 const nav='.lw-foot :is(.btn,.navbtn):visible,.adventure-footer:visible :is(.btn,.navbtn):visible';
 for(const path of ['/5/game.html#digital-class/theory','/9/game.html?lesson=07#theory']){
  await enter(path);
  const pair=await metrics('.lw-pager button:visible');
  A.equal(pair[0][4],pair[1][4],'previous and next must be the same height');
  A.notEqual(pair[0][5],pair[1][5],'primary action and secondary action need distinct priority');
  await metrics(nav);
 }
 for(const path of ['/5/game.html#objects/practice','/5/game.html#slide-studio/practice','/9/game.html?lesson=07#sim','/9/game.html?lesson=08#practice','/9/game.html?lesson=21#practice','/9/practice04.html#pr4-work']){
  await enter(path);
  const links=await metrics('.worknav-link:visible,#pr4-editor-jump:visible');
  A.ok(links.every(x=>x[4]<=60),path+' short workspace links should not be tall');
 }
 await enter('/9/game.html?lesson=10#practice');await metrics('.word10-work-jump:visible');
 await enter('/9/practice01.html#voice-result');await metrics(nav);await metrics('#voice-reset');
 await enter('/5/materials/forest.html');await metrics('.resource-return');
 await enter('/5/game.html#objects/practice');
 const first=p.getByRole('button',{name:'Практичне завдання 1',exact:true});
 const second=p.getByRole('button',{name:'Практичне завдання 2',exact:true});
 A.equal(await first.getAttribute('aria-pressed'),'true');
 await second.press('Enter');A.equal(await second.getAttribute('aria-pressed'),'true');
 A.equal(await first.getAttribute('aria-pressed'),'false');
 await metrics('.cp-source > nav:first-of-type button');
 A.deepEqual(errors,[]);
 console.log(width+'×'+height+' · main, back, practice, editor jumps, reset and resource links');
 await p.close();
}}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
