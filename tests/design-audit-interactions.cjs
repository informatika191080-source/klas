'use strict';
const A=require('node:assert/strict'), {chromium}=require('playwright');
const base=(process.env.BASE_URL||'https://informatika191080-source.github.io/klas').replace(/\/$/,'');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});
 try{for(const [width,height] of [[320,800],[390,844],[844,390],[1440,900]]){
  const page=await browser.newPage({viewport:{width,height},hasTouch:width<900});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
  const go=path=>page.goto(base+path,{waitUntil:'load'});
  if(width<900)for(const path of ['/5/game.html#topics','/9/game.html?lesson=07#sim']){
   await go(path);
   const menu=page.locator('.student-header').getByRole('button',{name:'Меню',exact:true});
   await menu.click();A.equal(await menu.getAttribute('aria-expanded'),'true');
   await page.locator('main h1').first().click();A.equal(await menu.getAttribute('aria-expanded'),'false');
   await menu.click();
   const outside=page.locator('main :is(button,a):visible').first();
   await outside.focus();A.equal(await menu.getAttribute('aria-expanded'),'false');A.ok(await outside.evaluate(e=>e===document.activeElement));
   await menu.click();await page.keyboard.press('Escape');A.equal(await menu.getAttribute('aria-expanded'),'false');
   A.ok(await menu.evaluate(e=>e===document.activeElement));
  }
  for(const path of ['/5/materials/forest.html','/5/materials/space.html']){
   await go(path);const link=page.getByRole('link',{name:/Повернутися до квесту/});
   A.ok((await link.boundingBox()).height>=48);
   A.equal(await page.locator('main img').evaluate(e=>e.complete&&e.naturalWidth>0&&e.alt.length>0),true);
   await link.press('Enter');await page.waitForURL('**/5/game.html#download-rescue');
  }
  for(const classic of [false,true]){
   const key='cyfropomich5_slides_v1';
   const fixture={stage:3,started:true,finished:true,errors:1,hints:1,found:2,theme:true,heading:'Вивчення природи',author:'Тестова учениця',photos:5,preview:classic?6:7,...(classic?{}:{outline:['cover','observe','experiment','measure'],layout:'pair',ink:'dark',question:'Як доглядати за улюбленцем?',goal:true})};
   await go('/5/game.html#topics');
   await page.evaluate(([key,fixture])=>localStorage.setItem(key,JSON.stringify(fixture)),[key,fixture]);
   await go('/5/game.html#slide-studio/sim');await page.reload();
   const open=page.getByRole('button',{name:'Переглянути фотовиставку'});
   await open.waitFor();
   const snapshot=()=>page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort()));
   const before=await snapshot();
   await open.press('Enter');
   const dialog=page.getByRole('dialog',{name:'Перегляд фотовиставки'});
   await dialog.waitFor();
   A.match(await dialog.innerText(),/Слайд 1 із [67]/);
   A.match(await dialog.innerText(),/Тестова учениця/);
   const next=dialog.getByRole('button',{name:'Далі'}),prev=dialog.getByRole('button',{name:'Назад'});
   A.ok(await prev.isDisabled());
   for(let i=1;i<fixture.preview;i++)await next.press('Space');
   A.ok(await next.isDisabled());
   A.match(await dialog.innerText(),classic?/Собака/:/Як доглядати за улюбленцем/);
   await prev.click();A.match(await dialog.innerText(),new RegExp('Слайд '+(fixture.preview-1)+' із '+fixture.preview));
   A.ok(await dialog.evaluate(e=>{const r=e.getBoundingClientRect();return r.left>=-1&&r.right<=innerWidth+1&&r.top>=-1&&r.bottom<=innerHeight+1;}));
   await page.keyboard.press('Escape');await dialog.waitFor({state:'hidden'});A.ok(await open.evaluate(e=>e===document.activeElement));
   A.equal(await snapshot(),before,'viewing changed saved progress');
  }
  A.deepEqual(errors,[]);
  console.log(width+'x'+height+' · menu, resources, seven- and six-slide saved work, unchanged progress and keyboard focus');
  await page.close();
 }}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
