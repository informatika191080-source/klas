'use strict';
const assert=require('node:assert/strict'),{chromium}=require('playwright');
const base=(process.env.BASE_URL||'https://informatika191080-source.github.io/klas').replace(/\/$/,'');
const paths=['/','/portal.html','/5/game.html','/5/materials/forest.html','/5/materials/space.html','/6/','/7/','/8/','/9/','/9/game.html?lesson=20','/9/progress.html','/9/guide.html','/9/practice04.html','/9/python-list-step.html'];
(async()=>{
 const args=['--no-sandbox'];
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args,...(process.env.PLAYWRIGHT_PROXY?{proxy:{server:process.env.PLAYWRIGHT_PROXY}}:{})});
 try{
 for(const width of (process.env.WIDTHS||'390,1440').split(',').map(Number)){
  const p=await b.newPage({viewport:{width,height:850},ignoreHTTPSErrors:true});
  p.setDefaultTimeout(15000);
  await p.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
  for(const route of paths){
   await p.goto(base+route,{waitUntil:"domcontentloaded"});
   const f=p.locator('.school-footer');await f.waitFor();
   assert.equal(await f.count(),1,route);
   await f.scrollIntoViewIfNeeded();
   assert.equal(await f.locator('.school-footer-title').innerText(),'Дніпровська гімназія №56 Дніпровської міської ради',route);
   assert.equal(await f.locator('address, a').count(),0,route);
   assert(!(await f.innerText()).includes('Контакти гімназії'),route);
   await p.waitForFunction(()=>document.querySelector('.school-footer img')?.naturalWidth===2047,undefined,{timeout:10000});
   assert.deepEqual(await f.locator('.school-footer-rights p').allInnerTexts(),[
    '© 2026 «ЦифроПоміч». Усі права захищено.',
    'Цей напис стосується авторських матеріалів порталу, для яких не зазначено іншої ліцензії. Матеріали з окремою ліцензією можна використовувати за її умовами. Права на сторонні матеріали належать їхнім правовласникам.'
   ],route);
   const separation=await f.evaluate(el=>{
    const shell=document.querySelector('body > .container');
    return Math.round(el.getBoundingClientRect().top - shell.getBoundingClientRect().bottom + (shell.matches('div')?parseFloat(getComputedStyle(shell).paddingBottom):0));
   });
   assert(separation>=0&&separation<=36,route+' at '+width+' px: '+separation+' px from the content shell');
   assert(await f.evaluate(el=>el.offsetHeight<345),route+' at '+width+' px: footer is not compact');
   assert(await f.evaluate(el=>{const r=el.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth+1&&el.clientWidth>=el.scrollWidth;}),'footer overflow on '+route);
   const header=p.locator('.container > header.header, body > main.container').first();
   await header.waitFor({state:'visible'});
   const [top,bottom]=await Promise.all([
    header.evaluate(e=>{const {left,right}=e.getBoundingClientRect();return {left,right};}),
    f.evaluate(e=>{const {left,right}=e.getBoundingClientRect();return {left,right};})
   ]);
   assert(Math.abs(top.left-bottom.left)<1&&Math.abs(top.right-bottom.right)<1,
    route+' at '+width+' px: '+JSON.stringify({top,bottom}));

  }
  await p.goto(base+'/preview/9/game.html?lesson=20#progress');await p.waitForURL(base+'/9/game.html?lesson=20#progress');await p.locator('.school-footer').waitFor();
  await p.close();console.log(paths.length+' pages share one verified school footer at '+width+' px.');
 }
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
