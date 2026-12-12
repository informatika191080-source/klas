'use strict';
// Browser regression for the shared entry screens and all adventure routes.
const A=require('node:assert/strict'),{chromium}=require('playwright');
const base=(process.env.BASE_URL||'https://informatika191080-source.github.io/klas/').replace(/\/$/,'');
const main5=['digital-class','objects','messages','data-processes','information-systems','web-search','media-detective','download-rescue','communication-hub','learning-resources','slide-studio'];
const cardSymbol='[data-adventure-card=os] .adventure-cover-img';
const bounded=async (l, w)=> {
 const b=await l.boundingBox();A.ok(b&&b.x>=-1&&b.x+b.width<=w+1,JSON.stringify(b));
};
const colors=async l=>l.evaluate(e=>{
 const c=getComputedStyle(e),luma=color=>{
  const rgb=color.match(/\d+/g).slice(0,3).map(v=>{v=Number(v)/255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4;});
  return .2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2];
 };
 const backgrounds=c.backgroundImage.match(/rgb\([^)]+\)/g)||[c.backgroundColor];
 const fore=luma(c.color);
 return Math.min(...backgrounds.map(color=>{const back=luma(color);return (Math.max(back,fore)+.05)/(Math.min(back,fore)+.05);}));
});
(async()=>{
 const b=await chromium.launch(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox'],...(process.env.PLAYWRIGHT_PROXY?{proxy:{server:process.env.PLAYWRIGHT_PROXY}}:{})}:undefined);
 try{await Promise.all([320,390,768,1024,1440,1740].map(async width=>{
  const p=await b.newPage({viewport:{width,height:720},ignoreHTTPSErrors:true,acceptDownloads:true});
  p.setDefaultTimeout(9000);
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  const go=async path=>{await p.goto(base+path,{waitUntil:'domcontentloaded'});};
  await go('/');
  A.equal(await p.locator('.portal-grades .academy-grade').count(),5);
  A.equal(await p.locator('.logo-icon').innerText(),'');
  A.equal(await p.locator('.portal-grades .academy-grade').first().evaluate(x=>getComputedStyle(x,'::after').content),'""');
  await p.locator('.live-bip-launch').click();
  A.match(await p.locator('.live-bip-caption').innerText(),/10 відсоткових пунктів/);
  await p.locator('[data-bip-close]').click();
  for(const grade of [6,7,8]){
   await go('/'+grade+'/');
   A.equal(await p.locator('.logo-icon').innerText(),'');
   A.ok(await p.locator('h1').isVisible());
  }
  await go('/5/game.html#topics');
  A.ok(await p.locator('.card-status-pill svg').count()>=11);
  A.ok(await p.locator('.world-mission-token svg').count()>=11);
  const checkTabs=async()=>{
   const current=p.locator('.lw-tabs button[aria-current="page"]');
   A.ok(await colors(current)>=4.5);
   const at=p.locator('.lw-tabs button').last();
   await at.evaluate(el=>el.scrollIntoView({block:'end'}));
   const interactive=await at.evaluate(el=>{
    const r=el.getBoundingClientRect();
    const y=Math.min(innerHeight-2,Math.max(1,r.top+r.height-4));
    return [r.x+r.width/2,r.right-7].every(x=>el.contains(document.elementFromPoint(x,y)));
   });
   A.ok(interactive,'Last tab obstructed at width '+width+' on '+p.url());
   await bounded(at,width);
  };
  const routes=width===390||width===1024?[...main5,...Array.from({length:8},(_,n)=>'city/'+(n+1))]:['information-systems','city/1'];
  for(const route of routes){
   await go('/5/game.html#'+route);await checkTabs();
  }
  await go('/5/game.html#messages');
  const guide=p.locator('details').filter({hasText:'Поясни на прикладі'});
  const icon=guide.locator('summary .portal-svg-icon').first();
  if(await icon.count()){A.equal(await icon.getAttribute('aria-hidden'),'true');}
  await go('/9/');
  const art=p.locator(cardSymbol);
  await art.evaluate(x=>x.decode());
  A.equal(await art.locator('xpath=ancestor::*[@data-catalog-layout][1]').getAttribute('data-catalog-layout'),'compact');
  A.ok((await art.boundingBox()).height>=60,'The compact cover must still show the illustration');
  A.ok(await art.evaluate(e=>e.getBoundingClientRect().top>e.parentElement.querySelector('.card-status-pill').getBoundingClientRect().bottom));
  A.equal(await p.locator('[data-adventure-card=os] .card-status-pill svg').count(),1);
  const lessons=[...new Set(await p.locator('.adventure-card-button').evaluateAll(links=>links.map(a=>new URL(a.href).search)))];
  for(const query of lessons){
   await go('/9/game.html'+query+'#theory');await checkTabs();
   A.equal(await p.locator('.live-bip-launch[data-bip-open]').isVisible(),false,'Use the header help, not a duplicate floating launcher');
   const opener=p.locator(':is([data-header-help],[data-bip-open]):visible').first();
   await opener.click();
   A.ok(await p.locator('#bip-dialog').isVisible());
   await p.locator('[data-bip-close]').click();
   await p.locator('[data-route=progress]').click();
   await p.locator('#result-heading').waitFor({state:'visible'});
  }
  A.deepEqual(errors,[]);
  await p.close();
  console.log('Shared accessibility verified at '+width+' px');
 }));}finally{await b.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
