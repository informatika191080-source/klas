'use strict';
// Contract for shared surfaces, using real controls and computed styles.
const A=require('node:assert/strict'),{chromium}=require('playwright');
const base=(process.env.BASE_URL||'https://informatika191080-source.github.io/klas').replace(/\/$/,'');
const routes=['/','/portal.html','/5/','/5/lesson-01.html','/5/lesson-02.html','/5/game.html#topics','/5/game.html#guide','/5/game.html#report','/5/game.html#city','/5/game.html#finale','/5/materials/forest.html','/5/materials/space.html','/6/','/7/','/8/','/9/','/9/guide.html','/9/progress.html','/9/practice04.html','/9/python-list-step.html'];
const launch={executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox'],...(process.env.PLAYWRIGHT_PROXY?{proxy:{server:process.env.PLAYWRIGHT_PROXY}}:{})};
(async()=>{const b=await chromium.launch(launch);
try{for(const width of (process.env.WIDTHS||'320,390,768,900,950,1024,1440,1740').split(',').map(Number)){
 const p=await b.newPage({viewport:{width,height:850},ignoreHTTPSErrors:true});
 p.setDefaultTimeout(9500);
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 const go=async path=>{ const r=await p.goto(base+path,{waitUntil:'domcontentloaded'}); if(r) A.ok(r.ok(),path); };
 const verifyFit=async path=>{
  await p.locator('main:visible').first().waitFor();
  await p.evaluate(()=>document.fonts.ready.then(()=>true));
  A.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),width+' '+path+' overflows');
  A.equal(await p.locator('.school-footer').count(),1,path);
  A.match(await p.locator('.school-footer').textContent(),/© 2026 «ЦифроПоміч». Усі права захищено/);
  A.match(await p.locator('main:visible').first().evaluate(e=>getComputedStyle(e).fontFamily),/Roboto/);
 };
 for(const path of routes){
  await go(path);
  if(/^\/5\/(?:lesson-|$)/.test(path))await p.waitForURL('**/5/game.html*');
  await verifyFit(path);
 }
 const tabs=async()=>{
  const el=p.locator('.lw-tabs button').first();await el.waitFor();
  return el.evaluate(e=>{const c=getComputedStyle(e);return [c.minHeight,c.fontSize,c.borderRadius,c.backgroundImage,c.color]});
 };
 await go('/5/game.html#digital-class'); const five=await tabs();
 const header5=await p.locator('#root>.student-header').evaluate(e=>getComputedStyle(e).backgroundImage);
 await go('/9/game.html?lesson=20#sim');const nine=await tabs();
 const header9=await p.locator('#root>.student-header').evaluate(e=>getComputedStyle(e).backgroundImage);
 A.equal(header5,header9,'different shell palette');A.deepEqual(nine.slice(0,3),five.slice(0,3),'different tab sizes at '+width);
 const sim=p.locator('#sim');await sim.getByLabel('Команда').selectOption('sorted');
 await sim.getByLabel('Напрямок').selectOption('down');
 await p.getByRole('button',{name:'Виконати команду',exact:true}).click();
 await p.locator('#sim-byte-feedback button').waitFor({state:'visible'});
 A.equal(await p.locator('#sim-byte-feedback').evaluate(e=>getComputedStyle(e).backgroundColor),'rgba(0, 0, 0, 0)');
 A.equal(await p.locator('#sim-byte-feedback .success-card').evaluate(e=>getComputedStyle(e).backgroundColor),'rgb(223, 248, 237)');
 await p.locator('[data-route=practice]').click();
 const editorStyle=async (selector, workspace)=>{
  const el=p.locator(selector).first();await el.waitFor();
  return el.evaluate((e, sel)=>{const c=getComputedStyle(e);return [c.fontFamily,c.borderColor,c.borderRadius,c.tabSize,getComputedStyle(e.closest(sel)).gridTemplateColumns.split(' ').length]},workspace);
 };
 await p.locator('.sorting-practice:visible .guided-task-brief pre').waitFor({state:'visible'});
 const sorting=await editorStyle('[data-sort-code]:visible','.sorting-workspace');
 await p.locator('[data-route=progress]').click();
 const resetStyle=selector=>p.locator(selector).evaluate(e=>{const c=getComputedStyle(e);return [c.backgroundColor,c.borderColor,c.color]});
 const reset=await resetStyle('#reset-adventure');
 A.deepEqual(reset,['rgb(255, 246, 243)','rgb(206, 143, 130)','rgb(118, 48, 42)']);
 await go('/9/practice04.html');
 const nextCard=p.getByRole('button',{name:'Наступна картка',exact:true});
 for(let i=0;i<7;i++)await nextCard.click();
 await p.locator('#pr4-to-practice').click();
 A.deepEqual(await editorStyle('#pr4-code','.pr4-workspace'),sorting,'different editor styling');
 A.match(sorting[0],/monospace/);
 await go('/5/game.html#guide');
 A.deepEqual(await p.locator('.guide-route-map strong').allTextContents(),['Теорія','Симулятор','Тест','Практика','Результат']);
 A.deepEqual(errors,[]);
 await p.close();console.log(width+' px: '+routes.length+' entry/content routes; shell, tabs, Byte, code and results');
}
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
