'use strict';
const A=require('node:assert/strict'),{chromium}=require('playwright');
const base=(process.env.BASE_URL||'https://informatika191080-source.github.io/klas').replace(/\/$/,'');
const entries=['/','/portal.html','/5/','/6/','/7/','/8/','/9/','/9/guide.html','/9/progress.html','/9/practice01.html','/9/practice04.html','/9/python-list-step.html','/5/materials/forest.html','/5/materials/space.html','/5/game.html#topics','/5/game.html#city','/5/game.html#guide','/5/game.html#report','/5/game.html#finale'];
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox'],...(process.env.PLAYWRIGHT_PROXY?{proxy:{server:process.env.PLAYWRIGHT_PROXY}}:{})});
 try{for(const width of (process.env.WIDTHS||'390,1280,1920,2560').split(',').map(Number)){
  const p=await b.newPage({viewport:{width,height:720},hasTouch:width<600,ignoreHTTPSErrors:true});p.setDefaultTimeout(15000);
  const errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.url().startsWith(base)&&r.status()>=400)errors.push(r.url()+': '+r.status());});
  await p.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
  const go=async path=>{const r=await p.goto(base+path,{waitUntil:'load'});if(r)A.ok(r.ok(),path);await p.locator('main:visible').first().waitFor();};
  await go('/5/game.html#topics');
  const g5=(await p.evaluate(()=>[...window.CyfroAcademy.catalog().map(x=>x.id),...window.CyfroAcademy.cityOrder().map(i=>'city/'+(i+1))])).map(k=>'/5/game.html#'+k);
  await go('/9/');
  const g9=(await p.evaluate(()=>window.CyfroGrade9Lessons.map(x=>'/9/'+x.url)));
  let scrolled=0;
  const check=async path=>{
   const out=await p.evaluate(()=>{
    scrollTo({top:0,behavior:'instant'});
    const main=[...document.querySelectorAll('main')].find(e=>e.getClientRects().length);
    const some=document.querySelector('header.header'), header=some?.getClientRects().length?some:null,footer=document.querySelector('.school-footer');
    const size=e=>{const r=e.getBoundingClientRect();return {left:r.left,right:r.right,width:r.width,top:r.top,bottom:r.bottom};};
    return {main:size(main),footer:size(footer),header:header?size(header):null,position:header?getComputedStyle(header).position:null,
     viewport:document.documentElement.clientWidth,scrollWidth:document.documentElement.scrollWidth};
   });
   const context=width+' '+path+' '+JSON.stringify(out);
   A.ok(out.scrollWidth<=out.viewport+2,'horizontal overflow '+context);
   if(width>=1000){
    A.ok(out.main.width/out.viewport>=.94,'main content is too narrow '+context);
    if(out.header)A.ok(out.header.width/out.viewport>=.94,'header is too narrow '+context);
    for(const k of ['left','right']){
     A.ok(Math.abs(out.footer[k]-out.main[k])<=2,'footer/main edges differ '+context);
     if(out.header)A.ok(Math.abs(out.header[k]-out.footer[k])<=2,'header/footer edges differ '+context);
    }
   }
   if(out.header){
    A.ok(!['sticky','fixed'].includes(out.position),'header follows scroll '+context);
    const ended=await p.evaluate(()=>{
     scrollTo({top:570,behavior:'instant'});
     return {amount:scrollY,top:document.querySelector('header.header').getBoundingClientRect().top};
    });
    if(ended.amount>=120){A.ok(Math.abs(ended.top-(out.header.top-ended.amount))<=2,'header stayed attached to view '+context);scrolled++;}
   }
  };
  for(const path of [...entries,...g5,...g9]){
   await go(path);await check(path);
   if(g9.includes(path)){
    for(const tab of ['sim','quiz','practice','progress']){
     await p.locator('.lw-tabs [data-route="'+tab+'"]').click();
     await p.locator('#'+tab).waitFor();
     await check(path+'#'+tab);
    }
   }
  }
  A.ok(scrolled>=10,'must test actual scrolling on multiple pages');
  A.deepEqual(errors,[]);
  console.log(width+' px: '+(entries.length+g5.length+g9.length)+' portal routes · all grade 9 tabs · '+scrolled+' real scroll checks');
  await p.close();
 }
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
