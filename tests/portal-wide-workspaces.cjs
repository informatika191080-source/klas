'use strict';
const A=require('node:assert/strict'),{chromium}=require('playwright');
const base=(process.env.BASE_URL||'https://informatika191080-source.github.io/klas').replace(/\/$/,'');
const widths=(process.env.WIDTHS||'390,1280,1920,2560').split(',').map(Number);
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox'],...(process.env.PLAYWRIGHT_PROXY?{proxy:{server:process.env.PLAYWRIGHT_PROXY}}:{})});
 try{for(const width of widths){
  const p=await b.newPage({viewport:{width,height:900},hasTouch:width<600,ignoreHTTPSErrors:true});p.setDefaultTimeout(15000);
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
  async function go(path){await p.goto(base+path,{waitUntil:'domcontentloaded'});await p.locator('main:visible').first().waitFor();}
  await go('/5/game.html#topics');
  const five=await p.evaluate(()=>[...window.CyfroAcademy.catalog().map(x=>x.id),...window.CyfroAcademy.cityOrder().map(x=>'city/'+(x+1))]);
  await go('/9/');
  const nine=await p.evaluate(()=>window.CyfroGrade9Lessons.map(x=>'/9/'+x.url));
  const fit=async context=>A.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+2),context+' overflow '+width);
  async function assertWide(select,ctx,relative='main'){
   const l=p.locator(select).first();await l.waitFor({state:'visible'});
   const measured=await l.evaluate((el,relative)=>{
    const d=el.getBoundingClientRect(),p=el.closest(relative)||document.querySelector(relative);
    const a=p.getBoundingClientRect(),s=getComputedStyle(p),get=k=>parseFloat(s[k])||0;
    const left=a.left+get('borderLeftWidth')+get('paddingLeft'),right=a.right-get('borderRightWidth')-get('paddingRight');
    return {width:d.width,available:right-left,gapL:d.left-left,gapR:right-d.right};
   },relative);
   if(width>=1000)A.ok(measured.width>=measured.available*.97&&Math.abs(measured.gapL)<=4&&Math.abs(measured.gapR)<=4,ctx+' '+width+' '+JSON.stringify(measured));
   await fit(ctx);
  }
  for(const route of five){
   await go('/5/game.html#'+route);
   await p.locator('.lw-tabs [data-lw=tab1]').click();
   await assertWide(':is(.lesson-simulator,.city-extra-workspace):visible','5 '+route+' simulator');
   // These earlier width caps ate a further 10rem after the simulator frame.
   const extras={digitalClass:'.class-stations',objects:'.workbench',messages:'.msg-investigation','data-processes':'.dp-two','web-search':'.net-fields','media-detective':'.net-document','download-rescue':'.dl-grid','communication-hub':'.com-service-map','learning-resources':'.lr-ocean','slide-studio':'.ss-work-window'};
   const inner=extras[route==='digital-class'?'digitalClass':route];
   if(width>=1000&&inner&&await p.locator(inner+':visible').count()){
    const ratio=await p.locator(inner+':visible').first().evaluate(el=>el.getBoundingClientRect().width/el.closest('.lesson-simulator').getBoundingClientRect().width);
    A.ok(ratio>=.9,'nested 5 '+route+' only '+ratio);
   }
   await p.locator('.lw-tabs [data-lw=tab2]').click();
   await assertWide(':is(main > .lw-grid:has(.city-practice-window),main > [data-isp-workspace]):visible','5 '+route+' practice');
  }
  for(const route of nine){
   for(const tab of ['sim','practice']){
    await go(route+'#'+tab);await assertWide('#'+tab+':visible','9 '+route+' '+tab);
    if(tab==='practice'&&route.includes('lesson=07')&&width>=1000){
     const sc=p.locator('#practice [data-practice-card="0"]:visible .word07-scroll').first();
     const ratio=()=>sc.evaluate(e=>{const s=getComputedStyle(e);return e.querySelector('.word07-paper').getBoundingClientRect().width/(e.clientWidth-parseFloat(s.paddingLeft)-parseFloat(s.paddingRight));});
     A.ok(await ratio()>=.93,'Word board should start fitted to window');
     await p.getByRole('button',{name:'Аркуш А4',exact:true}).click();
     if(width>=1700)A.ok(await ratio()<.82,'A4 view should retain the page proportions');
     await p.getByRole('button',{name:'За шириною вікна',exact:true}).click();
     A.ok(await ratio()>=.93,'width view should be restored');
    }
   }
  }
  for(const item of [['practice01.html','voice-work'],['practice04.html','pr4-work']]){
   await go('/9/'+item[0]);const panel=p.locator('#'+item[1]);
   if(item[1]==='pr4-work'){
    const next=p.getByRole('button',{name:'Наступна картка',exact:true});
    for(let i=0;i<9&&!(await next.isDisabled());i++)await next.click();
   }
   if(!await panel.isVisible()){
    const tab=p.locator('[aria-controls="'+item[1]+'"]');
    if(await tab.count())await tab.click();
    else await p.getByRole('button',{name:/^2\. Практична робота/}).click();
   }
   await assertWide('#'+item[1]+':visible','9 '+item[0]);
  }
  A.deepEqual(errors,[]);
  console.log(width+'px: '+(five.length+nine.length)+' adventure simulators and practices, both separate practices, Word page-fit');
  await p.close();
 }
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
