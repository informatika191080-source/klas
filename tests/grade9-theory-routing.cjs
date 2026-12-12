'use strict';
const A=require('node:assert/strict'),{chromium}=require('playwright');
const base=(process.env.BASE_URL||'https://informatika191080-source.github.io/klas').replace(/\/$/,'');
(async()=>{
 const b=await chromium.launch(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']}:undefined);
 try{
  for(const width of [390,1440]){
   const context=await b.newContext({viewport:{width,height:900},hasTouch:width<600,ignoreHTTPSErrors:true});
   const p=await context.newPage(),errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   const grab=slug=>p.locator('[data-adventure-card="'+slug+'"] .adventure-card-button');
   const voice=p.locator('#voice-catalog-link');
   const next=p.getByRole('button',{name:'Наступна картка'});
   const prev=p.getByRole('button',{name:'Попередня картка'});
   const last=async()=>{
    let i=0;
    while(await next.isEnabled()&&i++<25)await next.click();
    A(await next.isDisabled());
   };
   await p.goto(base+'/9/');
   const lessons=await p.evaluate(()=>CyfroGrade9Lessons.map(l=>[l.world,l.url,l.config.key]));
   for(const [slug,entry,key] of lessons){
    const badge=p.locator('button[data-route="theory"]');
    await grab(slug).click();await next.waitFor();
    A(!/^✓/.test(await badge.textContent()),slug+' first card');
    await next.click();
    const second=await p.locator('#theory-position').textContent();
    A(/^Картка 2 із/.test(second),slug+' second card');
    await p.goto(base+'/9/');A((await grab(slug).getAttribute('href')).endsWith('#theory'),slug+' resume URL');
    await grab(slug).click();await next.waitFor();A.equal(await p.locator('#theory-position').textContent(),second);
    await p.reload();await next.waitFor();A.equal(await p.locator('#theory-position').textContent(),second);
    await last();A(/^✓/.test(await badge.textContent()),slug+' last card');
    await prev.click();await p.reload();await next.waitFor();A(/^✓/.test(await badge.textContent()),slug+' persisted badge');
    await p.goto(base+'/9/');A((await grab(slug).getAttribute('href')).endsWith('#sim'),slug+' after theory');
    await p.goto(base+'/9/'+entry+'#quiz');await p.locator('#quiz:visible').waitFor();
    // Restore an old first-card state without impacting any other adventure.
    await p.evaluate(key=>localStorage.setItem(key,JSON.stringify({schema:2,opened:true,theory:true,theoryPage:0,tab:'theory'})),key);
    await p.goto(base+'/9/');A((await grab(slug).getAttribute('href')).endsWith('#theory'),slug+' legacy resume');
    await grab(slug).click();await next.waitFor();A(!/^✓/.test(await badge.textContent()),slug+' migrated badge');
    // Existing assessed results remain intact under the same key.
    await p.evaluate(key=>localStorage.setItem(key,JSON.stringify({schema:2,opened:true,theory:true,theoryPage:0,tab:'sim',simBest:90})),key);
    await p.goto(base+'/9/'+entry+'#theory');await p.reload();await next.waitFor();
    A.equal(await p.evaluate(k=>JSON.parse(localStorage.getItem(k)).simBest,key),90);
    A(/^✓/.test(await badge.textContent()),slug+' retained legacy assessed badge');
    await p.goto(base+'/9/');
   }
   await voice.click();await next.waitFor();
   const voiceTheory=p.locator('[data-pr4-stage="theory"]');
   A(!/^✓/.test(await voiceTheory.textContent()));
   await next.click();const vx=await p.locator('#theory-position').textContent();
   await p.goto(base+'/9/');A((await voice.getAttribute('href')).endsWith('#voice-theory'));
   await voice.click();await next.waitFor();A.equal(await p.locator('#theory-position').textContent(),vx);
   await last();A(/^✓/.test(await voiceTheory.textContent()));
   await prev.click();await p.reload();await next.waitFor();A(/^✓/.test(await voiceTheory.textContent()));
   const pr4=base+'/9/practice04.html';
   for(const [fragment,selector] of [['#pr4-work','#pr4-work'],['#pr4-control','#pr4-control'],['#4-2','#pr4-work'],['#pr4-results','#pr4-results']]){
    await p.goto(pr4+fragment);await p.locator(selector+':visible').waitFor();
    const stage=fragment==='#4-2'?'work':fragment.slice(5);
    A.equal(await p.locator('[data-pr4-stage="'+stage+'"]').getAttribute('aria-current'),'page');
    A(!/^✓/.test(await p.locator('[data-pr4-stage="theory"]').textContent()));
   }
   await p.goto(pr4);await p.locator('#pr4-theory:visible').waitFor();
   await p.locator('[data-pr4-stage="work"]').click();await p.locator('#pr4-work:visible').waitFor();
   await p.locator('#pr4-code').fill('a = []');await p.reload();await p.locator('#pr4-work:visible').waitFor();
   A.equal(await p.locator('#pr4-code').inputValue(),'a = []');
   A(!/^✓/.test(await p.locator('[data-pr4-stage="theory"]').textContent()));
   await p.goBack();await p.locator('#pr4-theory:visible').waitFor();
   await p.goForward();await p.locator('#pr4-work:visible').waitFor();
   A.deepEqual(errors,[]);
   console.log(width+' px: 8 ordinary lesson theory/legacy/resume routes, voice theory, 4 direct Practical №4 routes and draft retained');
   await context.close();
  }
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
