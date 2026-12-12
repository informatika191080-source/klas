'use strict';
const A=require('node:assert/strict'),{chromium}=require('playwright'),axe=require('axe-core');
const base=(process.env.BASE_URL||'http://127.0.0.1:8774/klas').replace(/\/$/,'');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});
 try{
 for(const width of [320,390]){
  const p=await b.newPage({viewport:{width,height:900},hasTouch:true,isMobile:true});
  p.setDefaultTimeout(8000);
  const go=async path=>{await p.goto(base+path);await p.locator('main:visible').first().waitFor();};
  await go('/5/game.html#objects');
  await p.locator('.lw-tabs [data-lw=tab1]').tap();
  const overlap=await p.locator('#canvas').evaluate(el=>{
   const rr=node=>{const r=document.createRange();r.selectNodeContents(el.querySelector(node));return r.getBoundingClientRect();};
   const star=rr('#obj-star'),caption=rr('.paper-caption');
   return !star.width||!caption.width||Math.min(star.right,caption.right)>Math.max(star.left,caption.left)&&Math.min(star.bottom,caption.bottom)>Math.max(star.top,caption.top);
  });
  A.equal(overlap,false,width+' px star and words overlap');
  const title=p.getByRole('button',{name:/^Майстерня, заголовок/});
  A.ok((await title.boundingBox()).height>=24);
  for(const [btn,name] of [[title,'Заголовок'],[p.locator('#obj-star'),'Зірка'],[p.locator('#obj-triangle'),'Трикутник'],[p.locator('#obj-ribbon'),'Прямокутник']]){
   await btn.tap();
   A.equal(await p.locator('#selection-status').textContent(),'Вибрано: '+name);
  }
  for(const grade of [6,7,8]){
   await go('/'+grade+'/');
   const active=p.locator('.portal-grades .academy-grade[aria-current=page]');
   A.match(await active.textContent(),new RegExp(grade+'\s*клас'));
   A.equal(await active.evaluate(e=>e instanceof HTMLAnchorElement),false);
   A.match(await p.locator('.grade-hero-copy').textContent(),/ще немає опублікованих пригод/);
   const link=p.getByRole('link',{name:'До вибору класу'});
   await link.tap();A.equal(new URL(p.url()).hash,'#choose-grade');
   await p.locator('#live-bip-root [data-bip-open]').tap();
   const panel=p.locator('#live-bip-root .live-bip-panel');A.match(await panel.textContent(),/ще немає опублікованих пригод/);
   await panel.locator('[data-bip-action=context]').tap();
   A.match(await panel.textContent(),/До вибору класу/);
   A.doesNotMatch(await panel.textContent(),/відсоткових пунктів/);
   await p.keyboard.press('Escape');A.equal(await panel.isVisible(),false);
  }
  await p.close();
 }
 const p=await b.newPage({viewport:{width:1440,height:900}});
 p.setDefaultTimeout(8000);
 await p.goto(base+'/9/game.html?lesson=04#practice');
 const listen=p.getByRole('button',{name:/^Слухати/});
 A.equal(await listen.count(),3);
 await listen.first().focus();await p.keyboard.press('Enter');
 await p.goto(base+'/9/game.html?lesson=06#sim');
 const view=p.getByRole('button',{name:/^Переглянути відомості:/});
 A.equal(await view.count(),3);
 await view.first().focus();await p.keyboard.press('Enter');
 A.equal(await view.first().getAttribute('aria-expanded'),'true');
 await p.goto(base+'/9/game.html?lesson=06#practice');
 A.equal(await p.getByRole('group',{name:'Записи інвентаризації',exact:true}).count(),1);
 await p.evaluate(axe.source);
 const result=await p.evaluate(()=>axe.run('#practice',{runOnly:{type:'rule',values:['aria-prohibited-attr']}}));
 A.deepEqual(result.violations,[]);
 console.log('PASS P2.01–04: poster tap/geometry (320/390), accessible names and keyboard controls, inventory axe, 6–8 class status/BIP/links.');
 } finally {await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
